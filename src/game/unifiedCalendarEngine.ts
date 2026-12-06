import {advanceQualificationRuntime} from './uefaQualificationRuntime';
import {domesticCupBaseDate,domesticTwoLeg,domesticWorldId} from './unifiedDomesticCup';
import {pendingWorldPromotionDate} from "./worldPromotionCalendar";
import { combinedWorldCalendar } from "./combinedWorldCalendar";
import { europeanRoundDates, worldEuropeanCalendar } from "./worldEuropeanCalendar";
import { worldLeagueRoundDate, previewCareerPromotion, normalizeCareerResults, clubsInWorldLeague } from "./worldCareerEngine";
import {superCupDate} from "./superCupCareer";
import { SUPER_CUP_RULES } from "./superCupEngine";
import { twoLegStage } from './domesticCupRules';
import { championsCareer, knockoutFixtures, simulateEuropeanFixture } from "./championsCareerEngine";
import type { ManagerCareerState } from '../types/career';
import { addDays, seasonStart, leagueDate, isSeasonCalendarDate, isCalendarDate, seasonCalendarHorizon } from "./seasonDates";
export { addDays, seasonStart, leagueDate } from "./seasonDates";
export function weekday(date:string):number { return (new Date(date+'T00:00:00Z').getUTCDay()+6)%7; }
function validCareerCalendarDate(value:unknown,state:ManagerCareerState):value is string {
 const start=worldLeagueRoundDate(state.worldCareer,state.leagueId,1,state.totalRounds);
 if(state.worldCareer?.qualificationRuntime&&isCalendarDate(value))return value>=(start&&start<'2026-06-29'?addDays(start,-6):'2026-06-29')&&value<=seasonCalendarHorizon(state.season);
 return start?isCalendarDate(value)&&value>=addDays(start,-6)&&value<=seasonCalendarHorizon(state.season):isSeasonCalendarDate(value,state.season);
}
export function currentCalendarDate(state:ManagerCareerState):string { const stored=state.board.clock?.date; if(validCareerCalendarDate(stored,state)) return stored; return addDays(worldLeagueRoundDate(state.worldCareer,state.leagueId,state.currentRound,state.totalRounds)??leagueDate(state.season,state.currentRound),-Math.max(0,5-(state.board.clock?.dayIndex??0))); }
export function leagueCalendar(state:ManagerCareerState) { return state.fixtures.map(f=>({...f,date:f.playedDate??worldLeagueRoundDate(state.worldCareer,state.leagueId,f.round,state.totalRounds)??leagueDate(state.season,f.round),competitionId:state.leagueId,competitionType:'league' as const,kickoffHour:17})).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id)); }
export function advanceCalendar(state:ManagerCareerState,mode:'hour'|'day'|'matchday',target:string,targetHour=17) { const previous=currentCalendarDate(state); const oldHour=state.board.clock?.hour??8; if(target<previous || (target===previous&&oldHour>=targetHour))return {date:previous,hour:oldHour,dayIndex:weekday(previous),changed:false,ready:true}; let date=previous,hour=oldHour; if(mode==='matchday'){date=target;hour=targetHour;} else if(mode==='day'){date=addDays(date,1);hour=8;} else {hour+=2;if(hour>=23){date=addDays(date,1);hour=8;}} if(date>target || (date===target&&hour>targetHour)){date=target;hour=targetHour;} return {date,hour,dayIndex:weekday(date),changed:date!==previous,ready:date===target&&hour>=targetHour}; }

