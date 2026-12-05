/** GFDB-05: stable club identity, independent of seasonal and career state. */
import {WORLD_CLUBS,WORLD_COUNTRIES} from '../worldDatabase';
import {associationForLegacyCountry,type DataQuality} from './governance';
import {territoryForLegacyCountry} from './territories';
import {cityForLegacyClub} from './legacyCities';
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
export {clubHomeGeographyReview,clubIdentityReview,CLUB_HOME_GEOGRAPHY_REVIEWS,CLUB_IDENTITY_REVIEWS} from './europeClubIdentityReviews';
export interface ClubReference {
 readonly id:string;readonly legacyClubId:string|null;readonly name:string;readonly shortName:string;
 readonly sex:'male';readonly associationId:string;readonly territoryId:string;
 readonly cityId:string|null;readonly foundedOn:string|null;readonly legalName:string|null;
 readonly historicalNames:readonly string[];readonly licensedCrestUrl:string|null;
 readonly identityQuality:DataQuality;readonly source:string;
 /** Optional on pre-existing legacy records; explicit on imported participants. */
 readonly teamKind?:'FIRST_TEAM'|'RESERVE'|'FEDERATION_DEVELOPMENT';readonly parentClubId?:string|null;
 readonly developmentOperatorAssociationId?:string|null;
 /** Season-scoped role evidence, independent of legacy identity and career data. */
 readonly teamKindEvidence?:Readonly<{edition:string;sourceUrl:string;checkedOn:string}>;
}
export interface ClubLegacySeed {
 readonly clubId:string;readonly stadiumLabel:string|null;readonly stadiumQuality:'UNKNOWN';
 readonly colours:readonly string[];readonly colourQuality:'UNKNOWN';
 readonly strength:number;readonly transferBudget:number;readonly wageBudgetWeekly:number;
 readonly objectiveAr:string;readonly targetRank:number;readonly economicQuality:'ESTIMATED';
 readonly sportingQuality:'ESTIMATED';readonly currencyCode:null;
}
// Reconcile only explicit, verified reserve relationships from existing seasonal snapshots.
// Legacy display names, IDs, seed data and historical membership records remain untouched.
type RoleEvidenceRow=Readonly<{id:string;parentClubId:string|null;associationId:string;edition:string;sourceUrl:string;checkedOn:string}>;
type ReferenceRole=Readonly<{teamKind:'FIRST_TEAM'|'RESERVE';parentClubId:string|null;teamKindEvidence:Readonly<{edition:string;sourceUrl:string;checkedOn:string}>}>;
const roleRows:readonly RoleEvidenceRow[]=[...BATCH_C_TEAMS,...BATCH_D_TEAMS,...BATCH_E_TEAMS,...BATCH_F_TEAMS,...EUROPE_REMAINING_E_TEAMS];
const roleRowsById=new Map(roleRows.map(t=>[t.id,t]));
const legacyRoleIds=new Set(WORLD_CLUBS.map(c=>c.id));
const legacyRoles=new Map<string,ReferenceRole>();
const addLegacyRole=(t:RoleEvidenceRow,teamKind:'FIRST_TEAM'|'RESERVE',parentClubId:string|null)=>{
 if(!legacyRoleIds.has(t.id))return;
 if(!t.sourceUrl.startsWith('https://'))throw Error('Missing role evidence '+t.id);
 const prior=legacyRoles.get(t.id);
 if(prior){if(prior.teamKind!==teamKind||prior.parentClubId!==parentClubId||prior.teamKindEvidence.edition!==t.edition)throw Error('Conflicting legacy club role '+t.id);return;}
 legacyRoles.set(t.id,Object.freeze({teamKind,parentClubId,teamKindEvidence:Object.freeze({edition:t.edition,sourceUrl:t.sourceUrl,checkedOn:t.checkedOn})}));
};
for(const t of roleRows)if(t.parentClubId){
 const parent=roleRowsById.get(t.parentClubId);
 if(!parent||parent.parentClubId||parent.associationId!==t.associationId||parent.edition!==t.edition)throw Error('Invalid legacy reserve source '+t.id);
 addLegacyRole(t,'RESERVE',parent.id);
 addLegacyRole(parent,'FIRST_TEAM',null);
}
const countryById=new Map(WORLD_COUNTRIES.map(c=>[c.id,c]));
export const LEGACY_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(WORLD_CLUBS.map(c=>{
 const country=countryById.get(c.countryId);const association=country&&associationForLegacyCountry(country);const territory=country&&territoryForLegacyCountry(country);
 if(!association||!territory)throw Error('Missing club geography: '+c.id);
 return Object.freeze({id:c.id,legacyClubId:c.id,name:c.name,shortName:c.shortName,sex:'male' as const,associationId:association.id,territoryId:territory.id,cityId:cityForLegacyClub(c.id)?.id??null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:'legacy:src/data/worldDatabase.ts',...legacyRoles.get(c.id)});
}));
const legacyIds=new Set(LEGACY_CLUB_REFERENCES.map(c=>c.id));
export const IMPORTED_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(IMPORTED_EUROPEAN_TEAMS.map(t=>{
 if(legacyIds.has(t.id))throw Error('Imported ID conflicts with legacy club: '+t.id);
 return Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:t.teamKind,parentClubId:t.parentClubId});
}));
const priorRefs=new Map([...LEGACY_CLUB_REFERENCES,...IMPORTED_CLUB_REFERENCES].map(c=>[c.id,c]));
export const BATCH_C_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(BATCH_C_TEAMS.flatMap(t=>{
 const prior=priorRefs.get(t.id);
 if(prior){if(t.newReference||prior.associationId!==t.associationId)throw Error('Invalid Batch C existing mapping: '+t.id);return [];}
 if(!t.newReference)throw Error('Unresolved Batch C existing mapping: '+t.id);
 return [Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:t.parentClubId?'RESERVE' as const:'FIRST_TEAM' as const,parentClubId:t.parentClubId})];
}));
const priorDRefs=new Map([...LEGACY_CLUB_REFERENCES,...IMPORTED_CLUB_REFERENCES,...BATCH_C_CLUB_REFERENCES].map(c=>[c.id,c]));
export const BATCH_D_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(BATCH_D_TEAMS.flatMap(t=>{
 const prior=priorDRefs.get(t.id);
 if(prior){if(t.newReference||prior.associationId!==t.associationId)throw Error('Invalid Batch D existing mapping: '+t.id);return [];}
 if(!t.newReference)throw Error('Unresolved Batch D existing mapping: '+t.id);
 return [Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:t.parentClubId?'RESERVE' as const:'FIRST_TEAM' as const,parentClubId:t.parentClubId})];
}));
const priorERefs=new Map([...LEGACY_CLUB_REFERENCES,...IMPORTED_CLUB_REFERENCES,...BATCH_C_CLUB_REFERENCES,...BATCH_D_CLUB_REFERENCES].map(c=>[c.id,c]));
export const BATCH_E_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(BATCH_E_TEAMS.flatMap(t=>{
 const prior=priorERefs.get(t.id);
 if(prior){if(t.newReference||prior.associationId!==t.associationId)throw Error('Invalid Batch E existing mapping: '+t.id);return [];}
 if(!t.newReference)throw Error('Unresolved Batch E existing mapping: '+t.id);
 return [Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:t.parentClubId?'RESERVE' as const:'FIRST_TEAM' as const,parentClubId:t.parentClubId})];
}));
const priorFRefs=new Map([...LEGACY_CLUB_REFERENCES,...IMPORTED_CLUB_REFERENCES,...BATCH_C_CLUB_REFERENCES,...BATCH_D_CLUB_REFERENCES,...BATCH_E_CLUB_REFERENCES].map(c=>[c.id,c]));
export const BATCH_F_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(BATCH_F_TEAMS.flatMap(t=>{
 const prior=priorFRefs.get(t.id);
 if(prior){if(t.newReference||prior.associationId!==t.associationId)throw Error('Invalid Batch F existing mapping: '+t.id);return [];}
 if(!t.newReference)throw Error('Unresolved Batch F existing mapping: '+t.id);
 return [Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:t.parentClubId?'RESERVE' as const:'FIRST_TEAM' as const,parentClubId:t.parentClubId})];
}));
export const EUROPE_REMAINING_A_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(EUROPE_REMAINING_A_TEAMS.map(t=>Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:t.parentClubId?'RESERVE' as const:'FIRST_TEAM' as const,parentClubId:t.parentClubId})));
export const EUROPE_REMAINING_B_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(EUROPE_REMAINING_B_TEAMS.map(t=>Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:t.parentClubId?'RESERVE' as const:'FIRST_TEAM' as const,parentClubId:t.parentClubId})));
export const EUROPE_REMAINING_C_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(EUROPE_REMAINING_C_TEAMS.map(t=>Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:'FIRST_TEAM' as const,parentClubId:null})));
export const EUROPE_REMAINING_D_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(EUROPE_REMAINING_D_TEAMS.map(t=>Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:t.parentClubId?'RESERVE' as const:'FIRST_TEAM' as const,parentClubId:t.parentClubId})));
const priorE2Refs=new Map([...LEGACY_CLUB_REFERENCES,...IMPORTED_CLUB_REFERENCES,...BATCH_C_CLUB_REFERENCES,...BATCH_D_CLUB_REFERENCES,...BATCH_E_CLUB_REFERENCES,...BATCH_F_CLUB_REFERENCES,...EUROPE_REMAINING_A_CLUB_REFERENCES,...EUROPE_REMAINING_B_CLUB_REFERENCES,...EUROPE_REMAINING_C_CLUB_REFERENCES,...EUROPE_REMAINING_D_CLUB_REFERENCES].map(c=>[c.id,c]));
export const EUROPE_REMAINING_E_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(EUROPE_REMAINING_E_TEAMS.flatMap(t=>{
 const p=priorE2Refs.get(t.id);
 if(p){if(t.newReference||p.associationId!==t.associationId)throw Error('Invalid E existing mapping '+t.id);return [];}
 if(!t.newReference)throw Error('Unresolved E mapping '+t.id);
 return [Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:t.parentClubId?'RESERVE' as const:'FIRST_TEAM' as const,parentClubId:t.parentClubId})];
}));
export const EUROPE_REMAINING_F_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(EUROPE_REMAINING_F_TEAMS.map(t=>Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:t.parentClubId?'RESERVE' as const:'FIRST_TEAM' as const,parentClubId:t.parentClubId})));
export const EUROPE_REMAINING_G_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(EUROPE_REMAINING_G_TEAMS.map(t=>Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:'FIRST_TEAM' as const,parentClubId:null})));
export const EUROPE_REMAINING_H_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(EUROPE_REMAINING_H_TEAMS.map(t=>Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:t.parentClubId?'RESERVE' as const:'FIRST_TEAM' as const,parentClubId:t.parentClubId})));
export const EUROPE_REMAINING_I_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(EUROPE_REMAINING_I_TEAMS.map(t=>Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:t.parentClubId?'RESERVE' as const:'FIRST_TEAM' as const,parentClubId:t.parentClubId})));
export const EUROPE_REMAINING_J_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(EUROPE_REMAINING_J_TEAMS.map(t=>Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:t.parentClubId?'RESERVE' as const:'FIRST_TEAM' as const,parentClubId:t.parentClubId})));
export const EUROPE_REMAINING_K_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(EUROPE_REMAINING_K_TEAMS.map(t=>Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:'FIRST_TEAM' as const,parentClubId:t.parentClubId})));
export const EUROPE_REMAINING_L_CLUB_REFERENCES:readonly ClubReference[]=Object.freeze(EUROPE_REMAINING_L_TEAMS.map(t=>Object.freeze({id:t.id,legacyClubId:null,name:t.name,shortName:t.name,sex:'male' as const,associationId:t.associationId,territoryId:t.territoryId,cityId:null,foundedOn:null,legalName:null,historicalNames:Object.freeze([]),licensedCrestUrl:null,identityQuality:'UNKNOWN' as const,source:t.sourceUrl,teamKind:t.developmentOperatorAssociationId?'FEDERATION_DEVELOPMENT' as const:t.parentClubId?'RESERVE' as const:'FIRST_TEAM' as const,parentClubId:t.parentClubId,developmentOperatorAssociationId:t.developmentOperatorAssociationId})));
export const CLUB_REFERENCES:readonly ClubReference[]=Object.freeze([...LEGACY_CLUB_REFERENCES,...IMPORTED_CLUB_REFERENCES,...BATCH_C_CLUB_REFERENCES,...BATCH_D_CLUB_REFERENCES,...BATCH_E_CLUB_REFERENCES,...BATCH_F_CLUB_REFERENCES,...EUROPE_REMAINING_A_CLUB_REFERENCES,...EUROPE_REMAINING_B_CLUB_REFERENCES,...EUROPE_REMAINING_C_CLUB_REFERENCES,...EUROPE_REMAINING_D_CLUB_REFERENCES,...EUROPE_REMAINING_E_CLUB_REFERENCES,...EUROPE_REMAINING_F_CLUB_REFERENCES,...EUROPE_REMAINING_G_CLUB_REFERENCES,...EUROPE_REMAINING_H_CLUB_REFERENCES,...EUROPE_REMAINING_I_CLUB_REFERENCES,...EUROPE_REMAINING_J_CLUB_REFERENCES,...EUROPE_REMAINING_K_CLUB_REFERENCES,...EUROPE_REMAINING_L_CLUB_REFERENCES]);
const ids=new Map(CLUB_REFERENCES.map(c=>[c.id,c]));
if(ids.size!==CLUB_REFERENCES.length)throw Error('Duplicate club reference ID');
const seeds=new Map(WORLD_CLUBS.map(c=>[c.id,Object.freeze({clubId:c.id,stadiumLabel:!c.stadium.trim()||['—','-','–'].includes(c.stadium.trim())||c.stadium.includes('افتراضي')?null:c.stadium,stadiumQuality:'UNKNOWN' as const,colours:Object.freeze([c.primaryColor,c.secondaryColor,c.accentColor]),colourQuality:'UNKNOWN' as const,strength:c.strength,transferBudget:c.transferBudget,wageBudgetWeekly:c.wageBudgetWeekly,objectiveAr:c.boardObjectiveAr,targetRank:c.targetMinRank,economicQuality:'ESTIMATED' as const,sportingQuality:'ESTIMATED' as const,currencyCode:null})]));
export const getClubReference=(id:string)=>ids.get(id);
export const getClubLegacySeed=(id:string):ClubLegacySeed|undefined=>seeds.get(id);
const clubsByAssociation=new Map<string,ClubReference[]>();
for(const c of CLUB_REFERENCES){const list=clubsByAssociation.get(c.associationId)??[];list.push(c);clubsByAssociation.set(c.associationId,list);}
export const clubsForAssociation=(id:string):readonly ClubReference[]=>Object.freeze([...(clubsByAssociation.get(id)??[])]);
/** A season profile is deliberately separate from identity; factual fields stay null until sourced. */
export interface ClubSeasonProfile {
 readonly clubId:string;readonly edition:string;readonly coachId:string|null;readonly chairpersonId:string|null;
 readonly sportingDirectorId:string|null;readonly ownerId:string|null;readonly ownershipModel:string|null;
 readonly transferBudget:number|null;readonly wageBudget:number|null;readonly currencyCode:string|null;
 readonly revenue:number|null;readonly expenses:number|null;readonly debt:number|null;
 readonly stadiumIds:readonly string[];readonly academyIds:readonly string[];
 readonly evidence:DataQuality;readonly sourceUrl:string|null;
}
export function emptyClubSeasonProfile(clubId:string,edition:string):ClubSeasonProfile|undefined{
 if(!getClubReference(clubId)||!/^\d{4}(?:\/\d{2})?$/.test(edition))return undefined;
 return Object.freeze({clubId,edition,coachId:null,chairpersonId:null,sportingDirectorId:null,ownerId:null,ownershipModel:null,transferBudget:null,wageBudget:null,currencyCode:null,revenue:null,expenses:null,debt:null,stadiumIds:Object.freeze([]),academyIds:Object.freeze([]),evidence:'UNKNOWN',sourceUrl:null});
}
