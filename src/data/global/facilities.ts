/** GFDB-09: sourced facility, venue-use and academy reference layer.
 * Unknown real-world facts stay null; legacy stadium strings remain unresolved candidates.
 * This module is read-only and does not mutate career saves or production data.
 */
import type {DataQuality} from './governance';
import {CLUB_REFERENCES,getClubReference,getClubLegacySeed} from './clubs';
import {getAssociation} from './governance';
import {getTerritory,territoryForAssociation} from './territories';

export type FacilityKind='stadium'|'training-centre'|'training-ground'|'academy-campus'|'medical-centre'|'first-aid-room'|'association-headquarters'|'multi-sport-centre';
export type FacilityOwnerType='club'|'association'|'public'|'private'|'joint'|'unknown';
export type FacilityUserType='club'|'association';
export type FacilityUsageType='home-match'|'training-base'|'national-team-training'|'academy-training'|'competition-use'|'medical-support'|'other';
export type PitchSurface='natural-grass'|'hybrid'|'artificial'|'unknown'|null;

export interface FacilityReference {
 readonly id:string;readonly name:string;readonly kind:FacilityKind;
 readonly territoryId:string;readonly locality:string|null;
 readonly address:string|null;readonly latitude:number|null;readonly longitude:number|null;
 readonly openedOn:string|null;readonly openedYear:number|null;
 readonly ownerType:FacilityOwnerType;readonly ownerName:string|null;
 readonly evidence:DataQuality;readonly sourceUrl:string;readonly checkedOn:string;
 readonly sourceNote:string|null;
}
export interface SafeCapacityFactors {
 readonly holdingCapacity:number|null;readonly entryCapacity:number|null;
 readonly exitCapacity:number|null;readonly emergencyEvacuationCapacity:number|null;
}
export interface FacilityProfile {
 readonly facilityId:string;
 readonly publishedSpectatorCapacity:number|null;readonly allSeaterCapacity:number|null;
 readonly certifiedSafeCapacity:number|null;readonly safeCapacityFactors:SafeCapacityFactors;
 readonly capacityBasis:string|null;readonly capacityAsOf:string|null;
 readonly pitchCount:number|null;readonly pitchLengthM:number|null;readonly pitchWidthM:number|null;
 readonly pitchSurface:PitchSurface;readonly siteAreaHectares:number|null;
 readonly rehabilitationAreaSqM:number|null;readonly residentialApartments:number|null;
 readonly wheelchairSpaces:number|null;readonly firstAidRoomCount:number|null;
 readonly venueOperationsCentre:boolean|null;readonly emergencyVehicleAccess:boolean|null;
 readonly safetyCertificateStatus:'valid'|'expired'|'not-verified'|'unknown'|null;
 readonly evidence:DataQuality;readonly sourceUrl:string;readonly checkedOn:string;
 readonly pitchSourceUrl:string|null;readonly infrastructureSourceUrl:string|null;
}
export interface FacilityUsage {
 readonly id:string;readonly facilityId:string;readonly userType:FacilityUserType;readonly userId:string;
 readonly usageType:FacilityUsageType;readonly effectiveFrom:string|null;readonly effectiveTo:string|null;
 readonly evidence:DataQuality;readonly sourceUrl:string;readonly checkedOn:string;
}
export type AcademyProgramme='club-youth'|'fifa-talent-development-scheme'|'national-association'|'regional'|'unknown';
export interface AcademyReference {
 readonly id:string;readonly name:string;readonly programme:AcademyProgramme;
 readonly operatorType:FacilityUserType;readonly operatorId:string;
 readonly clubId:string|null;readonly associationId:string|null;readonly territoryId:string;
 readonly sexScope:'boys'|'girls'|'mixed'|'unknown';readonly ageGroups:readonly string[]|null;
 readonly initialMaleIntake:number|null;readonly recognition:string|null;
 readonly effectiveFrom:string|null;readonly effectiveTo:string|null;
 readonly evidence:DataQuality;readonly sourceUrl:string;readonly checkedOn:string;
 readonly sourceNote:string|null;
}
export interface AcademyFacilityLink {
 readonly id:string;readonly academyId:string;readonly facilityId:string;
 readonly role:'training-base'|'education'|'residential'|'medical-support'|'other';
 readonly evidence:DataQuality;readonly sourceUrl:string;readonly checkedOn:string;
}
export interface LegacyVenueCandidate {
 readonly id:string;readonly clubId:string;readonly rawLabel:string;
 readonly labelQuality:'UNKNOWN';readonly source:'legacy:src/data/worldDatabase.ts';
 readonly resolvedFacilityId:string|null;readonly resolutionQuality:'VERIFIED'|'UNKNOWN';
 readonly resolutionSourceUrl:string|null;
}

