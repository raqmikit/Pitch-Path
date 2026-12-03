# GFDB-02 — FIFA governance reference snapshot

Base: gfdb-01-global-database-audit, acceptance run 47179138465 passed. Snapshot checked 2026-12-03. Scope: men's football simulation; membership itself is an institutional fact and is not gender-specific.

## Implemented
- Separate FIFA body, six confederations and 211 FIFA member association reference records.
- Stable internal IDs (fa-<code>), indexed read-only lookup and frozen records.
- Explicit legacy code adapter; no changes to existing countries, clubs, leagues, IDs, save schema, competition engines or UI.
- Association label is the FIFA directory territory/team label, not a verified legal name.
- Geographic territoryId deliberately nullable and separate from confederation. GFDB-03 will resolve it without assuming sovereignty or geographic membership.
- No non-FIFA members mixed into FIFA counts. AFC 46 FIFA members vs 47 confederation members; Concacaf 35 vs 41; other non-FIFA memberships are not asserted here.
- Codes seeded from conventional football identifiers; quality UNKNOWN until independently checked against each official profile. Do not treat code-derived ID as proof of identity; retain aliases if any code needs correction.
- National federation legal names, Arabic labels, foundation/join dates, headquarters, officers, statutes, registration and competition regulations not independently verified; keep null/unknown, not invented. Full profiles and regional federation registry remain open requirements.
- This phase is a reference catalogue foundation, not an assertion of functional national teams or 100% profile completeness.

## Sources
- FIFA membership list: https://inside.fifa.com/associations
- FIFA team confederation directory: https://inside.fifa.com/data-centre/teams
- AFC membership: https://www.the-afc.com/en/about_afc/about_afc/overview.html
- CAF membership: https://www.cafonline.com/en/inside-caf/member-associations/
- Concacaf FIFA scope: https://www.concacaf.com/news/concacaf-anuncia-calendario-de-competiciones-de-selecciones-nacionales-masculinas-del-2026-2030
- CONMEBOL: https://inside.fifa.com/about-fifa/associations/CONMEBOL
- OFC: https://inside.fifa.com/about-fifa/associations/OFC
- UEFA: https://www.uefa.com/nationalassociations/

## Acceptance
Run checks/gfdb02-governance.ts using tsx. Expected counts AFC 46, CAF 54, CONCACAF 35, CONMEBOL 10, OFC 11, UEFA 55 = 211. Check lookup identity, duplicate IDs/codes, cross-geography cases, legacy mapping, immutability. Retain GFDB-01 audit and cumulative regression; no production deployment. Report structural coverage separately from evidence completeness. Do not advance before required checks and source gaps are assessed.
