# Pitch Path V8.2 RC17 — Atomic Match Commit Candidate

**Status: candidate for testing, not approved. RC18 not started.**

## Baseline and changes
Continued exclusively from `PITCH-PATH-V8.2-RC17-REVISION-GUARD-CANDIDATE.zip`, SHA-256 `2cbf3f1be0a1060de1163c4d9dd415cca03cb55b61a8c80399acbe0d387b8ad4`. No GitHub, production Supabase connection, deployment, or production settings changes.

- Added optional atomic `commit` transport; actual Supabase client uses `commit_my_career_matches` and does not fall back to split writes. Local state/outbox stay together until acknowledgement; newly staged changes are retained during requests. The old transport interface is retained for regression and compatibility.
- New additive migration `202612030002_atomic_match_commit.sql`: calls prior checked RPCs in a single transaction under the owner advisory lock. On changed snapshot, revision advances under that lock; unchanged snapshot replay avoids another career history entry. Snapshot, Hall of Fame, match log and identity writes roll back together on failure. The new private identity table keys events by owner, career scope, season, fixture and both clubs; independent event UUIDs can refer to the same logical fixture. Conflicting persisted result payloads are rejected rather than silently overwritten. No existing rows are rewritten or backfilled.
- Optional `syncCareerId` snapshot field for explicitly started new cloud careers. Legacy saves remain readable without it and use reserved legacy scope. Prior queued logs retain their IDs and missing scope defaults to legacy. Existing local receipts remain in place.
- Added `checks/careerSyncAtomicRC17.cjs` and kept all 64 previous regression groups. Added an isolated SQL acceptance test `supabase/tests/rc17_atomic_commit.sql`, NOT executed. Updated setup and changelog.

## Actual verification
| Check | Result | Evidence |
|---|---|---|
| New test against old code | Failed: split save forbidden | verification/rc17-atomic/before.log |
| New test after correction | Passed, transactional mock | verification/rc17-atomic/after.log |
| All local regression groups | 65/65 passed, 0 failed; 78.88 s | verification/rc17-atomic/regression-final.log, regression.exit |
| Core TypeScript compile | Passed using global tsc, not npm install | verification/rc17-atomic/compile.log |
| Syntax transpile of three changed TS files | 0 diagnostics | verification/rc17-atomic/syntax.log |
| npm ping | EAI_AGAIN; exit 1 | verification/rc17-atomic/npm-ping.log |
| Lock generation (isolated copy of manifest) | EAI_AGAIN; timed out after 12s, exit 124, lock absent | verification/rc17-atomic/npm-lock.log |
| npm ci --include=dev | EUSAGE; missing lock, exit 1 | verification/rc17-atomic/npm-ci.log |
| npm run lint | TS2688: missing vite/client, exit 2 | verification/rc17-atomic/lint.log |
| npm run build | vite: not found, exit 127 | verification/rc17-atomic/build.log |
| Actual PostgreSQL/Supabase integration | Not run: no local PostgreSQL or authorized isolated instance | SQL test supplied but unexecuted |
| Browser/Netlify preview | Not run: build unavailable | release gate remains |

The new mock tests exercise rollback with rejected batch, lost acknowledgement, restart, independent event IDs for same fixture, conflicting score rollback, local edit during request, new career fixture reuse, legacy snapshot. Mock behavior is not proof that the SQL runs or that RLS works. Existing tests still cover competition/award idempotence. The 65 commands from checks/regression.sh were executed with four workers following clean compilation to a temporary directory; the old 64-command list was not pruned. The standalone new test was strengthened before the full run to assert the independent event IDs differ. No full application typecheck passed because dependencies are unavailable.

Actual commands for dependencies:
```
npm ping --fetch-retries=0 --fetch-timeout=3000
timeout 12s npm install --package-lock-only --ignore-scripts --no-audit --no-fund --fetch-retries=0 --fetch-timeout=1500 --loglevel=http
npm ci --include=dev
npm run lint
npm run build
```

## Remaining constraints and acceptance
- The SQL migration and acceptance script are untested in PostgreSQL/Supabase. Test on a separate authorized project, including real simultaneous transactions, account isolation, RLS, rollback of career/history/Hall of Fame/log records and retry after network failure. Do not deploy or execute against production. The SQL fixture uses synthetic owner claims and rolls back; it is not a real two-session test.
- Updated client requires the new RPC; without migration it fails closed and retains pending local data. Older direct inserts and previous clients are not protected by this new logical identity map. Historical rows lack fixture scope/identity and cannot be reliably deduplicated retroactively; legacy careers share a reserved scope per owner. The new identity map is client-reported, not anti-cheat validation. Explicit conflict resolution still selects one branch, not a semantic merge. Previous multi-tab atomicity limitations remain. The atomic RPC accepts a bounded JSON batch; excessive batch payload fails closed, requiring recovery rather than silently dropping logs.
- SQL acceptance script is opt-in for a test-only psql connection, not a production safety detector. Requires actual database testing. No real DB, RLS, browser, or cloud success is claimed.
- Package-lock.json remains absent. Manifest is byte-identical; no version changes. Run existing `bash checks/recover-dependencies.sh` in a network-enabled environment, then complete clean installation, typecheck, build and isolated database/browser testing before RC18.

## Archive integrity
535 original files retained; 6 changed, 16 added (including this report); 551 total, 0 deleted. Changed: CHANGELOG.md, CLOUD_SAVE_SETUP.md, checks/regression.sh, src/lib/careerCloudService.ts, src/lib/careerSync.ts, src/types/career.ts. All previous migrations, configuration and manifest preserved. No package-lock generated.
