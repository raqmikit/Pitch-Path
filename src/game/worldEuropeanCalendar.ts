import {qualificationRuntimeView} from './uefaQualificationRuntime';
import {addDays, seasonStart} from './seasonDates';
import {championsCareer, knockoutFixtures, type CareerEuropeanCup} from './championsCareerEngine';
import type {ManagerCareerState} from '../types/career';
const offsets={ucl:[32,46,67,81,102,116,158,165],europa:[33,47,68,82,103,117,159,166],conference:[47,68,82,103,117,124]} as const;
export const europeanCompetitions=['ucl','europa','conference'] as const;
export function europeanRoundDates(season:number,cup:CareerEuropeanCup):string[]{
 const dates=offsets[cup].map(n=>addDays(seasonStart(season),n));
 for(let i=0;i<9;i++)dates.push(addDays(dates[dates.length-1],7));
 return dates;
}
export function worldEuropeanCalendar(state:ManagerCareerState){
 if(state.worldCareer?.membershipSource==='UEFA_2026_REFERENCE'){
  const runtime=state.worldCareer.qualificationRuntime;if(!runtime)return [];
  return qualificationRuntimeView(runtime).fixtures.map(f=>({id:f.id,round:f.round,homeClubId:f.home,awayClubId:f.away,played:f.played,homeGoals:f.score?.[0]??null,awayGoals:f.score?.[1]??null,playedDate:f.played?f.date:undefined,competitionId:f.competitionId as typeof europeanCompetitions[number],date:f.date,kickoffHour:f.kickoffHour}));
 }
 return europeanCompetitions.flatMap(cup=>{const c=championsCareer(state,cup);const dates=europeanRoundDates(state.season,cup);return [...c.fixtures,...knockoutFixtures(c,cup)].map(f=>({...f,competitionId:cup,date:f.playedDate??dates[f.round-1],kickoffHour:17}));}).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
}
