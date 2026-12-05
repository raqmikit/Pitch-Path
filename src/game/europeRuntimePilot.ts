/**
 * UEFA runtime integration pilot, isolated from persisted careers and legacy catalogue.
 * Evidence snapshot: 2026/27 continental; domestic calendar-year editions remain distinct.
 * Preview fixtures are synthetic, NOT official schedules, pots, or qualification results.
 * No generated players, strength, finances, access-list slots or save migration.
 * Run: npx tsx -e "import {checkEuropeRuntimePilot} from './src/game/europeRuntimePilot'; console.log(checkEuropeRuntimePilot())"
 */
import { FIFA_ASSOCIATIONS } from '../data/global/governance';
import { CLUB_REFERENCES, getClubReference } from '../data/global/clubs';
import { REFERENCE_MEMBERSHIPS } from '../data/global/clubMemberships';
import { getCompetition } from '../data/global/competitions';
import { UEFA_2026_INVENTORY, getUefa2026Participant } from '../data/global/uefa2026Participants';
import { WORLD_CLUBS } from '../data/worldDatabase';
import { leagueFixtures, standings, type Fixture, type Result } from './competitionEngine';
import { championsRanking, type Entrant } from './championsLeagueEngine';
import { seedPots } from './uefaQualificationEngine';
import { balancedPreviewDraw, uefaDraw, type DrawCup } from './uefaDrawEngine';
import { startKnockout } from './europeanKnockoutEngine';

export const EUROPE_RUNTIME_STATUS = 'ISOLATED_PREVIEW_NOT_RELEASED' as const;
export type EuropeEdition = '2026' | '2026/27';
const cups: readonly DrawCup[] = ['ucl', 'europa', 'conference'];
const isEdition = (s: unknown): s is EuropeEdition => s === '2026' || s === '2026/27';

export function europeRuntimeAssociations() {
  return FIFA_ASSOCIATIONS.filter(a => a.confederationId === 'UEFA');
}

/** Include group-specific memberships and explicit historical exclusions. */
export function europeRuntimeDomesticGroups() {
  const associations = new Set(europeRuntimeAssociations().map(a => a.id));
  const groups = new Map<string, {
    competitionId: string; edition: EuropeEdition; associationId: string;
    tier: number; activeClubIds: string[]; historicalClubIds: string[];
  }>();
  for (const m of REFERENCE_MEMBERSHIPS) {
    if (!isEdition(m.edition) || (m.evidence !== 'VERIFIED' && m.evidence !== 'HISTORICAL')) continue;
    const c = getCompetition(m.competitionId);
    if (!c || c.kind !== 'league' || !associations.has(c.governingId)) continue;
    const club = getClubReference(m.clubId);
    if (!club || (club.associationId !== c.governingId && !m.crossAssociationSourceUrl)) {
      throw Error('Unresolved domestic identity: ' + m.clubId);
    }
    const key = JSON.stringify([m.competitionId, m.edition]);
    let group = groups.get(key);
    if (!group) {
      group = { competitionId: m.competitionId, edition: m.edition, associationId: c.governingId,
        tier: m.tier, activeClubIds: [], historicalClubIds: [] };
      groups.set(key, group);
    }
    if (group.tier !== m.tier || group.activeClubIds.includes(m.clubId) || group.historicalClubIds.includes(m.clubId)) {
      throw Error('Conflicting domestic membership: ' + m.clubId);
    }
    (m.evidence === 'HISTORICAL' ? group.historicalClubIds : group.activeClubIds).push(m.clubId);
  }
  return [...groups.values()].sort((a,b) => a.competitionId.localeCompare(b.competitionId) || a.edition.localeCompare(b.edition));
}

export function previewDomesticLeague(competitionId: string, edition: EuropeEdition) {
  const g = europeRuntimeDomesticGroups().find(x => x.competitionId === competitionId && x.edition === edition);
  if (!g || g.activeClubIds.length < 2) throw Error('Unavailable domestic league group');
  return { ...g, format: 'SYNTHETIC_DOUBLE_ROUND_ROBIN' as const,
    fixtures: leagueFixtures(g.activeClubIds) };
}

function resolveEntrant(key: string): Entrant {
  const row = getUefa2026Participant(key);
  const club = row?.referenceClubId ? getClubReference(row.referenceClubId) : undefined;
  if (!row || row.matchStatus !== 'PRIMARY_REFERENCE' || !club || club.teamKind !== 'FIRST_TEAM' ||
      club.parentClubId || club.associationId === 'fa-rus') throw Error('Ineligible UEFA identity: ' + key);
  return { id: club.id, association: club.associationId };
}

/** All stages, including clubs subsequently transferred between competitions. */
export function europeRuntimeContinentalStages() {
  return UEFA_2026_INVENTORY.competitions.map(c => {
    if (!cups.includes(c.competitionId as DrawCup)) throw Error('Unknown UEFA competition');
    return { cup: c.competitionId as DrawCup, edition: '2026/27' as const,
      stages: c.groups.map(g => ({ stage: g.stage, entrants: g.participantKeys.map(resolveEntrant) })) };
  });
}
export function europeRuntimeLeaguePhaseEntrants(cup: DrawCup): Entrant[] {
  const group = europeRuntimeContinentalStages().find(c => c.cup === cup)?.stages.find(g => g.stage === 'LEAGUE_PHASE');
  if (!group || group.entrants.length !== 36 || new Set(group.entrants.map(e => e.id)).size !== 36) {
    throw Error('Invalid UEFA league phase');
  }
  return group.entrants;
}

/** Strict uses caller-supplied coefficients and fails closed if a valid draw cannot be found.
 * Preview uses stable ID order, explicitly not official pot seeding or a UEFA-compliant draw. */
