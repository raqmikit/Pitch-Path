import {domesticWorldId,projectDomesticCup} from './unifiedDomesticCup';
import {worldCalendar,initialWorldCareer,worldLeaguePolicy} from './worldCareerEngine';
import {worldExtraCompetitions} from './worldExtraCompetitions';
import {worldDomesticCalendar} from './worldDomesticCalendar';
import {worldEuropeanCalendar} from './worldEuropeanCalendar';
import {resolveGlobalConflicts,type Reservation} from './globalConflictEngine';
import {superCupDate} from "./superCupCareer";
import {addDays,isCalendarDate,isSeasonCalendarDate,seasonCalendarHorizon} from './seasonDates';
import type {ManagerCareerState} from '../types/career';
// Resolve each cup round only after every tie in its preceding round.
export function resolveDomesticCupRounds<T extends Reservation & {competitionId:string;round:number}>(cups:readonly T[],fixed:readonly Reservation[]=[]):T[]{
 const resolved:T[]=[];
 const competitions=[...new Set(cups.map(f=>f.competitionId))].sort();
 for(const competition of competitions){
  const matches=cups.filter(f=>f.competitionId===competition);
  let previous:string|undefined;
  for(const round of [...new Set(matches.map(f=>f.round))].sort((a,b)=>a-b)){
   const group=matches.filter(f=>f.round===round);const earliest=previous?addDays(previous,group.some(f=>"leg" in f&&f.leg===2)?7:2):undefined;
   const pending=group.map(f=>earliest&&f.date<earliest&&!f.played?{...f,date:earliest}:f);
   const scheduled=resolveGlobalConflicts(pending,[...fixed,...resolved]);
   resolved.push(...scheduled);
   previous=scheduled.reduce((latest,f)=>f.date>latest?f.date:latest,'');
  }
 }
 return resolved;
}
// Planning projection only: simulation cursors are not changed by this function.
export function combinedWorldCalendar(state:ManagerCareerState){
 const world=state.worldCareer??initialWorldCareer(state.season);if(!world||world.season!==state.season)return [];
 const locks=world.simulationDates??{};
 // Active qualification events are immutable reservations; domestic league events yield.
 if(world.qualificationRuntime){
  const european=worldEuropeanCalendar(state).map(f=>({id:f.id,competitionId:f.competitionId,round:f.round,home:f.homeClubId,away:f.awayClubId,date:f.date,kickoffHour:f.kickoffHour,played:f.played}));
  const league=worldCalendar(world).map(f=>({...f,date:locks[f.id]??f.date,played:!!locks[f.id]}));
  const fixed=league.filter(f=>f.played),occupied=new Map<string,Set<string>>();
  for(const d of fixed)for(const club of [d.home,d.away]){const dates=occupied.get(club)??new Set<string>();dates.add(d.date);occupied.set(club,dates);}
  for(const f of european)for(const club of [f.home,f.away])if([-1,0,1].some(n=>occupied.get(club)?.has(addDays(f.date,n))))throw Error('Locked domestic match conflicts with qualification');
  const scheduled=resolveGlobalConflicts(league.filter(f=>!f.played),[...fixed,...european]);
  return [...fixed,...scheduled,...european].sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
 }
 const playedPromotion=Object.entries(world.worldPromotionScores??{}).flatMap(([id,m])=>m.playedDate?[{id,competitionId:'promotion:'+id.split(':')[2],round:id.endsWith(':3')?2:1,home:m.home,away:m.away,date:m.playedDate,kickoffHour:17,played:true}]:[]);
 const superLocks=new Map(Object.values(world.superCupOverrides??{}).flatMap(c=>[...(c.history??[]),...c.matches].filter(m=>m.winner&&m.playedDate).map(m=>[JSON.stringify([world.season,'super',m.id]),m.playedDate!] as const)));
 const domesticLocks=new Map(Object.entries({...world.domesticCupOverrides,...(world.domesticCupOverrides?.[state.countryId]&&state.board.domesticCups?.length?{[state.countryId]:state.board.domesticCups}:{})}).flatMap(([,cups])=>cups.flatMap(c=>c.ties.filter(t=>t.played&&t.playedDate).map(t=>[domesticWorldId(c.season,t.id),t.playedDate!] as const))));
 const planningWorld=world.domesticCupOverrides?.[state.countryId]&&state.board.domesticCups?.length?{...world,domesticCupOverrides:{...world.domesticCupOverrides,[state.countryId]:state.board.domesticCups}}:world;
 const activeUnified=!!world.domesticCupOverrides?.[state.countryId]&&!!state.board.domesticCups?.length;
 const activeIds=new Set((state.board.domesticCups??[]).map(c=>c.id));
 const knownActive=new Set((state.board.domesticCups??[]).flatMap(c=>c.ties.map(t=>domesticWorldId(c.season,t.id))));
 const activeSuper=activeUnified&&state.board.superCup?.season===state.season?state.board.superCup:undefined;
 const superEvents=activeSuper?[...(activeSuper.history??[]),...activeSuper.matches].map(m=>({id:JSON.stringify([world.season,'super',m.id]),competitionId:'super-'+activeSuper.country,round:m.id.endsWith('-2-0')?2:1,home:m.home,away:m.away,date:m.playedDate??superCupDate(activeSuper),kickoffHour:17,played:!!m.winner})):[];
 const cups=[...worldDomesticCalendar(world.season,'9999-12-31',17,undefined,planningWorld).flatMap(c=>c.events),...worldExtraCompetitions(planningWorld,'9999-12-31',17,[],state.countryId).flatMap(c=>c.events),...(planningWorld.domesticCupOverrides?.[state.countryId]?.filter(c=>c.id==='en-efl-cup').flatMap(c=>projectDomesticCup(c,'9999-12-31').events)??[])].filter(f=>!activeUnified||!activeIds.has(f.competitionId as any)||knownActive.has(f.id)).map(({result,...f})=>({...f,...(domesticLocks.get(f.id)||superLocks.get(f.id)||locks[f.id]?{date:domesticLocks.get(f.id)??superLocks.get(f.id)??locks[f.id],played:true}:{})}));
 cups.push(...superEvents);
 const european=worldEuropeanCalendar(state).map(f=>({id:f.id,competitionId:f.competitionId,round:f.round,home:f.homeClubId,away:f.awayClubId,date:f.date,kickoffHour:f.kickoffHour,played:f.played}));
 const saved=state.board.calendarSchedule;
 const dates=saved?.season===state.season&&saved.clubId===state.clubId?saved.dates:{};
 const policy=worldLeaguePolicy(world,state.leagueId);
 const valid=(d:unknown):d is string=>policy?isCalendarDate(d)&&d>=addDays(policy.start,-6)&&d<=seasonCalendarHorizon(state.season):isSeasonCalendarDate(d,state.season);
 if(activeUnified){const localIds=new Map((state.board.domesticCups??[]).flatMap(c=>c.ties.map(t=>[domesticWorldId(c.season,t.id),t.id] as const)));for(const m of cups){const id=localIds.get(m.id);if(!m.played&&id&&valid(dates[id])&&dates[id]>m.date)m.date=dates[id];}}
 const userLeague=new Map(state.fixtures.filter(f=>f.played||f.homeClubId===state.clubId||f.awayClubId===state.clubId).map(f=>[JSON.stringify([state.season,state.leagueId,f.round,f.homeClubId,f.awayClubId]),f]));
 const leagueEvents=worldCalendar(world).map(f=>({...f,...(locks[f.id]?{date:locks[f.id],played:true}:{})}));
 const fixedLeague=leagueEvents.flatMap(f=>{const local=userLeague.get(f.id);const date=local?.played?local.playedDate:local?dates[local.id]:undefined;return locks[f.id]?[{...f,date:locks[f.id],played:true}]:(local?.played?isCalendarDate(date):valid(date)&&(!policy||date>=f.date))?[{...f,date:date!,played:!!local?.played}]:[];});
 const fixedEuropean=european.filter(f=>f.played||((f.home===state.clubId||f.away===state.clubId)&&valid(dates[f.id]))).map(f=>({...f,date:f.played?f.date:dates[f.id]}));
 const fixedReservations=resolveGlobalConflicts([...fixedLeague,...fixedEuropean],[...cups.filter(f=>f.played),...playedPromotion]);
 const leagueIds=new Set(fixedLeague.map(f=>f.id));
 const lockedLeague=fixedReservations.filter(f=>leagueIds.has(f.id));
 const lockedEuropean=fixedReservations.filter(f=>!leagueIds.has(f.id));
 const fixedIds=new Set(fixedReservations.map(f=>f.id));
 const resolvedCups=resolveDomesticCupRounds(cups,[...fixedReservations,...leagueEvents.filter(f=>f.played),...playedPromotion]);
 const resolved=[...lockedEuropean,...resolveGlobalConflicts(european.filter(f=>!fixedIds.has(f.id)),[...resolvedCups,...fixedReservations,...playedPromotion])];
 const leagues=[...lockedLeague,...resolveGlobalConflicts(leagueEvents.filter(f=>!fixedIds.has(f.id)),[...resolvedCups,...resolved,...lockedLeague,...playedPromotion])];
 return [...resolvedCups,...resolved,...leagues,...playedPromotion].sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
}
