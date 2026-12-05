/** Batch C: current seasonal memberships, independent of legacy career rosters. */
import raw from './europeClubMembershipBatchC.json';
import {getCompetition} from './competitions';
import {getAssociation} from './governance';
import {territoryForAssociation} from './territories';
export interface BatchCTeam {
 readonly id:string;readonly name:string;readonly parentClubId:string|null;readonly newReference:boolean;
 readonly associationId:string;readonly territoryId:string;readonly competitionId:string;readonly tier:number;
 readonly edition:string;readonly checkedOn:string;readonly sourceUrl:string;readonly seasonName:string;
}
const rows:BatchCTeam[]=[];
const seen=new Set<string>();
for(const l of raw.leagues){
 const a=getAssociation(l.associationId),t=a&&territoryForAssociation(a.id),c=getCompetition(l.competitionId);
 if(!a||!t||!c||c.kind!=='league'||c.governingId!==a.id||c.tier!==l.tier||l.teams.length!==l.expectedTeams||!l.sourceUrl.startsWith('https://'))throw Error('Invalid Batch C league: '+l.competitionId);
 for(const team of l.teams){
  if(seen.has(team.id)||!team.name.trim())throw Error('Duplicate or unnamed Batch C team: '+team.id);
  seen.add(team.id);
  rows.push(Object.freeze({...team,associationId:a.id,territoryId:t.id,competitionId:l.competitionId,tier:l.tier,edition:raw.edition,checkedOn:raw.checkedOn,sourceUrl:l.sourceUrl,seasonName:l.seasonName}));
 }
}
const byId=new Map(rows.map(t=>[t.id,t]));
for(const t of rows)if(t.parentClubId){const p=byId.get(t.parentClubId);if(!p||p.id===t.id||p.parentClubId||p.associationId!==t.associationId)throw Error('Invalid Batch C parent: '+t.id);}
if(rows.length!==136||rows.filter(t=>t.newReference).length!==12||raw.edition!=='2026/27')throw Error('Invalid Batch C snapshot');
export const BATCH_C_TEAMS:readonly BatchCTeam[]=Object.freeze(rows);
