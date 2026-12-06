import {qualificationRuntimeView} from './uefaQualificationRuntime';
import {potentialSimulationAccessSlots} from './uefaAccessSimulationPolicy';
import {getSimulationReferee} from '../data/global/simulationProfessionals';
import {generatedMatchOfficial} from '../data/global/careerOfficials';
import {count,resultKey,detailKey,validMetrics,type MatchDetail,type PlayerMatchStat} from './competitionMatchDetails';
export type {MatchDetail,PlayerMatchStat} from './competitionMatchDetails';
export {recordCompetitionDetail} from './competitionMatchDetails';
import type { ManagerCareerState, Fixture } from '../types/career';
import { WORLD_CLUBS, WORLD_LEAGUES, DOMESTIC_CUPS_CATALOG } from '../data/worldDatabase';
import { championsCareer, knockoutFixtures } from './championsCareerEngine';
import { worldLeagueResults, clubsInWorldLeague } from './worldCareerEngine';
import {worldPromotionCalendar} from './worldPromotionCalendar';
import {worldExtraCompetitions} from './worldExtraCompetitions';
import { worldDomesticCalendar } from './worldDomesticCalendar';
import { combinedWorldCalendar } from './combinedWorldCalendar';
import { currentCalendarDate } from './unifiedCalendarEngine';

export type CompetitionResult = { id:string; competitionId:string; season:number; phase:string; home:string; away:string; homeGoals:number; awayGoals:number; date?:string; winner?:string; source:'career'|'world' };
export type StatisticsArchive = {season:number; clubId:string; leagueId:string; results:CompetitionResult[]; details:MatchDetail[]};
const validDate=(d:unknown)=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d));

// The score engines are authoritative. No future, null, or invalid score is counted.
export function careerCompetitionResults(s:ManagerCareerState):CompetitionResult[]{
 const rows=new Map<string,CompetitionResult>();
 const add=(competitionId:string,phase:string,f:Fixture,winner?:string)=>{
  if(!f.played||!count(f.homeGoals)||!count(f.awayGoals)||f.homeClubId===f.awayClubId)return;
  const r:CompetitionResult={id:f.id,competitionId,season:s.season,phase,home:f.homeClubId,away:f.awayClubId,homeGoals:f.homeGoals,awayGoals:f.awayGoals,source:'career',...(validDate(f.playedDate)?{date:f.playedDate}:{}),...(winner===f.homeClubId||winner===f.awayClubId?{winner}:{})};
  rows.set(resultKey(r),r);
 };
 for(const f of s.fixtures)add(s.leagueId,'league',f);
 for(const c of s.board.domesticCups??[])if(c.season===s.season)for(const f of c.ties)add(c.id,'knockout',{...f,round:f.stage},f.winnerClubId??undefined);
 if(s.worldCareer?.qualificationRuntime){
  for(const f of qualificationRuntimeView(s.worldCareer.qualificationRuntime).fixtures)add(f.competitionId,'qualification',{id:f.id,round:f.round,homeClubId:f.home,awayClubId:f.away,homeGoals:f.score?.[0]??null,awayGoals:f.score?.[1]??null,played:f.played,playedDate:f.played?f.date:undefined});
 }else if(s.continentId==='europe')for(const id of ['ucl','europa','conference'] as const){const c=championsCareer(s,id);for(const f of c.fixtures)add(id,'league-phase',f);for(const f of knockoutFixtures(c,id))add(id,'knockout',f);}
 const sc=s.board.superCup;if(sc?.season===s.season)for(const f of [...(sc.history??[]),...sc.matches])add('super-'+sc.country,'knockout',{id:f.id,round:0,homeClubId:f.home,awayClubId:f.away,homeGoals:f.homeGoals??null,awayGoals:f.awayGoals??null,played:!!f.winner,playedDate:f.playedDate},f.winner);
 for(const [id,f] of Object.entries(s.board.promotionScores??{}))if(id.startsWith(`promotion:${s.season}:`))add('promotion','playoff',{id,round:0,homeClubId:f.home,awayClubId:f.away,homeGoals:f.homeGoals,awayGoals:f.awayGoals,played:true,playedDate:f.playedDate},f.homeGoals===f.awayGoals&&f.penalties?(f.penalties[0]>f.penalties[1]?f.home:f.away):undefined);
 return [...rows.values()];
}

