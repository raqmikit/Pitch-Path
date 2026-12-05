import {validateCompetitionHistory} from "../game/competitionHistory";
import { validateCompetitionStatistics } from "../game/competitionStatistics";
import { validateWorldCareer,validateCanonicalCareerSnapshot } from '../game/worldCareerEngine';
import type { ManagerCareerState, MatchSummary } from '../types/career';
import {buildHallOfFameMutableFields,buildManagerCareerMutableFields,buildMatchLogFields,sanitizeId} from './careerCloudPayloads';
const isSafeUid = (uid: string) => /^[a-zA-Z0-9_-]{1,128}$/.test(uid);
export function buildCareerRow(uid: string, state: ManagerCareerState) {
  if (!isSafeUid(uid)) {
    throw new Error('Invalid owner UID');
  }
  if (state.worldCareer !== undefined) validateWorldCareer(state.worldCareer);
  validateCanonicalCareerSnapshot(state);
  validatePromotionSnapshot(state);
  validateCompetitionStatistics(state);
  validateCompetitionHistory(state);
  const sanitized = buildManagerCareerMutableFields(state);
  const coachName = `${sanitized.coach.firstName} ${sanitized.coach.lastName}`.trim().slice(0, 48);
  return {
    owner_id: uid,
    version: sanitized.version,
    season: sanitized.season,
    current_round: sanitized.currentRound,
    total_rounds: sanitized.totalRounds,
    continent_id: sanitized.continentId,
    country_id: sanitized.countryId,
    league_id: sanitized.leagueId,
    club_id: sanitized.clubId,
    coach_name: coachName || 'مدرب كرة قدم',
    state: JSON.parse(JSON.stringify(state)),
    updated_at: new Date().toISOString(),
  };
}

export function buildHallOfFameRow(uid: string, state: ManagerCareerState) {
  if (!isSafeUid(uid)) {
    throw new Error('Invalid owner UID');
  }
  const hof = buildHallOfFameMutableFields(state);
  return {
    owner_id: uid,
    coach_name: hof.coachName,
    club_id: hof.clubId,
    club_name: hof.clubName,
    league_name: hof.leagueName,
    continent_id: hof.continentId,
    reputation: hof.reputation,
    season: hof.season,
    career_wins: hof.careerWins,
    career_matches: hof.careerMatches,
    trophies_count: hof.trophiesCount,
    visibility: 'public' as const,
    updated_at: new Date().toISOString(),
  };
}

export function buildMatchLogRow(
  uid: string,
  season: number,
  summary: MatchSummary,
  matchId?: string
) {
  if (!isSafeUid(uid)) {
    throw new Error('Invalid owner UID');
  }
  const fields = buildMatchLogFields(uid, season, summary);
  const safeMatchId = sanitizeId(
    matchId || `${uid}-s${fields.season}-r${fields.round}-${Date.now()}`,
    200
  );
  return {
    match_id: safeMatchId,
    owner_id: uid,
    season: fields.season,
    round: fields.round,
    home_club_id: fields.homeClubId,
    away_club_id: fields.awayClubId,
    home_goals: fields.homeGoals,
    away_goals: fields.awayGoals,
    manager_rating: fields.managerRating,
    outcome: fields.outcome,
    status: fields.status,
  };
}


export function hydrateCareerSnapshot(raw: unknown): ManagerCareerState {
  if (!raw || typeof raw !== "object") throw Error("Invalid remote career");
  const state = raw as ManagerCareerState;
  if (state.version !== 2 || !state.coach || !Array.isArray(state.squad)) throw Error("Invalid remote career");
  if (state.worldCareer !== undefined) validateWorldCareer(state.worldCareer);
  validateCanonicalCareerSnapshot(state);
  validatePromotionSnapshot(state);
  validateCompetitionStatistics(state);
  validateCompetitionHistory(state);
  return state;
}

// Optional fields remain compatible with saves created before playable playoffs.
export function validatePromotionSnapshot(state: ManagerCareerState): void {
  const scores = state.board?.promotionScores;
  const stats = state.board?.promotionPlayerStats;
  const record = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
  const count = (v: unknown) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0;
  if (scores !== undefined) {
    if (!record(scores)) throw Error('Invalid promotion scores');
    for (const [id, score] of Object.entries(scores)) {
      if (!id.startsWith(`promotion:${state.season}:`) || !record(score) || typeof score.home !== 'string' || typeof score.away !== 'string' || score.home === score.away || !count(score.homeGoals) || !count(score.awayGoals)) throw Error('Invalid promotion score');
      const p = score.penalties;
      if (score.homeGoals === score.awayGoals ? !Array.isArray(p) || p.length !== 2 || !p.every(count) || p[0] === p[1] : p !== undefined) throw Error('Invalid promotion penalties');
      const d = score.playedDate;
      if (d !== undefined && (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d) || !Number.isFinite(Date.parse(d)) || new Date(d).toISOString().slice(0,10) !== d)) throw Error('Invalid promotion date');
    }
  }
  if (stats !== undefined) {
    if (!record(stats)) throw Error('Invalid promotion statistics');
    for (const [id, players] of Object.entries(stats)) {
      if (!scores || !Object.prototype.hasOwnProperty.call(scores,id) || !record(players)) throw Error('Orphan promotion statistics');
      for (const v of Object.values(players)) if (!record(v) || ![v.goals,v.assists,v.apps,v.yellow].every(count)) throw Error('Invalid promotion player statistics');
    }
  }
}
