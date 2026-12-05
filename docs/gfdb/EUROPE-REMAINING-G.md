# GFDB remaining Europe — Batch G (partial)
Date 2026-12-05. Parent ce8f09d962445300281681d2e09523a0a3d6f4a3.
## Admitted official rosters
- ba-premier-league: 10, https://www.nfsbih.ba/takmicenja/nogomet-muskarci/wwin-liga-bih?view=standings
- ba-first-league-fbih: 16, https://nsfbih.ba/takmicenja/wwin-prva-liga-fbih
- ba-first-league-rs: 14, https://fsrs.org/prva-liga?prikaz=tabela
- me-first-league: 10, https://fscg.me/takmicenja/meridianbet-1-cfl/
- me-second-league: 10, https://fscg.me/takmicenja/druga-liga/
- al-superiore: 10, https://fshf.org/sq/abissnet-superiore-2026-2027-hidhet-shorti-i-kalendarit-te-sezonit-te-ri/
- al-first-division: 12, https://fshf.org/sq/hidhet-shorti-i-kategorise-se-pare-percaktohet-kalendari-i-plote-i-sezonit-2026-2027/
- mk-first-league: 10, https://www.ffm.mk/en/natprevaruvanje/prva-mfl27/
- mk-second-league: 14, https://www.ffm.mk/sq/natprevaruvanje/vtora-mfl-26-27/
Bosnia second tier has two parallel regional competitions: FBiH (16 clubs, expanded from previous season; https://www.nsfbih.ba/vijesti/13812/prva-liga-federacije-bih-od-sezone-20262027-sa-16-klubova) and RS (14 clubs). Regional organizers in snapshot metadata, both under national reference association fa-bih. Five new second-tier competition reference identities, no engine IDs. North Macedonia federation round-one fixture lists cover all 10 and 14 clubs respectively. Montenegro tables and Albanian federation draws complete.
## Pending Kosovo
Official current website returns a JavaScript shell, and old ffk-ks.com tables relate to earlier seasons; no official full current roster extraction. Two secondary candidate lists, 10+18, stored under pendingLeagues in JSON with sources, not admitted. Stable fa-kvx, FIFA KOS, no fa-kos duplication, no generated club IDs. Four Kosovo UEFA mappings remain unresolved pending primary evidence.
## Counts
106 new primary refs and verified local memberships; 15 UEFA mappings (2 league phase). 1586 -> 1692 primary refs, UEFA 1474 -> 1580; 2234 -> 2340 local memberships; 1385 -> 1491 VERIFIED (1361 edition 2026/27 plus 130 edition 2026), 98 current leagues/groups, 45 associations globally (35 UEFA). Historical 40 and unknown legacy 809 unchanged. UEFA gaps 72 overall / 12 league phase. WORLD_CLUBS 849 unchanged.
Static checks on new snapshot, unique IDs, academy conflicts, league counts, and UEFA mappings; regression assertions added, runtime/build/regression and Actions not executed. No player, save, production, Supabase, main or engine changes. [skip ci].
