# V1.0-preview.1 (not approved)
- Supabase-first career writes, reads, match logs and leaderboard; errors propagated.
- Retained Firebase authentication and legacy career import; original cloud service archived for rollback.
- Full JSON career snapshot rather than lossy Firestore field projection.
- Atomic career/leaderboard SQL RPC with previous snapshot history.
- Local import confirmation, larger request limit, stronger basic payload validation.
- Polling replaces Firestore subscriptions for cloud lists.

## V2.0 career preview
- Optional professional career state: contract term, renewal, completed club/season spells, reputation snapshots and deduplicated achievement IDs.
- Career panel in existing life tab; preserves original UI and save version.
- Reject invalid or duplicate league results, repeated identical national appointment, malformed interview answers.
- Tests for legacy initialization, renewal, club move, result idempotency and 20 seasons.

## V2.1 correction preview
- Employment status, resignation, contract expiry at season transition, dismissal after three consecutive low-confidence league rounds, job-search screen and rehire.
- Existing JSON save schema extended with optional fields; no SQL migration.

## V3.0 UI/UX preview
- Responsive manager workspace, mobile quick navigation, section heading, drawer keyboard handling and search interaction improvements.
- No schema or game engine changes.

## V3.1 UI correction
- Inbox search, unread filter, selection consistency and responsive management safeguards.

## V4.0 tactical preview
See TACTICAL_ENGINE_REPORT.md for changes and limitations.

## V4.1
- Saved lineup repair and formation snapshot restoration; 32 runtime tests passed.

## V4.2
- Replaced authentication client and server verification with Supabase; added email login, signup, recovery and optional Google OAuth dialog.
- Removed obsolete provider dependencies, configuration, rules, legacy client and stale lockfile; regenerate lockfile on installation.
- Guarded cloud writes until account hydration/import decision. Existing remote data untouched.

## V4.3
- Direct Supabase SDK cloud persistence, owner-checked atomic RPC, scoped local storage, explicit sync feedback and Netlify build configuration.

## V4.4
Cloud authoritative hydration and optimistic concurrency guard. See V44_SYNC_REPORT.md.

## V5.1 prototype
Standalone competition scheduling and standings; see V51_REPORT.md.

## V5.2
- Expanded playable English reference roster to 92 clubs; see V52_REPORT.md.

## V5.3
German playable roster expansion; see V53_REPORT.md.

## V5.4
Spanish candidate roster: 82 clubs in four league groups. Group-aware promotion pending.

## V5.5
Italian candidate roster and five playable league groups; see V55_REPORT.md.

## V5.6 France preview
53 French clubs, National added; targeted tests passed. See V56_REPORT.md.

## V5.7
Portuguese candidate roster: 56 clubs, 4 groups/leagues; targeted compile and fixture checks passed.

## V5.8 — Belgium candidate expansion
See V58_REPORT.md and V58_TEST_RESULTS.txt.

## V5.9
Dutch candidate roster: 56 clubs across three tiers; independent tests in V59_TEST_RESULTS.txt. See V59_REPORT.md.

## V5.10
Turkish candidate roster and four league groups; see V510_REPORT.md and V510_TEST_RESULTS.txt.

## V5.11
Greek candidate roster expansion; see V511_REPORT.md and V511_TEST_RESULTS.txt.

## V5.12
Independent domestic cup prototype for ten countries; see V512_REPORT.md.

## V5.13
Independent promotion/relegation preview and five-season regression check. See V513_REPORT.md.

## V5.14
Independent split league and playoff tie preview.

## V5.15
Independent Champions League preview; see V515_REPORT.md and V515_TEST_RESULTS.txt.

## V5.16 — European Cups preview
Added Europa and Conference standalone draws, ranking and knockout reuse. Synthetic entrant tests passed; official rosters, calendar, qualification and career integration remain pending.

## V5.17
- Configurable UEFA qualification and coefficient preview; see V517_REPORT.md.

## V5.18
- Partial official historical membership and structural audit; explicit unverified status for remaining leagues.

## V5.19
Partial world career snapshot and season orchestrator; integration remains incomplete.

## V5.20 QA preview
- Regression runner and odd-sized league calendar count correction. Full build and integration pending.

## V5.21
Partial manager season rollover integration and regression checks. Full build blocked by missing dependencies and registry DNS.

## V5.22
Live membership in world UI, club changes and season scorer initialization; regression tests passed. Netlify build pending.

## V5.23
Cloud snapshot validation and expanded round metadata; offline regression tests. No database migration.

## V5.24
Historical DFB 3. Liga membership audit; 40 verified memberships total.

## V5.25
Added regression gate to Netlify build, Node 22 configuration, and missing rollover/membership regression checks. See V525_REPORT.md.

