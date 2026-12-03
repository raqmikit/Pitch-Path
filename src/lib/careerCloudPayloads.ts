import { ManagerCareerState, MatchSummary } from '../types/career';
import { getLeagueById, getWorldClubById } from '../data/worldDatabase';

function clampInt(val: number, min: number, max: number): number {
  const n = Number.isFinite(val) ? Math.round(val) : min;
  return Math.max(min, Math.min(max, n));
}

export function sanitizeId(raw: string, maxLen = 40): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, maxLen);
  return cleaned.length > 0 ? cleaned : 'unknown';
}

function stripUndefined<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function ensurePlainMap<T extends object>(value: unknown, fallback: T): T {
  if (!isPlainRecord(value)) return stripUndefined(fallback);
  return stripUndefined(value) as T;
}

function ensureOptionalPlainMap<T extends object>(value: unknown): T | null {
  if (!isPlainRecord(value)) return null;
  return stripUndefined(value) as T;
}

function ensureMapList<T extends object>(value: unknown, maxLen: number): T[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> => isPlainRecord(item))
    .slice(0, maxLen)
    .map((item) => stripUndefined(item) as T);
}

const VALID_CONTINENTS = new Set(['europe', 'africa', 'americas', 'asia']);
const VALID_FORMATIONS = new Set([
  '4-4-2', '4-3-3', '4-2-3-1', '4-1-4-1', '4-3-2-1', '4-2-2-2',
  '4-4-1-1', '4-1-2-1-2', '4-5-1', '3-4-3', '3-5-2', '3-4-2-1',
  '3-4-1-2', '3-6-1', '5-3-2', '5-4-1', '5-2-3', '5-2-1-2',
]);

/**
 * Pure defensive payload builder for Supabase persistence.
 */
export function buildManagerCareerMutableFields(state: ManagerCareerState) {
  const c = state.coach ?? ({} as ManagerCareerState['coach']);
  const sanitizedCoach = {
    firstName: (String(c.firstName ?? '').trim() || 'هانزي').slice(0, 24),
    lastName: (String(c.lastName ?? '').trim() || 'فليك').slice(0, 24),
    age: clampInt(c.age, 20, 85),
    nationality: (String(c.nationality ?? '').trim() || 'ألمانيا').slice(0, 32),
    background: (String(c.background ?? '').trim() || 'مدرب محترف — نموذج فليك').slice(0, 48),
    license: (String(c.license ?? '').trim() || 'UEFA Pro / عالمية').slice(0, 40),
    philosophy: (String(c.philosophy ?? '').trim() || 'ضغط عالٍ وهجوم شامل (نموذج فليك)').slice(0, 64),
    languages: (Array.isArray(c.languages) ? c.languages : ['العربية'])
      .filter((l) => typeof l === 'string' && l.trim().length > 0)
      .slice(0, 10)
      .map((l) => String(l).trim().slice(0, 24)),
    reputation: clampInt(c.reputation, 1, 100),
    attributes: ensurePlainMap(c.attributes, {
      tacticalAnalysis: 75,
      leadership: 75,
      youthDevelopment: 75,
      manManagement: 75,
      negotiation: 70,
      pressingMastery: 80,
    }),
    salaryWeekly: clampInt(c.salaryWeekly, 0, 5_000_000),
    careerMatches: clampInt(c.careerMatches, 0, 2500),
    careerWins: clampInt(c.careerWins, 0, 2500),
    careerDraws: clampInt(c.careerDraws, 0, 2500),
    careerLosses: clampInt(c.careerLosses, 0, 2500),
    careerGoalsFor: clampInt(c.careerGoalsFor, 0, 10000),
    careerGoalsAgainst: clampInt(c.careerGoalsAgainst, 0, 10000),
    trophies: ensureMapList(c.trophies, 40),
  };

  const rawFormation = String(state.tactics?.formation ?? '4-2-3-1');
  const formation = VALID_FORMATIONS.has(rawFormation) ? rawFormation : '4-2-3-1';
  const continentId = VALID_CONTINENTS.has(state.continentId) ? state.continentId : 'europe';

  return {
    version: 2 as const,
    season: clampInt(state.season, 1, 50),
    currentRound: clampInt(state.currentRound, 1, 100),
    totalRounds: clampInt(state.totalRounds, 1, 100),
    continentId,
    countryId: sanitizeId(String(state.countryId ?? 'spain'), 40),
    leagueId: sanitizeId(String(state.leagueId ?? 'es-laliga'), 40),
    clubId: sanitizeId(String(state.clubId ?? 'es-barcelona'), 40),
    nationalTeamName:
      typeof state.nationalTeamName === 'string' && state.nationalTeamName.trim().length > 0
        ? state.nationalTeamName.trim().slice(0, 80)
        : null,
    trainedThisRound: Boolean(state.trainedThisRound),
    youthPromotedThisSeason: Boolean(state.youthPromotedThisSeason),
    coach: sanitizedCoach,
    tactics: {
      formation,
      mentality: String(state.tactics?.mentality ?? 'balanced').slice(0, 16),
      pressing: String(state.tactics?.pressing ?? 'high').slice(0, 16),
      defensiveLine: String(state.tactics?.defensiveLine ?? 'standard').slice(0, 16),
      tempo: String(state.tactics?.tempo ?? 'normal').slice(0, 16),
      buildUp: String(state.tactics?.buildUp ?? 'short').slice(0, 16),
    },
    squad: ensureMapList(state.squad, 32),
    board: ensurePlainMap(state.board, {}),
    staff: ensurePlainMap(state.staff, {}),
    personalLife: ensurePlainMap(state.personalLife, {}),
    table: ensureMapList(state.table, 50),
    fixtures: ensureMapList(state.fixtures, 2500),
    topScorers: ensureMapList(state.topScorers, 32),
    transferMarket: ensureMapList(state.transferMarket, 25),
    jobOffers: ensureMapList(state.jobOffers, 10),
    news: ensureMapList(state.news, 10),
    pressQuestion: ensureOptionalPlainMap(state.pressQuestion),
    lastMatch: ensureOptionalPlainMap(state.lastMatch),
    pendingSeasonRecap: ensureOptionalPlainMap(state.pendingSeasonRecap),
  };
}

