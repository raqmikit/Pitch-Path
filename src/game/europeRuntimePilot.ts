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
    if (!c || c.kind !== 'league' || !c.governingId || !associations.has(c.governingId)) continue;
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
  if (!row || row.matchStatus !== 'PRIMARY_REFERENCE' || !club || !europeFirstTeam(club.id) || club.associationId === 'fa-rus') throw Error('Ineligible UEFA identity: ' + key);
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


// UEFA Runtime Integration II: opt-in, in-memory career adapter.
// This file deliberately does not change ManagerCareerState, cloud rows, UI or live careers.
// Domestic formats, calendar dates and access allocations below are previews, not official rules.
// Tests: npx tsx -e "import {checkEuropeRuntimeII} from './src/game/europeRuntimePilot'; console.log(checkEuropeRuntimeII())"
import type { ManagerCareerState } from '../types/career';
import { competitionsForAssociation } from '../data/global/competitions';
import { completedRanking, rollover, type Exchange } from './promotionEngine';
import { qualify, type Access, type Qualified } from './uefaQualificationEngine';
import { addDays, isCalendarDate } from './seasonDates';
import { resolveGlobalConflicts } from './globalConflictEngine';

// Legacy first-team identities may have no teamKind. Require a verified seasonal
// membership and no reserve/development marker instead of inventing a role.
function europeFirstTeam(id: string): boolean {
  const c = getClubReference(id);
  return !!c && !c.parentClubId && c.teamKind !== 'RESERVE' && c.teamKind !== 'FEDERATION_DEVELOPMENT' &&
    REFERENCE_MEMBERSHIPS.some(m => m.clubId === id && isEdition(m.edition) && m.evidence === 'VERIFIED' && !m.parentClubId);
}

type EuropeGroup = ReturnType<typeof europeRuntimeDomesticGroups>[number];
type EuropeEvent = Fixture & {id:string; competitionId:string; kind:'league'|'cup'|'continental'; date:string; kickoffHour:17};
type EuropeScore = {homeGoals:number;awayGoals:number;penalties?:readonly [number,number]};
type EuropeRecorded = EuropeScore & {playedDate:string};
type EuropeCupRound = {round:number; byes:string[]; matches:EuropeEvent[]};
type EuropeCupPreview = {id:string; associationId:string; edition:EuropeEdition; entrants:string[];
  rounds:EuropeCupRound[]; champion:string|null};
