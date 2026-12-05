/** UEFA-01: immutable evidence snapshot and reference reconciliation; no engine inputs. */
import raw from './uefa2026ParticipantInventory.json';
import {getClubReference} from './clubs';
import {getAssociationByLegacyCode} from './governance';
import {getCompetition} from './competitions';
import {getAcademyClubOperator} from './globalAcademyAdditions';
import {EUROPE_REMAINING_A_UEFA_MAP} from './europeRemainingA';
import {EUROPE_REMAINING_B_UEFA_MAP} from './europeRemainingB';
import {EUROPE_REMAINING_C_UEFA_MAP} from './europeRemainingC';
import {EUROPE_REMAINING_D_UEFA_MAP} from './europeRemainingD';
import {EUROPE_REMAINING_F_UEFA_MAP} from './europeRemainingF';
import {EUROPE_REMAINING_G_UEFA_MAP} from './europeRemainingG';
import {EUROPE_REMAINING_H_UEFA_MAP,EUROPE_REMAINING_H_CONTINENTAL_STATUS} from './europeRemainingH';
import {EUROPE_REMAINING_I_UEFA_MAP} from './europeRemainingI';
import {EUROPE_REMAINING_J_UEFA_MAP} from './europeRemainingJ';
import {EUROPE_REMAINING_K_UEFA_MAP} from './europeRemainingK';
import {EUROPE_REMAINING_L_UEFA_MAP} from './europeRemainingL';
export const UEFA_2026_ASSOCIATION_STATUS=EUROPE_REMAINING_H_CONTINENTAL_STATUS;
export const UEFA_2026_ORIGINAL_INVENTORY=raw;
const reconciled=raw.clubs.map(c=>{
 const id=EUROPE_REMAINING_A_UEFA_MAP[c.key]??EUROPE_REMAINING_B_UEFA_MAP[c.key]??EUROPE_REMAINING_C_UEFA_MAP[c.key]??EUROPE_REMAINING_D_UEFA_MAP[c.key]??EUROPE_REMAINING_F_UEFA_MAP[c.key]??EUROPE_REMAINING_G_UEFA_MAP[c.key]??EUROPE_REMAINING_H_UEFA_MAP[c.key]??EUROPE_REMAINING_I_UEFA_MAP[c.key]??EUROPE_REMAINING_J_UEFA_MAP[c.key]??EUROPE_REMAINING_K_UEFA_MAP[c.key]??EUROPE_REMAINING_L_UEFA_MAP[c.key];
 if(!id)return Object.freeze({...c});
 if(c.matchStatus!=='MISSING_PRIMARY_REFERENCE'&&!(c.matchStatus==='ACADEMY_ONLY'&&c.academyOperatorId===id))throw Error('UEFA reconciliation conflicts '+c.key);
 return Object.freeze({...c,referenceClubId:id,academyOperatorId:null,matchStatus:'PRIMARY_REFERENCE'});
});
const byKey=new Map(reconciled.map(c=>[c.key,c]));
const count=(keys:readonly string[])=>{const rows=keys.map(k=>byKey.get(k)!);return {rows:rows.length,primary:rows.filter(c=>c.matchStatus==='PRIMARY_REFERENCE').length,academyOnly:rows.filter(c=>c.matchStatus==='ACADEMY_ONLY').length,missing:rows.filter(c=>c.matchStatus==='MISSING_PRIMARY_REFERENCE').length};};
export const UEFA_2026_INVENTORY=Object.freeze({...raw,clubs:Object.freeze(reconciled),counts:{...raw.counts,allUnique:count(reconciled.map(c=>c.key)),leaguePhase:count(raw.competitions.flatMap(c=>c.groups[0].participantKeys)),byCompetition:raw.competitions.map(c=>({id:c.competitionId,...count(c.groups.flatMap(g=>g.participantKeys)),leaguePhase:count(c.groups[0].participantKeys)}))}});
if(byKey.size!==raw.clubs.length)throw Error('Duplicate UEFA inventory key');
for(const c of reconciled){
 const a=getAssociationByLegacyCode(c.associationCode);
 if(!a||a.confederationId!=='UEFA')throw Error('Unresolved UEFA association: '+c.key);
 if(c.matchStatus==='PRIMARY_REFERENCE'){
  const r=c.referenceClubId&&getClubReference(c.referenceClubId);
  if(!r||r.associationId!==a.id||c.academyOperatorId)throw Error('Invalid UEFA primary mapping: '+c.key);
 }else if(c.matchStatus==='ACADEMY_ONLY'){
  const r=c.academyOperatorId&&getAcademyClubOperator(c.academyOperatorId);
  if(!r||r.associationId!==a.id||c.referenceClubId||getClubReference(r.id))throw Error('Invalid UEFA academy mapping: '+c.key);
 }else if(c.matchStatus!=='MISSING_PRIMARY_REFERENCE'||c.referenceClubId||c.academyOperatorId)throw Error('Invalid UEFA missing mapping: '+c.key);
}
const leaguePhase=new Set<string>();
const seenAll=new Set<string>();
for(const c of raw.competitions){
 const comp=getCompetition(c.competitionId);
 if(!comp||comp.governingId!=='UEFA'||comp.kind!=='continental-club'||!c.sourceUrl.startsWith('https://www.uefa.com/'))throw Error('Invalid UEFA competition');
 const seen=new Set<string>();
 for(const g of c.groups){
  if(g.stage==='LEAGUE_PHASE'&&g.participantKeys.length!==36)throw Error('Invalid league phase size');
  for(const key of g.participantKeys){
   if(!byKey.has(key)||seen.has(key))throw Error('Invalid UEFA participant: '+key);
   seen.add(key);seenAll.add(key);
   if(g.stage==='LEAGUE_PHASE'){if(leaguePhase.has(key))throw Error('Duplicate league phase team');leaguePhase.add(key);}
  }
 }
}
if(leaguePhase.size!==108||seenAll.size!==byKey.size)throw Error('Incomplete UEFA inventory');
export const getUefa2026Participant=(key:string)=>byKey.get(key);
export const UEFA_2026_MISSING_PRIMARY=Object.freeze(reconciled.filter(c=>c.matchStatus!=='PRIMARY_REFERENCE').map(c=>Object.freeze({...c})));
