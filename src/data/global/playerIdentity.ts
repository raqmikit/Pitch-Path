/** GFDB-06: explicit verified identity crosswalk; never infer identity from names alone. */
type Profile = {readonly id:string;readonly nameEn:string;readonly nameAr:string;readonly birthDate:string;readonly sex:'male';readonly sourceUrl:string;readonly checkedOn:string;readonly quality:'VERIFIED';readonly legacyAliases:readonly string[]};
const profiles:Profile[]=[
 {id:'player-000001',nameEn:'Lamine Yamal',nameAr:'لامين يامال',birthDate:'2007-07-13',sex:'male',sourceUrl:'https://www.fcbarcelona.com/en/football/first-team/players/129404',checkedOn:'2026-12-03',quality:'VERIFIED',legacyAliases:['es-barcelona-real-8','tr-yamal']},
 {id:'player-000002',nameEn:'Achraf Hakimi',nameAr:'أشرف حكيمي',birthDate:'1998-11-04',sex:'male',sourceUrl:'https://www.psg.fr/en/players/achraf-hakimi',checkedOn:'2026-12-03',quality:'VERIFIED',legacyAliases:['fr-psg-real-1','tr-hakimi']},
 {id:'player-000003',nameEn:'Jude Bellingham',nameAr:'جود بيلينغهام',birthDate:'2003-06-29',sex:'male',sourceUrl:'https://www.realmadrid.com/en-US/news/football/first-team/latest-news/bellingham-cumple-23-anos-29-06-2026',checkedOn:'2026-12-03',quality:'VERIFIED',legacyAliases:['es-realmadrid-real-4']}
];
export const VERIFIED_PLAYER_PROFILES:readonly Profile[]=Object.freeze(profiles.map(p=>Object.freeze({...p,legacyAliases:Object.freeze([...p.legacyAliases])})));
const aliases=new Map(VERIFIED_PLAYER_PROFILES.flatMap(p=>p.legacyAliases.map(a=>[a,p] as const)));
const byId=new Map(VERIFIED_PLAYER_PROFILES.map(p=>[p.id,p]));
export const getVerifiedPlayer=(id:string)=>byId.get(id);
export function verifiedIdentityForLegacy(row:{readonly id:string;readonly name:string}):Profile|undefined{
 // Old signed-tr-...-season IDs remain valid. Guard both ID and original spelling.
 const id=row.id.replace(/^signed-(tr-.+)-[1-9][0-9]*$/,'$1');
 const p=aliases.get(id)??byId.get(id);
 return p&&(row.name===p.nameAr||row.name===p.nameEn)?p:undefined;
}
export function hasVerifiedDuplicate(squad:readonly {readonly id:string;readonly name:string}[],target:{readonly id:string;readonly name:string}):boolean{
 const p=verifiedIdentityForLegacy(target);
 return !!p&&squad.some(row=>verifiedIdentityForLegacy(row)?.id===p.id);
}
