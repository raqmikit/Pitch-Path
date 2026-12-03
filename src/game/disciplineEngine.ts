import type {ManagerCareerState} from '../types/career';
import type {MatchDetail} from './competitionMatchDetails';
import {unifiedCalendar} from './unifiedCalendarEngine';

// Explicit game-model rules, not a representation of official federation rules.
export function yellowLimit(competitionId:string,leagueId:string){return competitionId===leagueId?5:3;}
export function disciplineLedger(details:readonly MatchDetail[],season:number,clubId:string,competitionId:string,leagueId:string){
 const limit=yellowLimit(competitionId,leagueId),seen=new Set<string>();
 const rows=new Map<string,{playerId:string;name:string;yellow:number;pending:number;served:number;directReds:number;secondYellowReds:number}>();
 // Match details are appended in committed chronological order. Old saves have no version marker.
 for(const d of details){
  if(d.disciplineVersion!==1||d.season!==season||d.clubId!==clubId||d.competitionId!==competitionId||seen.has(d.key))continue;
  seen.add(d.key);
  for(const r of rows.values())if(r.pending>0){r.pending--;r.served++;}
  for(const p of d.players){
   const caution=Number.isSafeInteger(p.yellow)&&!!p.yellow&&p.yellow>0;
   if(!caution&&!p.dismissal)continue;
   const r=rows.get(p.playerId)??{playerId:p.playerId,name:p.name,yellow:0,pending:0,served:0,directReds:0,secondYellowReds:0};
   // Simplified model: second-yellow dismissal replaces caution accumulation for that match.
   r.name=p.name;if(caution&&p.dismissal!=='second_yellow'){r.yellow++;if(r.yellow%limit===0)r.pending++;}
   if(p.dismissal==='direct'){r.directReds++;r.pending+=2;}else if(p.dismissal==='second_yellow'){r.secondYellowReds++;r.pending++;}
   rows.set(p.playerId,r);
  }
 }
 return {limit,tracked:seen.size,players:[...rows.values()].sort((a,b)=>b.pending-a.pending||b.yellow-a.yellow||a.playerId.localeCompare(b.playerId))};
}
export function disciplineForCompetition(state:ManagerCareerState,competitionId:string){
 const report=disciplineLedger(state.board.competitionMatchDetails??[],state.season,state.clubId,competitionId,state.leagueId);
 const squad=new Set(state.squad.map(p=>p.id));
 return {...report,players:report.players.filter(p=>squad.has(p.playerId)),suspendedIds:new Set(report.players.filter(p=>p.pending>0&&squad.has(p.playerId)).map(p=>p.playerId))};
}
export function nextSuspensions(state:ManagerCareerState,competitionId?:string){
 if(competitionId)return disciplineForCompetition(state,competitionId).suspendedIds;
 if(!(state.board.competitionMatchDetails??[]).some(d=>d.disciplineVersion===1&&d.season===state.season&&d.clubId===state.clubId&&d.players.some(p=>!!p.yellow||!!p.dismissal)))return new Set<string>();
 const next=unifiedCalendar(state).find(x=>x.homeClubId===state.clubId||x.awayClubId===state.clubId);
 return next?disciplineForCompetition(state,next.competitionId).suspendedIds:new Set<string>();
}
