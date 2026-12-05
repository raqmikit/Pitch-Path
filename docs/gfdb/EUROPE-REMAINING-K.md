# GFDB remaining Europe — Batch K
Date 2026-12-05. Parent 61739e7d7184fbabe06a671f09d67ecf5e98a8f4.

## Evidence
- cy-first-division: 14, https://www.cfa.com.cy/En/competitions/68124755
- cy-second-division: 16, https://www.cfa.com.cy/En/competitions/68156043
- il-premier-league: 14, https://www.football.org.il/en/leagues/games/?league_id=40&season_id=28
- il-liga-leumit: 16, https://www.football.org.il/en/leagues/games/?league_id=45&season_id=28
- mt-premier-league: 12, https://matchcentre.mfa.com.mt/
- mt-challenge-league: 16, https://matchcentre.mfa.com.mt/articles/general-category/bov-challenge-league-md9-review-santa-lucia-break-their-duck-fgura-inflict-tarxien-s-first-defeat-as-victoria-hotspurs-secure-vital-win/
- All six senior league participant lists checked as of 2026-12-05 against CFA tables, IFA fixtures and league counts, and MFA standings and complete MD9 fixtures. No reserve or U19 teams in the six lists.
- Stage groups are metadata, not extra league memberships. Malta Premier Opening Round P2 top/bottom six assigned; future Closing Round groups not guessed. Malta Challenge League later top/bottom eight not yet assigned (https://www.mfa.com.mt/news/competitions/draws-held-ahead-of-202627-domestic-league-season/). Cyprus top tier later 6/8 and second tier 8/8 not assigned (https://cfa.com.cy/Gr/news/53560; https://www.cfa.com.cy/Gr/news/53530). Israeli later playoff groups not assigned.
- CYP and ISR are geographically Asia, MLT Europe; all three sporting associations UEFA. No inference of club home city, sovereignty, legal succession, ethnicity, or stadium from club name; no extra federation created.
- Omonia Nicosia, ALS Omonia 29M and Omonia Aradippou distinct; AEP Polemidion and Karmiotissa Polemidion distinct; Hapoel and Maccabi teams in same city distinct; FC Kiryat Yam and Maccabi Kiryat Gat distinct; Victoria Hotspurs and Pieta Hotspurs distinct.
- UEFA mappings reconcile existing immutable inventory keys, not independent revisions to provisional stage lists. Malta entry confirmation https://www.mfa.com.mt/news/competitions/maltese-clubs-discover-their-european-paths-for-202627/.

## Special cases
- cy-apea-akrotiri: Club and ground in Western Sovereign Base Area on Cyprus; UK sovereignty does not change CFA affiliation. territory-cyp is the existing island/association reference; no separate FIFA association or new territory invented. https://akrotirifc.com/ https://www.cfa.com.cy/En/game_details/68156046/68156340 https://www.gov.uk/government/publications/permanent-joint-operating-bases-pjobs/fd https://www.forcesnews.com/sport/football/raf-akrotiris-favourite-team-how-base-boosting-local-football-cyprus
- mt-victoria-hotspurs: Gozo club directly admitted to Malta FA national leagues from 2024/25. Not a reserve or a separate federation. https://www.mfa.com.mt/news/general/victoria-hotspurs-fc-approved-as-the-malta-fa-s-54th-member-club/
- cy-paeek: Retain Kyrenia identity and CFA registration; ground is Keryneia Epistrofi, not inferred from historical name. https://www.cfa.com.cy/En/clubprofile/156/222
- cy-nea-salamina: Retain Famagusta identity; current ground recorded as Ammochostos Epistrofi by CFA, do not infer home city from name. https://www.cfa.com.cy/En/clubprofile/68536100/41056
- cy-krasava-eny: Use current official Krasava ENY entry; do not generate a second ENY team or assume legal succession. https://www.cfa.com.cy/Gr/news/53532

## Counts
88 new reference clubs and 88 VERIFIED memberships; 40 tier 1, 48 tier 2; 0 reserve entries, 3 new second-tier competition reference IDs. 2008 -> 2096 primary references, UEFA 1896 -> 1984; 2656 -> 2744 memberships, VERIFIED 1806 -> 1894 (2026/27: 1523 -> 1611; calendar 2026: 283 unchanged), HISTORICAL 41 and UNKNOWN 809 unchanged. Current league competition/group IDs 101 -> 107. UEFA existing inventory reconciliation 12 keys, 208 -> 220 of 237 and league phase 103 -> 106 of 108; 17 remain unresolved. WORLD_CLUBS 849 unchanged.

## Validation
Static roster sizes, distinct new IDs, prior snapshot and academy/legacy collision review, UEFA inventory key and league-phase mapping check; regression assertions updated. No runtime, TypeScript build, regression suite or GitHub Actions executed. No player, save, production, Supabase, main or engine changes. [skip ci].
