import { CareerConflict } from './careerSync';
import { ContinentId, ManagerCareerState, MatchSummary } from '../types/career';
import { buildCareerRow, buildHallOfFameRow, buildMatchLogRow, hydrateCareerSnapshot } from './cloudRows';
import { auth, supabase } from './supabaseAuth';
import { buildHallOfFameMutableFields, buildManagerCareerMutableFields, buildMatchLogFields } from './careerCloudPayloads';

export {
  buildHallOfFameMutableFields,
  buildManagerCareerMutableFields,
  buildMatchLogFields,
};

export interface HallOfFameEntry {
  ownerId: string;
  coachName: string;
  clubId: string;
  clubName: string;
  leagueName: string;
  continentId: ContinentId;
  reputation: number;
  season: number;
  careerWins: number;
  careerMatches: number;
  trophiesCount: number;
  visibility: 'public';
}

export interface CloudMatchLog {
  id: string;
  ownerId: string;
  season: number;
  round: number;
  homeClubId: string;
  awayClubId: string;
  homeGoals: number;
  awayGoals: number;
  managerRating: number;
  outcome: 'V' | 'N' | 'D';
  status: 'completed';
}

async function requireOwner(uid: string) {
  const {data,error} = await supabase.auth.getSession();
  if (error || data.session?.user.id !== uid || auth.currentUser?.uid !== uid) throw new Error('Authentication required or account changed');
}
function checked<T>(result: {data:T; error: {message:string;code?:string}|null}): T {
  if (result.error) throw new Error(`Cloud: ${result.error.code ?? ''} ${result.error.message}`);
  return result.data;
}

const revisions = new Map<string, string | null>();
export async function loadCloudCareer(uid: string): Promise<ManagerCareerState | null> {
  await requireOwner(uid);
  const row = checked(await supabase.from('manager_careers').select('state,updated_at').eq('owner_id',uid).maybeSingle());
  revisions.set(uid, row?.updated_at ?? null);
  const data = {career: row?.state ?? null};
  if (data.career !== null) {
    const state = hydrateCareerSnapshot(data.career);
    if (!state) throw new Error('Invalid remote career; refusing overwrite');
    return state;
  }
  return null;
}

const perUserWriteQueue = new Map<string, Promise<void>>();

export async function saveCloudCareer(uid: string, state: ManagerCareerState): Promise<void> {
  const prev = perUserWriteQueue.get(uid) ?? Promise.resolve();
  const nextOp = prev.catch(() => undefined).then(() => performSaveCloudCareer(uid, state));
  perUserWriteQueue.set(uid, nextOp);
  try {
    await nextOp;
  } finally {
    if (perUserWriteQueue.get(uid) === nextOp) {
      perUserWriteQueue.delete(uid);
    }
  }
}

async function performSaveCloudCareer(uid: string, state: ManagerCareerState): Promise<void> {
  await requireOwner(uid);
  if (!revisions.has(uid)) throw new Error('Cloud revision not loaded');
  const revision = checked(await supabase.rpc('save_my_career_checked', { career: buildCareerRow(uid,state), hof: buildHallOfFameRow(uid,state), expected_updated_at: revisions.get(uid) }));
  revisions.set(uid, revision as string);
}

export async function recordCloudMatchLog(uid: string, season: number, summary: MatchSummary): Promise<void> {
  await requireOwner(uid);
  checked(await supabase.from('match_logs').insert(buildMatchLogRow(uid,season,summary))); 
}

function poll<T>(load: () => Promise<T>, onData: (data: T) => void, onError?: (err: Error) => void): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout>;
  async function tick() {
    try { const data = await load(); if (!stopped) onData(data); }
    catch (err) { if (!stopped) onError?.(err instanceof Error ? err : new Error(String(err))); }
    finally { if (!stopped) timer = setTimeout(tick, 15000); }
  }
  void tick();
  return () => { stopped = true; clearTimeout(timer); };
}

export function subscribeMatchLogs(uid: string, onData: (logs: CloudMatchLog[]) => void, onError?: (err: Error) => void): () => void {
  return poll(async () => {
    await requireOwner(uid);
    const logs = checked(await supabase.from('match_logs').select('*').eq('owner_id',uid).order('season',{ascending:false}).order('round',{ascending:false}).limit(15)) as import('../server/supabaseRest').SupabaseMatchLogRow[];
    return logs.map(r => ({id:r.match_id, ownerId:r.owner_id, season:r.season, round:r.round, homeClubId:r.home_club_id, awayClubId:r.away_club_id, homeGoals:r.home_goals, awayGoals:r.away_goals, managerRating:Number(r.manager_rating), outcome:r.outcome, status:r.status}));
  }, onData, onError);
}

export function subscribeHallOfFame(onData: (entries: HallOfFameEntry[]) => void, onError?: (err: Error) => void): () => void {
  return poll(async () => {
    const entries = checked(await supabase.from('hall_of_fame').select('*').eq('visibility','public').order('trophies_count',{ascending:false}).order('reputation',{ascending:false}).order('career_wins',{ascending:false}).limit(25)) as import('../server/supabaseRest').SupabaseHallOfFameRow[];
    return entries.map(r => ({ownerId:r.owner_id, coachName:r.coach_name, clubId:r.club_id, clubName:r.club_name, leagueName:r.league_name, continentId:r.continent_id, reputation:r.reputation, season:r.season, careerWins:r.career_wins, careerMatches:r.career_matches, trophiesCount:r.trophies_count, visibility:r.visibility}));
  }, onData, onError);
}

/** RC17: durable local journal. Revision-checked logs require the additive RC17 migration. */
export function careerSyncTransport(uid: string): import('./careerSync').CareerSyncTransport {
  return {
    async load() {
      await requireOwner(uid);
      const row = checked(await supabase.from('manager_careers').select('state,updated_at').eq('owner_id',uid).maybeSingle());
      return {state:row ? hydrateCareerSnapshot(row.state) : null,revision:row?.updated_at ?? null};
    },
    async save(state, expected) {
      await requireOwner(uid);
      const revision = checked(await supabase.rpc('save_my_career_checked',{career:buildCareerRow(uid,state),hof:buildHallOfFameRow(uid,state),expected_updated_at:expected}));
      if (typeof revision !== 'string') throw Error('Invalid cloud revision');
      return revision;
    },
    async commit(state, expected, entries) {
      await requireOwner(uid);
      const result = await supabase.rpc('commit_my_career_matches', {
        career:buildCareerRow(uid,state), hof:buildHallOfFameRow(uid,state), expected_updated_at:expected,
        match_entries:entries.map(entry=>({match_row:buildMatchLogRow(uid,entry.season,entry.summary,entry.id),career_scope:entry.careerScope ?? 'legacy',fixture_id:entry.summary.fixtureId}))
      });
      if (result.error?.code === '40001') throw new CareerConflict();
      const revision = checked(result);
      if (typeof revision !== 'string') throw Error('Invalid cloud revision');
      return revision;
    },
    async log(entry, expectedRevision) {
      await requireOwner(uid);
      const row = buildMatchLogRow(uid,entry.season,entry.summary,entry.id);
      // Fail closed if the additive RPC is not installed; never fall back to an
      // unguarded INSERT that could attach an event to a superseded branch.
      const result = await supabase.rpc('record_my_match_checked', { match_row: row, expected_updated_at: expectedRevision });
      if (result.error?.code === '40001') throw new CareerConflict();
      checked(result);
    },
  };
}
