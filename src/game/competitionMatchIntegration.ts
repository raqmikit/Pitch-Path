import {recordQualificationLeg,qualificationRuntimeView} from './uefaQualificationRuntime';
import type {ManagerCareerState,MatchSummary} from '../types/career';
import {nextCalendarEvent,currentCalendarDate} from './unifiedCalendarEngine';
import {recordManagerMatchAndAdvance,recordPromotionMatch,playDomesticCupRound,simulateDetailedMatch,simulateDueLeagueOpponents} from './managerEngine';
import {playEuropeanUserFixture,championsCareer,type CareerEuropeanCup} from './championsCareerEngine';
import {playSuperCupCareer} from './superCupCareer';
import {recordCompetitionDetail} from './competitionMatchDetails';
import {travelPlan,travelRecord} from './travelCalendarEngine';
import {afterMatchFitness} from './medicalEngine';
import {advanceWorldSimulation} from "./worldSimulationEngine";
import {preparedMatchCareer} from './preMatchLineup';
import {isUnemployed} from './professionalCareer';
export type CompetitionMatchInput=Pick<MatchSummary,'fixtureId'|'homeGoals'|'awayGoals'|'simulated'|'stats'|'events'|'managerRating'|'scorersSummaryAr'>&{userScorers?:Array<{playerId:string;playerName:string;isAssist?:boolean}>};
export function readyCompetitionEvent(s:ManagerCareerState){const f=nextCalendarEvent(s),clock=s.board.clock;return !isUnemployed(s)&&f&&clock&&clock.date===currentCalendarDate(s)&&(clock.date>f.date||clock.date===f.date&&clock.hour>=f.kickoffHour)?f:undefined;}
export function isUserEvent(s:ManagerCareerState,f:{homeClubId:string;awayClubId:string}){return f.homeClubId===s.clubId||f.awayClubId===s.clubId;}
export function recordCompetitionMatch(s:ManagerCareerState,input:CompetitionMatchInput):ManagerCareerState{
 const f=readyCompetitionEvent(s);if(!f||f.id!==input.fixtureId||!isUserEvent(s,f)||![input.homeGoals,input.awayGoals].every(n=>Number.isSafeInteger(n)&&n>=0))return s;
 if(f.competitionType==='league'){const due=simulateDueLeagueOpponents(s,s.board.clock!.date,s.board.clock!.hour);const recorded=recordManagerMatchAndAdvance(due,{...input,calendarStrict:true});return recorded===due?s:recorded;}
 if(f.competitionType==='promotion')return recordPromotionMatch(s,input);
 const date=s.worldCareer?.qualificationRuntime&&f.competitionType==='europe'?f.date:[f.date,currentCalendarDate(s)].sort()[1];let next=s;let deciding:string|undefined;
 if(f.cupId){const due=playDomesticCupRound(s,f.cupId,undefined,undefined,{date:s.board.clock!.date,hour:s.board.clock!.hour}).state;next=playDomesticCupRound(due,f.cupId,undefined,input).state;const t=next.board.domesticCups?.find(c=>c.id===f.cupId)?.ties.find(t=>t.id===f.id);deciding=t?.penScoreAr;}
 else if(f.competitionType==='europe'&&s.worldCareer?.qualificationRuntime){
  const runtime=s.worldCareer.qualificationRuntime,fixture=qualificationRuntimeView(runtime).fixtures.find(x=>x.id===f.id);
  if(!fixture||fixture.played)return s;
  const updated=recordQualificationLeg(runtime,f.id,[input.homeGoals,input.awayGoals],s.board.clock!.date,s.board.clock!.hour);
  const trip=travelPlan(s,{...f,date:fixture.date}),pressing=s.tactics.pressing==='high'?14:s.tactics.pressing==='medium'?10:7;
  next={...s,worldCareer:{...s.worldCareer,qualificationRuntime:updated},squad:s.squad.map(p=>({...p,...afterMatchFitness(p,pressing,s.staff.fitnessLevel,trip.burden)})),board:{...s.board,transferBudget:s.board.transferBudget-trip.cost,lastMatchTravel:travelRecord(s,trip)}};
  const record=updated.records.find(r=>r.stageId===fixture.stageId),tie=record?.ties.find(t=>t.tieId===fixture.tieId);if(tie?.penalties)deciding=tie.penalties.join('-');
 }
 else if(f.competitionType==='europe'){next=playEuropeanUserFixture(s,f.competitionId as CareerEuropeanCup,f.id,date,f.kickoffHour,input);const c=championsCareer(next,f.competitionId as CareerEuropeanCup);for(const stage of c.knockout?.stages??[])for(const tie of stage.ties)if(tie.penalties&&f.id===`${f.competitionId}-${s.season}-${tie.id}-${tie.results.length-1}`)deciding=`${tie.penalties.home}-${tie.penalties.away}`;}
 else if(f.competitionType==='super'){const due=playSuperCupCareer(s,date,undefined,{date:s.board.clock!.date,hour:s.board.clock!.hour});next=playSuperCupCareer(due,date,input);const cup=next.board.superCup;const t=[...(cup?.history??[]),...(cup?.matches??[])].find(m=>m.id===f.id);deciding=t?.penalties?.join('-');if(next!==s){const trip=travelPlan(s,{...f,date});const pressing=s.tactics.pressing==='high'?14:s.tactics.pressing==='medium'?10:7;next={...next,squad:s.squad.map(p=>({...p,...afterMatchFitness(p,pressing,s.staff.fitnessLevel,trip.burden)})),board:{...next.board,transferBudget:next.board.transferBudget-trip.cost,lastMatchTravel:travelRecord(s,trip)}};}}
 if(next===s)return s;
 const home=f.homeClubId===s.clubId, gf=home?input.homeGoals:input.awayGoals,ga=home?input.awayGoals:input.homeGoals;const outcome=gf>ga?'V':gf===ga?'N':'D';
 const coach={...next.coach,careerMatches:s.coach.careerMatches+1,careerWins:s.coach.careerWins+(gf>ga?1:0),careerDraws:s.coach.careerDraws+(gf===ga?1:0),careerLosses:s.coach.careerLosses+(gf<ga?1:0),careerGoalsFor:s.coach.careerGoalsFor+gf,careerGoalsAgainst:s.coach.careerGoalsAgainst+ga};
 next={...next,coach,lastMatch:{...input,round:f.round,homeClubId:f.homeClubId,awayClubId:f.awayClubId,userClubId:s.clubId,outcome,seasonCompleted:false,events:deciding?[...input.events,{minute:90,team:home?'home':'away',type:'tactic',playerName:'ركلات الترجيح',detailAr:deciding}]:input.events}};
 return recordCompetitionDetail(s,next,f.competitionId,{...f,played:true,playedDate:date,homeGoals:input.homeGoals,awayGoals:input.awayGoals},input);
}
export function simulateCompetitionMatch(s:ManagerCareerState):ManagerCareerState{const f=readyCompetitionEvent(s);if(!f)return s;if(!isUserEvent(s,f))return advanceWorldSimulation(s,s.board.clock!.date,s.board.clock!.hour);const prepared=preparedMatchCareer(s);if(!prepared)return s;const sim=simulateDetailedMatch(prepared,f,s.season*1301+f.round*97+s.coach.careerMatches*31+17);const next=recordCompetitionMatch(prepared,{...sim,fixtureId:f.id,simulated:true});return next===prepared?s:next;}
