/** Europe Release Gate: dependency-free JSON preflight, not a TypeScript/runtime certification. */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
function checkRelease(v,a,u,raw){
 const check=(condition,message)=>{if(!condition)throw Error(message);};
 const canonical=id=>id==="hr-dinamo-zagreb"?"ref-club-hr-dinamo-zagreb":id;
 const association=code=>code==="KOS"?"fa-kvx":"fa-"+code.toLowerCase();
 const tuple=t=>JSON.stringify([t.id,t.competition,t.edition,t.tier,t.parent]);
 const fp=s=>{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h.toString(16).padStart(8,"0");};
 const all=[],overlay=new Map(),legacyPairs=[],hashes=[];
 check(v.snapshots.length===17&&raw.length===17,"Expected 17 source snapshots");
 check(a.associations.length===55&&new Set(a.associations.map(t=>t.associationId)).size===55,"Association inventory");
 for(let i=0;i<raw.length;i++){
  const j=raw[i],expected=v.snapshots[i],rows=[];
  for(const l of j.leagues){
   const organizer=l.associationId??association(l.organizerFifaCode);
   check(l.expectedTeams===undefined||l.teams.length===l.expectedTeams,"Roster count "+l.competitionId);
   for(const t of l.teams){
    const row={id:canonical(t.id),competition:l.competitionId,edition:l.edition??j.edition,tier:l.tier,parent:canonical(t.parentClubId??null),organizer,association:t.associationFifaCode?association(t.associationFifaCode):organizer,historical:t.participationStatus==="EXPELLED",newRef:t.newReference!==false};
    check(row.edition==="2026"||row.edition==="2026/27","Season "+row.id);
    check(row.association===organizer||(row.id==="li-vaduz"&&row.association==="fa-lie"&&organizer==="fa-sui"),"Cross association "+row.id);
    rows.push(row);
    if(row.parent&&!row.newRef)legacyPairs.push([row.id,row.parent]);
   }
  }
  const hash=fp(rows.map(tuple).sort().join("\n"));hashes.push({file:expected.file,hash,rows:rows.length});
  check(hash===expected.fingerprint&&rows.length===expected.rows&&j.leagues.length===expected.groups,"Snapshot "+expected.file);
  check(rows.filter(t=>t.parent).length===expected.reserves&&rows.filter(t=>t.parent&&t.tier<=2).length===expected.top2Reserves,"Reserves "+expected.file);
  for(const [key,id] of Object.entries(j.uefaMappings??{})){check(!overlay.has(key),"Repeated UEFA overlay "+key);overlay.set(key,id);}
  all.push(...rows);
 }
 const byId=new Map(all.map(t=>[t.id,t]));
 check(all.length===1991&&byId.size===all.length&&new Set(all.map(t=>JSON.stringify([t.id,t.edition]))).size===all.length,"Global seasonal identity uniqueness");
 const groups=new Map();
 for(const t of all){
  const key=JSON.stringify([t.competition,t.edition]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(t);
  if(t.parent){const p=byId.get(t.parent);check(p&&!p.parent&&p.id!==t.id&&p.edition===t.edition&&p.association===t.association,"Reserve parent "+t.id);}
 }
 const top=all.filter(t=>t.tier<=2),topKeys=new Set(top.map(t=>JSON.stringify([t.competition,t.edition])));
 for(const assoc of a.associations)for(const g of assoc.groups){
  const key=JSON.stringify([g.competitionId,assoc.edition]),rows=groups.get(key);
  check(rows&&topKeys.delete(key)&&rows.length===g.expectedEntries&&rows.every(t=>t.organizer===assoc.associationId&&t.tier===g.tier)&&rows.filter(t=>t.historical).length===g.historicalEntries,"Audit group "+key);
 }
 check(!topKeys.size&&groups.size===137&&top.length===1557&&top.filter(t=>t.tier===1).length===735&&top.filter(t=>t.tier===2).length===822,"Group totals");
 check(all.filter(t=>t.historical).length===1&&byId.get("lt-riteriai")?.historical,"Historical participant");
 check(all.filter(t=>t.parent).length===91&&top.filter(t=>t.parent).length===68,"Reserve totals");
 check(JSON.stringify(legacyPairs.map(t=>JSON.stringify(t)).sort())===JSON.stringify(v.legacyReserveReferenceCorrections.map(t=>JSON.stringify([t.clubId,t.parentClubId])).sort())&&legacyPairs.length===29,"Legacy reserve pairs");
 const newReferences=all.filter(t=>t.newRef).length;
 check(newReferences===1343&&newReferences+v.baseline.engineClubs===v.baseline.clubReferences&&all.length+v.baseline.engineClubs===v.baseline.memberships,"Reference and membership arithmetic");
 const canonicalIds=new Set(),keys=new Set();
 for(const c of u.clubs){
  const mapped=overlay.get(c.key),id=mapped??c.referenceClubId,row=byId.get(id);
  check(!keys.has(c.key)&&id&&row&&!canonicalIds.has(id)&&row.association===association(c.associationCode),"UEFA identity "+c.key);
  if(mapped)check(c.matchStatus==="MISSING_PRIMARY_REFERENCE"||(c.matchStatus==="ACADEMY_ONLY"&&c.academyOperatorId===id),"UEFA overlay conflict "+c.key);
  else check(c.matchStatus==="PRIMARY_REFERENCE","Missing UEFA mapping "+c.key);
  keys.add(c.key);canonicalIds.add(id);
 }
 check(keys.size===237&&overlay.size===164&&[...overlay.keys()].every(k=>keys.has(k)),"UEFA mapping totals");
 const phase=new Set(),seen=new Set(),counts={};let competitionRows=0;
 for(const c of u.competitions){
  const own=new Set();
  for(const g of c.groups){
   if(g.stage==="LEAGUE_PHASE")check(g.participantKeys.length===36,"League phase size "+c.competitionId);
   for(const key of g.participantKeys){
    check(keys.has(key)&&!own.has(key),"UEFA stage "+key);own.add(key);seen.add(key);
    if(g.stage==="LEAGUE_PHASE"){check(!phase.has(key),"Repeated league phase "+key);phase.add(key);}
   }
  }
  counts[c.competitionId]=own.size;competitionRows+=own.size;
 }
 check(phase.size===108&&seen.size===237&&competitionRows===322&&counts.ucl===81&&counts.europa===76&&counts.conference===165,"UEFA stage totals");
 const digest=fp(all.map(tuple).sort().join("\n"));check(digest==="fcb6747a","Global tuple fingerprint");
 return {status:"STATIC_DATA_PASS",snapshots:hashes.length,rows:all.length,groups:groups.size,top2:top.length,top2Groups:109,reserves:91,legacyPairs:legacyPairs.length,newReferences,referenceTotal:v.baseline.clubReferences,membershipTotal:v.baseline.memberships,uefa:{unique:keys.size,leaguePhase:phase.size,competitionRows,overlays:overlay.size},fingerprint:digest,hashes};
}
module.exports={checkRelease};
if(require.main===module){
 const root=path.join(__dirname,'..','src','data','global');
 const read=file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
 const validation=read('europeFinalValidation2026.json');
 const result=checkRelease(validation,read('europeFinalAudit2026.json'),read('uefa2026ParticipantInventory.json'),validation.snapshots.map(s=>read(s.file)));
 console.log(JSON.stringify(result,null,2));
 console.log('STATIC DATA PASS only. TypeScript, full regression, build and source limitations remain separate release requirements.');
}
