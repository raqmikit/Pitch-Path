# Release blockers
- Native Supabase Auth, identity mapping, bulk migration and historical match log migration remain pending.
- No optimistic concurrency/version conflict detection yet; atomic writes retain history but last writer wins.
- Local storage is still single-slot; offline sync, account-specific storage and recovery UI remain pending. Do not use shared devices for sensitive saves.
- Historical snapshots have no retention policy; establish one before production.
- Existing reference world database remains TypeScript; normalization and import deferred.
- Match log retries are not idempotent; polling is not realtime.
- No verified build or live tests. This is a staging-only preview, not completed V1.0.

## V2 preview
Contract expiry is advisory; unemployment, dismissal, full job market, expanded coaching licenses and global simulation remain unimplemented. Existing Firebase authentication remains. Full build and browser/cloud verification blocked. Historical spells before upgrade cannot be reconstructed. Reputation snapshots cover league/cup/club/season transitions, not all actions. Existing Hall of Fame limits remain.

V2.1: See CAREER_CORRECTION_REPORT.md for unemployment and job market limitations. Full browser/build and cloud verification pending.

## V3.0
- Full build blocked: Vite not installed. Browser visual and interaction testing pending. Individual tab redesign pending.

V3.1: Browser layout, full build and live cloud tests remain unverified.

V4.0: live 2D/3D tactical integration, calibration, malformed legacy lineup repair and full build remain unverified or incomplete.

## V4.1
- Full build blocked; browser/cloud/3D untested. Opponent analysis, live substitutions and complete tactical undo snapshots remain pending.

## V4.2
- Dependency installation/build blocked by unavailable npm cache/network; live auth and cloud tests pending.
- Old account IDs require administrator-verified migration; no automatic mapping.
- Local save is shared on device; declining import disables cloud writes for session. Full per-account local isolation remains pending.

## V4.3
- Full build and live database security tests pending. Local/cloud conflict selection manual; leaderboard client-reported; match log write separate.
