# Europe Release Gate — GFDB
Date: 2026-12-05. Parent: 6317a9479c6f1ab9d3844a8111b893eb0c9807ff.

## Decision
**STATIC DATA PASS; RELEASE BLOCKED pending runtime tests.** No approval to merge into main, deploy, migrate saves or activate the reference layer in the engine. No new memberships or identities.

## Executed independent static checks
The JSON-only algorithm was executed against all 17 snapshots retrieved from the parent commit, not just against previous report counts. Global FNV-1a tuple fingerprint: `fcb6747a`. All 17 stored fingerprints matched. All 1,991 current season rows are unique by club and edition; 137 competition/edition groups, including 109 top-two-tier groups (735 first tier, 822 second tier, including one historical Riteriai row). All 91 reserve links resolve to same-association, same-season first teams in the source tuples. All 29 reused legacy reserve pairs match the existing reference correction manifest. The seven corresponding legacy roster files were independently checked using the same ID normalization rules as worldDatabase.ts: all 29 reserve IDs and their parent IDs occur in those source rosters. Runtime construction of the TypeScript reference layer has NOT been executed.

The original UEFA inventory and all 164 overlays were reconciled in the static algorithm: 237 unique canonical IDs, no duplicate or missing mapping, each association matches (including KOS and Vaduz cross-association exception). 108 league-phase identities, 322 competition rows (81 UCL, 76 UEL, 165 UECL). Official [Champions League](https://www.uefa.com/uefachampionsleague/clubs/), [Europa League](https://www.uefa.com/uefaeuropaleague/clubs/) and [Conference League](https://www.uefa.com/uefaconferenceleague/clubs/) pages were inspected against stored stage lists; lists are provisional per UEFA. No data replacement.

The reference count is independently reconciled by source arithmetic: 849 legacy engine clubs + 1,343 new reference IDs = 2,192. 849 legacy membership rows + 1,991 seasonal rows = 2,840. Of these, 1,990 VERIFIED, 41 HISTORICAL and 809 UNKNOWN per existing baseline. No modifications to source rosters, club references, memberships or UEFA mappings in this commit.

## Source gate
- Andorra: [FAF group](https://www.faf.ad/pnfg/NPcd/NFG_VisGrupos_Vis?cod_primaria=1000123&codgrupo=732800) still redirects to login. Prior official indexed fixture evidence retained.
- Kosovo: [old federation page](https://www.ffk-ks.com/liga-e-pare/) has empty table; [new federation page](https://ffk-kosova.com/garat/Liga-e-Par%C3%AB) inaccessible. Prior official club reconstruction and federation format evidence retained.
- Belgium: [RBFA announcement](https://www.rbfa.be/fr/nouvelles/acff-devient-ffa-football-francophone-amateur-0) confirms FFA naming; official e-kickoff individual fixtures corroborate D1 FFA but not full roster. No blanket official-direct upgrade. Other documented caveats remain. Armenian excluded entries remain source observations only.
- The source gate remains open for direct evidence. No guessed groups, promotions or data.

## Reproducible local validation
The dependency-free preflight is available at `checks/gfdb-europe-release-preflight.cjs`. Its core algorithm ran on the retrieved repository JSON; the filesystem wrapper and full application were not executed here. It returns nonzero on assertion failure and reports static-only success. It is also called by cumulative regression.

From the project directory on the development computer (Node.js installed):
```sh
git status --short
git fetch origin
git switch gfdb-09-stadiums-facilities
git pull --ff-only origin gfdb-09-stadiums-facilities
node checks/gfdb-europe-release-preflight.cjs
npm ci
npm run lint
npm run test:regression
npm run build
```
If git reports uncommitted changes or divergence, stop rather than force-resetting. Stop on any nonzero test result. On Windows run the bash regression script via Git Bash or a Linux environment; no Docker is required for the standalone JSON preflight. Existing project-specific full-suite prerequisites still apply.

Local `git ls-remote` failed with DNS resolution for github.com. Node and tsc are present but the full repository/dependencies are unavailable here, so TypeScript, cumulative regression and build were not run. GitHub Actions intentionally deferred using [skip ci]. No main, production, Supabase, game-engine, player, save or Africa changes. Do not mark the release ready before reviewing actual test output and outstanding evidence.
