/** Remaining Europe batch A — domestic reference memberships only. */
import raw from './europeRemainingBatchA.json';
import {getAssociation} from './governance';
import {territoryForAssociation} from './territories';
import {getCompetition} from './competitions';
export const EUROPE_REMAINING_A_UEFA_MAP:Readonly<Record<string,string>>=Object.freeze(raw.uefaMappings);
export const EUROPE_REMAINING_A_TEAMS=Object.freeze(raw.leagues.flatMap(l=>{
 const a=getAssociation(l.associationId),t=a&&territoryForAssociation(a.id),c=getCompetition(l.competitionId);
 if(!a||!t||!c||c.governingId!==a.id||c.kind!=='league'||c.tier!==l.tier||!l.sourceUrl.startsWith('https://'))throw Error('Invalid remaining Europe league '+l.competitionId);
 return l.teams.map(team=>Object.freeze({...team,associationId:a.id,territoryId:t.id,competitionId:l.competitionId,tier:l.tier,edition:raw.edition,checkedOn:raw.checkedOn,sourceUrl:l.sourceUrl,seasonName:l.seasonName}));
}));
const byId=new Map(EUROPE_REMAINING_A_TEAMS.map(t=>[t.id,t]));
if(byId.size!==52||EUROPE_REMAINING_A_TEAMS.length!==52)throw Error('Invalid remaining Europe team count');
for(const t of EUROPE_REMAINING_A_TEAMS)if(t.parentClubId){const p=byId.get(t.parentClubId);if(!p||p.parentClubId||p.associationId!==t.associationId)throw Error('Invalid reserve parent '+t.id);}
