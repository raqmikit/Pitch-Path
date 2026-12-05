/** Remaining Europe batch G — official reference-only memberships; Kosovo candidates excluded. */
import raw from './europeRemainingBatchG.json';
import {getAssociation,getAssociationByFifaCode} from './governance';
import {territoryForAssociation} from './territories';
import {getCompetition} from './competitions';
export const EUROPE_REMAINING_G_UEFA_MAP:Readonly<Record<string,string>>=Object.freeze(raw.uefaMappings);
export const EUROPE_REMAINING_G_TEAMS=Object.freeze(raw.leagues.flatMap(l=>{
 const a=getAssociation(l.associationId),t=a&&territoryForAssociation(a.id),c=getCompetition(l.competitionId);
 if(!a||!t||!c||c.governingId!==a.id||c.kind!=='league'||c.tier!==l.tier||!l.sourceUrl.startsWith('https://')||l.teams.length!==l.expectedTeams)throw Error('Invalid Balkan league '+l.competitionId);
 return l.teams.map(team=>Object.freeze({...team,associationId:a.id,territoryId:t.id,competitionId:l.competitionId,tier:l.tier,edition:raw.edition,checkedOn:raw.checkedOn,sourceUrl:l.sourceUrl,seasonName:l.seasonName}));
}));
export const EUROPE_REMAINING_G_PENDING=Object.freeze(raw.pendingLeagues.map(l=>Object.freeze({...l,teams:Object.freeze([...l.teams])})));
if(EUROPE_REMAINING_G_TEAMS.length!==106||new Set(EUROPE_REMAINING_G_TEAMS.map(t=>t.id)).size!==106||raw.edition!=='2026/27')throw Error('Invalid Balkan snapshot');
if(getAssociationByFifaCode('KOS')?.id!=='fa-kvx'||EUROPE_REMAINING_G_PENDING.some(l=>l.status!=='SECONDARY_PENDING'||l.associationId!=='fa-kvx'||l.teams.length!==l.expectedTeams)||EUROPE_REMAINING_G_PENDING.reduce((n,l)=>n+l.teams.length,0)!==28)throw Error('Invalid Kosovo candidate inventory');
