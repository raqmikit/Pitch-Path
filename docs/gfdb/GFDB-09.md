# GFDB-09 — Stadiums, academies and football facilities

Base: GFDB-08 final acceptance commit 505fe6c3f1b9bc253c67f4df74fb631948e6c330; Run 47260213313 passed all four jobs. This phase is additive and isolated on `gfdb-09-stadiums-facilities`. No `main`, production, live Supabase, career-save or deployment changes.

## Delivered — GFDB-09.1

- A normalized `FacilityReference` catalogue independent of club identity. Facility kinds cover stadiums, training centres/grounds, academy campuses, medical centres, first-aid rooms, association headquarters and multi-sport centres.
- Separate `FacilityProfile` records for capacity, pitch dimensions/surface, pitch count, site area, rehabilitation and residential infrastructure, accessibility, first-aid provision, venue operations centre, emergency access and safety-certificate status. Unsupported facts remain null/unknown.
- Separate multi-user `FacilityUsage` links for home matches, club training, national-team training, academy training, competition use and medical support. A facility can serve multiple users and purposes without duplicating its identity.
- Separate `AcademyReference` and `AcademyFacilityLink` registries. An academy is a development programme/entity, not automatically a building. Its facility links can include training, education, residential and medical roles.
- Legacy stadium labels are preserved as `LEGACY_VENUE_CANDIDATES`; the raw labels remain UNKNOWN. Only two club-to-venue resolutions are promoted to VERIFIED, each with a separate official source. Other labels are not treated as canonical stadium identities.
- Read-only `projectClubFacilities(clubId, asOfDate)` projects known stadium, training, academy and medical links. It does not write to a career save.
- Referential-integrity checks reject invalid club/association users, invalid academy operators, wrong facility kinds for home-match/training/medical usage, invalid dates, duplicate IDs, invalid capacity values and broken academy/facility links.

## Sourced sample registry (not global completeness)

| Facility / academy | Verified source facts | Explicit unknowns |
|---|---|---|
| Allianz Arena | Bayern official facts page reports 75,000 covered places and 70,000 all-seater; official venue page identifies it as Bayern's home; pitch dimensions 105 × 68 m | Certified safe capacity, ownership, safety certificate, current accessibility/medical details |
| Spotify Camp Nou | FC Barcelona official statement reports 62,652 occupancy capacity for Phase 1C on 10 March 2026 | This is not the final design capacity; certified safe capacity and latest phase-by-phase capacity beyond the cited source |
| FC Bayern Campus | Opened 1 August 2017; eight pitches, 30-hectare site, 2,500 spectator places, 1,000 m² rehabilitation area, 35 apartments | Current maintenance, certification, exact coordinates/address and medical-centre status |
| Tahitian FA artificial pitch (Pirae) | FIFA reports a new artificial pitch opened in Pirae in 2023; used by national teams, youth/senior competitions and FIFA Talent Academy training | Exact official venue name, pitch dimensions, FIFA Quality certification, capacity, address and coordinates |

Academy entries:
- **Allianz FC Bayern Academy** — club youth pathway at FC Bayern Campus; the source reports youth teams from U9 to U19 and also notes women's/girls teams use the campus. The catalogue's age-group array records the men's/youth pathway only; the wider campus use is mixed.
- **FIFA Talent Academy Tahiti** — association-operated FIFA Talent Development Scheme academy. FIFA reported an initial intake of 20 boys. A girls' section was described as forthcoming in the September 2026 source; its current cohort is not independently verified, so overall sex scope and age groups remain UNKNOWN.

Current registry counts are emitted by `checks/gfdb09-facilities.ts` and the CI artifact `gfdb09-facilities`. The current seed contains four verified facility records (two stadiums and two training sites), two academy records, five facility-use links and two academy-facility links. This is a verified sample, not a worldwide inventory or a completeness claim. There are no verified medical-centre/first-aid-room identities and no certified safe-capacity values in this seed.

