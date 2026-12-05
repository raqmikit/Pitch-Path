import type {ManagerCareerState} from '../types/career';
import {WORLD_LEAGUES, DOMESTIC_CUPS_CATALOG} from '../data/worldDatabase';
import {careerCompetitionResults,type CompetitionResult,teamCompetitionStatistics} from './competitionStatistics';
import {count} from './competitionMatchDetails';
import {worldLeagueResults,worldLeaguePolicy, type WorldCareer} from './worldCareerEngine';
import {worldExtraCompetitions} from './worldExtraCompetitions';
import {worldDomesticCalendar} from './worldDomesticCalendar';
import {combinedWorldCalendar} from './combinedWorldCalendar';
import {championsCareer,europeanPhase} from './championsCareerEngine';
import {rankLeague,leagueRules} from './leagueRulesEngine';
import {SUPER_CUP_RULES} from './superCupEngine';
import type {WorldCalendarFixture} from './worldCalendarEngine';

// Per-edition club dictionary; null date means the source did not record it.
export type HistoricalMatch=[home:number,away:number,homeGoals:number,awayGoals:number,phase:string,date:string|null,winner:number|null,fixture:string|number,source:0|1,penalties?:[number,number]];
type HistoryRow=CompetitionResult & {round?:number;penalties?:[number,number]};
export type CompetitionEdition={id:string;source:'career'|'world'|'mixed';complete:boolean;clubs:string[];matches:HistoricalMatch[];champion?:string;runnerUp?:string;ranking?:string[]};
export type CompetitionSeasonHistory={season:number;clubId:string;editions:CompetitionEdition[];moves?:{clubId:string;from:string;to:string}[]};
const nonempty=(v:unknown):v is string=>typeof v==='string'&&v.length>0;
const dateOK=(v:unknown):v is string=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v+'T00:00:00Z').toISOString().slice(0,10)===v;
const winnerOf=(h:string,a:string,hg:number,ag:number,p?:readonly number[])=>hg>ag?h:ag>hg?a:p&&p[0]!==p[1]?(p[0]>p[1]?h:a):undefined;
const opponent=(winner:string|undefined,h?:string,a?:string)=>winner&&h&&a?(winner===h?a:winner===a?h:undefined):undefined;
function edition(id:string,source:CompetitionEdition['source'],rows:readonly HistoryRow[],opts:{complete:boolean;champion?:string;runnerUp?:string;ranking?:string[]}):CompetitionEdition{
 const clubs=[...new Set([...rows.flatMap(r=>[r.home,r.away]),...(opts.ranking??[]),...(opts.champion?[opts.champion]:[]),...(opts.runnerUp?[opts.runnerUp]:[])])];
 const indexes=new Map(clubs.map((c,i)=>[c,i]));
 const matches:HistoricalMatch[]=rows.map(r=>[indexes.get(r.home)!,indexes.get(r.away)!,r.homeGoals,r.awayGoals,r.phase,dateOK(r.date)?r.date:null,r.winner!==undefined?indexes.get(r.winner)??null:null,r.source==='world'&&r.phase==='league'&&r.round!==undefined?r.round:r.id,r.source==='world'?1:0,...(r.penalties?[r.penalties]:[])] as HistoricalMatch);
 return {id,source,complete:opts.complete,clubs,matches,...(opts.complete&&opts.champion?{champion:opts.champion}:{}),...(opts.complete&&opts.runnerUp?{runnerUp:opts.runnerUp}:{}),...(opts.ranking?{ranking:[...opts.ranking]}:{})};
}
// Only at an accepted season rollover. Managed scores replace independent world results.
export function archiveCompetitionSeason(s:ManagerCareerState,nextWorld?:WorldCareer,planned?:readonly WorldCalendarFixture[]):CompetitionSeasonHistory[]{
 const prior=s.board.competitionHistory??[];if(prior.some(h=>h.season===s.season))return prior;
 const local=careerCompetitionResults(s),byId=new Map<string,CompetitionEdition>();
 const add=(id:string,source:CompetitionEdition['source'],rows:HistoryRow[],opts:Parameters<typeof edition>[3])=>byId.set(id,edition(id,source,rows,opts));
 const rows=(id:string):HistoryRow[]=>local.filter(r=>r.competitionId===id);
 const cupPhase=(stage:number,leg?:number)=>`round-${stage}${leg?`-leg-${leg}`:''}`;
 const world=s.worldCareer,finished=world?.season===s.season&&nextWorld?.season===s.season+1?nextWorld.lastSeason:undefined;
 const ranking=finished?.rankings?.[s.leagueId]??rankLeague(s.table.map(r=>({id:r.clubId,points:r.points,gf:r.goalsFor,ga:r.goalsAgainst})),s.fixtures.flatMap(f=>f.played&&count(f.homeGoals)&&count(f.awayGoals)?[{round:f.round,home:f.homeClubId,away:f.awayClubId,homeGoals:f.homeGoals,awayGoals:f.awayGoals}]:[]),worldLeaguePolicy(s.worldCareer,s.leagueId)?.rules??leagueRules(s.countryId)).map(r=>r.id);
 const leagueComplete=s.worldCareer?.membershipSource!=='UEFA_2026_REFERENCE'&&s.fixtures.length>0&&s.fixtures.every(f=>f.played&&count(f.homeGoals)&&count(f.awayGoals));
 add(s.leagueId,'career',rows(s.leagueId),{complete:leagueComplete,champion:leagueComplete?ranking[0]:undefined,runnerUp:leagueComplete?ranking[1]:undefined,ranking});
 for(const c of s.board.domesticCups??[]){if(c.season!==s.season)continue;const champion=c.completed?c.championClubId??undefined:undefined;const final=c.ties.filter(t=>t.played&&t.stage===c.currentStage).slice(-1)[0];const ties=new Map(c.ties.map(t=>[t.id,t]));const results=rows(c.id).map(r=>{const t=ties.get(r.id);const pen=t?.decidedByPenalties?t.penScoreAr?.match(/^(\d+)-(\d+)/):undefined;return {...r,phase:t?cupPhase(t.stage,t.leg):r.phase,...(pen?{penalties:[Number(pen[1]),Number(pen[2])] as [number,number]}:{})};});add(c.id,'career',results,{complete:!!champion,champion,runnerUp:opponent(champion,final?.homeClubId,final?.awayClubId)});}
 if(s.continentId==='europe')for(const id of ['ucl','europa','conference'] as const){const c=championsCareer(s,id),champion=c.knockout?.champion;const final=c.knockout?.stages.find(t=>t.name==='final')?.ties[0]?.fixtures[0];const phase=europeanPhase(c);const stages=new Map<string,{phase:string;winner?:string;penalties?:[number,number]}>();for(const stage of c.knockout?.stages??[])for(const tie of stage.ties)tie.results.forEach((_,j)=>{const last=j===tie.fixtures.length-1;stages.set(`${id}-${s.season}-${tie.id}-${j}`,{phase:`${stage.name}-leg-${j+1}`,...(last&&tie.winner?{winner:tie.winner}:{}),...(last&&tie.penalties?{penalties:[tie.penalties.home,tie.penalties.away]}:{})});});const results=rows(id).map(r=>({...r,...stages.get(r.id)}));if(results.length||champion)add(id,'career',results,{complete:!!champion,champion,runnerUp:opponent(champion,final?.home,final?.away),...(phase.complete?{ranking:phase.ranks.map(r=>r.id)}:{})});}
 const sc=s.board.superCup;if(sc?.season===s.season){const final=sc.matches[0];const finalId=sc.champion?final?.id:undefined;add('super-'+sc.country,'career',rows('super-'+sc.country).map(r=>({...r,phase:r.id===finalId?'final':'semi-final',penalties:[...(sc.history??[]),...sc.matches].find(f=>f.id===r.id)?.penalties})),{complete:!!sc.champion,champion:sc.champion,runnerUp:opponent(sc.champion,final?.home,final?.away)});}
 if(world&&finished){
  const calendar=planned??combinedWorldCalendar(s),dates=new Map(calendar.map(f=>[f.id,f.date]));
  for(const [id,rank] of Object.entries(finished.rankings??{})){if(byId.has(id))continue;const results:CompetitionResult[]=worldLeagueResults(world,id,'9999-12-31',17,calendar).map(f=>{const key=JSON.stringify([s.season,id,f.round,f.home,f.away]);return {id:key,competitionId:id,season:s.season,phase:'league',round:f.round,home:f.home,away:f.away,homeGoals:f.homeGoals,awayGoals:f.awayGoals,date:dates.get(key),source:'world'};});add(id,'world',results,{complete:true,ranking:rank,champion:finished.champions[id],runnerUp:rank[1]});}
  for(const cup of worldDomesticCalendar(s.season,'9999-12-31',17,calendar,world)){const def=DOMESTIC_CUPS_CATALOG.find(c=>c.countryId===cup.country&&c.id!=='en-efl-cup');if(!def||byId.has(def.id))continue;const results:CompetitionResult[]=cup.events.flatMap(f=>f.result?[{id:f.id,competitionId:def.id,season:s.season,phase:`round-${f.round}`,home:f.home,away:f.away,homeGoals:f.result.homeGoals,awayGoals:f.result.awayGoals,date:f.date,winner:f.leg===1?undefined:f.winner??winnerOf(f.home,f.away,f.result.homeGoals,f.result.awayGoals,f.result.penalties),...(f.result.penalties?{penalties:f.result.penalties}:{}),source:'world' as const}]:[]);add(def.id,'world',results,{complete:!!cup.champion,champion:cup.champion??undefined,runnerUp:cup.finalists[1]});}
  for(const cup of worldExtraCompetitions(world,'9999-12-31',17,calendar,s.countryId)){if(byId.has(cup.id))continue;const results:CompetitionResult[]=cup.events.flatMap(f=>f.result?[{id:f.id,competitionId:cup.id,season:s.season,phase:`round-${f.round}`,home:f.home,away:f.away,homeGoals:f.result.homeGoals,awayGoals:f.result.awayGoals,date:f.date,winner:f.leg===1?undefined:f.winner??winnerOf(f.home,f.away,f.result.homeGoals,f.result.awayGoals,f.result.penalties),...(f.result.penalties?{penalties:f.result.penalties}:{}),source:'world' as const}]:[]);add(cup.id,'world',results,{complete:!!cup.champion,champion:cup.champion,runnerUp:cup.runnerUp});}
  for(const p of finished.promotionPlayoffs??[]){const id='promotion:'+p.lower;const actual=s.board.promotionScores??{};const results:CompetitionResult[]=p.matches.map(f=>({id:f.id,competitionId:id,season:s.season,phase:f.stage,home:f.home,away:f.away,homeGoals:f.homeGoals,awayGoals:f.awayGoals,date:f.date,winner:f.winner,...(f.penalties?{penalties:f.penalties}:{}),source:actual[f.id]?'career':'world'}));const final=p.matches.find(f=>f.stage==='final');add(id,results.every(r=>r.source==='career')?'career':results.some(r=>r.source==='career')?'mixed':'world',results,{complete:true,champion:p.winner,runnerUp:opponent(p.winner,final?.home,final?.away)});}
 }
 const moves=finished&&world&&nextWorld?Object.entries(nextWorld.membership).flatMap(([clubId,to])=>world.membership[clubId]&&world.membership[clubId]!==to?[{clubId,from:world.membership[clubId],to}]:[]):undefined;
 return [...prior,{season:s.season,clubId:s.clubId,editions:[...byId.values()].sort((a,b)=>a.id.localeCompare(b.id)),...(moves?{moves}:{})}];
}
export function historyResults(season:number,e:CompetitionEdition):HistoryRow[]{return e.matches.map(([h,a,hg,ag,phase,date,w,ref,source,penalties])=>({id:typeof ref==='number'?JSON.stringify([season,e.id,ref,e.clubs[h],e.clubs[a]]):ref,competitionId:e.id,season,phase,home:e.clubs[h],away:e.clubs[a],homeGoals:hg,awayGoals:ag,source:source===1?'world':'career',...(date?{date}:{}),...(w!==null?{winner:e.clubs[w]}:{}),...(penalties?{penalties:[...penalties] as [number,number]}:{})}));}
export function historyCompetitionName(id:string){return WORLD_LEAGUES.find(l=>l.id===id)?.nameAr??DOMESTIC_CUPS_CATALOG.find(c=>c.id===id)?.nameAr??({ucl:'دوري أبطال أوروبا',europa:'الدوري الأوروبي',conference:'دوري المؤتمر الأوروبي'} as Record<string,string>)[id]??(id.startsWith('super-')?SUPER_CUP_RULES[id.slice(6)]?.name:id.startsWith('promotion:')?'ملحق الصعود — '+(WORLD_LEAGUES.find(l=>l.id===id.slice(10))?.nameAr??id.slice(10)):undefined)??id;}
export function historicalRecords(history:readonly CompetitionSeasonHistory[],id:string){
 const titles=new Map<string,number>();let biggest:CompetitionResult|undefined,highest:CompetitionResult|undefined,attack:{season:number;clubId:string;goals:number}|undefined;
 for(const h of history){const e=h.editions.find(x=>x.id===id);if(!e?.complete)continue;if(e.champion)titles.set(e.champion,(titles.get(e.champion)??0)+1);const results=historyResults(h.season,e);for(const r of results){if(!biggest||Math.abs(r.homeGoals-r.awayGoals)>Math.abs(biggest.homeGoals-biggest.awayGoals))biggest=r;if(!highest||r.homeGoals+r.awayGoals>highest.homeGoals+highest.awayGoals)highest=r;}for(const t of teamCompetitionStatistics(results)){if(!attack||t.gf>attack.goals)attack={season:h.season,clubId:t.clubId,goals:t.gf};}}
 return {titles:[...titles].map(([clubId,count])=>({clubId,count})).sort((a,b)=>b.count-a.count||a.clubId.localeCompare(b.clubId)),biggest,highest,attack};
}
export function validateCompetitionHistory(s:ManagerCareerState){
 const history=s.board.competitionHistory;if(history===undefined)return;if(!Array.isArray(history))throw Error('Invalid competition history');const seasons=new Set<number>();
 for(const h of history){if(!h||!count(h.season)||h.season<1||h.season>=s.season||seasons.has(h.season)||!nonempty(h.clubId)||!Array.isArray(h.editions))throw Error('Invalid history season');seasons.add(h.season);const ids=new Set<string>();
  for(const e of h.editions){if(!e||!nonempty(e.id)||ids.has(e.id)||!['career','world','mixed'].includes(e.source)||typeof e.complete!=='boolean'||!Array.isArray(e.clubs)||!e.clubs.every(nonempty)||new Set(e.clubs).size!==e.clubs.length||!Array.isArray(e.matches))throw Error('Invalid history edition');ids.add(e.id);const club=new Set(e.clubs),index=(x:unknown)=>count(x)&&x<e.clubs.length;
   if((e.champion!==undefined&&(!e.complete||!club.has(e.champion)))||(e.runnerUp!==undefined&&(!e.complete||!e.champion||!club.has(e.runnerUp)||e.runnerUp===e.champion))||(e.ranking!==undefined&&(!Array.isArray(e.ranking)||new Set(e.ranking).size!==e.ranking.length||e.ranking.some(c=>!club.has(c)))))throw Error('Invalid history ranking');
   if(e.ranking&&e.matches.every(m=>Array.isArray(m)&&m[4]==='league')&&e.champion&&e.ranking[0]!==e.champion)throw Error('Invalid league champion');
   const refs=new Set<string>();for(const m of e.matches){if(!Array.isArray(m)||(m.length!==9&&m.length!==10)||!index(m[0])||!index(m[1])||m[0]===m[1]||!count(m[2])||!count(m[3])||!nonempty(m[4])||(m[5]!==null&&!dateOK(m[5]))||(m[6]!==null&&m[6]!==m[0]&&m[6]!==m[1])||!(nonempty(m[7])||(count(m[7])&&m[7]>0&&m[4]==='league'&&m[8]===1))||![0,1].includes(m[8])||(e.source==='career'&&m[8]!==0)||(e.source==='world'&&m[8]!==1)||(m[9]!==undefined&&(!Array.isArray(m[9])||m[9].length!==2||!m[9].every(count)||m[9][0]===m[9][1]||m[6]!== (m[9][0]>m[9][1]?m[0]:m[1]))))throw Error('Invalid history match');const ref=JSON.stringify([m[7],m[0],m[1]]);if(refs.has(ref))throw Error('Duplicate history fixture');refs.add(ref);}
  }
  if(h.moves!==undefined&&(!Array.isArray(h.moves)||h.moves.some(m=>!m||!nonempty(m.clubId)||!nonempty(m.from)||!nonempty(m.to)||m.from===m.to)||new Set(h.moves.map(m=>m.clubId)).size!==h.moves.length))throw Error('Invalid history moves');
 }
}
