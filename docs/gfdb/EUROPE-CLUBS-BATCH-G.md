# GFDB Europe clubs — Batch G static cumulative audit
Date 2026-12-05. Parent a1da36c04dcc7621de2a3c57c8d4043418a2d842.
## Scope and result
Reconstructed 849 legacy IDs from ten country rosters plus non-European buildLeagueClubs calls, then applied the five seasonal snapshots (A,C,D,E,F), canonical Dinamo alias and explicit new-reference flags. No ID collisions, 975 primary reference team IDs, 639 distinct verified-season IDs across 36 groups, 37 valid parent links. One current league membership per team/edition guard added. Reference membership counts 1488 = 639 current + 40 historical + 809 unknown legacy (historical counts inherited from existing audit; runtime not executed). 126 new references since baseline, no deletion. 23 football association mappings in primary registry. Academy-only operators excluded.
## Corrections
- Swiss/Croatian 82 membership rows now also expose participantName and parentClubId (6 reserve links previously only available on club reference).
- GFDB-05 regression check wired into existing regression runner; no tests removed.
- Home geography metadata separates physical location from competition/legacy association: Vaduz, FC Andorra, AS Monaco, Cardiff, Swansea, Wrexham and Newport. No country ID changes or legal affiliation extrapolation.
- Union Brescia: FIGC document page 1 identifies former Feralpisalò; Lega Pro notice 30/L names Union Brescia S.r.l. Existing ambiguous it-brescia ID retained as a season mapping only; no Brescia Calcio historical titles/identity attributed. Explicit review metadata exposed.
- Source manifest includes all 36 prior source links and supplemental official evidence. Reopened Swiss, Croatian, Spanish, French, English, Portuguese, Belgian, Dutch, German, Italian official pages; visually inspected KNVB allocation and Portuguese league calendar and FIGC identity document. Some dynamic pages did not expose full lists, particularly Portuguese tier 2 and Dutch tier 2; no blanket independent re-verification of all 639 participants. Belgian tier 3 remains club-published primary evidence. Full external and runtime acceptance not claimed.
## Global primary reference counts
- UEFA: 863
- CAF: 56
- AFC: 32
- CONMEBOL: 16
- CONCACAF: 8
- OFC: 0
## Gate
Static checks performed in connector script; TypeScript build, runtime regression, GitHub Actions not run. No main, production, Supabase, player, career save or engine modification. No GFDB-10. [skip ci].
