import policy from '../data/global/uefaQualificationSimulation2026.json';
import {potentialSimulationAccessSlots} from './uefaAccessSimulationPolicy';
export type QualificationSlot={id:string;association:string;competition:string;stage:string;path:string;availability:string};
export type QualificationAssignment={slotId:string;clubId:string;association:string};
export type QualificationTie={home:string;away:string;first:readonly number[];second:readonly number[];penalties?:readonly number[]};
export type QualificationWave={stageId:string;ties:readonly QualificationTie[];byes:readonly string[]};
type FieldKey='ucl'|'uel'|'uecl'|'eliminated';
const fieldKeys:FieldKey[]=['ucl','uel','uecl','eliminated'];
type QualificationSpec={id:string;competition:string;stage:string;path:string;inputs:string[];target:number};
type QualificationPolicy={version:number;edition:number;mode:string;calendarReady:boolean;stages:QualificationSpec[];sinks:Record<FieldKey,string[]>};
type QualificationStage=QualificationSpec&{entrants:number;ties:number;byes:number;legs:number};
type QualificationCompleted={stageId:string;winners:string[];losers:string[]};
export type QualificationReplay={status:string;completed:QualificationCompleted[];next:(QualificationStage&{clubs:QualificationAssignment[]})|null;fields:Record<FieldKey,QualificationAssignment[]>|null};
// Conservation-checked routing graph. Every entry slot and every outcome is consumed exactly once.
export function buildQualificationPlan(slots:readonly QualificationSlot[],policy:QualificationPolicy){
 if(policy.version!==1||policy.edition!==2026||policy.mode!=="TOP20_RANK21_QUALIFYING_SIMULATION"||policy.calendarReady!==false)throw Error("Invalid qualifying policy");
 if(slots.length!==242||new Set(slots.map(s=>s.id)).size!==slots.length||slots.some(s=>!s.id||!s.association||s.availability!=="POTENTIAL"))throw Error("Invalid qualifying slot inventory");
 const counts=new Map<string,number>();
 for(const s of slots){const key=["start",s.competition,s.stage,s.path].join(":");counts.set(key,(counts.get(key)??0)+1)}
 const take=(key:string)=>{if(!counts.has(key))throw Error("Missing or repeated qualifying route "+key);const n=counts.get(key)!;counts.delete(key);return n};
 const ids=new Set<string>(),stages:QualificationStage[]=[];
 for(const spec of policy.stages){
  if(!spec.id||ids.has(spec.id)||!["ucl","uel","uecl"].includes(spec.competition)||!["q1","q2","q3","playoff"].includes(spec.stage)||!spec.inputs.length)throw Error("Invalid qualifying stage");
  ids.add(spec.id);const entrants=spec.inputs.reduce((n,k)=>n+take(k),0);
  const ties=entrants-spec.target,byes=entrants-2*ties;
  if(!Number.isSafeInteger(spec.target)||ties<1||byes<0)throw Error("Invalid qualifying wave capacity "+spec.id);
  counts.set("win:"+spec.id,spec.target);counts.set("loss:"+spec.id,ties);
  stages.push({...spec,entrants,ties,byes,legs:2});
 }
 const fields={ucl:0,uel:0,uecl:0,eliminated:0};
 for(const key of fieldKeys)fields[key]=policy.sinks[key].reduce((n,k)=>n+take(k),0);
 if(counts.size||fields.ucl!==36||fields.uel!==36||fields.uecl!==36||fields.eliminated!==slots.length-108)throw Error("Incomplete qualifying route conservation");
 return {edition:policy.edition,mode:policy.mode,startingSlots:slots.length,fields,stages,sinks:policy.sinks,totalTies:stages.reduce((n,s)=>n+s.ties,0),totalMatches:stages.reduce((n,s)=>n+s.ties*2,0),routePlanReady:true,calendarReady:false};
}
// Read-only replay. A complete wave needs every entrant exactly once, with two scores per tie.
// Second leg reverses home/away; penalties are in second-leg home/away order.
export function replayQualification(slots:readonly QualificationSlot[],policy:QualificationPolicy,assignments:readonly QualificationAssignment[],ledger:readonly QualificationWave[]):QualificationReplay{
 const plan=buildQualificationPlan(slots,policy);
 if(assignments.length!==slots.length||new Set(assignments.map(a=>a.slotId)).size!==slots.length||new Set(assignments.map(a=>a.clubId)).size!==slots.length||assignments.some(a=>!a.clubId))throw Error("Incomplete or duplicate club assignments");
 const slotMap=new Map(slots.map(s=>[s.id,s])),pools=new Map<string,QualificationAssignment[]>();
 for(const a of assignments){const slot=slotMap.get(a.slotId);if(!slot||slot.association!==a.association)throw Error("Invalid club-slot association");const key=["start",slot.competition,slot.stage,slot.path].join(":");const pool=pools.get(key)??[];pool.push({clubId:a.clubId,association:a.association,slotId:a.slotId});pools.set(key,pool)}
 const take=(key:string)=>{const pool=pools.get(key);if(!pool)throw Error("Missing or repeated club route "+key);pools.delete(key);return pool};
 if(ledger.length>plan.stages.length)throw Error("Unexpected qualifying ledger");
 const completed:QualificationCompleted[]=[];
 for(let i=0;i<plan.stages.length;i++){
  const stage=plan.stages[i],entrants=stage.inputs.flatMap(take);
  if(entrants.length!==stage.entrants||new Set(entrants.map(a=>a.clubId)).size!==entrants.length)throw Error("Stage entrant mismatch");
  if(i===ledger.length)return {status:"AWAITING_DRAW_AND_RESULTS",completed,next:{...stage,clubs:entrants.sort((a,b)=>a.clubId.localeCompare(b.clubId))},fields:null};
  const record=ledger[i];
  if(record.stageId!==stage.id||record.ties.length!==stage.ties||record.byes.length!==stage.byes)throw Error("Invalid qualifying wave record");
  const byId=new Map(entrants.map(a=>[a.clubId,a])),seen=new Set<string>(),winners:QualificationAssignment[]=[],losers:QualificationAssignment[]=[];
  const claim=(id:string)=>{const a=byId.get(id);if(!a||seen.has(id))throw Error("Unknown or duplicate wave club");seen.add(id);return a};
  for(const id of record.byes)winners.push(claim(id));
  for(const tie of record.ties){
   const a=claim(tie.home),b=claim(tie.away);
   if(a.association===b.association)throw Error("Same association qualifying tie");
   if(!Array.isArray(tie.first)||tie.first.length!==2||!Array.isArray(tie.second)||tie.second.length!==2||![...tie.first,...tie.second].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error("Invalid two-leg scores");
   const ga=tie.first[0]+tie.second[1],gb=tie.first[1]+tie.second[0];
   if(!Number.isSafeInteger(ga)||!Number.isSafeInteger(gb))throw Error("Invalid aggregate score");
   let aWins=ga>gb;
   if(ga===gb){if(!Array.isArray(tie.penalties)||tie.penalties.length!==2||!tie.penalties.every(n=>Number.isSafeInteger(n)&&n>=0)||tie.penalties[0]===tie.penalties[1])throw Error("Tied aggregate requires penalties");aWins=tie.penalties[1]>tie.penalties[0]}
   else if(tie.penalties!==undefined)throw Error("Unnecessary penalties");
   winners.push(aWins?a:b);losers.push(aWins?b:a);
  }
  if(seen.size!==entrants.length||winners.length!==stage.target||losers.length!==stage.ties)throw Error("Incomplete qualifying wave");
  pools.set("win:"+stage.id,winners);pools.set("loss:"+stage.id,losers);
  completed.push({stageId:stage.id,winners:winners.map(a=>a.clubId),losers:losers.map(a=>a.clubId)});
 }
 const fields:Record<FieldKey,QualificationAssignment[]>={ucl:[],uel:[],uecl:[],eliminated:[]};
 for(const key of fieldKeys)fields[key]=plan.sinks[key].flatMap(take);
 const final=Object.values(fields).flat();
 if(pools.size||final.length!==slots.length||new Set(final.map(a=>a.clubId)).size!==slots.length||fieldKeys.slice(0,3).some(k=>fields[k].length!==36))throw Error("Invalid final qualifying fields");
 return {status:"SPORTING_FIELDS_COMPLETE",completed,next:null,fields};
}
export function simulationQualificationPlan(edition=2026){
 if(edition!==policy.edition)throw Error('Unsupported qualification simulation edition');
 return buildQualificationPlan(potentialSimulationAccessSlots(),policy);
}
export function replaySimulationQualification(edition:number,assignments:readonly QualificationAssignment[],ledger:readonly QualificationWave[]){
 if(edition!==policy.edition)throw Error('Unsupported qualification simulation edition');
 return replayQualification(potentialSimulationAccessSlots(),policy,assignments,ledger);
}
