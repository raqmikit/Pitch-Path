# GFDB-07 — Coaches, staff and employment reference layer

Base: GFDB-06 commit 14f9d0068a53592bb1d783ec116362f99aff678b; acceptance run 47192287127 passed all four jobs. Additive implementation; no main, production or live database changes.

## Delivered
- Three sourced head-coach identities and five sourced staff identities; independent stable IDs. Seventeen roles in the typed taxonomy, not seventeen populated roles.
- Dated appointment evidence separates historical appointment announcements from current staff-page observations; do not infer an end date, current unemployment, or continuous employment from a historical announcement. Unknown licenses, nationality, languages and dates remain null. No assumed real salaries, psychological ratings, or private contact data.
- Reference links to existing club/national-team IDs. Historical England appointments (2024); Barcelona and Paris Saint-Germain men's current staff-page observations checked 2026-12-03. No claim that England's 2024 appointments are still current.
- Read-only projection of the existing professionalCareer employment, history and coach attributes. The career coach is scoped to the save; a user-selected real name or preset is not proof of real-world identity. Legacy fallback contract is labeled. Unemployed state has no current club or salary.
- Six anonymous staff capability roles project existing StaffState, using the existing medicalStaffLevel normalization. They are not invented people; medicalCenterLevel remains a facility capability, not a person. Actual staff-upgrade and employment actions are exercised in the acceptance check; no second employment engine.
- No new global competing-coach hiring market or persistence mutation. Full manager/staff coverage, AI hiring and dismissals, employment contracts for competitors, youth staff, salaries, qualifications, career statistics and linking to UI are outstanding. Reference observations do not constitute a complete staffing roster.

## Sources
- FC Barcelona coach profile: https://www.fcbarcelona.com/en/news/4029886/hansi-flick-did-you-knowx
- Appointment: https://www.fcbarcelona.com/en/news/4029878/hansi-flick-is-the-new-fc-barcelona-coach/amp
- Barcelona coaching staff: https://www.fcbarcelona.com/en/football/first-team/news/4057613/hansi-flicks-staffR
- Barcelona current staff page: https://www.fcbarcelona.com/en/football/equipe-premiere/joueurs
- PSG profile: https://www.psg.fr/en/staff/luis-enrique
- PSG staff: https://www.psg.fr/en/mens-football/staff
- PSG appointment history: https://www.psg.fr/en/content/a-new-record-for-luis-enrique-havre-ac-paris-saint-germain-ligue-1-2026-2027
- The FA appointment: https://www.thefa.com/news/2024/oct/16/fa-appoint-thomas-tuchel-as-england-mens-senior-head-coach-20241510
- Existing mechanics: src/game/professionalCareer.ts, managerEngine.ts, medicalEngine.ts and src/types/career.ts.

## Acceptance
checks/gfdb07-coaches-staff.ts verifies identity, reference integrity, dated observations, null factual contract fields, actual staff upgrade, dismissal, job movement, legacy fallback and independent career projections. Retain all prior GFDB checks, TypeScript, build, cumulative regression and isolated Supabase/browser validation. No UI change, no native Android or performance benchmark claimed. Do not advance until the required acceptance gate is confirmed.
