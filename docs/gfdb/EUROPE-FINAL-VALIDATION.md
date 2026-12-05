# Europe Final Validation — GFDB
Date: 2026-12-05. Parent: 2d7e0c459d7cb565c931310f4cae8bc95d73c33b. Status: **source gaps reduced; runtime validation pending**.

## Source resolution
| Competition | Status | Evidence |
| --- | --- | --- |
| Armenia First League 2026/27 | Federation-direct confirmed | [Official table](https://www.ffa.am/hy/first-league/table), [fixtures](https://www.ffa.am/hy/first-league), [round 16 report, 3 Dec 2026](https://www.ffa.am/en/news/armenian-first-league-olympia-fourth-victory). All 14 active IDs match, eight reserve sides. |
| Kosovo Liga e Parë 2026/27 | Full club-published roster and federation format confirmed; direct federation participant table pending | [Official club fixtures](https://prishtinaere.com/), [FFK regulation art.23.4, printed p.22](https://www.ffk-ks.com/wp-content/uploads/2025/02/Rregullorja-e-Garave-e-Liges-se-Pare-dhe-Kupes-edicioni-2024-2025.pdf#page=21), [current supporting table](https://kosovascore.com/public/tabelat?liga=liga-e-pare-kosoves-2026-2027&sporti=football). |
| Andorra Segona Divisió 2026/27 | Official indexed fixture corroborated; direct federation table pending | [Indexed fixture](https://www.faf.ad/pnfg/NPcd/CAL_VisCalendario?cod_primaria=&codgrupo=732800&fecha_filtrada=2026-11-22+12%3A00%3A00&id_evento=732799&jornada=9&tipo=3&ver_evento=1), [independent senior league match](https://www.lapreferente.com/index.php?IDpartido=4930165). |

FFA table and fixtures were opened directly; round 16 covers all 14 active participants. Previous club-source URLs retained. FFA explicitly reports Hayq and Gandzasar-2 excluded. Both retained as source observations, not new canonical IDs or memberships; date and legal identity of exclusions not invented, fixed baseline unchanged.

Kosovo: official Prishtina e Re results rounds 1–17 give 17 distinct opponents; round 18 repeats Trepça ’89 and the Ulpiana cup match is excluded. FFK regulation from 2024/25, article 23.4, establishes the single 18-club format from 2025/26; not itself a 2026/27 roster. Current federation site returns JavaScript shell/inaccessible league page; old federation page has empty standings. Andorra: official indexed round-9 fixture 22 Nov 2026 names both clubs, direct page redirects to login. Prior-season and futsal results rejected; no false direct-source closure.

## Corrected reference inconsistency
29 previously reused reserve club IDs have parent links in verified seasonal memberships but missing team-kind/parent fields in legacy club reference construction. Apply reference-only role overlay sourced from existing C/D/E/F and Remaining E snapshots, also classify explicitly evidenced legacy parents as first teams. Keep all original IDs, names, source strings, legacy seed data, historical memberships, and engine roster. New optional season-scoped role evidence preserves provenance. No additional club or membership rows.

## Static snapshot validation
17 stored snapshots inspected in three groups: 919, 976 and 96 rows. Within each inspected group, seasonal keys unique; all reserve parents found in their own snapshot. Baseline fingerprints recorded for each snapshot, with exact tuple-set comparison against assembled current membership in regression. This is a deterministic change detector, not a security checksum or an executed runtime test.

| Snapshot | Rows | Groups | Reserves | Top-2 reserves | FNV-1a |
| --- | ---: | ---: | ---: | ---: | --- |
| europeClubMembershipBatchA.json | 82 | 6 | 6 | 1 | b3bf25d9 |
| europeClubMembershipBatchC.json | 136 | 7 | 7 | 2 | e682a998 |
| europeClubMembershipBatchD.json | 148 | 8 | 4 | 3 | 48071ea8 |
| europeClubMembershipBatchE.json | 117 | 7 | 15 | 8 | 353032b9 |
| europeClubMembershipBatchF.json | 156 | 8 | 5 | 0 | 757f72df |
| europeRemainingBatchA.json | 52 | 4 | 3 | 3 | 99ce8fc7 |
| europeRemainingBatchB.json | 110 | 8 | 2 | 2 | f792092c |
| europeRemainingBatchC.json | 118 | 9 | 0 | 0 | fe3b7f1f |
| europeRemainingBatchD.json | 124 | 8 | 4 | 4 | 2d5b3fa1 |
| europeRemainingBatchE.json | 216 | 16 | 3 | 3 | 45b2bb48 |
| europeRemainingBatchF.json | 126 | 8 | 2 | 2 | 3480fa71 |
| europeRemainingBatchG.json | 134 | 11 | 0 | 0 | 212f4aaf |
| europeRemainingBatchH.json | 120 | 9 | 7 | 7 | 948abcd7 |
| europeRemainingBatchI.json | 98 | 8 | 14 | 14 | f74801fd |
| europeRemainingBatchJ.json | 70 | 6 | 13 | 13 | 891258f3 |
| europeRemainingBatchK.json | 88 | 6 | 0 | 0 | 665c4b34 |
| europeRemainingBatchL.json | 96 | 8 | 6 | 6 | 36641117 |
| Total | 1991 | 137 | 91 | 68 | — |

All 55 UEFA associations remain in structural audit; 109 senior top-two-tier groups, 1557 entries including one historical. 237 unique UEFA participant keys, 108 distinct league-phase keys and 322 competition rows remain unchanged in original inventory. Runtime exact mapping verification is retained in existing audit checks.

## Baseline and limitations
2192 club references; 2840 membership rows (1990 VERIFIED, 41 HISTORICAL, 809 UNKNOWN); 849 engine clubs. No additions/deletions or identity reassignment. No edits to main, production, Supabase, saves, game engine, player data or Africa. Local git ls-remote failed DNS resolution for github.com; TypeScript/build/regression not executed. GitHub Actions deferred [skip ci]. Other documented club-published/indexed limitations (e.g. Belgium tier 3) remain; no claim that every federation source was independently reopened. Direct official table gaps in Andorra and Kosovo remain explicit. No false declaration of final test PASS.
