/** GFDB-04: reference catalogue. This module never schedules fixtures or changes saved careers. */
import {WORLD_COUNTRIES,WORLD_LEAGUES,DOMESTIC_CUPS_CATALOG} from '../worldDatabase';
import {SUPER_CUP_RULES} from '../../game/superCupEngine';
import {leagueRules} from '../../game/leagueRulesEngine';
import {FIFA_ASSOCIATIONS,getAssociation,associationForLegacyCountry,type ConfederationId,type DataQuality} from './governance';
import {OFFICIAL_DOMESTIC_SEEDS,LEGACY_IDENTITY_SOURCES,LEGACY_REFERENCE_NAMES} from './officialDomesticSeeds';
export type CompetitionKind='league'|'national-cup'|'league-cup'|'super-cup'|'continental-club'|'international-club'|'national-team'|'qualification'|'friendly'|'regional'|'youth-club';
export type AgeCategory='senior'|'olympic'|'u23'|'u21'|'u20'|'u19'|'u17'|'u16'|'u15';
export interface CompetitionReference {
 readonly id:string;readonly nameEn:string;readonly nameAr:string|null;readonly sex:'male';readonly category:AgeCategory;
 readonly kind:CompetitionKind;readonly governingScope:'national'|'continental'|'international';readonly governingId:string|null;
 readonly territoryIdLegacy:string|null;readonly tier:number|null;readonly legacyEngineId:string|null;
 readonly evidence:DataQuality;readonly sourceUrl:string|null;readonly checkedOn:string|null;
 readonly qualifiesFor:readonly string[];
}
const legacyCountries=new Map(WORLD_COUNTRIES.map(c=>[c.id,c]));
const associationId=(countryId:string)=>{const c=legacyCountries.get(countryId);return c?associationForLegacyCountry(c)?.id??null:null;};
function domestic(id:string,nameEn:string,nameAr:string|null,country:string,kind:CompetitionKind,tier:number|null=null):CompetitionReference{
 return Object.freeze({id,nameEn:LEGACY_REFERENCE_NAMES[id]??nameEn,nameAr,sex:'male',category:'senior',kind,governingScope:'national',governingId:associationId(country),territoryIdLegacy:country,tier,legacyEngineId:id,evidence:LEGACY_IDENTITY_SOURCES[id]?'VERIFIED':'UNKNOWN',sourceUrl:LEGACY_IDENTITY_SOURCES[id]??null,checkedOn:LEGACY_IDENTITY_SOURCES[id]?'2026-12-05':null,qualifiesFor:Object.freeze([])});
}
export const DOMESTIC_LEAGUE_REFERENCES=Object.freeze(WORLD_LEAGUES.map(l=>domestic(l.id,l.officialName,l.nameAr,l.countryId,'league',l.tier)));
export const DOMESTIC_CUP_REFERENCES=Object.freeze(DOMESTIC_CUPS_CATALOG.map(c=>domestic(c.id,c.officialName,c.nameAr,c.countryId,c.id==='en-efl-cup'?'league-cup':'national-cup')));
export const DOMESTIC_SUPER_CUP_REFERENCES=Object.freeze(Object.entries(SUPER_CUP_RULES).map(([country,r])=>domestic('super-'+country,r.name,null,country,'super-cup')));
const sources={
 UEFA:'https://www.uefa.com/running-competitions/our-competitions/national-teams/',
 UEFAclub:'https://www.uefa.com/uefachampionsleague/news/02a8-216eb10b789e-0768c05cf31b-1000--champions-league-europa-league-and-conference-league-leag/',
 CAF:'https://www.cafonline.com/en/competitions/caf-competitions/',
 CAFreg:'https://www.cafonline.com/inside-caf/about-us/official-documents/competitions-regulations/',
 AFC:'https://www.the-afc.com/en/more/all_competitions.html',
 CONCACAF:'https://www.concacaf.com/inside-concacaf/official-documents/tournament-regulations',
 OFC:'https://www.oceaniafootball.com/competitions/',
 CONMEBOL:'https://www.conmebol.com/',
 FIFA:'https://www.fifa.com/en/tournaments/mens',
 Olympics:'https://www.fifa.com/en/articles/mens-olympic-football-tournament-paris-2024-dates-stadiums-cities-qualifiers-qualified-teams-format'
} as const;
type Organiser='fifa'|ConfederationId;
type Seed=readonly [id:string,name:string,kind:CompetitionKind,organiser:Organiser,category:AgeCategory,source:keyof typeof sources,legacyEngineId?:string];
const seeds:readonly Seed[]=[
 ['ucl','UEFA Champions League','continental-club','UEFA','senior','UEFAclub','ucl'],
 ['europa','UEFA Europa League','continental-club','UEFA','senior','UEFAclub','europa'],
 ['conference','UEFA Conference League','continental-club','UEFA','senior','UEFAclub','conference'],
 ['uefa-super-cup','UEFA Super Cup','super-cup','UEFA','senior','UEFA'],
 ['uefa-youth-league','UEFA Youth League','youth-club','UEFA','u19','UEFA'],
 ['uefa-euro','UEFA EURO','national-team','UEFA','senior','UEFA'],
 ['uefa-nations-league','UEFA Nations League','national-team','UEFA','senior','UEFA'],
 ['uefa-u21','UEFA European Under-21 Championship','national-team','UEFA','u21','UEFA'],
 ['uefa-u19','UEFA European Under-19 Championship','national-team','UEFA','u19','UEFA'],
 ['uefa-u17','UEFA European Under-17 Championship','national-team','UEFA','u17','UEFA'],
 ['caf-champions-league','CAF Champions League','continental-club','CAF','senior','CAF'],
 ['caf-confederation-cup','CAF Confederation Cup','continental-club','CAF','senior','CAF'],
 ['caf-super-cup','CAF Super Cup','super-cup','CAF','senior','CAF'],
 ['caf-afcon','Africa Cup of Nations','national-team','CAF','senior','CAFreg'],
 ['caf-chan','African Nations Championship','national-team','CAF','senior','CAFreg'],
 ['caf-u23','U-23 Africa Cup of Nations','national-team','CAF','u23','CAFreg'],
 ['caf-u20','U-20 Africa Cup of Nations','national-team','CAF','u20','CAFreg'],
 ['caf-u17','U-17 Africa Cup of Nations','national-team','CAF','u17','CAFreg'],
 ['afc-elite','AFC Champions League Elite','continental-club','AFC','senior','AFC'],
 ['afc-two','AFC Champions League Two','continental-club','AFC','senior','AFC'],
 ['afc-challenge','AFC Challenge League','continental-club','AFC','senior','AFC'],
 ['afc-asian-cup','AFC Asian Cup','national-team','AFC','senior','AFC'],
 ['afc-u23','AFC U23 Asian Cup','national-team','AFC','u23','AFC'],
 ['afc-u20','AFC U20 Asian Cup','national-team','AFC','u20','AFC'],
 ['afc-u17','AFC U17 Asian Cup','national-team','AFC','u17','AFC'],
 ['libertadores','CONMEBOL Libertadores','continental-club','CONMEBOL','senior','CONMEBOL'],
 ['sudamericana','CONMEBOL Sudamericana','continental-club','CONMEBOL','senior','CONMEBOL'],
 ['recopa','CONMEBOL Recopa','super-cup','CONMEBOL','senior','CONMEBOL'],
 ['copa-america','CONMEBOL Copa América','national-team','CONMEBOL','senior','CONMEBOL'],
 ['conmebol-u20','CONMEBOL Sub20','national-team','CONMEBOL','u20','CONMEBOL'],
 ['conmebol-u17','CONMEBOL Sub17','national-team','CONMEBOL','u17','CONMEBOL'],
 ['concacaf-champions-cup','Concacaf Champions Cup','continental-club','CONCACAF','senior','CONCACAF'],
 ['concacaf-central-american-cup','Concacaf Central American Cup','regional','CONCACAF','senior','CONCACAF'],
 ['concacaf-caribbean-cup','Concacaf Caribbean Cup','regional','CONCACAF','senior','CONCACAF'],
 ['concacaf-gold-cup','Concacaf Gold Cup','national-team','CONCACAF','senior','CONCACAF'],
 ['concacaf-nations-league','Concacaf Nations League','national-team','CONCACAF','senior','CONCACAF'],
 ['concacaf-u20','Concacaf Under-20 Championship','national-team','CONCACAF','u20','CONCACAF'],
 ['concacaf-u17-qualifiers','Concacaf Under-17 Qualifiers','qualification','CONCACAF','u17','CONCACAF'],
 ['concacaf-u15','Concacaf Boys Under-15 Championship','national-team','CONCACAF','u15','CONCACAF'],
 ['ofc-champions-league','OFC Men’s Champions League','continental-club','OFC','senior','OFC'],
 ['ofc-pro-league','OFC Pro League','continental-club','OFC','senior','OFC'],
 ['ofc-nations-cup','OFC Men’s Nations Cup','national-team','OFC','senior','OFC'],
 ['ofc-olympic-qualifiers','OFC Men’s Olympic Qualifier','qualification','OFC','olympic','OFC'],
 ['ofc-u19','OFC U-19 Men’s Championship','national-team','OFC','u19','OFC'],
 ['ofc-u16','OFC U-16 Men’s Championship','national-team','OFC','u16','OFC'],
 ['fifa-club-world-cup','FIFA Club World Cup','international-club','fifa','senior','FIFA'],
 ['fifa-intercontinental-cup','FIFA Intercontinental Cup','international-club','fifa','senior','FIFA'],
 ['fifa-world-cup','FIFA World Cup','national-team','fifa','senior','FIFA'],
 ['fifa-u20-world-cup','FIFA U-20 World Cup','national-team','fifa','u20','FIFA'],
 ['fifa-u17-world-cup','FIFA U-17 World Cup','national-team','fifa','u17','FIFA'],
 ['fifa-arab-cup','FIFA Arab Cup','regional','fifa','senior','FIFA'],
 ['mens-olympic-football','Men’s Olympic Football Tournament','national-team','fifa','olympic','Olympics'],
 ['international-friendly','Men’s international friendly matches','friendly','fifa','senior','FIFA']
];
const links:Readonly<Record<string,readonly string[]>>=Object.freeze({'ofc-olympic-qualifiers':['mens-olympic-football']});
export const GLOBAL_COMPETITION_REFERENCES=Object.freeze([
 ...seeds.map(([id,nameEn,kind,governingId,category,source,legacyEngineId])=>Object.freeze({id,nameEn,nameAr:null,sex:'male' as const,category,kind,governingScope:governingId==='fifa'?'international' as const:'continental' as const,governingId,territoryIdLegacy:null,tier:null,legacyEngineId:legacyEngineId??null,evidence:(source==='CONMEBOL'||kind==='friendly'?'UNKNOWN':'VERIFIED') as DataQuality,sourceUrl:sources[source],checkedOn:'2026-12-03',qualifiesFor:Object.freeze([...(links[id]??[])])})),
 ...(['AFC','CAF','CONCACAF','CONMEBOL','OFC','UEFA'] as const).map(governingId=>Object.freeze({id:'wcq-'+governingId.toLowerCase(),nameEn:'FIFA World Cup qualifying — '+governingId,nameAr:null,sex:'male' as const,category:'senior' as const,kind:'qualification' as const,governingScope:'continental' as const,governingId,territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:'UNKNOWN' as const,sourceUrl:sources.FIFA,checkedOn:'2026-12-03',qualifiesFor:Object.freeze(['fifa-world-cup'])}))
] satisfies readonly CompetitionReference[]);
export const OFFICIAL_DOMESTIC_REFERENCES:readonly CompetitionReference[]=Object.freeze(OFFICIAL_DOMESTIC_SEEDS.map(([id,code,nameEn,tier,sourceUrl])=>Object.freeze({id,nameEn,nameAr:null,sex:'male' as const,category:'senior' as const,kind:tier===null?'national-cup' as const:'league' as const,governingScope:'national' as const,governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode===code)?.id??null,territoryIdLegacy:null,tier,legacyEngineId:null,evidence:'VERIFIED' as const,sourceUrl,checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])})));
// Additional real cups: pending direct evidence and league cup are kept separate from official national slot seeds.
export const PRIORITY_3B_ADDITIONAL_REFERENCES:readonly CompetitionReference[]=Object.freeze([
 Object.freeze({id:'jm-challenge-cup',nameEn:'Popeyes Challenge Cup',nameAr:null,sex:'male',category:'senior',kind:'national-cup',governingScope:'national',governingId:'fa-jam',territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:'UNKNOWN',sourceUrl:"https://jamaica-gleaner.com/article/20260514/challenge-cup-sets-stage-revival-community-football",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const),
 Object.freeze({id:'bo-copa-division-profesional',nameEn:'Copa de la División Profesional (Copa Paceña)',nameAr:null,sex:'male',category:'senior',kind:'league-cup',governingScope:'national',governingId:'fa-bol',territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:'VERIFIED',sourceUrl:'https://fbf.com.bo/copa-pacena-2026/',checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const)
]);
// Additional sourced or pending-evidence competitions; do not inflate national-cup coverage.
export const PRIORITY_3C_ADDITIONAL_REFERENCES:readonly CompetitionReference[]=Object.freeze([
 Object.freeze({id:'bj-coupe',nameEn:'Coupe du Bénin',nameAr:null,sex:'male',category:'senior',kind:'national-cup',governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==='BEN')?.id??null,territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:'UNKNOWN',sourceUrl:"https://www.benin-sports.com/football-fbf-voici-les-dates-de-reprise-des-competitions-pour-la-saison-2026-2027/",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const),
 Object.freeze({id:'ps-thousand-martyrs-cup',nameEn:'Thousand Martyrs Cup',nameAr:'كأس الألف شهيد',sex:'male',category:'senior',kind:'regional',governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==='PLE')?.id??null,territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:'VERIFIED',sourceUrl:"https://www.pfa.ps/news/7114.html",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const)
]);
// A real league cup is retained as an extra and not counted as a national cup.
export const PRIORITY_3D_ADDITIONAL_REFERENCES:readonly CompetitionReference[]=Object.freeze([
 Object.freeze({id:'id-ileague-cup',nameEn:'I.League Cup',nameAr:null,sex:'male',category:'senior',kind:'league-cup',governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==='IDN')?.id??null,territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:'VERIFIED',sourceUrl:"https://www.ileague.id/press/detail/i-league-cup-2026-27-bergulir-semangat-baru-sepak-bola-indonesia",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const)
]);
// Real extra cups and pending-evidence league; no promotion or playable engine inferred.
export const PRIORITY_3E_ADDITIONAL_REFERENCES:readonly CompetitionReference[]=Object.freeze([
 Object.freeze({id:"kp-premier-league",nameEn:"DPRK Premier Football League",nameAr:null,sex:'male',category:'senior',kind:"league",governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==="PRK")?.id??null,territoryIdLegacy:null,tier:1,legacyEngineId:null,evidence:"UNKNOWN",sourceUrl:"https://koreanewsservice.com/en-news/2025-2026-dprk-premier-football-leagues-kick-off/",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const),
 Object.freeze({id:"kp-fa-cup-top-four",nameEn:"DPRK FA Cup",nameAr:null,sex:'male',category:'senior',kind:"league-cup",governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==="PRK")?.id??null,territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:"UNKNOWN",sourceUrl:"https://koreanewsservice.com/en-news/fa-cup-tournament-closes-in-dprk/",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const),
 Object.freeze({id:"zw-chibuku-super-cup",nameEn:"Chibuku Super Cup",nameAr:null,sex:'male',category:'senior',kind:"league-cup",governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==="ZIM")?.id??null,territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:"VERIFIED",sourceUrl:"https://psl.axiom.co.zw/articles/hardrock-thrash-highlanders-clinch-2026-chibuku-super-cup-trophy",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const),
 Object.freeze({id:"do-copa-ldf",nameEn:"Copa de la Liga Dominicana de Fútbol",nameAr:null,sex:'male',category:'senior',kind:"league-cup",governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==="DOM")?.id??null,territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:"VERIFIED",sourceUrl:"https://www.concacaf.com/competitions/caribbean-cup/news/qualified-teams-confirmed-for-2026-caribbean-cup",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const),
 Object.freeze({id:"gy-elite-league-cup",nameEn:"Elite League Cup",nameAr:null,sex:'male',category:'senior',kind:"league-cup",governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==="GUY")?.id??null,territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:"VERIFIED",sourceUrl:"https://www.guyanafootball.org/elite-league-cup-launch/",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const)
]);
// Real extra competitions do not inflate national club cup coverage.
export const PRIORITY_3F_ADDITIONAL_REFERENCES:readonly CompetitionReference[]=Object.freeze([
 Object.freeze({id:"in-aiff-super-cup",nameEn:"AIFF Super Cup",nameAr:null,sex:'male',category:'senior',kind:"league-cup",governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==="IND")?.id??null,territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:'VERIFIED',sourceUrl:"https://www.the-aiff.com/competitions/super-cup",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const),
 Object.freeze({id:"ls-nedbank8",nameEn:"Nedbank 8",nameAr:null,sex:'male',category:'senior',kind:"league-cup",governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==="LES")?.id??null,territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:'VERIFIED',sourceUrl:"https://lefa.co.ls/?p=4089",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const),
 Object.freeze({id:"sb-solomon-cup",nameEn:"Solomon Cup",nameAr:null,sex:'male',category:'senior',kind:"regional",governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==="SOL")?.id??null,territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:'VERIFIED',sourceUrl:"https://www.siff.com.sb/solrais-company-ltd-signs-on-as-official-rice-sponsor-for-solomon-cup-2026.htm",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const)
]);
// Secondary-evidence identity only; not a verified or playable reference.
export const PRIORITY_3G_ADDITIONAL_REFERENCES:readonly CompetitionReference[]=Object.freeze([
 Object.freeze({id:'cu-campeonato-nacional',nameEn:'Campeonato Nacional de Liga',nameAr:null,sex:'male',category:'senior',kind:'league',governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==='CUB')?.id??null,territoryIdLegacy:null,tier:1,legacyEngineId:null,evidence:'UNKNOWN',sourceUrl:"https://www.rsssf.org/tablesc/cuba2025.html",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const)
]);
// Secondary-evidence identity only; not a verified or playable reference.
export const PRIORITY_3H_ADDITIONAL_REFERENCES:readonly CompetitionReference[]=Object.freeze([
 Object.freeze({id:'lk-fa-cup',nameEn:'Sri Lanka FA Cup',nameAr:null,sex:'male',category:'senior',kind:'national-cup',governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==='SRI')?.id??null,territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:'UNKNOWN',sourceUrl:"https://www.dailymirror.lk/print/sports/FFSL-to-revive-FA-Cup-after-five-year-gap/323-341140",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const)
]);
export const PRIORITY_3I_ADDITIONAL_REFERENCES:readonly CompetitionReference[]=Object.freeze([
 Object.freeze({id:"tc-ppl-cup",nameEn:"PPL Cup",nameAr:null,sex:'male',category:'senior',kind:'national-cup',governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==="TCA")?.id??null,territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:'UNKNOWN',sourceUrl:"https://www.rsssf.org/tablest/turkscaicos2026.html",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const),
 Object.freeze({id:"vi-presidents-cup",nameEn:"USVISF President's Cup",nameAr:null,sex:'male',category:'senior',kind:'national-cup',governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==="VIR")?.id??null,territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:'UNKNOWN',sourceUrl:"https://rsssf.org/tablesu/usamaagd2025.html",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const),
 Object.freeze({id:"ai-presidents-cup",nameEn:"AFA President's Cup",nameAr:null,sex:'male',category:'senior',kind:'national-cup',governingScope:'national',governingId:FIFA_ASSOCIATIONS.find(a=>a.fifaCode==="AIA")?.id??null,territoryIdLegacy:null,tier:null,legacyEngineId:null,evidence:'UNKNOWN',sourceUrl:"https://www.rsssf.org/tablesa/anguilla2026.html",checkedOn:'2026-12-05',qualifiesFor:Object.freeze([])} as const)
]);
export const COMPETITION_REFERENCES:readonly CompetitionReference[]=Object.freeze([...DOMESTIC_LEAGUE_REFERENCES,...DOMESTIC_CUP_REFERENCES,...DOMESTIC_SUPER_CUP_REFERENCES,...OFFICIAL_DOMESTIC_REFERENCES,...PRIORITY_3B_ADDITIONAL_REFERENCES,...PRIORITY_3C_ADDITIONAL_REFERENCES,...PRIORITY_3D_ADDITIONAL_REFERENCES,...PRIORITY_3E_ADDITIONAL_REFERENCES,...PRIORITY_3F_ADDITIONAL_REFERENCES,...PRIORITY_3G_ADDITIONAL_REFERENCES,...PRIORITY_3H_ADDITIONAL_REFERENCES,...PRIORITY_3I_ADDITIONAL_REFERENCES,...GLOBAL_COMPETITION_REFERENCES]);
const byId=new Map(COMPETITION_REFERENCES.map(c=>[c.id,c]));
export const getCompetition=(id:string)=>byId.get(id);
export const competitionsForAssociation=(id:string)=>getAssociation(id)?COMPETITION_REFERENCES.filter(c=>c.governingScope==='national'&&c.governingId===id):[];
export const competitionsForConfederation=(id:ConfederationId)=>COMPETITION_REFERENCES.filter(c=>c.governingScope==='continental'&&c.governingId===id);
// Legacy simulation rules remain a separate, explicitly non-official projection.
export const getLegacyLeagueSimulationRules=(id:string)=>{const l=WORLD_LEAGUES.find(x=>x.id===id);return l?Object.freeze({...leagueRules(l.countryId)}):undefined;};
