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
 readonly addressSourceUrl:string|null;readonly coordinatesSourceUrl:string|null;
 readonly openedOn:string|null;readonly openedYear:number|null;
 readonly ownerType:FacilityOwnerType;readonly ownerName:string|null;
 readonly evidence:DataQuality;readonly sourceUrl:string;readonly checkedOn:string;
 readonly sourceNote:string|null;
}
export interface SafeCapacityFactors {
 readonly holdingCapacity:number|null;readonly entryCapacity:number|null;
 readonly exitCapacity:number|null;readonly emergencyEvacuationCapacity:number|null;
}
export interface PitchSurfaceCounts {readonly naturalGrass:number|null;readonly artificial:number|null;readonly hybrid:number|null;readonly beach:number|null;}
export interface FacilityProfile {
 readonly facilityId:string;
 readonly publishedSpectatorCapacity:number|null;readonly allSeaterCapacity:number|null;
 readonly certifiedSafeCapacity:number|null;readonly safeCapacityFactors:SafeCapacityFactors;
 readonly capacityBasis:string|null;readonly capacityAsOf:string|null;
 readonly pitchCount:number|null;readonly pitchLengthM:number|null;readonly pitchWidthM:number|null;
 readonly pitchSurface:PitchSurface;readonly pitchSurfaceCounts:PitchSurfaceCounts|null;readonly indoorPitchCount:number|null;
 readonly medicalServices:readonly string[]|null;readonly siteAreaHectares:number|null;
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
 {id:'stadium-allianz-arena',name:'Allianz Arena',kind:'stadium',territoryId:BAYER_CLUB.territoryId,locality:'Munich',address:null,latitude:null,longitude:null,addressSourceUrl:null,coordinatesSourceUrl:null,openedOn:null,openedYear:null,ownerType:'unknown',ownerName:null,evidence:'VERIFIED',sourceUrl:ALLIANZ_SOURCE,checkedOn:CHECKED_ON,sourceNote:'FC Bayern official home-venue page; ownership and safety certificate not inferred.'},
 {id:'stadium-spotify-camp-nou',name:'Spotify Camp Nou',kind:'stadium',territoryId:BARCA_CLUB.territoryId,locality:'Barcelona',address:null,latitude:null,longitude:null,addressSourceUrl:null,coordinatesSourceUrl:null,openedOn:null,openedYear:null,ownerType:'unknown',ownerName:null,evidence:'VERIFIED',sourceUrl:BARCA_CAPACITY_SOURCE,checkedOn:CHECKED_ON,sourceNote:'FC Barcelona official occupancy-license statement for Phase 1C; phase-specific capacity is not permanent design capacity.'},
 {id:'training-centre-fc-bayern-campus',name:'FC Bayern Campus',kind:'training-centre',territoryId:BAYER_CLUB.territoryId,locality:'Munich',address:null,latitude:null,longitude:null,addressSourceUrl:null,coordinatesSourceUrl:null,openedOn:'2017-08-01',openedYear:2017,ownerType:'unknown',ownerName:null,evidence:'VERIFIED',sourceUrl:BAYERN_CAMPUS_SOURCE,checkedOn:CHECKED_ON,sourceNote:'Official club page identifies the campus as the home of youth development; ownership is not inferred.'},
 {id:'training-ground-ftf-pirae-artificial-pitch',name:'Tahitian FA artificial pitch (Pirae)',kind:'training-ground',territoryId:TAHITI_TERRITORY.id,locality:'Pirae',address:null,latitude:null,longitude:null,addressSourceUrl:null,coordinatesSourceUrl:null,openedOn:null,openedYear:2023,ownerType:'unknown',ownerName:null,evidence:'VERIFIED',sourceUrl:TAHITI_PITCH_SOURCE,checkedOn:CHECKED_ON,sourceNote:'FIFA reports a new artificial pitch opened in Pirae in 2023 and used by national teams, youth/senior competitions and FIFA Talent Academy training.'},
  {
    "id": "stadium-juba-national",
    "name": "Juba National Stadium",
    "kind": "stadium",
    "territoryId": "territory-SSD",
    "locality": "Juba",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://inside.fifa.com/organisation/president/news/fifa-president-and-president-of-south-sudan-inaugurate-revamped-juba",
    "checkedOn": "2026-12-04",
    "sourceNote": "FIFA reports the renovated venue as a 7,000-capacity stadium in June 2024; exact address, coordinates and current safety certification are not established by the cited source."
  },
  {
    "id": "stadium-lusail",
    "name": "Lusail Stadium",
    "kind": "stadium",
    "territoryId": "territory-QAT",
    "locality": "Lusail City",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.qfa.qa/en/stadium-venue/lusail-stadium",
    "checkedOn": "2026-12-04",
    "sourceNote": "Qatar Football Association venue page reports total seating capacity of 88,966; owner and certified safe capacity are not inferred."
  },
  {
    "id": "stadium-estadio-centenario",
    "name": "Estadio Centenario",
    "kind": "stadium",
    "territoryId": "territory-URU",
    "locality": "Montevideo",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": 1930,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.auf.org.uy/el-nuevo-estadio-centenario-presentado-en-el-bid-book-para-el-2030/",
    "checkedOn": "2026-12-04",
    "sourceNote": "AUF reports current capacity of 60,000 and a renovation proposal targeting 63,000; the proposed future capacity is not recorded as current."
  },
  {
    "id": "stadium-dignity-health-sports-park",
    "name": "Dignity Health Sports Park",
    "kind": "stadium",
    "territoryId": "territory-USA",
    "locality": "Carson, California",
    "address": "18400 Avalon Blvd, Carson, CA 90746, USA",
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": "https://www.dignityhealthsportspark.com/connect/contact-us",
    "coordinatesSourceUrl": null,
    "openedOn": "2003-06-01",
    "openedYear": 2003,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.dignityhealthsportspark.com/about/venues/soccer-stadium",
    "checkedOn": "2026-12-04",
    "sourceNote": "Official venue page reports a 26,000-seat soccer stadium following 2024–25 renovations; older 27,000-seat reports are not used as the current capacity."
  },
  {
    "id": "stadium-eden-park",
    "name": "Eden Park",
    "kind": "stadium",
    "territoryId": "territory-NZL",
    "locality": "Kingsland / Mount Eden, Auckland",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://edenpark.co.nz/wp-content/uploads/2025/06/Eden-Park-Annual-Report-2024.pdf#page=32",
    "checkedOn": "2026-12-04",
    "sourceNote": "Eden Park Trust annual report describes New Zealand's national multipurpose stadium as a 50,000-seat venue; current football-specific configuration is not asserted."
  },
  {
    "id": "training-centre-dhsp-us-soccer",
  "name": "Dignity Health Sports Park — U.S. Soccer Training Headquarters",
  "kind": "multi-sport-centre",
  "territoryId": "territory-USA",
  "locality": "Carson, California",
  "address": "18400 Avalon Blvd, Carson, CA 90746, USA",
  "latitude": null,
  "longitude": null,
  "addressSourceUrl": "https://www.dignityhealthsportspark.com/connect/contact-us",
  "coordinatesSourceUrl": null,
  "openedOn": "2003-06-01",
  "openedYear": 2003,
  "ownerType": "unknown",
  "ownerName": null,
  "evidence": "VERIFIED",
  "sourceUrl": "https://www.dignityhealthsportspark.com/about/about-us",
  "checkedOn": "2026-12-04",
  "sourceNote": "Official venue page identifies the complex as the U.S. Soccer Federation national-team training headquarters; it also lists a 125-acre multi-sport campus and Galaxy Park's five 5v5 pitches. Dedicated national-team pitch inventory is not stated."
  },
  {
    "id": "training-centre-korea-football-park",
    "name": "Korea Football Park",
    "kind": "training-centre",
    "territoryId": "territory-KOR",
    "locality": "Cheonan, South Chungcheong Province",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": 2026,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://inside.fifa.com/associations/news/korea-republic-opens-new-national-training-center-fifa-forward",
    "checkedOn": "2026-12-04",
    "sourceNote": "FIFA reports seven football pitches, two small stadiums, a museum and player accommodation; five pitches are FIFA Forward-supported. The separate adjacent city facility's five pitches are excluded."
  },
  {
    "id": "training-centre-complejo-celeste",
    "name": "Complejo Celeste",
    "kind": "training-centre",
    "territoryId": "territory-URU",
    "locality": "Canelones",
    "address": "Camino el Paso Escobar y Ruta 101, Canelones, Uruguay",
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": "https://www.auf.org.uy/complejo-celeste/",
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": 2000,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.auf.org.uy/complejo-celeste/",
    "checkedOn": "2026-12-04",
    "sourceNote": "AUF describes the site as its property, 10 hectares, with five regulation-size pitches (four natural grass and one synthetic) and facilities for men's and women's national selections; construction began in 2000, not an asserted opening date."
  },
  {
    "id": "training-centre-us-soccer-national-training-centre",
    "name": "Arthur M. Blank U.S. Soccer National Training Center",
    "kind": "training-centre",
    "territoryId": "territory-USA",
    "locality": "Fayetteville, Georgia",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": "2026-05-07",
    "openedYear": 2026,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.ussoccer.com/stories/2026/05/federation/national-training-center-atlanta-fayetteville-georgia-officially-open",
    "checkedOn": "2026-12-04",
    "sourceNote": "U.S. Soccer states the site serves all 27 national teams and has 17 outdoor fields (13 natural grass, two artificial and two beach) plus two indoor playing surfaces; exact street address and coordinates are not supplied in the cited official page."
  },
  {
    "id": "training-centre-apia-park",
    "name": "Apia Park Technical Centre",
    "kind": "training-centre",
    "territoryId": "territory-SAM",
    "locality": "Apia",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://football-technology.fifa.com/en/official-documents/annual-report/2024/around-fifa/fifa-forward",
    "checkedOn": "2026-12-04",
    "sourceNote": "FIFA 2024 annual report records a Football Federation Samoa technical centre and football complex with three football pitches, three futsal courts, four changing rooms and administrative offices."
  },
  {
    "id": "training-centre-san-cristobal",
    "name": "San Cristóbal High Performance Centre",
    "kind": "training-centre",
    "territoryId": "territory-DOM",
    "locality": "San Cristóbal",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://inside.fifa.com/advancing-football/fifa-forward/news/opening-car-dominican-republic-gianni-infantino",
    "checkedOn": "2026-12-04",
    "sourceNote": "FIFA reports the refurbished Dominican Football Association high-performance centre, with drainage, irrigation and renovated main building. A third pitch and mini-stadium are described as future plans and are not counted as existing assets."
  },
  {
    "id": "training-centre-uwi-jff-horace-burrell",
    "name": "UWI-JFF Captain Horace Burrell Centre of Excellence",
    "kind": "training-centre",
    "territoryId": "territory-JAM",
    "locality": "Kingston",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://inside.fifa.com/organisation/news/jamaican-football-investment-michael-ricketts-infantino",
    "checkedOn": "2026-12-04",
    "sourceNote": "FIFA reports the JFF technical centre has an artificial-turf pitch and dormitory, and is used in the Jamaica Talent Development Scheme; exact pitch count beyond the reported installed pitch is not inferred."
  },
  {
    "id": "training-centre-complexe-mohammed-vi",
    "name": "Complexe Mohammed VI de Football",
    "kind": "training-centre",
    "territoryId": "territory-MAR",
    "locality": "Maâmoura, Salé Al Jadida",
    "address": "Complexe Mohammed VI, Route de Meknès – Maâmoura, Salé Al Jadida, Morocco",
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": "https://frmf.ma/fr/contact",
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": 2019,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://portail.anep.ma/fr/node/206",
    "checkedOn": "2026-12-04",
    "sourceNote": "ANEP records a 29.3-hectare national-team complex with four natural-grass pitches, three synthetic pitches, one covered pitch and one hybrid pitch, plus a sports medicine/performance centre. A separate beach-soccer pitch is also reported by FRMF."
  },
  {
    "id": "academy-campus-mohammed-vi",
    "name": "Académie Mohammed VI de Football",
    "kind": "academy-campus",
    "territoryId": "territory-MAR",
    "locality": "Salé",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": 2019,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://grassroots.fifa.com/advancing-football/news/talent-development-scheme-gains-new-ground-in-morocco",
    "checkedOn": "2026-12-04",
    "sourceNote": "FIFA reports the academy opened in 2019 and covers 30 hectares; the pitch count, exact address and coordinates are not stated in this source."
  },
  {
    "id": "training-centre-psg-campus",
    "name": "Paris Saint-Germain Campus",
    "kind": "training-centre",
    "territoryId": "territory-FRA",
    "locality": "Poissy",
    "address": "100 Rue du Grand Paris, 78300 Poissy, France",
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": "https://www.psg.fr/en/the-club/facilities/campus/access-and-facilities",
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.psg.fr/en/the-club/facilities/campus/about",
    "checkedOn": "2026-12-04",
    "sourceNote": "PSG reports 17 football pitches, more than 70 hectares, professional men's and women's teams and academy categories, recovery/treatment areas, a medical centre, school and academy accommodation. More than 70 hectares is not stored as an exact area."
  },
  {
    "id": "training-centre-ciutat-esportiva-joan-gamper",
    "name": "Ciutat Esportiva Joan Gamper",
    "kind": "training-centre",
    "territoryId": "territory-ESP",
    "locality": "Sant Joan Despí",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": "2006-06-01",
    "openedYear": 2006,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.fcbarcelona.com/en/club/facilities/ciutat-esportiva",
    "checkedOn": "2026-12-04",
    "sourceNote": "FC Barcelona reports nine football pitches (five natural grass and four artificial), a 136,839 m² site, first-team/youth-team use, a medical staff office and treatment room."
  },
  {
    "id": "training-centre-dragon-park",
    "name": "Dragon Park — National Football Development Centre",
    "kind": "training-centre",
    "territoryId": "territory-WAL",
    "locality": "Newport, Wales",
    "address": "Dragon Park, National Football Centre, NISV, Newport NP19 4RA, United Kingdom",
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": "https://faw.cymru/cff/contact/",
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://faw.cymru/cff/contact/",
    "checkedOn": "2026-12-04",
    "sourceNote": "FAW/Cymru Football Foundation identifies Dragon Park as the National Football Centre in Newport; FIFA's 2025 report places the girls-only FIFA Talent Academy at this centre."
  },
  {
    "id": "medical-centre-complexe-mohammed-vi",
    "name": "Complexe Mohammed VI Sports Medicine and Performance Centre",
    "kind": "medical-centre",
    "territoryId": "territory-MAR",
    "locality": "Maâmoura, Salé Al Jadida",
    "address": "Complexe Mohammed VI, Route de Meknès – Maâmoura, Salé Al Jadida, Morocco",
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": "https://frmf.ma/fr/contact",
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": 2019,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://portail.anep.ma/fr/node/206",
    "checkedOn": "2026-12-04",
    "sourceNote": "Integrated sports medicine and performance centre within the national football complex; the cited official project source confirms the centre, but not a separately certified hospital identity."
  },
  {
    "id": "medical-centre-psg-campus",
    "name": "Paris Saint-Germain Campus Medical Centre",
    "kind": "medical-centre",
    "territoryId": "territory-FRA",
    "locality": "Poissy",
    "address": "100 Rue du Grand Paris, 78300 Poissy, France",
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": "https://www.psg.fr/en/the-club/facilities/campus/access-and-facilities",
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.psg.fr/en/the-club/facilities/campus/about",
    "checkedOn": "2026-12-04",
    "sourceNote": "PSG identifies a state-of-the-art medical centre and recovery/treatment areas within the Campus; it is an on-site facility, not asserted to be an independent hospital."
  },
  {
    "id": "medical-centre-ciutat-esportiva-unit",
    "name": "Ciutat Esportiva Medical Support Unit",
    "kind": "medical-centre",
    "territoryId": "territory-ESP",
    "locality": "Sant Joan Despí",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.fcbarcelona.com/en/club/facilities/ciutat-esportiva",
    "checkedOn": "2026-12-04",
    "sourceNote": "FC Barcelona lists an office for doctors and medical staff plus a treatment room inside Ciutat Esportiva; this is an on-site medical support unit, not a standalone hospital."
  },
  {
    "id": "medical-centre-fifa-algiers",
    "name": "FIFA Medical Centre of Excellence, Algiers",
    "kind": "medical-centre",
    "territoryId": "territory-ALG",
    "locality": "Algiers",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "sourceNote": "Listed in FIFA's Medical Centre of Excellence directory; the page references a 2017 reaccreditation round. Current accreditation and operational status are not confirmed."
  },
  {
    "id": "medical-centre-olympic-park-melbourne",
    "name": "Olympic Park Sports Medicine Centre",
    "kind": "medical-centre",
    "territoryId": "territory-AUS",
    "locality": "Melbourne",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "sourceNote": "Listed in FIFA's Medical Centre of Excellence directory; the page references a 2017 reaccreditation round. Current accreditation and operational status are not confirmed."
  },
  {
    "id": "medical-centre-aspetar-doha",
    "name": "Aspetar Orthopaedic and Sports Medicine Hospital",
    "kind": "medical-centre",
    "territoryId": "territory-QAT",
    "locality": "Doha",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "sourceNote": "Listed in FIFA's Medical Centre of Excellence directory; the page references a 2017 reaccreditation round. Current accreditation and operational status are not confirmed."
  },
  {
    "id": "medical-centre-centre-orthopedique-santy",
    "name": "Centre Orthopédique Santy",
    "kind": "medical-centre",
    "territoryId": "territory-FRA",
    "locality": "Lyon",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "sourceNote": "Listed in FIFA's Medical Centre of Excellence directory; the page references a 2017 reaccreditation round. Current accreditation and operational status are not confirmed."
  },
  {
    "id": "medical-centre-hss-new-york",
    "name": "Hospital for Special Surgery",
    "kind": "medical-centre",
    "territoryId": "territory-USA",
    "locality": "New York",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "sourceNote": "Listed in FIFA's Medical Centre of Excellence directory; the page references a 2017 reaccreditation round. Current accreditation and operational status are not confirmed."
  },
  {
    "id": "medical-centre-home-hospital-brasilia",
    "name": "HOME Hospital",
    "kind": "medical-centre",
    "territoryId": "territory-BRA",
    "locality": "Brasília",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "sourceNote": "Listed in FIFA's Medical Centre of Excellence directory; the page references a 2017 reaccreditation round. Current accreditation and operational status are not confirmed."
  },
  {
    "id": "medical-centre-isem-stellenbosch",
    "name": "Institute of Sport and Exercise Medicine, Stellenbosch University",
    "kind": "medical-centre",
    "territoryId": "territory-RSA",
    "locality": "Stellenbosch",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "sourceNote": "Listed in FIFA's Medical Centre of Excellence directory; the page references a 2017 reaccreditation round. Current accreditation and operational status are not confirmed."
  },
  {
    "id": "medical-centre-kobe-university-hospital",
    "name": "Kobe University Hospital",
    "kind": "medical-centre",
    "territoryId": "territory-JPN",
    "locality": "Kobe",
    "address": null,
    "latitude": null,
    "longitude": null,
    "addressSourceUrl": null,
    "coordinatesSourceUrl": null,
    "openedOn": null,
    "openedYear": null,
    "ownerType": "unknown",
    "ownerName": null,
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "sourceNote": "Listed in FIFA's Medical Centre of Excellence directory; the page references a 2017 reaccreditation round. Current accreditation and operational status are not confirmed."
  }
];
export const FACILITY_REFERENCES:readonly FacilityReference[]=Object.freeze(facilities.map(x=>Object.freeze(x)));
const facilityById=new Map(FACILITY_REFERENCES.map(x=>[x.id,x]));
export const getFacilityReference=(id:string)=>facilityById.get(id);
export const facilitiesForTerritory=(territoryId:string):readonly FacilityReference[]=>Object.freeze(FACILITY_REFERENCES.filter(x=>x.territoryId===territoryId));

