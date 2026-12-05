import { CUP_NAMES, startCup, advanceCup, type CupCountry, type CupScore } from './domesticCupEngine';
import { addDays, seasonStart } from './seasonDates';
import {projectDomesticCup} from './unifiedDomesticCup';
import type {WorldCareer} from './worldCareerEngine';
import type { WorldCalendarFixture } from './worldCalendarEngine';
export type WorldCupEvent = WorldCalendarFixture & {result?:CupScore;winner?:string;leg?:1|2;tieId?:string};
// Replay the same random stream as the original season rollover, including other countries.
export function worldDomesticCalendar(season:number, throughDate:string, hour=17, calendar?:readonly WorldCalendarFixture[],world?:WorldCareer){
 if(world?.membershipSource==='UEFA_2026_REFERENCE')return [];
 const scheduled=new Map(calendar?.map(f=>[f.id,f]));
 let seed=season>>>0; const rng=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;
 return (Object.keys(CUP_NAMES) as CupCountry[]).map(country=>{
  let cup=startCup(country,rng()); const byes=[...cup.byes]; const events:WorldCupEvent[]=[]; let finalists:string[]=[]; let champion:string|null=null; let previousComplete=true;
  while(!cup.champion){
   const date=addDays(seasonStart(season),18+(cup.round-1)*28);

   const scores=cup.matches.map(m=>{const h=rng()%5,a=rng()%4;return {id:m.id,homeGoals:h,awayGoals:a,...(h===a?{penalties:[5,4] as [number,number]}:{})};});
   const roundEvents:WorldCupEvent[]=cup.matches.map((m,i)=>{
    const id=JSON.stringify([season,'cup',m.id]);const saved=scheduled.get(id);
    const actualDate=saved?.date??date,kickoffHour=saved?.kickoffHour??17;
    const visible=previousComplete&&(actualDate<throughDate||(actualDate===throughDate&&hour>=kickoffHour));
    return {id,competitionId:`cup-${country}`,round:cup.round,home:m.home,away:m.away,date:actualDate,kickoffHour,...(visible?{result:scores[i]}:{})};
   });
   if(previousComplete)events.push(...roundEvents);
   previousComplete=previousComplete&&roundEvents.every(e=>!!e.result);
   const final=cup.matches[0]; cup=advanceCup(cup,scores);
   if(previousComplete&&cup.champion){champion=cup.champion;finalists=[champion,final.home===champion?final.away:final.home];}
  }
  const snapshot=world?.domesticCupOverrides?.[country]?.find(c=>c.id!=='en-efl-cup');
  return snapshot?{country,...projectDomesticCup(snapshot,throughDate,hour,calendar)}:{country,events,champion,finalists,byes};
 });
}
