import {recordSimulatedCompetitionDetails} from "./competitionMatchDetails";
import { startKnockout, recordKnockoutLeg, type EuropeanKnockout } from "./europeanKnockoutEngine";
import { travelPlan, travelRecord } from "./travelCalendarEngine";
import { afterMatchFitness } from "./medicalEngine";
import type { ManagerCareerState, Fixture } from '../types/career';
import { WORLD_CLUBS } from '../data/worldDatabase';
import { uefaDraw, balancedPreviewDraw } from "./uefaDrawEngine";
import { championsRanking } from './championsLeagueEngine';
export interface ChampionsCareer { season:number; entrants:string[]; fixtures:Fixture[]; restrictedDraw:boolean; knockout?:EuropeanKnockout }
export type CareerEuropeanCup = "ucl"|"europa"|"conference";
const cache=new Map<string,ChampionsCareer>();
export function championsCareer(state:ManagerCareerState,cup:CareerEuropeanCup="ucl"):ChampionsCareer {
 if(state.worldCareer?.membershipSource==='UEFA_2026_REFERENCE')return {season:state.season,entrants:[],fixtures:[],restrictedDraw:false};
 const saved=cup==="ucl"?state.board.championsCareer:state.board.europeanCareers?.[cup];if(saved?.season===state.season)return saved;

 const countries=['england','spain','germany','italy','france','portugal','netherlands','belgium','turkey','greece'];
 const initialClubs=countries.flatMap((country,i)=>WORLD_CLUBS.filter(c=>c.countryId===country&&c.tier===1).sort((a,b)=>b.strength-a.strength||a.id.localeCompare(b.id)).slice((cup==="ucl"?0:cup==="europa"?1:2)*(i<6?4:3),(cup==="ucl"?1:cup==="europa"?2:3)*(i<6?4:3))).sort((a,b)=>b.strength-a.strength||a.id.localeCompare(b.id));
 const qualified=state.worldCareer?.season===state.season?state.worldCareer.lastSeason?.europeanQualified:undefined;
 const competition=cup==='ucl'?'ucl':cup==='europa'?'uel':'uecl';
 const ids=qualified?.filter(q=>q.competition===competition).map(q=>q.id);
 const selected=ids?.map(id=>WORLD_CLUBS.find(c=>c.id===id));
 const clubs=selected?.length===36&&new Set(ids).size===36&&selected.every(c=>c!==undefined)?selected.filter((c):c is NonNullable<typeof c>=>c!==undefined).sort((a,b)=>b.strength-a.strength||a.id.localeCompare(b.id)):initialClubs;
 const key=`${state.season}:${cup}:${clubs.map(c=>c.id).join(',')}`;const cached=cache.get(key);if(cached)return cached;
 const size=cup==="conference"?6:9;const rounds=cup==="conference"?6:8;
 const pots=Array.from({length:36/size},(_,i)=>clubs.slice(i*size,i*size+size).map(c=>({id:c.id,association:c.countryId})));
 // Preview fallback: eight conflict-free rounds from a circle schedule, not a UEFA-compliant draw.
 let draw;let restrictedDraw=true;
 try {draw=uefaDraw(cup,pots,state.season);} catch {restrictedDraw=false;draw=balancedPreviewDraw(cup,pots);}
 const result={season:state.season,entrants:clubs.map(c=>c.id),restrictedDraw,fixtures:draw.map((f,i)=>({id:`${cup}-${state.season}-${i}`,round:f.round,homeClubId:f.home,awayClubId:f.away,played:false,homeGoals:null,awayGoals:null}))};cache.set(key,result);return result;
}
export function europeanPhase(c:ChampionsCareer){
 if(c.entrants.length===0&&c.fixtures.length===0)return {complete:false,ranks:[],direct:[],playoffs:[],eliminated:[]};
 const fixtures=c.fixtures.map(f=>({round:f.round,home:f.homeClubId,away:f.awayClubId}));
 const results=c.fixtures.filter(f=>f.played).map(f=>{if(f.homeGoals==null||f.awayGoals==null)throw Error('Missing score');return {round:f.round,home:f.homeClubId,away:f.awayClubId,homeGoals:f.homeGoals,awayGoals:f.awayGoals};});
 const complete=results.length===fixtures.length;
 const ranking=championsRanking(c.entrants,fixtures,results,fixtures.length,true);
 return {complete,ranks:ranking.ranks,direct:complete?ranking.direct:[],playoffs:complete?ranking.playoffs:[],eliminated:complete?ranking.eliminated:[]};
}
export function championsTable(c:ChampionsCareer){const phase=europeanPhase(c);return phase.complete?phase:null;}
export function playChampionsRound(state:ManagerCareerState,round:number,date:string,cup:CareerEuropeanCup="ucl"):ManagerCareerState {if(state.worldCareer?.membershipSource==='UEFA_2026_REFERENCE')return state;const c=championsCareer(state,cup);if(round> (cup==="conference"?6:8))return playCareerKnockout(state,round,date,cup);const strength=(id:string)=>WORLD_CLUBS.find(x=>x.id===id)?.strength??65;const fixtures=c.fixtures.map(f=>{if(f.round>round||f.played)return f;let seed=state.season*97+f.round;for(const ch of f.id)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);const goal=(delta:number)=>Math.max(0,Math.min(6,Math.floor(rnd()*4+delta/20)));return {...f,played:true,...(f.round===round?{playedDate:date}:{}),homeGoals:goal(strength(f.homeClubId)-strength(f.awayClubId)+5),awayGoals:goal(strength(f.awayClubId)-strength(f.homeClubId))};});const userFixture=c.fixtures.find(f=>f.round===round&&!f.played&&(f.homeClubId===state.clubId||f.awayClubId===state.clubId));const trip=userFixture?travelPlan(state,{...userFixture,date}):null;const pressing=state.tactics.pressing==='high'?14:state.tactics.pressing==='medium'?10:7;return recordSimulatedCompetitionDetails(state,{...state,squad:trip?state.squad.map(p=>({...p,...afterMatchFitness(p,pressing,state.staff.fitnessLevel,trip.burden)})):state.squad,board:{...state.board,transferBudget:state.board.transferBudget-(trip?.cost??0),lastMatchTravel:trip?travelRecord(state,trip):state.board.lastMatchTravel,...(cup==="ucl"?{championsCareer:withKnockout({...c,fixtures})}:{europeanCareers:{...state.board.europeanCareers,[cup]:withKnockout({...c,fixtures})}}),clock:{...state.board.clock!,date,hour:17}}},cup,c.fixtures,fixtures);}
// Simulate exactly one due AI league-phase fixture without advancing the clock.
export function simulateEuropeanFixture(state:ManagerCareerState,cup:CareerEuropeanCup,id:string,scheduledDate:string,throughDate:string,hour=17,kickoffHour=17,userOnly=false, supplied?:{homeGoals:number;awayGoals:number}):ManagerCareerState {
 if(supplied&&(!userOnly||![supplied.homeGoals,supplied.awayGoals].every(n=>Number.isSafeInteger(n)&&n>=0)))return state;
 if(scheduledDate>throughDate||(scheduledDate===throughDate&&hour<kickoffHour))return state;
 const c=championsCareer(state,cup);const f=c.fixtures.find(x=>x.id===id);
 if(!f){
 const k=withKnockout(c).knockout;if(!k||k.champion)return state;
 const stage=k.stages[k.stages.length-1];
 for(const t of stage.ties){const j=t.results.length;const leg=t.fixtures[j];if(!leg||id!==`${cup}-${c.season}-${t.id}-${j}`||((leg.home===state.clubId||leg.away===state.clubId)!==userOnly))continue;
 let seed=c.season;for(const ch of `${cup}${t.id}${j}`)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
 const result={...leg,homeGoals:supplied?.homeGoals??seed%4,awayGoals:supplied?.awayGoals??(seed>>>8)%4,playedDate:scheduledDate};
 const diff=[...t.results,result].reduce((n,r)=>n+(r.home===t.fixtures[0].home?1:-1)*(r.homeGoals-r.awayGoals),0);
 const penalties=j+1===t.fixtures.length&&diff===0?{home:seed%2?5:4,away:seed%2?4:5}:undefined;
 const updated={...c,knockout:recordKnockoutLeg(k,t.id,result,penalties)};
 const next={...state,board:{...state.board,...(cup==='ucl'?{championsCareer:updated}:{europeanCareers:{...state.board.europeanCareers,[cup]:updated}})}};return userOnly&&!supplied?recordSimulatedCompetitionDetails(state,next,cup,knockoutFixtures(c,cup),knockoutFixtures(updated,cup)):next;
 }return state;
 }
 if(f.played||((f.homeClubId===state.clubId||f.awayClubId===state.clubId)!==userOnly))return state;
 const strength=(id:string)=>WORLD_CLUBS.find(x=>x.id===id)?.strength??65;
 let seed=state.season*97+f.round;for(const ch of f.id)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const goal=(delta:number)=>Math.max(0,Math.min(6,Math.floor(rnd()*4+delta/20)));
 const result={...f,played:true,playedDate:scheduledDate,homeGoals:supplied?.homeGoals??goal(strength(f.homeClubId)-strength(f.awayClubId)+5),awayGoals:supplied?.awayGoals??goal(strength(f.awayClubId)-strength(f.homeClubId))};
 const updated=withKnockout({...c,fixtures:c.fixtures.map(x=>x.id===id?result:x)});
 const next={...state,board:{...state.board,...(cup==='ucl'?{championsCareer:updated}:{europeanCareers:{...state.board.europeanCareers,[cup]:updated}})}};return userOnly&&!supplied?recordSimulatedCompetitionDetails(state,next,cup,c.fixtures,updated.fixtures):next;
}
export function initializeEuropeanKnockout(c:ChampionsCareer){const p=europeanPhase(c);if(!p.complete)throw Error('League phase incomplete');return startKnockout(p.direct,p.playoffs);}

