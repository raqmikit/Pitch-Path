# Pitch Path V8.2 RC17 — Recovery / Idempotency follow-up

**Status: candidate for testing; not approved for release. RC18 not started.**

## Baseline and actual changes
- Reference archive: `PITCH-PATH-V8.2-RC17-CLOUD-SYNC-CANDIDATE.zip`, SHA-256 `cad004301b70c9f71d5573eba5c81779ff842b58cd6610b9d2a9e942ded42efa`. The entire archive was extracted; RC16.3 was not used as a source for this follow-up.
- Existing `careerSync.ts`, `careerCloudService.ts`, App wiring and two RC17 test suites were inspected. Prior report and logs are retained. The original report states 60 prior groups + two new groups passed but not together after the final prior change.
- A new test exposed a defect: re-staging a confirmed match after the outbox drained generated a second UUID; assertion `2 !== 1`. The failure is preserved in `verification/recovery-before.log`.
- `src/lib/careerSync.ts`: added optional, persistent per-journal match receipts keyed by season, fixture and clubs; compared score/rating/outcome signature. A matching replay does not queue a second entry; a conflicting replay throws before committing. Old journals derive receipts from pending entries, preserving their UUID. Fresh explicit new-career commits reset receipt scope. Existing JSON envelope version, local key and transport are unchanged.
- `src/App.tsx`: forwards the existing `newCareer` flag to the journal, so a new career can legitimately reuse fixture IDs. No other gameplay/UI changes.
- `checks/careerSyncRecoveryRC17.cjs`: added tests using real competition/finance/calendar engines and an in-memory CAS/outbox simulation. Appended suite to `checks/regression.sh` without removing any prior checks. Changelog appended. No changes to package.json, Supabase migrations/configuration, dependencies, or production data.

## New executable recovery tests
All five groups in the new suite passed after correction (see `verification/recovery-after.log`):
1. Played 4–1 fixture, disconnected before upload, restarted with dirty local journal, confirmed remote still contained the older snapshot. On reconnect and simulated lost match-log acknowledgment, then restart, the entire local snapshot arrived remotely, exactly two snapshot writes total and one log, no pending work.
2. Replayed the same actual result and callback after acknowledgment and again after restart. Verified unique result, unchanged competition statistics history, identical ledger/transfer budget and exactly one log. This is the previously failing test.
3. Independent changes on two mock devices (local clock versus remote coach first name): CAS conflict preserves both, explicit local resolution keeps the other branch in a durable backup. No automatic field-level merge. The existing suite also tests choosing the remote branch.
4. Raw v2 fixture with optional world/finance/statistics fields removed: empty remote migration, journal restart, and identical legacy remote without duplicate write. Previous divergent legacy test remains. This is a constructed legacy-shaped fixture, not a user's actual archived save.
5. Previous RC17 journal without receipts but with pending event: existing UUID reused. Conflicting score rejected before state change. Explicit new career can reuse fixture IDs.

## Verification gates
| Gate | Actual result | Evidence |
|---|---|---|
| All local regression groups, final source | 63/63 passed, 0 failed, exit 0; 96.3 seconds | `verification/regression-final.log`, `.exit` |
| Regression core TypeScript compilation | exit 0 | `verification/regression-compile.log` |
| Changed App and sync TS syntax transpile | 0 syntax diagnostics, exit 0 | `verification/syntax.log` |
| Clean install | BLOCKED, exit 1, EUSAGE | `verification/npm-ci.log` |
| Lock generation | BLOCKED, exit 1, EAI_AGAIN registry.npmjs.org | `verification/npm-lock.log` |
| Production build, final source | BLOCKED, exit 127, vite: not found | `verification/build-final.log` |
| Full frontend typecheck | BLOCKED, exit 2, TS2688 missing vite/client | `verification/lint.log` |
| Actual Supabase test project, CAS/RLS/auth/network | NOT RUN; no isolated authorized project | `verification/ENVIRONMENT.md` |
| Browser/Netlify production preview | NOT RUN; no successful build | `verification/ENVIRONMENT.md` |

Local regression was executed using a clean temporary core compilation and the exact 63 node commands enumerated from `checks/regression.sh`, in four parallel workers (`verification/run-regression-parallel.py`), not by running the serial npm wrapper. No test assertion was removed. The new test is in the original serial script as well. The audit output is captured in the final log rather than redirected into a temporary file. Mock transport is not proof of actual PostgreSQL/Supabase behavior. The global TypeScript compiler is not a clean dependency installation.

## Remaining limitations and decisions
- Receipt deduplication is scoped to the local journal, not a database-wide natural-key constraint across devices. Already acknowledged events from versions before this fix cannot be reconstructed from a drained outbox. Explicit remote-branch selection clears the local receipt scope with the losing branch backed up; a different device creating a new career is not a globally synchronized receipt scope. The core result and finance engines' idempotence remain unchanged. Real database log uniqueness across independent devices and historical duplicate reconciliation are not established. Receipts grow with matches, so long-career storage size remains to be measured.
- No automatic merging of independent edits; user chooses one full branch and the other is backed up. Existing non-atomic log versus career RPC and simultaneous tab-write constraints remain. No production migration was added or applied. Actual CAS/RLS behavior and clean build remain release gates.
- To resume: recover the exact lockfile from the project's trusted source, or generate it in a network-enabled environment (`npm install --package-lock-only`), reviewing resolution against unchanged package.json. Then `npm ci --include=dev`, `npm run lint`, `npm run test:regression`, `npm run build`, `node checks/deployArtifact.cjs`. Validate actual Supabase in an isolated authorized test project, including RLS, retry, independent devices, CAS and duplicate match logs. No deployment until authorized. RC18 is not started.
