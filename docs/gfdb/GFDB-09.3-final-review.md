# GFDB-09.3 — final catalogue review

Date: 2026-12-05. Parent: d0428ee7fecc2f703518a5968f380e4842308e1e. Scope: reference catalogue only; preserve all remaining IDs, competition records, and the 211-association / 482-requirement policy. No additions, no invented replacements, no save or engine writes.

## Static verification

{
  "method": "Source-level extraction and committed inventory cross-check; not runtime TypeScript/CI.",
  "associationCount": 211,
  "requirements": 482,
  "counts": {
    "VERIFIED_IDENTITY": 429,
    "PRESENT_UNVERIFIED": 0,
    "MISSING": 52,
    "NOT_APPLICABLE": 1
  },
  "sourceCatalogueIds": {
    "legacyLeagues": 55,
    "legacyCups": 12,
    "legacySuperCups": 9,
    "officialDomestic": 381,
    "additionalVerifiedDomestic": 9,
    "global": 59,
    "total": 525
  },
  "duplicateIds": [],
  "missingInventoryIds": [],
  "retiredIdsAbsent": [
    "kp-premier-league",
    "lk-fa-cup",
    "bj-coupe",
    "ai-presidents-cup",
    "cu-campeonato-nacional",
    "jm-challenge-cup",
    "tc-ppl-cup",
    "vi-presidents-cup",
    "kp-fa-cup-top-four"
  ],
  "explicitRuleTargetIds": [
    "ucl",
    "europa",
    "conference",
    "en-premier",
    "fifa-world-cup",
    "mens-olympic-football"
  ],
  "globalCompatibilityIds": [
    "conmebol-u17",
    "conmebol-u20",
    "copa-america",
    "international-friendly",
    "libertadores",
    "recopa",
    "sudamericana",
    "wcq-afc",
    "wcq-caf",
    "wcq-concacaf",
    "wcq-conmebol",
    "wcq-ofc",
    "wcq-uefa"
  ],
  "legacyCompatibilityIdCount": 76,
  "runtimeTests": "DEFERRED",
  "complete": false
}

Static extraction from worldDatabase, Greek roster, superCupEngine, officialDomesticSeeds, competitions and governance confirms unique source IDs, 211 distinct FIFA codes (KOS/SGP aliases retain stable fa-kvx/fa-sin IDs), every nonempty current inventory ID maps to an extracted source ID, all 9 deleted identities absent, and all explicit competition-rule targets present. Does not execute module initialisation or verify every generated club membership. Existing and new runtime assertions cover those relationships; they remain pending execution.

## Admission policy

Catalogue assembly now rejects duplicate IDs, retired IDs, invalid organisers, invalid domestic tier, missing verified HTTPS source/date metadata, and broken qualification targets. Fixed compatibility allowlists for pre-existing legacy IDs and pre-existing global UNKNOWN references preserve existing saves and references; UNKNOWN additions with new IDs cannot use legacyEngineId to bypass admission. Existing legacy/global UNKNOWN records are not asserted verified. HTTPS and a valid date do not establish authoritative content; a reviewer must still check the organiser source and season. No broad deletion of legacy records. Restoring a retired ID requires deliberate reviewed policy change and verified evidence, not a silent reintroduction.

## Coverage and acceptance

429 VERIFIED_IDENTITY, 0 PRESENT_UNVERIFIED, 52 MISSING, 1 NOT_APPLICABLE (Liechtenstein). Coverage incomplete, no GFDB-10. Runtime tests, build, 2D/3D and Squad/Mobile not executed; CI deferred with [skip ci]. No changes to main, live Supabase, production, save files, or workflows. Final technical acceptance remains pending.