const emptyFactors=():SafeCapacityFactors=>Object.freeze({holdingCapacity:null,entryCapacity:null,exitCapacity:null,emergencyEvacuationCapacity:null});
const profiles:FacilityProfile[]=[
 {facilityId:'stadium-allianz-arena',publishedSpectatorCapacity:75000,allSeaterCapacity:70000,certifiedSafeCapacity:null,safeCapacityFactors:emptyFactors(),capacityBasis:'Official FC Bayern facts page: 75,000 covered places; 70,000 all-seater configuration. Not a certified safe-capacity figure.',capacityAsOf:CHECKED_ON,pitchCount:1,pitchLengthM:105,pitchWidthM:68,pitchSurface:null,pitchSurfaceCounts:null,indoorPitchCount:null,medicalServices:null,siteAreaHectares:null,rehabilitationAreaSqM:null,residentialApartments:null,wheelchairSpaces:null,firstAidRoomCount:null,venueOperationsCentre:null,emergencyVehicleAccess:null,safetyCertificateStatus:'unknown',evidence:'VERIFIED',sourceUrl:ALLIANZ_FACTS_SOURCE,checkedOn:CHECKED_ON,pitchSourceUrl:ALLIANZ_SOURCE,infrastructureSourceUrl:null},
 {facilityId:'stadium-spotify-camp-nou',publishedSpectatorCapacity:62652,allSeaterCapacity:null,certifiedSafeCapacity:null,safeCapacityFactors:emptyFactors(),capacityBasis:'FC Barcelona Phase 1C occupancy-license capacity announced 10 March 2026; this is a phase-specific operational figure, not the final design capacity.',capacityAsOf:'2026-03-10',pitchCount:null,pitchLengthM:null,pitchWidthM:null,pitchSurface:null,pitchSurfaceCounts:null,indoorPitchCount:null,medicalServices:null,siteAreaHectares:null,rehabilitationAreaSqM:null,residentialApartments:null,wheelchairSpaces:null,firstAidRoomCount:null,venueOperationsCentre:null,emergencyVehicleAccess:null,safetyCertificateStatus:'unknown',evidence:'VERIFIED',sourceUrl:BARCA_CAPACITY_SOURCE,checkedOn:CHECKED_ON,pitchSourceUrl:null,infrastructureSourceUrl:BARCA_HOME_SOURCE},
 {facilityId:'training-centre-fc-bayern-campus',publishedSpectatorCapacity:2500,allSeaterCapacity:null,certifiedSafeCapacity:null,safeCapacityFactors:emptyFactors(),capacityBasis:'Official FC Bayern page reports seating for 2,500 spectators at youth fixtures.',capacityAsOf:CHECKED_ON,pitchCount:8,pitchLengthM:null,pitchWidthM:null,pitchSurface:null,pitchSurfaceCounts:null,indoorPitchCount:null,medicalServices:null,siteAreaHectares:30,rehabilitationAreaSqM:1000,residentialApartments:35,wheelchairSpaces:null,firstAidRoomCount:null,venueOperationsCentre:null,emergencyVehicleAccess:null,safetyCertificateStatus:'unknown',evidence:'VERIFIED',sourceUrl:BAYERN_CAMPUS_SOURCE,checkedOn:CHECKED_ON,pitchSourceUrl:null,infrastructureSourceUrl:BAYERN_CAMPUS_SOURCE},
 {facilityId:'training-ground-ftf-pirae-artificial-pitch',publishedSpectatorCapacity:null,allSeaterCapacity:null,certifiedSafeCapacity:null,safeCapacityFactors:emptyFactors(),capacityBasis:null,capacityAsOf:null,pitchCount:1,pitchLengthM:null,pitchWidthM:null,pitchSurface:'artificial',pitchSurfaceCounts:{naturalGrass:0,artificial:1,hybrid:0,beach:0},indoorPitchCount:null,medicalServices:null,siteAreaHectares:null,rehabilitationAreaSqM:null,residentialApartments:null,wheelchairSpaces:null,firstAidRoomCount:null,venueOperationsCentre:null,emergencyVehicleAccess:null,safetyCertificateStatus:'unknown',evidence:'VERIFIED',sourceUrl:TAHITI_PITCH_SOURCE,checkedOn:CHECKED_ON,pitchSourceUrl:TAHITI_PITCH_SOURCE,infrastructureSourceUrl:null},
  {
    "facilityId": "stadium-juba-national",
    "publishedSpectatorCapacity": 7000,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": "FIFA reports 7,000 capacity following the 2024 renovation; this is published venue capacity, not certified safe capacity.",
    "capacityAsOf": "2024-06-11",
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://inside.fifa.com/organisation/president/news/fifa-president-and-president-of-south-sudan-inaugurate-revamped-juba",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": "https://inside.fifa.com/organisation/president/news/fifa-president-and-president-of-south-sudan-inaugurate-revamped-juba"
  },
  {
    "facilityId": "stadium-lusail",
    "publishedSpectatorCapacity": 88966,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": "Qatar Football Association official venue page: total seating capacity 88,966; not a certified safe-capacity figure.",
    "capacityAsOf": "2026-12-04",
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.qfa.qa/en/stadium-venue/lusail-stadium",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": "https://www.qfa.qa/en/stadium-venue/lusail-stadium"
  },
  {
    "facilityId": "stadium-estadio-centenario",
    "publishedSpectatorCapacity": 60000,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": "AUF reports current capacity of 60,000; a 63,000 capacity is a proposed future renovation target and is not recorded as current.",
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.auf.org.uy/el-nuevo-estadio-centenario-presentado-en-el-bid-book-para-el-2030/",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": "https://www.auf.org.uy/el-nuevo-estadio-centenario-presentado-en-el-bid-book-para-el-2030/"
  },
  {
    "facilityId": "stadium-dignity-health-sports-park",
    "publishedSpectatorCapacity": 26000,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": "Official venue page reports a 26,000-seat soccer stadium following 2024–25 renovations; not a certified safe-capacity figure.",
    "capacityAsOf": "2026-12-04",
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.dignityhealthsportspark.com/about/venues/soccer-stadium",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": "https://qa-backoffice.concacaf.com/en/w-gold-cup/tickets/dignity-health-sports-park/"
  },
  {
    "facilityId": "stadium-eden-park",
    "publishedSpectatorCapacity": 50000,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": "Eden Park Trust annual report describes a 50,000-seat multipurpose national stadium; not a football-only or certified safe-capacity figure.",
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://edenpark.co.nz/wp-content/uploads/2025/06/Eden-Park-Annual-Report-2024.pdf#page=32",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": "https://edenpark.co.nz/wp-content/uploads/2025/06/Eden-Park-Annual-Report-2024.pdf#page=32"
  },
  {
    "facilityId": "training-centre-dhsp-us-soccer",
  "publishedSpectatorCapacity": null,
  "allSeaterCapacity": null,
  "certifiedSafeCapacity": null,
  "safeCapacityFactors": {
    "holdingCapacity": null,
    "entryCapacity": null,
    "exitCapacity": null,
    "emergencyEvacuationCapacity": null
  },
  "capacityBasis": null,
  "capacityAsOf": null,
  "pitchCount": null,
  "pitchLengthM": null,
  "pitchWidthM": null,
  "pitchSurface": null,
  "pitchSurfaceCounts": null,
  "indoorPitchCount": null,
  "medicalServices": null,
  "siteAreaHectares": null,
  "rehabilitationAreaSqM": null,
  "residentialApartments": null,
  "wheelchairSpaces": null,
  "firstAidRoomCount": null,
  "venueOperationsCentre": null,
  "emergencyVehicleAccess": null,
  "safetyCertificateStatus": "unknown",
  "evidence": "VERIFIED",
  "sourceUrl": "https://www.dignityhealthsportspark.com/about/about-us",
  "checkedOn": "2026-12-04",
  "pitchSourceUrl": null,
  "infrastructureSourceUrl": "https://www.dignityhealthsportspark.com/about/about-us"
  },
  {
    "facilityId": "training-centre-korea-football-park",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": 7,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://inside.fifa.com/associations/news/korea-republic-opens-new-national-training-center-fifa-forward",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": "https://inside.fifa.com/associations/news/korea-republic-opens-new-national-training-center-fifa-forward",
    "infrastructureSourceUrl": "https://inside.fifa.com/associations/news/korea-republic-opens-new-national-training-center-fifa-forward"
  },
  {
    "facilityId": "training-centre-complejo-celeste",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": 5,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": {
      "naturalGrass": 4,
      "artificial": 1,
      "hybrid": 0,
      "beach": 0
    },
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": 10,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.auf.org.uy/complejo-celeste/",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": "https://www.auf.org.uy/complejo-celeste/",
    "infrastructureSourceUrl": "https://www.auf.org.uy/complejo-celeste/"
  },
  {
    "facilityId": "training-centre-us-soccer-national-training-centre",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": 17,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": {
      "naturalGrass": 13,
      "artificial": 2,
      "hybrid": 0,
      "beach": 2
    },
    "indoorPitchCount": 2,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.ussoccer.com/stories/2026/05/federation/national-training-center-atlanta-fayetteville-georgia-officially-open",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": "https://www.ussoccer.com/stories/2026/05/federation/national-training-center-atlanta-fayetteville-georgia-officially-open",
    "infrastructureSourceUrl": "https://www.ussoccer.com/ntchq"
  },
  {
    "facilityId": "training-centre-apia-park",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": 3,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://football-technology.fifa.com/en/official-documents/annual-report/2024/around-fifa/fifa-forward",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": "https://football-technology.fifa.com/en/official-documents/annual-report/2024/around-fifa/fifa-forward",
    "infrastructureSourceUrl": "https://football-technology.fifa.com/en/official-documents/annual-report/2024/around-fifa/fifa-forward"
  },
  {
    "facilityId": "training-centre-san-cristobal",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://inside.fifa.com/advancing-football/fifa-forward/news/opening-car-dominican-republic-gianni-infantino",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": "https://inside.fifa.com/advancing-football/fifa-forward/news/opening-car-dominican-republic-gianni-infantino",
    "infrastructureSourceUrl": "https://inside.fifa.com/advancing-football/fifa-forward/news/opening-car-dominican-republic-gianni-infantino"
  },
  {
    "facilityId": "training-centre-uwi-jff-horace-burrell",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": 1,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": "artificial",
    "pitchSurfaceCounts": {
      "naturalGrass": 0,
      "artificial": 1,
      "hybrid": 0,
      "beach": 0
    },
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://inside.fifa.com/organisation/news/jamaican-football-investment-michael-ricketts-infantino",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": "https://inside.fifa.com/organisation/news/jamaican-football-investment-michael-ricketts-infantino",
    "infrastructureSourceUrl": "https://inside.fifa.com/organisation/news/jamaican-football-investment-michael-ricketts-infantino"
  },
  {
    "facilityId": "training-centre-complexe-mohammed-vi",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": 9,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": {
      "naturalGrass": 4,
      "artificial": 3,
      "hybrid": 1,
      "beach": 0
    },
    "indoorPitchCount": 1,
    "medicalServices": null,
    "siteAreaHectares": 29.3,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://portail.anep.ma/fr/node/206",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": "https://portail.anep.ma/fr/node/206",
    "infrastructureSourceUrl": "https://portail.anep.ma/fr/node/206"
  },
  {
    "facilityId": "academy-campus-mohammed-vi",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": 30,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://grassroots.fifa.com/advancing-football/news/talent-development-scheme-gains-new-ground-in-morocco",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": "https://grassroots.fifa.com/advancing-football/news/talent-development-scheme-gains-new-ground-in-morocco"
  },
  {
    "facilityId": "training-centre-psg-campus",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": 17,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.psg.fr/en/the-club/facilities/campus/about",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": "https://www.psg.fr/en/the-club/facilities/campus/about",
    "infrastructureSourceUrl": "https://www.psg.fr/en/the-club/facilities/campus/about"
  },
  {
    "facilityId": "training-centre-ciutat-esportiva-joan-gamper",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": 9,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": {
      "naturalGrass": 5,
      "artificial": 4,
      "hybrid": 0,
      "beach": 0
    },
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": 13.6839,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.fcbarcelona.com/en/club/facilities/ciutat-esportiva",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": "https://www.fcbarcelona.com/en/club/facilities/ciutat-esportiva",
    "infrastructureSourceUrl": "https://www.fcbarcelona.com/en/club/facilities/ciutat-esportiva"
  },
  {
    "facilityId": "training-centre-dragon-park",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://faw.cymru/cff/contact/",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": "https://faw.cymru/cff/contact/",
    "infrastructureSourceUrl": "https://faw.cymru/cff/contact/"
  },
  {
    "facilityId": "medical-centre-complexe-mohammed-vi",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": [
      "sports medicine",
      "physiotherapy",
      "exercise testing",
      "dental medicine",
      "ophthalmology",
      "traumatology",
      "psychology",
      "podiatry",
      "nutrition medicine",
      "radiology",
      "ultrasound",
      "electrotherapy",
      "osteodensitometry",
      "cryotherapy",
      "mobile emergency medical unit"
    ],
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://portail.anep.ma/fr/node/206",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": "https://portail.anep.ma/fr/node/206"
  },
  {
    "facilityId": "medical-centre-psg-campus",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": [
      "medical centre",
      "recovery areas",
      "treatment areas"
    ],
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.psg.fr/en/the-club/facilities/campus/about",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": "https://www.psg.fr/en/the-club/facilities/campus/about"
  },
  {
    "facilityId": "medical-centre-ciutat-esportiva-unit",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": [
      "medical staff office",
      "treatment room"
    ],
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.fcbarcelona.com/en/club/facilities/ciutat-esportiva",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": "https://www.fcbarcelona.com/en/club/facilities/ciutat-esportiva"
  },
  {
    "facilityId": "medical-centre-fifa-algiers",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": null
  },
  {
    "facilityId": "medical-centre-olympic-park-melbourne",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": null
  },
  {
    "facilityId": "medical-centre-aspetar-doha",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": null
  },
  {
    "facilityId": "medical-centre-centre-orthopedique-santy",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": null
  },
  {
    "facilityId": "medical-centre-hss-new-york",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": null
  },
  {
    "facilityId": "medical-centre-home-hospital-brasilia",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": null
  },
  {
    "facilityId": "medical-centre-isem-stellenbosch",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": null
  },
  {
    "facilityId": "medical-centre-kobe-university-hospital",
    "publishedSpectatorCapacity": null,
    "allSeaterCapacity": null,
    "certifiedSafeCapacity": null,
    "safeCapacityFactors": {
      "holdingCapacity": null,
      "entryCapacity": null,
      "exitCapacity": null,
      "emergencyEvacuationCapacity": null
    },
    "capacityBasis": null,
    "capacityAsOf": null,
    "pitchCount": null,
    "pitchLengthM": null,
    "pitchWidthM": null,
    "pitchSurface": null,
    "pitchSurfaceCounts": null,
    "indoorPitchCount": null,
    "medicalServices": null,
    "siteAreaHectares": null,
    "rehabilitationAreaSqM": null,
    "residentialApartments": null,
    "wheelchairSpaces": null,
    "firstAidRoomCount": null,
    "venueOperationsCentre": null,
    "emergencyVehicleAccess": null,
    "safetyCertificateStatus": "unknown",
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/health-and-medical/centers-of-excellence",
    "checkedOn": "2026-12-04",
    "pitchSourceUrl": null,
    "infrastructureSourceUrl": null
  }
];
export const FACILITY_PROFILES:readonly FacilityProfile[]=Object.freeze(profiles.map(x=>Object.freeze({...x,safeCapacityFactors:Object.freeze({...x.safeCapacityFactors}),pitchSurfaceCounts:x.pitchSurfaceCounts?Object.freeze({...x.pitchSurfaceCounts}):null,medicalServices:x.medicalServices?Object.freeze([...x.medicalServices]):null})));
const profileByFacility=new Map(FACILITY_PROFILES.map(x=>[x.facilityId,x]));
export const getFacilityProfile=(facilityId:string)=>profileByFacility.get(facilityId);