const CHECKED_ON='2026-12-04';
const BAYER_CLUB=getClubReference('de-bayern');
const BARCA_CLUB=getClubReference('es-barcelona');
const TAHITI_ASSOCIATION=getAssociation('fa-tah');
const TAHITI_TERRITORY=territoryForAssociation('fa-tah');
if(!BAYER_CLUB||!BARCA_CLUB||!TAHITI_ASSOCIATION||!TAHITI_TERRITORY)throw Error('GFDB-09 required identity mapping is missing');

const ALLIANZ_SOURCE='https://fcbayern.com/en/club/allianz-arena';
const ALLIANZ_FACTS_SOURCE='https://fcbayern.com/de/allianz-arena/fakten';
const BARCA_CAPACITY_SOURCE='https://www.fcbarcelona.com/en/club/news/4465846/fc-barcelona-official-statement';
const BARCA_HOME_SOURCE='https://www.fcbarcelona.com/fcbarcelona/document/2026/10/15/39e277df-1bf8-4361-bcb7-942e566cb3aa/Annual-accounts-and-auditing_ENG.pdf';
const BAYERN_CAMPUS_SOURCE='https://fcbayern.com/en/club/fc-bayern-campus/the-fc-bayern-campus';
const TAHITI_PITCH_SOURCE='https://inside.fifa.com/advancing-football/fifa-forward/news/tahiti-football-development-thierry-ariiotima-infantino';
const TAHITI_ACADEMY_SOURCE='https://inside.fifa.com/talent-development/news/tahiti-talent-academy-gianni-infantino-oceania-1st';

const facilities:FacilityReference[]=[
 {id:'stadium-allianz-arena',name:'Allianz Arena',kind:'stadium',territoryId:BAYER_CLUB.territoryId,locality:'Munich',address:null,latitude:null,longitude:null,openedOn:null,openedYear:null,ownerType:'unknown',ownerName:null,evidence:'VERIFIED',sourceUrl:ALLIANZ_SOURCE,checkedOn:CHECKED_ON,sourceNote:'FC Bayern official home-venue page; ownership and safety certificate not inferred.'},
 {id:'stadium-spotify-camp-nou',name:'Spotify Camp Nou',kind:'stadium',territoryId:BARCA_CLUB.territoryId,locality:'Barcelona',address:null,latitude:null,longitude:null,openedOn:null,openedYear:null,ownerType:'unknown',ownerName:null,evidence:'VERIFIED',sourceUrl:BARCA_CAPACITY_SOURCE,checkedOn:CHECKED_ON,sourceNote:'FC Barcelona official occupancy-license statement for Phase 1C; phase-specific capacity is not permanent design capacity.'},
 {id:'training-centre-fc-bayern-campus',name:'FC Bayern Campus',kind:'training-centre',territoryId:BAYER_CLUB.territoryId,locality:'Munich',address:null,latitude:null,longitude:null,openedOn:'2017-08-01',openedYear:2017,ownerType:'unknown',ownerName:null,evidence:'VERIFIED',sourceUrl:BAYERN_CAMPUS_SOURCE,checkedOn:CHECKED_ON,sourceNote:'Official club page identifies the campus as the home of youth development; ownership is not inferred.'},
 {id:'training-ground-ftf-pirae-artificial-pitch',name:'Tahitian FA artificial pitch (Pirae)',kind:'training-ground',territoryId:TAHITI_TERRITORY.id,locality:'Pirae',address:null,latitude:null,longitude:null,openedOn:null,openedYear:2023,ownerType:'unknown',ownerName:null,evidence:'VERIFIED',sourceUrl:TAHITI_PITCH_SOURCE,checkedOn:CHECKED_ON,sourceNote:'FIFA reports a new artificial pitch opened in Pirae in 2023 and used by national teams, youth/senior competitions and FIFA Talent Academy training.'}
];
export const FACILITY_REFERENCES:readonly FacilityReference[]=Object.freeze(facilities.map(x=>Object.freeze(x)));
const facilityById=new Map(FACILITY_REFERENCES.map(x=>[x.id,x]));
export const getFacilityReference=(id:string)=>facilityById.get(id);
export const facilitiesForTerritory=(territoryId:string):readonly FacilityReference[]=>Object.freeze(FACILITY_REFERENCES.filter(x=>x.territoryId===territoryId));