// Live global data is queried on demand; the managed competition's actual results
// always replace the separate deterministic world simulation.
export function worldCompetitionResults(s:ManagerCareerState,competitionId:string):CompetitionResult[]{
 const local=careerCompetitionResults(s).filter(r=>r.competitionId===competitionId);
 if(competitionId===s.leagueId||(s.board.domesticCups??[]).some(c=>c.id===competitionId&&c.season===s.season)||['ucl','europa','conference','promotion'].includes(competitionId)||(s.board.superCup&&competitionId==='super-'+s.board.superCup.country))return local;
 const w=s.worldCareer;if(!w||w.season!==s.season)return [];
 const date=currentCalendarDate(s),hour=s.board.clock?.hour??8,calendar=combinedWorldCalendar(s);
 if(clubsInWorldLeague(w,competitionId).length){
  const dates=new Map(calendar.map(f=>[f.id,f.date]));
  return worldLeagueResults(w,competitionId,date,hour,calendar).map(f=>{const id=JSON.stringify([s.season,competitionId,f.round,f.home,f.away]);return {...f,id,competitionId,season:s.season,phase:'league',source:'world',date:dates.get(id)};});
 }
 if(competitionId.startsWith('promotion:'))return worldPromotionCalendar(s,date,hour,calendar).filter(f=>f.competitionId===competitionId).flatMap(f=>f.result?[{id:f.id,competitionId,season:s.season,phase:'playoff',home:f.home,away:f.away,homeGoals:f.result.homeGoals,awayGoals:f.result.awayGoals,date:f.date,source:'world' as const}]:[]);
 if(competitionId==='en-efl-cup'||competitionId.startsWith('super-'))return (worldExtraCompetitions(w,date,hour,calendar,s.countryId).find(c=>c.id===competitionId)?.events??[]).flatMap(f=>f.result?[{id:f.id,competitionId,season:s.season,phase:'knockout',home:f.home,away:f.away,homeGoals:f.result.homeGoals,awayGoals:f.result.awayGoals,date:f.date,...(f.winner?{winner:f.winner}:{}),source:'world' as const}]:[]);
 const def=DOMESTIC_CUPS_CATALOG.find(d=>d.id===competitionId&&d.id!=='en-efl-cup');
 if(!def)return [];
 const cup=worldDomesticCalendar(s.season,date,hour,calendar,w).find(c=>c.country===def.countryId);
 return (cup?.events??[]).flatMap(f=>f.result?[{id:f.id,competitionId,season:s.season,phase:'knockout',home:f.home,away:f.away,homeGoals:f.result.homeGoals,awayGoals:f.result.awayGoals,date:f.date,...(f.winner?{winner:f.winner}:{}),source:'world' as const}]:[]);
}

