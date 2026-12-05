/** Remaining Europe batch I — domestic reference memberships; geography independent of sporting association. */
import raw from './europeRemainingBatchI.json';
import {getAssociation} from './governance';
import {territoryForAssociation} from './territories';
import {getCompetition} from './competitions';
export const EUROPE_REMAINING_I_UEFA_MAP:Readonly<Record<string,string>>=Object.freeze(raw.uefaMappings);
export const EUROPE_REMAINING_I_TEAMS=Object.freeze(raw.leagues.flatMap(l=>{
 const a=getAssociation(l.associationId),t=a&&territoryForAssociation(a.id),c=getCompetition(l.competitionId);
 if(!a||!t||a.confederationId!=='UEFA'||t.geographicRegion!=='asia'||!c||c.governingId!==a.id||c.kind!=='league'||c.tier!==l.tier||!l.sourceUrl.startsWith('https://')||l.teams.length!==l.expectedTeams||l.edition!==(['fa-geo','fa-kaz'].includes(a.id)?'2026':'2026/27'))throw Error('Invalid Caucasus/Central Asia league '+l.competitionId);
 return l.teams.map(team=>Object.freeze({...team,associationId:a.id,territoryId:t.id,competitionId:l.competitionId,tier:l.tier,edition:l.edition,checkedOn:raw.checkedOn,sourceUrl:'evidenceSourceUrl' in team&&typeof team.evidenceSourceUrl==='string'?team.evidenceSourceUrl:l.sourceUrl,seasonName:l.seasonName}));
}));
const byId=new Map(EUROPE_REMAINING_I_TEAMS.map(t=>[t.id,t]));
if(byId.size!==98||EUROPE_REMAINING_I_TEAMS.length!==98)throw Error('Invalid Caucasus/Central Asia snapshot');
for(const t of EUROPE_REMAINING_I_TEAMS)if(t.parentClubId){const p=byId.get(t.parentClubId);if(!p||p.parentClubId||p.associationId!==t.associationId||p.edition!==t.edition)throw Error('Invalid reserve parent '+t.id);}