## Capacity and safety rules

- FIFA's recommended field-of-play dimensions are 105 m × 68 m. The constant `FIFA_RECOMMENDED_FIELD_OF_PLAY` is a recommendation, not an assumed measurement for every venue.
- Published spectator capacity, all-seater capacity and certified safe capacity are separate fields. A club-published capacity is never silently copied into the certified-safe field.
- `calculateMaximumSafeCapacity` returns the minimum of holding, entry, exit and emergency-evacuation capacities only when all four inputs are present and valid. If any factor is unknown, it returns null. This follows the FIFA safety-capacity method; local authority certification remains authoritative.
- Stadium accessibility, medical facilities, Venue Operations Centre, emergency access and safety certificate status are explicitly unknown unless an individual source establishes them.

## Official sources checked 2026-12-04

- FIFA Stadium Guidelines: https://football-technology.fifa.com/innovation/stadium-guidelines
- FIFA recommended pitch dimensions: https://publications.fifa.com/fr/football-stadiums-guidelines/technical-guideline/stadium-guidelines/pitch-dimensions-and-surrounding-areas/
- FIFA stadium safety, emergency evacuation and medical facilities: https://inside.fifa.com/innovation/stadium-guidelines/technical-guidelines/stadiums-guidelines/safety-and-security
- FIFA stadium safety regulations / maximum safe capacity: https://img.fifa.com/image/upload/xycg4m3h1r1zudk7rnkb.pdf
- FIFA training-site categories: https://inside.fifa.com/innovation/stadium-guidelines/technical-guidelines/training-sites/overview-of-training-sites
- FIFA academy system: https://inside.fifa.com/talent-development/academy-system
- Allianz Arena / Bayern home venue: https://fcbayern.com/en/club/allianz-arena
- Allianz Arena official capacity facts: https://fcbayern.com/de/allianz-arena/fakten
- FC Barcelona Phase 1C capacity announcement: https://www.fcbarcelona.com/en/club/news/4465846/fc-barcelona-official-statement
- FC Barcelona 2025/26 annual accounts and return-to-stadium statement: https://www.fcbarcelona.com/fcbarcelona/document/2026/10/15/39e277df-1bf8-4361-bcb7-942e566cb3aa/Annual-accounts-and-auditing_ENG.pdf
- FC Bayern Campus: https://fcbayern.com/en/club/fc-bayern-campus/the-fc-bayern-campus
- FIFA Tahiti artificial pitch and training uses: https://inside.fifa.com/advancing-football/fifa-forward/news/tahiti-football-development-thierry-ariiotima-infantino
- FIFA Talent Academy Tahiti: https://inside.fifa.com/talent-development/news/tahiti-talent-academy-gianni-infantino-oceania-1st

## Acceptance

Run `node_modules/.bin/tsx checks/gfdb09-facilities.ts`. The check validates:
- facility/profile/usage/academy/link uniqueness and foreign-key integrity;
- the two official stadium capacity snapshots and the distinct training-site facts;
- shared Tahiti training-ground use by association activities and the FIFA Talent Academy;
- club facility projections for Bayern and Barcelona, and UNKNOWN results for clubs without sourced facility links;
- unresolved legacy venue labels remain UNKNOWN and do not become canonical stadiums;
- the FIFA recommended pitch-size constant and the four-factor maximum-safe-capacity calculation;
- missing medical/certification facts remain null and legacy world/club data are not mutated.

The GFDB-09 workflow retains GFDB-01 through GFDB-08 acceptance checks, full TypeScript, cumulative regression, clean build, local isolated Supabase/RLS, and independent browser 2D/3D/squad-mobile checks. No UI, live persistence, production migration or deployment is included. Full world stadium coverage, all national-team training sites, academy rosters and programmes, medical centres, verified coordinates/addresses, ownership and safety certificates remain open work.
