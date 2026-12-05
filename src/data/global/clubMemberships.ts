/** GFDB-05: reference membership editions and read-only projection of existing career state. */
import {WORLD_CLUBS,WORLD_LEAGUES} from '../worldDatabase';
import {auditFootballDatabase,AUDIT_SEASON,AUDIT_SOURCES,DFB3_SOURCE} from '../footballAudit';
import {getClubReference} from './clubs';
import {getCompetition} from './competitions';
import {validateWorldCareer,type WorldCareer} from '../../game/worldCareerEngine';
import type {DataQuality} from './governance';
import {IMPORTED_EUROPEAN_TEAMS} from './europeClubImport';
import {BATCH_C_TEAMS} from './europeClubBatchC';
import {BATCH_D_TEAMS} from './europeClubBatchD';
import {BATCH_E_TEAMS} from './europeClubBatchE';
import {BATCH_F_TEAMS} from './europeClubBatchF';
import {EUROPE_REMAINING_A_TEAMS} from './europeRemainingA';
import {EUROPE_REMAINING_B_TEAMS} from './europeRemainingB';
import {EUROPE_REMAINING_C_TEAMS} from './europeRemainingC';
import {EUROPE_REMAINING_D_TEAMS} from './europeRemainingD';
import {EUROPE_REMAINING_E_TEAMS} from './europeRemainingE';
import {EUROPE_REMAINING_F_TEAMS} from './europeRemainingF';
import {EUROPE_REMAINING_G_TEAMS} from './europeRemainingG';
import {EUROPE_REMAINING_H_TEAMS} from './europeRemainingH';
import {EUROPE_REMAINING_I_TEAMS} from './europeRemainingI';
import {EUROPE_REMAINING_J_TEAMS} from './europeRemainingJ';
import {EUROPE_REMAINING_K_TEAMS} from './europeRemainingK';
import {EUROPE_REMAINING_L_TEAMS} from './europeRemainingL';
export interface ClubSeasonMembership {
 readonly clubId:string;readonly competitionId:string;readonly edition:string|null;
 readonly tier:number;readonly evidence:DataQuality;readonly source:string;readonly checkedOn:string|null;
 readonly organizerAssociationId?:string;readonly crossAssociationSourceUrl?:string|null;
 readonly seasonCompetitionName?:string;readonly participantName?:string;readonly parentClubId?:string|null;
}
const legacyAudit=auditFootballDatabase();
const historicByLeague=new Map(legacyAudit.leagues.filter(l=>l.membershipStatus==='verified-2025/26').map(l=>[l.leagueId,l]));
export const LEGACY_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(WORLD_CLUBS.map(c=>{
 const h=historicByLeague.get(c.leagueId);
 return Object.freeze({clubId:c.id,competitionId:c.leagueId,edition:h?AUDIT_SEASON:null,tier:c.tier,evidence:h?'HISTORICAL' as const:'UNKNOWN' as const,source:h?(h.source??'legacy:src/data/footballAudit.ts'):'legacy:src/data/worldDatabase.ts',checkedOn:null});
}));
// Official Premier League list for 2026/27; explicit mapping to pre-existing stable IDs.
// This is reference data only; the engine's existing initial membership remains unchanged.
const premier2026=[
 'en-bournemouth','en-arsenal','en-astonvilla','en-brentford','en-brighton-hove-albion',
 'en-chelsea','en-coventry','en-crystal-palace','en-everton','en-fulham','en-hull-city',
 'en-ipswich-town','en-leeds','en-liverpool','en-mancity','en-manutd','en-newcastle',
 'en-nottingham-forest','en-sunderland','en-tottenham'
] as const;
const premierSource='https://www.premierleague.com/en/news/4365156/new-to-the-premier-league-heres-all-you-need-to-know';
export const PREMIER_2026_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(premier2026.map(clubId=>{
 const c=getClubReference(clubId);
 if(!c||c.associationId!=='fa-eng')throw Error('Missing official club mapping: '+clubId);
 return Object.freeze({clubId,competitionId:'en-premier',edition:'2026/27',tier:1,evidence:'VERIFIED' as const,source:premierSource,checkedOn:'2026-12-03'});
}));
export const EUROPE_2026_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(IMPORTED_EUROPEAN_TEAMS.map(t=>{
 const c=getClubReference(t.id);
 if(!c||c.associationId!==t.associationId)throw Error('Missing imported club reference: '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.organizerAssociationId,crossAssociationSourceUrl:t.crossAssociationSourceUrl,participantName:t.name,parentClubId:t.parentClubId});
}));
export const BATCH_C_2026_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(BATCH_C_TEAMS.map(t=>{
 const c=getClubReference(t.id);
 if(!c||c.associationId!==t.associationId)throw Error('Missing Batch C club: '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:t.parentClubId});
}));
const premierRecheck=BATCH_D_TEAMS.filter(t=>t.competitionId==='en-premier');
if(premierRecheck.length!==PREMIER_2026_MEMBERSHIPS.length||premierRecheck.some(t=>!PREMIER_2026_MEMBERSHIPS.some(m=>m.clubId===t.id&&m.edition===t.edition)))throw Error('Premier League recheck mismatch');
export const BATCH_D_2026_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(BATCH_D_TEAMS.filter(t=>t.competitionId!=='en-premier').map(t=>{
 const c=getClubReference(t.id);
 if(!c||c.associationId!==t.associationId)throw Error('Missing Batch D club: '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:t.parentClubId});
}));
export const BATCH_E_2026_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(BATCH_E_TEAMS.map(t=>{
 const c=getClubReference(t.id);
 if(!c||c.associationId!==t.associationId)throw Error('Missing Batch E club: '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:t.parentClubId});
}));
export const BATCH_F_2026_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(BATCH_F_TEAMS.map(t=>{
 const c=getClubReference(t.id);
 if(!c||c.associationId!==t.associationId)throw Error('Missing Batch F club: '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:t.parentClubId});
}));
export const EUROPE_REMAINING_A_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(EUROPE_REMAINING_A_TEAMS.map(t=>{
 const c=getClubReference(t.id);if(!c||c.associationId!==t.associationId)throw Error('Missing remaining Europe club '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:t.parentClubId});
}));
export const EUROPE_REMAINING_B_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(EUROPE_REMAINING_B_TEAMS.map(t=>{
 const c=getClubReference(t.id);if(!c||c.associationId!==t.associationId)throw Error('Missing Nordic club '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:t.parentClubId});
}));
export const EUROPE_REMAINING_C_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(EUROPE_REMAINING_C_TEAMS.map(t=>{
 const c=getClubReference(t.id);if(!c||c.associationId!==t.associationId)throw Error('Missing British/Irish club '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:null});
}));
export const EUROPE_REMAINING_D_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(EUROPE_REMAINING_D_TEAMS.map(t=>{
 const c=getClubReference(t.id);if(!c||c.associationId!==t.associationId)throw Error('Missing Central Europe club '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:t.parentClubId});
}));
export const EUROPE_REMAINING_E_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(EUROPE_REMAINING_E_TEAMS.map(t=>{
 const c=getClubReference(t.id);if(!c||c.associationId!==t.associationId)throw Error('Missing Greek/Turkish club '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:t.parentClubId});
}));
export const EUROPE_REMAINING_F_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(EUROPE_REMAINING_F_TEAMS.map(t=>{
 const c=getClubReference(t.id);if(!c||c.associationId!==t.associationId)throw Error('Missing Balkan club '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:t.parentClubId});
}));
export const EUROPE_REMAINING_G_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(EUROPE_REMAINING_G_TEAMS.map(t=>{
 const c=getClubReference(t.id);if(!c||c.associationId!==t.associationId)throw Error('Missing Balkan club '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:null});
}));
export const EUROPE_REMAINING_H_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(EUROPE_REMAINING_H_TEAMS.map(t=>{
 const c=getClubReference(t.id);if(!c||c.associationId!==t.associationId)throw Error('Missing Eastern Europe club '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:t.parentClubId});
}));
export const EUROPE_REMAINING_I_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(EUROPE_REMAINING_I_TEAMS.map(t=>{
 const c=getClubReference(t.id);if(!c||c.associationId!==t.associationId)throw Error('Missing Caucasus/Central Asia club '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:t.parentClubId});
}));
export const EUROPE_REMAINING_J_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(EUROPE_REMAINING_J_TEAMS.map(t=>{
 const c=getClubReference(t.id);if(!c||c.associationId!==t.associationId)throw Error('Missing Baltic club '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:t.participationStatus==='EXPELLED'?'HISTORICAL' as const:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:t.parentClubId});
}));
export const EUROPE_REMAINING_K_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(EUROPE_REMAINING_K_TEAMS.map(t=>{
 const c=getClubReference(t.id);if(!c||c.associationId!==t.associationId)throw Error('Missing Batch K club '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:t.parentClubId});
}));
export const EUROPE_REMAINING_L_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze(EUROPE_REMAINING_L_TEAMS.map(t=>{
 const c=getClubReference(t.id);if(!c||c.associationId!==t.associationId)throw Error('Missing Batch L club '+t.id);
 return Object.freeze({clubId:t.id,competitionId:t.competitionId,edition:t.edition,tier:t.tier,evidence:'VERIFIED' as const,source:t.sourceUrl,checkedOn:t.checkedOn,organizerAssociationId:t.associationId,seasonCompetitionName:t.seasonName,participantName:t.name,parentClubId:t.parentClubId});
}));
export const REFERENCE_MEMBERSHIPS:readonly ClubSeasonMembership[]=Object.freeze([...LEGACY_MEMBERSHIPS,...PREMIER_2026_MEMBERSHIPS,...EUROPE_2026_MEMBERSHIPS,...BATCH_C_2026_MEMBERSHIPS,...BATCH_D_2026_MEMBERSHIPS,...BATCH_E_2026_MEMBERSHIPS,...BATCH_F_2026_MEMBERSHIPS,...EUROPE_REMAINING_A_MEMBERSHIPS,...EUROPE_REMAINING_B_MEMBERSHIPS,...EUROPE_REMAINING_C_MEMBERSHIPS,...EUROPE_REMAINING_D_MEMBERSHIPS,...EUROPE_REMAINING_E_MEMBERSHIPS,...EUROPE_REMAINING_F_MEMBERSHIPS,...EUROPE_REMAINING_G_MEMBERSHIPS,...EUROPE_REMAINING_H_MEMBERSHIPS,...EUROPE_REMAINING_I_MEMBERSHIPS,...EUROPE_REMAINING_J_MEMBERSHIPS,...EUROPE_REMAINING_K_MEMBERSHIPS,...EUROPE_REMAINING_L_MEMBERSHIPS]);
// A current verified team may participate in exactly one division/group in the same league edition.
const verifiedSeasonKeys=new Set<string>();
for(const row of REFERENCE_MEMBERSHIPS){
 if(row.evidence!=='VERIFIED'||row.edition===null)continue;
 const key=JSON.stringify([row.clubId,row.edition]);
 if(verifiedSeasonKeys.has(key))throw Error('Duplicate verified seasonal league participant: '+row.clubId+' '+row.edition);
 verifiedSeasonKeys.add(key);
}
const editionKey=(competitionId:string,edition:string|null)=>JSON.stringify([competitionId,edition]);
const editionIndex=new Map<string,ClubSeasonMembership[]>();
const historyIndex=new Map<string,ClubSeasonMembership[]>();
for(const row of REFERENCE_MEMBERSHIPS){
 const key=editionKey(row.competitionId,row.edition), list=editionIndex.get(key)??[];list.push(row);editionIndex.set(key,list);
 const history=historyIndex.get(row.clubId)??[];history.push(row);historyIndex.set(row.clubId,history);
}
export const membershipsForEdition=(id:string,edition:string):readonly ClubSeasonMembership[]=>Object.freeze([...(editionIndex.get(editionKey(id,edition))??[])]);
export const membershipHistoryForClub=(id:string):readonly ClubSeasonMembership[]=>Object.freeze([...(historyIndex.get(id)??[])]);
export interface CareerClubMembership {readonly careerId:string;readonly clubId:string;readonly leagueId:string;readonly season:number;readonly tier:number;readonly evidence:'GENERATED'|'VERIFIED'}
/** Uses existing validation and promotion state, never invents a second career simulation. */
export function projectCareerMemberships(careerId:string,world:WorldCareer):readonly CareerClubMembership[]{
 if(!careerId.trim())throw Error('Invalid career ID');
 const validated=validateWorldCareer(world);
 if(world.membershipSource==='UEFA_2026_REFERENCE')return Object.freeze(REFERENCE_MEMBERSHIPS.filter(m=>m.evidence==='VERIFIED'&&m.edition!==null&&world.membership[m.clubId]===m.competitionId).map(m=>Object.freeze({careerId,clubId:m.clubId,leagueId:m.competitionId,season:world.season,tier:m.tier,evidence:'VERIFIED' as const})));
 return Object.freeze(validated.map(c=>{
  const club=getClubReference(c.id),competition=getCompetition(c.leagueId);
  if(!club||!competition||competition.kind!=='league'||competition.governingId!==club.associationId)throw Error('Invalid career reference: '+c.id);
  return Object.freeze({careerId,clubId:c.id,leagueId:c.leagueId,season:world.season,tier:c.tier,evidence:'GENERATED' as const});
 }));
}
export function legacyMembershipForClub(id:string):ClubSeasonMembership|undefined{return LEGACY_MEMBERSHIPS.find(r=>r.clubId===id);}
export const MEMBERSHIP_EVIDENCE_SOURCES=Object.freeze({historicalPremier:AUDIT_SOURCES.premier,historicalGerman:DFB3_SOURCE,currentPremier:premierSource,currentPremierTransition:'https://www.premierleague.com/en/news/4673099/the-202627-premier-league-season-officially-starts'});
