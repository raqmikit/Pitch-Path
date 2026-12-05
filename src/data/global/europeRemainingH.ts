/** Remaining Europe batch H — mixed-edition domestic membership and continental status evidence. */
import raw from './europeRemainingBatchH.json';
import {getAssociation} from './governance';
import {territoryForAssociation} from './territories';
import {getCompetition} from './competitions';
export const EUROPE_REMAINING_H_UEFA_MAP:Readonly<Record<string,string>>=Object.freeze(raw.uefaMappings);
export const EUROPE_REMAINING_H_CONTINENTAL_STATUS=Object.freeze(raw.continentalStatus.map(x=>Object.freeze({...x})));
export const EUROPE_REMAINING_H_TEAMS=Object.freeze(raw.leagues.flatMap(l=>{
 const a=getAssociation(l.associationId),t=a&&territoryForAssociation(a.id),c=getCompetition(l.competitionId);
 if(!a||!t||!c||c.governingId!==a.id||c.kind!=='league'||c.tier!==l.tier||!l.sourceUrl.startsWith('https://')||l.teams.length!==l.expectedTeams||l.edition!==(a.id==='fa-blr'?'2026':'2026/27'))throw Error('Invalid Eastern Europe league '+l.competitionId);
 return l.teams.map(team=>Object.freeze({...team,associationId:a.id,territoryId:t.id,competitionId:l.competitionId,tier:l.tier,edition:l.edition,checkedOn:raw.checkedOn,sourceUrl:l.sourceUrl,seasonName:l.seasonName}));
}));
const byId=new Map(EUROPE_REMAINING_H_TEAMS.map(t=>[t.id,t]));
if(byId.size!==120||EUROPE_REMAINING_H_TEAMS.length!==120)throw Error('Invalid Eastern Europe snapshot');
for(const t of EUROPE_REMAINING_H_TEAMS)if(t.parentClubId){const p=byId.get(t.parentClubId);if(!p||p.parentClubId||p.associationId!==t.associationId||p.edition!==t.edition)throw Error('Invalid reserve parent '+t.id);}
if(raw.continentalStatus.length!==1||raw.continentalStatus[0].associationId!=='fa-rus'||raw.continentalStatus[0].status!=='SUSPENDED_UNTIL_FURTHER_NOTICE'||Object.keys(raw.uefaMappings).some(k=>k.startsWith('RUS:')))throw Error('Invalid Russia continental separation');
