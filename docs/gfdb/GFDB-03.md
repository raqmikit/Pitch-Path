# GFDB-03 — Territories, cities and men's national teams

Base: GFDB-02.1 commit 352347a18ede566876ecaefa8f03f31ce261388b; acceptance run 47182709287 completed successfully. This is an additive reference layer; no production changes.

## Delivered
- 211 football territory records and explicit association-to-territory links, derived from the 211 FIFA member records. A territory is a football representation area, not an assertion of sovereignty.
- Explicit candidate geographic region and ISO alpha-2 crosswalk independent of confederation. North America includes Central America and the Caribbean. Uses UN M49 statistical regional convention for transcontinental cases (e.g. Türkiye, Kazakhstan in Asia, Russia in Europe); North/South America split for game navigation. Home nations do not receive invented ISO country codes. Tahiti maps to parent-area French Polynesia. Taiwan/Chinese Taipei crosswalk is not a sovereignty classification. Kosovo remains null rather than inventing an ISO-assigned code. Mapping fields remain UNKNOWN until row-level official evidence is checked.
- 211 distinct men's senior national team reference entities, with separate association/territory links and stable IDs; seven legacy job offer aliases. Existence and profile completeness are not inferred from a job offer. All individual profiles, rankings and venues remain unverified. Youth and Olympic categories supported by type, but no invented team instances.
- City candidates projected from existing club labels, deduplicated by territory/name; placeholders excluded, UNKNOWN quality. No claim of validated city locations or capitals.
- Pure career-scoped call-up selection with explicit eligibility decisions, duplicate prevention, captain validation, immutable results. It is not connected to the career persistence, international calendar, AI, match engines or player registration yet. No separate competition engine is created.
- Reference lookup modules remain separate from existing startup/UI and save schema. Legacy IDs are unchanged.

## Evidence
FIFA membership directory: https://inside.fifa.com/associations
FIFA teams: https://inside.fifa.com/data-centre/teams
FIFA men's rankings (not imported): https://inside.fifa.com/fifa-rankings/world-ranking/men
UN M49 statistical geographic classification and ISO crosswalk reference: https://unstats.un.org/unsd/methodology/m49/overview/
Legacy cities: src/data/worldDatabase.ts. Unknown field values must not be presented as official facts. No external API assumed or bulk licensed dataset imported.

## Outstanding
Country names in Arabic beyond 20 initial translations, local languages, currencies, time zones, capitals and city gazetteer, country indicators, youth national team existence, coaches, rankings, match records and international eligibility evidence require additional data sourcing. Eligibility callback must be connected to the player-registration layer in GFDB-06/11, with per-career isolation and integration tests. National team entities alone do not constitute playable national-team careers. Do not declare full completeness or progress to the next phase before the required evidence/acceptance gate is evaluated.

## Verification
checks/gfdb03-territories.ts tests record counts, uniqueness, link integrity, exceptional geography, ISO exceptions, seven legacy aliases, immutable career call-ups, unknown eligibility rejection and reference-state preservation. Retain GFDB-01, GFDB-02.1 checks, cumulative regression, TypeScript, build and isolated browser/Supabase acceptance. No deployment or live Supabase writes.
