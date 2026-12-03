# GFDB-01 — Global Football Database gap register

Baseline: RC20.3.1 `de44627bfec1aebfdd9086c0b388291840c5a042` (push Actions run 47171062106, success). Scope: men's football including male youth. No production deployments, schema changes, or game-state writes in this phase.

Official target: FIFA lists 211 member associations and six confederations as checked 2026-12-03: https://inside.fifa.com/associations and https://inside.fifa.com/organisation/divisions/member-associations. These are targets, not a claim of verified coverage. Existing historic catalog is 2025/26 and mixed with undated estimates; use explicit season/effective dates rather than relabel it 2026/27.

| Component | Observed evidence | Gap / action | Phase |
|---|---|---|---|
| Confederations & geography | worldDatabase.ts WORLD_CONTINENTS, career.ts ContinentId: four groups; Americas combined | separate geography from confederations, retain legacy mapping | 02 |
| National associations | WorldCountry conflates country/code with football scope | independent association, membership history, FIFA/non-FIFA distinction | 02 |
| Countries & cities | 15 initial seeds + five European additions; city is a club string | independent territory/city; currency (many euro placeholders), language, time zone | 03 |
| National teams | seven NATIONAL_TEAM_JOBS entries | national entity, eligibility, roster, calendar, call-ups; do not equate offers with teams | 03/11 |
| Leagues/cups | WORLD_LEAGUES, DOMESTIC_CUPS_CATALOG, footballAudit, competitionRegistry | season-specific formats, evidence, global coverage; reuse existing engines | 04 |
| Clubs | WORLD_CLUBS, ten country club roster modules; placeholder stadiums and estimated budgets | seasonal memberships and stable identity, provenance, ownership | 05 |
| Players | starPlayers + generateClubSquad; IDs club.id-real-index; computed salaries and contracts | durable identity & migration alias, registrations, provenance, generated/estimated labels | 06 |
| Coaches/staff | CoachProfile and StaffState are career types | independent global registry & employment history; further inventory needed | 07 |
| Referees/agents | no independent reference registry established in inspected core files | inspect existing simulation modules before adding entities | 08 |
| Facilities | stadium text in WorldClub; placeholder entries | normalized facility, shared venue usage, academy links | 09 |
| History/media/sponsors | era presets, career records | separately sourced historical records; distinguish existing game mechanics from catalogs | 10 |
| Simulation | worldCareerEngine uses CUP_NAMES subset, membership per save; worldSimulationEngine date-gated; competitionRegistry projects existing engines | retain date/fixture contracts, adapters and phased integration | 11 |
| UI | world navigation uses legacy grouping; not modified or visually inspected here | dedicated search/filter and data quality display | 12 |
| Persistence | supabase/schema.sql manager_careers state JSONB, match_logs, hall_of_fame, RLS; baseline CI exercised local migrations and atomic writes | inspect migration SQL & persistence clients in full before schema design; isolate per-save changes | 13 |
| Provenance | footballAudit historical Premier League / 3. Liga checks; DATA_SOURCES_CATALOG generic names | field-level source URL/date/season/license/confidence; no assumed API access | 02–14 |

## Measurement contract
Run `npx --no-install tsx checks/gfdb01-audit.ts`. Report includes runtime inventory, generated vs named seed counts, historical league membership evidence, country/league rows, duplicate IDs and reference errors. Named seeds are not verified unique real people. No completeness percentage for an unknown denominator; null is not zero. Future dashboard distinguishes structural presence, data completeness (nonmissing applicable required fields / applicable required fields), verified completeness (verified applicable required fields / applicable required fields), and functional integration (passing applicable acceptance tests / total applicable tests). Report scope and season alongside each metric. Historical evidence is never current verification. A verified current national association must match the official list individually.

## Proposed ER model (not a migration)
```mermaid
erDiagram
  FIFA ||--o{ CONFEDERATION : contains
  CONFEDERATION ||--o{ ASSOCIATION_MEMBERSHIP : governs
  ASSOCIATION ||--o{ ASSOCIATION_MEMBERSHIP : joins
  TERRITORY ||--o{ ASSOCIATION : represented_by
  TERRITORY ||--o{ CITY : contains
  ASSOCIATION ||--o{ COMPETITION : sanctions
  ASSOCIATION ||--o{ NATIONAL_TEAM : fields
  COMPETITION ||--o{ COMPETITION_SEASON : editions
  COMPETITION_SEASON ||--|| COMPETITION_RULES : versioned
  COMPETITION_SEASON ||--o{ CLUB_MEMBERSHIP : admits
  CLUB ||--o{ CLUB_MEMBERSHIP : participates
  PERSON ||--o| PLAYER : role
  PERSON ||--o| COACH : role
  PERSON ||--o| STAFF : role
  PERSON ||--o| REFEREE : role
  PERSON ||--o| AGENT : role
  PLAYER ||--o{ PLAYER_REGISTRATION : registers
  CLUB ||--o{ PLAYER_REGISTRATION : registers
  PLAYER ||--o{ PLAYER_CONTRACT : signs
  CLUB ||--o{ PLAYER_CONTRACT : employs
  PLAYER ||--o{ PLAYER_ATTRIBUTES : snapshots
  PLAYER ||--o{ INTERNATIONAL_ELIGIBILITY : eligible
  ASSOCIATION ||--o{ INTERNATIONAL_ELIGIBILITY : evaluates
  PERSON ||--o{ EMPLOYMENT_CONTRACT : works
  CLUB ||--o{ EMPLOYMENT_CONTRACT : employs
  AGENT ||--o{ REPRESENTATION : represents
  PERSON ||--o{ REPRESENTATION : represented
  CLUB ||--o{ VENUE_USAGE : uses
  FACILITY ||--o{ VENUE_USAGE : shared
  COMPETITION_SEASON ||--o{ FIXTURE : schedules
  FIXTURE ||--o{ REFEREE_ASSIGNMENT : officiated
  REFEREE ||--o{ REFEREE_ASSIGNMENT : assigned
  DATA_SOURCE ||--o{ FIELD_EVIDENCE : supports
  CAREER_SAVE ||--o{ CAREER_OVERLAY : owns
```

Keep immutable versioned reference releases and legacy ID aliases separate from per-career overlays keyed by save ID + entity ID. Use FK/unique constraints, immutable IDs, effective dates, indexed lookup, paginated country/league modules. Contract/fixture/registration changes in a save never write reference catalog. Final schema depends on full persistence audit. Avoid global eager player loading; measure boot/search/memory before changes. No data source rights implied by a source catalog entry.

## Gate
New isolated workflow must pass audit, cumulative regression, typecheck, build and existing local browser/Supabase checks. Actual artifacts and counts are generated by CI, not asserted in advance. No GFDB-02 while required checks are pending or failed. No existing file changes in GFDB-01; no production access, no deploy.
