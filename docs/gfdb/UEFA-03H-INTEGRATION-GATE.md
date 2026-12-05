# UEFA-03H — Integration gate (PARTIAL, not release certification)
Base ae2c5cf163ce8053b3d172e92ca00ff95314a28b; reviewed 2026-12-05.

## Executed verification
- All 17 snapshot fingerprints match after existing Croatian alias normalization; global FNV-1a fcb6747a. 137 groups, 1991 seasonal rows (1990 active, one historical Riteriai), 1991 unique IDs, 91 reserve-parent pairs including 29 exact legacy corrections; 2192 club records and 2840 membership rows. Reference snapshots untouched.
- Local Node 22.16.0 and TypeScript 5.8.3 compiled isolated reconstructed copies of competitionEngine.ts and leagueRulesEngine.ts with --strict --target ES2020 --module commonjs. 116 cases (n=2..30, 1..4 legs), 44950 generated fixtures, balance, no double booking per round, pair uniqueness/count, points and goal conservation, unchanged two-leg fixtures, three ranking cases including duplicate result. PASS. Local hashes de32de1f/bbbd07cb; commit candidate hashes de32de1f/21e04fa3. Ranking source byte-equivalence not confirmed; full repository compilation not performed.
- Full checkout failed (GitHub DNS). No full TypeScript, build, cumulative regression or UI execution claimed. Regression tsconfig now resolves JSON modules and default imports. New integration test authored but not executed as a whole. Existing unifiedFreshCups.cjs expects legacy cups on default fresh 2026 career and remains a compatibility gate, not a passed test.

## Sources
- Slovenia first tier: NZS dated 19 June 2026 confirms 36 rounds and 18 July 2026–22 May 2027: https://www.nzs.si/podrocja/novinarji/novice/zreb-plt-celje-zacenja-proti-muri-380152. Current detailed promotion/licensing clauses pending.
- Ireland first tier: organizer's actual 2026 fixture release https://www.leagueofireland.ie/download_file/view/302b0d77-4331-4cce-b977-0a207a7a7700/, last page checked, round 36 October 30. Detailed ranking/eligibility pending.
- Prior gaps remain (including Andorra/Kosovo direct table and Belgium third-tier evidence).

## Candidate changes
Balanced single-cycle home allocation; repeated-pair mutual ranking; round-aware normalization; synchronization of managed scores/date overrides; guards against premature legacy adjudication, continental and promotion pathways; reference league statistics; canonical clock fallback where applicable. No changes to actual saves or reference identities. Existing two-leg engine schedule retained. Missing replacement anchors (if any): [].

## Remaining
Full TypeScript/build/regression/UI and save roundtrip pending; complete official rules, split-stage execution, discipline, reserve licensing, promotion/rollover not certified. No UEFA-04, player or Africa work; no main, production, Supabase or actual save changes. GitHub Actions deferred.
