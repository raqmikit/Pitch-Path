import type { ContinentId, ManagerCareerState, MatchSummary } from '../types/career.ts';
import {
  buildHallOfFameMutableFields,
  buildManagerCareerMutableFields,
  buildMatchLogFields,
  sanitizeId,
} from '../lib/careerCloudPayloads.ts';

export interface SupabaseRestConfig {
  restBaseUrl: string;
  apiKey: string;
}

export interface SupabaseMatchLogRow {
  match_id: string;
  owner_id: string;
  season: number;
  round: number;
  home_club_id: string;
  away_club_id: string;
  home_goals: number;
  away_goals: number;
  manager_rating: number;
  outcome: 'V' | 'N' | 'D';
  status: 'completed';
}

export interface SupabaseHallOfFameRow {
  owner_id: string;
  coach_name: string;
  club_id: string;
  club_name: string;
  league_name: string;
  continent_id: ContinentId;
  reputation: number;
  season: number;
  career_wins: number;
  career_matches: number;
  trophies_count: number;
  visibility: 'public';
}

const VALID_UID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

/**
 * Validates and normalizes a Supabase project or REST URL.
 * Strictly restricts to HTTPS *.supabase.co hosts to prevent SSRF against internal/private networks.
 */
export function normalizeSupabaseRestUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== 'https:') return null;
  if (parsed.username || parsed.password) return null;

  const hostname = parsed.hostname.toLowerCase();
  if (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '::1' ||
    hostname === '169.254.169.254' ||
    !hostname.endsWith('.supabase.co') ||
    hostname === '.supabase.co' ||
    !/^[a-z0-9-]+\.supabase\.co$/.test(hostname)
  ) {
    return null;
  }

  return `https://${hostname}/rest/v1`;
}

export function getSupabaseRestConfig(env: NodeJS.ProcessEnv = process.env): SupabaseRestConfig | null {
  const restBaseUrl = normalizeSupabaseRestUrl(env.SUPABASE_URL || 'https://xlgabtotcflyslhxzlkn.supabase.co');
  const apiKey = (env.SUPABASE_SECRET_KEY ?? '').trim();
  if (!restBaseUrl || !apiKey) {
    return null;
  }
  return { restBaseUrl, apiKey };
}

export function isSafeUid(uid: unknown): uid is string {
  return typeof uid === 'string' && VALID_UID_PATTERN.test(uid);
}

import {buildCareerRow,buildHallOfFameRow,buildMatchLogRow,hydrateCareerSnapshot} from '../lib/cloudRows';
export {buildCareerRow,buildHallOfFameRow,buildMatchLogRow};

async function supabaseRequest<T>(
  config: SupabaseRestConfig,
  pathWithQuery: string,
  init: RequestInit = {}
): Promise<T> {
  const url = `${config.restBaseUrl}${pathWithQuery}`;
  const headers = new Headers(init.headers);
  headers.set('apikey', config.apiKey);
  if (!config.apiKey.startsWith('sb_secret_')) headers.set('Authorization', `Bearer ${config.apiKey}`);
  headers.set('Accept', 'application/json');
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...init,
    headers,
  });

  if (!response.ok) {
    throw new Error(`Supabase REST request failed with HTTP ${response.status}`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }
  return JSON.parse(text) as T;
}

export async function fetchSupabaseCareer(
  config: SupabaseRestConfig,
  uid: string
): Promise<ManagerCareerState | null> {
  if (!isSafeUid(uid)) {
    throw new Error('Invalid owner UID');
  }
  const encodedUid = encodeURIComponent(uid);
  const rows = await supabaseRequest<Array<{ state?: unknown }>>(
    config,
    `/manager_careers?owner_id=eq.${encodedUid}&select=state&limit=1`,
    { method: 'GET' }
  );
  const raw = rows?.[0]?.state;
  if (!raw || typeof raw !== 'object') return null;
  return hydrateCareerSnapshot(raw);
}

export async function upsertSupabaseCareer(
  config: SupabaseRestConfig,
  uid: string,
  state: ManagerCareerState
): Promise<void> {
  await supabaseRequest(config, '/rpc/save_career_atomic', {
    method: 'POST', body: JSON.stringify({ career: buildCareerRow(uid, state), hof: buildHallOfFameRow(uid, state) }),
  });
}

export async function fetchSupabaseMatchLogs(
  config: SupabaseRestConfig,
  uid: string
): Promise<SupabaseMatchLogRow[]> {
  if (!isSafeUid(uid)) {
    throw new Error('Invalid owner UID');
  }
  const encodedUid = encodeURIComponent(uid);
  const rows = await supabaseRequest<SupabaseMatchLogRow[]>(
    config,
    `/match_logs?owner_id=eq.${encodedUid}&select=match_id,owner_id,season,round,home_club_id,away_club_id,home_goals,away_goals,manager_rating,outcome,status&order=season.desc,round.desc&limit=15`,
    { method: 'GET' }
  );
  return Array.isArray(rows) ? rows : [];
}

export async function insertSupabaseMatchLog(
  config: SupabaseRestConfig,
  uid: string,
  season: number,
  summary: MatchSummary
): Promise<void> {
  const row = buildMatchLogRow(uid, season, summary);
  await supabaseRequest<unknown>(config, '/match_logs', {
    method: 'POST',
    headers: {
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(row),
  });
}

export async function fetchSupabaseHallOfFame(
  config: SupabaseRestConfig
): Promise<SupabaseHallOfFameRow[]> {
  const rows = await supabaseRequest<SupabaseHallOfFameRow[]>(
    config,
    '/hall_of_fame?visibility=eq.public&select=owner_id,coach_name,club_id,club_name,league_name,continent_id,reputation,season,career_wins,career_matches,trophies_count,visibility&order=trophies_count.desc,reputation.desc,career_wins.desc&limit=25',
    { method: 'GET' }
  );
  return Array.isArray(rows) ? rows : [];
}
