import {projectDomesticCup} from './unifiedDomesticCup';
import type {ManagerCareerState} from '../types/career';
import {combinedWorldCalendar} from './combinedWorldCalendar';
import {advanceEuropeanWorld,currentCalendarDate} from './unifiedCalendarEngine';
import {playDomesticCupRound,simulateDueLeagueOpponents} from './managerEngine';
import {playSuperCupCareer} from './superCupCareer';
import {settleWorldPromotion} from './worldPromotionCalendar';
import {worldExtraCompetitions} from './worldExtraCompetitions';
import {worldDomesticCalendar} from './worldDomesticCalendar';
// Date-gated background work; never plays the managed club or advances its clock.
export function advanceWorldSimulation(state:ManagerCareerState,date=currentCalendarDate(state),hour=state.board.clock?.hour??8):ManagerCareerState {
 const clock=state.board.clock;
 if(!clock||date>clock.date||date===clock.date&&hour>clock.hour)return state;
 let next=simulateDueLeagueOpponents(state,date,hour);
 for(let pass=0;pass<24;pass++){
  const before=next;
  for(const cup of next.board.domesticCups??[])next=playDomesticCupRound(next,cup.id,undefined,undefined,{date,hour}).state;
  next=playSuperCupCareer(next,date,undefined,{date,hour});
  if(next===before)break;
 }
 if(!next.worldCareer?.qualificationRuntime)next=advanceEuropeanWorld(next,date,hour);
 const world=next.worldCareer;if(!world||world.season!==next.season)return next;
 const schedule=combinedWorldCalendar(next);const dates={...world.simulationDates};let changed=false;
 const due=(f:{date:string;kickoffHour:number})=>f.date<date||f.date===date&&f.kickoffHour<=hour;
 const add=(f:{id:string;date:string})=>{if(!dates[f.id]){dates[f.id]=f.date;changed=true;}};
 for(const f of schedule)if((world.membershipSource!=='UEFA_2026_REFERENCE'||!!world.qualificationRuntime)&&f.competitionId!==next.leagueId&&world.membership[f.home]===f.competitionId&&world.membership[f.away]===f.competitionId&&due(f))add(f);
 for(const cup of worldDomesticCalendar(next.season,date,hour,schedule,world))if(cup.country!==next.countryId)for(const f of cup.events)if(f.result)add(f);
 for(const cup of worldExtraCompetitions(world,date,hour,schedule,next.countryId))for(const f of cup.events)if(f.result)add(f);
 let domesticCupOverrides=world.domesticCupOverrides;
 for(const [country,cups] of Object.entries(domesticCupOverrides??{}))if(country!==next.countryId){const updated=cups.map(c=>projectDomesticCup(c,date,hour,schedule).cup);if(updated.some((c,i)=>c!==cups[i])){domesticCupOverrides={...domesticCupOverrides,[country]:updated};changed=true;}}
 const playoffs=settleWorldPromotion(next,date,hour,schedule);
 const locked=changed||playoffs?{...next,worldCareer:{...world,simulationDates:dates,...(domesticCupOverrides?{domesticCupOverrides}:{}),...(playoffs?{worldPromotionScores:playoffs}:{})}}:next;
 return locked.worldCareer?.qualificationRuntime?advanceEuropeanWorld(locked,date,hour):locked;
}
