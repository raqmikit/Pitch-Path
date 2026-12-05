/** Remaining Europe batch F — domestic reference memberships, academy ID promotion. */
import raw from './europeRemainingBatchF.json';
import {getAssociation} from './governance';
import {territoryForAssociation} from './territories';
import {getCompetition} from './competitions';
export const EUROPE_REMAINING_F_UEFA_MAP:Readonly<Record<string,string>>=Object.freeze(raw.uefaMappings);
export const EUROPE_REMAINING_F_TEAMS=Object.freeze(raw.leagues.flatMap(l=>{
 const a=getAssociation(l.associationId),t=a&&territoryForAssociation(a.id),c=getCompetition(l.competitionId);
 if(!a||!t||!c||c.governingId!==a.id||c.kind!=='league'||c.tier!==l.tier||!l.sourceUrl.startsWith('https://')||l.teams.length!==l.expectedTeams)throw Error('Invalid Balkan league '+l.competitionId);
 return l.teams.map(team=>Object.freeze({...team,associationId:a.id,territoryId:t.id,competitionId:l.competitionId,tier:l.tier,edition:raw.edition,checkedOn:raw.checkedOn,sourceUrl:l.sourceUrl,seasonName:l.seasonName}));
}));
const byId=new Map(EUROPE_REMAINING_F_TEAMS.map(t=>[t.id,t]));
if(byId.size!==126||EUROPE_REMAINING_F_TEAMS.length!==126||raw.edition!=='2026/27')throw Error('Invalid Balkan snapshot');
for(const t of EUROPE_REMAINING_F_TEAMS)if(t.parentClubId){const p=byId.get(t.parentClubId);if(!p||p.parentClubId||p.associationId!==t.associationId)throw Error('Invalid reserve parent '+t.id);}