// Team numbers use regulation/extra-time score only; shootout goals never count.
export function teamCompetitionStatistics(results:readonly CompetitionResult[],entrants:readonly string[]=[]){
 const make=(clubId:string)=>({clubId,played:0,won:0,drawn:0,lost:0,gf:0,ga:0,gd:0,cleanSheets:0,points:0,homePlayed:0,awayPlayed:0});
 const rows=new Map(entrants.map(id=>[id,make(id)])),seen=new Set<string>();
 for(const r of results){const key=resultKey(r);if(seen.has(key)||!count(r.homeGoals)||!count(r.awayGoals)||r.home===r.away)continue;seen.add(key);
  for(const [id,gf,ga,home] of [[r.home,r.homeGoals,r.awayGoals,true],[r.away,r.awayGoals,r.homeGoals,false]] as const){const t=rows.get(id)??make(id);t.played++;t.gf+=gf;t.ga+=ga;t.gd=t.gf-t.ga;t.cleanSheets+=ga===0?1:0;t.won+=gf>ga?1:0;t.drawn+=gf===ga?1:0;t.lost+=gf<ga?1:0;t.points+=gf>ga?3:gf===ga?1:0;if(home)t.homePlayed++;else t.awayPlayed++;rows.set(id,t);}
 }
 return [...rows.values()].sort((a,b)=>b.points-a.points||b.gd-a.gd||b.gf-a.gf||a.clubId.localeCompare(b.clubId));
}
export function competitionEntrants(s:ManagerCareerState,id:string):string[]{
 if(id===s.leagueId)return s.table.map(t=>t.clubId);
 const cup=s.board.domesticCups?.find(c=>c.id===id&&c.season===s.season);if(cup)return [...new Set([...(cup.entrantIds??[]),...cup.ties.flatMap(f=>[f.homeClubId,f.awayClubId])])];
 if(s.worldCareer?.qualificationRuntime&&(id==='ucl'||id==='europa'||id==='conference')){
  const runtime=s.worldCareer.qualificationRuntime,competition=id==='europa'?'uel':id==='conference'?'uecl':'ucl';
  const startingSlots=new Set(potentialSimulationAccessSlots().filter(slot=>slot.competition===competition).map(slot=>slot.id));
  const view=qualificationRuntimeView(runtime);
  return [...new Set([...runtime.assignments.filter(a=>startingSlots.has(a.slotId)).map(a=>a.clubId),...view.fixtures.filter(f=>f.competitionId===id).flatMap(f=>[f.home,f.away]),...(view.fields?.[competition]??[]).map(a=>a.clubId)])];
 }
 if(s.continentId==='europe'&&(id==='ucl'||id==='europa'||id==='conference'))return championsCareer(s,id).entrants;
 if(s.board.superCup&&id==='super-'+s.board.superCup.country&&s.board.superCup.season===s.season)return s.board.superCup.entrants;
 if(s.worldCareer&&(s.worldCareer.membershipSource==='UEFA_2026_REFERENCE'||WORLD_LEAGUES.some(l=>l.id===id))){const ids=clubsInWorldLeague(s.worldCareer,id);if(ids.length)return ids;}
 if(s.worldCareer&&(id==='en-efl-cup'||id.startsWith('super-')))return worldExtraCompetitions(s.worldCareer,currentCalendarDate(s),s.board.clock?.hour??8,[],s.countryId).find(c=>c.id===id)?.entrants??[];
 const def=DOMESTIC_CUPS_CATALOG.find(c=>c.id===id&&c.id!=='en-efl-cup'&&c.countryId!=='morocco');
 if(s.worldCareer&&s.worldCareer.membershipSource!=='UEFA_2026_REFERENCE'&&def)return WORLD_CLUBS.filter(c=>c.countryId===def.countryId).map(c=>c.id);
 return [];
}

export function playerCompetitionStatistics(details:readonly MatchDetail[],id:string,clubId:string){
 const rows=new Map<string,PlayerMatchStat>(),seen=new Set<string>();for(const d of details){if(d.competitionId!==id||d.clubId!==clubId||seen.has(d.key))continue;seen.add(d.key);for(const p of d.players){const r=rows.get(p.playerId)??{playerId:p.playerId,name:p.name,apps:0,goals:0,assists:0};r.apps+=p.apps;r.goals+=p.goals;r.assists+=p.assists;if(p.yellow!==undefined)r.yellow=(r.yellow??0)+p.yellow;rows.set(p.playerId,r);}}
 return [...rows.values()].sort((a,b)=>b.goals-a.goals||b.assists-a.assists||b.apps-a.apps||a.playerId.localeCompare(b.playerId));
}
export function competitionStatisticsReport(s:ManagerCareerState,id:string,phase="all"){const results=worldCompetitionResults(s,id).filter(r=>phase==="all"||r.phase===phase),keys=new Set(results.map(resultKey)),details=(s.board.competitionMatchDetails??[]).filter(d=>d.season===s.season&&d.competitionId===id&&d.clubId===s.clubId&&keys.has(d.key));const mine=results.filter(r=>r.home===s.clubId||r.away===s.clubId);const measured=details.filter(d=>d.stats);const mean=(f:(d:MatchDetail)=>number)=>measured.length?measured.reduce((n,d)=>n+f(d),0)/measured.length:null;return {results,teams:teamCompetitionStatistics(results,competitionEntrants(s,id)),players:playerCompetitionStatistics(details,id,s.clubId),matches:mine.length,tracked:details.length,scorersTracked:details.filter(d=>d.scorerCoverage).length,generated:details.filter(d=>d.attribution==='score-simulation').length,eventsTracked:details.filter(d=>d.eventCoverage).length,measured:measured.length,avgPossession:mean(d=>d.home===s.clubId?d.stats!.homePossession:d.stats!.awayPossession),avgShots:mean(d=>d.home===s.clubId?d.stats!.homeShots:d.stats!.awayShots),avgXG:mean(d=>d.home===s.clubId?d.stats!.homeXG:d.stats!.awayXG)};}

