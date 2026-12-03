import type { DomesticCupId, WorldClub } from '../types/career';
// Simulation policies, not certified federation regulations.
export type CupRules = { earlyEntryLowerTiers: boolean; extraTime: 'all'|'final'; twoLegSemiFinalTarget: boolean };
export const CUP_RULES: Record<DomesticCupId,CupRules> = {
 'en-fa-cup': {earlyEntryLowerTiers:true,extraTime:'all',twoLegSemiFinalTarget:false},
 'en-efl-cup': {earlyEntryLowerTiers:true,extraTime:'final',twoLegSemiFinalTarget:true},
 'de-dfb-pokal': {earlyEntryLowerTiers:false,extraTime:'all',twoLegSemiFinalTarget:false},
 'es-copa-del-rey': {earlyEntryLowerTiers:true,extraTime:'all',twoLegSemiFinalTarget:true},
 'it-coppa-italia': {earlyEntryLowerTiers:true,extraTime:'all',twoLegSemiFinalTarget:true},
 'fr-coupe-de-france': {earlyEntryLowerTiers:true,extraTime:'final',twoLegSemiFinalTarget:false},
 'pt-taca': {earlyEntryLowerTiers:true,extraTime:'all',twoLegSemiFinalTarget:true},
 'be-cup': {earlyEntryLowerTiers:true,extraTime:'all',twoLegSemiFinalTarget:true},
 'nl-knvb': {earlyEntryLowerTiers:true,extraTime:'all',twoLegSemiFinalTarget:false},
 'tr-cup': {earlyEntryLowerTiers:true,extraTime:'all',twoLegSemiFinalTarget:false},
 'gr-cup': {earlyEntryLowerTiers:true,extraTime:'all',twoLegSemiFinalTarget:true},
 'ma-coupe-du-trone': {earlyEntryLowerTiers:true,extraTime:'all',twoLegSemiFinalTarget:false},
};
export function orderCupEntrants(id:DomesticCupId, shuffled:readonly WorldClub[]):WorldClub[] {
 return CUP_RULES[id].earlyEntryLowerTiers ? [...shuffled].sort((a,b)=>b.tier-a.tier) : [...shuffled];
}
export function usesExtraTime(id:DomesticCupId, stage:number, stageCount:number):boolean {
 return CUP_RULES[id].extraTime==='all'||stage===stageCount-1;
}

export function twoLegStage(id:DomesticCupId, stage:number, count:number):boolean { return stage===count-2 && stage>0 && CUP_RULES[id].twoLegSemiFinalTarget; }
export function aggregateScore(home:number,away:number,first?:{homeGoals:number|null;awayGoals:number|null}):[number,number] { if(!first)return [home,away]; if(first.homeGoals===null||first.awayGoals===null)throw Error('Missing first leg score'); return [home+first.awayGoals,away+first.homeGoals]; }
