# Pitch Path V8.2 RC16.3 — Unified Global Cup Engine

Baseline: RC16.2 (`8.2.0-rc.16.2`). Candidate: `8.2.0-rc.16.3`.

## Implemented
- `unifiedDomesticCup.ts` shares initial draw creation, knockout advancement, AI score simulation, aggregate results, extra time and penalties between managed and persistent world domestic cup editions.
- The application starts a fresh European career through `createUnifiedManagerCareer`. The next actual season initializes 11 editions in ten European countries; the preexisting constructor remains available for compatibility. Morocco retains its existing local cup because it is outside the ten-country persistent European world model.
- Existing saves without shared cup state preserve the old foreign simulation until their first appointment in a country or next season. At a supported mid-season cross-country hire, save the departing actual bracket and recover the destination edition; if the destination is still legacy, adopt its visible fixtures/results and preliminary byes. A legacy foreign edition keeps its single-leg format through the remainder of that season. Do not retroactively redraw historical results. A later return uses the saved bracket rather than a replacement draw.
- Shared editions use canonical fixture keys in the global calendar, individual due-date gating, actual recorded dates, a seven-day minimum first-leg/return interval in round planning, and aggregate winners. The managed match is not automatically played by the background simulation. Shared active Super Cup matches also enter combined scheduling; the normal supplied-result path settles only the selected match, while due AI matches settle separately.
- Persist results of previously managed and new shared foreign cup editions in optional `WorldCareer.domesticCupOverrides`. Integrate the data with global statistics, history and season qualification. For incomplete foreign shared editions, the season-completion date includes the remaining cup schedule as well as foreign promotion playoffs.
- Settle receipts for shared foreign editions during the season with the same fixture keys as the managed ledger. Preserve previously credited receipts, including at appointments and rollover. Managed shared editions use ledger prizes rather than paying the same direct budget bonus twice.
- Update Competition Hub to display individual shared fixture dates and correct legacy single-leg rules. Existing saves without the optional fields can continue to load.

## Verification performed
- Core TypeScript compilation passed.
- All 60 check invocations from checks/regression.sh passed on the final compiled code, executed in three batches. No preexisting regression check removed or weakened; two new groups added.
- `unifiedDomesticCup.cjs`: original managed score of nine goals, preservation on departure/return; adoption of already played FA Cup and EFL Cup results; forced postponed tie and 19:00 gate; background results and finance idempotence; cloud JSON roundtrip; malformed season rejection.
- `unifiedFreshCups.cjs`: 11 European domestic editions, matching managed/world draw and fixture identities, conflict/rest checks on the fresh global calendar, EFL first/second leg progression and seven-day rest, 16:00/17:00 result gate, live receipts and idempotence, JSON roundtrip and Moroccan local compatibility.
- App.tsx transpilation syntax check passed (zero syntax diagnostics). This is not full frontend type checking or browser validation.
- Production build attempted and failed with exit 127: `sh: 1: vite: not found`. Dependencies are not installed. No package dependency versions changed; no Netlify deployment, live Supabase test, or graphical 2D/3D test performed.
- All 454 prior files preserved. No Supabase schema, credentials or settings changed. Keep RC16.2 as rollback reference.

## Remaining limitations / decisions
- Old in-progress editions not yet adopted remain on the legacy world projection and old rollover settlement until appointment or season rollover. This is intentional to preserve results rather than rewrite a save. The original legacy direct round APIs still allow round-level settlement when invoked outside the normal shared match path.
- The persistent European world covers ten countries. Morocco remains on the local model. Federation rules and prize amounts remain the game's approximations.
- Shared active cup state is authoritative in the career board; the world copy is refreshed on departure and used with the active board overlay for calendar/rollover. This is not a fully normalized single-store database architecture. Foreign Super Cup projections still use deterministic replay unless an actual override exists.
- The tests verify a fresh conflict-free global plan and selected postponement, hire, ledger and knockout cases. They do not prove every possible dynamic rescheduling sequence, every country-pair transfer, multiple full new-model seasons or long-career performance/storage. A full real-game season using the new shared model and production browser test are outstanding.
- JSON roundtrip checks are local simulations, not direct live Supabase validation. Production build remains blocked by missing Vite. Treat this ZIP as a release candidate, not a production-approved build or a guarantee that every prior simulation limitation is closed.
