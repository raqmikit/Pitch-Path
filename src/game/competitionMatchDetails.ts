import {generatedMatchOfficial} from '../data/global/careerOfficials';
import type {ManagerCareerState,Fixture,DetailedMatchStats,MatchEvent} from '../types/career';
export type PlayerMatchStat = {playerId:string; name:string; apps:number; goals:number; assists:number; yellow?:number; dismissal?:'direct'|'second_yellow'};
export type MatchDetail = {key:string; season:number; competitionId:string; fixtureId:string; clubId:string; home:string; away:string; homeGoals:number; awayGoals:number; simulated:boolean; attribution?:'events'|'score-simulation'; players:PlayerMatchStat[]; stats?:DetailedMatchStats; eventCoverage:boolean; scorerCoverage:boolean; disciplineVersion?:1; official?:ReturnType<typeof generatedMatchOfficial>};
export const count=(x:unknown):x is number=>typeof x==='number'&&Number.isSafeInteger(x)&&x>=0;
export const resultKey=(r:{season:number;competitionId:string;id:string;home:string;away:string})=>JSON.stringify([r.season,r.competitionId,r.id,r.home,r.away]);
export const detailKey=(d:Pick<MatchDetail,'season'|'competitionId'|'fixtureId'|'home'|'away'>)=>resultKey({...d,id:d.fixtureId});
export const validMetrics=(stats:unknown):stats is DetailedMatchStats=>!!stats&&typeof stats==='object'&&['homePossession','awayPossession','homeShots','awayShots','homeXG','awayXG'].every(k=>{const v=(stats as Record<string,unknown>)[k];return typeof v==='number'&&Number.isFinite(v)&&v>=0;});
// Capture only source-provided player identities, not the legacy synthetic scorer table.
export function recordCompetitionDetail(before:ManagerCareerState,next:ManagerCareerState,competitionId:string,fixture:Fixture,input:{simulated:boolean;attribution?:MatchDetail['attribution'];stats?:DetailedMatchStats;events?:MatchEvent[];userScorers?:Array<{playerId:string;playerName:string;isAssist?:boolean}>}):ManagerCareerState{
 if(next===before||!fixture.played||!count(fixture.homeGoals)||!count(fixture.awayGoals)||!(fixture.homeClubId===before.clubId||fixture.awayClubId===before.clubId))return next;
 const d:MatchDetail={key:'',season:before.season,competitionId,fixtureId:fixture.id,clubId:before.clubId,home:fixture.homeClubId,away:fixture.awayClubId,homeGoals:fixture.homeGoals,awayGoals:fixture.awayGoals,simulated:input.simulated,attribution:input.attribution??'events',players:[],disciplineVersion:1,eventCoverage:input.events!==undefined,scorerCoverage:input.userScorers!==undefined,...(validMetrics(input.stats)?{stats:{...input.stats}}:{})};d.key=detailKey(d);d.official=generatedMatchOfficial(before.season,fixture.id);
 const prior=next.board.competitionMatchDetails??[];if(prior.some(x=>x.key===d.key))return next;
 const players=new Map<string,PlayerMatchStat>();const squad=new Map(before.squad.map(p=>[p.id,p]));
 for(const p of before.squad)if(p.isStarter&&p.injuredRounds===0)players.set(p.id,{playerId:p.id,name:p.name,apps:1,goals:0,assists:0,...(d.eventCoverage?{yellow:0}:{})});
 const max=fixture.homeClubId===before.clubId?fixture.homeGoals:fixture.awayGoals;let goals=0,assists=0;
 for(const s of input.userScorers??[]){const p=squad.get(s.playerId);if(!p||p.injuredRounds>0)continue;const row=players.get(p.id)??{playerId:p.id,name:p.name,apps:1,goals:0,assists:0,...(d.eventCoverage?{yellow:0}:{})};if(s.isAssist){if(assists>=max)continue;assists++;row.assists++;}else{if(goals>=max)continue;goals++;row.goals++;}players.set(p.id,row);}
 d.scorerCoverage=goals===max; // true only when all goals were attributed; 0-0 is fully known.
 for(const e of input.events??[]){if((e.type!=='yellow'&&e.type!=='red')||e.team!==(fixture.homeClubId===before.clubId?'home':'away'))continue;const matching=e.playerId?[...squad.values()].filter(p=>p.id===e.playerId):[...squad.values()].filter(p=>p.name===e.playerName);if(matching.length!==1)continue;const p=matching[0];const row=players.get(p.id)??{playerId:p.id,name:p.name,apps:1,goals:0,assists:0,yellow:0};if(e.type==='yellow')row.yellow=(row.yellow??0)+1;else if(e.dismissal==='direct'||e.dismissal==='second_yellow')row.dismissal=e.dismissal;players.set(p.id,row);}
 d.players=[...players.values()];
 const lastMatch=next.lastMatch;
 const matching=lastMatch&&lastMatch.fixtureId===fixture.id&&lastMatch.homeClubId===fixture.homeClubId&&lastMatch.awayClubId===fixture.awayClubId;
 return {...next,...(matching?{lastMatch:{...lastMatch,official:{...d.official}}}:{}),board:{...next.board,competitionMatchDetails:[...prior,d]}};
}
// Score-only engines produce game-model scorer events at the moment of simulation.
// Preserve the authoritative score; never generate cards, xG, minutes or possession here.
export function recordSimulatedCompetitionDetails(before:ManagerCareerState,next:ManagerCareerState,competitionId:string,old:readonly Fixture[],played:readonly Fixture[]):ManagerCareerState{
 const done=new Set(old.filter(f=>f.played).map(f=>f.id));
 const eligible=before.squad.filter(p=>p.isStarter&&p.injuredRounds===0);
 let result=next;
 for(const f of played){if(!f.played||done.has(f.id)||!count(f.homeGoals)||!count(f.awayGoals)||!(f.homeClubId===before.clubId||f.awayClubId===before.clubId))continue;
  let seed=2166136261;for(const ch of JSON.stringify([before.season,competitionId,f.id,f.homeClubId,f.awayClubId]))seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0;
  const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const choose=(players:typeof eligible,assist=false)=>{const weights=players.map(p=>Math.max(1,p.ca)*(p.role==='FWD'?(assist?4:8):p.role==='MID'?(assist?8:4):p.role==='DEF'?1.5:.1));let n=rng()*weights.reduce((a,b)=>a+b,0);return players.find((_,i)=>(n-=weights[i])<0)??players[players.length-1];};
  const scorers:Array<{playerId:string;playerName:string;isAssist?:boolean}>=[];
  const goals=f.homeClubId===before.clubId?f.homeGoals:f.awayGoals;
  for(let i=0;i<goals&&eligible.length;i++){const scorer=choose(eligible);scorers.push({playerId:scorer.id,playerName:scorer.name});const others=eligible.filter(p=>p.id!==scorer.id);if(others.length&&rng()<.7){const a=choose(others,true);scorers.push({playerId:a.id,playerName:a.name,isAssist:true});}}
  result=recordCompetitionDetail(before,result,competitionId,f,{simulated:true,attribution:'score-simulation',userScorers:scorers});
 }
 return result;
}