// Reserve complete competition windows, independent of results or current stage.
const offsets={ucl:[32,46,67,81,102,116,158,165],europa:[33,47,68,82,103,117,159,166],conference:[47,68,82,103,117,124]} as const;
type EuropeanId=keyof typeof offsets;
function calendarWindows(state:ManagerCareerState){
 const occupied=new Set(Array.from({length:state.totalRounds},(_,i)=>leagueDate(state.season,i+1)));
 const reserve=(preferred:string)=>{let date=preferred;while([addDays(date,-1),date,addDays(date,1)].some(d=>occupied.has(d)))date=addDays(date,1);occupied.add(date);return date;};
 // European competitions have disjoint entrants; share windows where possible.
 const european={} as Record<EuropeanId,string[]>;
 for(const id of ['ucl','europa','conference'] as const){
  european[id]=europeanRoundDates(state.season,id);
  if(state.worldCareer?.membershipSource!=='UEFA_2026_REFERENCE'&&championsCareer(state,id).entrants.includes(state.clubId))for(const date of european[id])occupied.add(date);
 }
 const cups: string[][]=Array.from({length:state.board.domesticCups?.length??0},()=>[]);
 const returns: string[][]=cups.map(()=>[]);
 const counts=(state.board.domesticCups??[]).map(c=>c.stageCount??4);
 for(let stage=0;stage<Math.max(0,...counts);stage++)for(let i=0;i<cups.length;i++){
  if(stage>=counts[i])continue;
  const round=Math.max(1,Math.min(state.totalRounds-1,Math.floor(state.totalRounds*(stage+1)/(counts[i]+1))));
  let preferred=addDays(leagueDate(state.season,round),i+1);
  if(stage&&preferred<=(returns[i][stage-1]??cups[i][stage-1]))preferred=addDays(returns[i][stage-1]??cups[i][stage-1],2);
  cups[i].push(reserve(preferred));
  if(domesticTwoLeg(state.board.domesticCups![i],stage)) returns[i][stage]=reserve(addDays(cups[i][stage],7));
 }
 return {european,cups,returns};
}
export function cupDate(state:ManagerCareerState,cupIndex:number,stage:number,leg=1):string {const c=state.board.domesticCups?.[cupIndex];if(c&&state.worldCareer?.domesticCupOverrides?.[state.countryId]){const pending=c.ties.filter(t=>t.stage===stage&&(t.leg??1)===leg&&!t.played);if(pending.length)return pending.map(t=>domesticCupBaseDate(c,t)).sort()[0];}const w=calendarWindows(state);const base=(leg===2?w.returns[cupIndex]?.[stage]:w.cups[cupIndex]?.[stage])??addDays(leagueDate(state.season,state.totalRounds),2+stage*2);const previous=state.board.domesticCups?.[cupIndex]?.ties.filter(t=>t.played&&t.playedDate&&(leg===2?t.stage===stage&&t.leg===1:t.stage===stage-1)).map(t=>t.playedDate!).sort().pop();return previous?[base,addDays(previous,leg===2?7:2)].sort().pop()!:base;}
export function unifiedCalendar(state:ManagerCareerState, includePlayed=false) {
 const localDates=new Map<string,string>();
 const scheduledCupDate=(i:number,stage:number,leg=1)=>{const key=`${i}:${stage}:${leg}`;if(!localDates.has(key))localDates.set(key,cupDate(state,i,stage,leg));return localDates.get(key)!;};
 const globalSchedule=combinedWorldCalendar(state);
 const finalAiDate=globalSchedule.filter(f=>f.competitionId===state.leagueId&&f.home!==state.clubId&&f.away!==state.clubId).map(f=>f.date).sort().pop();
 const userLeague=leagueCalendar(state).filter(f=>f.homeClubId===state.clubId||f.awayClubId===state.clubId);
 const lastPendingRound=Math.max(0,...userLeague.filter(f=>!f.played).map(f=>f.round));
 const globalDates=new Map(globalSchedule.map(f=>[f.id,f.date]));
 const unifiedDomestic=state.worldCareer?.membershipSource==='UEFA_2026_REFERENCE'||!!state.worldCareer?.domesticCupOverrides?.[state.countryId];
 const league=userLeague.map(f=>unifiedDomestic&&!f.played?{...f,date:globalDates.get(JSON.stringify([state.season,state.leagueId,f.round,f.homeClubId,f.awayClubId]))??f.date}:f).map(f=>!state.worldCareer?.qualificationRuntime&&!f.played&&f.round===lastPendingRound&&finalAiDate&&finalAiDate>f.date?{...f,date:finalAiDate}:f).map(f=>({...f,competitionName:'الدوري',cupId:undefined as import('../types/career').DomesticCupId|undefined}));
 const cups=(state.board.domesticCups??[]).flatMap((c,i)=>c.ties.filter(t=>t.played||(t.stage===c.currentStage&&!t.played)).map(t=>({...t,round:t.stage+1,date:t.playedDate??(state.worldCareer?.domesticCupOverrides?.[state.countryId]?globalSchedule.find(f=>f.id===domesticWorldId(c.season,t.id))?.date:undefined)??scheduledCupDate(i,t.stage,t.leg),competitionId:c.id,competitionType:'cup' as const,kickoffHour:17,competitionName:c.nameAr,cupId:c.id})));
 const scheduled=new Map(globalSchedule.filter(f=>["ucl","europa","conference"].includes(f.competitionId)).map(f=>[f.id,f.date]));
 const european=worldEuropeanCalendar(state).map(f=>({...f,date:scheduled.get(f.id)??f.date})).filter(f=>f.homeClubId===state.clubId||f.awayClubId===state.clubId).map(f=>({...f,competitionType:'europe' as const,competitionName:f.competitionId==='ucl'?'دوري أبطال أوروبا':f.competitionId==='europa'?'الدوري الأوروبي':'دوري المؤتمر الأوروبي',cupId:undefined}));
 const superCup=state.board.superCup;
 const superEvents=superCup&&superCup.season===state.season?[...(superCup.history??[]),...superCup.matches].map(m=>({...m,homeClubId:m.home,awayClubId:m.away,homeGoals:m.homeGoals??null,awayGoals:m.awayGoals??null,played:!!m.winner,round:m.id.endsWith('-2-0')?2:1,date:m.playedDate??(unifiedDomestic?globalDates.get(JSON.stringify([state.season,'super',m.id])):undefined)??superCupDate(superCup),competitionId:`super-${superCup.country}`,competitionType:'super' as const,kickoffHour:17,competitionName:SUPER_CUP_RULES[superCup.country].name,cupId:undefined})):[];
 const localRoundEvents=[...cups,...superEvents];
 const userPending=new Set(localRoundEvents.filter(f=>!f.played&&(f.homeClubId===state.clubId||f.awayClubId===state.clubId)).map(f=>`${f.competitionId}:${f.round}`));
 const agendaLocal=localRoundEvents.filter(f=>f.played||f.homeClubId===state.clubId||f.awayClubId===state.clubId||!userPending.has(`${f.competitionId}:${f.round}`));
 const regular=state.worldCareer?.qualificationRuntime?[...league,...agendaLocal,...european]:resolveCalendarConflicts([...league,...agendaLocal,...european].map(f=>({...f,date: persistedCalendarDate(state,f)})),state.clubId,currentCalendarDate(state));
 const promotion=regular.some(f=>!f.played)?[]:promotionCalendar(state,regular.map(f=>f.date).sort().slice(-1)[0]);
 return [...regular,...promotion.map(f=>({...f,date:persistedCalendarDate(state,f)}))].filter(f=>includePlayed||!f.played).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
}
// World rounds run in the background, without inserting other clubs into the user's agenda.
export function advanceEuropeanWorld(state:ManagerCareerState,date:string,hour=17):ManagerCareerState {
 if(state.worldCareer?.membershipSource==='UEFA_2026_REFERENCE'){
  const runtime=state.worldCareer.qualificationRuntime;if(!runtime)return state;
  const updated=advanceQualificationRuntime(runtime,state.clubId,date,hour);
  return updated===runtime?state:{...state,worldCareer:{...state.worldCareer,qualificationRuntime:updated}};
 }
 let next=state;
 for(let pass=0;pass<12;pass++){
  const schedule=combinedWorldCalendar(next).filter(f=>['ucl','europa','conference'].includes(f.competitionId)&&!('played' in f&&f.played));
  const before=next;
  for(const f of schedule)next=simulateEuropeanFixture(next,f.competitionId as EuropeanId,f.id,f.date,date,hour,f.kickoffHour);
  if(next===before)break;
 }
 return next;
}
// Keep completed fixtures immutable; postpone pending events in original chronological order.
export function resolveCalendarConflicts<T extends {id:string;date:string;played:boolean;homeClubId:string;awayClubId:string}>(events:T[],clubId:string,today:string):T[]{
 const involved=(f:T)=>f.homeClubId===clubId||f.awayClubId===clubId;
 const occupied=new Set(events.filter(f=>f.played&&involved(f)).map(f=>f.date));
 const sorted=[...events].sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
 let previous='';
 return sorted.map(f=>{if(f.played||!involved(f))return f;let date=[f.date,today,previous?addDays(previous,2):''].sort().pop()!;
 while([addDays(date,-1),date,addDays(date,1)].some(d=>occupied.has(d)))date=addDays(date,1);
 occupied.add(date);previous=date;return {...f,date};});
}
export function nextCalendarEvent(state:ManagerCareerState) {return unifiedCalendar(state)[0];}