const emptyFactors=():SafeCapacityFactors=>Object.freeze({holdingCapacity:null,entryCapacity:null,exitCapacity:null,emergencyEvacuationCapacity:null});
const profiles:FacilityProfile[]=[
 {facilityId:'stadium-allianz-arena',publishedSpectatorCapacity:75000,allSeaterCapacity:70000,certifiedSafeCapacity:null,safeCapacityFactors:emptyFactors(),capacityBasis:'Official FC Bayern facts page: 75,000 covered places; 70,000 all-seater configuration. Not a certified safe-capacity figure.',capacityAsOf:CHECKED_ON,pitchCount:1,pitchLengthM:105,pitchWidthM:68,pitchSurface:null,siteAreaHectares:null,rehabilitationAreaSqM:null,residentialApartments:null,wheelchairSpaces:null,firstAidRoomCount:null,venueOperationsCentre:null,emergencyVehicleAccess:null,safetyCertificateStatus:'unknown',evidence:'VERIFIED',sourceUrl:ALLIANZ_FACTS_SOURCE,checkedOn:CHECKED_ON,pitchSourceUrl:ALLIANZ_SOURCE,infrastructureSourceUrl:null},
 {facilityId:'stadium-spotify-camp-nou',publishedSpectatorCapacity:62652,allSeaterCapacity:null,certifiedSafeCapacity:null,safeCapacityFactors:emptyFactors(),capacityBasis:'FC Barcelona Phase 1C occupancy-license capacity announced 10 March 2026; this is a phase-specific operational figure, not the final design capacity.',capacityAsOf:'2026-03-10',pitchCount:null,pitchLengthM:null,pitchWidthM:null,pitchSurface:null,siteAreaHectares:null,rehabilitationAreaSqM:null,residentialApartments:null,wheelchairSpaces:null,firstAidRoomCount:null,venueOperationsCentre:null,emergencyVehicleAccess:null,safetyCertificateStatus:'unknown',evidence:'VERIFIED',sourceUrl:BARCA_CAPACITY_SOURCE,checkedOn:CHECKED_ON,pitchSourceUrl:null,infrastructureSourceUrl:BARCA_HOME_SOURCE},
 {facilityId:'training-centre-fc-bayern-campus',publishedSpectatorCapacity:2500,allSeaterCapacity:null,certifiedSafeCapacity:null,safeCapacityFactors:emptyFactors(),capacityBasis:'Official FC Bayern page reports seating for 2,500 spectators at youth fixtures.',capacityAsOf:CHECKED_ON,pitchCount:8,pitchLengthM:null,pitchWidthM:null,pitchSurface:null,siteAreaHectares:30,rehabilitationAreaSqM:1000,residentialApartments:35,wheelchairSpaces:null,firstAidRoomCount:null,venueOperationsCentre:null,emergencyVehicleAccess:null,safetyCertificateStatus:'unknown',evidence:'VERIFIED',sourceUrl:BAYERN_CAMPUS_SOURCE,checkedOn:CHECKED_ON,pitchSourceUrl:null,infrastructureSourceUrl:BAYERN_CAMPUS_SOURCE},
 {facilityId:'training-ground-ftf-pirae-artificial-pitch',publishedSpectatorCapacity:null,allSeaterCapacity:null,certifiedSafeCapacity:null,safeCapacityFactors:emptyFactors(),capacityBasis:null,capacityAsOf:null,pitchCount:1,pitchLengthM:null,pitchWidthM:null,pitchSurface:'artificial',siteAreaHectares:null,rehabilitationAreaSqM:null,residentialApartments:null,wheelchairSpaces:null,firstAidRoomCount:null,venueOperationsCentre:null,emergencyVehicleAccess:null,safetyCertificateStatus:'unknown',evidence:'VERIFIED',sourceUrl:TAHITI_PITCH_SOURCE,checkedOn:CHECKED_ON,pitchSourceUrl:TAHITI_PITCH_SOURCE,infrastructureSourceUrl:null}
];
export const FACILITY_PROFILES:readonly FacilityProfile[]=Object.freeze(profiles.map(x=>Object.freeze({...x,safeCapacityFactors:Object.freeze({...x.safeCapacityFactors})})));
const profileByFacility=new Map(FACILITY_PROFILES.map(x=>[x.facilityId,x]));
export const getFacilityProfile=(facilityId:string)=>profileByFacility.get(facilityId);

