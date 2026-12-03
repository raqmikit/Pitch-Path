import type { ManagerCareerState, MatchSummary } from '../types/career';
import { hydrateCareerSnapshot } from './cloudRows';
import { CareerTabLease, CareerTabWriteError } from './careerTabLease';

export const CAREER_STORAGE_KEY = 'fcl_manager_career_v2';
export type PendingLog = { id: string; season: number; summary: MatchSummary; careerScope?: string };
export type RemoteCareer = { state: ManagerCareerState | null; revision: string | null };
export interface CareerSyncTransport {
  load(): Promise<RemoteCareer>;
  save(state: ManagerCareerState, expected: string | null): Promise<string>;
  log(entry: PendingLog, expectedRevision: string): Promise<void>;
  commit?(state: ManagerCareerState, expected: string | null, entries: PendingLog[]): Promise<string>;
}
type MatchReceipt = { key: string; signature: string };
type Journal = { syncVersion: 1; receipts?: MatchReceipt[]; state: ManagerCareerState | null; base?: string | null; dirty: boolean; attempt?: string; logs: PendingLog[] };
export class CareerConflict extends Error { constructor() { super('Cloud conflict: local and remote branches preserved'); } }
export function careerStorageKey(uid?: string) { return uid ? `${CAREER_STORAGE_KEY}:${uid}` : CAREER_STORAGE_KEY; }
export function unwrapCareerStorage(raw: unknown): unknown {
  return raw && typeof raw === 'object' && 'syncVersion' in raw && raw.syncVersion === 1 && 'state' in raw ? raw.state : raw;
}
// JSONB changes object-key order. Compare canonical JSON, not raw serialized order.
function canonical(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return '[' + value.map(canonical).join(',') + ']';
  const object = value as Record<string, unknown>;
  return '{' + Object.keys(object).sort().map(key => JSON.stringify(key)+':'+canonical(object[key])).join(',') + '}';
}
async function fingerprint(state: ManagerCareerState | null): Promise<string> {
  const bytes = new TextEncoder().encode(canonical(JSON.parse(JSON.stringify(state))));
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2,'0')).join('');
}
function matchReceipt(match: {season:number;summary:MatchSummary}): MatchReceipt {
  const s = match.summary;
  return {key:JSON.stringify([match.season,s.fixtureId,s.homeClubId,s.awayClubId]),signature:JSON.stringify([s.homeGoals,s.awayGoals,s.managerRating,s.outcome])};
}
export class CareerSync {
  private raw: string | null;
  private journal: Journal;
  private running: Promise<ManagerCareerState | null> | null = null;
  private closed = false;
  private resolving: Promise<ManagerCareerState | null> | null = null;
  constructor(private uid: string, private storage: Pick<Storage,'getItem'|'setItem'>, private transport: CareerSyncTransport, private lease?: CareerTabLease) {
    this.lease?.assertFor(careerStorageKey(uid));
    this.raw = storage.getItem(careerStorageKey(uid));
    const value = this.raw === null ? null : JSON.parse(this.raw);
    if (value?.syncVersion === 1) {
      if (typeof value.dirty !== 'boolean' || !Array.isArray(value.logs) || (value.base !== undefined && value.base !== null && typeof value.base !== 'string') || (value.attempt !== undefined && !/^[a-f0-9]{64}$/.test(value.attempt))) throw Error('Invalid local sync journal');
      if (value.receipts !== undefined && (!Array.isArray(value.receipts) || value.receipts.some((r:MatchReceipt)=>!r || typeof r.key !== 'string' || typeof r.signature !== 'string') || new Set(value.receipts.map((r:MatchReceipt)=>r.key)).size !== value.receipts.length)) throw Error('Invalid local match receipts');
      this.journal = {...value, receipts:value.receipts ?? value.logs.map(matchReceipt), state: value.state === null ? null : hydrateCareerSnapshot(value.state)};
    } else {
      this.journal = {syncVersion:1, state:value === null ? null : hydrateCareerSnapshot(value), dirty:value !== null, logs:[]};
    }
  }
  get state() { return this.journal.state; }
  get pending() { return this.journal.dirty || this.journal.logs.length > 0; }
  close() { this.closed = true; this.releaseIfIdle(); }
  private releaseIfIdle() { if (this.closed && !this.running && !this.resolving) this.lease?.release(); }
  private check() {
    if (this.closed) throw Error('Sync session closed');
    this.lease?.assertFor(careerStorageKey(this.uid));
    if (this.storage.getItem(careerStorageKey(this.uid)) !== this.raw) throw new CareerTabWriteError('changed','Local save changed in another tab; reopen before syncing');
  }
  private put(next: Journal) {
    this.check();
    const raw = JSON.stringify(next);
    // Atomic single-key replacement: state, revision and outbox survive together.
    this.storage.setItem(careerStorageKey(this.uid), raw);
    this.raw = raw;
    this.journal = JSON.parse(raw);
  }
  stage(state: ManagerCareerState, match?: {season:number;summary:MatchSummary}, newCareer = false) {
    this.check();
    const logs = this.journal.logs.slice();
    // The atomic transport persists the identity in the snapshot, so another
    // device can deduplicate the same fixture even with a different event UUID.
    if (this.transport.commit) {
      const scope = newCareer ? crypto.randomUUID() : this.journal.state?.syncCareerId ?? state.syncCareerId;
      if (scope) state = {...state,syncCareerId:scope};
    }
    // Retain receipts after the outbox drains. An explicit new career starts a
    // new receipt scope so fixtures reused in a fresh save are not suppressed.
    const receipts = newCareer ? [] : (this.journal.receipts ?? []).slice();
    if (match) {
      const receipt = matchReceipt(match);
      const known = receipts.find(r=>r.key===receipt.key);
      if (known && known.signature !== receipt.signature) throw Error('Conflicting result for an already staged match');
      if (!known) { logs.push({...match,id:`${this.uid}-${crypto.randomUUID()}`,...(this.transport.commit ? {careerScope:state.syncCareerId ?? 'legacy'} : {})}); receipts.push(receipt); }
    }
    this.put({...this.journal,state,dirty:true,logs,receipts});
  }
  sync(): Promise<ManagerCareerState | null> {
    if (this.running) return this.running;
    this.running = this.flush().finally(() => {this.running = null; this.releaseIfIdle();});
    return this.running;
  }
  private async flush(): Promise<ManagerCareerState | null> {
    this.check();
    let remote = await this.transport.load();
    this.check();
    if (this.journal.dirty) {
      const remoteHash = await fingerprint(remote.state);
      this.check();
      // A lost response may mean the last upload actually committed.
      if (remoteHash === this.journal.attempt) {
        this.put({...this.journal,base:remote.revision,attempt:undefined});
      } else if (this.journal.base !== remote.revision && !(this.journal.base === undefined && remote.revision === null)) {
        const localHash = await fingerprint(this.journal.state);
        this.check();
        if (remoteHash !== localHash) throw new CareerConflict();
        this.put({...this.journal,base:remote.revision,attempt:undefined});
      }
    } else if (this.journal.logs.length && this.journal.base !== remote.revision) {
      // Do not attribute queued logs to an unrelated remote branch.
      throw new CareerConflict();
    } else if (!this.journal.logs.length) {
      // Receipts are local to one career, not the account. A clean device can
      // adopt a new career created elsewhere; retaining the old receipts would
      // suppress a legitimate reused fixture (or reject its different score).
      const sameCareer = this.journal.state !== null && remote.state !== null &&
        (this.journal.state.syncCareerId ?? 'legacy') === (remote.state.syncCareerId ?? 'legacy');
      this.put({...this.journal,state:remote.state,base:remote.revision,dirty:false,attempt:undefined,
        receipts:sameCareer ? this.journal.receipts : []});
    }
    while (this.journal.dirty || this.journal.logs.length) {
      this.check();
      if (this.transport.commit) {
        const state = this.journal.state;
        if (!state) throw Error('Cannot commit a missing career');
        const entries = this.journal.logs.slice();
        const hash = await fingerprint(state);
        this.check();
        // Keep both state and outbox until the single transaction is acknowledged.
        this.put({...this.journal,attempt:hash,base:remote.revision});
        const revision = await this.transport.commit(state,remote.revision,entries);
        this.check();
        remote = {state,revision};
        const current = this.journal.state;
        const currentHash = await fingerprint(current);
        this.check();
        const sent = new Set(entries.map(e=>e.id));
        this.put({...this.journal,base:revision,attempt:undefined,dirty:current !== this.journal.state || currentHash !== hash,logs:this.journal.logs.filter(e=>!sent.has(e.id))});
      } else if (this.journal.dirty) {
        const state = this.journal.state!;
        const hash = await fingerprint(state);
        const remoteHash = await fingerprint(remote.state);
        this.check();
        // Persist the attempt before the request, for recovery after a lost acknowledgement.
        this.put({...this.journal,attempt:hash,base:remote.revision});
        const revision = hash === remoteHash && remote.revision !== null ? remote.revision : await this.transport.save(state,remote.revision);
        this.check();
        remote = {state,revision};
        // A new local commit may have arrived during the request.
        const current = this.journal.state;
        const currentHash = await fingerprint(current);
        this.check();
        this.put({...this.journal,base:revision,attempt:undefined,dirty:current !== this.journal.state || currentHash !== hash});
      } else {
        const entry = this.journal.logs[0];
        const revision = this.journal.base;
        if (typeof revision !== 'string') throw Error('Cannot upload match log without an acknowledged career revision');
        await this.transport.log(entry, revision);
        this.check();
        this.put({...this.journal,logs:this.journal.logs.filter(log=>log.id!==entry.id)});
      }
    }
    return this.journal.state;
  }
  // Explicit resolution only. Preserve the losing branch before changing the journal.
  resolve(choice: 'local'|'remote'): Promise<ManagerCareerState | null> {
    if (this.resolving) return Promise.reject(Error('Conflict resolution already in progress'));
    this.resolving = this.resolveNow(choice).finally(() => {this.resolving=null; this.releaseIfIdle();});
    return this.resolving;
  }
  private async resolveNow(choice: 'local'|'remote'): Promise<ManagerCareerState | null> {
    if (this.running) await this.running.catch(()=>undefined);
    this.check();
    const remote = await this.transport.load();
    this.check();
    const backup = choice === 'local' ? remote : this.journal;
    this.storage.setItem(`pitch-path-sync-backup:${this.uid}:${crypto.randomUUID()}`,JSON.stringify(backup));
    this.put(choice === 'local' ? {...this.journal,base:remote.revision,attempt:undefined,dirty:true} : {syncVersion:1,state:remote.state,base:remote.revision,dirty:false,logs:[]});
    return choice === 'remote' ? this.journal.state : this.sync();
  }
}
