import {combinedWorldCalendar} from './combinedWorldCalendar';
import {recordSimulatedCompetitionDetails} from "./competitionMatchDetails";
import type {ManagerCareerState} from '../types/career';
import {createSuperCup,advanceSuperCup,SUPER_CUP_RULES,simulateSuperCupMatch} from './superCupEngine';
import {WORLD_LEAGUES,getWorldClubById} from '../data/worldDatabase';
import {addDays,seasonStart} from './seasonDates';
import type {WorldCareer} from './worldCareerEngine';
export function seasonSuperCup(world:WorldCareer|undefined,country:string,season:number){
 const top=WORLD_LEAGUES.find(l=>l.countryId===country&&l.tier===1);const last=world?.lastSeason;
 if(!top||world?.season!==season||!last?.rankings?.[top.id]||!last.cupFinalists?.[country])return;
 return createSuperCup(country,season,last.rankings[top.id],last.cupFinalists[country]);
}
export function superCupDate(cup:import("./superCupEngine").SuperCup){const base=addDays(seasonStart(cup.season),cup.round===2?-2:-5);const last=cup.history?.map(m=>m.playedDate??"").sort().pop();return cup.round===2&&last?[base,addDays(last,2)].sort().pop()!:base;}
export function playSuperCupCareer(state:ManagerCareerState,date:string,supplied?:{fixtureId:string;homeGoals:number;awayGoals:number},background?:{date:string;hour:number}):ManagerCareerState{
 const cup=state.board.superCup;if(!cup||cup.champion||cup.season!==state.season)return state;
 if(supplied&&(!cup.matches.some(m=>m.id===supplied.fixtureId&&!m.winner&&(m.home===state.clubId||m.away===state.clubId))||![supplied.homeGoals,supplied.awayGoals].every(n=>Number.isSafeInteger(n)&&n>=0)))return state;
 const scheduled=superCupDate(cup);
 const unified=!!state.worldCareer?.domesticCupOverrides?.[state.countryId];
 const dates=unified?new Map(combinedWorldCalendar(state).map(f=>[f.id,f])):undefined;
 if(background&&!unified&&(scheduled>background.date||(scheduled===background.date&&background.hour<17)))return state;
 const matches=cup.matches.map(m=>{if(m.winner||background&&(m.home===state.clubId||m.away===state.clubId)||unified&&supplied&&m.id!==supplied.fixtureId)return m;const d=dates?.get(JSON.stringify([state.season,'super',m.id]));const due=d?.date??scheduled;if(background&&(due>background.date||due===background.date&&(d?.kickoffHour??17)>background.hour))return m;return simulateSuperCupMatch(m,background?due:date,supplied);});
 if(matches.some(m=>!m.winner))return matches.every((m,i)=>m===cup.matches[i])?state:{...state,board:{...state.board,superCup:{...cup,matches}}};
 const next=advanceSuperCup({...cup,matches},Object.fromEntries(matches.map(m=>[m.id,m.winner!])));
 const name=SUPER_CUP_RULES[cup.country].name;
 const updated:ManagerCareerState={...state,board:{...state.board,superCup:next,clock:background?state.board.clock:{weatherAr:"صحو معتدل",tempC:22,...state.board.clock,date:addDays(date,1),dayIndex: (new Date(addDays(date,1)+"T00:00:00Z").getUTCDay()+6)%7,hour:8,completedSlots:[]}},coach:{...state.coach,trophies:next.champion===state.clubId?[{id:`super-${cup.country}-${cup.season}`,season:cup.season,title:name,clubName:getWorldClubById(state.clubId).name,leagueName:name},...state.coach.trophies].slice(0,40):state.coach.trophies}};
 return recordSimulatedCompetitionDetails(state,updated,'super-'+cup.country,[],matches.filter(m=>m.id!==supplied?.fixtureId).map(m=>({id:m.id,round:cup.round,homeClubId:m.home,awayClubId:m.away,played:true,homeGoals:m.homeGoals!,awayGoals:m.awayGoals!,playedDate:m.playedDate})));
}
