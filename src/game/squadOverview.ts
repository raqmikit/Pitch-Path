import type { SquadPlayer, PlayerRole } from '../types/career';
import { matchReadiness } from './medicalEngine';

export type SquadStatus = 'all' | 'starter' | 'bench' | 'injured' | 'recovery' | 'rotation' | 'contract';
export type SquadOrder = 'readiness' | 'morale' | 'apps' | 'goals' | 'contract' | 'name';
export const ROTATION_READINESS = 65;
export const needsRotation = (p: SquadPlayer) => p.injuredRounds <= 0 && matchReadiness(p) < ROTATION_READINESS;
export const expiringContract = (p: SquadPlayer) => !p.isLoan && p.contractYears <= 1;
export function squadOverview(players: readonly SquadPlayer[]) {
  const average = (f: (p: SquadPlayer) => number) => players.length ? Math.round(players.reduce((n,p)=>n+f(p),0)/players.length) : 0;
  return {
    total: players.length,
    starters: players.filter(p=>p.isStarter).length,
    injured: players.filter(p=>p.injuredRounds>0).length,
    rotation: players.filter(needsRotation).length,
    contracts: players.filter(expiringContract).length,
    readiness: average(matchReadiness),
    morale: average(p=>p.morale),
  };
}
export function selectSquadPlayers(players: readonly SquadPlayer[], query: string, role: PlayerRole | 'all', status: SquadStatus, order: SquadOrder): SquadPlayer[] {
  const q=query.trim().toLocaleLowerCase();
  const list=players.filter(p=>{
    if(role!=='all' && p.role!==role)return false;
    if(q && ![p.name,p.nationality,String(p.shirtNumber)].some(v=>v.toLocaleLowerCase().includes(q)))return false;
    switch(status){
      case 'starter': return p.isStarter;
      case 'bench': return !p.isStarter;
      case 'injured': return p.injuredRounds>0;
      case 'recovery': return p.injuredRounds<=0 && (p.medical?.recoveryRounds??0)>0;
      case 'rotation': return needsRotation(p);
      case 'contract': return expiringContract(p);
      default:return true;
    }
  });
  const metric=(p:SquadPlayer)=>order==='readiness'?matchReadiness(p):order==='morale'?p.morale:order==='apps'?p.seasonApps:order==='goals'?p.seasonGoals:order==='contract'?-p.contractYears:0;
  return list.sort((a,b)=>metric(b)-metric(a)||a.name.localeCompare(b.name,'ar')||a.id.localeCompare(b.id));
}
