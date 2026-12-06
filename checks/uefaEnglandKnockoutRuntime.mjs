import {readFileSync} from 'node:fs';
import {englandCupPlan,replayEnglandKnockout} from '../src/game/uefaEnglandKnockoutRuntime.mjs';
const read=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
function runCupChecks(reference,leagues,plan,replay){
 let tests=0;const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error("Mismatch "+JSON.stringify([a,b]));tests++;},bad=fn=>{let failed=false;try{fn()}catch{failed=true}if(!failed)throw Error("Expected rejection");tests++;};
 const external=reference.faCup.externalEntryCounts.map((n,i)=>Array.from({length:n},(_,j)=>"test-only:"+i+":"+j));
 bad(()=>plan(reference,leagues,"en-fa-cup",[]));
 const outputs=[];
 for(const cup of ["en-fa-cup","en-efl-cup","super-england"]){
  const ext=cup==="en-fa-cup"?external:[],p=plan(reference,leagues,cup,ext),draws=[],scores=[],clock="2027-05-22";
  let survivors=[],state=replay(reference,leagues,cup,clock,ext,draws,scores);
  const mk=(f,h,a,more={})=>({id:f.id,home:f.home,away:f.away,date:f.date,homeGoals:h,awayGoals:a,...more});
  eq(state.champion,null);eq(p.stages.length,cup==="en-fa-cup"?14:cup==="en-efl-cup"?8:1);
  for(const [i,s] of p.stages.entries()){
   const field=[...survivors,...s.entries],pairs=cup==="en-efl-cup"&&i===0?reference.eflCup.preliminary:Array.from({length:field.length/2},(_,j)=>field.slice(j*2,j*2+2));
   const matches=pairs.map(([home,away],j)=>({home,away,date:s.date,...(s.rule==="aggregate"?{secondDate:s.secondLegDate}:{}),...(cup==="en-fa-cup"&&i===0&&j===0?{replayDate:"2026-08-11"}:{})}));
   const d={stage:s.id,source:"simulation:test-draw",matches,...(s.regional?{regionGroups:[pairs[0],pairs.slice(1).flat()]}:{})};
   draws.push(d);state=replay(reference,leagues,cup,clock,ext,draws,scores);
   const fs=state.fixtures.filter(f=>f.stage===s.id&&f.leg===1);eq(fs.length,s.ties);
   for(const [j,f] of fs.entries()){
    if(cup==="en-fa-cup"&&i===0&&j===0)scores.push(mk(f,1,1));
    else if(cup==="en-efl-cup"&&s.rule==="aggregate")scores.push(mk(f,1,0));
    else if(cup==="super-england")scores.push(mk(f,0,0,{penalties:[4,5]}));
    else if(s.id==="final")scores.push(mk(f,1,1,{extraTime:[0,0],penalties:[5,4]}));
    else scores.push(mk(f,2,0));
   }
   state=replay(reference,leagues,cup,clock,ext,draws,scores);
   const second=state.fixtures.filter(f=>f.stage===s.id&&f.leg===2);
   if(second.length){for(const f of second)scores.push(s.rule==="aggregate"?mk(f,1,0,{extraTime:[0,0],penalties:[4,5]}):mk(f,0,0,{extraTime:[1,0]}));state=replay(reference,leagues,cup,clock,ext,draws,scores);}
   survivors=fs.map((f,j)=>cup==="en-fa-cup"&&i===0&&j===0?f.away:cup==="super-england"?f.away:f.home);
  }
  eq(state.champion,survivors[0]);eq(state.blocked,null);eq(state.fixtures.length,cup==="en-fa-cup"?743:cup==="en-efl-cup"?93:1);
  eq(new Set(state.fixtures.map(f=>f.id)).size,state.fixtures.length);eq(scores.length,state.fixtures.length);
  eq(replay(reference,leagues,cup,clock,ext,JSON.parse(JSON.stringify(draws)),JSON.parse(JSON.stringify(scores))),state);
  bad(()=>replay(reference,leagues,cup,"2026-07-01",ext,draws,scores));
  bad(()=>replay(reference,leagues,cup,clock,ext,draws,[...scores,scores[0]]));
  bad(()=>replay(reference,leagues,cup,clock,ext,draws,scores.map((s,i)=>i? s:{...s,home:"test-only:invalid"})));
  bad(()=>replay(reference,leagues,cup,clock,ext,draws,scores.map((s,i)=>i===scores.length-1?{...s,penalties:undefined}:s)));
  outputs.push({cup,fixtures:state.fixtures.length,champion:state.champion});
 }
 return {tests,outputs};
}
console.log('England knockout cup replays PASS',runCupChecks(read('src/data/global/uefaEnglandCupRules2026.json'),read('src/data/global/europeClubMembershipBatchD.json').leagues.filter(l=>l.associationId==='fa-eng'),englandCupPlan,replayEnglandKnockout));