export function withKnockout(c:ChampionsCareer):ChampionsCareer {return c.knockout||!europeanPhase(c).complete?c:{...c,knockout:initializeEuropeanKnockout(c)};}
export function knockoutFixtures(c:ChampionsCareer,cup:CareerEuropeanCup):Fixture[]{const k=withKnockout(c).knockout;if(!k)return [];const base=cup==='conference'?6:8;return k.stages.flatMap((s,i)=>s.ties.flatMap(t=>t.fixtures.map((f,j)=>({id:`${cup}-${c.season}-${t.id}-${j}`,round:base+2*i+j+1,homeClubId:f.home,awayClubId:f.away,played:!!t.results[j],playedDate:t.results[j]?.playedDate,homeGoals:t.results[j]?.homeGoals??null,awayGoals:t.results[j]?.awayGoals??null}))));}
export function advanceKnockoutRound(c:ChampionsCareer,cup:CareerEuropeanCup,round:number):ChampionsCareer {c=withKnockout(c);let k=c.knockout;if(!k||k.champion)return c;const base=cup==='conference'?6:8;const i=k.stages.length-1;const j=round-base-2*i-1;if(j<0||j>1)return c;for(const t of k.stages[i].ties){const f=t.fixtures[j];if(!f||t.results.length!==j)continue;let seed=c.season;for(const ch of `${cup}${t.id}${j}`)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0;const a=seed%4,b=(seed>>>8)%4;const result={...f,homeGoals:a,awayGoals:b};const all=[...t.results,result];const first=t.fixtures[0].home;const diff=all.reduce((n,r)=>n+(r.home===first?1:-1)*(r.homeGoals-r.awayGoals),0);const penalties=all.length===t.fixtures.length&&diff===0?{home:seed%2?5:4,away:seed%2?4:5}:undefined;k=recordKnockoutLeg(k,t.id,result,penalties);}return {...c,knockout:k};}
export function playCareerKnockout(state:ManagerCareerState,round:number,date:string,cup:CareerEuropeanCup):ManagerCareerState {if(state.worldCareer?.membershipSource==='UEFA_2026_REFERENCE')return state;const before=championsCareer(state,cup);const c=advanceKnockoutRound(before,cup,round);const user=knockoutFixtures(before,cup).find(f=>f.round===round&&!f.played&&(f.homeClubId===state.clubId||f.awayClubId===state.clubId));const trip=user?travelPlan(state,{...user,date}):null;const pressing=state.tactics.pressing==='high'?14:state.tactics.pressing==='medium'?10:7;return recordSimulatedCompetitionDetails(state,{...state,squad:trip?state.squad.map(p=>({...p,...afterMatchFitness(p,pressing,state.staff.fitnessLevel,trip.burden)})):state.squad,board:{...state.board,transferBudget:state.board.transferBudget-(trip?.cost??0),lastMatchTravel:trip?travelRecord(state,trip):state.board.lastMatchTravel,...(cup==='ucl'?{championsCareer:c}:{europeanCareers:{...state.board.europeanCareers,[cup]:c}}),clock:{...state.board.clock!,date,hour:17}}},cup,knockoutFixtures(before,cup),knockoutFixtures(c,cup));}

