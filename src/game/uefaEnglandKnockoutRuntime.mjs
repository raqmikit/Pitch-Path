// England knockout cup replay, pinned 2026/27, no career state mutation.
function cupDate(d){return typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+"T00:00:00Z").toISOString().slice(0,10)===d;}
export function englandCupPlan(reference,leagues,cup,externalEntries=[]){
 if(reference.edition!==2026||!["en-fa-cup","en-efl-cup","super-england"].includes(cup))throw Error("Unsupported cup edition");
 const byTier=[1,2,3,4].map(t=>{const l=leagues.find(x=>x.tier===t&&x.associationId==="fa-eng");if(!l||l.teams.length!==(t===1?20:24))throw Error("Invalid England league field");return l.teams.map(x=>x.id);});
 const senior=byTier.flat(),unique=new Set(senior);if(unique.size!==92)throw Error("Duplicate England senior entrant");
 const stages=[];
 const add=(id,entries,ties,date,rule,regional=false,neutral=false,secondLegDate=null)=>stages.push({id,entries:[...entries],ties,date,rule,regional,neutral,secondLegDate});
 if(cup==="en-fa-cup"){
  const r=reference.faCup,names=["extra-preliminary","preliminary","q1","q2","q3","q4","r1","r2","r3","r4","r5","quarter","semi","final"];
  if(!Array.isArray(externalEntries)||externalEntries.length!==6||externalEntries.some((ids,i)=>!Array.isArray(ids)||ids.length!==r.externalEntryCounts[i]))throw Error("Complete admitted external FA Cup field required");
  const all=externalEntries.flat();if(all.length!==651||new Set(all).size!==651||all.some(id=>typeof id!=="string"||!id||unique.has(id)))throw Error("Invalid FA Cup external field");
  for(let i=0;i<names.length;i++)add(names[i],i<6?externalEntries[i]:i===6?[...byTier[2],...byTier[3]]:i===8?[...byTier[0],...byTier[1]]:[],r.ties[i],r.dates[i],i<6?"replay":"extra",i<6,i>=12);
 }else if(cup==="en-efl-cup"){
  if(externalEntries.length)throw Error("Unexpected external EFL Cup entries");
  const r=reference.eflCup,pre=r.preliminary.flat(),europe=r.europeanEntrants;
  if(pre.length!==4||new Set(pre).size!==4||pre.some(id=>!byTier[3].includes(id))||europe.length!==9||new Set(europe).size!==9||europe.some(id=>!byTier[0].includes(id)))throw Error("Invalid EFL Cup entry allocation");
  const names=["preliminary","r1","r2","r3","r4","quarter","semi","final"];
  const fields=[pre,byTier.slice(1).flat().filter(id=>!pre.includes(id)),byTier[0].filter(id=>!europe.includes(id)),europe,[],[],[],[]];
  for(let i=0;i<names.length;i++)add(names[i],fields[i],r.ties[i],r.dates[i],i===6?"aggregate":i===7?"extra":"penalties",i===1||i===2,i===7,i===6?r.secondLegDate:null);
 }else{
  if(externalEntries.length||reference.shield.entrants.length!==2||new Set(reference.shield.entrants).size!==2||reference.shield.entrants.some(id=>!byTier[0].includes(id)))throw Error("Invalid Shield entries");
  add("final",reference.shield.entrants,1,reference.shield.date,"penalties",false,true);
 }
 let remaining=0;for(const s of stages){if(!cupDate(s.date)||s.entries.length+remaining!==2*s.ties)throw Error("Cup entry arithmetic mismatch");remaining=s.ties;}
 if(remaining!==1)throw Error("Cup champion arithmetic mismatch");
 return {edition:2026,cup,mode:"SIMULATION_ONLY",stages};
}
export function replayEnglandKnockout(reference,leagues,cup,asOf,externalEntries=[],draws=[],scores=[]){
 if(!cupDate(asOf))throw Error("Invalid cup clock");
 const plan=englandCupPlan(reference,leagues,cup,externalEntries),fixtures=[],used=new Set(),usedDraws=new Set(),byScore=new Map(scores.map(s=>[s.id,s])),byDraw=new Map(draws.map(d=>[d.stage,d]));
 if(byScore.size!==scores.length||byDraw.size!==draws.length)throw Error("Duplicate cup ledger entry");
 const n=x=>Number.isSafeInteger(x)&&x>=0,pens=p=>Array.isArray(p)&&p.length===2&&p.every(n)&&p[0]!==p[1],et=p=>Array.isArray(p)&&p.length===2&&p.every(n);
 const read=f=>{fixtures.push(f);const s=byScore.get(f.id);if(!s)return null;used.add(f.id);if(s.home!==f.home||s.away!==f.away||s.date!==f.date||f.date>asOf||!n(s.homeGoals)||!n(s.awayGoals))throw Error("Invalid or future cup score");return s;};
 const winner=(s,h,a,extra)=>{
  if(extra&&h===a){if(!et(s.extraTime))throw Error("Extra time required");h+=s.extraTime[0];a+=s.extraTime[1];}
  else if(s.extraTime!==undefined)throw Error("Unexpected extra time");
  if(h===a){if(!pens(s.penalties))throw Error("Penalties required");return s.penalties[0]>s.penalties[1]?s.home:s.away;}
  if(s.penalties!==undefined)throw Error("Unexpected penalties");return h>a?s.home:s.away;
 };
 const noDecision=s=>{if(s.extraTime!==undefined||s.penalties!==undefined)throw Error("Unexpected early tie decision");};
 let survivors=[],champion=null,blocked="AWAITING_DRAW",lastDate=null;
 for(const [idx,stage] of plan.stages.entries()){
  if(!byDraw.has(stage.id))break;
  const draw=byDraw.get(stage.id),field=[...survivors,...stage.entries],pairs=draw.matches;
  if(typeof draw.source!=="string"||!draw.source.trim()||!Array.isArray(pairs)||pairs.length!==stage.ties)throw Error("Invalid cup draw");
  const drawn=pairs.flatMap(m=>[m.home,m.away]);if(new Set(drawn).size!==field.length||drawn.some(id=>!field.includes(id)))throw Error("Invalid drawn field");
  if(stage.regional){
   if(!Array.isArray(draw.regionGroups)||draw.regionGroups.length<2)throw Error("Regional draw groups required");
   const ids=draw.regionGroups.flat();if(new Set(ids).size!==field.length||ids.some(id=>!field.includes(id))||pairs.some(m=>!draw.regionGroups.some(g=>g.includes(m.home)&&g.includes(m.away))))throw Error("Invalid regional draw groups");
  }
  if(cup==="en-efl-cup"&&idx===0&&reference.eflCup.preliminary.some(([h,a])=>!pairs.some(m=>m.home===h&&m.away===a)))throw Error("Wrong preliminary draw");
  if(cup==="super-england"&&(pairs[0].home!==reference.shield.entrants[0]||pairs[0].away!==reference.shield.entrants[1]))throw Error("Wrong Shield fixture");
  const next=plan.stages[idx+1]?.date??"2027-06-01",wins=[];
  const dateOK=d=>cupDate(d)&&d>=stage.date&&d<next&&(!lastDate||d>lastDate)&&(!stage.neutral||stage.id!=="final"||d===stage.date);
  for(const [j,m] of pairs.entries()){
   if(!dateOK(m.date))throw Error("Invalid cup match date");
   const id="eng-cup:2026:"+cup+":"+stage.id+":"+(j+1);
   const fixture=(leg,home,away,date)=>({id:id+":"+leg,stage:stage.id,leg,home,away,date,neutral:stage.neutral});
   const a=read(fixture(1,m.home,m.away,m.date));
   if(stage.rule==="aggregate"){
    if(!dateOK(m.secondDate)||m.secondDate<stage.secondLegDate||m.secondDate<=m.date)throw Error("Invalid second-leg date");
    if(a)noDecision(a);
    const bFixture=fixture(2,m.away,m.home,m.secondDate);
    if(!a){fixtures.push(bFixture);continue;}
    const b=read(bFixture);if(b)wins.push(winner(b,b.homeGoals+a.awayGoals,b.awayGoals+a.homeGoals,true));
   }else if(a&&stage.rule==="replay"&&a.homeGoals===a.awayGoals){
    noDecision(a);
    if(!dateOK(m.replayDate)||m.replayDate<=m.date)throw Error("Replay date required");
    const b=read(fixture(2,m.away,m.home,m.replayDate));if(b)wins.push(winner(b,b.homeGoals,b.awayGoals,true));
   }else if(a)wins.push(winner(a,a.homeGoals,a.awayGoals,stage.rule==="extra"));
  }
  usedDraws.add(stage.id);
  if(wins.length!==stage.ties){blocked="SCORES_PENDING";break;}
  lastDate=fixtures.map(f=>f.date).sort().pop();survivors=wins;
  if(idx===plan.stages.length-1){champion=wins[0];blocked=null;}
 }
 if(used.size!==scores.length||usedDraws.size!==draws.length)throw Error("Score or draw outside available cup stage");
 return {edition:2026,cup,mode:"SIMULATION_REPLAY_NOT_CAREER_ACTIVATION",fixtures,champion,blocked};
}
