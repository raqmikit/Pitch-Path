# GFDB-06 — Player identity, attributes and contracts

Base: GFDB-05 commit 1fe5b0ecedb0173e445d9f4d898c0a15adab0f62, run 47189380711: all four jobs passed.

## Delivered
- Three explicit verified identity profiles with stable IDs independent of club, and exact legacy alias guards (ID plus matching name): Lamine Yamal, Achraf Hakimi and Jude Bellingham.
- Existing legacy IDs are preserved. No destructive migration or mass replacement of IDs. Unverified candidates use source-record IDs, not certified real-person IDs. Namesake matching produces a review queue, never automatic identity merges.
- Lazy club-level roster projections reuse generateClubSquad and individualAttributes rather than copying the global squad catalogue into every save. Fictional seeds are GENERATED, unverified named seeds UNKNOWN, simulated ratings ESTIMATED, and real contractual facts UNKNOWN. Nineteen existing technical/physical/mental attributes are reused, not replaced. Personality predictions are not added as factual data.
- Reference registration candidates retain unknown season/eligibility; contract reference schema leaves dates, salary, currency, release clauses and agents null. Per-career contract projection reuses existing salary, value, duration and loan status and scopes unresolved player IDs by career. No new transfer engine or duplicate persistence.
- Actual managerEngine change: market filter and buyTransferTarget reject verified duplicate identities, including stale market entries and legacy signed aliases. Existing name-based market filtering and save IDs are preserved. The check is restricted to verified aliases and exact same generated signing ID; no claim that all duplicates across clubs or saves are resolved.
- Tests exercise actual buyTransferTarget rejection, two independent career contract projections, all legacy squad rows and the existing 19-attribute model. The CI emits measured counts and candidate matches.
- Existing code still generates legacy index-based source IDs. Future reordering must preserve or explicitly migrate the published alias mapping. Identity deduplication for unverified players, global transfer/registration history, legal eligibility, official contracts and dates, full player sourcing and save-wide integration remain open. Do not equate 3 verified identity profiles with complete player records.

## Evidence (checked 2026-12-03)
- FC Barcelona: https://www.fcbarcelona.com/en/football/first-team/players/129404 (Yamal, date of birth 2007-07-13).
- Paris Saint-Germain: https://www.psg.fr/en/players/achraf-hakimi (Hakimi, date of birth 1998-11-04).
- Real Madrid: https://www.realmadrid.com/en-US/news/football/first-team/latest-news/bellingham-cumple-23-anos-29-06-2026 (23rd birthday on 2026-06-29, hence birth date 2003-06-29).
- Existing source: worldDatabase.ts, playerEngine.ts, managerEngine.ts and career.ts. Club sources establish identity/birth dates, not ratings, current registrations, legal citizenship or contracts. No bulk dataset, logo or photograph imported.

## Gate
Run checks/gfdb06-players.ts, retain all cumulative GFDB checks, TypeScript, build, regression and isolated Supabase/browser validation. No UI change, no production deployment or production migration. Full Android and performance measurement remain separate requirements. Advance only after successful required checks.
