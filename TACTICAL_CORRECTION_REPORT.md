# V4.1 Tactical correction
- Repair saved advanced lineups on local load and cloud hydration in App. Invalid, injured, duplicate and wrong goalkeeper assignments cleared; intentional empty positions retained. Starter flags synchronized.
- Explicit slot snapshots take precedence over automatic formation assignment during undo/redo.
- 32 Node runtime tests passed after correcting a test fixture that modified a derived copy rather than persisted state. Core TypeScript check passed. Test type checking lacks Node declarations. Full build blocked (Vite unavailable). Browser, live Supabase and 3D not tested. Opponent analysis and live substitutions remain pending. Undo snapshots still do not capture all tactical settings.
- No database migration. Rollback: retain V4.0 archive and backup saves before upgrading.
