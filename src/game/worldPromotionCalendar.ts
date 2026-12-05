import type {ManagerCareerState} from '../types/career';
import type {WorldCalendarFixture} from './worldCalendarEngine';
import {clubsInWorldLeague,normalizeCareerResults,previewCareerPromotion,worldLeagueResults} from './worldCareerEngine';
import {addDays,leagueDate} from './seasonDates';
import {resolveGlobalConflicts,type Reservation} from './globalConflictEngine';
import type {PromotionScores} from './promotionEngine';
// The foreign playoff route becomes visible only after its participating divisions
// have completed. Keep the managed route exclusively in the playable career engine.
export function worldPromotionCalendar(s:ManagerCareerState,date:string,hour:number,schedule:readonly WorldCalendarFixture[]){
 const w=s.worldCareer;if(!w||w.membershipSource==='UEFA_2026_REFERENCE'||w.season!==s.season)return [];
 schedule=schedule.filter(f=>!f.competitionId.startsWith("promotion:"));
 const latest=new Map<string,string>();for(const f of schedule){if(w.membership[f.home]!==f.competitionId||w.membership[f.away]!==f.competitionId)continue;if(f.date>(latest.get(f.competitionId)??''))latest.set(f.competitionId,f.date);}
 if(![...latest.values()].some(d=>addDays(d,4)<=date))return [];
 const managed=clubsInWorldLeague(w,s.leagueId).length>0;const finished=managed&&s.fixtures.every(f=>f.played);
 const results=finished?normalizeCareerResults(clubsInWorldLeague(w,s.leagueId),s.fixtures):managed?worldLeagueResults(w,s.leagueId,'9999-12-31',17,schedule):[];
 const plans=previewCareerPromotion(w,managed?s.leagueId:'',results,finished?s.board.promotionScores:undefined,schedule);
 const reserved:Reservation[]=[...schedule];
 const conflictsFor=(matches:readonly {home:string;away:string}[])=>{const clubs=new Set(matches.flatMap(m=>[m.home,m.away]));return reserved.filter(f=>clubs.has(f.home)||clubs.has(f.away));};
 const due=(d:string)=>d<date||d===date&&hour>=17;
 return plans.filter(p=>p.lower!==s.leagueId&&p.upper!==s.leagueId).flatMap(p=>{
  const last=[latest.get(p.lower),latest.get(p.upper)].filter((d):d is string=>!!d).sort().pop();if(!last||!due(last))return [];
  const start=addDays(last,4);
  const semi=resolveGlobalConflicts(p.matches.slice(0,2).map(m=>({...m,date:w.worldPromotionScores?.[m.id]?.playedDate??[start,m.date].sort().pop()!,played:!!w.worldPromotionScores?.[m.id]})),conflictsFor(p.matches.slice(0,2)));
  reserved.push(...semi);
  const rows=semi.map(m=>({...m,played:due(m.date)}));
  if(rows.every(m=>m.played)){
   const final=p.matches[2];const d=w.worldPromotionScores?.[final.id]?.playedDate??[final.date,addDays(semi.map(m=>m.date).sort().pop()!,7)].sort().pop()!;
   const scheduled=resolveGlobalConflicts([{...final,date:d,played:!!w.worldPromotionScores?.[final.id]}],conflictsFor([final]))[0];
   reserved.push(scheduled);rows.push({...scheduled,played:due(scheduled.date)});
  }
  return rows.map(m=>({id:m.id,competitionId:'promotion:'+p.lower,round:m.stage==='final'?2:1,home:m.home,away:m.away,date:m.date,kickoffHour:17,played:m.played,...(m.played?{result:{home:m.home,away:m.away,homeGoals:m.homeGoals,awayGoals:m.awayGoals,playedDate:m.date,penalties:m.penalties}}:{})}));
 });
}
export function settleWorldPromotion(s:ManagerCareerState,date:string,hour:number,schedule:readonly WorldCalendarFixture[]):PromotionScores|undefined{
 const w=s.worldCareer;if(!w)return;const prior=w.worldPromotionScores??{};let changed=false;const scores={...prior};for(const f of worldPromotionCalendar(s,date,hour,schedule))if(f.result&&!scores[f.id]){scores[f.id]=f.result;changed=true;}return changed?scores:undefined;
}

// A season may close only once every foreign playoff has a persisted result.
export function pendingWorldPromotionDate(s:ManagerCareerState,schedule:readonly WorldCalendarFixture[]):string|undefined {
 const w=s.worldCareer;if(!w||w.season!==s.season||w.membership[s.clubId]!==s.leagueId||!s.pendingSeasonRecap||!s.fixtures.every(f=>f.played))return;
 return worldPromotionCalendar(s,'9999-12-31',17,schedule).filter(f=>!w.worldPromotionScores?.[f.id]).map(f=>f.date).sort().pop();
}
