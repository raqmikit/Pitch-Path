# UEFA-03A — domestic league runtime
Base 5271f04cbf17b38e0996ee496d16ea54c1967f4a. All 137 registered groups are connected to the existing WorldCareer calendar/result/table path, including calendar-year 2026 groups and 2026/27 groups. No new club or player records. Reference-only clubs use symmetric match probabilities when either opponent lacks a rating; this is a simulation rule, not a fictional database rating. Direct management remains restricted to groups with complete operational profiles. The existing managed league fixtures and table remain authoritative for the user's club.
 
## Batch A: shared engine, England and Germany season windows
Official 2026/27 boundaries:
- Premier League 21 August 2026 to 30 May 2027: https://www.premierleague.com/en/news/4468487 ; 380 matches: https://www.premierleague.com/en/news/4675097/all-380-fixtures-for-season-202627-premier-league-season
- Bundesliga 28 August 2026 to 22 May 2027, Bundesliga 2 7 August 2026 to 23 May 2027: https://www.bundesliga.com/en/bundesliga/news/2026-27-season-fixture-schedules-37671
 
All dates between boundaries are GENERATED, not the official fixture list. Other leagues use clearly labeled simulation season windows: March-November for calendar-year groups; August-May for split-year groups. All groups currently use a double round robin and existing simulation tie-break rules; this is not a claim that every real competition uses that format. Split stages, playoffs, points deductions, official tie-breaks, winter breaks and calendar exceptions require per-competition rule audits. No qualification or promotion is decided on this provisional format. League results are game-generated, not historical scores. Calendar-year background results before the manager's August start are simulated, never imported as real.
 
## Remaining batches
B: England, Germany, Spain, France, Italy — official regulations and split formats.
C: Portugal, Netherlands, Belgium, Turkey, Greece, Nordic calendar-year associations.
D onward: other UEFA associations in source-audited batches, including special cases Liechtenstein (no domestic league), cross-association memberships, reserve/development sides and incomplete evidence.
 
## Verification
Reference baseline 2192/2840, active 1990 and 137 groups unchanged. Added checks/uefa03-leagues.ts to cumulative regression. Not executed: local git DNS unavailable, TypeScript/build/regression pending; GitHub Actions deferred. Existing UEFA-02 tests are retained. The final official formats, direct management of additional clubs, cups, continental competitions and season rollover remain blocked pending further tasks. No main/production/Supabase changes.