export const FACILITY_USAGES:readonly FacilityUsage[]=Object.freeze([
 Object.freeze({id:'usage-allianz-arena-bayern-home',facilityId:'stadium-allianz-arena',userType:'club' as const,userId:'de-bayern',usageType:'home-match' as const,effectiveFrom:null,effectiveTo:null,evidence:'VERIFIED' as const,sourceUrl:ALLIANZ_SOURCE,checkedOn:CHECKED_ON}),
 Object.freeze({id:'usage-camp-nou-barcelona-home',facilityId:'stadium-spotify-camp-nou',userType:'club' as const,userId:'es-barcelona',usageType:'home-match' as const,effectiveFrom:'2025-11-22',effectiveTo:null,evidence:'VERIFIED' as const,sourceUrl:BARCA_HOME_SOURCE,checkedOn:CHECKED_ON}),
 Object.freeze({id:'usage-bayern-campus-training',facilityId:'training-centre-fc-bayern-campus',userType:'club' as const,userId:'de-bayern',usageType:'training-base' as const,effectiveFrom:'2017-08-01',effectiveTo:null,evidence:'VERIFIED' as const,sourceUrl:BAYERN_CAMPUS_SOURCE,checkedOn:CHECKED_ON}),
 Object.freeze({id:'usage-ftf-pirae-national-teams',facilityId:'training-ground-ftf-pirae-artificial-pitch',userType:'association' as const,userId:'fa-tah',usageType:'national-team-training' as const,effectiveFrom:null,effectiveTo:null,evidence:'VERIFIED' as const,sourceUrl:TAHITI_PITCH_SOURCE,checkedOn:CHECKED_ON}),
 Object.freeze({id:'usage-ftf-pirae-competitions',facilityId:'training-ground-ftf-pirae-artificial-pitch',userType:'association' as const,userId:'fa-tah',usageType:'competition-use' as const,effectiveFrom:null,effectiveTo:null,evidence:'VERIFIED' as const,sourceUrl:TAHITI_PITCH_SOURCE,checkedOn:CHECKED_ON})
]);

export const ACADEMY_REFERENCES:readonly AcademyReference[]=Object.freeze([
 Object.freeze({id:'academy-fc-bayern',name:'Allianz FC Bayern Academy',programme:'club-youth',operatorType:'club',operatorId:'de-bayern',clubId:'de-bayern',associationId:null,territoryId:BAYER_CLUB.territoryId,sexScope:'mixed',ageGroups:Object.freeze(['U9','U10','U11','U12','U13','U14','U15','U16','U17','U18','U19']),initialMaleIntake:null,recognition:null,effectiveFrom:'2017-08-01',effectiveTo:null,evidence:'VERIFIED',sourceUrl:BAYERN_CAMPUS_SOURCE,checkedOn:CHECKED_ON,sourceNote:"Official club source reports youth teams from U9 to U19 and women/girls teams using the campus; the age-group list is the men's/youth pathway scope used here."}),
 Object.freeze({id:'academy-fifa-tahiti',name:'FIFA Talent Academy Tahiti',programme:'fifa-talent-development-scheme',operatorType:'association',operatorId:'fa-tah',clubId:null,associationId:'fa-tah',territoryId:TAHITI_TERRITORY.id,sexScope:'unknown',ageGroups:null,initialMaleIntake:20,recognition:'FIFA Talent Academy',effectiveFrom:'2025-11-27',effectiveTo:null,evidence:'VERIFIED',sourceUrl:TAHITI_ACADEMY_SOURCE,checkedOn:CHECKED_ON,sourceNote:'FIFA reported an initial intake of 20 boys; a girls section was announced as forthcoming in the September 2026 source, but its current intake is not verified.'})
]);
const academyById=new Map(ACADEMY_REFERENCES.map(x=>[x.id,x]));
export const getAcademyReference=(id:string)=>academyById.get(id);
export const academiesForClub=(clubId:string):readonly AcademyReference[]=>Object.freeze(ACADEMY_REFERENCES.filter(x=>x.clubId===clubId));
export const ACADEMY_FACILITY_LINKS:readonly AcademyFacilityLink[]=Object.freeze([
 Object.freeze({id:'academy-link-bayern-campus',academyId:'academy-fc-bayern',facilityId:'training-centre-fc-bayern-campus',role:'training-base',evidence:'VERIFIED',sourceUrl:BAYERN_CAMPUS_SOURCE,checkedOn:CHECKED_ON}),
 Object.freeze({id:'academy-link-tahiti-pirae-pitch',academyId:'academy-fifa-tahiti',facilityId:'training-ground-ftf-pirae-artificial-pitch',role:'training-base',evidence:'VERIFIED',sourceUrl:TAHITI_PITCH_SOURCE,checkedOn:CHECKED_ON})
]);

