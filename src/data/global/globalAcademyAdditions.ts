/** GFDB-09.4 verified academy identities; reference-only, no new playable club seeds. */
import {getClubReference} from './clubs';
import {getAssociationByFifaCode} from './governance';
import {territoryForAssociation} from './territories';
import type {AcademyReference} from './facilities';
type Seed={readonly position:number;readonly id:string;readonly name:string;readonly type:'club'|'association'|'independent';readonly operatorId:string;readonly code:string;readonly operatorName:string;readonly sourceUrl:string};
const seeds:readonly Seed[]=[
  {
    "position": 1,
    "id": "academy-pt-benfica",
    "name": "Benfica Campus",
    "type": "club",
    "operatorId": "pt-benfica",
    "code": "POR",
    "operatorName": "SL Benfica",
    "sourceUrl": "https://www.slbenfica.pt/en-us/futebol-formacao/formacao/bem-vindo"
  },
  {
    "position": 2,
    "id": "academy-es-barcelona",
    "name": "La Masia – FC Barcelona",
    "type": "club",
    "operatorId": "es-barcelona",
    "code": "ESP",
    "operatorName": "FC Barcelona",
    "sourceUrl": "https://www.fcbarcelona.com/en/club/identity/la-masia"
  },
  {
    "position": 3,
    "id": "academy-nl-ajax",
    "name": "Ajax – De Toekomst",
    "type": "club",
    "operatorId": "nl-ajax",
    "code": "NED",
    "operatorName": "Ajax",
    "sourceUrl": "https://english.ajax.nl/club/youth-academy"
  },
  {
    "position": 4,
    "id": "academy-es-realmadrid",
    "name": "Real Madrid – La Fábrica",
    "type": "club",
    "operatorId": "es-realmadrid",
    "code": "ESP",
    "operatorName": "Real Madrid",
    "sourceUrl": "https://www.realmadrid.com/en-US/football/academy/"
  },
  {
    "position": 5,
    "id": "academy-pt-sporting-cp",
    "name": "Sporting CP – Academia Cristiano Ronaldo",
    "type": "club",
    "operatorId": "pt-sporting-cp",
    "code": "POR",
    "operatorName": "Sporting CP",
    "sourceUrl": "https://www.sporting.pt/pt/noticias/futebol/futebol-formacao/2024-03-15/academia-volta-a-receber-certificado-cinco-estrelas"
  },
  {
    "position": 14,
    "id": "academy-en-mancity",
    "name": "Manchester City Academy",
    "type": "club",
    "operatorId": "en-mancity",
    "code": "ENG",
    "operatorName": "Manchester City",
    "sourceUrl": "https://www.mancity.com/news/eds-academy/citys-academy-the-month-ahead-september-2026-63923849"
  },
  {
    "position": 15,
    "id": "academy-en-manutd",
    "name": "Manchester United Academy",
    "type": "club",
    "operatorId": "en-manutd",
    "code": "ENG",
    "operatorName": "Manchester United",
    "sourceUrl": "https://www.manutd.com/en/academy"
  },
  {
    "position": 16,
    "id": "academy-en-chelsea",
    "name": "Chelsea – Cobham Academy",
    "type": "club",
    "operatorId": "en-chelsea",
    "code": "ENG",
    "operatorName": "Chelsea",
    "sourceUrl": "https://www.chelseafc.com/en/news/article/academy-continues-building-towards-the-new-season"
  },
  {
    "position": 17,
    "id": "academy-en-arsenal",
    "name": "Arsenal – Hale End",
    "type": "club",
    "operatorId": "en-arsenal",
    "code": "ENG",
    "operatorName": "Arsenal",
    "sourceUrl": "https://www.arsenal.com/photos/arsenal-welcomes-new-first-year-scholars-aw1LP8n8XKIA"
  },
  {
    "position": 18,
    "id": "academy-en-liverpool",
    "name": "Liverpool FC Academy",
    "type": "club",
    "operatorId": "en-liverpool",
    "code": "ENG",
    "operatorName": "Liverpool",
    "sourceUrl": "https://www.liverpoolfc.com/news/lfc-plans-undertake-major-redevelopment-academy-site"
  },
  {
    "position": 19,
    "id": "academy-en-southampton",
    "name": "Southampton Academy",
    "type": "club",
    "operatorId": "en-southampton",
    "code": "ENG",
    "operatorName": "Southampton",
    "sourceUrl": "https://www.southamptonfc.com/en/academy"
  },
  {
    "position": 20,
    "id": "academy-en-tottenham",
    "name": "Tottenham Hotspur Academy",
    "type": "club",
    "operatorId": "en-tottenham",
    "code": "ENG",
    "operatorName": "Tottenham Hotspur",
    "sourceUrl": "https://www.tottenhamhotspur.com/news/1090480/academy-new-deal-for-tingey"
  },
  {
    "position": 21,
    "id": "academy-en-west-ham-united",
    "name": "West Ham – Academy of Football",
    "type": "club",
    "operatorId": "en-west-ham-united",
    "code": "ENG",
    "operatorName": "West Ham United",
    "sourceUrl": "https://www.whufc.com/en/news/academy-of-football-welcomes-14-new-scholars-for-2026-27"
  },
  {
    "position": 23,
    "id": "academy-fr-lyon",
    "name": "Olympique Lyonnais Centre de Formation",
    "type": "club",
    "operatorId": "fr-lyon",
    "code": "FRA",
    "operatorName": "Olympique Lyonnais",
    "sourceUrl": "https://www.fff.fr/97-les-centres-de-formation-agrees.html"
  },
  {
    "position": 24,
    "id": "academy-fr-rennes",
    "name": "Stade Rennais Centre de Formation",
    "type": "club",
    "operatorId": "fr-rennes",
    "code": "FRA",
    "operatorName": "Stade Rennais",
    "sourceUrl": "https://www.fff.fr/97-les-centres-de-formation-agrees.html"
  },
  {
    "position": 25,
    "id": "academy-fr-monaco",
    "name": "AS Monaco Centre de Formation",
    "type": "club",
    "operatorId": "fr-monaco",
    "code": "FRA",
    "operatorName": "AS Monaco",
    "sourceUrl": "https://www.fff.fr/97-les-centres-de-formation-agrees.html"
  },
  {
    "position": 26,
    "id": "academy-fr-nantes",
    "name": "FC Nantes Centre de Formation",
    "type": "club",
    "operatorId": "fr-nantes",
    "code": "FRA",
    "operatorName": "FC Nantes",
    "sourceUrl": "https://www.fff.fr/97-les-centres-de-formation-agrees.html"
  },
  {
    "position": 27,
    "id": "academy-fa-fra",
    "name": "INF Clairefontaine",
    "type": "association",
    "operatorId": "fa-fra",
    "code": "FRA",
    "operatorName": "FFF",
    "sourceUrl": "https://www.fff.fr/article/16958-les-listes-des-laureats-du-concours-2026.html"
  },
  {
    "position": 47,
    "id": "academy-ar-boca",
    "name": "Boca Juniors Inferiores",
    "type": "club",
    "operatorId": "ar-boca",
    "code": "ARG",
    "operatorName": "Boca Juniors",
    "sourceUrl": "https://www.bocajuniors.com.ar/noticias/con-el-sello-de-boca-predio"
  },
  {
    "position": 53,
    "id": "academy-br-santos",
    "name": "Santos – Categorias de Base",
    "type": "club",
    "operatorId": "ref-club-br-santos",
    "code": "BRA",
    "operatorName": "Santos FC",
    "sourceUrl": "https://www.santosfc.com.br/consorcio-tradicao-e-o-novo-patrocinador-das-categorias-de-base-do-santos-fc/"
  },
  {
    "position": 54,
    "id": "academy-br-saopaulo",
    "name": "São Paulo – CFA Cotia",
    "type": "club",
    "operatorId": "br-saopaulo",
    "code": "BRA",
    "operatorName": "São Paulo FC",
    "sourceUrl": "https://www.saopaulofc.net/estrutura/cfa-cotia/"
  },
  {
    "position": 55,
    "id": "academy-br-flamengo",
    "name": "Flamengo – Categorias de Base",
    "type": "club",
    "operatorId": "br-flamengo",
    "code": "BRA",
    "operatorName": "Flamengo",
    "sourceUrl": "https://www.flamengo.com.br/noticias/futebol-de-base/evento-marca-inicio-do-trabalho-das-categorias-de-base-para-a-temporada-2026"
  },
  {
    "position": 56,
    "id": "academy-br-palmeiras",
    "name": "Palmeiras Categorias de Base",
    "type": "club",
    "operatorId": "br-palmeiras",
    "code": "BRA",
    "operatorName": "Palmeiras",
    "sourceUrl": "https://www.palmeiras.com.br/noticias/categorias-de-base-do-palmeiras-iniciam-avaliacoes-nas-escolinhas-oficiais-do-clube/"
  },
  {
    "position": 67,
    "id": "academy-academy-operator-right-to-dream",
    "name": "Right to Dream Ghana",
    "type": "independent",
    "operatorId": "academy-operator-right-to-dream",
    "code": "GHA",
    "operatorName": "Right to Dream",
    "sourceUrl": "https://www.righttodream.com/ghana-academy"
  },
  {
    "position": 81,
    "id": "academy-academy-operator-aspire",
    "name": "Aspire Academy",
    "type": "independent",
    "operatorId": "academy-operator-aspire",
    "code": "QAT",
    "operatorName": "Aspire Academy",
    "sourceUrl": "https://www.aspire.qa/Football"
  },
  {
    "position": 82,
    "id": "academy-fa-jpn",
    "name": "JFA Academy Fukushima",
    "type": "association",
    "operatorId": "fa-jpn",
    "code": "JPN",
    "operatorName": "Japan Football Association",
    "sourceUrl": "https://www.jfa.jp/eng/youth_development/jfa_academy/fukushima/"
  },
  {
    "position": 91,
    "id": "academy-us-fc-dallas",
    "name": "FC Dallas Academy",
    "type": "club",
    "operatorId": "ref-club-us-fc-dallas",
    "code": "USA",
    "operatorName": "FC Dallas",
    "sourceUrl": "https://www.mlssoccer.com/mlsnext/about/members"
  },
  {
    "position": 92,
    "id": "academy-us-philadelphia-union",
    "name": "Philadelphia Union Academy",
    "type": "club",
    "operatorId": "ref-club-us-philadelphia-union",
    "code": "USA",
    "operatorName": "Philadelphia Union",
    "sourceUrl": "https://www.mlssoccer.com/mlsnext/about/members"
  },
  {
    "position": 93,
    "id": "academy-us-new-york-red-bulls",
    "name": "New York Red Bulls Academy",
    "type": "club",
    "operatorId": "ref-club-us-new-york-red-bulls",
    "code": "USA",
    "operatorName": "New York Red Bulls",
    "sourceUrl": "https://www.mlssoccer.com/mlsnext/about/members"
  },
  {
    "position": 94,
    "id": "academy-ca-vancouver-whitecaps",
    "name": "Vancouver Whitecaps Academy",
    "type": "club",
    "operatorId": "ref-club-ca-vancouver-whitecaps",
    "code": "CAN",
    "operatorName": "Vancouver Whitecaps FC",
    "sourceUrl": "https://www.mlssoccer.com/mlsnext/about/members"
  },
  {
    "position": 98,
    "id": "academy-nz-wellington-phoenix",
    "name": "Wellington Phoenix Academy",
    "type": "club",
    "operatorId": "ref-club-nz-wellington-phoenix",
    "code": "NZL",
    "operatorName": "Wellington Phoenix",
    "sourceUrl": "https://wellingtonphoenix.com/about-wellington-phoenix-academy/"
  }
];
const checkedOn='2026-12-05';
function association(code:string){const a=getAssociationByFifaCode(code);if(!a)throw Error('Missing academy association: '+code);return a;}
function territory(code:string){const t=territoryForAssociation(association(code).id);if(!t)throw Error('Missing academy territory: '+code);return t;}
/** Non-playable club identities verified by academy evidence, deliberately outside WORLD_CLUBS. */
export const ACADEMY_ONLY_CLUB_REFERENCES=Object.freeze(seeds.filter(s=>s.type==='club'&&s.operatorId.startsWith('ref-club-')).map(s=>Object.freeze({id:s.operatorId,name:s.operatorName,associationId:association(s.code).id,territoryId:territory(s.code).id,legacyClubId:null,evidence:'VERIFIED' as const,sourceUrl:s.sourceUrl,checkedOn,playable:false as const})));
export const INDEPENDENT_ACADEMY_OPERATORS=Object.freeze(seeds.filter(s=>s.type==='independent').map(s=>Object.freeze({id:s.operatorId,name:s.operatorName,territoryId:territory(s.code).id,evidence:'VERIFIED' as const,sourceUrl:s.sourceUrl,checkedOn})));
export function getAcademyClubOperator(id:string){return getClubReference(id)??ACADEMY_ONLY_CLUB_REFERENCES.find(c=>c.id===id);}
export const getIndependentAcademyOperator=(id:string)=>INDEPENDENT_ACADEMY_OPERATORS.find(x=>x.id===id);
export const GLOBAL_ACADEMY_ADDITIONS:readonly AcademyReference[]=Object.freeze(seeds.map(s=>{
 const t=territory(s.code);
 const club=s.type==='club'?getAcademyClubOperator(s.operatorId):undefined;
 if(s.type==='club'&&(!club||club.associationId!==association(s.code).id))throw Error('Invalid academy club mapping: '+s.id);
 if(s.type==='association'&&s.operatorId!==association(s.code).id)throw Error('Invalid academy federation mapping: '+s.id);
 if(s.type==='independent'&&!getIndependentAcademyOperator(s.operatorId))throw Error('Invalid independent operator: '+s.id);
 return Object.freeze({id:s.id,name:s.name,programme:s.type==='club'?'club-youth':s.type==='association'?'national-association':'independent',operatorType:s.type,operatorId:s.operatorId,clubId:s.type==='club'?s.operatorId:null,associationId:s.type==='association'?s.operatorId:null,territoryId:club?.territoryId??t.id,sexScope:'unknown',ageGroups:null,initialMaleIntake:null,recognition:null,effectiveFrom:null,effectiveTo:null,evidence:'VERIFIED',sourceUrl:s.sourceUrl,checkedOn,sourceNote:'Official source supports identity and youth-development operator only; no inferred capacity, legal ownership, season roster or quality score.'} satisfies AcademyReference);
}));
/** Configurable game-only estimates: no real-world rating is asserted. */
export interface AcademySimulationProfile {readonly academyId:string;readonly reputation:number;readonly youthCoaching:number;readonly youthRecruitment:number;readonly youthFacilities:number;readonly evidence:'ESTIMATED'}
export type AcademySimulationInputs=Omit<AcademySimulationProfile,'academyId'|'evidence'>;
export function createAcademySimulationProfile(academyId:string,inputs:AcademySimulationInputs):AcademySimulationProfile{
 if(!academyId.trim()||[inputs.reputation,inputs.youthCoaching,inputs.youthRecruitment,inputs.youthFacilities].some(v=>!Number.isInteger(v)||v<0||v>100))throw Error('Invalid academy simulation estimate');
 return Object.freeze({academyId,...inputs,evidence:'ESTIMATED'});
}
export function academyTalentDevelopmentIndex(profile:AcademySimulationProfile):number{
 return Math.round(profile.youthCoaching*.4+profile.youthRecruitment*.3+profile.youthFacilities*.2+profile.reputation*.1);
}
