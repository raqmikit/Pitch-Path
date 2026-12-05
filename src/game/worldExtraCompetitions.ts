import {projectDomesticCup} from './unifiedDomesticCup';
import type {WorldCareer} from './worldCareerEngine';
import type {WorldCalendarFixture} from './worldCalendarEngine';
import {WORLD_LEAGUES} from '../data/worldDatabase';
import {createSuperCup,advanceSuperCup,simulateSuperCupMatch,SUPER_CUP_RULES,type SuperCup} from './superCupEngine';
import {startCup,advanceCup} from './domesticCupEngine';
import {addDays,seasonStart} from './seasonDates';
import type {WorldCupEvent} from './worldDomesticCalendar';
export type WorldExtraEdition={id:string;country:string;entrants:string[];events:WorldCupEvent[];champion?:string;runnerUp?:string;superCup?:SuperCup};
// Foreign competition projection uses the same clock gate as the primary cups.
// No future-round participants are exposed before their prerequisite round finishes.
export function worldExtraCompetitions(world:WorldCareer,date:string,hour=17,schedule:readonly WorldCalendarFixture[]=[],excludedCountry?:string):WorldExtraEdition[]{
 if(world.membershipSource==='UEFA_2026_REFERENCE')return [];
 const byId=new Map(schedule.map(f=>[f.id,f]));
 const due=(f:WorldCalendarFixture)=>f.date<date||f.date===date&&f.kickoffHour<=hour;
 const event=(id:string,competitionId:string,round:number,home:string,away:string,base:string):WorldCupEvent=>({id,competitionId,round,home,away,date:world.simulationDates?.[id]??byId.get(id)?.date??base,kickoffHour:byId.get(id)?.kickoffHour??17});
 const editions:WorldExtraEdition[]=[];
 if(excludedCountry!=='england'){
  let seed=(world.season*7919+1777)>>>0;const rng=()=>seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  let cup=startCup('england',rng());const edition:WorldExtraEdition={id:'en-efl-cup',country:'england',entrants:[...new Set([...cup.matches.flatMap(m=>[m.home,m.away]),...cup.byes])],events:[]};
  let previous='';while(!cup.champion){const base=[addDays(seasonStart(world.season),11+(cup.round-1)*28),previous?addDays(previous,2):''].sort().pop()!;const round=cup.matches.map(m=>{const f=event(JSON.stringify([world.season,'secondary',m.id]),edition.id,cup.round,m.home,m.away,base);const homeGoals=rng()%5,awayGoals=rng()%4;return {...f,...(due(f)?{result:{id:f.id,homeGoals,awayGoals,...(homeGoals===awayGoals?{penalties:[5,4] as [number,number]}:{})}}:{})};});edition.events.push(...round);if(round.some(f=>!f.result))break;previous=round.map(f=>f.date).sort().pop()!;const final=cup.matches[0];cup=advanceCup(cup,round.map((f,i)=>({...f.result!,id:cup.matches[i].id})));if(cup.champion){edition.champion=cup.champion;edition.runnerUp=final.home===cup.champion?final.away:final.home;}}
  const snapshot=world.domesticCupOverrides?.england?.find(c=>c.id==='en-efl-cup');
  if(snapshot){const p=projectDomesticCup(snapshot,date,hour,schedule);editions.push({id:snapshot.id,country:'england',entrants:snapshot.entrantIds??[],events:p.events,champion:p.champion??undefined,runnerUp:p.finalists[1]});}else editions.push(edition);
 }
 for(const country of Object.keys(SUPER_CUP_RULES)){
  if(country===excludedCountry)continue;
  const snapshot=world.superCupOverrides?.[country];
  const top=WORLD_LEAGUES.find(l=>l.countryId===country&&l.tier===1),last=world.lastSeason;
  const recorded=new Map([...(snapshot?.history??[]),...(snapshot?.matches??[])].filter(m=>m.winner).map(m=>[m.id,m]));
  let cup:SuperCup|undefined=snapshot?{...snapshot,round:1,champion:undefined,history:undefined,matches:(snapshot.round===2?snapshot.history??[]:snapshot.matches).map(m=>({id:m.id,home:m.home,away:m.away}))}:top&&last?.rankings?.[top.id]&&last.cupFinalists?.[country]?createSuperCup(country,world.season,last.rankings[top.id],last.cupFinalists[country]):undefined;
  if(!cup||!cup.matches.length)continue;
  const edition:WorldExtraEdition={id:'super-'+country,country,entrants:cup.entrants,events:[]};let previous='';
  while(!cup.champion){
   const base=[addDays(seasonStart(world.season),cup.round===2?-2:-5),previous?addDays(previous,2):''].sort().pop()!;
   const round=cup.matches.map(m=>{
    const f=event(JSON.stringify([world.season,'super',m.id]),edition.id,cup!.round,m.home,m.away,base),actual=recorded.get(m.id);
    if(actual?.home===m.home&&actual.away===m.away&&actual.playedDate)f.date=actual.playedDate;
    const played=due(f)?actual?.home===m.home&&actual.away===m.away?actual:simulateSuperCupMatch(m,f.date):m;
    return {f:{...f,...(played.winner?{result:{id:f.id,homeGoals:played.homeGoals!,awayGoals:played.awayGoals!,penalties:played.penalties}}:{})},played};
   });
   edition.events.push(...round.map(x=>x.f));cup={...cup,matches:round.map(x=>x.played)};if(cup.matches.some(m=>!m.winner))break;previous=round.map(x=>x.f.date).sort().pop()!;cup=advanceSuperCup(cup,Object.fromEntries(cup.matches.map(m=>[m.id,m.winner!])));
  }
  edition.superCup=cup;edition.champion=cup.champion;if(cup.champion)edition.runnerUp=cup.matches[0].home===cup.champion?cup.matches[0].away:cup.matches[0].home;editions.push(edition);
 }
 return editions;
}
