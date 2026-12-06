/** GFDB-03 national team registry; reference identity separated from career call-ups. */
import { FIFA_ASSOCIATIONS, getAssociation } from './governance';
import { territoryForAssociation } from './territories';
export type MaleTeamCategory='senior'|'olympic'|'u23'|'u21'|'u20'|'u19'|'u18'|'u17'|'u16'|'u15';
export interface NationalTeamReference {
 readonly id:string; readonly associationId:string; readonly territoryId:string;
 readonly nameEn:string; readonly category:MaleTeamCategory; readonly sex:'male';
 readonly sourceUrl:string; readonly identityQuality:'VERIFIED'|'UNKNOWN';
 readonly coachId:string|null; readonly homeVenueIds:readonly string[];
 readonly ranking:{readonly rank:number;readonly points:number;readonly publishedOn:string;readonly sourceUrl:string}|null;
}
export const SENIOR_NATIONAL_TEAMS:readonly NationalTeamReference[]=Object.freeze(FIFA_ASSOCIATIONS.map(a=>{
 const t=territoryForAssociation(a.id);if(!t)throw new Error('Missing territory for '+a.id);
 return Object.freeze({id:'nt-'+a.id.slice(3)+'-senior',associationId:a.id,territoryId:t.id,nameEn:a.territoryLabelEn,category:'senior' as const,sex:'male' as const,sourceUrl:a.id==='fa-eng'?'https://www.englandfootball.com/england/mens-senior-team/fixtures-results':'https://inside.fifa.com/data-centre/teams',identityQuality:a.id==='fa-eng'?'VERIFIED' as const:'UNKNOWN' as const,coachId:null,homeVenueIds:Object.freeze([]),ranking:null});
}));
const englandTerritory=territoryForAssociation('fa-eng');
if(!englandTerritory)throw new Error('England territory missing');
const englandTerritoryId=englandTerritory.id;
export const ENGLAND_DEVELOPMENT_TEAMS:readonly NationalTeamReference[]=Object.freeze((['u21','u20','u19','u18','u17','u16','u15'] as const).map(category=>Object.freeze({id:'nt-eng-'+category,associationId:'fa-eng',territoryId:englandTerritoryId,nameEn:'England '+category.toUpperCase(),category,sex:'male' as const,sourceUrl:'https://www.englandfootball.com/england/mens-youth-teams',identityQuality:'VERIFIED' as const,coachId:null,homeVenueIds:Object.freeze([]),ranking:null})));
const byId=new Map([...SENIOR_NATIONAL_TEAMS,...ENGLAND_DEVELOPMENT_TEAMS].map(t=>[t.id,t]));
const byAssociation=new Map(SENIOR_NATIONAL_TEAMS.map(t=>[t.associationId,t]));
export const getNationalTeam=(id:string)=>byId.get(id);
export const seniorTeamForAssociation=(associationId:string)=>byAssociation.get(associationId);
// Categories are supported by the schema, not asserted to exist for every association.
export const SUPPORTED_MALE_TEAM_CATEGORIES=Object.freeze(['senior','olympic','u23','u21','u20','u19','u18','u17','u16','u15'] as const);
export const LEGACY_NATIONAL_JOB_ALIASES=Object.freeze({'nat-morocco':'nt-mar-senior','nat-spain':'nt-esp-senior','nat-germany':'nt-ger-senior','nat-france':'nt-fra-senior','nat-brazil':'nt-bra-senior','nat-saudi':'nt-ksa-senior','nat-egypt':'nt-egy-senior'} as const);
export function nationalTeamForLegacyJob(id:string):NationalTeamReference|undefined {
 return Object.prototype.hasOwnProperty.call(LEGACY_NATIONAL_JOB_ALIASES,id)?getNationalTeam(LEGACY_NATIONAL_JOB_ALIASES[id as keyof typeof LEGACY_NATIONAL_JOB_ALIASES]):undefined;
}
// The caller supplies authoritative eligibility decisions from the future player registration layer.
// Never infer eligibility from nationality, names, or country of club.
export interface CareerNationalTeamSelection {readonly careerId:string;readonly teamId:string;readonly playerIds:readonly string[];readonly captainId:string|null}
export type EligibilityDecision='eligible'|'ineligible'|'unknown';
export function selectNationalSquad(careerId:string,teamId:string,playerIds:readonly string[],eligibility:(playerId:string,associationId:string)=>EligibilityDecision,captainId:string|null=null,teamEligibility?:(playerId:string,team:NationalTeamReference)=>EligibilityDecision):CareerNationalTeamSelection{
 const team=getNationalTeam(teamId);
 if(!careerId.trim()||!team||!getAssociation(team.associationId))throw new Error('Invalid career or team');
 if(playerIds.some(id=>!id.trim())||new Set(playerIds).size!==playerIds.length)throw new Error('Invalid or duplicate player ID');
 for(const id of playerIds)if(eligibility(id,team.associationId)!=='eligible')throw new Error('Eligibility not established: '+id);
 if(team.category!=='senior')for(const id of playerIds)if(teamEligibility?.(id,team)!=='eligible')throw new Error('Age-category eligibility not established: '+id);
 if(captainId!==null&&!playerIds.includes(captainId))throw new Error('Captain must be selected');
 return Object.freeze({careerId,teamId,playerIds:Object.freeze([...playerIds]),captainId});
}