export function worldSeasonCompletionDate(state:ManagerCareerState):string|undefined {
 if(!state.pendingSeasonRecap||!state.fixtures.every(f=>f.played))return;
 const schedule=combinedWorldCalendar(state),world=state.worldCareer;
 const pending=new Set(Object.entries(world?.domesticCupOverrides??{}).filter(([country])=>country!==state.countryId).flatMap(([,cups])=>cups.filter(c=>!c.completed).map(c=>c.id)));
 const cupDate=schedule.filter(f=>pending.has(f.competitionId as any)&&!f.played).map(f=>f.date).sort().pop();
 return [pendingWorldPromotionDate(state,schedule),cupDate].filter((d):d is string=>!!d).sort().pop();
}
export function seasonReady(state:ManagerCareerState):boolean {if(state.worldCareer?.membershipSource==='UEFA_2026_REFERENCE')return false;return Boolean(state.pendingSeasonRecap)&&state.fixtures.every(f=>f.played)&&!nextCalendarEvent(state)&&!worldSeasonCompletionDate(state);}

export function promotionCalendar(state:ManagerCareerState,lastDate?:string){
 const w=state.worldCareer;if(!w||w.membershipSource==='UEFA_2026_REFERENCE'||w.season!==state.season||w.membership[state.clubId]!==state.leagueId||!state.fixtures.every(f=>f.played))return [];
 const scores=state.board.promotionScores??{};const results=normalizeCareerResults(clubsInWorldLeague(w,state.leagueId),state.fixtures);
 const plans=previewCareerPromotion(w,state.leagueId,results,scores,combinedWorldCalendar(state));const start=addDays(lastDate??leagueDate(state.season,state.totalRounds),4);
 return plans.flatMap(p=>{const semi=p.matches.slice(0,2);const pending=semi.some(m=>(m.home===state.clubId||m.away===state.clubId)&&!scores[m.id]);return p.matches.filter(m=>(m.home===state.clubId||m.away===state.clubId)&&(m.stage!=="final"||!pending)).map(m=>({...m,homeClubId:m.home,awayClubId:m.away,homeGoals:scores[m.id]?.homeGoals??null,awayGoals:scores[m.id]?.awayGoals??null,played:!!scores[m.id],round:m.stage==="final"?2:1,date:scores[m.id]?.playedDate??(m.stage==="final"?[addDays(start,7),...semi.map(x=>addDays(scores[x.id]?.playedDate??start,7))].sort().slice(-1)[0]:start),competitionId:"promotion",competitionType:"promotion" as const,competitionName:"ملحق الصعود",kickoffHour:17,cupId:undefined}));});
}

// Persist only pending user fixtures, scoped to the current club and season.
function persistedCalendarDate(state:ManagerCareerState,f:{id:string;date:string;played:boolean}):string {
 const saved=state.board.calendarSchedule;const date=saved?.dates?.[f.id];
 return !f.played&&saved?.season===state.season&&saved.clubId===state.clubId&&validCareerCalendarDate(date,state)&&date>=f.date?date:f.date;
}
export function persistCalendarSchedule(state:ManagerCareerState):ManagerCareerState {
 const dates=Object.fromEntries(unifiedCalendar(state).filter(f=>f.homeClubId===state.clubId||f.awayClubId===state.clubId).map(f=>[f.id,f.date]));
 return {...state,board:{...state.board,calendarSchedule:{season:state.season,clubId:state.clubId,dates}}};
}
