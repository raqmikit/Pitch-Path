import {simulationQualificationCalendar,type DatedQualificationWave} from './uefaQualificationCalendar';
import type {QualificationAssignment} from './uefaQualificationSimulation';
import type {EntryEvidence} from './uefaCareerAdmission';
export type CareerQualificationAssignment=QualificationAssignment&{entry?:EntryEvidence};
export type QualificationRuntime={version:1;edition:2026;seed:string;assignments:CareerQualificationAssignment[];records:DatedQualificationWave[];partial:Record<string,{date:string;score:number[]}>};
export function createQualificationRuntime(assignments:readonly CareerQualificationAssignment[],seed:string):QualificationRuntime{
 const initial:QualificationRuntime={version:1,edition:2026,seed,assignments:JSON.parse(JSON.stringify(assignments)),records:[],partial:{}};
 qualificationRuntimeView(initial);
 return initial;
}
export function qualificationRuntimeView(runtime:QualificationRuntime,asOf="9999-12-31",hour=23){
 if(!runtime||runtime.version!==1||runtime.edition!==2026||!Array.isArray(runtime.assignments)||!Array.isArray(runtime.records)||!runtime.partial||typeof runtime.partial!=="object"||Array.isArray(runtime.partial))throw Error("Invalid qualification runtime");
 const view=simulationQualificationCalendar(runtime.edition,runtime.assignments,runtime.records,runtime.seed,[],asOf,hour);
 const pending=new Map(view.fixtures.filter(f=>!f.played).map(f=>[f.id,f]));
 for(const [id,r] of Object.entries(runtime.partial)){
  const f=pending.get(id);
  if(!f||!r||!Array.isArray(r.score)||r.score.length!==2||!r.score.every(n=>Number.isSafeInteger(n)&&n>=0)||r.date!==f.date||f.date>asOf||f.date===asOf&&f.kickoffHour>hour)throw Error("Invalid partial qualifying score");
  if(f.leg===2){const first=view.fixtures.find(x=>x.tieId===f.tieId&&x.leg===1);if(!first||!runtime.partial[first.id])throw Error("Second qualifying leg without first");}
 }
 for(const draw of view.draws.filter(d=>!d.completed)){
  const fixtures=view.fixtures.filter(f=>f.stageId===draw.stageId);
  if(fixtures.length&&fixtures.every(f=>runtime.partial[f.id]))throw Error("Completed qualifying wave not ratified");
 }
 return {...view,fixtures:view.fixtures.map(f=>runtime.partial[f.id]?{...f,played:true,score:[...runtime.partial[f.id].score]}:f)};
}
export function qualificationScore(seed:string,id:string):[number,number]{
 let h=2166136261;
 for(const ch of JSON.stringify([seed,id]))h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;
 return [h%4,(h>>>12)%4];
}
export function recordQualificationLeg(runtime:QualificationRuntime,id:string,score:readonly number[],date:string,hour:number):QualificationRuntime{
 const view=qualificationRuntimeView(runtime,date,hour),f=view.fixtures.find(x=>x.id===id);
 if(!f||f.played||!Array.isArray(score)||score.length!==2||!score.every(n=>Number.isSafeInteger(n)&&n>=0)||f.date>date||f.date===date&&f.kickoffHour>hour)throw Error("Invalid or premature qualifying leg");
 if(f.leg===2&&!view.fixtures.some(x=>x.tieId===f.tieId&&x.leg===1&&x.played))throw Error("First qualifying leg missing");
 const partial={...runtime.partial,[id]:{date:f.date,score:[...score]}};
 const draw=view.draws.find(d=>d.stageId===f.stageId&&!d.completed);
 if(!draw)throw Error("Qualifying draw missing");
 const stageFixtures=view.fixtures.filter(x=>x.stageId===f.stageId);
 if(!stageFixtures.every(x=>partial[x.id]))return {...runtime,partial};
 const record:DatedQualificationWave={stageId:draw.stageId,byes:[...draw.byes],ties:draw.ties.map(t=>{
  const first=stageFixtures.find(x=>x.tieId===t.id&&x.leg===1)!,second=stageFixtures.find(x=>x.tieId===t.id&&x.leg===2)!;
  const a=partial[first.id].score,b=partial[second.id].score;
  const tied=a[0]+b[1]===a[1]+b[0],p=qualificationScore(runtime.seed,t.id+":penalties");
  return {tieId:t.id,home:t.home,away:t.away,firstFixtureId:first.id,secondFixtureId:second.id,firstDate:first.date,secondDate:second.date,first:a,second:b,...(tied?{penalties:p[0]%2?[5,4]:[4,5]}:{})};
 })};
 for(const x of stageFixtures)delete partial[x.id];
 const next={...runtime,partial,records:[...runtime.records,record]};
 qualificationRuntimeView(next,date,hour);
 return next;
}
export function advanceQualificationRuntime(runtime:QualificationRuntime,managedClub:string,date:string,hour:number):QualificationRuntime{
 let next=runtime;
 for(let pass=0;pass<510;pass++){
  const view=qualificationRuntimeView(next,date,hour);
  const f=view.fixtures.find(x=>!x.played&&(x.date<date||x.date===date&&x.kickoffHour<=hour));
  if(!f)return next;
  if(f.home===managedClub||f.away===managedClub)return next;
  next=recordQualificationLeg(next,f.id,qualificationScore(next.seed,f.id),date,hour);
 }
 return next;
}