## 6.0.0-rc.1
- Added deployment artifact gate and acceptance checklist. No live deployment.

## 6.0.0-rc.2
- Pin esbuild 0.28.2 to address Netlify ERESOLVE. Regression suite passed locally; cloud build pending.

## V6.0 RC3
- Fix TS5112 with dedicated regression tsconfig and pinned TypeScript 5.8.3. Regression suite passed locally. Netlify build pending.

## V7.0 RC1
- Shared player ability engine, age/participation progression, training safeguards and development outlook. See V70_REPORT.md.

## V7.0 RC2
Player personality, seasonal valuation and history; tests deferred.

## V7.0 RC3
- Shared 19-attribute model and unified detail/3D adapter. Tests deferred.

## V7.0 RC4
Persistent focused attributes and seasonal growth budgets. Tests deferred.

## V7.0 RC5
- Player lifecycle and retirement archive, season rollover integration. Tests deferred.

## 7.0 RC6
- Player lifecycle integration, archive UI, capped forecast and proxy attributes. Tests deferred.

## V8.0 RC1
- Medical engine and squad injury labels; tests deferred.

## V8.0 RC2 — Netlify regression fix
- Normalize missing and numeric player IDs before attribute hashing.
- Add identity fallback regression cases.
- Full regression script passed; Vite build not verified.

## V8.0 RC3
- Persistent fatigue, readiness display, match/training integration and injury risk.

## V8.0 RC4
- Estimated travel burden integrated into post-match fitness; optional rest-days calculation for future calendar. Tests deferred.

# V8.0 RC5 — Rehabilitation
Cumulative RC4 archive. Medical records now carry optional rehabilitation progress; injured players progress to 70% on clearance, then 100% over two recovery rounds. Supervised rehab or recovery week adds 4 stamina during injury and applies a 0.65 injury-risk multiplier when available. Rehab plans also reduce chronic fatigue. Squad UI displays treatment, rehabilitation or gradual return. No SQL changes. No tests executed. Round-based simulation; no real dates, medical clearance remains advisory after injury, no separate medical center yet.

## V8.0 RC6
- Medical center and physiotherapy upgrades and medical simulation integration. Tests deferred.

## 8.0.0-rc.7
- Added travel calendar and congestion integration; see V807_REPORT.md.

## V8.0 RC8
- Medical lineup repair, readiness integration and offseason fatigue recovery. See V808_REPORT.md.

## 8.1.0-rc.1
- Unified calendar foundation and dated league agenda.

## V8.1 RC2
- Domestic cup calendar and next-event dispatch.

## V8.1 RC3
- Champions League league-phase career preview and calendar integration.

## V8.1 RC4
- Europa and Conference league-phase career calendar and simulation.

## V8.1 RC5
- Integrate domestic ranking and cup qualification into next-season European entrants.

## 8.1.0-rc.6
- Competition window reservation and managed-calendar conflict avoidance.

## V8.1 RC7
- Date-driven deterministic world league standings and consistent season rollover.

## V8.1 RC8
- Cross-competition travel and fatigue integration. See V818_REPORT.md.

## V8.1 RC9
Unified agenda, dashboard and Continue action.

## V8.1 RC10
- Season completion gates, overdue continue handling, persisted cup dates, season reset. See V8110_REPORT.md.

## V8.2 RC1
- Central competition registry and participation overview; navigation renamed.

## V8.2 RC2
Shared league scheduling and provisional ranking policy; regression passed.

## 8.2.0-rc.3
Domestic cup career coverage for nine additional countries; provisional 16-team format.

## 8.2.0-rc.3.1
Expanded domestic cup brackets and calendar stages.

## V8.2 RC3.2
- Simulation cup rules registry, tier-prioritized preliminary entry, extra time before penalties where configured.

## V8.2 RC3.3
Two-leg domestic cup semifinals, aggregate resolution, calendar reservation and regression.

## 8.2 RC4
Standalone Super Cup engine and regression tests. Career integration pending.

## V8.2 RC4.1
Super cup career integration; see V8241_REPORT.md.

## 8.2.0-rc.5
Advanced qualification allocator and world rollover integration; regression passed.

## 8.2.0-rc.5.1
Partial advanced qualification: evidence validation, qualifying round primitives, expanded rollover eligibility.

## 8.2.0-rc.6
Shared UEFA draw validation and balanced career fallback; local regression passed.

## 8.2.0-rc.7
Live European standings and final phase classification.

## 8.2.0-rc.8
European knockout core, immutable stage history and JSON regression. Calendar/UI integration pending.

RC8.1: persistent knockout state, calendar windows and round dispatch.

## 8.2.0-rc.8.2
European background simulation, titleholders, registry and travel integration.

## 8.2.0-rc.8.3
- Correct deciding-leg penalty orientation and add final knockout regression.

