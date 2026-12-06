import assert from 'node:assert/strict';
import {potentialSimulationAccessSlots} from '../src/game/uefaAccessSimulationPolicy';
import {createQualificationRuntime,qualificationRuntimeView,recordQualificationLeg,advanceQualificationRuntime,qualificationScore} from '../src/game/uefaQualificationRuntime';
const a=potentialSimulationAccessSlots().map((s,i)=>({slotId:s.id,association:s.association,clubId:'test-'+i}));
let runtime=createQualificationRuntime(a,'runtime-2026');
const initial=qualificationRuntimeView(runtime),f=initial.fixtures[0],managed=f.home;
assert.equal(initial.fixtures.length,52);
assert.throws(()=>recordQualificationLeg(runtime,f.id,[1,0],'2026-06-29',23));
assert.throws(()=>recordQualificationLeg(runtime,f.id,[1,0],f.date,19));
const stopped=advanceQualificationRuntime(runtime,managed,f.date,20);
assert.equal(qualificationRuntimeView(stopped).fixtures.find(x=>x.id===f.id)?.played,false);
const snapshot=JSON.stringify(runtime),next=recordQualificationLeg(runtime,f.id,[2,0],f.date,20);
assert.equal(JSON.stringify(runtime),snapshot);
assert.deepEqual(qualificationRuntimeView(JSON.parse(JSON.stringify(next))).fixtures.find(x=>x.id===f.id)?.score,[2,0]);
assert.throws(()=>recordQualificationLeg(next,f.id,[0,3],f.date,23));
runtime=next;
for(let i=0;i<511;i++){
 const view=qualificationRuntimeView(runtime);
 if(view.fields){assert.equal(view.fields.ucl.length,36);assert.equal(view.fields.uel.length,36);assert.equal(view.fields.uecl.length,36);assert.equal(view.fields.eliminated.length,134);assert.equal(view.fixtures.length,510);assert.ok(view.fixtures.every(x=>x.played));break;}
 const p=view.fixtures.find(x=>!x.played);assert.ok(p);
 runtime=recordQualificationLeg(runtime,p!.id,qualificationScore(runtime.seed,p!.id),p!.date,20);
 assert.ok(i<510);
}
assert.equal(runtime.records.length,17);assert.equal(Object.keys(runtime.partial).length,0);
assert.deepEqual(qualificationRuntimeView(JSON.parse(JSON.stringify(runtime))).fields,qualificationRuntimeView(runtime).fields);
console.log('PASS qualification runtime partial legs, reload and complete 510-match season');
