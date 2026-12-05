/** Cyprus, Israel and Malta senior league season 2026/27. Stage groups are not memberships. */
import raw from './europeRemainingBatchK.json';
import {getAssociation} from './governance';
import {territoryForAssociation} from './territories';
import {getCompetition} from './competitions';
export const EUROPE_REMAINING_K_UEFA_MAP:Readonly<Record<string,string>>=Object.freeze(raw.uefaMappings);
export const EUROPE_REMAINING_K_TEAMS=Object.freeze(raw.leagues.flatMap(l=>{
 const a=getAssociation(l.associationId),t=a&&territoryForAssociation(a.id),c=getCompetition(l.competitionId);
 if(!a||!t||a.confederationId!=='UEFA'||!c||c.governingId!==a.id||c.kind!=='league'||c.tier!==l.tier||l.teams.length!==l.expectedTeams||l.edition!=='2026/27'||t.geographicRegion!==(a.id==='fa-mlt'?'europe':'asia'))throw Error('Invalid Batch K league '+l.competitionId);
 return l.teams.map(team=>Object.freeze({...team,associationId:a.id,territoryId:t.id,competitionId:l.competitionId,tier:l.tier,edition:l.edition,checkedOn:raw.checkedOn,sourceUrl:team.evidenceSourceUrl,seasonName:l.seasonName}));
}));
const byId=new Map(EUROPE_REMAINING_K_TEAMS.map(t=>[t.id,t]));
if(byId.size!==88||EUROPE_REMAINING_K_TEAMS.length!==88)throw Error('Invalid Batch K snapshot');
for(const t of EUROPE_REMAINING_K_TEAMS)if(!t.sourceUrl.startsWith('https://')||t.parentClubId!==null)throw Error('Invalid Batch K evidence '+t.id);
export const EUROPE_REMAINING_K_STAGE_GROUPS=Object.freeze(raw.stageGroups.map(s=>Object.freeze({...s,groups:Object.freeze(s.groups.map(g=>Object.freeze({...g,clubIds:Object.freeze(g.clubIds)})))})));
for(const s of EUROPE_REMAINING_K_STAGE_GROUPS){const members=s.groups.flatMap(g=>g.clubIds);if(new Set(members).size!==members.length||members.length!==EUROPE_REMAINING_K_TEAMS.filter(t=>t.competitionId===s.competitionId).length||members.some(id=>byId.get(id)?.competitionId!==s.competitionId))throw Error('Invalid Batch K stage groups');}
export const EUROPE_REMAINING_K_SPECIAL_CASES=Object.freeze(raw.specialCases.map(s=>Object.freeze({...s,sourceUrls:Object.freeze(s.sourceUrls)})));
for(const s of EUROPE_REMAINING_K_SPECIAL_CASES)if(!byId.has(s.clubId)||s.sourceUrls.some(u=>!u.startsWith('https://')))throw Error('Invalid Batch K special case');
