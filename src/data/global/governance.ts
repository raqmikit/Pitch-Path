/** GFDB-02: reference-only FIFA membership snapshot. No save or simulation writes. */
export type ConfederationId = 'AFC'|'CAF'|'CONCACAF'|'CONMEBOL'|'OFC'|'UEFA';
export type DataQuality = 'VERIFIED'|'ESTIMATED'|'GENERATED'|'UNKNOWN'|'HISTORICAL';
export const GOVERNANCE_VERSION=1;
export const MEMBERSHIP_CHECK_DATE='2026-12-03';
export const FIFA_SOURCE='https://inside.fifa.com/associations';
export const FIFA_TEAM_SOURCE='https://inside.fifa.com/data-centre/teams';
export const FIFA_GOVERNING_BODY=Object.freeze({id:'fifa',nameEn:'International Federation of Association Football',nameAr:'الاتحاد الدولي لكرة القدم',sourceUrl:FIFA_SOURCE});
const rows=[
 ['AFC','Asian Football Confederation','الاتحاد الآسيوي لكرة القدم','Kuala Lumpur','https://www.the-afc.com'],
 ['CAF','Confederation of African Football','الاتحاد الإفريقي لكرة القدم','6th October City','https://www.cafonline.com'],
 ['CONCACAF','Confederation of North, Central America and Caribbean Association Football','اتحاد أمريكا الشمالية والوسطى والكاريبي لكرة القدم','Miami','https://www.concacaf.com'],
 ['CONMEBOL','South American Football Confederation','اتحاد أمريكا الجنوبية لكرة القدم','Luque','https://www.conmebol.com'],
 ['OFC','Oceania Football Confederation','اتحاد أوقيانوسيا لكرة القدم','Auckland','https://www.oceaniafootball.com'],
 ['UEFA','Union of European Football Associations','الاتحاد الأوروبي لكرة القدم','Nyon','https://www.uefa.com'],
] as const;
export const CONFEDERATIONS=Object.freeze(rows.map(([id,nameEn,nameAr,headquarters,website])=>Object.freeze({id,nameEn,nameAr,headquarters,website,governingBodyId:'fifa' as const,sourceUrl:'https://inside.fifa.com/en/about-fifa/associations/'+id,checkedOn:MEMBERSHIP_CHECK_DATE,foundingDate:null,regulations:null,qualificationRules:null})));
const membershipSeeds: Readonly<Record<ConfederationId,string>>=Object.freeze({
  "AFC": "AFG:Afghanistan|AUS:Australia|BHR:Bahrain|BAN:Bangladesh|BHU:Bhutan|BRU:Brunei Darussalam|CAM:Cambodia|CHN:China PR|TPE:Chinese Taipei|PRK:DPR Korea|GUM:Guam|HKG:Hong Kong, China|IND:India|IDN:Indonesia|IRN:IR Iran|IRQ:Iraq|JPN:Japan|JOR:Jordan|KOR:Korea Republic|KUW:Kuwait|KGZ:Kyrgyz Republic|LAO:Laos|LBN:Lebanon|MAC:Macau, China|MAS:Malaysia|MDV:Maldives|MNG:Mongolia|MYA:Myanmar|NEP:Nepal|OMA:Oman|PAK:Pakistan|PLE:Palestine|PHI:Philippines|QAT:Qatar|KSA:Saudi Arabia|SIN:Singapore|SRI:Sri Lanka|SYR:Syria|TJK:Tajikistan|THA:Thailand|TLS:Timor-Leste|TKM:Turkmenistan|UAE:United Arab Emirates|UZB:Uzbekistan|VIE:Vietnam|YEM:Yemen",
  "CAF": "ALG:Algeria|ANG:Angola|BEN:Benin|BOT:Botswana|BFA:Burkina Faso|BDI:Burundi|CPV:Cabo Verde|CMR:Cameroon|CTA:Central African Republic|CHA:Chad|COM:Comoros|CGO:Congo|COD:Congo DR|CIV:Côte d'Ivoire|DJI:Djibouti|EGY:Egypt|EQG:Equatorial Guinea|ERI:Eritrea|SWZ:Eswatini|ETH:Ethiopia|GAB:Gabon|GHA:Ghana|GUI:Guinea|GNB:Guinea-Bissau|KEN:Kenya|LES:Lesotho|LBR:Liberia|LBY:Libya|MAD:Madagascar|MWI:Malawi|MLI:Mali|MTN:Mauritania|MRI:Mauritius|MAR:Morocco|MOZ:Mozambique|NAM:Namibia|NIG:Niger|NGA:Nigeria|RWA:Rwanda|STP:São Tomé and Príncipe|SEN:Senegal|SEY:Seychelles|SLE:Sierra Leone|SOM:Somalia|RSA:South Africa|SSD:South Sudan|SDN:Sudan|TAN:Tanzania|GAM:The Gambia|TOG:Togo|TUN:Tunisia|UGA:Uganda|ZAM:Zambia|ZIM:Zimbabwe",
  "CONCACAF": "AIA:Anguilla|ATG:Antigua and Barbuda|ARU:Aruba|BAH:Bahamas|BRB:Barbados|BLZ:Belize|BER:Bermuda|VGB:British Virgin Islands|CAN:Canada|CAY:Cayman Islands|CRC:Costa Rica|CUB:Cuba|CUW:Curaçao|DMA:Dominica|DOM:Dominican Republic|SLV:El Salvador|GRN:Grenada|GUA:Guatemala|GUY:Guyana|HAI:Haiti|HON:Honduras|JAM:Jamaica|MEX:Mexico|MSR:Montserrat|NCA:Nicaragua|PAN:Panama|PUR:Puerto Rico|SKN:St Kitts and Nevis|LCA:St Lucia|VIN:St Vincent and the Grenadines|SUR:Suriname|TRI:Trinidad and Tobago|TCA:Turks and Caicos Islands|VIR:US Virgin Islands|USA:USA",
  "CONMEBOL": "ARG:Argentina|BOL:Bolivia|BRA:Brazil|CHI:Chile|COL:Colombia|ECU:Ecuador|PAR:Paraguay|PER:Peru|URU:Uruguay|VEN:Venezuela",
  "OFC": "ASA:American Samoa|COK:Cook Islands|FIJ:Fiji|NCL:New Caledonia|NZL:New Zealand|PNG:Papua New Guinea|SAM:Samoa|SOL:Solomon Islands|TAH:Tahiti|TGA:Tonga|VAN:Vanuatu",
  "UEFA": "ALB:Albania|AND:Andorra|ARM:Armenia|AUT:Austria|AZE:Azerbaijan|BLR:Belarus|BEL:Belgium|BIH:Bosnia and Herzegovina|BUL:Bulgaria|CRO:Croatia|CYP:Cyprus|CZE:Czechia|DEN:Denmark|ENG:England|EST:Estonia|FRO:Faroe Islands|FIN:Finland|FRA:France|GEO:Georgia|GER:Germany|GIB:Gibraltar|GRE:Greece|HUN:Hungary|ISL:Iceland|ISR:Israel|ITA:Italy|KAZ:Kazakhstan|KVX:Kosovo|LVA:Latvia|LIE:Liechtenstein|LTU:Lithuania|LUX:Luxembourg|MLT:Malta|MDA:Moldova|MNE:Montenegro|NED:Netherlands|MKD:North Macedonia|NIR:Northern Ireland|NOR:Norway|POL:Poland|POR:Portugal|IRL:Republic of Ireland|ROU:Romania|RUS:Russia|SMR:San Marino|SCO:Scotland|SRB:Serbia|SVK:Slovakia|SVN:Slovenia|ESP:Spain|SWE:Sweden|SUI:Switzerland|TUR:Türkiye|UKR:Ukraine|WAL:Wales"
});
export interface NationalAssociationReference {
 readonly id:string; readonly fifaCode:string; readonly territoryLabelEn:string;
 readonly confederationId:ConfederationId; readonly fifaMember:true;
 readonly membershipSourceUrl:string; readonly confederationSourceUrl:string; readonly checkedOn:string;
 readonly membershipQuality:'VERIFIED'; readonly fifaCodeQuality:'UNKNOWN'|'VERIFIED';
 readonly profileSourceUrl:string|null; readonly profileCheckedOn:string|null;
 readonly officialName:string|null; readonly nameAr:string|null;
 readonly foundedOn:string|null; readonly joinedFifaOn:string|null;
 readonly territoryId:string|null; readonly website:string|null;
}
// Preserve published IDs even when the external FIFA code changes.
const verifiedProfiles:Readonly<Record<string,{code:string;officialName:string;nameAr:string;website:string;source:string}>>=Object.freeze({
 KVX:{code:'KOS',officialName:'Football Federation of Kosovo',nameAr:'اتحاد كوسوفو لكرة القدم',website:'https://www.ffk-kosova.com',source:'https://inside.fifa.com/associations/KOS'},
 SIN:{code:'SGP',officialName:'Football Association of Singapore',nameAr:'اتحاد سنغافورة لكرة القدم',website:'https://www.fas.org.sg',source:'https://inside.fifa.com/associations/SGP/organisation'},
 GER:{code:'GER',officialName:'German Football Association',nameAr:'الاتحاد الألماني لكرة القدم',website:'https://www.dfb.de',source:'https://inside.fifa.com/associations/GER'},
 ITA:{code:'ITA',officialName:'Italian Football Federation',nameAr:'الاتحاد الإيطالي لكرة القدم',website:'https://www.figc.it',source:'https://inside.fifa.com/associations/ITA'},
});
export const FIFA_ASSOCIATIONS:readonly NationalAssociationReference[]=Object.freeze(
 (Object.keys(membershipSeeds) as ConfederationId[]).flatMap(confederationId=>membershipSeeds[confederationId].split('|').map(seed=>{
 const [legacyCode,territoryLabelEn]=seed.split(':');
 const profile=verifiedProfiles[legacyCode]; const fifaCode=profile?.code??legacyCode;
 return Object.freeze({id:'fa-'+legacyCode.toLowerCase(),fifaCode,territoryLabelEn,confederationId,fifaMember:true as const,membershipSourceUrl:FIFA_SOURCE,confederationSourceUrl:FIFA_TEAM_SOURCE,checkedOn:MEMBERSHIP_CHECK_DATE,membershipQuality:'VERIFIED' as const,fifaCodeQuality:profile?'VERIFIED' as const:'UNKNOWN' as const,profileSourceUrl:profile?.source??null,profileCheckedOn:profile?MEMBERSHIP_CHECK_DATE:null,officialName:profile?.officialName??null,nameAr:profile?.nameAr??null,foundedOn:null,joinedFifaOn:legacyCode==='KVX'?'2016-05-13':null,territoryId:null,website:profile?.website??null});
 })));
const byId=new Map(FIFA_ASSOCIATIONS.map(a=>[a.id,a]));
const byCode=new Map(FIFA_ASSOCIATIONS.map(a=>[a.fifaCode,a]));
export const getAssociation=(id:string):NationalAssociationReference|undefined=>byId.get(id);
export const getAssociationByFifaCode=(code:string):NationalAssociationReference|undefined=>byCode.get(code.trim().toUpperCase());
export const getAssociationByLegacyCode=(code:string):NationalAssociationReference|undefined=>{const key=code.trim().toUpperCase(); return byCode.get(key)??byId.get('fa-'+key.toLowerCase());};
export const getFifaMembers=(id:ConfederationId):readonly NationalAssociationReference[]=>FIFA_ASSOCIATIONS.filter(a=>a.confederationId===id);
// Membership scope deliberately excludes non-FIFA confederation members. No geography inferred.
// Legacy country identifiers remain unchanged. This adapter maps codes, not geopolitical states.
export function associationForLegacyCountry(country:{readonly code:string}):NationalAssociationReference|undefined {
 return getAssociationByLegacyCode(country.code);
}
