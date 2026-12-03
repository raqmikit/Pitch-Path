# GFDB-04 — Competition identity and edition reference layer

Base: GFDB-03 commit 212501031ab896b16d62ce983a85b8bdc13c3c56, acceptance run 47184616327 passed. Additive reference-only change; no production, existing engine, save or fixture changes.

- Project existing domestic leagues, cup definitions and super cups by their original identifiers. No duplicate match engine. Legacy names and formats are UNKNOWN/simulation, not verified current-season facts.
- Add men's international and continental club/national-team competition identities, including World Cup qualifying branches, youth tournaments, regional cups, OFC Pro League, FIFA Arab Cup and the Olympic tournament. Qualification links describe destination competition, not a verified allocation or calendar. Men's friendly matches are a scheduling category, not an organized FIFA tournament.
- Store independently dated rule editions with immutable records and exact edition/revision lookups. Missing editions do not inherit rules silently.
- Verified partial formats: UEFA Champions League, Europa League, Conference League 2026/27; Premier League 2026/27 size, fixture count and relegation rule. Historical formats: World Cup 2026, Olympic tournament 2024. Rules are intentionally incomplete. Premier League historical membership and legacy simulated relegation values are NOT changed by reference rules.
- Sources are embedded per record. CONMEBOL identities and qualifying categories remain UNKNOWN pending individual source review. Official competition pages establish names, not all rules. Country coverage is limited to the existing playable catalogue; missing countries are not assigned invented leagues.
- No actual competition participants, current rosters, prize funds, complete tie-breaks, registration rules, draws or calendars imported. No new playable tournaments claimed. Complete association-by-association league inventory and season regulations remain outstanding; integration with competitionRegistry and existing engines belongs to later controlled stages.
- Test: checks/gfdb04-competitions.ts verifies identifiers, association/confederation references, qualification edges, edition identity, format arithmetic, and non-mutation of legacy data. Retain all GFDB-01/02/03 checks and browser/Supabase isolation gates.

The CI inventory distinguishes structural presence from verified partial rules. No percentage of complete official rules is asserted. No production deployment.
