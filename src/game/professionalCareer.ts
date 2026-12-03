import type { ManagerCareerState } from '../types/career';
export interface ProfessionalCareer {
  schema: 1;
  employment?: { status: "employed" | "unemployed"; reason?: "dismissed" | "resigned" | "expired"; weeksSearching?: number };
  lowConfidenceRounds?: number;
  contract: { clubId: string; startSeason: number; startRound: number; endSeason: number; salaryWeekly: number };
  history: Array<{ clubId: string; season: number; round: number; reason: 'transfer' | 'season' | 'dismissed' | 'resigned' | 'expired'; matches: number; wins: number; draws: number; losses: number }>;
  reputation: Array<{ season: number; round: number; clubId: string; value: number }>;
  achievements: string[];
  baseline: { matches: number; wins: number; draws: number; losses: number };
}
const totals = (s: ManagerCareerState) => ({matches:s.coach.careerMatches,wins:s.coach.careerWins,draws:s.coach.careerDraws,losses:s.coach.careerLosses});
export function professionalCareer(s: ManagerCareerState): ProfessionalCareer {
  if (s.professional?.schema === 1) return s.professional;
  return {schema:1,contract:{clubId:s.clubId,startSeason:s.season,startRound:s.currentRound,endSeason:s.season+1,salaryWeekly:s.coach.salaryWeekly},history:[],reputation:[],achievements:[],baseline:totals(s)};
}
export function trackProfessionalCareer(previous: ManagerCareerState, next: ManagerCareerState): ManagerCareerState {
  if (previous === next) return next;
  const p = professionalCareer(previous);
  const moved = previous.clubId !== next.clubId;
  const seasonChanged = previous.season !== next.season;
  const current = totals(next);
  const history = [...p.history];
  if ((moved || seasonChanged) && !isUnemployed(previous)) {
    const t = totals(previous);
    history.push({clubId:previous.clubId,season:previous.season,round:previous.currentRound,reason:moved?'transfer':'season',matches:t.matches-p.baseline.matches,wins:t.wins-p.baseline.wins,draws:t.draws-p.baseline.draws,losses:t.losses-p.baseline.losses});
  }
  const achievements = new Set(p.achievements);
  if(current.matches>0) achievements.add('first-match');
  if(current.wins>0) achievements.add('first-win');
  for(const trophy of next.coach.trophies) achievements.add(`trophy:${trophy.id}:${trophy.clubName}`);
  const reputation = [...p.reputation];
  if(previous.coach.reputation!==next.coach.reputation || moved || seasonChanged) reputation.push({season:next.season,round:next.currentRound,clubId:next.clubId,value:next.coach.reputation});
  return {...next,professional:{...p,employment:moved?{status:"employed"}:p.employment,lowConfidenceRounds:moved?0:p.lowConfidenceRounds,history,reputation,achievements:[...achievements],baseline:moved||seasonChanged?current:p.baseline,contract:moved?{clubId:next.clubId,startSeason:next.season,startRound:next.currentRound,endSeason:next.season+2,salaryWeekly:next.coach.salaryWeekly}:p.contract}};
}
export function renewProfessionalContract(s: ManagerCareerState): ManagerCareerState {
  const p=professionalCareer(s);
  if(isUnemployed(s) || s.board.confidence<65 || p.contract.endSeason>s.season+1) return s;
  return {...s,professional:{...p,contract:{...p.contract,endSeason:Math.max(s.season,p.contract.endSeason)+1}}};
}

export function isUnemployed(s: ManagerCareerState): boolean { return s.professional?.employment?.status === 'unemployed'; }
export function endEmployment(s: ManagerCareerState, reason: 'dismissed'|'resigned'|'expired'): ManagerCareerState {
  if(isUnemployed(s)) return s;
  const p=professionalCareer(s), t=totals(s);
  const history=[...p.history];
  if(t.matches!==p.baseline.matches || reason!=='expired') history.push({clubId:s.clubId,season:s.season,round:s.currentRound,reason,matches:t.matches-p.baseline.matches,wins:t.wins-p.baseline.wins,draws:t.draws-p.baseline.draws,losses:t.losses-p.baseline.losses});
  return {...s,coach:{...s.coach,salaryWeekly:0},professional:{...p,history,baseline:t,employment:{status:'unemployed',reason,weeksSearching:0},lowConfidenceRounds:0}};
}
export function reviewEmployment(previous: ManagerCareerState, next: ManagerCareerState): ManagerCareerState {
  if(previous===next || isUnemployed(next)) return next;
  const p=professionalCareer(next);
  const count=next.board.confidence<20?(p.lowConfidenceRounds??0)+1:0;
  const updated={...next,professional:{...p,lowConfidenceRounds:count}};
  return count>=3?endEmployment(updated,'dismissed'):updated;
}
export function waitForJob(s: ManagerCareerState): ManagerCareerState {
  if(!isUnemployed(s)) return s;
  const p=professionalCareer(s);
  return {...s,professional:{...p,employment:{...p.employment!,weeksSearching:(p.employment?.weeksSearching??0)+1}}};
}
