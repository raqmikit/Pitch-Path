/** Remaining Europe batch C — mixed-edition domestic memberships. */
import raw from './europeRemainingBatchC.json';
import {getAssociation} from './governance';
import {territoryForAssociation} from './territories';
import {getCompetition} from './competitions';
export const EUROPE_REMAINING_C_UEFA_MAP:Readonly<Record<string,string>>=Object.freeze(raw.uefaMappings);
export const EUROPE_REMAINING_C_TEAMS=Object.freeze(raw.leagues.flatMap(l=>{
 const a=getAssociation(l.associationId),t=a&&territoryForAssociation(a.id),c=getCompetition(l.competitionId);
 if(!a||!t||!c||c.governingId!==a.id||c.kind!=='league'||c.tier!==l.tier||!l.sourceUrl.startsWith('https://')||l.edition!==(a.id==='fa-irl'?'2026':'2026/27'))throw Error('Invalid British/Irish league '+l.competitionId);
 return l.teams.map(team=>Object.freeze({...team,associationId:a.id,territoryId:t.id,competitionId:l.competitionId,tier:l.tier,edition:l.edition,checkedOn:raw.checkedOn,sourceUrl:l.sourceUrl,seasonName:l.seasonName}));
}));
if(EUROPE_REMAINING_C_TEAMS.length!==118||new Set(EUROPE_REMAINING_C_TEAMS.map(t=>t.id)).size!==118)throw Error('Invalid remaining Europe C snapshot');
