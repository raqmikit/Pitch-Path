// England Trophy 2026/27 simulation replay; no live career activation.
function validDate(d){return typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+"T00:00:00Z").toISOString().slice(0,10)===d;}
export function replayEnglandTrophy(snapshot, groupDates, asOf, scores=[], draws=[], quarterPolicy=null){
 if(snapshot.edition!==2026||snapshot.competitionId!=="en-efl-trophy"||!validDate(asOf)||groupDates.length!==3||groupDates.some((d,i)=>!validDate(d)||d<"2026-09-01"||d>="2026-12-01"||(i>0&&d<=groupDates[i-1])))throw Error("Invalid Trophy edition or group windows");
 if(snapshot.groups.length!==16||new Set(snapshot.groups.map(g=>g.id)).size!==16||snapshot.groups.filter(g=>g.id.startsWith("north-")).length!==8||snapshot.groups.filter(g=>g.id.startsWith("south-")).length!==8)throw Error("Invalid Trophy groups");
 const entrants=new Map(),fixtures=[],used=new Set(),usedDraws=new Set(),byScore=new Map(scores.map(s=>[s.id,s])),byDraw=new Map(draws.map(d=>[d.stage,d]));
 if(byScore.size!==scores.length||byDraw.size!==draws.length)throw Error("Duplicate Trophy record");
 const nonneg=n=>Number.isSafeInteger(n)&&n>=0;
 const pen=p=>Array.isArray(p)&&p.length===2&&p.every(nonneg)&&p[0]!==p[1];
 const pair=(a,b)=>JSON.stringify([a,b].sort());
 const add=(id,stage,home,away,date,groupId=null)=>({id,stage,home,away,date,groupId,neutral:stage==="final",extraTimeAllowed:stage==="final"});
 const apply=f=>{
  fixtures.push(f);const s=byScore.get(f.id);if(!s)return null;used.add(f.id);
  if(s.home!==f.home||s.away!==f.away||s.date!==f.date||f.date>asOf||!nonneg(s.homeGoals)||!nonneg(s.awayGoals))throw Error("Invalid or future Trophy score");
  let h=s.homeGoals,a=s.awayGoals;
  if(f.extraTimeAllowed&&h===a){if(!Array.isArray(s.extraTime)||s.extraTime.length!==2||!s.extraTime.every(nonneg))throw Error("Final requires extra time result");h+=s.extraTime[0];a+=s.extraTime[1];}
  else if(s.extraTime!==undefined)throw Error("Unexpected extra time");
  if(h===a&&!pen(s.penalties)||h!==a&&s.penalties!==undefined)throw Error("Invalid Trophy penalties");
  return {h,a,winner:h===a?(s.penalties[0]>s.penalties[1]?f.home:f.away):h>a?f.home:f.away};
 };
 const groups=snapshot.groups.map(g=>{
  if(!/^(north|south)-[A-H]$/.test(g.id)||g.seniorClubIds.length!==3||!g.invitedAcademyParentId||g.seniorClubIds.includes(g.invitedAcademyParentId))throw Error("Invalid group identity");
  // Academy slot is a local competition entrant key, not a club or verified squad ID.
  const ids=[...g.seniorClubIds,"academy-slot:"+g.invitedAcademyParentId];
  for(let i=0;i<ids.length;i++){const id=ids[i];if(typeof id!=="string"||!id||entrants.has(id)||i<3&&id.startsWith("academy-slot:"))throw Error("Duplicate Trophy entrant");entrants.set(id,{id,group:g.id,region:g.id.split("-")[0],parentClubId:i===3?g.invitedAcademyParentId:null});}
  const rows=new Map(ids.map(id=>[id,{id,played:0,points:0,gf:0,ga:0,wins:0}]));
  const rounds=[[[0,3],[1,2]],[[1,3],[2,0]],[[2,3],[0,1]]];
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){const [h,a]=rounds[i][j],f=add("eng-trophy:2026:"+g.id+":"+(i+1)+":"+(j+1),"group",ids[h],ids[a],groupDates[i],g.id),s=apply(f);if(!s)continue;const x=rows.get(f.home),y=rows.get(f.away);x.played++;y.played++;x.gf+=s.h;x.ga+=s.a;y.gf+=s.a;y.ga+=s.h;
   if(s.h===s.a){x.points+=1;y.points+=1;rows.get(s.winner).points+=1;}else{const w=rows.get(s.winner);w.points+=3;w.wins++;}
  }
  const cmp=(a,b)=>b.points-a.points||(b.gf-b.ga)-(a.gf-a.ga)||b.gf-a.gf;
  const table=[...rows.values()].sort((a,b)=>cmp(a,b)||a.id.localeCompare(b.id)),complete=table.every(r=>r.played===3);
  // A residual tie affecting top two or home seeding is blocked, not resolved alphabetically.
  const unresolved=complete&&(cmp(table[0],table[1])===0||cmp(table[1],table[2])===0);
  return {id:g.id,table,complete,unresolved,qualifiers:complete&&!unresolved?table.slice(0,2).map(r=>r.id):[]};
 });
 const parents=[...entrants.values()].filter(e=>e.parentClubId!==null).map(e=>e.parentClubId);
 if(entrants.size!==64||parents.length!==16||new Set(parents).size!==16||parents.some(id=>entrants.has(id)))throw Error("Invalid academy parent scope");
 let alive=groups.every(g=>g.complete&&!g.unresolved)?groups.flatMap(g=>g.qualifiers):[],champion=null,blocked=alive.length?"AWAITING_DRAW":"GROUPS_PENDING_OR_TIED";
 const stages=["roundOf32","roundOf16","quarterFinal","semiFinal","final"];
 const windows=snapshot.roundWindows;
 for(const stage of stages){
  if(!alive.length||!byDraw.has(stage))break;
  const d=byDraw.get(stage);
  if(stage==="quarterFinal"&&(!quarterPolicy||typeof quarterPolicy.regional!=="boolean"||typeof quarterPolicy.source!=="string"||!quarterPolicy.source.trim())){blocked="QUARTER_REGION_RULE_PENDING";break;}
  if(typeof d.source!=="string"||!d.source.trim()||!Array.isArray(d.matches)||d.matches.length!==alive.length/2)throw Error("Invalid Trophy draw");
  const field=d.matches.flatMap(m=>[m.home,m.away]);if(new Set(field).size!==alive.length||field.some(id=>!alive.includes(id)))throw Error("Invalid knockout field");
  const lastDate=fixtures.map(f=>f.date).sort().pop();
  const winners=[];
  for(const [i,m] of d.matches.entries()){
   const h=entrants.get(m.home),a=entrants.get(m.away);
   if(!validDate(m.date)||m.date< windows[stage]||m.date<=lastDate||m.date>"2027-05-31"||(stage==="final"&&m.date!==windows.final))throw Error("Invalid knockout date");
   if((stage==="roundOf32"||stage==="roundOf16"||stage==="quarterFinal"&&quarterPolicy.regional)&&h.region!==a.region)throw Error("Invalid regional draw");
   if(stage==="roundOf32"&&(h.group===a.group||groups.find(g=>g.id===h.group).qualifiers[0]!==m.home||groups.find(g=>g.id===a.group).qualifiers[1]!==m.away))throw Error("Invalid seeded draw");
   const f=add("eng-trophy:2026:"+stage+":"+(i+1),stage,m.home,m.away,m.date),s=apply(f);if(s)winners.push(s.winner);
  }
  usedDraws.add(stage);if(winners.length!==alive.length/2){blocked="KNOCKOUT_SCORES_PENDING";alive=[];break;}
  alive=winners;blocked="AWAITING_DRAW";if(stage==="final"){champion=alive[0];blocked=null;}
 }
 if(used.size!==scores.length||usedDraws.size!==draws.length)throw Error("Unavailable Trophy stage or unresolved draw");
 return {edition:2026,mode:"SIMULATION_REPLAY_NOT_CAREER_ACTIVATION",entrants:[...entrants.values()],groups,fixtures,champion,blocked};
}