export const FACILITY_USAGES:readonly FacilityUsage[]=Object.freeze([
 Object.freeze({id:'usage-allianz-arena-bayern-home',facilityId:'stadium-allianz-arena',userType:'club' as const,userId:'de-bayern',usageType:'home-match' as const,effectiveFrom:null,effectiveTo:null,evidence:'VERIFIED' as const,sourceUrl:ALLIANZ_SOURCE,checkedOn:CHECKED_ON}),
 Object.freeze({id:'usage-camp-nou-barcelona-home',facilityId:'stadium-spotify-camp-nou',userType:'club' as const,userId:'es-barcelona',usageType:'home-match' as const,effectiveFrom:'2025-11-22',effectiveTo:null,evidence:'VERIFIED' as const,sourceUrl:BARCA_HOME_SOURCE,checkedOn:CHECKED_ON}),
 Object.freeze({id:'usage-bayern-campus-training',facilityId:'training-centre-fc-bayern-campus',userType:'club' as const,userId:'de-bayern',usageType:'training-base' as const,effectiveFrom:'2017-08-01',effectiveTo:null,evidence:'VERIFIED' as const,sourceUrl:BAYERN_CAMPUS_SOURCE,checkedOn:CHECKED_ON}),
 Object.freeze({id:'usage-ftf-pirae-national-teams',facilityId:'training-ground-ftf-pirae-artificial-pitch',userType:'association' as const,userId:'fa-tah',usageType:'national-team-training' as const,effectiveFrom:null,effectiveTo:null,evidence:'VERIFIED' as const,sourceUrl:TAHITI_PITCH_SOURCE,checkedOn:CHECKED_ON}),
 Object.freeze({id:'usage-ftf-pirae-competitions',facilityId:'training-ground-ftf-pirae-artificial-pitch',userType:'association' as const,userId:'fa-tah',usageType:'competition-use' as const,effectiveFrom:null,effectiveTo:null,evidence:'VERIFIED' as const,sourceUrl:TAHITI_PITCH_SOURCE,checkedOn:CHECKED_ON}),

  {
    "id": "usage-juba-national-stadium-ssd",
    "facilityId": "stadium-juba-national",
    "userType": "association",
    "userId": "fa-ssd",
    "usageType": "competition-use",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://inside.fifa.com/organisation/president/news/fifa-president-and-president-of-south-sudan-inaugurate-revamped-juba",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-lusail-qfa-events",
    "facilityId": "stadium-lusail",
    "userType": "association",
    "userId": "fa-qat",
    "usageType": "competition-use",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.qfa.qa/en/stadium-venue/lusail-stadium",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-centenario-auf-events",
    "facilityId": "stadium-estadio-centenario",
    "userType": "association",
    "userId": "fa-uru",
    "usageType": "competition-use",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.auf.org.uy/el-nuevo-estadio-centenario-presentado-en-el-bid-book-para-el-2030/",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-eden-park-nz-football-events",
    "facilityId": "stadium-eden-park",
    "userType": "association",
    "userId": "fa-nzl",
    "usageType": "competition-use",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://edenpark.co.nz/wp-content/uploads/2025/06/Eden-Park-Annual-Report-2024.pdf#page=32",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-korea-football-park-kfa",
    "facilityId": "training-centre-korea-football-park",
    "userType": "association",
    "userId": "fa-kor",
    "usageType": "national-team-training",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://inside.fifa.com/associations/news/korea-republic-opens-new-national-training-center-fifa-forward",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-complejo-celeste-auf",
    "facilityId": "training-centre-complejo-celeste",
    "userType": "association",
    "userId": "fa-uru",
    "usageType": "national-team-training",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.auf.org.uy/complejo-celeste/",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-us-soccer-ntc-national-teams",
    "facilityId": "training-centre-us-soccer-national-training-centre",
    "userType": "association",
    "userId": "fa-usa",
    "usageType": "national-team-training",
    "effectiveFrom": "2026-05-07",
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.ussoccer.com/stories/2026/05/federation/national-training-center-atlanta-fayetteville-georgia-officially-open",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-apia-park-football-development",
    "facilityId": "training-centre-apia-park",
    "userType": "association",
    "userId": "fa-sam",
    "usageType": "other",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://football-technology.fifa.com/en/official-documents/annual-report/2024/around-fifa/fifa-forward",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-san-cristobal-dom-national-teams",
    "facilityId": "training-centre-san-cristobal",
    "userType": "association",
    "userId": "fa-dom",
    "usageType": "national-team-training",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://inside.fifa.com/advancing-football/fifa-forward/news/opening-car-dominican-republic-gianni-infantino",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-jff-horace-burrell-tds",
    "facilityId": "training-centre-uwi-jff-horace-burrell",
    "userType": "association",
    "userId": "fa-jam",
    "usageType": "other",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://inside.fifa.com/organisation/news/jamaican-football-investment-michael-ricketts-infantino",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-mohammed-vi-morocco-national-teams",
    "facilityId": "training-centre-complexe-mohammed-vi",
    "userType": "association",
    "userId": "fa-mar",
    "usageType": "national-team-training",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://portail.anep.ma/fr/node/206",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-mohammed-vi-academy-training",
    "facilityId": "academy-campus-mohammed-vi",
    "userType": "association",
    "userId": "fa-mar",
    "usageType": "academy-training",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://grassroots.fifa.com/advancing-football/news/talent-development-scheme-gains-new-ground-in-morocco",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-psg-campus-club-training",
    "facilityId": "training-centre-psg-campus",
    "userType": "club",
    "userId": "fr-psg",
    "usageType": "training-base",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.psg.fr/en/the-club/facilities/campus/about",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-barcelona-ciutat-training",
    "facilityId": "training-centre-ciutat-esportiva-joan-gamper",
    "userType": "club",
    "userId": "es-barcelona",
    "usageType": "training-base",
    "effectiveFrom": "2006-06-01",
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.fcbarcelona.com/en/club/facilities/ciutat-esportiva",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-dragon-park-faw-development",
    "facilityId": "training-centre-dragon-park",
    "userType": "association",
    "userId": "fa-wal",
    "usageType": "training-base",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://faw.cymru/cff/contact/",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-mohammed-vi-medical-support",
    "facilityId": "medical-centre-complexe-mohammed-vi",
    "userType": "association",
    "userId": "fa-mar",
    "usageType": "medical-support",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://portail.anep.ma/fr/node/206",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-psg-campus-medical-support",
    "facilityId": "medical-centre-psg-campus",
    "userType": "club",
    "userId": "fr-psg",
    "usageType": "medical-support",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.psg.fr/en/the-club/facilities/campus/about",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "usage-barcelona-medical-support",
    "facilityId": "medical-centre-ciutat-esportiva-unit",
    "userType": "club",
    "userId": "es-barcelona",
    "usageType": "medical-support",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.fcbarcelona.com/en/club/facilities/ciutat-esportiva",
    "checkedOn": "2026-12-04"
  }
,
{
  "id": "usage-dhsp-us-soccer-national-team-base",
  "facilityId": "training-centre-dhsp-us-soccer",
  "userType": "association",
  "userId": "fa-usa",
  "usageType": "national-team-training",
  "effectiveFrom": null,
  "effectiveTo": null,
  "evidence": "VERIFIED",
  "sourceUrl": "https://www.dignityhealthsportspark.com/about/about-us",
  "checkedOn": "2026-12-04"
}
]);

