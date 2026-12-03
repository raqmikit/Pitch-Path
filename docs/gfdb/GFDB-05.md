# GFDB-05 — Club identity and seasonal memberships

Base: GFDB-04 commit 5d3e642e949b941efa3349b8eb9e271a6fbfba63, acceptance run 47187615385 passed all four jobs. Reference-only additive implementation, no production changes.

## Delivered
- One immutable club identity per existing WORLD_CLUBS entry with identical stable ID, association and football territory links, optional legacy city reference. Existing labels are UNKNOWN until independently verified. No licensed crest or invented founding date.
- Separate simulation seed for strengths, transfer and wage budgets (ESTIMATED), colours and stadium labels (UNKNOWN); placeholder stadiums are null. No implied real-world currency or audited club financial data.
- Season profile model for administration, ownership, finance and infrastructure, keyed by club and edition; unknown facts stay null. No invented executives, owners, revenues or debts.
- Legacy membership projection for all existing clubs. Historical evidence inherited from footballAudit only for Premier League and 3. Liga 2025/26. Other legacy membership seasons remain null rather than incorrectly claiming the current edition.
- Independently checked Premier League 2026/27 membership: 20 club IDs; Coventry City, Hull City and Ipswich Town promoted, Burnley, West Ham United and Wolverhampton Wanderers relegated. The old 2025/26 edition and current reference edition coexist without modifying the existing simulation roster. The promoted clubs' old IDs are retained.
- Read-only career membership projection consumes the existing validateWorldCareer and promotion membership state. Never changes the career or catalog; does not add another promotion engine. Only existing engine-covered clubs are projected; absent leagues are not treated as career-simulated.
- Unit/integration check uses two independent existing WorldCareer states with different league membership and seasons; tests invalid state, identity, foreign keys, edition isolation, financial evidence and non-mutation.

## Evidence
- Current Premier League full list: https://www.premierleague.com/en/news/4365156/new-to-the-premier-league-heres-all-you-need-to-know (checked 2026-12-03).
- Official AGM transition: https://www.premierleague.com/en/news/4673099/the-202627-premier-league-season-officially-starts (5 June 2026).
- Historical Premier League: https://www.premierleague.com/en/news/4373817/get-to-know-all-the-2025-26-premier-league-clubs-with-video-guides
- Historical German 3. Liga: https://datencenter.dfb.de/de/competitions/3-liga/seasons/2025-2026/matchday/20; existing audit supplies ID mapping; historical rows are inherited, not newly verified club identities.
- Legacy source: src/data/worldDatabase.ts, src/data/footballAudit.ts, src/game/worldCareerEngine.ts, src/types/career.ts.

## Limitations
World club coverage beyond the legacy catalog, verified club legal identities, current memberships outside Premier League, actual coaching/ownership and financial data, facilities and academy links, club history, and comprehensive license review are outstanding. Reference current membership is not yet a new-career starting roster. Existing saves remain unmodified. No production database migrations or UI changes. No performance benchmark claimed. Acceptance must pass before next implementation gate; source/coverage gaps stay explicit.
