import assert from 'node:assert/strict';
import policy from '../src/data/global/uefaQualificationSimulation2026.json';
import {potentialSimulationAccessSlots} from '../src/game/uefaAccessSimulationPolicy';
import {buildQualificationPlan,replayQualification,simulationQualificationPlan,type QualificationWave,type QualificationAssignment,type QualificationTie} from '../src/game/uefaQualificationSimulation';
import {inspectCareerGovernance} from '../src/game/uefaCareerGovernance';
import {initialEuropeWorldCareer,initialWorldCareer,worldEuropeanQualificationPlan,previewCanonicalQualification,finishWorldSeason} from '../src/game/worldCareerEngine';
const slots=potentialSimulationAccessSlots(),plan=buildQualificationPlan(slots,policy);
assert.deepEqual(plan.fields,{ucl:36,uel:36,uecl:36,eliminated:134});
assert.equal(plan.startingSlots,242);assert.equal(plan.routePlanReady,true);assert.equal(plan.calendarReady,false);assert.equal(plan.stages.length,17);assert.equal(plan.totalTies,255);assert.equal(plan.totalMatches,510);
assert.equal(plan.stages.find(s=>s.id==='ucl-cp-q2-pre')!.byes,25);
assert.throws(()=>buildQualificationPlan(slots.slice(1),policy));assert.throws(()=>buildQualificationPlan(slots,{...policy,edition:2027}));assert.throws(()=>buildQualificationPlan(slots,{...policy,sinks:{...policy.sinks,ucl:policy.sinks.uel}}));
const assignments=slots.map((s,i)=>({slotId:s.id,association:s.association,clubId:'test-club-'+String(i).padStart(3,'0')}));
const before=JSON.stringify(assignments);
assert.throws(()=>replayQualification(slots,policy,assignments.slice(1),[]));
assert.throws(()=>replayQualification(slots,policy,[{...assignments[0],clubId:assignments[1].clubId},...assignments.slice(1)],[]));
assert.throws(()=>replayQualification(slots,policy,[{...assignments[0],association:'fa-rus'},...assignments.slice(1)],[]));
function syntheticWave(next:{clubs:QualificationAssignment[];ties:number;id:string},variant:boolean):QualificationWave{
 const pool=[...next.clubs];const ties:QualificationTie[]=[];
 for(let i=0;i<next.ties;i++){
  const counts=new Map<string,number>();for(const a of pool)counts.set(a.association,(counts.get(a.association)??0)+1);
  pool.sort((a,b)=>counts.get(b.association)!-counts.get(a.association)!||a.clubId.localeCompare(b.clubId));
  const a=pool.shift()!,index=pool.findIndex(b=>b.association!==a.association);
  if(index<0)throw Error("Synthetic draw cannot pair associations");
  const b=pool.splice(index,1)[0];
  const tie:QualificationTie={home:a.clubId,away:b.clubId,first:variant?[1,1]:[2,0],second:variant?[0,0]:[1,0]};
  if(variant)tie.penalties=[3,4];ties.push(tie);
 }
 return {stageId:next.id,ties,byes:pool.map(a=>a.clubId)};
}
const ledger:QualificationWave[]=[];
for(let i=0;i<plan.stages.length;i++){
 const current=replayQualification(slots,policy,assignments,ledger);
 assert.equal(current.status,'AWAITING_DRAW_AND_RESULTS');assert.equal(current.next!.id,plan.stages[i].id);assert.equal(current.next!.clubs.length,plan.stages[i].entrants);
 const wave=syntheticWave(current.next!,i%2===1);
 if(i===0){
 assert.throws(()=>replayQualification(slots,policy,assignments,[{...wave,stageId:'wrong'}]));
 assert.throws(()=>replayQualification(slots,policy,assignments,[{...wave,byes:wave.byes.slice(1)}]));
 assert.throws(()=>replayQualification(slots,policy,assignments,[{...wave,ties:[{...wave.ties[0],away:wave.ties[0].home},...wave.ties.slice(1)]}]));
 assert.throws(()=>replayQualification(slots,policy,assignments,[{...wave,ties:[{...wave.ties[0],first:[0,0],second:[0,0]},...wave.ties.slice(1)]}]));
 assert.throws(()=>replayQualification(slots,policy,assignments,[{...wave,ties:[{...wave.ties[0],penalties:[3,4]},...wave.ties.slice(1)]}]));
 }
 ledger.push(wave);
}
const final=replayQualification(slots,policy,assignments,ledger);
assert.equal(final.status,'SPORTING_FIELDS_COMPLETE');assert.deepEqual(Object.fromEntries(Object.entries(final.fields!).map(([k,v])=>[k,v.length])),plan.fields);assert.equal(new Set(Object.values(final.fields!).flat().map(x=>x.clubId)).size,242);assert.equal(JSON.stringify(assignments),before);assert.equal(final.completed.length,plan.stages.length);
const world=initialEuropeWorldCareer(),worldBefore=JSON.stringify(world);
assert.deepEqual(worldEuropeanQualificationPlan(world),simulationQualificationPlan());
assert.deepEqual(inspectCareerGovernance(world).simulationQualification,plan);
assert.equal(worldEuropeanQualificationPlan(initialWorldCareer()),null);
assert.throws(()=>simulationQualificationPlan(2027));
assert.throws(()=>previewCanonicalQualification(world,[],[]));
assert.throws(()=>finishWorldSeason(world),/UEFA season rollover requires canonical promotion and qualification rules/);
assert.equal(JSON.stringify(world),worldBefore);
console.log('PASS 242-slot qualifying routing and synthetic tournament replay');
