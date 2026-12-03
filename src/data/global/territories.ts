/** GFDB-03: independent football territories, not sovereign-state assertions. */
import { FIFA_ASSOCIATIONS, getAssociation, getAssociationByLegacyCode, type DataQuality } from './governance';
export const TERRITORY_SCHEMA_VERSION=1;
export type GeographicRegion='africa'|'asia'|'europe'|'north-america'|'south-america'|'oceania';
export const GEOGRAPHIC_SOURCE='https://unstats.un.org/unsd/methodology/m49/overview/';
export const GEOGRAPHIC_CHECK_DATE='2026-12-03';
const seeds:Readonly<Record<GeographicRegion,string>>=Object.freeze({
  "africa": "ALG:DZ ANG:AO BEN:BJ BOT:BW BFA:BF BDI:BI CPV:CV CMR:CM CTA:CF CHA:TD COM:KM CGO:CG COD:CD CIV:CI DJI:DJ EGY:EG EQG:GQ ERI:ER SWZ:SZ ETH:ET GAB:GA GHA:GH GUI:GN GNB:GW KEN:KE LES:LS LBR:LR LBY:LY MAD:MG MWI:MW MLI:ML MTN:MR MRI:MU MAR:MA MOZ:MZ NAM:NA NIG:NE NGA:NG RWA:RW STP:ST SEN:SN SEY:SC SLE:SL SOM:SO RSA:ZA SSD:SS SDN:SD TAN:TZ GAM:GM TOG:TG TUN:TN UGA:UG ZAM:ZM ZIM:ZW",
  "asia": "AFG:AF ARM:AM AZE:AZ BHR:BH BAN:BD BHU:BT BRU:BN CAM:KH CHN:CN TPE:TW PRK:KP GEO:GE HKG:HK IND:IN IDN:ID IRN:IR IRQ:IQ ISR:IL JPN:JP JOR:JO KAZ:KZ KOR:KR KUW:KW KGZ:KG LAO:LA LBN:LB MAC:MO MAS:MY MDV:MV MNG:MN MYA:MM NEP:NP OMA:OM PAK:PK PLE:PS PHI:PH QAT:QA KSA:SA SGP:SG SRI:LK SYR:SY TJK:TJ THA:TH TLS:TL TKM:TM TUR:TR UAE:AE UZB:UZ VIE:VN YEM:YE CYP:CY",
  "europe": "ALB:AL AND:AD AUT:AT BLR:BY BEL:BE BIH:BA BUL:BG CRO:HR CZE:CZ DEN:DK ENG:- EST:EE FRO:FO FIN:FI FRA:FR GER:DE GIB:GI GRE:GR HUN:HU ISL:IS ITA:IT KOS:- LVA:LV LIE:LI LTU:LT LUX:LU MLT:MT MDA:MD MNE:ME NED:NL MKD:MK NIR:- NOR:NO POL:PL POR:PT IRL:IE ROU:RO RUS:RU SMR:SM SCO:- SRB:RS SVK:SK SVN:SI ESP:ES SWE:SE SUI:CH UKR:UA WAL:-",
  "north-america": "AIA:AI ATG:AG ARU:AW BAH:BS BRB:BB BLZ:BZ BER:BM VGB:VG CAN:CA CAY:KY CRC:CR CUB:CU CUW:CW DMA:DM DOM:DO SLV:SV GRN:GD GUA:GT HAI:HT HON:HN JAM:JM MEX:MX MSR:MS NCA:NI PAN:PA PUR:PR SKN:KN LCA:LC VIN:VC TRI:TT TCA:TC VIR:VI USA:US",
  "south-america": "ARG:AR BOL:BO BRA:BR CHI:CL COL:CO ECU:EC GUY:GY PAR:PY PER:PE SUR:SR URU:UY VEN:VE",
  "oceania": "ASA:AS AUS:AU COK:CK FIJ:FJ GUM:GU NCL:NC NZL:NZ PNG:PG SAM:WS SOL:SB TAH:PF TGA:TO VAN:VU"
});
const mapping=new Map<string,{region:GeographicRegion;isoAlpha2:string|null}>();
for(const [region,entries] of Object.entries(seeds) as [GeographicRegion,string][]) for(const entry of entries.split(' ')){
 const [code,iso]=entry.split(':');
 if(mapping.has(code)) throw new Error('Duplicate geographic mapping '+code);
 mapping.set(code,{region,isoAlpha2:iso==='-'?null:iso});
}
export interface TerritoryReference {
 readonly id:string; readonly nameEn:string; readonly nameAr:string|null; readonly localName:string|null;
 readonly geographicRegion:GeographicRegion; readonly isoAlpha2:string|null;
 readonly isoScope:'exact-area'|'parent-area'|'unassigned';
 readonly geographicQuality:DataQuality; readonly isoQuality:DataQuality;
 readonly sourceUrl:string; readonly referenceDate:string;
 readonly capitalCityId:string|null; readonly currencyCode:string|null; readonly languages:readonly string[]|null;
 readonly timeZones:readonly string[]|null; readonly climate:null; readonly footballDevelopment:null;
}
const arabic:Readonly<Record<string,string>>=Object.freeze({MAR:'المغرب',ALG:'الجزائر',TUN:'تونس',EGY:'مصر',ESP:'إسبانيا',ENG:'إنجلترا',FRA:'فرنسا',GER:'ألمانيا',ITA:'إيطاليا',BRA:'البرازيل',ARG:'الأرجنتين',USA:'الولايات المتحدة',KSA:'السعودية',JPN:'اليابان',QAT:'قطر',GRE:'اليونان',TUR:'تركيا',NED:'هولندا',BEL:'بلجيكا',POR:'البرتغال'});
const territories=FIFA_ASSOCIATIONS.map(a=>{
 const m=mapping.get(a.fifaCode);if(!m)throw new Error('Unmapped FIFA association '+a.id);
 return Object.freeze({id:'territory-'+a.id.slice(3),nameEn:a.territoryLabelEn,nameAr:arabic[a.fifaCode]??null,localName:null,geographicRegion:m.region,isoAlpha2:m.isoAlpha2,isoScope:m.isoAlpha2===null?'unassigned' as const:a.fifaCode==='TAH'?'parent-area' as const:'exact-area' as const,geographicQuality:'UNKNOWN' as const,isoQuality:'UNKNOWN' as const,sourceUrl:GEOGRAPHIC_SOURCE,referenceDate:GEOGRAPHIC_CHECK_DATE,capitalCityId:null,currencyCode:null,languages:null,timeZones:null,climate:null,footballDevelopment:null});
});
export const TERRITORIES:readonly TerritoryReference[]=Object.freeze(territories);
// Separate relationship table, no modification to the governance snapshot or legacy IDs.
export const ASSOCIATION_TERRITORIES=Object.freeze(FIFA_ASSOCIATIONS.map(a=>Object.freeze({associationId:a.id,territoryId:'territory-'+a.id.slice(3)})));
const byId=new Map(TERRITORIES.map(t=>[t.id,t]));
const territoryByAssociation=new Map(ASSOCIATION_TERRITORIES.map(t=>[t.associationId,t.territoryId]));
export const getTerritory=(id:string)=>byId.get(id);
export function territoryForAssociation(associationId:string):TerritoryReference|undefined{
 if(!getAssociation(associationId))return undefined;
 const id=territoryByAssociation.get(associationId);return id?getTerritory(id):undefined;
}
export function territoryForLegacyCountry(country:{readonly code:string}):TerritoryReference|undefined {
 const a=getAssociationByLegacyCode(country.code);return a?territoryForAssociation(a.id):undefined;
}
export const territoriesInRegion=(region:GeographicRegion)=>TERRITORIES.filter(t=>t.geographicRegion===region);
