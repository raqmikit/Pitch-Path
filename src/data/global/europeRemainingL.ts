/** Final five UEFA associations, 2026 and 2026/27; evidence scope is explicit. */
import raw from './europeRemainingBatchL.json';
import {getAssociation} from './governance';
import {territoryForAssociation} from './territories';
import {getCompetition} from './competitions';
export const EUROPE_REMAINING_L_UEFA_MAP:Readonly<Record<string,string>>=Object.freeze(raw.uefaMappings);
export const EUROPE_REMAINING_L_TEAMS=Object.freeze(raw.leagues.flatMap(l=>{
 const a=getAssociation(l.associationId),t=a&&territoryForAssociation(a.id),c=getCompetition(l.competitionId);
 if(!a||!t||a.confederationId!=='UEFA'||t.geographicRegion!=='europe'||!c||c.governingId!==a.id||c.kind!=='league'||c.tier!==l.tier||l.teams.length!==l.expectedTeams||l.edition!==(a.id==='fa-fro'?'2026':'2026/27'))throw Error('Invalid Batch L league '+l.competitionId);
 return l.teams.map(team=>Object.freeze({...team,supportingSourceUrls:Object.freeze(team.supportingSourceUrls),associationId:a.id,territoryId:t.id,competitionId:l.competitionId,tier:l.tier,edition:l.edition,checkedOn:raw.checkedOn,sourceUrl:team.evidenceSourceUrl,seasonName:l.seasonName}));
}));
const byId=new Map(EUROPE_REMAINING_L_TEAMS.map(t=>[t.id,t]));
if(byId.size!==96||EUROPE_REMAINING_L_TEAMS.length!==96||EUROPE_REMAINING_L_TEAMS.filter(t=>t.parentClubId).length!==6)throw Error('Invalid Batch L snapshot');
for(const t of EUROPE_REMAINING_L_TEAMS){
 if(!t.sourceUrl.startsWith('https://')||t.supportingSourceUrls.some(u=>!u.startsWith('https://')))throw Error('Invalid Batch L evidence '+t.id);
 if(t.parentClubId){const parent=byId.get(t.parentClubId);if(!parent||parent.parentClubId||parent.developmentOperatorAssociationId||parent.associationId!==t.associationId||parent.edition!==t.edition||parent.tier!==1||t.tier!==2)throw Error('Invalid Batch L reserve parent '+t.id);}
 if(t.developmentOperatorAssociationId&&(t.parentClubId||t.developmentOperatorAssociationId!==t.associationId||t.id!=='sm-san-marino-academy-u22'))throw Error('Invalid development team '+t.id);
}
export const EUROPE_REMAINING_L_SCOPE_EXCEPTIONS=Object.freeze(raw.scopeExceptions.map(s=>Object.freeze(s)));
export const EUROPE_REMAINING_L_STAGE_RULES=Object.freeze(raw.stageRules.map(s=>Object.freeze({...s,groupNames:Object.freeze(s.groupNames),expectedSizes:Object.freeze(s.expectedSizes)})));
export const EUROPE_REMAINING_L_SPECIAL_CASES=Object.freeze(raw.specialCases.map(s=>Object.freeze({...s,sourceUrls:Object.freeze(s.sourceUrls)})));
for(const s of EUROPE_REMAINING_L_SPECIAL_CASES)if(!byId.has(s.clubId)||s.sourceUrls.some(u=>!u.startsWith('https://')))throw Error('Invalid Batch L special case');
for(const s of EUROPE_REMAINING_L_STAGE_RULES)if(s.assignmentStatus!=='PENDING'||s.clubIds!==null||s.expectedSizes.reduce((a,b)=>a+b,0)!==EUROPE_REMAINING_L_TEAMS.filter(t=>t.competitionId===s.competitionId).length)throw Error('Invalid pending group allocation');
