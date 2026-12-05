/** Batch D/D.2: official seasonal memberships, including FPF-verified Liga 3 groups. */
import raw from './europeClubMembershipBatchD.json';
import {getCompetition} from './competitions';
import {getAssociation} from './governance';
import {territoryForAssociation} from './territories';
export interface BatchDTeam {
 readonly id:string;readonly name:string;readonly parentClubId:string|null;readonly newReference:boolean;
 readonly associationId:string;readonly territoryId:string;readonly competitionId:string;readonly tier:number;
 readonly edition:string;readonly checkedOn:string;readonly sourceUrl:string;readonly seasonName:string;
}
const rows:BatchDTeam[]=[];
const seen=new Set<string>();
for(const l of raw.leagues){
 const a=getAssociation(l.associationId),t=a&&territoryForAssociation(a.id),c=getCompetition(l.competitionId);
 if(!a||!t||!c||c.kind!=='league'||c.governingId!==a.id||c.tier!==l.tier||l.teams.length!==l.expectedTeams||!l.sourceUrl.startsWith('https://'))throw Error('Invalid Batch D league: '+l.competitionId);
 if(l.status!=='VERIFIED'&&l.status!=='SECONDARY_PENDING')throw Error('Invalid Batch D evidence');
 if(l.associationId==='fa-por'&&l.tier===3&&l.status==='VERIFIED'){
  const labels='officialNamesById' in l?l.officialNamesById as Record<string,string>:undefined;
  if(!labels||Object.keys(labels).length!==l.expectedTeams||l.teams.some(team=>!labels[team.id]?.trim())||
     l.sourceUrl!=='https://centroderesultados-as-prd.azurewebsites.net/Competition/Details?competitionId=29442&seasonId=106')throw Error('Missing FPF participant evidence: '+l.competitionId);
 }
 for(const team of l.teams){
  if(seen.has(team.id)||!team.name.trim())throw Error('Duplicate or unnamed Batch D team: '+team.id);
  seen.add(team.id);
  if(l.status!=='VERIFIED')continue;
  rows.push(Object.freeze({...team,associationId:a.id,territoryId:t.id,competitionId:l.competitionId,tier:l.tier,edition:raw.edition,checkedOn:raw.checkedOn,sourceUrl:l.sourceUrl,seasonName:l.seasonName}));
 }
}
const byId=new Map(rows.map(t=>[t.id,t]));
for(const t of rows)if(t.parentClubId){const p=byId.get(t.parentClubId);if(!p||p.id===t.id||p.parentClubId||p.associationId!==t.associationId)throw Error('Invalid Batch D parent: '+t.id);}
if(seen.size!==148||rows.length!==148||rows.filter(t=>t.newReference).length!==6||raw.edition!=='2026/27')throw Error('Invalid Batch D snapshot');
export const BATCH_D_TEAMS:readonly BatchDTeam[]=Object.freeze(rows);
export const BATCH_D_PENDING_GROUPS=Object.freeze(raw.leagues.filter(l=>l.status==='SECONDARY_PENDING').map(l=>Object.freeze({...l,teams:Object.freeze(l.teams.map(t=>Object.freeze({...t})))})));
