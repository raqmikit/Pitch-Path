import routePolicy from '../data/global/uefaQualificationSimulation2026.json';
import calendarConfig from '../data/global/uefaQualificationCalendar2026.json';
import {potentialSimulationAccessSlots} from './uefaAccessSimulationPolicy';
import {buildQualificationPlan,replayQualification,type QualificationReplay,type QualificationSlot,type QualificationAssignment,type QualificationWave,type QualificationTie} from './uefaQualificationSimulation';
import {addDays,isCalendarDate} from './seasonDates';
type QualificationPlan=ReturnType<typeof buildQualificationPlan>;
type QualificationPolicy=Parameters<typeof buildQualificationPlan>[1];
type CalendarConfig=typeof calendarConfig;
type ReadyStage=NonNullable<QualificationReplay['next']>;
type DrawTie={id:string;home:string;away:string};
type WaveDraw={stageId:string;ties:DrawTie[];byes:string[]};
type CompletedDraw=WaveDraw&{completed:boolean};
type QualificationWindow={stageId:string;competition:string;stage:string;depth:number;start:string;end:string;dependsOn:string[]};
export type DomesticReservation={id:string;home:string;away:string;date:string;locked?:boolean;played?:boolean};
export type DatedQualificationTie=QualificationTie&{tieId:string;firstFixtureId:string;secondFixtureId:string;firstDate:string;secondDate:string};
export type DatedQualificationWave={stageId:string;byes:readonly string[];ties:readonly DatedQualificationTie[]};
export type QualificationCalendarFixture=DomesticReservation&{tieId:string;stageId:string;competition:string;competitionId:string;round:number;leg:number;kickoffHour:number;played:boolean;score?:number[]};

