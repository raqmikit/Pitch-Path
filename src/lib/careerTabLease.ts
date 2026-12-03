/** Origin-wide exclusive writer per local career key. No timeout/steal: a slow
 * or background tab must never lose ownership during a pending transaction. */
export class CareerTabWriteError extends Error {
  constructor(public readonly code: 'busy'|'unsupported'|'released'|'changed', message: string) { super(message); this.name='CareerTabWriteError'; }
}
type LockApi = Pick<LockManager, 'request'>;
export class CareerTabLease {
  private active = true;
  private constructor(private key: string, private unlock: () => void) {}
  static acquire(key: string, locks: LockApi | undefined = typeof navigator === 'undefined' ? undefined : navigator.locks): Promise<CareerTabLease> {
    if (!locks) return Promise.reject(new CareerTabWriteError('unsupported','Web Locks unavailable; secure context and compatible browser required'));
    return new Promise((resolve,reject) => {
      // Resolve the caller when granted, but keep the Web Lock callback pending
      // until release. ifAvailable avoids a stale queued writer waking silently.
      void locks.request(`pitch-path:career-writer:${key}`, {mode:'exclusive',ifAvailable:true}, async lock => {
        if (!lock) { reject(new CareerTabWriteError('busy','Local career is open in another tab')); return; }
        await new Promise<void>(unlock => resolve(new CareerTabLease(key,unlock)));
      }).catch(reject);
    });
  }
  assertFor(key: string) {
    if (!this.active || this.key !== key) throw new CareerTabWriteError('released','Local career writer lease closed or belongs to another career');
  }
  release() { if (this.active) { this.active=false; this.unlock(); } }
}
/** Guest saves retain their original v2 format and never overwrite a raw
 * snapshot changed by a non-cooperating/older client after this session began. */
export class GuestCareerWriter {
  private raw: string | null;
  constructor(private key: string, private storage: Pick<Storage,'getItem'|'setItem'>, private lease: CareerTabLease) {
    lease.assertFor(key); this.raw=storage.getItem(key);
  }
  save(state: unknown) {
    this.lease.assertFor(this.key);
    if (this.storage.getItem(this.key)!==this.raw) throw new CareerTabWriteError('changed','Local save changed in another tab; reopen before saving');
    const raw=JSON.stringify(state);
    this.storage.setItem(this.key,raw); this.raw=raw;
  }
  close() { this.lease.release(); }
}