## 8.2.0-rc.9
- Country promotion simulation policies and persisted promotion playoffs.

## RC9.1
Dated promotion playoff history and competition UI.

## RC9.2
Promotion playoff calendar and tactical simulation integration; see V8292_REPORT.md.

## 8.2.0-rc.9.3
- Validate promotion score overrides and synchronize calendar weekday. Add career calendar and membership regression.

## RC9.3.1
- Added manager season transition integration regression for promotion playoffs; full regression passed.

## 8.2.0-rc.9.3.2
- Route promotion matches through shared tactical 2D session and validated result recorder; add regression coverage.

## 8.2.0-rc.9.3.3
- Separate 2D/3D promotion launch options; shared result recorder; regression and static wiring checks.

## RC9.3.4
Promotion calendar chronology, actual played dates, delayed final spacing and regression coverage.

## RC9.3.5
- Promotion player statistics, fitness, travel and coach career totals; regression coverage.

## RC9.3.6
- Validate promotion snapshots on save/hydration and local load; regression coverage for restore and malformed data.

## 8.2.0-rc.9.3.7
- Preserve promotion scores and player statistics across season rollover.
- Add end-to-end engine and cloud serialization regression.

## 8.2.0-rc.10
- Managed-club calendar conflict resolution, actual league dates and travel integration.

## RC10.1
World league calendar and deterministic result cutoff; regression passed.

## RC10.2
Date-gated world domestic cup calendar and rollover integration.

## RC10.3
Shared European calendar and date-gated world projection; see V82103_REPORT.md.

## RC10.4
Global domestic league/cup conflict resolution; regression passed. European and user-date synchronization pending.

## RC10.5 — Rest and travel (partial integration)
Actual-date recovery calculation and tested combined European planning projection. Live simulation integration pending.

RC10.5 individual fixture checkpoint: date/hour gated AI league-phase simulation, regression passed. Not wired to production calendar or knockout yet.

## RC10.5 integration validation
Remaining regression checks passed in separate batch; see V82105_FINAL_REPORT.md.

## 8.2.0-rc.10.6
- Persist pending user calendar dates by season and club; agenda improvements and regression check.

## 8.2.0-rc.10.7
- Manual European fixture simulation, calendar integration and regression batches.

## 8.2.0-rc.11
Competition finance ledger, settlement, board view and regression checks.

## V8.2 RC11.1 — Competition finance integration candidate
- Consolidated competition revenues and persistent AI receipts.
- Competition-adjusted world club transfer budgets, backward-compatible reconstruction and season carryover.
- End-of-season league prize allocation and world domestic cup settlements outside managed countries.
- Job offer and new-club budget integration; avoid recrediting previously paid events.
- Settle final background European matches before clearing old-season competition state.
- Dedicated European knockout, super cup, world finance, legacy and cloud snapshot checks.
- Provisional simulated rates; full economic AI and live deployment not validated.

## 8.2.0-rc.12 — Competition Statistics Engine
- Unified result-based team statistics and phase filters, date-gated world league and domestic cup results.
- Managed player per-match records, deterministic score-only attribution, coverage indicators and archived stints.
- Additive snapshot validation and statistics panel. Final core regression passed in four batches; production frontend build unavailable (Vite not installed).

## 8.2.0-rc.13 — Competition History
- Added cumulative edition history, championship records, ranking and match archive, promotion moves, historical player-stint view, validation and local quota warning. All 53 core regression groups passed; production build unavailable (Vite not installed).

## 8.2.0-rc.14 — Competition Hub
- Unified, participation-driven competition page; seven scoped views, calendar-safe actions, reusable local tables/brackets, UEFA standings and knockout results, world explorer preserved.
- Read-only projection and 54 regression groups passed; production build blocked by missing Vite.

## 8.2.0-rc.15 — Match Integration
- Unified due-event live 2D/3D and tactical simulation recording across competitions.
- Exact score overrides for domestic/European/Super Cup engines; match details, fitness, career totals and Super Cup shootout archive.
- Updated dashboard, agenda and competition hub; regression check `competitionMatchIntegration.cjs`.
- Core regression passed in 3 batches. Production build blocked by missing Vite dependencies; candidate only.

## V8.2 RC16 — World Simulation candidate
- Date-gated background league/cup/Super Cup/UEFA opponents; external deterministic date locks, partial knockout results, actual previous-stage scheduling, 56 regression check invocations passed.
- Candidate only: production build unavailable (`vite: not found`); legacy round simulation and global scheduling gaps documented in V8216_REPORT.md.

## 8.2.0-rc.16.1 — Advanced World Simulation candidate
- Date-gated league match integration, mid-season league continuity, foreign EFL/Super Cups, foreign playoff results, history and finance, and regression coverage. See V82161_REPORT.md for remaining limitations.