// Archive career scope at a real transition, not on every save. Stints are separate
// because legacy hiring regenerates the local league and domestic cup fixtures.
export function archiveCompetitionStatistics(s:ManagerCareerState):StatisticsArchive[]{
 const history=s.board.competitionStatisticsHistory??[],results=careerCompetitionResults(s),details=s.board.competitionMatchDetails??[];
 if(!results.length&&!details.length)return history;
 return [...history,{season:s.season,clubId:s.clubId,leagueId:s.leagueId,results,details}];
}
export function validateCompetitionStatistics(s:ManagerCareerState){
 const validate=(details:unknown)=>{if(!Array.isArray(details))throw Error('Invalid competition match details');const keys=new Set<string>();for(const d of details){if(!d||typeof d.key!=='string'||d.key!==detailKey(d)||keys.has(d.key)||!count(d.season)||typeof d.competitionId!=='string'||typeof d.fixtureId!=='string'||typeof d.home!=='string'||typeof d.away!=='string'||d.home===d.away||![d.home,d.away].includes(d.clubId)||!count(d.homeGoals)||!count(d.awayGoals)||!Array.isArray(d.players)||typeof d.scorerCoverage!=='boolean'||typeof d.eventCoverage!=='boolean'||typeof d.simulated!=='boolean'||(d.disciplineVersion!==undefined&&d.disciplineVersion!==1))throw Error('Invalid competition match detail');keys.add(d.key);const players=new Set<string>();let goals=0,assists=0;for(const p of d.players){if(!p||typeof p.playerId!=='string'||typeof p.name!=='string'||players.has(p.playerId)||![p.apps,p.goals,p.assists].every(count)||p.apps!==1||(p.yellow!==undefined&&!count(p.yellow))||(p.dismissal!==undefined&&p.dismissal!=='direct'&&p.dismissal!=='second_yellow'))throw Error('Invalid competition player stats');players.add(p.playerId);goals+=p.goals;assists+=p.assists;}const max=d.clubId===d.home?d.homeGoals:d.awayGoals;if(goals>max||assists>max||d.scorerCoverage!==(goals===max))throw Error('Invalid attributed goals');if(d.attribution!==undefined&&d.attribution!=='events'&&d.attribution!=='score-simulation')throw Error('Invalid attribution source');if(d.stats!==undefined&&!validMetrics(d.stats))throw Error('Invalid competition match metrics');if(d.official!==undefined){const o=d.official;const expected=generatedMatchOfficial(d.season,d.fixtureId);if(!o||d.season<1||!d.fixtureId.trim()||o.id!==expected.id||o.role!=='referee'||o.quality!=='GENERATED'||o.realOfficialId!==null||(o.officialId!==undefined&&(o.officialId!==expected.officialId||!getSimulationReferee(o.officialId))))throw Error('Invalid generated match official');}}};
 const checkScope=(details:readonly MatchDetail[],results:readonly CompetitionResult[],season:number,clubId:string)=>{const rows=new Map(results.map(r=>[resultKey(r),r]));for(const d of details){const r=rows.get(d.key);if(d.season!==season||d.clubId!==clubId||!r||r.homeGoals!==d.homeGoals||r.awayGoals!==d.awayGoals)throw Error('Competition match details do not match recorded result');}};
 if(s.board.competitionMatchDetails!==undefined){validate(s.board.competitionMatchDetails);if(s.board.competitionMatchDetails.length)checkScope(s.board.competitionMatchDetails,careerCompetitionResults(s),s.season,s.clubId);}
 if(s.board.competitionStatisticsHistory!==undefined){if(!Array.isArray(s.board.competitionStatisticsHistory))throw Error('Invalid competition history');for(const h of s.board.competitionStatisticsHistory){if(!h||!count(h.season)||typeof h.clubId!=='string'||typeof h.leagueId!=='string'||!Array.isArray(h.results))throw Error('Invalid competition history entry');validate(h.details);for(const r of h.results)if(!r||r.season!==h.season||typeof r.id!=='string'||typeof r.competitionId!=='string'||typeof r.home!=='string'||typeof r.away!=='string'||r.home===r.away||!count(r.homeGoals)||!count(r.awayGoals))throw Error('Invalid archived competition result');if(new Set(h.results.map(resultKey)).size!==h.results.length)throw Error('Duplicate archived competition result');checkScope(h.details,h.results,h.season,h.clubId);}}
}
