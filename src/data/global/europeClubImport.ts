/** European club membership import. Reference only, not an engine roster. */
import raw from './europeClubMembershipBatchA.json';
import {getAssociationByFifaCode} from './governance';
import {territoryForAssociation} from './territories';
import {getCompetition} from './competitions';

// Reuse the pre-existing academy operator ID. Staged ID was provisional.
export const EUROPE_BATCH_A_ID_ALIASES:Readonly<Record<string,string>>=Object.freeze({
 'hr-dinamo-zagreb':'ref-club-hr-dinamo-zagreb',
});
const canonical=(id:string)=>EUROPE_BATCH_A_ID_ALIASES[id]??id;
export interface ImportedEuropeanTeam {
 readonly id:string;readonly name:string;readonly associationId:string;readonly territoryId:string;
 readonly competitionId:string;readonly organizerAssociationId:string;readonly tier:number;
 readonly edition:string;readonly checkedOn:string;readonly sourceUrl:string;
 readonly teamKind:'FIRST_TEAM'|'RESERVE';readonly parentClubId:string|null;
 readonly crossAssociationSourceUrl:string|null;
}
const rows:ImportedEuropeanTeam[]=[];
const ids=new Set<string>();
for(const league of raw.leagues){
 const organizer=getAssociationByFifaCode(league.organizerFifaCode), competition=getCompetition(league.competitionId);
 if(!organizer||!competition||competition.kind!=='league'||competition.governingId!==organizer.id||competition.tier!==league.tier||
    league.teams.length!==league.expectedTeams||!league.sourceUrl.startsWith('https://'))throw Error('Invalid imported league: '+league.competitionId);
 for(const team of league.teams){
  const id=canonical(team.id),association=getAssociationByFifaCode(team.associationFifaCode),territory=association&&territoryForAssociation(association.id);
  if(!association||!territory||ids.has(id)||!id.trim()||!team.name.trim()||team.membershipEvidence!=='VERIFIED'||
     (team.kind!=='FIRST_TEAM'&&team.kind!=='RESERVE')||Boolean(team.parentClubId)!==(team.kind==='RESERVE'))throw Error('Invalid imported team: '+id);
  const cross=association.id!==organizer.id;
  const crossSource='associationSourceUrl' in team?team.associationSourceUrl:null;
  if(cross&&!(id==='li-vaduz'&&association.id==='fa-lie'&&organizer.id==='fa-sui'&&league.competitionId==='ch-super-league'&&crossSource?.startsWith('https://')))throw Error('Unsupported cross-association membership: '+id);
  ids.add(id);
  rows.push(Object.freeze({id,name:team.name,associationId:association.id,territoryId:territory.id,competitionId:league.competitionId,organizerAssociationId:organizer.id,tier:league.tier,edition:raw.edition,checkedOn:raw.checkedOn,sourceUrl:league.sourceUrl,teamKind:team.kind,parentClubId:team.parentClubId?canonical(team.parentClubId):null,crossAssociationSourceUrl:cross?crossSource:null}));
 }
}
const byId=new Map(rows.map(r=>[r.id,r]));
for(const row of rows)if(row.parentClubId){
 const parent=byId.get(row.parentClubId);
 if(!parent||parent.id===row.id||parent.teamKind!=='FIRST_TEAM'||parent.associationId!==row.associationId)throw Error('Invalid reserve parent: '+row.id);
}
if(rows.length!==82||raw.edition!=='2026/27'||raw.checkedOn!=='2026-12-05')throw Error('Unexpected Batch A snapshot');
export const IMPORTED_EUROPEAN_TEAMS:readonly ImportedEuropeanTeam[]=Object.freeze(rows);
