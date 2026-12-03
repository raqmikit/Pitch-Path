/** GFDB-06: lazy projection of legacy players, separate identity and simulation values. */
import {WORLD_CLUBS,GLOBAL_TRANSFER_TARGETS,generateClubSquad} from '../worldDatabase';
import {individualAttributes} from '../../game/playerEngine';
import type {SquadPlayer,PlayerRole} from '../../types/career';
import {verifiedIdentityForLegacy} from './playerIdentity';
import type {DataQuality} from './governance';
const clubs=new Map(WORLD_CLUBS.map(c=>[c.id,c]));
export interface PlayerReference {
 readonly id:string;readonly legacyId:string;readonly name:string;readonly sex:'male';
 readonly identityQuality:DataQuality;readonly birthDate:string|null;readonly nationalityLabel:string|null;
 readonly nationalityQuality:DataQuality;readonly eligibilityAssociationIds:readonly string[];readonly eligibilityQuality:'UNKNOWN';
 readonly source:string;
}
export interface PlayerSimulationSeed {
 readonly playerId:string;readonly legacyId:string;readonly role:PlayerRole;readonly age:number;
 readonly ca:number;readonly pa:number;readonly attributes:Readonly<ReturnType<typeof individualAttributes>>;
 readonly quality:'ESTIMATED'|'GENERATED';readonly source:'legacy:src/game/playerEngine.ts';
}
export interface PlayerRegistrationCandidate {
 readonly playerId:string;readonly clubId:string;readonly edition:null;readonly quality:'UNKNOWN'|'GENERATED';
}
export interface PlayerContractReference {
 readonly playerId:string;readonly clubId:string|null;readonly startDate:string|null;readonly endDate:string|null;
 readonly salary:number|null;readonly currencyCode:string|null;readonly releaseClause:number|null;readonly agentId:string|null;
 readonly quality:'UNKNOWN';readonly sourceUrl:string|null;
}
export function playerReference(row:Pick<SquadPlayer,'id'|'name'|'nationality'>,generated=false):PlayerReference {
 const verified=generated?undefined:verifiedIdentityForLegacy(row);
 // Unresolved records have stable source-record IDs, NOT certified global person identities.
 return Object.freeze({id:verified?.id??(generated?'fictional:':'candidate:')+row.id,legacyId:row.id,name:row.name,sex:'male',identityQuality:verified?'VERIFIED':generated?'GENERATED':'UNKNOWN',birthDate:verified?.birthDate??null,nationalityLabel:row.nationality||null,nationalityQuality:generated?'GENERATED':'UNKNOWN',eligibilityAssociationIds:Object.freeze([]),eligibilityQuality:'UNKNOWN',source:verified?.sourceUrl??'legacy:src/data/worldDatabase.ts'});
}
export function clubPlayerReferences(clubId:string):readonly PlayerReference[]{
 const club=clubs.get(clubId);if(!club)return [];
 return Object.freeze(generateClubSquad(club).map(p=>playerReference(p,p.id.startsWith(club.id+'-gen-'))));
}
export function clubPlayerSimulationSeeds(clubId:string):readonly PlayerSimulationSeed[]{
 const club=clubs.get(clubId);if(!club)return [];
 return Object.freeze(generateClubSquad(club).map(p=>{
 const generated=p.id.startsWith(club.id+'-gen-'),ref=playerReference(p,generated);
 return Object.freeze({playerId:ref.id,legacyId:p.id,role:p.role,age:p.age,ca:p.ca,pa:p.pa,attributes:Object.freeze({...individualAttributes(p)}),quality:generated?'GENERATED' as const:'ESTIMATED' as const,source:'legacy:src/game/playerEngine.ts' as const});
 }));
}
export function clubRegistrationCandidates(clubId:string):readonly PlayerRegistrationCandidate[]{
 return Object.freeze(clubPlayerReferences(clubId).map(p=>Object.freeze({playerId:p.id,clubId,edition:null,quality:p.identityQuality==='GENERATED'?'GENERATED' as const:'UNKNOWN' as const})));
}
export function unknownPlayerContract(playerId:string,clubId:string|null):PlayerContractReference{
 if(!playerId.trim()||clubId!==null&&!clubs.has(clubId))throw Error('Invalid contract reference');
 return Object.freeze({playerId,clubId,startDate:null,endDate:null,salary:null,currencyCode:null,releaseClause:null,agentId:null,quality:'UNKNOWN',sourceUrl:null});
}
export function transferTargetReferences():readonly PlayerReference[]{return Object.freeze(GLOBAL_TRANSFER_TARGETS.map(t=>playerReference(t)));}
// Candidate matching is a review queue only. Do not silently merge namesakes.
export function unresolvedTransferMatches(){
 const names=new Map<string,string[]>();
 for(const c of WORLD_CLUBS)c.starPlayers.forEach((s,i)=>{const k=s.name.normalize('NFC').trim();const list=names.get(k)??[];list.push(c.id+'-real-'+i);names.set(k,list);});
 return Object.freeze(GLOBAL_TRANSFER_TARGETS.filter(t=>!verifiedIdentityForLegacy(t)).flatMap(t=>{
 const ids=names.get(t.name.normalize('NFC').trim())??[];
 return ids.length?[Object.freeze({transferTargetId:t.id,candidateLegacyIds:Object.freeze([...ids]),quality:'UNKNOWN' as const})]:[];
 }));
}
export interface CareerPlayerContract {
 readonly careerId:string;readonly season:number;readonly playerId:string;readonly legacyId:string;readonly clubId:string;
 readonly remainingYears:number;readonly salaryWeekly:number;readonly marketValue:number;
 readonly dealType:'loan'|'permanent';readonly currencyCode:null;readonly quality:'GENERATED';
}
export function projectCareerPlayerContract(careerId:string,season:number,clubId:string,p:SquadPlayer):CareerPlayerContract {
 if(!careerId.trim()||!Number.isSafeInteger(season)||season<1||!clubs.has(clubId)||!p.id.trim())throw Error('Invalid contract context');
 if(![p.contractYears,p.salaryWeekly,p.marketValue].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Invalid simulated contract values');
 const id=verifiedIdentityForLegacy(p)?.id??'career:'+encodeURIComponent(careerId)+':'+encodeURIComponent(p.id);
 return Object.freeze({careerId,season,playerId:id,legacyId:p.id,clubId,remainingYears:p.contractYears,salaryWeekly:p.salaryWeekly,marketValue:p.marketValue,dealType:p.isLoan?'loan':'permanent',currencyCode:null,quality:'GENERATED'});
}
