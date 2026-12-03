# Pitch Path V8.2 RC17 — Revision Guard Candidate

**Candidate for testing; not approved for release. RC18 not started.**

## Reference and scope
Continued from `PITCH-PATH-V8.2-RC17-DEPENDENCY-RECOVERY-CANDIDATE.zip` (SHA-256 `e2b604905a2b6946a05d493f52340e2f96c43f1a3672e97e1081bbb04ea2d16b`), not RC16.3. The manifest and production configuration were not changed. No GitHub access, production Supabase call, database migration execution, or deployment was performed.

## Actual changes
- `src/lib/careerSync.ts`: require the acknowledged career revision for every queued match-log upload; refuse to send without one. A rejected request keeps the durable outbox and local state intact.
- `src/lib/careerCloudService.ts`: use the new `record_my_match_checked` RPC; map PostgreSQL 40001 to CareerConflict. Fail closed on missing RPC instead of using an unguarded insert.
- `supabase/migrations/202612030001_match_revision_guard.sql`: additive authenticated RPC, owner verification, same per-owner advisory lock as checked career save, revision check, idempotent same-ID/same-payload insertion, rejection of different payload with the same ID. No schema/table data rewrite; not applied anywhere. Existing direct INSERT grant retained for old clients, so those clients do not receive this new guard.
- Added `checks/careerSyncRevisionGuardRC17.cjs` to the unchanged existing regression list; new mock interleaves a second device save between career upload and log upload. Preserved initial failure log: expected CareerConflict but received AssertionError (missing revision argument). After correction: stale log rejected, both branches retained, restart and explicit local-branch resolution succeed, replay leaves one log. Test is a mock, not a live database exercise.
- App/gameplay engines, dependencies, older migrations, prior verification records and save format unchanged. Setup instructions and changelog appended.

## Actual verification (this session)
| Gate | Result | Evidence |
|---|---|---|
| Initial new regression on old code | Failed, missing revision argument | verification/rc17-guard/before.log |
| New regression after fix | Passed, exit 0 | verification/rc17-guard/after.log |
| All local regression groups, clean core compilation | 64/64 passed, 0 failed, exit 0; 112.0 seconds | verification/rc17-guard/regression-final.log, regression.exit, regression-compile.log |
| Changed TS files syntax transpilation | 0 syntax diagnostics | verification/rc17-guard/syntax.log |
| npm registry ping | Failed: EAI_AGAIN registry.npmjs.org, exit 1 | verification/rc17-guard/npm-ping.log |
| Lock generation in isolated temporary manifest directory | Failed: requests EAI_AGAIN, stopped after 15 s, exit 124; no lock | verification/rc17-guard/npm-lock.log, npm-lock.exit |
| npm ci --include=dev | Blocked EUSAGE: missing lockfile, exit 1 | verification/rc17-guard/npm-ci.log |
| npm run lint | Blocked TS2688: missing vite/client, exit 2 | verification/rc17-guard/lint.log |
| npm run build | Blocked vite: not found, exit 127 | verification/rc17-guard/build.log |
| Live isolated Supabase/PostgreSQL | NOT RUN; no available isolated authorized test project or local PostgreSQL | migration not applied; setup acceptance instructions appended |
| Browser/Netlify preview | NOT RUN; build unavailable | release gate remains |

Local tests use global TypeScript and exact 64 node commands from the serial regression script in four parallel workers; not a clean npm install. The new driver and logs are separate from earlier 63-group results.

Commands used for dependency diagnosis:
```
npm ping --fetch-retries=0 --fetch-timeout=3000
timeout 15s npm install --package-lock-only --ignore-scripts --no-audit --no-fund --fetch-retries=0 --fetch-timeout=1500 --loglevel=http
npm ci --include=dev
npm run build
npm run lint
```
No package-lock.json was generated or fabricated; package.json remains byte-identical. Dependency resolution still requires network access and actual registry availability of declared versions.

## Limitations and next gate
The RPC is a candidate migration, not verified in PostgreSQL. Apply only in a separate authorized test project, following CLOUD_SAVE_SETUP.md, then test revision races, duplicate exact payloads, conflicting payloads, wrong ownership, anonymous denial and RLS. Until installed, updated client log uploads fail closed and remain queued. Career/Hall of Fame snapshot and match log are still separate transactions; guard prevents an intervening checked save during log acceptance but does not create a single transaction covering the earlier snapshot and log. Different event IDs for the same real match across independent devices are not globally deduplicated; older direct inserts are not covered. No changes to historical log records or merge policy; previous local-tab atomicity limits remain. Do not apply to production or advance RC18 until clean dependency installation, typecheck, production build and isolated live verification pass. To resume dependency recovery run `bash checks/recover-dependencies.sh` in a network-enabled environment.

## Archive integrity
Original files: 513; missing: 0; changed: 5; added: 22; total: 535.
Changed: CHANGELOG.md, CLOUD_SAVE_SETUP.md, checks/regression.sh, src/lib/careerCloudService.ts, src/lib/careerSync.ts.
Manifest unchanged; previous migrations unchanged; no lockfile generated.
