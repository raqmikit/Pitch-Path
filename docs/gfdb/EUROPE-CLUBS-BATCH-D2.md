# GFDB Europe clubs — Batch D.2
Date: 2026-12-05. Parent: 110103924a8aa6fb9d5924e92bf17156e3e35fe1.
## Evidence and admission
Directly inspected FPF Centro de Resultados, Liga 3 Placard men's first phase, both tables:
https://centroderesultados-as-prd.azurewebsites.net/Competition/Details?competitionId=29442&seasonId=106
All 20 staged IDs and group assignments matched the official tables (10+10); raw official participant labels stored in officialNamesById. The table label Lgc Sad maps to Lusitano GC using the two season-specific draw reports already recorded in Batch D. No scores, standings or legal identity facts imported. FPF footer notes that match results become official after 15 days; this import asserts participation, not ratified match outcomes.
Prior secondary sources and official draw URL retained in dataset; Batch D report unchanged as historical record.
## Result
- 4 new primary references: pt-leca-fc, pt-vianense, pt-louletano, pt-vitoria-de-sernache.
- 16 existing IDs reused; Vitória SC B linked to pt-vitoria-sc.
- 945 -> 949 primary reference teams; 1195 -> 1215 total membership rows; 346 -> 366 VERIFIED current; historical 40 and unknown legacy 809 unchanged.
- Batch D cumulative: 148 participants, 128 added seasonal rows (20 Premier League rows already present); 6 new references; 0 pending groups. Portugal: 18/18/10/10 = 56 verified participants; 60 primary club/team IDs including 4 older teams outside the current three tiers.
- WORLD_CLUBS 849 unchanged. No main, production, Supabase, career saves, engine or player changes.
## Validation
Static comparison: exact official labels mapped to all 20 existing staged IDs, unique 148 IDs, eight league/group sizes, 6 cumulative new IDs and identical prior team arrays. Added regression assertions for sources, counts, reserve parent, pending closure. Runtime, build, regression and GitHub Actions not run; [skip ci].
