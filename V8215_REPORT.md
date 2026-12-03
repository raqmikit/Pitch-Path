# Pitch Path V8.2 RC15 — Match Integration

Baseline: RC14 Competition Hub Candidate. Version 8.2.0-rc.15. Cumulative candidate, not production-certified.

## Implemented
- New `src/game/competitionMatchIntegration.ts`: selects the due global calendar event, rejects non-user live events, early/stale/duplicate/negative scores; routes league, promotion, domestic cup, UCL/UEL/UECL and Super Cup results to their existing engines. Detailed simulation uses the same route as live completion.
- `App.tsx`: both 2D and 3D sessions use the actual next fixture, club, season and competition guard, and record the completion payload; simulation and legacy cup button route to the shared handler. The debug autostart falls back to a non-career friendly when no official event is ready. `DashboardTab`, `AgendaTab`, `CompetitionHub` and `ManagerHub` expose both views for user fixtures; dashboard offers a matchday advance when needed.
- Domestic cup, European league/knockout and Super Cup engines accept a supplied score without replacing it with score-only simulation. Domestic cup and Super Cup resolve other ties in the current round via existing simulation. European individual match recording remains date-gated. Pending same-round AI domestic/Super Cup events no longer precede the managed fixture; played events remain available. The existing calendar/season transition guards remain in place.
- New non-league user result route captures real/simulated detail, match summary, career counts, travel and fitness. Existing finance settlement in App commit remains in place. Super Cup penalty metadata added to results, hub and season history; old saves need no migration. League/promotion recording paths retained.

## Verification
- TypeScript core compilation: PASS.
- All 55 check invocations from regression.sh, run in 3 batches on the final core source: PASS. Some checks print multiple assertions and nested suites; count refers to invocations, not individual assertions.
- New tests: early and stale result rejection, invalid scores, exact live result and duplicate rejection, league/local cup/UCL league-phase/Super Cup, cloud JSON, event attribution, actual two-leg European aggregate/shootout, promotion semifinal/final and season gate; Super Cup finance settlement idempotence. The knockout test initially used an empty league fixture list and hit `Invalid career fixtures`; corrected the test setup to valid complete fixtures, then passed.
- Static TSX transpile syntax (App, ManagerHub, Agenda, Dashboard, CompetitionHub): PASS; static view-wiring check PASS. This is not browser testing.
- Production build attempted: FAIL `sh: 1: vite: not found`. Dependencies are not installed here. No claim of successful frontend build, WebGL execution, live Netlify deployment or Supabase access.

## Limitations and decisions
- 2D and 3D use the existing renderer, not a newly created renderer. No interactive extra-time or shootout sequences: tied decisive scores use automatic shootout logic; live domestic score is preserved rather than adding simulated extra-time goals. These are game-model decisions, not certified competition regulations.
- Domestic/Super Cup AI opponents still resolve the whole current round together; global independent scheduling remains a World Simulation concern. The direct legacy APIs remain available for backward compatibility; new UI path uses the unified gate. Dedicated new integration scenario exercises UCL, not separate UEL/UECL live scenarios; they share the same engine. Existing UEL/UECL regression checks passed.
- Detailed player minutes, individual ratings, injury/red card event coverage, complete AI player stats, and public match_logs schema's competition identity remain incomplete. The career snapshot retains competition-specific details. No schema change; no live database access, no deletion of saves.
- No dependencies or Supabase settings changed. Full cumulative archive should be tested via Netlify before production use.