function hash(s:string){let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619)>>>0;return h}
export function drawWave(stage:ReadyStage,seed:string):WaveDraw{
 if(typeof seed!=="string"||!seed.trim()||seed.length>256||stage.clubs.length!==stage.entrants||new Set(stage.clubs.map(c=>c.clubId)).size!==stage.entrants||stage.clubs.some(c=>!c.clubId||!c.association)||stage.ties*2+stage.byes!==stage.entrants||!Number.isSafeInteger(stage.ties)||stage.ties<0||stage.byes<0)throw Error("Invalid qualifying draw");
 const order=(a:string,b:string)=>hash(JSON.stringify([seed,stage.id,a]))-hash(JSON.stringify([seed,stage.id,b]))||a.localeCompare(b);
 const groups=new Map<string,string[]>();
 for(const club of stage.clubs){const group=groups.get(club.association)??[];group.push(club.clubId);groups.set(club.association,group)}
 for(const group of groups.values())group.sort(order);
 const ties:DrawTie[]=[];
 for(let i=0;i<stage.ties;i++){
  const available=[...groups.entries()].filter(x=>x[1].length).sort((a,b)=>b[1].length-a[1].length||order(a[0],b[0]));
  if(available.length<2)throw Error("No legal inter-association draw");
  const a=available[0][1].shift()!,b=available[1][1].shift()!,reverse=hash(JSON.stringify([seed,stage.id,a,b,"home"]))%2===1;
  ties.push({id:stage.id+":"+(i+1),home:reverse?b:a,away:reverse?a:b});
 }
 const byes=[...groups.values()].flat().sort(order);
 if(byes.length!==stage.byes)throw Error("Invalid qualifying byes");
 return {stageId:stage.id,ties,byes};
}
export function buildWindows(plan:QualificationPlan,config:CalendarConfig){
 if(config.version!==1||config.edition!==plan.edition||!isCalendarDate(config.start)||!isCalendarDate(config.deadline)||config.waveSpacingDays!==11||config.windowDays!==9||config.restDays!==1||config.minLegGap!==3||config.maxLegGap!==7||config.kickoffHour!==20||config.maxDomesticDelay!==21||config.algorithm!=="SEEDED_ASSOCIATION_BALANCED_V1")throw Error("Invalid qualifying calendar policy");
 const depths=new Map<string,number>(),windows:QualificationWindow[]=[];
 for(const stage of plan.stages){
  const deps=stage.inputs.filter(k=>!k.startsWith("start:")).map(k=>k.slice(k.indexOf(":")+1));
  if(deps.some(id=>!depths.has(id)))throw Error("Unknown qualifying dependency");
  const depth=deps.length?1+Math.max(...deps.map(id=>depths.get(id)!)):0;
  const start=addDays(config.start,depth*config.waveSpacingDays),end=addDays(start,config.windowDays-1);
  if(end>config.deadline)throw Error("Qualifying calendar exceeds deadline");
  depths.set(stage.id,depth);windows.push({stageId:stage.id,competition:stage.competition,stage:stage.stage,depth,start,end,dependsOn:[...new Set(deps)]});
 }
 return {edition:plan.edition,start:config.start,deadline:config.deadline,windows,windowCount:new Set(windows.map(w=>w.depth)).size,datesReady:true,liveCalendarReady:false};
}
function occupancy(events:readonly DomesticReservation[],restDays:number){
 const occupied=new Map<string,Set<string>>();
 const reserve=(f:DomesticReservation)=>{for(const id of [f.home,f.away]){const dates=occupied.get(id)??new Set<string>();dates.add(f.date);occupied.set(id,dates)}};
 const free=(id:string,date:string)=>{for(let i=-restDays;i<=restDays;i++)if(occupied.get(id)?.has(addDays(date,i)))return false;return true};
 for(const f of events)reserve(f);
 return {reserve,free};
}
function scheduleWave(draw:WaveDraw,window:QualificationWindow,config:CalendarConfig,fixed:readonly DomesticReservation[]){
 const {reserve,free}=occupancy(fixed,config.restDays),fixtures:QualificationCalendarFixture[]=[];
 for(const tie of draw.ties){
  let pair:string[]|null=null;
  for(let d=window.start;d<=window.end&&!pair;d=addDays(d,1)){
   if(!free(tie.home,d)||!free(tie.away,d))continue;
   for(let gap=config.minLegGap;gap<=config.maxLegGap;gap++){
    const second=addDays(d,gap);
    if(second>window.end)break;
    if(free(tie.home,second)&&free(tie.away,second)){pair=[d,second];break}
   }
  }
  if(!pair)throw Error("Qualification calendar conflict: "+tie.id);
  for(let i=0;i<2;i++){
   const event={id:JSON.stringify([config.edition,"uefa-qualifying",tie.id,i+1]),tieId:tie.id,stageId:window.stageId,competition:window.competition,competitionId:window.competition==="uel"?"europa":window.competition==="uecl"?"conference":window.competition,round:window.depth+1,leg:i+1,home:i===0?tie.home:tie.away,away:i===0?tie.away:tie.home,date:pair[i],kickoffHour:config.kickoffHour,played:false};
   fixtures.push(event);reserve(event);
  }
 }
 return fixtures;
}
function rescheduleDomestic<T extends DomesticReservation>(domestic:readonly T[],qualifying:readonly QualificationCalendarFixture[],config:CalendarConfig):T[]{
 const fixed=domestic.filter(f=>f.locked===true||f.played===true),movable=domestic.filter(f=>f.locked!==true&&f.played!==true);
 const {reserve,free}=occupancy([...fixed,...qualifying],config.restDays);
 const shifted:T[]=[];
 for(const f of [...movable].sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id))){
  let date=f.date;
  while(!free(f.home,date)||!free(f.away,date)){
   date=addDays(date,1);if(date>addDays(f.date,config.maxDomesticDelay))throw Error("Domestic calendar conflict: "+f.id);
  }
  const event={...f,date};shifted.push(event);reserve(event);
 }
 return [...fixed.map(f=>({...f})),...shifted].sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
}
// Pure replay from a stable snapshot. Only completed waves enter the ledger;
// independent draws become available together. No automatic score creation.
export function qualificationCalendar<T extends DomesticReservation>(slots:readonly QualificationSlot[],policy:QualificationPolicy,config:CalendarConfig,assignments:readonly QualificationAssignment[],records:readonly DatedQualificationWave[],seed:string,domestic:readonly T[],asOf:string,hour=23){
 if(typeof seed!=="string"||!seed.trim()||seed.length>256||!isCalendarDate(asOf)||!Number.isInteger(hour)||hour<0||hour>23)throw Error("Invalid qualification calendar cursor");
 if(new Set(domestic.map(f=>f.id)).size!==domestic.length||domestic.some(f=>!f.id||!f.home||!f.away||f.home===f.away||!isCalendarDate(f.date)))throw Error("Invalid domestic reservation");
 const fixed=domestic.filter(f=>f.locked===true||f.played===true);
 const plan=buildQualificationPlan(slots,policy),calendar=buildWindows(plan,config);
 const windows=new Map(calendar.windows.map(w=>[w.stageId,w])),specs=new Map(policy.stages.map(s=>[s.id,s]));
 if(new Set(records.map(r=>r.stageId)).size!==records.length||records.some(r=>!windows.has(r.stageId)))throw Error("Invalid calendar ledger");
 const ordered=[...records].sort((a,b)=>windows.get(a.stageId)!.depth-windows.get(b.stageId)!.depth||a.stageId.localeCompare(b.stageId));
 const completed:QualificationWave[]=[],completedIds=new Set<string>(),fixtures:QualificationCalendarFixture[]=[],draws:CompletedDraw[]=[];
 const replayFor=(stageId:string|null)=>{
  const prefix=completed.map(r=>specs.get(r.stageId)!);
  const order=[...prefix,...(stageId?[specs.get(stageId)!]:[]),...policy.stages.filter(s=>!completedIds.has(s.id)&&s.id!==stageId)];
  return replayQualification(slots,{...policy,stages:order},assignments,completed);
 };
 const make=(stageId:string)=>{
  const w=windows.get(stageId)!;
  if(w.dependsOn.some(id=>!completedIds.has(id)))throw Error("Qualifying dependency not completed");
  const next=replayFor(stageId).next;
  if(!next||next.id!==stageId)throw Error("Unexpected qualifying stage");
  const draw=drawWave(next,seed);
  return {draw,events:scheduleWave(draw,w,config,[...fixed,...fixtures])};
 };
 for(const record of ordered){
  const {draw,events}=make(record.stageId);
  if(JSON.stringify([...record.byes].sort())!==JSON.stringify([...draw.byes].sort())||record.ties.length!==draw.ties.length)throw Error("Qualification draw mismatch");
  const tied=new Map(record.ties.map(t=>[t.tieId,t]));
  if(tied.size!==record.ties.length)throw Error("Duplicate qualifying tie result");
  const wave={stageId:record.stageId,byes:draw.byes,ties:draw.ties.map(t=>{
   const r=tied.get(t.id),first=events.find(f=>f.tieId===t.id&&f.leg===1)!,second=events.find(f=>f.tieId===t.id&&f.leg===2)!;
   if(!r||r.home!==t.home||r.away!==t.away||r.firstFixtureId!==first.id||r.secondFixtureId!==second.id||r.firstDate!==first.date||r.secondDate!==second.date||second.date>asOf||second.date===asOf&&hour<config.kickoffHour)throw Error("Unscheduled or future qualifying result");
   return {home:r.home,away:r.away,first:r.first,second:r.second,...(r.penalties!==undefined?{penalties:r.penalties}:{})};
  })};
  completed.push(wave);completedIds.add(record.stageId);replayFor(null);
  for(const event of events){const r=tied.get(event.tieId)!,score=event.leg===1?r.first:r.second;fixtures.push({...event,played:true,score:[...score]})}
  draws.push({...draw,completed:true});
 }
 const state=replayFor(null);
 const ready=calendar.windows.filter(w=>!completedIds.has(w.stageId)&&w.dependsOn.every(id=>completedIds.has(id))).sort((a,b)=>a.depth-b.depth||a.stageId.localeCompare(b.stageId));
 for(const w of ready){const {draw,events}=make(w.stageId);fixtures.push(...events);draws.push({...draw,completed:false})}
 const fixtureIds=new Set(fixtures.map(f=>f.id));
 if(fixtureIds.size!==fixtures.length||domestic.some(f=>fixtureIds.has(f.id)))throw Error("Duplicate qualifying calendar ID");
 const result=fixtures.sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
 const domesticCalendar=rescheduleDomestic(domestic,result,config),original=new Map(domestic.map(f=>[f.id,f.date]));
 return {edition:plan.edition,status:state.status==="SPORTING_FIELDS_COMPLETE"?"SPORTING_FIELDS_COMPLETE":"AWAITING_QUALIFYING_RESULTS",calendar,draws,fixtures:result,domesticCalendar,shiftedDomestic:domesticCalendar.filter(f=>f.date!==original.get(f.id)).length,fields:state.fields,completedWaves:completed.length,readyWaves:ready.map(w=>w.stageId),overdue:result.filter(f=>!f.played&&(f.date<asOf||f.date===asOf&&hour>=f.kickoffHour)).length,liveCalendarReady:false};
}

export function simulationQualificationWindows(edition=2026){
 if(edition!==calendarConfig.edition)throw Error('Unsupported qualification calendar edition');
 return buildWindows(buildQualificationPlan(potentialSimulationAccessSlots(),routePolicy),calendarConfig);
}
export function simulationQualificationCalendar<T extends DomesticReservation>(edition:number,assignments:readonly QualificationAssignment[],records:readonly DatedQualificationWave[],seed:string,domestic:readonly T[],asOf:string,hour=23){
 if(edition!==calendarConfig.edition)throw Error('Unsupported qualification calendar edition');
 return qualificationCalendar(potentialSimulationAccessSlots(),routePolicy,calendarConfig,assignments,records,seed,domestic,asOf,hour);
}
