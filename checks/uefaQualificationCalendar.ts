import assert from 'node:assert/strict';
import routePolicy from '../src/data/global/uefaQualificationSimulation2026.json';
import config from '../src/data/global/uefaQualificationCalendar2026.json';
import {potentialSimulationAccessSlots} from '../src/game/uefaAccessSimulationPolicy';
import {buildQualificationPlan} from '../src/game/uefaQualificationSimulation';
import {qualificationCalendar,buildWindows,simulationQualificationWindows,type DatedQualificationWave} from '../src/game/uefaQualificationCalendar';
import {addDays} from '../src/game/seasonDates';
import {initialEuropeWorldCareer,initialWorldCareer,worldEuropeanQualificationWindows,previewCanonicalQualificationCalendar,finishWorldSeason} from '../src/game/worldCareerEngine';
import {inspectCareerGovernance} from '../src/game/uefaCareerGovernance';
const slots=potentialSimulationAccessSlots(),plan=buildQualificationPlan(slots,routePolicy);
const assignments=slots.map((s,i)=>({slotId:s.id,association:s.association,clubId:'test-'+String(i).padStart(3,'0')}));
const domestic=assignments.flatMap((a,i)=>Array.from({length:11},(_,j)=>({id:'dom-'+i+'-'+j,home:a.clubId,away:'other-'+i,date:addDays('2026-06-28',j*7+i%3),locked:j===0})));
const seed='pitch-path-test-2026',before=JSON.stringify({assignments,domestic});
const run=(records:readonly DatedQualificationWave[],asOf='2026-09-12',events=domestic,a=assignments)=>qualificationCalendar(slots,routePolicy,config,a,records,seed,events,asOf);
const initial=run([],'2026-06-29');
assert.equal(buildWindows(plan,config).windowCount,7);assert.equal(initial.readyWaves.length,3);assert.equal(initial.completedWaves,0);assert.equal(initial.fixtures.length,52);assert.deepEqual(run([],'2026-06-29',domestic,[...assignments].reverse()).fixtures,initial.fixtures);
assert.throws(()=>run([],'2026-06-29',[...domestic,domestic[0]]));assert.throws(()=>run([],'2026-02-30'));
assert.throws(()=>run([],'2026-06-29',Array.from({length:9},(_,i)=>({id:'blocked-'+i,home:initial.draws[0].ties[0].home,away:'other',date:addDays(config.start,i),locked:true}))));
const ledger:DatedQualificationWave[]=[];
for(let wave=0;wave<7;wave++){
 const current=run(ledger),pending=current.draws.filter(d=>!d.completed);assert.ok(pending.length);
 for(const d of pending){
  const record:DatedQualificationWave={stageId:d.stageId,byes:d.byes,ties:d.ties.map((t,i)=>{
   const first=current.fixtures.find(f=>f.tieId===t.id&&f.leg===1)!,second=current.fixtures.find(f=>f.tieId===t.id&&f.leg===2)!;
   return {tieId:t.id,home:t.home,away:t.away,firstFixtureId:first.id,secondFixtureId:second.id,firstDate:first.date,secondDate:second.date,first:i%2?[1,1]:[2,0],second:i%2?[0,0]:[1,0],...(i%2?{penalties:[3,4]}:{})};
  })};
  if(!ledger.length){assert.throws(()=>run([record],'2026-06-29'));assert.throws(()=>run([{...record,ties:[{...record.ties[0],firstDate:'2026-01-01'},...record.ties.slice(1)]}]));assert.throws(()=>run([{...record,ties:[{...record.ties[0],home:record.ties[0].away},...record.ties.slice(1)]}]))}
  ledger.push(record);
 }
}
const final=run(ledger);
assert.equal(final.completedWaves,17);assert.equal(final.fixtures.length,510);assert.deepEqual(Object.fromEntries(Object.entries(final.fields!).map(([k,v])=>[k,v.length])),{ucl:36,uel:36,uecl:36,eliminated:134});assert.equal(final.readyWaves.length,0);assert.equal(final.overdue,0);assert.equal(new Set(final.fixtures.map(f=>f.id)).size,510);assert.ok(final.fixtures.every(f=>f.played));
const dates=new Map<string,string[]>();for(const f of [...final.domesticCalendar,...final.fixtures])for(const id of [f.home,f.away]){const list=dates.get(id)??[];list.push(f.date);dates.set(id,list)}
for(const list of dates.values()){list.sort();for(let i=1;i<list.length;i++)assert.ok(Date.parse(list[i])-Date.parse(list[i-1])>=2*86400000)}
assert.equal(final.domesticCalendar.length,domestic.length);assert.ok(final.domesticCalendar.filter(f=>f.locked).every(f=>domestic.find(x=>x.id===f.id)!.date===f.date));assert.equal(JSON.stringify({assignments,domestic}),before);
assert.throws(()=>simulationQualificationWindows(2027));
const world=initialEuropeWorldCareer(),worldBefore=JSON.stringify(world);
assert.deepEqual(worldEuropeanQualificationWindows(world),simulationQualificationWindows());
assert.deepEqual(inspectCareerGovernance(world).simulationQualificationWindows,simulationQualificationWindows());
assert.equal(worldEuropeanQualificationWindows(initialWorldCareer()),null);
assert.throws(()=>previewCanonicalQualificationCalendar(world,[],[],seed,'2026-06-29'));
assert.throws(()=>finishWorldSeason(world),/UEFA season rollover requires canonical promotion and qualification rules/);
assert.equal(JSON.stringify(world),worldBefore);
console.log('PASS automatic 17-wave qualifying draw, dated results and domestic conflict projection');
