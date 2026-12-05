# GFDB-09.3 — Unverified competition cleanup

Date: 2026-12-05. Parent: e846c90b4bab41cded0bc727866841826750370e. User instruction: remove unresolved competitions. Scope: the eight PRESENT_UNVERIFIED domestic slots and one additional UNKNOWN DPRK league cup associated with an unresolved slot. Removed from source catalogue, not merely hidden. Other verified and legacy references remain unchanged. No changes to engine, production, main or saves.

- kp-premier-league — PRK:league-1
- lk-fa-cup — SRI:national-cup
- bj-coupe — BEN:national-cup
- ai-presidents-cup — AIA:national-cup
- cu-campeonato-nacional — CUB:league-1
- jm-challenge-cup — JAM:national-cup
- tc-ppl-cup — TCA:national-cup
- vi-presidents-cup — VIR:national-cup
- kp-fa-cup-top-four — PRK:national-cup (additional league cup)

44 already-missing slots have no references to delete. Retain all 482 audit requirements across 211 FIFA associations; 429 verified, 52 missing, zero present unverified, one Liechtenstein exception. Historical evidence and deleted IDs retained solely as audit metadata and prior version history; they are not competition records. No invented replacements. No broad deletion of unrelated global/legacy UNKNOWN references.

Updated regression assertions enforce removal and preserve other coverage assertions. Static checks: all nine removed source lines had UNKNOWN evidence and null legacyEngineId; other rows unchanged; inventory count verified. Build/runtime/CI not run, [skip ci] at user request.
