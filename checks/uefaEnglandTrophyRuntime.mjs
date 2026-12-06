import {readFileSync} from 'node:fs';
import {replayEnglandTrophy} from '../src/game/uefaEnglandTrophyRuntime.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
function runTrophyChecks(snapshot,members,replay){
 let tests=0;const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error("Mismatch "+JSON.stringify([a,b]));tests++;},bad=fn=>{let failed=false;try{fn()}catch{failed=true}if(!failed)throw Error("Expected rejection");tests++;};
 const dates=["2026-09-08","2026-10-06","2026-11-10"],asOf="2027-04-11",policy={regional:true,source:"simulation:explicit-quarter-policy"};
 let scores=[],draws=[],p=replay(snapshot,dates,asOf,scores,draws,policy);
 eq(p.entrants.length,64);eq(p.fixtures.length,96);eq(p.champion,null);eq(p.groups.length,16);
 eq(p.entrants.filter(e=>e.parentClubId===null).map(e=>e.id).sort(),members.filter(l=>l.tier===3||l.tier===4).flatMap(l=>l.teams.map(t=>t.id)).sort());
 eq(p.entrants.filter(e=>e.parentClubId!==null).length,16);
 for(const g of p.groups){const f=p.fixtures.filter(f=>f.groupId===g.id);eq(f.length,6);eq(new Set(f.map(f=>[f.home,f.away].sort().join("|"))).size,6);eq(f.filter(f=>f.away.startsWith("academy-slot:")).length,3);}
 const mk=(f,h,a,other={})=>({id:f.id,home:f.home,away:f.away,date:f.date,homeGoals:h,awayGoals:a,...other});
 const first=p.fixtures[0];let draw=replay(snapshot,dates,asOf,[mk(first,1,1,{penalties:[5,4]})]);eq(draw.groups[0].table.find(r=>r.id===first.home).points,2);eq(draw.groups[0].table.find(r=>r.id===first.away).points,1);
 bad(()=>replay(snapshot,dates,asOf,[mk(first,1,1)]));bad(()=>replay(snapshot,dates,"2026-09-07",[mk(first,1,0)]));bad(()=>replay(snapshot,dates,asOf,[mk(first,1,0,{penalties:[5,4]})]));bad(()=>replay(snapshot,dates,asOf,[mk(first,1,0),mk(first,1,0)]));
 for(const f of p.fixtures){const g=snapshot.groups.find(g=>g.id===f.groupId),ids=[...g.seniorClubIds,"academy-slot:"+g.invitedAcademyParentId];scores.push(mk(f,ids.indexOf(f.home)<ids.indexOf(f.away)?2:0,ids.indexOf(f.home)<ids.indexOf(f.away)?0:2));}
 p=replay(snapshot,dates,asOf,scores,draws,policy);eq(p.groups.every(g=>g.complete&&!g.unresolved),true);eq(p.groups.flatMap(g=>g.qualifiers).length,32);eq(p.groups.every(g=>g.table.reduce((n,r)=>n+r.played,0)===12),true);
 const addDraw=(stage,matches)=>{draws.push({stage,source:"simulation:test-draw",matches:matches.map(([home,away])=>({home,away,date:snapshot.roundWindows[stage]}))});p=replay(snapshot,dates,asOf,scores,draws,policy);const fs=p.fixtures.filter(f=>f.stage===stage);eq(fs.length,matches.length);for(const f of fs)scores.push(stage==="final"?mk(f,1,1,{extraTime:[0,0],penalties:[5,4]}):mk(f,1,0));p=replay(snapshot,dates,asOf,scores,draws,policy);return fs.map(f=>f.home);};
 let north=p.groups.filter(g=>g.id.startsWith("north")),south=p.groups.filter(g=>g.id.startsWith("south"));
 let pairs=[...north.map((g,i)=>[g.qualifiers[0],north[(i+1)%8].qualifiers[1]]),...south.map((g,i)=>[g.qualifiers[0],south[(i+1)%8].qualifiers[1]])];
 let win=addDraw("roundOf32",pairs);
 const consecutive=ids=>Array.from({length:ids.length/2},(_,i)=>ids.slice(i*2,i*2+2));
 win=addDraw("roundOf16",consecutive(win));win=addDraw("quarterFinal",consecutive(win));win=addDraw("semiFinal",consecutive(win));win=addDraw("final",consecutive(win));
 eq(p.fixtures.length,127);eq(new Set(p.fixtures.map(f=>f.id)).size,127);eq(scores.length,127);eq(p.champion,win[0]);eq(p.blocked,null);
 eq(replay(snapshot,dates,asOf,JSON.parse(JSON.stringify(scores)),JSON.parse(JSON.stringify(draws)),policy),p);
 bad(()=>replay(snapshot,dates,asOf,scores,draws,null));
 bad(()=>replay(snapshot,dates,asOf,scores.map((s,i)=>i===scores.length-1?{...s,extraTime:undefined}:s),draws,policy));
 bad(()=>replay(snapshot,dates,asOf,scores.map((s,i)=>i===scores.length-1?{...s,penalties:undefined}:s),draws,policy));
 bad(()=>replay(snapshot,dates,asOf,scores,draws.map((d,i)=>i?d:{...d,matches:d.matches.map((m,j)=>j?m:{...m,away:m.home})}),policy));
 return {tests,fixtures:p.fixtures.length,champion:p.champion,synthetic:true};
}
console.log('England Trophy replay PASS',runTrophyChecks(read('src/data/global/uefaEnglandTrophy2026.json'),read('src/data/global/europeClubMembershipBatchD.json').leagues.filter(l=>l.associationId==='fa-eng'),replayEnglandTrophy));
