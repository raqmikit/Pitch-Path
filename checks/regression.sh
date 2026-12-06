#!/usr/bin/env bash
set -eu
cd "$(dirname "$0")/.."
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
tsc --project checks/tsconfig.regression.json --outDir "$out"
for pair in competition:competitionEngine champions:championsLeagueEngine europeanCups:europeanCupsEngine qualification:uefaQualificationEngine; do
 node "checks/${pair%:*}.cjs" "$out/game/${pair#*:}.js"
done
for check in promotion playoff worldCareer; do node "checks/$check.cjs" "$out"; done
node checks/footballAudit.cjs "$out/data/footballAudit.js" > "$out/audit.json"
echo 'Football audit PASS'

node checks/cloudWorld.cjs "$out"
node checks/careerRollover.cjs "$out"
node checks/liveMembership.cjs "$out"

node checks/playerEngine.cjs "$out"

node checks/leagueRules.cjs "$out"

node checks/domesticCareer.cjs "$out"
node checks/domesticRules.cjs "$out"

node checks/cupTwoLeg.cjs "$out"

node checks/superCup.cjs "$out"

node checks/superCupCareer.cjs "$out"
node checks/advancedQualification.cjs "$out"

node checks/uefaDraw.cjs "$out"

node checks/europeanPhase.cjs "$out"

node checks/europeanKnockout.cjs "$out"

node checks/europeanWorld.cjs "$out"

node checks/knockoutFinal.cjs "$out"

node checks/promotionCareer.cjs "$out"

node checks/promotionDates.cjs "$out"

node checks/playablePromotion.cjs "$out"

node checks/promotionFinal.cjs "$out"

node checks/promotionTransition.cjs "$out"

node checks/promotionLive.cjs "$out"

node checks/promotionViews.cjs

node checks/promotionCalendar.cjs "$out"

node checks/promotionFitness.cjs "$out"

node checks/promotionRestore.cjs "$out"

node checks/promotionRelease.cjs "$out"

node checks/calendarRC10.cjs "$out"

node checks/worldCalendar.cjs "$out"

node checks/worldDomesticCalendar.cjs "$out"

node checks/worldEuropeanCalendar.cjs "$out"

node checks/globalConflict.cjs "$out"

node checks/travelActualDates.cjs "$out"

node checks/combinedWorldCalendar.cjs "$out"

node checks/europeanIndividual.cjs "$out"

node checks/calendarPersistence.cjs "$out"

node checks/calendarOpponentSync.cjs "$out"

node checks/worldLeagueDeferred.cjs "$out"

node checks/worldDomesticDeferred.cjs "$out"

node checks/cupRoundOrder.cjs "$out"

node checks/europeanManual.cjs "$out"

node checks/competitionFinance.cjs "$out"

node checks/competitionWorldFinance.cjs "$out"

node checks/competitionStatistics.cjs "$out"

node checks/competitionHistory.cjs "$out"

node checks/competitionHub.cjs "$out"

node checks/competitionMatchIntegration.cjs "$out"

node checks/worldSimulation.cjs "$out"

node checks/advancedWorldSimulation.cjs "$out"

node checks/globalSimulationConsistency.cjs "$out"

node checks/unifiedDomesticCup.cjs "$out"

node checks/unifiedFreshCups.cjs "$out"

node checks/careerSyncRC17.cjs "$out"
node checks/careerSyncCompetitionsRC17.cjs "$out"

node checks/careerSyncRecoveryRC17.cjs "$out"

node checks/careerSyncRevisionGuardRC17.cjs "$out"

node checks/careerSyncAtomicRC17.cjs "$out"

node checks/careerSyncScopeRC17.cjs "$out"

node checks/legacyCloudWriteRC17.cjs "$out"

node checks/careerTabLeaseRC17.cjs "$out"

node checks/finalIntegrationRC18.cjs "$out"

node checks/squadOverview.cjs "$out"

node checks/preMatchLineup.cjs "$out"

node checks/opponentIntelligence.cjs "$out"

node checks/disciplineRC20.cjs "$out"

node_modules/.bin/tsx checks/gfdb05-clubs.ts

node_modules/.bin/tsx checks/gfdb09-facilities.ts

node_modules/.bin/tsx checks/gfdb-domestic-coverage.ts

node_modules/.bin/tsx checks/gfdb-uefa01-participants.ts
node checks/gfdb-europe-release-preflight.cjs
node_modules/.bin/tsx checks/gfdb-europe-final-audit.ts

node_modules/.bin/tsx checks/uefa02-membership.ts

node_modules/.bin/tsx checks/uefa03-leagues.ts

node_modules/.bin/tsx checks/uefa03b-rules.ts

node_modules/.bin/tsx checks/uefa03c-formats.ts

node_modules/.bin/tsx checks/uefa03d-nordic.ts

node_modules/.bin/tsx checks/uefa03e-central.ts

node_modules/.bin/tsx checks/uefa03f-balkans.ts

node_modules/.bin/tsx checks/uefa03g-remaining.ts

node_modules/.bin/tsx checks/uefa03h-integration.ts

node_modules/.bin/tsx checks/uefa03h2-integrity.ts
node checks/uefaGovernance.mjs

node_modules/.bin/tsx checks/uefaCareerGovernance.ts

node_modules/.bin/tsx checks/uefaGovernanceV4.ts

node checks/uefaNationalRules.mjs

node_modules/.bin/tsx checks/uefaNationalSimulationPolicy.ts

node_modules/.bin/tsx checks/uefaAccessSimulationPolicy.ts

node_modules/.bin/tsx checks/uefaQualificationSimulation.ts

node_modules/.bin/tsx checks/uefaQualificationCalendar.ts

node_modules/.bin/tsx checks/uefaQualificationRuntime.ts

node checks/uefaEnglandAudit.mjs
node checks/uefaEnglandTrophy.mjs
node checks/uefaEnglandPlayoffs.cjs "$out"

node_modules/.bin/tsx checks/uefaEnglandCareerProjection.ts

node checks/uefaEnglandTrophyRuntime.mjs

node checks/uefaEnglandMovement.cjs "$out"

node checks/uefaEnglandKnockoutRuntime.mjs

node checks/uefaEnglandEligibility.mjs
node_modules/.bin/tsx checks/uefaEnglandNational.ts
