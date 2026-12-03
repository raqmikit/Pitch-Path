# Pitch Path V8.2 RC11.1 — Competition Finance integration candidate

Baseline: cumulative RC11 candidate and existing RC11.1 work. No database schema or Supabase configuration changes. No original project files removed.

## Implementation
- `competitionFinance.ts`: persistent deduplicated AI receipts linked to world club budgets; migration of older RC11.1 AI receipts where the budget map is absent; prevent recrediting AI receipts when the manager joins that club. League prizes based on archived completed rankings. At season close, account for match broadcast, home tickets, round wins and champions in other countries' simulated primary domestic cups. Skip countries represented by career domestic-cup accounting to avoid competing versions of the same tournament.
- `worldCareerEngine.ts`: optional `competitionBudgets` map, catalogue fallback, validation, season carryover, current world club budgets exposed through career league club data.
- `managerEngine.ts`: new club uses current world budget; settle final background European results before the old competition state is reset at rollover.
- Prior RC11.1 changes retained: consolidated report, AI receipt ledger, UI; job offers receive adjusted budgets after settlement.
- `checks/competitionWorldFinance.cjs`: verifies AI receipts, budget changes, JSON and cloud-row roundtrip, old-save reconstruction, hiring, rollover, 736 non-user league prizes, nine other countries' primary cup settlements in a Spanish career, no duplicate credit, nine winning European knockout legs and title award, two Super Cup wins and title award.

## Testing
- TypeScript core regression compilation passed.
- Full regression started against finance integration. Execution timed out during promotionRestore after all preceding checks passed, including promotionFitness. Remaining checks rerun in independent batches and passed.
- After adding other-country cup accounting, recompiled and reran competitionFinance, competitionWorldFinance, promotionTransition, promotionRelease, worldCareer, cloudWorld, and careerRollover; all passed. Other regression checks were run before this final, localized cup accounting change, not rerun as a single full suite afterward.
- Actual cloud-row serialization/hydration checks passed; not a live Supabase connection.

## Known limits and decisions
- The money rules are game simulation values, not certified real-world prize schedules. The finance map represents competition-adjusted transfer funds, not a full AI balance sheet: AI wages, transfer purchases, debt, tax, sponsorships and spending are not simulated by this release.
- World-wide budgets cover the existing 737-club, 43-division European world model. Non-managed-country primary domestic cups settle at season close, not live per match; secondary cups and Super Cups outside the active career's competition model are not globally simulated. Global cup draw rules remain simplified.
- For compatibility, previous local cup/league awards remain in the legacy ledger rather than being paid again. In a multi-country managerial move during a season, a country with career-cup entries is excluded from independent world-cup settlement to prevent contradictory results and double payments. Complete midseason transfer/cup continuity needs further integration.
- Settlement is applied at application commit (and pre-rollover for final European fixtures); standalone engine calls without settlement do not necessarily update the financial ledger.
- Frontend production build, browser, Netlify, live Supabase and performance/load tests not run: dependencies not installed in this workspace. This is a release candidate, not production approval.
