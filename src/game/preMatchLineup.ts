import {nextSuspensions} from './disciplineEngine';
import type { ManagerCareerState, SquadPlayer, PlayerRole } from '../types/career';
import { ensureAdvancedTactics, getFormationMeta } from './tacticsAndDevEngine';
import { matchReadiness } from './medicalEngine';
export const roleFit=(p:SquadPlayer,role:PlayerRole)=>p.role===role?'natural':(p.role==='GK')!==(role==='GK')?'ineligible':'out_of_position';
export function reviewMatchLineup(state:ManagerCareerState,competitionId?:string){
  const suspendedIds=nextSuspensions(state,competitionId);
  const advanced=ensureAdvancedTactics(state),meta=getFormationMeta(state.tactics.formation);
  const raw=state.board.advancedTactics?.slots??advanced.slots;
  const selected=new Set<string>(),blockers:string[]=[],warnings:string[]=[],unavailable:string[]=[];
  for(const s of raw){
    if(!s.playerId)continue;
    const p=state.squad.find(x=>x.id===s.playerId);
    if(!p||p.injuredRounds>0||!meta.slots[s.slotIndex]||roleFit(p,meta.slots[s.slotIndex].role)==='ineligible')unavailable.push(p?.name??s.playerId);
    if(suspendedIds.has(s.playerId))blockers.push('لاعب موقوف: '+(p?.name??s.playerId));
    if(selected.has(s.playerId))blockers.push('تكرار لاعب: '+(p?.name??s.playerId));
    selected.add(s.playerId);
  }
  const filled=advanced.slots.filter(s=>s.playerId),ids=new Set(filled.map(s=>s.playerId));
  const vacancies=advanced.slots.length-filled.length;
  if(vacancies)blockers.push('أكمل المراكز الفارغة: '+vacancies);
  if(unavailable.length)blockers.push('لاعبون غير مؤهلين: '+unavailable.join('، '));
  for(const s of filled){
    const p=state.squad.find(x=>x.id===s.playerId)!;
    if(roleFit(p,meta.slots[s.slotIndex].role)==='out_of_position')warnings.push(p.name+' خارج مركزه المعتاد');
    if(matchReadiness(p)<65)warnings.push(p.name+' جاهزية منخفضة '+matchReadiness(p)+'%');
  }
  return {advanced,meta,filled:filled.length,vacancies,unavailable,blockers,warnings,valid:filled.length===11&&!blockers.length,ids,suspendedIds,bench:state.squad.filter(p=>!ids.has(p.id))};
}
export function preparedMatchCareer(state:ManagerCareerState):ManagerCareerState|null{
  const r=reviewMatchLineup(state);if(!r.valid)return null;
  if(state.board.advancedTactics&&state.squad.every(p=>p.isStarter===r.ids.has(p.id)))return state;
  return {...state,squad:state.squad.map(p=>({...p,isStarter:r.ids.has(p.id)})),board:{...state.board,advancedTactics:r.advanced}};
}