const verifiedFacilityByLegacyClub:Readonly<Record<string,{facilityId:string;sourceUrl:string}>>=Object.freeze({
 'de-bayern':{facilityId:'stadium-allianz-arena',sourceUrl:ALLIANZ_SOURCE},
 'es-barcelona':{facilityId:'stadium-spotify-camp-nou',sourceUrl:BARCA_HOME_SOURCE}
});
export const LEGACY_VENUE_CANDIDATES:readonly LegacyVenueCandidate[]=Object.freeze(
 CLUB_REFERENCES.flatMap(club=>{
  const seed=getClubLegacySeed(club.id),label=seed?.stadiumLabel;
  if(!label)return [];
  const resolution=verifiedFacilityByLegacyClub[club.id];
  return [Object.freeze({id:'legacy-venue-candidate:'+club.id,clubId:club.id,rawLabel:label,labelQuality:'UNKNOWN' as const,source:'legacy:src/data/worldDatabase.ts' as const,resolvedFacilityId:resolution?.facilityId??null,resolutionQuality:resolution?'VERIFIED' as const:'UNKNOWN' as const,resolutionSourceUrl:resolution?.sourceUrl??null})];
 })
);
export interface ClubFacilityProjection {
 readonly clubId:string;readonly asOfDate:string;readonly stadiumIds:readonly string[];
 readonly trainingFacilityIds:readonly string[];readonly academyIds:readonly string[];
 readonly medicalFacilityIds:readonly string[];readonly evidence:'VERIFIED'|'UNKNOWN';
}
function isIsoDate(value:string):boolean{const d=new Date(value+'T00:00:00Z');return /^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===value;}
function dateIsActive(from:string|null,to:string|null,asOfDate:string,checkedOn:string):boolean{
 return (from?from<=asOfDate:checkedOn<=asOfDate)&&(!to||to>=asOfDate);
}
export function projectClubFacilities(clubId:string,asOfDate:string):ClubFacilityProjection{
 if(!getClubReference(clubId)||!isIsoDate(asOfDate))throw Error('Invalid club facility projection scope');
 const active=FACILITY_USAGES.filter(u=>u.userType==='club'&&u.userId===clubId&&dateIsActive(u.effectiveFrom,u.effectiveTo,asOfDate,u.checkedOn));
 const ids=(type:FacilityKind,usageTypes:readonly FacilityUsageType[])=>Object.freeze([...new Set(active.filter(u=>usageTypes.includes(u.usageType)&&getFacilityReference(u.facilityId)?.kind===type).map(u=>u.facilityId))]);
 const academyIds=Object.freeze(ACADEMY_REFERENCES.filter(a=>a.clubId===clubId&&dateIsActive(a.effectiveFrom,a.effectiveTo,asOfDate,a.checkedOn)).map(a=>a.id));
 const stadiumIds=ids('stadium',['home-match']);
 const trainingFacilityIds=Object.freeze([...new Set(active.filter(u=>u.usageType==='training-base').map(u=>u.facilityId))]);
 const medicalFacilityIds=Object.freeze([...new Set(active.filter(u=>u.usageType==='medical-support').map(u=>u.facilityId))]);
 return Object.freeze({clubId,asOfDate,stadiumIds,trainingFacilityIds,academyIds,medicalFacilityIds,evidence:active.length||academyIds.length?'VERIFIED':'UNKNOWN'});
}
export const FACILITY_GUIDELINE_SOURCES=Object.freeze({
 stadiumGuidelines:'https://football-technology.fifa.com/innovation/stadium-guidelines',
 pitchDimensions:'https://publications.fifa.com/fr/football-stadiums-guidelines/technical-guideline/stadium-guidelines/pitch-dimensions-and-surrounding-areas/',
 safetyAndMedical:'https://inside.fifa.com/innovation/stadium-guidelines/technical-guidelines/stadiums-guidelines/safety-and-security',
 trainingSites:'https://inside.fifa.com/innovation/stadium-guidelines/technical-guidelines/training-sites/overview-of-training-sites',
 safeCapacityRegulations:'https://img.fifa.com/image/upload/xycg4m3h1r1zudk7rnkb.pdf',
 academySystem:'https://inside.fifa.com/talent-development/academy-system'
});
export const FIFA_RECOMMENDED_FIELD_OF_PLAY=Object.freeze({lengthM:105,widthM:68,scope:'FIFA recommended field-of-play dimensions; not a measurement for every venue',sourceUrl:FACILITY_GUIDELINE_SOURCES.pitchDimensions});
export const FIFA_TRAINING_SITE_CATEGORIES=Object.freeze(['club-or-academy-permanent-base','national-team-or-development-groups-base','regional-community-or-recreational-centre'] as const);
export const FIFA_SAFE_CAPACITY_COMPONENTS=Object.freeze(['holdingCapacity','entryCapacity','exitCapacity','emergencyEvacuationCapacity'] as const);
export function calculateMaximumSafeCapacity(factors:SafeCapacityFactors):number|null{
 const values=FIFA_SAFE_CAPACITY_COMPONENTS.map(key=>factors[key]);
 for(const value of values)if(value!==null&&(!Number.isSafeInteger(value)||value<0))throw Error('Invalid safe-capacity component');
 if(values.some(value=>value===null))return null;
 return Math.min(...values as number[]);
}
export function validateFacilityRegistry():true{
 const unique=(ids:readonly string[],label:string)=>{if(new Set(ids).size!==ids.length)throw Error('Duplicate '+label+' ID');};
 unique(FACILITY_REFERENCES.map(x=>x.id),'facility');
 unique(FACILITY_PROFILES.map(x=>x.facilityId),'facility profile');
 unique(FACILITY_USAGES.map(x=>x.id),'facility usage');
 unique(ACADEMY_REFERENCES.map(x=>x.id),'academy');
 unique(ACADEMY_FACILITY_LINKS.map(x=>x.id),'academy facility link');
 unique(LEGACY_VENUE_CANDIDATES.map(x=>x.id),'legacy venue candidate');
 for(const f of FACILITY_REFERENCES){
  if(!f.id.trim()||!f.name.trim()||!getTerritory(f.territoryId)||!f.sourceUrl.startsWith('https://')||!f.checkedOn)throw Error('Invalid facility reference: '+f.id);
  if(f.ownerType==='club'&&!f.ownerName)throw Error('Club owner identity requires evidence: '+f.id);
  if(f.ownerType==='association'&&!f.ownerName)throw Error('Association owner identity requires evidence: '+f.id);
 }
 for(const p of FACILITY_PROFILES){
  const f=getFacilityReference(p.facilityId);if(!f)throw Error('Unknown facility profile target: '+p.facilityId);
  const numbers=[p.publishedSpectatorCapacity,p.allSeaterCapacity,p.certifiedSafeCapacity,p.pitchCount,p.pitchLengthM,p.pitchWidthM,p.siteAreaHectares,p.rehabilitationAreaSqM,p.residentialApartments,p.wheelchairSpaces,p.firstAidRoomCount];
  if(numbers.some(v=>v!==null&&(!Number.isFinite(v)||v<0)))throw Error('Invalid facility profile metric: '+p.facilityId);
  if(p.allSeaterCapacity!==null&&p.publishedSpectatorCapacity!==null&&p.allSeaterCapacity>p.publishedSpectatorCapacity)throw Error('All-seater capacity exceeds published total: '+p.facilityId);
  if(p.certifiedSafeCapacity!==null&&p.publishedSpectatorCapacity!==null&&p.certifiedSafeCapacity>p.publishedSpectatorCapacity)throw Error('Certified safe capacity exceeds published total: '+p.facilityId);
  const derived=calculateMaximumSafeCapacity(p.safeCapacityFactors);
  if(derived!==null&&derived!==p.certifiedSafeCapacity)throw Error('Safe-capacity factors mismatch: '+p.facilityId);
  if(!p.sourceUrl.startsWith('https://')||!p.checkedOn)throw Error('Missing facility profile evidence: '+p.facilityId);
 }
 for(const u of FACILITY_USAGES){
  const f=getFacilityReference(u.facilityId);if(!f||!u.id.trim()||!u.sourceUrl.startsWith('https://')||!u.checkedOn)throw Error('Invalid facility usage: '+u.id);
  if(u.userType==='club'&&!getClubReference(u.userId))throw Error('Unknown club facility user: '+u.id);
  if(u.userType==='association'&&!getAssociation(u.userId))throw Error('Unknown association facility user: '+u.id);
  if(u.effectiveFrom&&u.effectiveTo&&u.effectiveTo<u.effectiveFrom)throw Error('Invalid facility usage dates: '+u.id);
  const kind=f.kind;
  if(u.usageType==='home-match'&&kind!=='stadium')throw Error('Home-match use requires a stadium: '+u.id);
  if(['training-base','national-team-training','academy-training'].includes(u.usageType)&&!['training-centre','training-ground','academy-campus','multi-sport-centre'].includes(kind))throw Error('Training use requires a training facility: '+u.id);
  if(u.usageType==='medical-support'&&kind!=='medical-centre'&&kind!=='first-aid-room')throw Error('Medical use requires a medical facility: '+u.id);
 }
 for(const a of ACADEMY_REFERENCES){
  if(!a.id.trim()||!a.name.trim()||!getTerritory(a.territoryId)||!a.sourceUrl.startsWith('https://')||!a.checkedOn)throw Error('Invalid academy: '+a.id);
  if(a.operatorType==='club'&&(a.clubId!==a.operatorId||a.associationId!==null||!getClubReference(a.operatorId)))throw Error('Invalid club academy operator: '+a.id);
  if(a.operatorType==='association'&&(a.associationId!==a.operatorId||a.clubId!==null||!getAssociation(a.operatorId)))throw Error('Invalid association academy operator: '+a.id);
  if(a.initialMaleIntake!==null&&(!Number.isSafeInteger(a.initialMaleIntake)||a.initialMaleIntake<0))throw Error('Invalid academy intake: '+a.id);
  if(a.ageGroups!==null&&new Set(a.ageGroups).size!==a.ageGroups.length)throw Error('Duplicate academy age group: '+a.id);
  if(a.effectiveFrom&&a.effectiveTo&&a.effectiveTo<a.effectiveFrom)throw Error('Invalid academy dates: '+a.id);
 }
 for(const l of ACADEMY_FACILITY_LINKS){
  const academy=getAcademyReference(l.academyId),facility=getFacilityReference(l.facilityId);
  if(!academy||!facility||!l.sourceUrl.startsWith('https://'))throw Error('Invalid academy facility link: '+l.id);
  if(l.role==='training-base'&&!['training-centre','training-ground','academy-campus','multi-sport-centre'].includes(facility.kind))throw Error('Academy training link requires a training facility: '+l.id);
  if(l.role==='medical-support'&&facility.kind!=='medical-centre'&&facility.kind!=='first-aid-room')throw Error('Academy medical link requires a medical facility: '+l.id);
 }
 for(const c of LEGACY_VENUE_CANDIDATES){
  if(!getClubReference(c.clubId)||!c.rawLabel.trim())throw Error('Invalid legacy venue candidate: '+c.id);
  if(c.resolvedFacilityId&&(!getFacilityReference(c.resolvedFacilityId)||c.resolutionQuality!=='VERIFIED'||!c.resolutionSourceUrl?.startsWith('https://')))throw Error('Invalid legacy venue resolution: '+c.id);
  if(!c.resolvedFacilityId&&c.resolutionQuality!=='UNKNOWN')throw Error('Unresolved venue must remain UNKNOWN: '+c.id);
 }
 return true;
}
