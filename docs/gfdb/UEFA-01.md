# GFDB UEFA-01 — 2026/27 participant inventory
Date 2026-12-05. Parent d5d9fe5dc855f6c25320b40d4f5dfaf11027d72d.
## Scope and evidence
Official UEFA Teams pages inspected in all three competitions. Lists explicitly provisional; grouped by last stage displayed, not entry round or full round-by-round match ledger. Official qualifying recap articles recorded as corroborating references.
- ucl: https://www.uefa.com/uefachampionsleague/clubs/
  Qualifying: https://www.uefa.com/uefachampionsleague/news/02a6-20e5a8be4e63-ae971c582f8c-1000--champions-league-qualifying-fixtures-dates-how-it-works/
- europa: https://www.uefa.com/uefaeuropaleague/clubs/
  Qualifying: https://www.uefa.com/uefaeuropaleague/news/02a6-20e5db0029dd-8241a8d00925-1000--europa-league-qualifying-fixtures-results-dates-how-it-works/
- conference: https://www.uefa.com/uefaconferenceleague/clubs/
  Qualifying: https://www.uefa.com/uefaconferenceleague/news/02a6-20e5e911587f-cc10425958b3-1000--conference-league-qualifying-all-the-results-and-how-it-w/
## Results
{
  "allUnique": {
    "rows": 237,
    "primary": 73,
    "academyOnly": 2,
    "missing": 162
  },
  "leaguePhase": {
    "rows": 108,
    "primary": 66,
    "academyOnly": 1,
    "missing": 41
  },
  "byCompetition": [
    {
      "id": "ucl",
      "rows": 81,
      "primary": 35,
      "academyOnly": 1,
      "missing": 45,
      "leaguePhase": {
        "rows": 36,
        "primary": 29,
        "academyOnly": 0,
        "missing": 7
      }
    },
    {
      "id": "europa",
      "rows": 76,
      "primary": 29,
      "academyOnly": 1,
      "missing": 46,
      "leaguePhase": {
        "rows": 36,
        "primary": 22,
        "academyOnly": 0,
        "missing": 14
      }
    },
    {
      "id": "conference",
      "rows": 165,
      "primary": 22,
      "academyOnly": 2,
      "missing": 141,
      "leaguePhase": {
        "rows": 36,
        "primary": 15,
        "academyOnly": 1,
        "missing": 20
      }
    }
  ],
  "associations": 54,
  "leaguePhaseAssociations": 39,
  "totalCompetitionRows": 322
}
All 322 competition listings captured, 237 distinct UEFA country/name keys, including 108 distinct league phase participants. No duplicate within a competition. 73 explicitly mapped primary reference IDs checked against exact legacy roster ID rules and Batch A; 2 academy-only operators already exist but not in primary registry; 162 no mapped primary or academy reference. Missing primary candidates total 164. Academy-only identities must be reused in UEFA-02. No club admission performed in UEFA-01; 975 primary club refs and 1488 domestic membership rows unchanged. Association labels use UEFA codes including KOS, IRL for Derry, LIE for Vaduz; no geo inference. Russia excluded per UEFA page notice.
## Validation
Static exact source transcription, stage counts, distinct keys, 108 league phase keys and explicit primary ID existence checked. Runtime validation and new regression assertions added; not executed. No independent match-by-match qualification history extracted. No changes to engine, main, production, Supabase, saves, players, Africa, GFDB-10. [skip ci].