## V8.2 RC16.2 — Global Simulation Consistency (candidate)

- Foreign playoff conflict reservations and mandatory completion before covered-career rollover.
- Agenda activity settlement and end-of-season continuation UI.
- Super Cup cross-country score/bracket continuity and live foreign Super Cup receipts.
- 58 regression check invocations passed; full production build blocked by missing Vite. Remaining global cup consistency gaps documented in V82162_REPORT.md.


## V8.2 RC16.3 — Unified Global Cup Engine (candidate)
- Shared domestic draw, AI simulation and knockout progression for new application careers and future seasons.
- Preserve recorded national cup fixtures during mid-season appointments, including legacy foreign editions.
- Canonical global fixture identifiers, per-tie scheduling for shared editions and live domestic cup receipts.
- Two new regression groups; all 60 groups passed. Production build remains blocked by missing Vite.

## V8.2 RC17 — Durable Cloud Sync (candidate, release gate not passed)
- Persist the full local career, base cloud revision, pending upload fingerprint and match-log outbox together per authenticated owner. Legacy v2 local snapshots are accepted.
- Retry interrupted saves and match logs with stable IDs; recover from a committed upload whose acknowledgement was lost; preserve competing branches and require explicit conflict resolution with a local backup.
- Use the existing checked Supabase RPC and RLS policies. No production access, migration execution, or configuration changes.
- Original 60 regression checks passed; two additional RC17 groups passed against an in-memory transport. Production build and frontend typecheck blocked by missing dependencies; no live Supabase or Netlify validation. RC18 not started.

### RC17 follow-up — recovery/idempotency candidate
- Continued from the complete RC17 Cloud Sync Candidate. Durable per-journal match receipts now survive acknowledged outbox removal and restart; duplicate callbacks are suppressed and conflicting scores rejected. Existing v1 journals derive receipts from their pending entries; explicit new-career commits reset the receipt scope.
- Added `checks/careerSyncRecoveryRC17.cjs` to the regression script. Initial confirmed-replay assertion failed (2 logs instead of 1), then passed after the fix. See `verification/` and `RC17_RECOVERY_REPORT.md` for full regression and release gates.
- No dependency version, production configuration, or SQL changes. Live Supabase and clean production build remain required before RC18.

### RC17 — Revision Guard Candidate
- Continue from Dependency Recovery Candidate; retain all previous source and verification records.
- Pass acknowledged career revision to match-log transport; new additive `record_my_match_checked` RPC serializes log acceptance with checked career saves and rejects a stale revision (40001). Same event ID and same row is idempotent; a differing row is rejected (23505).
- Add regression `careerSyncRevisionGuardRC17.cjs` for a second-device save between snapshot upload and log upload, durable restart, explicit branch recovery and replay.
- npm remains unreachable; no lockfile fabricated, no dependencies modified, no production database changes. SQL deployment/test and clean production build remain required; no RC18.

## V8.2 RC17 — Atomic Match Commit Candidate
- Added transactional career/Hall of Fame/match batch commit RPC and private scoped fixture identity mapping; additive migration, not applied.
- Durable journal retains state and outbox until the atomic transaction is acknowledged; explicit new career scope, legacy compatibility, independent event-ID replay deduplication in the new path.
- New local transactional mock regression; all 65 local regression groups passed. Production dependency installation/build and live Supabase integration remain blocked; candidate only.

### RC17 Scope Isolation & Atomic Write Access (candidate)
- Fixed stale local match receipts when a clean account adopts a new remote career scope; retains receipts for the same scope and preserves dirty conflicting branches.
- Legacy Express split-write routes retain authentication and now reject writes explicitly (409 ATOMIC_COMMIT_REQUIRED); read routes unchanged.
- Added migration 202612030003_atomic_write_access.sql to remove ordinary client bypass permissions while preserving the atomic RPC and prior migrations. Candidate only; no database migration applied.
- Added scope and legacy-write regression groups and a test-only SQL permission script. Old saved snapshots remain readable; outdated clients must upgrade before cloud writes after the migration.

## V8.2 RC17 — Tab Write Guard candidate
- Exclusive per-origin, per-career browser Web Lock held for the account or guest writer lifetime. Reject competing tabs; re-open after closing the original tab, rather than silently acquiring with a stale snapshot.
- Guest writes keep the original v2 JSON format; the journal retains its existing syncVersion 1 format. Both check for non-cooperating external storage changes before writing.
- Closing an authenticated session defers explicit lease release until in-flight synchronization and conflict resolution settle; pending journal stays recoverable.
- Add careerTabLeaseRC17 regression and a standalone Chromium test harness. Local regressions 68/68; Chromium navigation denied by environment policy, so real browser integration is NOT verified. No dependency, database migration, production setting or deployment changes.