export type EuropeDrawOptions =
  | { mode: 'preview' }
  | { mode: 'strict'; coefficients: Readonly<Record<string, number>>; seed?: number };
export function createEuropeLeaguePhase(cup: DrawCup, options: EuropeDrawOptions) {
  const entrants = europeRuntimeLeaguePhaseEntrants(cup);
  const potCount = cup === 'conference' ? 6 : 4;
  const ordered = [...entrants].sort((a,b) => a.id.localeCompare(b.id));
  const size = 36 / potCount;
  const pots = options.mode === 'strict' ? seedPots(entrants, options.coefficients, potCount) :
    Array.from({length: potCount}, (_,i) => ordered.slice(i*size, (i+1)*size));
  const fixtures = options.mode === 'strict' ? uefaDraw(cup, pots, options.seed ?? 1) :
    balancedPreviewDraw(cup, pots);
  return { cup, edition: '2026/27' as const, mode: options.mode,
    officialDraw: false as const, restrictedDraw: options.mode === 'strict',
    entrants: ordered, fixtures };
}

/** Results must correspond exactly to a generated fixture and cannot be duplicated. */
function checkedResults(fixtures: readonly Fixture[], results: readonly Result[]) {
  const key = (f: Fixture) => JSON.stringify([f.round, f.home, f.away]);
  const remaining = new Set(fixtures.map(key));
  if (remaining.size !== fixtures.length) throw Error('Duplicate fixture');
  for (const r of results) {
    if (!remaining.delete(key(r)) || ![r.homeGoals,r.awayGoals].every(n => Number.isSafeInteger(n) && n >= 0)) {
      throw Error('Invalid or duplicate result');
    }
  }
  return results;
}
export function europeDomesticTable(competitionId: string, edition: EuropeEdition, results: readonly Result[]) {
  const league = previewDomesticLeague(competitionId, edition);
  return standings(league.activeClubIds, checkedResults(league.fixtures, results));
}
export function europeContinentalTable(cup: DrawCup, options: EuropeDrawOptions, results: readonly Result[]) {
  const phase = createEuropeLeaguePhase(cup, options);
  const checked = checkedResults(phase.fixtures, results);
  const complete = checked.length === phase.fixtures.length;
  const rank = championsRanking(phase.entrants.map(e => e.id), phase.fixtures, checked,
    cup === 'conference' ? 108 : 144, true);
  return { complete, ranks: rank.ranks, direct: complete ? rank.direct : [],
    playoffs: complete ? rank.playoffs : [], eliminated: complete ? rank.eliminated : [] };
}
export function startEuropeRuntimeKnockout(cup: DrawCup, options: EuropeDrawOptions, results: readonly Result[]) {
  const table = europeContinentalTable(cup, options, results);
  if (!table.complete) throw Error('Incomplete European league phase');
  return startKnockout(table.direct, table.playoffs);
}

/** Opt-in diagnostic; does not execute at import time or change a career. */
export function checkEuropeRuntimePilot() {
  const check = (v: unknown, message: string) => { if (!v) throw Error(message); };
  check(europeRuntimeAssociations().length === 55, 'UEFA associations');
  check(CLUB_REFERENCES.length === 2192 && REFERENCE_MEMBERSHIPS.length === 2840 && WORLD_CLUBS.length === 849, 'Baseline changed');
  const groups = europeRuntimeDomesticGroups();
  check(groups.length === 137 && groups.filter(g => g.tier <= 2).length === 109, 'Domestic groups');
  check(groups.reduce((n,g) => n + g.activeClubIds.length,0) === 1990, 'Active memberships');
  check(groups.flatMap(g => g.historicalClubIds).join() === 'lt-riteriai', 'Historical exclusion');
  const stages = europeRuntimeContinentalStages();
  const all = stages.flatMap(c => c.stages.flatMap(g => g.entrants.map(e => e.id)));
  check(all.length === 322 && new Set(all).size === 237, 'Continental identity mapping');
  const phaseIds = new Set<string>();
  const fixtureCounts: Record<string,number> = {};
  for (const cup of cups) {
    const options = {mode:'preview'} as const;
    const p = createEuropeLeaguePhase(cup, options);
    for (const e of p.entrants) { check(!phaseIds.has(e.id), 'Duplicate league phase club'); phaseIds.add(e.id); }
    fixtureCounts[cup] = p.fixtures.length;
    const r = {...p.fixtures[0],homeGoals:1,awayGoals:0};
    const partial = europeContinentalTable(cup,options,[r]);
    check(!partial.complete && partial.direct.length === 0 && partial.ranks.reduce((n,x)=>n+x.points,0)===3, 'Partial result');
    let rejected = false; try { europeContinentalTable(cup,options,[r,r]); } catch { rejected = true; }
    check(rejected,'Duplicate result accepted');
    rejected = false; try { startEuropeRuntimeKnockout(cup,options,[r]); } catch { rejected = true; }
    check(rejected,'Premature knockout');
    // Synthetic QA scores only, never persisted or represented as real results.
    const scores = p.fixtures.map(f=>({...f,homeGoals:1,awayGoals:0}));
    const full = europeContinentalTable(cup,options,scores);
    check(full.complete && full.direct.length===8 && full.playoffs.length===16 && full.eliminated.length===12,'League phase completion');
    startEuropeRuntimeKnockout(cup,options,scores);
  }
  check(phaseIds.size===108 && fixtureCounts.ucl===144 && fixtureCounts.europa===144 && fixtureCounts.conference===108,'Fixture totals');
  return { status: EUROPE_RUNTIME_STATUS, associations:55, domesticGroups:groups.length,
    uniqueContinentalClubs:237, leaguePhaseClubs:phaseIds.size, fixtureCounts };
}
