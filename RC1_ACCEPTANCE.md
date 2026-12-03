# Pitch Path 6.0 RC1 — acceptance checklist
Status: candidate for testing, not stable. Use a separate Netlify site or deploy preview connected to the source repository; do not upload source ZIP via static drag-and-drop. Build command npm run build:verified; publish dist; Node 22. Ensure dev dependencies are installed. Add the exact preview origin to Supabase Auth redirect allowlist if required; do not replace production URLs. Use a dedicated test account and new career. No SQL changes.

- [ ] npm installation and regression gate pass; retain deploy log.
- [ ] Vite build and deployment artifact gate pass.
- [ ] Home, login, refresh, mobile and desktop navigation work without console errors.
- [ ] Google OAuth returns to preview; sign out and back in.
- [ ] Create European career; check club, fixtures, standings and match results.
- [ ] Finish season; check promotion/relegation, new fixtures and world encyclopedia.
- [ ] Switch club; check season consistency and fixtures.
- [ ] Save, reload, sign out/in and open on second device; compare world membership and season.
- [ ] Test separate accounts and confirm no cross-account save access.
- [ ] Test simultaneous saves and offline recovery; record conflicts.
- [ ] Verify domestic and European competition integration, qualification and history.
- [ ] Complete official roster/rules verification (currently 40/737 historical memberships verified).

Rollback: leave production deployment unchanged; remove preview only if desired. No database deletion. Record failures with browser, steps, expected/actual result and console/build logs. Stable release blocked until outstanding acceptance criteria pass.
