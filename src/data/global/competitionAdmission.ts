/** GFDB-09.3 catalogue admission. Evidence metadata is mandatory; source contents still require human review. */
import type { CompetitionReference } from './competitions';
import { CONFEDERATIONS, getAssociation } from './governance';

// Fixed compatibility snapshot from d0428ee7. Never extend this list to bypass evidence review.
const LEGACY_COMPATIBILITY_IDS:ReadonlySet<string>=new Set(["ar-primera","be-challenger","be-cup","be-national-acff","be-national-vv","be-pro","br-seriea","de-bundesliga","de-bundesliga2","de-dfb-pokal","de-liga3","dz-ligue1","eg-premier","en-championship","en-efl-cup","en-fa-cup","en-league1","en-league2","en-premier","es-copa-del-rey","es-laliga","es-primera-a","es-primera-b","es-segunda","fr-coupe-de-france","fr-ligue1","fr-ligue2","fr-national","gr-cup","gr-gamma-1","gr-gamma-2","gr-gamma-3","gr-gamma-4","gr-gamma-5","gr-gamma-6","gr-super","gr-super2-north","gr-super2-south","it-coppa-italia","it-seriea","it-serieb","it-seriec-a","it-seriec-b","it-seriec-c","jp-j1","ma-botola1","ma-botola2","ma-coupe-du-trone","nl-eerste","nl-eredivisie","nl-knvb","nl-tweede","pt-liga3-a","pt-liga3-b","pt-primeira","pt-segunda","pt-taca","qa-qsl","sa-roshn","sa-yelo","super-belgium","super-england","super-france","super-germany","super-italy","super-netherlands","super-portugal","super-spain","super-turkey","tn-ligue1","tr-cup","tr-first","tr-second-red","tr-second-white","tr-super","us-mls"]);
const GLOBAL_COMPATIBILITY_IDS:ReadonlySet<string>=new Set(["conmebol-u17","conmebol-u20","copa-america","international-friendly","libertadores","recopa","sudamericana","wcq-afc","wcq-caf","wcq-concacaf","wcq-conmebol","wcq-ofc","wcq-uefa"]);
export const RETIRED_UNVERIFIED_COMPETITION_IDS:readonly string[]=Object.freeze(["kp-premier-league","lk-fa-cup","bj-coupe","ai-presidents-cup","cu-campeonato-nacional","jm-challenge-cup","tc-ppl-cup","vi-presidents-cup","kp-fa-cup-top-four"]);
const retired=new Set(RETIRED_UNVERIFIED_COMPETITION_IDS);

function validEvidence(c:CompetitionReference):boolean {
 if(c.evidence!=='VERIFIED'||!c.sourceUrl||!c.checkedOn||!/^\d{4}-\d{2}-\d{2}$/.test(c.checkedOn)) return false;
 try {
  const u=new URL(c.sourceUrl);
  const d=new Date(c.checkedOn+'T00:00:00Z');
  return u.protocol==='https:'&&!!u.hostname&&!u.username&&!u.password&&Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===c.checkedOn;
 } catch { return false; }
}
function compatibility(c:CompetitionReference):boolean {
 return c.evidence==='UNKNOWN'&&(
  c.governingScope==='national'&&c.legacyEngineId===c.id&&LEGACY_COMPATIBILITY_IDS.has(c.id)
  ||c.governingScope!=='national'&&GLOBAL_COMPATIBILITY_IDS.has(c.id)
 );
}
export function inspectCompetitionCatalogue(rows:readonly CompetitionReference[]) {
 const ids=new Set<string>(), errors:string[]=[], compatibilityIds:string[]=[];
 for(const c of rows){
  if(!c.id.trim()||ids.has(c.id)) errors.push('duplicate-or-empty-id:'+c.id);
  ids.add(c.id);
  if(retired.has(c.id)) errors.push('retired-unverified:'+c.id);
  if(!c.nameEn.trim()) errors.push('empty-name:'+c.id);
  if(c.governingScope==='national'&&(!c.governingId||!getAssociation(c.governingId))) errors.push('invalid-association:'+c.id);
  if(c.governingScope==='continental'&&!CONFEDERATIONS.some(x=>x.id===c.governingId)) errors.push('invalid-confederation:'+c.id);
  if(c.governingScope==='international'&&c.governingId!=='fifa') errors.push('invalid-international-organiser:'+c.id);
  if(c.governingScope==='national'&&c.kind==='league'&&(!Number.isInteger(c.tier)||Number(c.tier)<1)) errors.push('invalid-league-tier:'+c.id);
  if(c.governingScope==='national'&&c.kind!=='league'&&c.tier!==null) errors.push('unexpected-tier:'+c.id);
  if(!validEvidence(c)){
   if(compatibility(c)) compatibilityIds.push(c.id);
   else errors.push('missing-verified-evidence:'+c.id);
  }
 }
 for(const c of rows)for(const target of c.qualifiesFor)if(target===c.id||!ids.has(target)) errors.push('invalid-qualification:'+c.id+'->'+target);
 return Object.freeze({ok:errors.length===0,errors:Object.freeze(errors),compatibilityIds:Object.freeze(compatibilityIds),count:rows.length});
}
export function admitCompetitionCatalogue<T extends CompetitionReference>(rows:readonly T[]):readonly T[] {
 const result=inspectCompetitionCatalogue(rows);
 if(!result.ok)throw new Error('Competition catalogue rejected: '+result.errors.join('; '));
 return Object.freeze([...rows]);
}
