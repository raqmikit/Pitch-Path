/** Baltic season 2026; retain expelled entrant separately from completed-season membership. */
import raw from './europeRemainingBatchJ.json';
import {getAssociation} from './governance';
import {territoryForAssociation} from './territories';
import {getCompetition} from './competitions';
export const EUROPE_REMAINING_J_UEFA_MAP:Readonly<Record<string,string>>=Object.freeze(raw.uefaMappings);
export const EUROPE_REMAINING_J_TEAMS=Object.freeze(raw.leagues.flatMap(l=>{
 const a=getAssociation(l.associationId),t=a&&territoryForAssociation(a.id),c=getCompetition(l.competitionId);
 if(!a||!t||a.confederationId!=='UEFA'||!c||c.governingId!==a.id||c.kind!=='league'||c.tier!==l.tier||l.teams.length!==l.expectedTeams||l.edition!=='2026')throw Error('Invalid Baltic league '+l.competitionId);
 return l.teams.map(team=>Object.freeze({...team,associationId:a.id,territoryId:t.id,competitionId:l.competitionId,tier:l.tier,edition:l.edition,checkedOn:raw.checkedOn,sourceUrl:team.evidenceSourceUrl,seasonName:l.seasonName}));
}));
const byId=new Map(EUROPE_REMAINING_J_TEAMS.map(t=>[t.id,t]));
if(byId.size!==70||EUROPE_REMAINING_J_TEAMS.length!==70||EUROPE_REMAINING_J_TEAMS.filter(t=>t.participationStatus==='SEASON_COMPLETED').length!==69)throw Error('Invalid Baltic snapshot');
for(const t of EUROPE_REMAINING_J_TEAMS){if(!t.sourceUrl.startsWith('https://')||!['SEASON_COMPLETED','EXPELLED'].includes(t.participationStatus))throw Error('Invalid Baltic evidence '+t.id);if(t.parentClubId){const p=byId.get(t.parentClubId);if(!p||p.parentClubId||p.associationId!==t.associationId||p.edition!==t.edition)throw Error('Invalid reserve parent '+t.id);}}
if(byId.get('lt-riteriai')?.participationStatus!=='EXPELLED')throw Error('Missing Riteriai historical status');
