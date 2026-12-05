/** UEFA-01: immutable evidence snapshot and reference reconciliation; no engine inputs. */
import raw from './uefa2026ParticipantInventory.json';
import {getClubReference} from './clubs';
import {getAssociationByLegacyCode} from './governance';
import {getCompetition} from './competitions';
import {getAcademyClubOperator} from './globalAcademyAdditions';
export const UEFA_2026_INVENTORY=raw;
const byKey=new Map(raw.clubs.map(c=>[c.key,c]));
if(byKey.size!==raw.clubs.length)throw Error('Duplicate UEFA inventory key');
for(const c of raw.clubs){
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
export const UEFA_2026_MISSING_PRIMARY=Object.freeze(raw.clubs.filter(c=>c.matchStatus!=='PRIMARY_REFERENCE').map(c=>Object.freeze({...c})));
