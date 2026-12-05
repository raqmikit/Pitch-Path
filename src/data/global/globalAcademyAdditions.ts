/** GFDB-09.4 verified academy identities; reference-only, no new playable club seeds. */
import {getClubReference} from './clubs';
import {getAssociationByFifaCode} from './governance';
import {territoryForAssociation} from './territories';
import type {AcademyReference} from './facilities';
type Seed={readonly position:number;readonly id:string;readonly name:string;readonly type:'club'|'association'|'independent';readonly operatorId:string;readonly code:string;readonly operatorName:string;readonly sourceUrl:string;readonly note?:string};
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
  },
  {
    "position": 6,
    "id": "academy-pt-fc-porto",
    "name": "FC Porto Formação",
    "type": "club",
    "operatorId": "pt-fc-porto",
    "code": "POR",
    "operatorName": "FC Porto",
    "sourceUrl": "https://www.uefa.com/uefayouthleague/clubs/2605454--porto/",
    "note": "UEFA confirms 2026/27 youth team; identity only, not a separate campus."
  },
  {
    "position": 7,
    "id": "academy-pt-braga",
    "name": "SC Braga Formação",
    "type": "club",
    "operatorId": "pt-braga",
    "code": "POR",
    "operatorName": "SC Braga",
    "sourceUrl": "https://scbraga.pt/en/news/comunicado-or-mudancas-na-equipa-tecnica-dos-sub-19",
    "note": "Club confirms U19 coaching structure in November 2026."
  },
  {
    "position": 8,
    "id": "academy-es-athletic",
    "name": "Athletic Club – Lezama",
    "type": "club",
    "operatorId": "es-athletic",
    "code": "ESP",
    "operatorName": "Athletic Club",
    "sourceUrl": "https://www.athletic-club.eus/en/teams/lezama/partner-clubs/"
  },
  {
    "position": 9,
    "id": "academy-es-sociedad",
    "name": "Real Sociedad – Zubieta",
    "type": "club",
    "operatorId": "es-sociedad",
    "code": "ESP",
    "operatorName": "Real Sociedad",
    "sourceUrl": "https://www.realsociedad.eus/es/noticias/detalle/los-estudios-eje-de-la-formacion-en-zubieta"
  },
  {
    "position": 10,
    "id": "academy-es-atletico",
    "name": "Atlético de Madrid Academia",
    "type": "club",
    "operatorId": "es-atletico",
    "code": "ESP",
    "operatorName": "Atlético de Madrid",
    "sourceUrl": "https://www.atleticodemadrid.com/academia"
  },
  {
    "position": 11,
    "id": "academy-es-valencia",
    "name": "VCF Academy",
    "type": "club",
    "operatorId": "es-valencia",
    "code": "ESP",
    "operatorName": "Valencia CF",
    "sourceUrl": "https://www.valenciacf.com/conoce-los-cuerpos-tecnicos-del-futbol-11-de-la-academia-vcf"
  },
  {
    "position": 12,
    "id": "academy-es-villarreal",
    "name": "Villarreal – Cantera Grogueta",
    "type": "club",
    "operatorId": "es-villarreal",
    "code": "ESP",
    "operatorName": "Villarreal CF",
    "sourceUrl": "https://villarrealcf.es/en/cantera-grogueta/"
  },
  {
    "position": 13,
    "id": "academy-es-sevilla",
    "name": "Sevilla FC Cantera",
    "type": "club",
    "operatorId": "es-sevilla",
    "code": "ESP",
    "operatorName": "Sevilla FC",
    "sourceUrl": "https://prod.sevillafc.es/actualidad/noticias/entrenadores-futbol-11-cantera-sevilla-fc-2026-2027"
  },
  {
    "position": 29,
    "id": "academy-de-dortmund",
    "name": "Borussia Dortmund Youth Academy",
    "type": "club",
    "operatorId": "de-dortmund",
    "code": "GER",
    "operatorName": "Borussia Dortmund",
    "sourceUrl": "https://www.bvb.de/de/en/teams/football/youth/youth-teams.html"
  },
  {
    "position": 30,
    "id": "academy-de-schalke",
    "name": "Schalke 04 – Knappenschmiede",
    "type": "club",
    "operatorId": "de-schalke",
    "code": "GER",
    "operatorName": "FC Schalke 04",
    "sourceUrl": "https://schalke04.de/knappenschmiede/personal/administration/"
  },
  {
    "position": 31,
    "id": "academy-de-stuttgart",
    "name": "VfB Stuttgart Nachwuchsleistungszentrum",
    "type": "club",
    "operatorId": "de-stuttgart",
    "code": "GER",
    "operatorName": "VfB Stuttgart",
    "sourceUrl": "https://www.vfb.de/de/1893/junge-wilde/jugendkonzept/seite/leistungszentrum/"
  },
  {
    "position": 32,
    "id": "academy-de-freiburg",
    "name": "Freiburger Fußballschule",
    "type": "club",
    "operatorId": "de-freiburg",
    "code": "GER",
    "operatorName": "SC Freiburg",
    "sourceUrl": "https://www.scfreiburg.com/aktuell/nachrichten/verein/2026/27/25-jahre-ffs-interview-mit-steiert-und-saier/"
  },
  {
    "position": 33,
    "id": "academy-it-atalanta",
    "name": "Atalanta Settore Giovanile",
    "type": "club",
    "operatorId": "it-atalanta",
    "code": "ITA",
    "operatorName": "Atalanta",
    "sourceUrl": "https://www.atalanta.it/news/settore-giovanile-i-quadri-dell-attivita-agonistica-per-la-stagione-2025-2026"
  },
  {
    "position": 34,
    "id": "academy-it-inter",
    "name": "Inter Settore Giovanile",
    "type": "club",
    "operatorId": "it-inter",
    "code": "ITA",
    "operatorName": "Inter",
    "sourceUrl": "https://www.inter.it/it/notizie/settore-giovanile-inter-allenatori-stagione-2026-2027"
  },
  {
    "position": 35,
    "id": "academy-it-milan",
    "name": "AC Milan Settore Giovanile",
    "type": "club",
    "operatorId": "it-milan",
    "code": "ITA",
    "operatorName": "AC Milan",
    "sourceUrl": "https://www.acmilan.com/it/news/articoli/settore-giovanile/2026-08-16/settore-giovanile-gli-staff-tecnici-della-stagione-2026-27"
  },
  {
    "position": 36,
    "id": "academy-it-roma",
    "name": "AS Roma Settore Giovanile",
    "type": "club",
    "operatorId": "it-roma",
    "code": "ITA",
    "operatorName": "AS Roma",
    "sourceUrl": "https://www.asroma.com/it/notizie/75338/settore-giovanile-i-risultati"
  },
  {
    "position": 37,
    "id": "academy-it-juventus",
    "name": "Juventus Youth Sector",
    "type": "club",
    "operatorId": "it-juventus",
    "code": "ITA",
    "operatorName": "Juventus",
    "sourceUrl": "https://jacademy.juventus.com/en/news/articles/boys-youth-sector-management-structure-finalised"
  },
  {
    "position": 38,
    "id": "academy-be-anderlecht",
    "name": "Anderlecht – Neerpede Academy",
    "type": "club",
    "operatorId": "be-anderlecht",
    "code": "BEL",
    "operatorName": "RSC Anderlecht",
    "sourceUrl": "https://www.rsca.be/en/news/neerpede-season-2025-2026"
  },
  {
    "position": 39,
    "id": "academy-be-genk",
    "name": "KRC Genk Talent Academy",
    "type": "club",
    "operatorId": "be-genk",
    "code": "BEL",
    "operatorName": "KRC Genk",
    "sourceUrl": "https://www.krcgenk.be/nl/nieuws/4957/turkse-voetbalbond-doet-inspiratie-op-bij-krc-genk-talent-academy"
  },
  {
    "position": 40,
    "id": "academy-nl-psv",
    "name": "PSV Academy",
    "type": "club",
    "operatorId": "nl-psv",
    "code": "NED",
    "operatorName": "PSV",
    "sourceUrl": "https://www.psv.nl/en/media/article/news-staffing-psv-academy-2026-2027"
  },
  {
    "position": 41,
    "id": "academy-nl-feyenoord",
    "name": "Feyenoord Academy – Varkenoord",
    "type": "club",
    "operatorId": "nl-feyenoord",
    "code": "NED",
    "operatorName": "Feyenoord",
    "sourceUrl": "https://www.feyenoord.com/en/our-club/locations/feyenoord-youth-academy"
  },
  {
    "position": 42,
    "id": "academy-nl-az",
    "name": "AZ Jeugdopleiding",
    "type": "club",
    "operatorId": "nl-az",
    "code": "NED",
    "operatorName": "AZ",
    "sourceUrl": "https://www.az.nl/jeugdopleiding"
  },
  {
    "position": 43,
    "id": "academy-hr-dinamo-zagreb",
    "name": "Dinamo Akademija",
    "type": "club",
    "operatorId": "ref-club-hr-dinamo-zagreb",
    "code": "CRO",
    "operatorName": "GNK Dinamo Zagreb",
    "sourceUrl": "https://gnkdinamo.hr/hr/dinamo-akademija"
  },
  {
    "position": 44,
    "id": "academy-rs-crvena-zvezda",
    "name": "Crvena zvezda Omladinska škola",
    "type": "club",
    "operatorId": "ref-club-rs-crvena-zvezda",
    "code": "SRB",
    "operatorName": "FK Crvena zvezda",
    "sourceUrl": "https://www.crvenazvezdafk.com/sr-latn/vesti-kategorija/omladinska-shkola"
  },
  {
    "position": 45,
    "id": "academy-rs-partizan",
    "name": "Partizan Omladinska škola",
    "type": "club",
    "operatorId": "ref-club-rs-partizan",
    "code": "SRB",
    "operatorName": "FK Partizan",
    "sourceUrl": "https://www.partizan.rs/vesti/5508/poceli-radovi-na-novom-internatu-partizanove-akademije"
  },
  {
    "position": 46,
    "id": "academy-ar-river",
    "name": "River Plate Formativas",
    "type": "club",
    "operatorId": "ar-river",
    "code": "ARG",
    "operatorName": "River Plate",
    "sourceUrl": "https://www.riverplate.com/docs/socios/memoria-2025.pdf#page=22",
    "note": "Official 2025 annual report, PDF page 22, visually inspected; identity only."
  },
  {
    "position": 58,
    "id": "academy-br-fluminense",
    "name": "Fluminense – Xerém",
    "type": "club",
    "operatorId": "br-fluminense",
    "code": "BRA",
    "operatorName": "Fluminense",
    "sourceUrl": "https://www.fluminense.com.br/noticia/conheca-a-metodologia-de-formacao-da-base-do-fluminense"
  },
  {
    "position": 69,
    "id": "academy-academy-operator-diambars",
    "name": "Institut Diambars",
    "type": "independent",
    "operatorId": "academy-operator-diambars",
    "code": "SEN",
    "operatorName": "Association Diambars",
    "sourceUrl": "https://www.diambars.org/Institut.html",
    "note": "Institute and Diambars FC are distinct entities; association operates the programme. Do not equate OM partnership with ownership."
  },
  {
    "position": 70,
    "id": "academy-ci-asec-mimosas",
    "name": "Académie MimoSifcom",
    "type": "club",
    "operatorId": "ref-club-ci-asec-mimosas",
    "code": "CIV",
    "operatorName": "ASEC Mimosas",
    "sourceUrl": "https://www.asec.ci/academie"
  },
  {
    "position": 76,
    "id": "academy-za-kaizer-chiefs",
    "name": "Kaizer Chiefs Youth Development Academy",
    "type": "club",
    "operatorId": "ref-club-za-kaizer-chiefs",
    "code": "RSA",
    "operatorName": "Kaizer Chiefs",
    "sourceUrl": "https://www.kaizerchiefs.com/news/loan-moves-academy-talents"
  },
  {
    "position": 86,
    "id": "academy-sa-hilal",
    "name": "Al Hilal Youth Academy",
    "type": "club",
    "operatorId": "sa-hilal",
    "code": "KSA",
    "operatorName": "Al Hilal",
    "sourceUrl": "https://alhilal.com/ar/news/alhlal-ytaaqd-ma-5-mdrbyn-lqyadh-feath-alsnyh",
    "note": "Club competitive youth teams, not the commercial branch network."
  },
  {
    "position": 95,
    "id": "academy-mx-pachuca",
    "name": "Pachuca Fuerzas Básicas",
    "type": "club",
    "operatorId": "ref-club-mx-pachuca",
    "code": "MEX",
    "operatorName": "CF Pachuca",
    "sourceUrl": "https://tuzos.com.mx/el-alto-rendimiento-tuzo-en-el-apertura-2026/"
  },
  {
    "position": 48,
    "id": "academy-ar-velez",
    "name": "Vélez Sarsfield – La Fábrica",
    "type": "club",
    "operatorId": "ar-velez",
    "code": "ARG",
    "operatorName": "Vélez Sarsfield",
    "sourceUrl": "https://www.velez.com.ar/amateur/notas/2026/11/28/120932_capitulo-xxxiv-jornada-ante-union"
  },
  {
    "position": 49,
    "id": "academy-ar-argentinos-juniors",
    "name": "Argentinos Juniors Inferiores",
    "type": "club",
    "operatorId": "ref-club-ar-argentinos-juniors",
    "code": "ARG",
    "operatorName": "Argentinos Juniors",
    "sourceUrl": "https://argentinosjuniors.com.ar/memoria-2025-2026/"
  },
  {
    "position": 50,
    "id": "academy-ar-newells-old-boys",
    "name": "Newell's Old Boys Divisiones Inferiores",
    "type": "club",
    "operatorId": "ref-club-ar-newells-old-boys",
    "code": "ARG",
    "operatorName": "Newell's Old Boys",
    "sourceUrl": "https://www.newellsoldboys.com.ar/noticias/vuelta-a-los-entrenamientos-4"
  },
  {
    "position": 51,
    "id": "academy-ar-rosario-central",
    "name": "Rosario Central Juveniles",
    "type": "club",
    "operatorId": "ref-club-ar-rosario-central",
    "code": "ARG",
    "operatorName": "Rosario Central",
    "sourceUrl": "https://rosariocentral.com/noticia/juveniles-lpf-triunfo-ante-platense/"
  },
  {
    "position": 52,
    "id": "academy-ar-racing",
    "name": "Racing Club Juveniles",
    "type": "club",
    "operatorId": "ar-racing",
    "code": "ARG",
    "operatorName": "Racing Club",
    "sourceUrl": "https://www.afa.com.ar/es/posts/resultados-de-la-fecha-24-del-torneo-de-divisiones-juveniles",
    "note": "AFA confirms competitive youth teams, not the physical campus."
  },
  {
    "position": 57,
    "id": "academy-br-corinthians",
    "name": "Corinthians Categorias de Base",
    "type": "club",
    "operatorId": "br-corinthians",
    "code": "BRA",
    "operatorName": "Corinthians",
    "sourceUrl": "https://www.cbf.com.br/futebol-brasileiro/times/campeonato-brasileiro/sub-20/2026/20001?tab=atletas",
    "note": "CBF confirms 2026 U20 registration; no campus facts imported."
  },
  {
    "position": 59,
    "id": "academy-br-gremio",
    "name": "Grêmio Categorias de Base",
    "type": "club",
    "operatorId": "ref-club-br-gremio",
    "code": "BRA",
    "operatorName": "Grêmio",
    "sourceUrl": "https://gremio.net/categorias_base"
  },
  {
    "position": 60,
    "id": "academy-br-cruzeiro",
    "name": "Cruzeiro Categorias de Base",
    "type": "club",
    "operatorId": "ref-club-br-cruzeiro",
    "code": "BRA",
    "operatorName": "Cruzeiro",
    "sourceUrl": "https://www.cbf.com.br/futebol-brasileiro/times/campeonato-brasileiro/sub-20/2026/59849",
    "note": "Competitive youth pathway, not the commercial schools network."
  },
  {
    "position": 61,
    "id": "academy-uy-nacional",
    "name": "Nacional Formativas",
    "type": "club",
    "operatorId": "ref-club-uy-nacional",
    "code": "URU",
    "operatorName": "Club Nacional de Football",
    "sourceUrl": "https://prod.nacional.uy/noticias/el-bolso-se-consagro-bicampeon-uruguayo-de-formativas"
  },
  {
    "position": 62,
    "id": "academy-uy-penarol",
    "name": "Peñarol Formativas",
    "type": "club",
    "operatorId": "ref-club-uy-penarol",
    "code": "URU",
    "operatorName": "Club Atlético Peñarol",
    "sourceUrl": "https://www.xn--pearol-xwa.org/Noticias/Penarol-arranco-el-Clausura-de-juveniles-a-puro-triunfo-uc8834",
    "note": "Club source establishes male youth pathway; AUF corroborates historical U16 competition: https://www.auf.org.uy/finalizo-una-nueva-edicion-del-torneo-de-integracion-nacional-juvenil-auf-ofi/"
  },
  {
    "position": 63,
    "id": "academy-uy-defensor-sporting",
    "name": "Defensor Sporting Formativas",
    "type": "club",
    "operatorId": "ref-club-uy-defensor-sporting",
    "code": "URU",
    "operatorName": "Defensor Sporting",
    "sourceUrl": "https://defensorsporting.com.uy/futbol/obras-en-el-complejo-arsuaga/"
  },
  {
    "position": 64,
    "id": "academy-ec-independiente-del-valle",
    "name": "Independiente del Valle Formativas",
    "type": "club",
    "operatorId": "ref-club-ec-independiente-del-valle",
    "code": "ECU",
    "operatorName": "Independiente del Valle",
    "sourceUrl": "https://www.independientedelvalle.com/formativas/"
  },
  {
    "position": 65,
    "id": "academy-co-atletico-nacional",
    "name": "Atlético Nacional Fútbol Formativo",
    "type": "club",
    "operatorId": "ref-club-co-atletico-nacional",
    "code": "COL",
    "operatorName": "Atlético Nacional",
    "sourceUrl": "https://atlnacional.com.co/el-futbol-formativo-de-atletico-nacional-en-competencias/"
  },
  {
    "position": 68,
    "id": "academy-sn-generation-foot",
    "name": "Académie Génération Foot",
    "type": "club",
    "operatorId": "ref-club-sn-generation-foot",
    "code": "SEN",
    "operatorName": "Académie Génération Foot",
    "sourceUrl": "https://fsfoot.sn/decisions-de-la-premiere-reunion-du-comite-durgence-de-la-fsf-de-ce-mardi-2-decembre-2025/",
    "note": "FSF explicitly identifies Académie Génération Foot as a club; FIFA confirms academy identity: https://inside.fifa.com/organisation/news/fatma-samoura-and-senegalese-football-look-to-the-future-in-dakar. FC Metz is a partner, not asserted owner."
  },
  {
    "position": 71,
    "id": "academy-academy-operator-kadji-group",
    "name": "Kadji Sports Academy",
    "type": "independent",
    "operatorId": "academy-operator-kadji-group",
    "code": "CMR",
    "operatorName": "Kadji Group",
    "sourceUrl": "https://www.kadjigroup.com/our-companies/ksa-sports-academy/",
    "note": "Institutional operator identified by group website; no separate senior club ownership or competition membership inferred."
  },
  {
    "position": 72,
    "id": "academy-gh-wafa",
    "name": "West African Football Academy",
    "type": "club",
    "operatorId": "ref-club-gh-wafa",
    "code": "GHA",
    "operatorName": "West African Football Academy Sporting Club",
    "sourceUrl": "https://www.ghanafa.org/wafa-withdraws-from-division-one-league-club-to-focus-on-youth-development-in-volta-region",
    "note": "GFA identifies club and youth-development focus after league withdrawal; November 2026 inspection https://www.ghanafa.org/gfa-begins-academy-licensing-inspections-at-right-to-dream-and-wafa?amp=1 is not proof of a new licence."
  },
  {
    "position": 73,
    "id": "academy-academy-operator-jmg-mali",
    "name": "JMG Académie Bamako",
    "type": "independent",
    "operatorId": "academy-operator-jmg-mali",
    "code": "MLI",
    "operatorName": "JMG Football",
    "sourceUrl": "https://www.jmgfootball.com/academies/bamako-mali/",
    "note": "Operator lists Bamako academy as open at https://www.jmgfootball.com/; no current AS Réal affiliation inferred."
  },
  {
    "position": 74,
    "id": "academy-academy-operator-kwara-state",
    "name": "Kwara Football Academy",
    "type": "independent",
    "operatorId": "academy-operator-kwara-state",
    "code": "NGA",
    "operatorName": "Kwara State Government",
    "sourceUrl": "https://kwarastate.gov.ng/press_releases/kwara-dissolves-harmony-board-17-others/",
    "note": "Public institutional operator, not Kwara United. State broadcaster reports repositioning of academy in 2026: https://von.gov.ng/kwaras-sports-revival-seven-years-of-a-new-beginning/; government reports renovation https://kwarastate.gov.ng/press_releases/inter-ministerial-press-briefing-kwara-govt-pledges-impactful-housing-policy-for-residents/. Current staffing and exact governance not asserted."
  },
  {
    "position": 75,
    "id": "academy-za-mamelodi-sundowns",
    "name": "Mamelodi Sundowns Development Academy",
    "type": "club",
    "operatorId": "ref-club-za-mamelodi-sundowns",
    "code": "RSA",
    "operatorName": "Mamelodi Sundowns",
    "sourceUrl": "https://sundownsfc.co.za/the-academies/"
  },
  {
    "position": 77,
    "id": "academy-eg-ahly",
    "name": "Al Ahly Youth Sector",
    "type": "club",
    "operatorId": "eg-ahly",
    "code": "EGY",
    "operatorName": "Al Ahly SC",
    "sourceUrl": "https://www.alahlyegypt.com/ar/football/youth_sector",
    "note": "Competitive youth sector, distinct from commercial academy branches."
  },
  {
    "position": 78,
    "id": "academy-eg-zamalek",
    "name": "Zamalek Youth Sector",
    "type": "club",
    "operatorId": "eg-zamalek",
    "code": "EGY",
    "operatorName": "Zamalek SC",
    "sourceUrl": "https://www.efa.com.eg/ar/أندية/الزمالك/",
    "note": "EFA explicitly identifies youth sector; Al Ahly official youth page corroborates December 2026 youth match https://www.alahlyegypt.com/ar/football/youth_sector."
  },
  {
    "position": 79,
    "id": "academy-dz-paradou",
    "name": "Paradou AC Academy",
    "type": "club",
    "operatorId": "ref-club-dz-paradou",
    "code": "ALG",
    "operatorName": "Paradou AC",
    "sourceUrl": "https://www.jmgfootball.com/academies/alger-algerie/",
    "note": "JMG documents the club's original academy project. Contemporary Algerian research https://asjp.cerist.dz/en/article/296369 corroborates the youth-development model. No continuing JMG partnership or current legal ownership inferred."
  },
  {
    "position": 83,
    "id": "academy-jp-fc-imabari",
    "name": "FC Imabari Academy",
    "type": "club",
    "operatorId": "ref-club-jp-fc-imabari",
    "code": "JPN",
    "operatorName": "FC Imabari",
    "sourceUrl": "https://www.fcimabari.com/academy"
  },
  {
    "position": 84,
    "id": "academy-kr-pohang-steelers",
    "name": "Pohang Steelers Youth Academy",
    "type": "club",
    "operatorId": "ref-club-kr-pohang-steelers",
    "code": "KOR",
    "operatorName": "Pohang Steelers",
    "sourceUrl": "https://www.kleague.com/youth/result-pop.do?leagueId=60038&matchNum=36",
    "note": "Official K League youth registration identifies Pohang Steelers U18 school team; no independent school ownership inferred."
  },
  {
    "position": 85,
    "id": "academy-kr-jeonbuk-hyundai",
    "name": "Jeonbuk Hyundai Motors Youth Academy",
    "type": "club",
    "operatorId": "ref-club-kr-jeonbuk-hyundai",
    "code": "KOR",
    "operatorName": "Jeonbuk Hyundai Motors",
    "sourceUrl": "https://www.kleague.com/news_view.do?category=club&orderBy=seq&page=1&seq=94312&viewOption=album"
  },
  {
    "position": 87,
    "id": "academy-sa-qadsiah",
    "name": "Al Qadsiah Youth Academy",
    "type": "club",
    "operatorId": "sa-qadsiah",
    "code": "KSA",
    "operatorName": "Al Qadsiah",
    "sourceUrl": "https://preprod.alqadsiah.com/en/youth-academy-2",
    "note": "Club youth academy page; official public academy portal https://alqadsiah.com/en/qadsiah-football-academy corroborates pathway."
  },
  {
    "position": 88,
    "id": "academy-uz-pakhtakor",
    "name": "Pakhtakor Academy",
    "type": "club",
    "operatorId": "ref-club-uz-pakhtakor",
    "code": "UZB",
    "operatorName": "Pakhtakor",
    "sourceUrl": "https://www.pakhtakor.uz/academy"
  },
  {
    "position": 89,
    "id": "academy-cn-shandong-taishan",
    "name": "Shandong Luneng Taishan Football School",
    "type": "club",
    "operatorId": "ref-club-cn-shandong-taishan",
    "code": "CHN",
    "operatorName": "Shandong Taishan FC",
    "sourceUrl": "https://www.the-afc.com/en/about_afc/technical/youth_development.html/news/afc-elite-youth-scheme-adds-chinese-football-association-to-three-star-membership",
    "note": "AFC classifies the school as a club academy; no legal ownership or accreditation expiry inferred."
  },
  {
    "position": 90,
    "id": "academy-cn-shanghai-shenhua",
    "name": "Shanghai Shenhua FC Academy",
    "type": "club",
    "operatorId": "ref-club-cn-shanghai-shenhua",
    "code": "CHN",
    "operatorName": "Shanghai Shenhua FC",
    "sourceUrl": "https://www.the-afc.com/en/about_afc/technical/youth_development.html/news/afc-elite-youth-scheme-adds-chinese-football-association-to-three-star-membership"
  },
  {
    "position": 96,
    "id": "academy-mx-guadalajara",
    "name": "Chivas Fuerzas Básicas",
    "type": "club",
    "operatorId": "ref-club-mx-guadalajara",
    "code": "MEX",
    "operatorName": "Club Deportivo Guadalajara",
    "sourceUrl": "https://www.chivasdecorazon.com.mx/en/noticias/tag/Fuerzas-Basicas"
  },
  {
    "position": 97,
    "id": "academy-cr-saprissa",
    "name": "Deportivo Saprissa Divisiones Menores",
    "type": "club",
    "operatorId": "ref-club-cr-saprissa",
    "code": "CRC",
    "operatorName": "Deportivo Saprissa",
    "sourceUrl": "https://www.saprissa.com/equipos/divisiones-menores"
  },
  {
    "position": 100,
    "id": "academy-fifa-fiji-labasa",
    "name": "Fiji FA FIFA Academy – Labasa",
    "type": "association",
    "operatorId": "fa-fij",
    "code": "FIJ",
    "operatorName": "Fiji Football Association",
    "sourceUrl": "https://www.fijifootball.com.fj/baltase-outlines-high-performance-pathway-academy-and-youth-competition-reforms/",
    "note": "Explicit resolution of broad original candidate Fiji FA Academy to the existing federation-operated FIFA Academy programme in Labasa. Other centres in Suva/Ba and planned Lomolomo are not merged or included. FIFA corroborates TDS context: https://inside.fifa.com/advancing-football/fifa-forward/fifa-forward-report. Not a new physical facility record."
  }
];
const checkedOn='2026-12-05';
function association(code:string){const a=getAssociationByFifaCode(code);if(!a)throw Error('Missing academy association: '+code);return a;}
function territory(code:string){const t=territoryForAssociation(association(code).id);if(!t)throw Error('Missing academy territory: '+code);return t;}
/** Non-playable club identities verified by academy evidence, deliberately outside WORLD_CLUBS. */
export const ACADEMY_ONLY_CLUB_REFERENCES=Object.freeze(seeds.filter(s=>s.type==='club'&&s.operatorId.startsWith('ref-club-')&&!getClubReference(s.operatorId)).map(s=>Object.freeze({id:s.operatorId,name:s.operatorName,associationId:association(s.code).id,territoryId:territory(s.code).id,legacyClubId:null,evidence:'VERIFIED' as const,sourceUrl:s.sourceUrl,checkedOn,playable:false as const})));
export const INDEPENDENT_ACADEMY_OPERATORS=Object.freeze(seeds.filter(s=>s.type==='independent').map(s=>Object.freeze({id:s.operatorId,name:s.operatorName,territoryId:territory(s.code).id,evidence:'VERIFIED' as const,sourceUrl:s.sourceUrl,checkedOn})));
export function getAcademyClubOperator(id:string){return getClubReference(id)??ACADEMY_ONLY_CLUB_REFERENCES.find(c=>c.id===id);}
export const getIndependentAcademyOperator=(id:string)=>INDEPENDENT_ACADEMY_OPERATORS.find(x=>x.id===id);
export const GLOBAL_ACADEMY_ADDITIONS:readonly AcademyReference[]=Object.freeze(seeds.map(s=>{
 const t=territory(s.code);
 const club=s.type==='club'?getAcademyClubOperator(s.operatorId):undefined;
 if(s.type==='club'&&(!club||club.associationId!==association(s.code).id))throw Error('Invalid academy club mapping: '+s.id);
 if(s.type==='association'&&s.operatorId!==association(s.code).id)throw Error('Invalid academy federation mapping: '+s.id);
 if(s.type==='independent'&&!getIndependentAcademyOperator(s.operatorId))throw Error('Invalid independent operator: '+s.id);
 return Object.freeze({id:s.id,name:s.name,programme:s.type==='club'?'club-youth':s.type==='association'?'national-association':'independent',operatorType:s.type,operatorId:s.operatorId,clubId:s.type==='club'?s.operatorId:null,associationId:s.type==='association'?s.operatorId:null,territoryId:club?.territoryId??t.id,sexScope:'unknown',ageGroups:null,initialMaleIntake:null,recognition:null,effectiveFrom:null,effectiveTo:null,evidence:'VERIFIED',sourceUrl:s.sourceUrl,checkedOn,sourceNote:s.note??'Official source supports identity and youth-development operator only; no inferred capacity, legal ownership, season roster or quality score.'} satisfies AcademyReference);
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
