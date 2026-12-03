// Deliberately no privileged database client: a legacy split request cannot
// safely invent an expected revision or fixture identity. Reads remain available.
export function rejectLegacyCloudWrite(_req: unknown, res: {status(code:number): {json(body:object): unknown}}): void {
  res.status(409).json({ok:false,code:'ATOMIC_COMMIT_REQUIRED',error:'Upgrade the client to use atomic career synchronization. Local progress must be retained.'});
}
