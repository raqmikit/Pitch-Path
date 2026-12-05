# GFDB European clubs — Batch B (2026-12-05)
Parent: a8b9909354ac58d61f66159ff781053b276e6e7c. Reference-only integration of Batch A; no new external source research in this step.
- 849 legacy engine records unchanged; 82 imported competition participants; 931 primary club references (including reserve teams).
- 869 previous reference membership records + 82 = 951; current VERIFIED memberships 20 + 82 = 102; historical 40; unknown 809.
- Swiss pyramid 12/10/18 (40), Croatia 10/16/16 (42). Home associations SUI 39, CRO 42, LIE 1. FC Vaduz has a Swiss competition organizer and Liechtenstein home association, with the explicit LFV source from Batch A.
- 76 first-team and 6 reserve records, parents linked. Dinamo Zagreb uses existing academy ID ref-club-hr-dinamo-zagreb; its provisional staging ID is canonicalized, no duplicate identity. Academy IDs and links unchanged; academy-only operator references 34 -> 33, one transferred into the primary registry (not a deletion of identity).
- Unknown legal identity, founding date, crest, finance, stadium and sporting values remain unknown; no simulation seed or legacy career membership for imported records.
- Runtime guards and regression assertions added; legacy venue audit now counts actual nonempty legacy labels instead of missing seeds.
- Counts checked statically against staged snapshot; no build, runtime, regression or GitHub Actions executed. Source evidence inherited from Batch A, not independently revalidated here. No main, production, Supabase, saved careers or player changes.
