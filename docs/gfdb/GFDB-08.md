# GFDB-08 — Partial referee and agent reference layer

Five individually checked Moroccan officials from FIFA 2026 list: https://inside.fifa.com/en/associations/MAR/referees (checked 2026-12-03). Role and year validation, duplicate prevention and optional association neutrality are implemented for generated reference crews, not real appointments. No full crew size or competition-specific eligibility claim. Strictness unknown. Agent directory https://agents.fifa.com/directory/ is a reference link; no agent records imported pending redistribution rights and individual verification. Representation schema is unknown-only. No match engine or transfer integration, no UI or save changes. Global coverage and licensing review remain open; passing CI is not full GFDB-08 completion.

## Incremental integration
League match recording now attaches a deterministic fictional official record to MatchSummary; successful transfer signing attaches an unassigned representation record to SquadPlayer. Both fields are optional for old saves. No real person is assigned, no agent fee or change to match outcomes is introduced. Actual engine actions are exercised in the cumulative check. Other competition paths, persistent global agent market, licensed real agent data, full referee coverage and referee effects remain outstanding. This is not full completion.

## GFDB-08.1 — shared competition detail integration
Base 61346b6, run 47237091463: all four acceptance jobs passed. The existing shared recordCompetitionDetail path now attaches a deterministic fictional official to newly recorded user match details, and to the matching lastMatch summary when present. Score-only simulated detail records use the same path. Archived competition details carry the optional field; validation rejects mismatched IDs or real official attribution, while old records without this field remain valid. Results, scheduling, match events, referee strictness and disciplinary effects are unchanged. Tests cover a real league record, shared cup/continental detail paths using controlled fixtures, duplicate/unplayed rejection, old-save compatibility and fabricated real-identity rejection. These are shared-path tests, not separate full tournaments. The official ID is a fixture/season token, not a globally unique human identity. Agent directory coverage remains zero; no licensed agent imported without evidence/rights. No live database, UI, production or main changes.

## GFDB-08.2 — simulated official and agent markets

- Added 24 stable fictional referee profiles and 32 stable fictional football-agent/agency profiles. All have GENERATED status, neutral nationality/association fields and simulation-only capability ratings. Names are explicitly generic simulation labels; no real person is fabricated or misrepresented.
- Existing match records now receive a deterministic official profile ID from the pool. Repeated evaluation of the same season/fixture is stable. Match outcomes and referee attributes are not altered.
- Successful transfer signing now receives a deterministic fictional agent and agency reference. Fee remains null; no transfer cost, negotiation outcome, contract term or player rating is changed. Old unassigned/null representation data remains structurally readable.
- Added validation for profile identity and tests for deterministic assignment, profile ranges, real-identity rejection, old save records and separate shared match detail paths.
- Real FIFA referee evidence remains five verified male field officials from Morocco's 2026 list. This is a sample, not global coverage or a complete national roster. The FIFA international list exposes many categories (including women's, futsal and beach-soccer officials); scope filters must not be conflated.
- Real agent directory records remain zero. FIFA's agent data policy says a public directory is published under FFAR article 19, while the FIFA platform terms restrict reproduction/distribution of FIFA content and grant access for private non-commercial use unless separately agreed. Public visibility alone is not redistribution permission. No bulk copy or automated scraping is implemented; the official directory is linked. A commercial or redistributable game build requires written rights/permission or another appropriately licensed source.
- No real agent-client agreement, agent fee, referee appointment, nationality, licence or disciplinary characteristic is inferred. The real directory's client list and services are not assumed publicly accessible.

Sources checked 2026-12-04:
- FIFA 2026 international match officials: https://inside.fifa.com/refereeing/international-referees
- Morocco 2026 officials: https://inside.fifa.com/en/associations/MAR/referees
- FIFA terms of service: https://inside.fifa.com/terms-of-service
- FIFA Agent Platform data protection policy: https://agents.fifa.com/assets/files/FIFA%20Agent%20Platform%20-%20Data%20protection%20policy_en.pdf
- FIFA agent directory entry point: https://agents.fifa.com/directory/

## Acceptance additions
Checks cover 24 generated referee identities, 32 generated agent identities, unique IDs, null real-world nationality/association, bounded simulation ratings, deterministic assignment, simulated agency link, null agent fees, and backward-compatible old representation/referee records. Five real referee entries are checked against the official 2026 Moroccan list; this does not certify wider coverage. Agent directory population is intentionally blocked pending rights clearance.