export const ACADEMY_REFERENCES:readonly AcademyReference[]=Object.freeze([
 Object.freeze({id:'academy-fc-bayern',name:'Allianz FC Bayern Academy',programme:'club-youth',operatorType:'club',operatorId:'de-bayern',clubId:'de-bayern',associationId:null,territoryId:BAYER_CLUB.territoryId,sexScope:'mixed',ageGroups:Object.freeze(['U9','U10','U11','U12','U13','U14','U15','U16','U17','U18','U19']),initialMaleIntake:null,recognition:null,effectiveFrom:'2017-08-01',effectiveTo:null,evidence:'VERIFIED',sourceUrl:BAYERN_CAMPUS_SOURCE,checkedOn:CHECKED_ON,sourceNote:"Official club source reports youth teams from U9 to U19 and women/girls teams using the campus; the age-group list is the men's/youth pathway scope used here."}),
 Object.freeze({id:'academy-fifa-tahiti',name:'FIFA Talent Academy Tahiti',programme:'fifa-talent-development-scheme',operatorType:'association',operatorId:'fa-tah',clubId:null,associationId:'fa-tah',territoryId:TAHITI_TERRITORY.id,sexScope:'unknown',ageGroups:null,initialMaleIntake:20,recognition:'FIFA Talent Academy',effectiveFrom:'2025-11-27',effectiveTo:null,evidence:'VERIFIED',sourceUrl:TAHITI_ACADEMY_SOURCE,checkedOn:CHECKED_ON,sourceNote:'FIFA reported an initial intake of 20 boys; a girls section was announced as forthcoming in the September 2026 source, but its current intake is not verified.'}),

  {
    "id": "academy-mohammed-vi-football",
    "name": "Académie Mohammed VI de Football",
    "programme": "national-association",
    "operatorType": "association",
    "operatorId": "fa-mar",
    "clubId": null,
    "associationId": "fa-mar",
    "territoryId": "territory-MAR",
    "sexScope": "unknown",
    "ageGroups": null,
    "initialMaleIntake": null,
    "recognition": "National football academy",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://grassroots.fifa.com/advancing-football/news/talent-development-scheme-gains-new-ground-in-morocco",
    "checkedOn": "2026-12-04",
    "sourceNote": "FIFA reports the academy opened in 2019 and covers 30 hectares; age groups and current sex scope are not established by this source."
  },
  {
    "id": "academy-psg-campus",
    "name": "Paris Saint-Germain Academy pathway",
    "programme": "club-youth",
    "operatorType": "club",
    "operatorId": "fr-psg",
    "clubId": "fr-psg",
    "associationId": null,
    "territoryId": "territory-FRA",
    "sexScope": "unknown",
    "ageGroups": null,
    "initialMaleIntake": null,
    "recognition": null,
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.psg.fr/en/the-club/facilities/campus/about",
    "checkedOn": "2026-12-04",
    "sourceNote": "PSG confirms that all academy categories use the Poissy Campus; the source does not publish an age-group roster or sex-scope breakdown."
  },
  {
    "id": "academy-fifa-talent-wales",
    "name": "FIFA Talent Academy Wales",
    "programme": "fifa-talent-development-scheme",
    "operatorType": "association",
    "operatorId": "fa-wal",
    "clubId": null,
    "associationId": "fa-wal",
    "territoryId": "territory-WAL",
    "sexScope": "girls",
    "ageGroups": null,
    "initialMaleIntake": null,
    "recognition": "FIFA Talent Academy",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/official-documents/annual-report/2025/around-fifa/global-football-development",
    "checkedOn": "2026-12-04",
    "sourceNote": "FIFA's 2025 annual report describes a girls-only academy at the Welsh National Football Development Centre (Dragon Park), Newport; exact age groups and present intake are not published."
  },
  {
    "id": "academy-jff-talent-development-jamaica",
    "name": "JFF Talent Development Scheme Jamaica",
    "programme": "fifa-talent-development-scheme",
    "operatorType": "association",
    "operatorId": "fa-jam",
    "clubId": null,
    "associationId": "fa-jam",
    "territoryId": "territory-JAM",
    "sexScope": "mixed",
    "ageGroups": null,
    "initialMaleIntake": null,
    "recognition": "FIFA Talent Development Scheme",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "VERIFIED",
    "sourceUrl": "https://inside.fifa.com/organisation/news/jamaican-football-investment-michael-ricketts-infantino",
    "checkedOn": "2026-12-04",
    "sourceNote": "FIFA reports the Jamaica TDS launched in 2024 and includes boys and girls pathway cohorts; the source does not provide a complete age-group roster."
  },
  {
    "id": "academy-fifa-talent-bahrain",
    "name": "FIFA Talent Academy Bahrain",
    "programme": "fifa-talent-development-scheme",
    "operatorType": "association",
    "operatorId": "fa-bhr",
    "clubId": null,
    "associationId": "fa-bhr",
    "territoryId": "territory-BHR",
    "sexScope": "unknown",
    "ageGroups": null,
    "initialMaleIntake": null,
    "recognition": "FIFA Talent Academy milestone",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/official-documents/annual-report/2025/around-fifa/global-football-development",
    "checkedOn": "2026-12-04",
    "sourceNote": "FIFA's 2025 annual report records a Talent Academy milestone event in Bahrain; exact facility, current operating status, sex scope and age groups are not confirmed."
  },
  {
    "id": "academy-fifa-talent-guatemala",
    "name": "FIFA Talent Academy Guatemala",
    "programme": "fifa-talent-development-scheme",
    "operatorType": "association",
    "operatorId": "fa-gua",
    "clubId": null,
    "associationId": "fa-gua",
    "territoryId": "territory-GUA",
    "sexScope": "unknown",
    "ageGroups": null,
    "initialMaleIntake": null,
    "recognition": "FIFA Talent Academy milestone",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/official-documents/annual-report/2025/around-fifa/global-football-development",
    "checkedOn": "2026-12-04",
    "sourceNote": "FIFA's 2025 annual report records a Talent Academy milestone event in Guatemala; exact facility, current operating status, sex scope and age groups are not confirmed."
  },
  {
    "id": "academy-fifa-talent-paraguay",
    "name": "FIFA Talent Academy Paraguay",
    "programme": "fifa-talent-development-scheme",
    "operatorType": "association",
    "operatorId": "fa-par",
    "clubId": null,
    "associationId": "fa-par",
    "territoryId": "territory-PAR",
    "sexScope": "unknown",
    "ageGroups": null,
    "initialMaleIntake": null,
    "recognition": "FIFA Talent Academy milestone",
    "effectiveFrom": null,
    "effectiveTo": null,
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/official-documents/annual-report/2025/around-fifa/global-football-development",
    "checkedOn": "2026-12-04",
    "sourceNote": "FIFA's 2025 annual report records a Talent Academy milestone event in Paraguay; exact facility, current operating status, sex scope and age groups are not confirmed."
  }

]);
const academyById=new Map(ACADEMY_REFERENCES.map(x=>[x.id,x]));
export const getAcademyReference=(id:string)=>academyById.get(id);
export const academiesForClub=(clubId:string):readonly AcademyReference[]=>Object.freeze(ACADEMY_REFERENCES.filter(x=>x.clubId===clubId));
export const ACADEMY_FACILITY_LINKS:readonly AcademyFacilityLink[]=Object.freeze([
 Object.freeze({id:'academy-link-bayern-campus',academyId:'academy-fc-bayern',facilityId:'training-centre-fc-bayern-campus',role:'training-base',evidence:'VERIFIED',sourceUrl:BAYERN_CAMPUS_SOURCE,checkedOn:CHECKED_ON}),
 Object.freeze({id:'academy-link-tahiti-pirae-pitch',academyId:'academy-fifa-tahiti',facilityId:'training-ground-ftf-pirae-artificial-pitch',role:'training-base',evidence:'VERIFIED',sourceUrl:TAHITI_PITCH_SOURCE,checkedOn:CHECKED_ON}),

  {
    "id": "academy-link-mohammed-vi-campus",
    "academyId": "academy-mohammed-vi-football",
    "facilityId": "academy-campus-mohammed-vi",
    "role": "training-base",
    "evidence": "VERIFIED",
    "sourceUrl": "https://grassroots.fifa.com/advancing-football/news/talent-development-scheme-gains-new-ground-in-morocco",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "academy-link-psg-campus",
    "academyId": "academy-psg-campus",
    "facilityId": "training-centre-psg-campus",
    "role": "training-base",
    "evidence": "VERIFIED",
    "sourceUrl": "https://www.psg.fr/en/the-club/facilities/campus/about",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "academy-link-wales-dragon-park",
    "academyId": "academy-fifa-talent-wales",
    "facilityId": "training-centre-dragon-park",
    "role": "training-base",
    "evidence": "HISTORICAL",
    "sourceUrl": "https://inside.fifa.com/official-documents/annual-report/2025/around-fifa/global-football-development",
    "checkedOn": "2026-12-04"
  },
  {
    "id": "academy-link-jamaica-technical-centre",
    "academyId": "academy-jff-talent-development-jamaica",
    "facilityId": "training-centre-uwi-jff-horace-burrell",
    "role": "training-base",
    "evidence": "VERIFIED",
    "sourceUrl": "https://inside.fifa.com/organisation/news/jamaican-football-investment-michael-ricketts-infantino",
    "checkedOn": "2026-12-04"
  }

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
export interface AssociationFacilityProjection {readonly associationId:string;readonly asOfDate:string;readonly stadiumIds:readonly string[];readonly trainingFacilityIds:readonly string[];readonly academyIds:readonly string[];readonly medicalFacilityIds:readonly string[];readonly evidence:'VERIFIED'|'UNKNOWN';}
export const facilityUsagesForFacility=(facilityId:string):readonly FacilityUsage[]=>Object.freeze(FACILITY_USAGES.filter(x=>x.facilityId===facilityId));
export function projectAssociationFacilities(associationId:string,asOfDate:string):AssociationFacilityProjection{
 if(!getAssociation(associationId)||!isIsoDate(asOfDate))throw Error('Invalid association facility projection scope');
 const active=FACILITY_USAGES.filter(u=>u.userType==='association'&&u.userId===associationId&&dateIsActive(u.effectiveFrom,u.effectiveTo,asOfDate,u.checkedOn));
 const stadiumIds=Object.freeze([...new Set(active.filter(u=>['home-match','competition-use'].includes(u.usageType)&&getFacilityReference(u.facilityId)?.kind==='stadium').map(u=>u.facilityId))]);
 const trainingKinds:readonly FacilityKind[]=['training-centre','training-ground','academy-campus','multi-sport-centre'];
 const trainingFacilityIds=Object.freeze([...new Set(active.filter(u=>trainingKinds.includes(getFacilityReference(u.facilityId)?.kind??'stadium')&&['training-base','national-team-training','academy-training','other'].includes(u.usageType)).map(u=>u.facilityId))]);
 const medicalFacilityIds=Object.freeze([...new Set(active.filter(u=>u.usageType==='medical-support').map(u=>u.facilityId))]);
 const academyIds=Object.freeze(ACADEMY_REFERENCES.filter(a=>a.associationId===associationId&&dateIsActive(a.effectiveFrom,a.effectiveTo,asOfDate,a.checkedOn)).map(a=>a.id));
 return Object.freeze({associationId,asOfDate,stadiumIds,trainingFacilityIds,academyIds,medicalFacilityIds,evidence:active.length||academyIds.length?'VERIFIED':'UNKNOWN'});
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
  if(f.address!==null&&(!f.address.trim()||!f.addressSourceUrl?.startsWith('https://')))throw Error('Facility address requires its own source: '+f.id);
  if((f.latitude===null)!==(f.longitude===null))throw Error('Facility coordinates must be supplied as a pair: '+f.id);
  if(f.latitude!==null&&(!Number.isFinite(f.latitude)||f.latitude < -90||f.latitude > 90||!Number.isFinite(f.longitude)||f.longitude! < -180||f.longitude! > 180||!f.coordinatesSourceUrl?.startsWith('https://')))throw Error('Facility coordinates require a valid coordinate source: '+f.id);
  if(f.latitude===null&&f.coordinatesSourceUrl!==null)throw Error('Coordinate source without verified coordinates: '+f.id);
  if(!isIsoDate(f.checkedOn))throw Error('Invalid facility checkedOn date: '+f.id);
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
  if(p.pitchSurfaceCounts){const counts=Object.values(p.pitchSurfaceCounts);if(counts.some(v=>v!==null&&(!Number.isSafeInteger(v)||v<0)))throw Error('Invalid pitch surface count: '+p.facilityId);const known=counts.reduce((sum,v)=>sum+(v??0),0);if(p.pitchCount!==null&&known>p.pitchCount)throw Error('Pitch surface counts exceed pitch count: '+p.facilityId);}
  if(p.indoorPitchCount!==null&&(!Number.isSafeInteger(p.indoorPitchCount)||p.indoorPitchCount<0))throw Error('Invalid indoor pitch count: '+p.facilityId);
  if(p.medicalServices!==null&&(!p.medicalServices.length||p.medicalServices.some(x=>!x.trim())||f.kind!=='medical-centre'))throw Error('Invalid medical service profile: '+p.facilityId);
  if(!isIsoDate(p.checkedOn))throw Error('Invalid facility profile checkedOn date: '+p.facilityId);
 }
 for(const u of FACILITY_USAGES){
  const f=getFacilityReference(u.facilityId);if(!f||!u.id.trim()||!u.sourceUrl.startsWith('https://')||!u.checkedOn)throw Error('Invalid facility usage: '+u.id);
  if(u.userType==='club'&&!getClubReference(u.userId))throw Error('Unknown club facility user: '+u.id);
  if(u.userType==='association'&&!getAssociation(u.userId))throw Error('Unknown association facility user: '+u.id);
  if((u.effectiveFrom&&!isIsoDate(u.effectiveFrom))||(u.effectiveTo&&!isIsoDate(u.effectiveTo))||(u.effectiveFrom&&u.effectiveTo&&u.effectiveTo<u.effectiveFrom))throw Error('Invalid facility usage dates: '+u.id);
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
  if((a.effectiveFrom&&!isIsoDate(a.effectiveFrom))||(a.effectiveTo&&!isIsoDate(a.effectiveTo))||(a.effectiveFrom&&a.effectiveTo&&a.effectiveTo<a.effectiveFrom))throw Error('Invalid academy dates: '+a.id);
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
