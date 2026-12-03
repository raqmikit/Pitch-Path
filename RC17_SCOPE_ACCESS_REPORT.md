# Pitch Path V8.2 RC17 — Scope & Access Guard Candidate

Status: candidate for testing; not approved; RC18 not started.
Baseline: PITCH-PATH-V8.2-RC17-ATOMIC-COMMIT-CANDIDATE.zip (SHA-256 f459e51d237a55ff1c1018914a59866bd3f2448844526d68450847893bf57fd1). No GitHub, production DB or deployment used.

## Changes
- `src/lib/careerSync.ts`: adopting a new cloud career on a clean journal clears old match receipts when `syncCareerId` changes (legacy fallback retained). A same-scope refresh preserves receipts. Dirty local branches still produce conflict instead of silent replacement. No save schema change.
- New regression `checks/careerSyncScopeRC17.cjs`: actual local test against prior compiled code failed with `remote career change must invalidate old receipt scope`, `0 !== 1`. After correction, all four scenario groups passed: reused fixture after remote new career and restart, same-scope replay deduplication, different score in a new remote scope, dirty conflict backup and explicit remote selection. Mock transport, not actual DB.
- `server.ts` and `src/server/legacyCloudWrite.ts`: existing Express legacy PUT career and POST match-logs now return 409 ATOMIC_COMMIT_REQUIRED through the same auth/verified-email guards, rather than using service-role split writes. GET routes retained. Legacy clients using these write routes must update; do not discard pending local saves. This is a deliberate compatibility boundary for unsafe write protocols, not deletion of old saves.
- Added `supabase/migrations/202612030003_atomic_write_access.sql`: intended to revoke direct write and split-RPC access from ordinary authenticated/anonymous/public roles and keep atomic RPC executable by authenticated users. Prior SQL functions remain defined for nested SECURITY DEFINER calls. Privileged service-role/admin paths remain outside this restriction. No migration executed or existing rows rewritten.
- New `supabase/tests/rc17_atomic_write_access.sql` opt-in isolated test for effective grants and old RPC rejection; existing atomic SQL test preserved. Both remain UNEXECUTED. No local PostgreSQL binaries or authorized isolated Supabase instance are available.
- `checks/legacyCloudWriteRC17.cjs`: handler runtime test with fake response, plus source assertions for route wiring and preserved reads; not a live Express integration test. Passed. TypeScript engine compilation passed. Syntax transpile (not full typecheck) for three changed/new TS files yielded zero diagnostics.

## Dependency verification
`package.json` remains byte-identical; SHA-256 6e90ed3224620450453ecb855d327f515d3ef7035f7bc9c5ad20508daf449df5. No lockfile existed or was generated. Node global tsc was available, not a clean npm installation.
- `npm ping --fetch-retries=0 --fetch-timeout=3000`: exit 1, `getaddrinfo EAI_AGAIN registry.npmjs.org`.
- `timeout 10s npm install --package-lock-only --ignore-scripts --no-audit --no-fund --fetch-retries=0 --fetch-timeout=1500 --loglevel=http` on isolated manifest copy: exit 124; EAI_AGAIN for @google/genai and @supabase/supabase-js; lock absent.
- `npm ci --include=dev`: exit 1 EUSAGE (missing lock).
- `npm run lint`: exit 2 TS2688 missing vite/client.
- `npm run build`: exit 127 vite: not found.
- No browser, live Express server, Netlify preview, PostgreSQL or Supabase acceptance passed or claimed.

## Remaining gates
Run `bash checks/recover-dependencies.sh` in a network-enabled environment without changing declared versions, review the actual generated lock, and finish clean installation, full typecheck, regression and production build. Test all six migrations in a disposable authorized Supabase project, including both SQL acceptance scripts, nested permission behavior, real concurrent sessions, RLS, atomic rollback, and retry after network interruption. Run browser tests before RC18. No production deployment authorized. Historical logs without scope/fixture identity cannot safely be deduplicated retroactively. Legacy careers without UUID share a reserved scope per owner; existing stale receipts already persisted after an old remote scope switch cannot always be reliably identified. Multiple-tab localStorage read-check-write is not a true cross-tab transaction. Conflict resolution still chooses one branch rather than merging. Privileged admin access, client-reported fixture identities, payload validation and legacy write compatibility require integration review. Old clients must upgrade after access migration; existing saved snapshots and history remain intact.

## Final regression
FINAL 67/67 passed; 0 failed; 81.50s including compile
All 67 node commands in checks/regression.sh were executed in four parallel workers after a fresh global TypeScript core compilation; all original tests retained. `verification/rc17-scope/regression-final.log` and regression.exit contain actual evidence.

## Archive integrity
Original files retained: 551/551. Total: 574. Added: 23. Changed: 6. Deleted: 0.
Changed files: CHANGELOG.md, CLOUD_SAVE_SETUP.md, checks/regression.sh, checks/tsconfig.regression.json, server.ts, src/lib/careerSync.ts.
