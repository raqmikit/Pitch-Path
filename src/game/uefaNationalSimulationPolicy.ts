import access from '../data/global/uefaAccessProvisional2026.json';
import national from '../data/global/uefaNationalRuleInventory2026.json';
import catalog from '../data/global/uefaNationalProvisions2026.json';
import config from '../data/global/uefaNationalSimulationPolicy2026.json';

// User-selected domestic simulation policy. National evidence and UEFA rules remain independent.
export function createNationalSimulationScope(access:typeof import('../data/global/uefaAccessProvisional2026.json').default,national:typeof import('../data/global/uefaNationalRuleInventory2026.json').default,catalog:typeof import('../data/global/uefaNationalProvisions2026.json').default,config:typeof import('../data/global/uefaNationalSimulationPolicy2026.json').default){
 const kinds=["statutes","competition","discipline","licensing","appeals","registration"];
 if(config.version!==1||config.edition!==access.edition||national.season!==config.edition||catalog.version!==1||config.individualRanks.from!==1||config.individualRanks.to!==20||config.sharedRanks.from!==21||config.sharedRanks.to!==55||config.sharedReferenceRank!==21||config.sharedReferenceAssociation!=="fa-cro")throw Error("Invalid national simulation policy");
 const sorted=[...access.rows].sort((a,b)=>a.rank-b.rank);
 if(sorted.length!==55||new Set(sorted.map(r=>r.association)).size!==55||sorted.some((r,i)=>r.rank!==i+1||!national.associationIds.includes(r.association))||national.associationIds.length!==55||new Set(national.associationIds).size!==55||sorted[20].association!==config.sharedReferenceAssociation)throw Error("Invalid pinned UEFA association ranking");
 const mappings=sorted.map(r=>({association:r.association,rank:r.rank,mode:r.rank<=20?"INDIVIDUAL":"SHARED_CROATIA_SIMULATION",referenceAssociation:r.rank<=20?r.association:config.sharedReferenceAssociation,edition:config.edition}));
 const references=[...new Set(mappings.map(r=>r.referenceAssociation))];
 const keys=new Set();
 for(const r of national.records){const key=JSON.stringify([r.association,r.kind,r.season]);if(keys.has(key)||!national.associationIds.includes(r.association)||!kinds.includes(r.kind)||!["verified","partial"].includes(r.status)||!r.source)throw Error("Invalid national rule evidence");keys.add(key);}
 const records=(referenceAssociation:string,kind:string)=>national.records.find(r=>r.association===referenceAssociation&&r.kind===kind&&r.season===config.edition);
 const sourceRows=references.flatMap(referenceAssociation=>kinds.map(kind=>({referenceAssociation,kind,status:records(referenceAssociation,kind)?.status??"missing"})));
 const summary={edition:config.edition,associations:mappings.length,individualAssociations:mappings.filter(r=>r.mode==="INDIVIDUAL").length,sharedAssociations:mappings.filter(r=>r.mode==="SHARED_CROATIA_SIMULATION").length,requiredProfiles:references.length,requiredCategories:sourceRows.length,partial:sourceRows.filter(r=>r.status==="partial").length,verifiedComplete:sourceRows.filter(r=>r.status==="verified").length,missing:sourceRows.filter(r=>r.status==="missing").length,removedResearchCategories:55*kinds.length-sourceRows.length};
 const query=(association:string,kind:string,edition:number)=>{
  if(edition!==config.edition||!kinds.includes(kind))throw Error("Unsupported national rule edition or category");
  const m=mappings.find(r=>r.association===association);if(!m)throw Error("Unknown UEFA association");
  const record=records(m.referenceAssociation,kind);
  const provisions=catalog.rules.filter(r=>r.association===m.referenceAssociation&&r.kind===kind&&r.season===edition);
  return {...m,kind,status:record?.status??"missing",source:record?.source??null,provisions:JSON.parse(JSON.stringify(provisions)),operational:false,officialRuleOfAssociation:m.association===m.referenceAssociation};
 };
 const profile=(association:string,edition:number)=>{
  if(edition!==config.edition)throw Error("Unsupported national rule edition");
  const m=mappings.find(r=>r.association===association);if(!m)throw Error("Unknown UEFA association");
  return {...m,fields:Object.fromEntries(kinds.map(kind=>[kind,query(association,kind,edition)])),operational:false};
 };
 return {summary,mappings,query,profile};
}
const scoped=createNationalSimulationScope(access,national,catalog,config);
export const nationalSimulationScopeSummary=()=>({...scoped.summary});
export const nationalSimulationProfile=(association:string,edition:number)=>scoped.profile(association,edition);
export const nationalSimulationRule=(association:string,kind:string,edition:number)=>scoped.query(association,kind,edition);