export type EuropeCareerPreview = {
  status:'ISOLATED_PREVIEW_NOT_RELEASED'; season:1; managerClubId:string;
  leagueId:string; edition:EuropeEdition; associationId:string;
  events:EuropeEvent[]; results:Record<string,EuropeRecorded>;
  cup:EuropeCupPreview|null; continentalCup:DrawCup|null;
};
type EuropeCareerIdentity = Pick<ManagerCareerState,'clubId'|'leagueId'|'season'|'continentId'>;
const previewStart=(edition:EuropeEdition)=>edition==='2026'?'2026-01-10':'2026-08-15';
const eventId=(competitionId:string,edition:EuropeEdition,f:Fixture)=>JSON.stringify([edition,competitionId,f.round,f.home,f.away]);
function event(competitionId:string,edition:EuropeEdition,kind:EuropeEvent['kind'],f:Fixture,date:string):EuropeEvent {
  return {...f,id:eventId(competitionId,edition,f),competitionId,kind,date,kickoffHour:17};
}
function countryCupEntrants(associationId:string,edition:EuropeEdition):string[] {
  return [...new Set(europeRuntimeDomesticGroups()
    .filter(g=>g.edition===edition)
    .flatMap(g=>g.activeClubIds)
    .filter(id=>europeFirstTeam(id)&&getClubReference(id)?.associationId===associationId))].sort();
}
export function europeRuntimeCupOptions(associationId:string) {
  return competitionsForAssociation(associationId).filter(c=>c.kind==='national-cup'&&c.sex==='male'&&c.category==='senior');
}
function cupRound(id:string,edition:EuropeEdition,ids:string[],round:number,date:string):EuropeCupRound {
  if(ids.length<2||new Set(ids).size!==ids.length)throw Error('Invalid cup round entrants');
  const played=2*(ids.length-2**Math.floor(Math.log2(ids.length-1)));
  const matches:EuropeEvent[]=[];
  for(let i=0;i<played;i+=2)matches.push(event(id,edition,'cup',{round,home:ids[i],away:ids[i+1]},date));
  return {round,byes:ids.slice(played),matches};
}
function createEuropeCup(associationId:string,edition:EuropeEdition,id:string):EuropeCupPreview {
  if(!europeRuntimeCupOptions(associationId).some(c=>c.id===id))throw Error('Unknown or ineligible national cup');
  const entrants=countryCupEntrants(associationId,edition);
  if(entrants.length<2)throw Error('Insufficient verified cup entrants; no invented clubs');
  return {id,associationId,edition,entrants,champion:null,
    rounds:[cupRound(id,edition,entrants,1,addDays(previewStart(edition),10))]};
}
function validatedScore(score:EuropeScore,kind:EuropeEvent['kind']):EuropeScore {
  if(![score.homeGoals,score.awayGoals].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error('Invalid score');
  if(kind==='cup'&&score.homeGoals===score.awayGoals){
    const p=score.penalties;
    if(!Array.isArray(p)||p.length!==2||!p.every(n=>Number.isSafeInteger(n)&&n>=0)||p[0]===p[1])throw Error('Decisive penalties required');
    return {homeGoals:score.homeGoals,awayGoals:score.awayGoals,penalties:[p[0],p[1]]};
  }
  if(score.penalties!==undefined)throw Error('Unexpected penalties');
  return {homeGoals:score.homeGoals,awayGoals:score.awayGoals};
}
function cupWinner(f:EuropeEvent,score:EuropeScore):string {
  const s=validatedScore(score,'cup');
  return s.homeGoals>s.awayGoals||s.homeGoals===s.awayGoals&&s.penalties![0]>s.penalties![1]?f.home:f.away;
}
// Reuse the global conflict engine. Existing scheduled dates remain fixed when a
// new cup round is inserted; there is no alteration to any saved game calendar.
function calendar(events:readonly EuropeEvent[],fixed:readonly EuropeEvent[]=[]):EuropeEvent[] {
  const ids=new Set(fixed.map(f=>f.id));
  for(const f of events){if(ids.has(f.id))throw Error('Duplicate event');ids.add(f.id);}
  return [...fixed,...resolveGlobalConflicts(events,fixed,1)].sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
}
export function startEuropeCareerPreview(identity:EuropeCareerIdentity,cupId?:string):EuropeCareerPreview {
  if(identity.continentId!=='europe'||identity.season!==1)throw Error('Only initial European season supported');
  const group=europeRuntimeDomesticGroups().find(g=>g.activeClubIds.includes(identity.clubId));
  if(!group||group.competitionId!==identity.leagueId)throw Error('Legacy career membership differs from verified season; explicit migration required');
  if(!europeFirstTeam(identity.clubId))throw Error('Ineligible managed team');
  const club=getClubReference(identity.clubId)!;
  // Cross-association clubs use their own national cup; Liechtenstein lacks a complete cup roster.
  const cup=cupId?createEuropeCup(club.associationId,group.edition,cupId):null;
  const continentalCup=cups.find(c=>europeRuntimeLeaguePhaseEntrants(c).some(e=>e.id===identity.clubId))??null;
  const league=previewDomesticLeague(group.competitionId,group.edition);
  const local=league.fixtures.map(f=>event(group.competitionId,group.edition,'league',f,addDays(previewStart(group.edition),(f.round-1)*7)));
  const continental=continentalCup?createEuropeLeaguePhase(continentalCup,{mode:'preview'}).fixtures
    .map(f=>event(continentalCup,'2026/27','continental',f,addDays('2026-09-15',(f.round-1)*14))):[];
  const events=calendar([...local,...continental,...(cup?.rounds[0].matches??[])]);
  const normalizedCup=cup?{...cup,rounds:cup.rounds.map(r=>({...r,matches:r.matches.map(m=>events.find(e=>e.id===m.id)!)}))}:null;
  return {status:EUROPE_RUNTIME_STATUS,season:1,managerClubId:identity.clubId,leagueId:group.competitionId,
    edition:group.edition,associationId:club.associationId,events,results:{},cup:normalizedCup,continentalCup};
}
export function nextEuropeCareerEvent(s:EuropeCareerPreview,userOnly=false) {
  return s.events.find(e=>!s.results[e.id]&&(!userOnly||e.home===s.managerClubId||e.away===s.managerClubId));
}
export function recordEuropeCareerResult(s:EuropeCareerPreview,id:string,score:EuropeScore,playedDate:string):EuropeCareerPreview {
  const f=nextEuropeCareerEvent(s);
  // Sequential cursor prevents retroactive results and keeps the preview deterministic.
  if(!f||f.id!==id||!isCalendarDate(playedDate)||playedDate!==f.date)throw Error('Event is not due');
  const result={...validatedScore(score,f.kind),playedDate};
  const results={...s.results,[id]:result};
  let cup=s.cup,events=s.events;
  if(f.kind==='cup'&&cup&&!cup.champion){
    const r=cup.rounds[cup.rounds.length-1];
    if(r.matches.every(m=>results[m.id])){
      const winners=[...r.matches.map(m=>cupWinner(m,results[m.id])),...r.byes];
      if(winners.length===1)cup={...cup,champion:winners[0]};
      else {
        const last=r.matches.map(m=>m.date).sort().slice(-1)[0];
        const next=cupRound(cup.id,cup.edition,winners,r.round+1,addDays(last,7));
        events=calendar(next.matches,events);
        cup={...cup,rounds:[...cup.rounds,{...next,matches:next.matches.map(m=>events.find(e=>e.id===m.id)!)}]};
      }
    }
  }
  return {...s,results,events,cup};
}
export function europeCareerLeagueRanking(s:EuropeCareerPreview):string[] {
  const league=previewDomesticLeague(s.leagueId,s.edition);
  const scores=s.events.filter(e=>e.kind==='league'&&s.results[e.id]).map(e=>({...e,...s.results[e.id]}));
  return completedRanking(league.activeClubIds,scores);
}
export function europeCareerContinentalTable(s:EuropeCareerPreview) {
  if(!s.continentalCup)return null;
  const results=s.events.filter(e=>e.kind==='continental'&&s.results[e.id]).map(e=>({...e,...s.results[e.id]}));
  return europeContinentalTable(s.continentalCup,{mode:'preview'},results);
}

/** Explicit, balanced promotion exchanges; no guessed federation rules.
 * All affected league tables must have complete, matching fixtures.
 * Reserve/development promotion and cross-association movements fail closed.
 * Returns a separate future membership plan, never changes reference rows.
 */
export function planEuropeRollover(associationId:string,edition:EuropeEdition,
    resultsByLeague:Readonly<Record<string,readonly Result[]>>,exchanges:readonly Exchange[]) {
  const groups=europeRuntimeDomesticGroups().filter(g=>g.associationId===associationId&&g.edition===edition);
  const divisions=groups.map(g=>({id:g.competitionId,countryId:g.associationId,tier:g.tier}));
  const members=groups.flatMap(g=>g.activeClubIds.map(id=>({id,leagueId:g.competitionId})));
  if(!members.length||!exchanges.length)throw Error('Missing promotion scope or explicit exchanges');
  const affected=new Set(exchanges.flatMap(e=>[e.upper,e.lower]));
  const rankings:Record<string,string[]>={};
  for(const id of affected){
    const g=groups.find(g=>g.competitionId===id);
    if(!g||!Object.prototype.hasOwnProperty.call(resultsByLeague,id))throw Error('Missing promotion results: '+id);
    rankings[id]=completedRanking(g.activeClubIds,resultsByLeague[id]);
  }
  const plan=rollover(members,divisions,rankings,exchanges);
  if(plan.moves.some(m=>!europeFirstTeam(m.id)||getClubReference(m.id)?.associationId!==associationId))throw Error('Movement requires federation eligibility review');
  return {...plan,status:EUROPE_RUNTIME_STATUS,sourceEdition:edition};
}

// Rebuild a cup from scored rounds, rather than trusting a supplied champion.
export type EuropeCupRoundScores = Readonly<Record<string,EuropeScore>>;
export function replayEuropeCup(associationId:string,edition:EuropeEdition,cupId:string,rounds:readonly EuropeCupRoundScores[]) {
  let cup=createEuropeCup(associationId,edition,cupId);
  for(const scores of rounds){
    if(cup.champion)throw Error('Extra cup round');
    const r=cup.rounds[cup.rounds.length-1];
    if(Object.keys(scores).length!==r.matches.length||r.matches.some(m=>!Object.prototype.hasOwnProperty.call(scores,m.id)))throw Error('Incomplete cup round');
    const winners=[...r.matches.map(m=>cupWinner(m,scores[m.id])),...r.byes];
    cup=winners.length===1?{...cup,champion:winners[0]}:
      {...cup,rounds:[...cup.rounds,cupRound(cupId,edition,winners,r.round+1,addDays(previewStart(edition),10+r.round*7))]};
  }
  return cup;
}
export type EuropeQualificationInput = {
  associationId:string; edition:EuropeEdition; leagueResults:readonly Result[];
  cupId:string; cupRounds:readonly EuropeCupRoundScores[]; access:Access;
};
/** League and cup qualification based on completed results and caller-provided
 * simulation slots. No official access list, qualifying rounds or title-holder reallocation.
 * Liechtenstein cup-only qualification requires a separately verified full roster.
 */
export function planEuropeQualification(inputs:readonly EuropeQualificationInput[]):Qualified[] {
  if(!inputs.length)throw Error('Missing qualification inputs');
  return qualify(inputs.map(input=>{
    if(input.associationId==='fa-rus'||input.associationId==='fa-lie')throw Error('Suspended or unsupported cup-only association');
    const top=europeRuntimeDomesticGroups().filter(g=>g.associationId===input.associationId&&g.edition===input.edition&&g.tier===1);
    if(top.length!==1)throw Error('Missing unique top division');
    const ranking=completedRanking(top[0].activeClubIds,input.leagueResults)
      .filter(id=>europeFirstTeam(id)&&getClubReference(id)?.associationId===input.associationId);
    const cup=replayEuropeCup(input.associationId,input.edition,input.cupId,input.cupRounds);
    if(!cup.champion)throw Error('Incomplete national cup');
    if(!ranking.includes(cup.champion))ranking.push(cup.champion);
    // The existing allocation reserves one cup slot in UEL when configured.
    return {association:input.associationId,ranking,cupWinner:cup.champion,access:input.access};
  }));
}

export function checkEuropeRuntimeII(){
  const check=(v:unknown,m:string)=>{if(!v)throw Error(m);};
  const rejects=(fn:()=>unknown,m:string)=>{let rejected=false;try{fn();}catch{rejected=true;}check(rejected,m);};
  const baseline=JSON.stringify([CLUB_REFERENCES,REFERENCE_MEMBERSHIPS,WORLD_CLUBS]);
  const pilot=checkEuropeRuntimePilot();
  const identity=Object.freeze({clubId:'en-arsenal',leagueId:'en-premier',season:1,continentId:'europe'} as const);
  const before=JSON.stringify(identity);
  const cupId=europeRuntimeCupOptions('fa-eng')[0]?.id;
  check(cupId,'England national cup missing');
  let s=startEuropeCareerPreview(identity,cupId);
  check(s.cup?.entrants.includes(identity.clubId),'Managed club absent from cup');
  check(s.cup?.entrants.every(europeFirstTeam),'Ineligible cup team');
  rejects(()=>startEuropeCareerPreview({...identity,season:2},cupId),'Legacy migration bypass');
  rejects(()=>startEuropeCareerPreview({...identity,leagueId:'wrong'},cupId),'Membership mismatch accepted');
  const f=nextEuropeCareerEvent(s)!;
  rejects(()=>recordEuropeCareerResult(s,f.id,{homeGoals:-1,awayGoals:0},f.date),'Invalid score accepted');
  const old=s;
  s=recordEuropeCareerResult(s,f.id,{homeGoals:1,awayGoals:0},f.date);
  check(Object.keys(old.results).length===0&&Object.keys(s.results).length===1,'Mutation of previous state');
  rejects(()=>recordEuropeCareerResult(s,f.id,{homeGoals:1,awayGoals:0},f.date),'Duplicate score accepted');
  let count=1;
  for(let next=nextEuropeCareerEvent(s);next;next=nextEuropeCareerEvent(s)){
    if(++count>5000)throw Error('Unbounded calendar');
    s=recordEuropeCareerResult(s,next.id,{homeGoals:1,awayGoals:0},next.date);
  }
  check(s.cup?.champion&&europeCareerLeagueRanking(s).length===20,'Season completion');
  if(s.continentalCup)check(europeCareerContinentalTable(s)?.complete,'Continental completion');
  const occupied=new Map<string,string[]>();
  for(const e of s.events)for(const id of [e.home,e.away]){
    const dates=occupied.get(id)??[];dates.push(e.date);occupied.set(id,dates);
  }
  for(const dates of occupied.values()){dates.sort();for(let i=1;i<dates.length;i++)check(dates[i]>=addDays(dates[i-1],2),'Calendar rest collision');}
  const leagueScores=(id:string)=>previewDomesticLeague(id,'2026/27').fixtures.map(f=>({...f,homeGoals:1,awayGoals:0}));
  const promotion=planEuropeRollover('fa-eng','2026/27',{'en-premier':leagueScores('en-premier'),'en-championship':leagueScores('en-championship')},[{upper:'en-premier',lower:'en-championship',count:2}]);
  check(promotion.moves.length===4,'Balanced promotion');
  rejects(()=>planEuropeRollover('fa-eng','2026/27',{'en-premier':[],'en-championship':leagueScores('en-championship')},[{upper:'en-premier',lower:'en-championship',count:2}]),'Incomplete league accepted');
  const rounds=s.cup!.rounds.map(r=>Object.fromEntries(r.matches.map(m=>[m.id,s.results[m.id]])));
  const qualified=planEuropeQualification([{associationId:'fa-eng',edition:'2026/27',leagueResults:leagueScores('en-premier'),cupId:cupId!,cupRounds:rounds,access:{ucl:1,uel:1,uecl:1}}]);
  check(qualified.length===3&&new Set(qualified.map(q=>q.id)).size===3&&qualified.every(q=>europeFirstTeam(q.id)),'Qualification identity');
  rejects(()=>planEuropeQualification([{associationId:'fa-eng',edition:'2026/27',leagueResults:leagueScores('en-premier'),cupId:cupId!,cupRounds:[],access:{ucl:1,uel:1,uecl:1}}]),'Incomplete cup accepted');
  check(before===JSON.stringify(identity)&&baseline===JSON.stringify([CLUB_REFERENCES,REFERENCE_MEMBERSHIPS,WORLD_CLUBS]),'Legacy/reference mutation');
  return {status:EUROPE_RUNTIME_STATUS,pilot,events:count,cupChampion:s.cup!.champion,qualification:qualified.length,promotionMoves:promotion.moves.length};
}