export function europeanTitleHolders(state:ManagerCareerState):Partial<Record<"ucl"|"uel"|"uecl",string>> {
 const result:Partial<Record<"ucl"|"uel"|"uecl",string>>={};
 for(const [cup,id] of [["ucl","ucl"],["europa","uel"],["conference","uecl"]] as const){const winner=championsCareer(state,cup).knockout?.champion;if(winner)result[id]=winner;}return result;
}

// Manual simulation records only the selected user fixture.
export function playEuropeanUserFixture(state:ManagerCareerState,cup:CareerEuropeanCup,id:string,date:string,kickoffHour=17,supplied?:{homeGoals:number;awayGoals:number}):ManagerCareerState {
 const c=championsCareer(state,cup);const f=[...c.fixtures,...knockoutFixtures(c,cup)].find(x=>x.id===id);
 if(!f||f.played)return state;
 const clock=state.board.clock; if(!clock||clock.date<date||(clock.date===date&&clock.hour<kickoffHour))return state;
 const next=simulateEuropeanFixture(state,cup,id,date,clock.date,clock.hour,kickoffHour,true,supplied);if(next===state)return state;
 const trip=travelPlan(state,{...f,date});const pressing=state.tactics.pressing==='high'?14:state.tactics.pressing==='medium'?10:7;
 return {...next,squad:state.squad.map(p=>({...p,...afterMatchFitness(p,pressing,state.staff.fitnessLevel,trip.burden)})),board:{...next.board,transferBudget:next.board.transferBudget-trip.cost,lastMatchTravel:travelRecord(state,trip)}};
}
