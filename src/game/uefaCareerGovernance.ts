import {simulationQualificationWindows} from './uefaQualificationCalendar';
import access from '../data/global/uefaAccessProvisional2026.json';
import rebalanced from '../data/global/uefaAccessRebalanced2026.json';
import {nationalSimulationScopeSummary} from './uefaNationalSimulationPolicy';
import {accessSimulationSummary} from './uefaAccessSimulationPolicy';
import {simulationQualificationPlan} from './uefaQualificationSimulation';
import evidence from '../data/global/uefaGovernanceEvidence2026.json';

export type GovernanceCareerInput={season:number;membershipSource?:string;membership:Readonly<Record<string,string>>};
export function inspectCareerGovernance(world:GovernanceCareerInput){
 const canonical=world.membershipSource==='UEFA_2026_REFERENCE';
 if(!canonical)return {canonical:false,ready:true,blockers:[] as string[],currentEdition:null,nextEdition:null,accessSlots:0,rebalancedSlots:0,participantCountDifferences:0,nationalScope:null,simulationAccess:null,simulationQualification:null,simulationQualificationWindows:null};
 if(!Number.isSafeInteger(world.season)||world.season<1)throw Error('Invalid career season');
 const currentEdition=2025+world.season,nextEdition=currentEdition+1;
 const blockers:string[]=[];
 if(currentEdition!==access.edition||access.finalReady!==true)blockers.push('CURRENT_ACCESS_FINAL_LIST_UNVERIFIED');
 if(nextEdition!==access.edition||access.finalReady!==true)blockers.push('NEXT_ACCESS_FINAL_LIST_UNVERIFIED');
 const nationalScope=nationalSimulationScopeSummary();
 const simulationAccess=accessSimulationSummary();
 const simulationQualification=currentEdition===simulationAccess.edition?simulationQualificationPlan(currentEdition):null;
 const qualificationWindows=currentEdition===simulationAccess.edition?simulationQualificationWindows(currentEdition):null;
 if(currentEdition!==simulationAccess.edition||!simulationAccess.qualificationCalendarReady)blockers.push('SIMULATION_ACCESS_QUALIFYING_ROUTES_UNVERIFIED');
 if(currentEdition!==nationalScope.edition||nationalScope.verifiedComplete!==nationalScope.requiredCategories)blockers.push('NATIONAL_REGULATIONS_INCOMPLETE');
 if(evidence.accessSummary.sourceStatus!=='FINAL_FULL_ASSOCIATION_SLOTS_VERIFIED')blockers.push('ACCESS_REBALANCING_UNVERIFIED');
 // These must be removed only when connected to verified career-owned records.
 blockers.push('CAREER_CLUB_LICENCES_UNAVAILABLE','CAREER_CONTINENTAL_LEDGER_UNAVAILABLE','CAREER_DOMESTIC_FINAL_STAGES_UNAVAILABLE','CAREER_PROMOTION_ROLLOVER_UNAVAILABLE');
 return {canonical,ready:blockers.length===0,blockers,currentEdition,nextEdition,accessSlots:access.rows.reduce((n,r)=>n+r.slots.length,0),rebalancedSlots:rebalanced.uniqueSlots,participantCountDifferences:rebalanced.comparison.differences.length,nationalScope,simulationAccess,simulationQualification,simulationQualificationWindows:qualificationWindows};
}
export function assertCareerGovernanceRollover(world:GovernanceCareerInput){
 const gate=inspectCareerGovernance(world);
 if(gate.canonical&&!gate.ready)throw Error('UEFA season rollover requires canonical promotion and qualification rules: '+gate.blockers.join(','));
}
