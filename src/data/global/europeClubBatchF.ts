/** Batch F: official German and Italian seasonal memberships; no engine roster mutation. */
import raw from './europeClubMembershipBatchF.json';
import {getCompetition} from './competitions';
import {getAssociation} from './governance';
import {territoryForAssociation} from './territories';
export interface BatchFTeam {
 readonly id:string;readonly name:string;readonly parentClubId:string|null;readonly newReference:boolean;
 readonly associationId:string;readonly territoryId:string;readonly competitionId:string;readonly tier:number;
 readonly edition:string;readonly checkedOn:string;readonly sourceUrl:string;readonly seasonName:string;
}
const rows:BatchFTeam[]=[];
const seen=new Set<string>();
for(const l of raw.leagues){
 const a=getAssociation(l.associationId),t=a&&territoryForAssociation(a.id),c=getCompetition(l.competitionId);
 if(!a||!t||!c||c.kind!=='league'||c.governingId!==a.id||c.tier!==l.tier||l.teams.length!==l.expectedTeams||!l.sourceUrl.startsWith('https://'))throw Error('Invalid Batch F league: '+l.competitionId);
 for(const team of l.teams){
  if(seen.has(team.id)||!team.id.trim()||!team.name.trim())throw Error('Duplicate or unnamed Batch F team: '+team.id);
  seen.add(team.id);
  rows.push(Object.freeze({...team,associationId:a.id,territoryId:t.id,competitionId:l.competitionId,tier:l.tier,edition:raw.edition,checkedOn:raw.checkedOn,sourceUrl:l.sourceUrl,seasonName:l.seasonName}));
 }
}
const byId=new Map(rows.map(t=>[t.id,t]));
for(const t of rows)if(t.parentClubId){const p=byId.get(t.parentClubId);if(!p||p.id===t.id||p.parentClubId||p.associationId!==t.associationId)throw Error('Invalid Batch F parent: '+t.id);}
if(rows.length!==156||rows.filter(t=>t.newReference).length!==13||raw.edition!=='2026/27'||raw.checkedOn!=='2026-12-05')throw Error('Invalid Batch F snapshot');
export const BATCH_F_TEAMS:readonly BatchFTeam[]=Object.freeze(rows);
