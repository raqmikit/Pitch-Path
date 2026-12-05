import { SUPER_CUP_RULES } from "./superCupEngine";
import type { ManagerCareerState } from '../types/career';
import { getLeagueById } from '../data/worldDatabase';
import { championsCareer, europeanPhase, knockoutFixtures } from './championsCareerEngine';
export type CompetitionKind = 'league' | 'domestic-cup' | 'continental' | 'super-cup';
export interface CompetitionEntry { id:string; name:string; kind:CompetitionKind; season:number; status:'active'|'eliminated'|'completed'; played:number; total:number; }
// Read-only projection of existing engines; never invent participation.
export function careerCompetitions(state:ManagerCareerState):CompetitionEntry[] {
 const mine=(f:{homeClubId:string;awayClubId:string})=>f.homeClubId===state.clubId||f.awayClubId===state.clubId;
 const league=state.fixtures.filter(mine);
 const entries:CompetitionEntry[]=[{id:state.leagueId,name:getLeagueById(state.leagueId)?.nameAr??state.leagueId,kind:'league',season:state.season,status:state.worldCareer?.membershipSource!=='UEFA_2026_REFERENCE'&&league.length>0&&league.every(f=>f.played)?'completed':'active',played:league.filter(f=>f.played).length,total:league.length}];
 for(const c of state.board.domesticCups??[]){const ties=c.ties.filter(mine);if(!ties.length&&!c.entrantIds?.includes(state.clubId))continue;entries.push({id:c.id,name:c.nameAr,kind:'domestic-cup',season:c.season,status:c.userEliminated?'eliminated':c.completed?'completed':'active',played:ties.filter(f=>f.played).length,total:ties.length});}
 if(state.continentId==='europe'&&state.worldCareer?.membershipSource!=='UEFA_2026_REFERENCE')for(const [id,name] of [['ucl','دوري أبطال أوروبا'],['europa','الدوري الأوروبي'],['conference','دوري المؤتمر الأوروبي']] as const){const c=championsCareer(state,id);if(!c.entrants.includes(state.clubId))continue;const fixtures=[...c.fixtures,...knockoutFixtures(c,id)].filter(mine);const phase=europeanPhase(c);entries.push({id,name,kind:'continental',season:c.season,status:phase.eliminated.includes(state.clubId)||c.knockout?.stages.some(s=>s.ties.some(t=>t.winner&&t.winner!==state.clubId&&t.fixtures.some(f=>f.home===state.clubId||f.away===state.clubId)))?'eliminated':c.knockout?.champion===state.clubId?'completed':'active',played:fixtures.filter(f=>f.played).length,total:fixtures.length});}
 const sc=state.board.superCup;if(sc?.season===state.season&&sc.entrants.includes(state.clubId)){const matches=[...(sc.history??[]),...sc.matches].filter(m=>m.home===state.clubId||m.away===state.clubId);entries.push({id:`super-${sc.country}`,name:SUPER_CUP_RULES[sc.country].name,kind:'super-cup',season:sc.season,status:sc.champion===state.clubId?'completed':matches.some(m=>m.winner&&m.winner!==state.clubId)?'eliminated':'active',played:matches.filter(m=>m.winner).length,total:matches.length});}
 return entries;
}
export const domesticCupCoverage:Readonly<Record<string,readonly string[]>>={england:['FA Cup','EFL Cup'],spain:['Copa del Rey'],germany:['DFB-Pokal'],france:['Coupe de France'],italy:['Coppa Italia'],portugal:['Taça de Portugal'],netherlands:['KNVB Beker'],belgium:['Belgian Cup'],turkey:['Türkiye Kupası'],greece:['Greek Cup'],morocco:['Coupe du Trône']};