export function buildHallOfFameMutableFields(state: ManagerCareerState) {
  const club = getWorldClubById(state.clubId);
  const league = getLeagueById(state.leagueId);
  const coachName = `${(state.coach?.firstName ?? '').trim() || 'هانزي'} ${(state.coach?.lastName ?? '').trim() || 'فليك'}`.slice(0, 44);
  const clubName = (club.name ?? '').trim().slice(0, 60);
  const leagueName = (league.nameAr ?? '').trim().slice(0, 60);
  const continentId = VALID_CONTINENTS.has(state.continentId) ? state.continentId : 'europe';
  return {
    coachName: coachName.length >= 2 ? coachName : 'مدرب كرة قدم',
    clubId: sanitizeId(String(state.clubId ?? 'es-barcelona'), 40),
    clubName: clubName.length >= 2 ? clubName : 'نادي كرة قدم',
    leagueName: leagueName.length >= 2 ? leagueName : 'دوري احترافي',
    continentId,
    reputation: clampInt(state.coach?.reputation ?? 50, 1, 100),
    season: clampInt(state.season, 1, 50),
    careerWins: clampInt(state.coach?.careerWins ?? 0, 0, 2500),
    careerMatches: clampInt(state.coach?.careerMatches ?? 0, 0, 2500),
    trophiesCount: clampInt(Array.isArray(state.coach?.trophies) ? state.coach.trophies.length : 0, 0, 100),
  };
}

export const CAREER_ALLOWED_KEYS = new Set([
  'ownerId', 'version', 'season', 'currentRound', 'totalRounds',
  'continentId', 'countryId', 'leagueId', 'clubId', 'nationalTeamName',
  'trainedThisRound', 'youthPromotedThisSeason',
  'coach', 'tactics', 'squad', 'board', 'staff', 'personalLife',
  'table', 'fixtures', 'topScorers', 'transferMarket', 'jobOffers', 'news',
  'pressQuestion', 'lastMatch', 'pendingSeasonRecap',
  'createdAt', 'updatedAt',
]);

export const HOF_ALLOWED_KEYS = new Set([
  'ownerId', 'coachName', 'clubId', 'clubName', 'leagueName', 'continentId',
  'reputation', 'season', 'careerWins', 'careerMatches', 'trophiesCount',
  'visibility', 'createdAt', 'updatedAt',
]);

export function buildMatchLogFields(uid: string, season: number, summary: MatchSummary) {
  const outcome: 'V' | 'N' | 'D' =
    summary.outcome === 'V' || summary.outcome === 'N' || summary.outcome === 'D'
      ? summary.outcome
      : 'N';
  return {
    ownerId: sanitizeId(uid, 128),
    season: clampInt(season, 1, 50),
    round: clampInt(summary.round, 1, 100),
    homeClubId: sanitizeId(summary.homeClubId, 40),
    awayClubId: sanitizeId(summary.awayClubId, 40),
    homeGoals: clampInt(summary.homeGoals, 0, 30),
    awayGoals: clampInt(summary.awayGoals, 0, 30),
    managerRating: Math.max(0, Math.min(10, Number(summary.managerRating.toFixed(1)) || 6.5)),
    outcome,
    status: 'completed' as const,
  };
}
