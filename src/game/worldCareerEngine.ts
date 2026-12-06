import {planEnglandMovement,ENGLAND_DIVISIONS,type EnglandRankings,type EnglandPlayoffLedgers,type EnglandBoundaryAdmission,type EnglandDivision} from './uefaEnglandMovement';
import {replayEnglandPlayoffs,type EnglandPlayoffDivision,type EnglandPlayoffScore} from './uefaEnglandPlayoffs';
import {createQualificationRuntime,qualificationRuntimeView,type QualificationRuntime,type CareerQualificationAssignment} from './uefaQualificationRuntime';
import {simulationQualificationWindows,simulationQualificationCalendar,type DatedQualificationWave} from './uefaQualificationCalendar';
import {simulationQualificationPlan,replaySimulationQualification,type QualificationAssignment,type QualificationWave} from './uefaQualificationSimulation';
import {potentialSimulationAccessSlots} from './uefaAccessSimulationPolicy';
import {associationAccessSimulation} from './uefaAccessSimulationPolicy';
import {nationalSimulationProfile} from './uefaNationalSimulationPolicy';
import {planAustriaFinalStage,resolveAustriaFinalStage,type SplitScore} from './uefaAustriaFinalStage';
import {assessCareerClubEntry,type EntryCompetition,type EntryEvidence} from './uefaCareerAdmission';
import {assertCareerGovernanceRollover} from './uefaCareerGovernance';
import {validateDomesticOverrides} from './unifiedDomesticCup';
import { resolveGlobalConflicts } from "./globalConflictEngine";
import { leagueRules, rankLeague } from './leagueRulesEngine';
import { worldDivisionCalendar, worldCalendarThrough, type WorldCalendarFixture } from "./worldCalendarEngine";
import { qualifyAdvanced, type QualificationOptions, type Qualified } from "./uefaQualificationEngine";
import { WORLD_CLUBS, WORLD_LEAGUES } from '../data/worldDatabase';
import { REFERENCE_MEMBERSHIPS } from '../data/global/clubMemberships';
import { getClubReference } from '../data/global/clubs';
import { getCompetition } from '../data/global/competitions';
import { getAssociation } from '../data/global/governance';
import {europeLeaguePolicy,europeLeagueRoundDate,type LeagueEdition,type PhaseAudit} from './europeLeaguePolicy';
import {assertRegularLock,regularKey,regularStageComplete,validRegularScore,type ManagedResult} from './canonicalLeagueIntegrity';
import {seasonCalendarHorizon} from './seasonDates';
import { leagueFixturesForLegs, standings, Result } from './competitionEngine';
import { seasonPromotion, completedRanking } from './promotionEngine';
import { CUP_NAMES } from './domesticCupEngine';
import { worldDomesticCalendar } from './worldDomesticCalendar';
const divisions= WORLD_LEAGUES.filter(d=>Object.prototype.hasOwnProperty.call(CUP_NAMES,d.countryId));
const base= WORLD_CLUBS.filter(c=>divisions.some(d=>d.id===c.leagueId));
export const UEFA_MEMBERSHIP_SOURCE='UEFA_2026_REFERENCE' as const;
export type WorldCareer={version:1;season:number;membershipSource?:typeof UEFA_MEMBERSHIP_SOURCE;membership:Record<string,string>;qualificationRuntime?:QualificationRuntime;competitionBudgets?:Record<string,number>;simulationDates?:Record<string,string>; leagueScoreOverrides?:Record<string,[number,number]>; worldPromotionScores?:import("./promotionEngine").PromotionScores; domesticCupOverrides?:Record<string,import("../types/career").DomesticCupState[]>; superCupOverrides?:Record<string,import("./superCupEngine").SuperCup>;lastSeason?:{champions:Record<string,string>;cups:Record<string,string>;moves:number; promotionPlayoffs?:ReturnType<typeof seasonPromotion>["playoffs"]; rankings?:Record<string,string[]>; cupFinalists?:Record<string,string[]>; europeanQualified?:Qualified[]; europeanChampions?:QualificationOptions["titleHolders"]}};
// Canonical membership is the actual world membership of new 2026 careers.
// Reference rows retain their own season, evidence and group identity. A group
// is playable only when the old match engine already has EVERY club profile
// and a compatible league definition. No replacement clubs or new players.
type ReferenceGroup = {competitionId:string;edition:LeagueEdition;tier:number;associationId:string;clubIds:string[];historicalClubIds:string[];missingProfileIds:string[];playable:boolean};
let referenceGroupsCache:ReferenceGroup[]|undefined;
export function europeCareerGroups():ReferenceGroup[]{
 if(!referenceGroupsCache){
  const groups=new Map<string,ReferenceGroup>();
  const profiles=new Map(base.map(c=>[c.id,c]));
  for(const row of REFERENCE_MEMBERSHIPS){
   if(row.edition!=='2026'&&row.edition!=='2026/27'||row.evidence!=='VERIFIED'&&row.evidence!=='HISTORICAL')continue;
   const comp=getCompetition(row.competitionId),club=getClubReference(row.clubId);
   if(!comp||comp.kind!=='league'||!comp.governingId||getAssociation(comp.governingId)?.confederationId!=='UEFA')continue;
   if(!club||club.associationId!==comp.governingId&&!(row.clubId==='li-vaduz'&&club.associationId==='fa-lie'&&comp.governingId==='fa-sui'&&row.crossAssociationSourceUrl))throw Error('Invalid UEFA membership '+row.clubId);
   if(row.parentClubId){const parent=getClubReference(row.parentClubId);if(club.teamKind!=='RESERVE'||club.parentClubId!==row.parentClubId||!parent||parent.parentClubId||parent.associationId!==club.associationId)throw Error('Invalid UEFA reserve identity '+row.clubId);}
   const key=JSON.stringify([row.competitionId,row.edition]);
   let g=groups.get(key);
   if(!g){g={competitionId:row.competitionId,edition:row.edition,tier:row.tier,associationId:comp.governingId,clubIds:[],historicalClubIds:[],missingProfileIds:[],playable:false};groups.set(key,g);}
   if(g.tier!==row.tier||g.clubIds.includes(row.clubId)||g.historicalClubIds.includes(row.clubId))throw Error('Duplicate/conflicting UEFA membership '+row.clubId);
   (row.evidence==='VERIFIED'?g.clubIds:g.historicalClubIds).push(row.clubId);
  }
  for(const g of groups.values()){
   const d=divisions.find(d=>d.id===g.competitionId);
   g.missingProfileIds=g.clubIds.filter(id=>!profiles.has(id));
   // Calendar-year leagues need a separate scheduling policy in UEFA-03.
   g.playable=g.edition==='2026/27'&&!!d&&d.tier===g.tier&&g.clubIds.length>=2&&
    g.missingProfileIds.length===0&&g.clubIds.every(id=>profiles.get(id)?.countryId===d.countryId);
  }
  referenceGroupsCache=[...groups.values()].sort((a,b)=>a.competitionId.localeCompare(b.competitionId)||a.edition.localeCompare(b.edition));
 }
 return referenceGroupsCache.map(g=>({...g,clubIds:[...g.clubIds],historicalClubIds:[...g.historicalClubIds],missingProfileIds:[...g.missingProfileIds]}));
}
export function hasCanonicalEuropeMembership(world:WorldCareer|undefined){return world?.membershipSource===UEFA_MEMBERSHIP_SOURCE;}
export function initialEuropeWorldCareer():WorldCareer{
 const rows=europeCareerGroups().flatMap(g=>g.clubIds.map(id=>[id,g.competitionId] as const));
 const membership=Object.fromEntries(rows);
 if(rows.length!==1990||Object.keys(membership).length!==1990)throw Error('Unexpected UEFA active membership baseline');
 return {version:1,season:1,membershipSource:UEFA_MEMBERSHIP_SOURCE,membership};
}
export function isEuropeCareerLeaguePlayable(id:string){return europeCareerGroups().some(g=>g.competitionId===id&&g.playable);}
export function canManageEuropeClub(world:WorldCareer,id:string){
 const league=world.membership[id],club=getClubReference(id);
 return !!league&&isEuropeCareerLeaguePlayable(league)&&base.some(c=>c.id===id)&&!!club&&!club.parentClubId&&club.teamKind!=='RESERVE'&&club.teamKind!=='FEDERATION_DEVELOPMENT';
}
function activeDivisions(world:WorldCareer){return hasCanonicalEuropeMembership(world)?europeCareerGroups().map(g=>({id:g.competitionId})):divisions;}
export function worldLeaguePolicy(world:WorldCareer|undefined,id:string){
 if(!hasCanonicalEuropeMembership(world))return undefined;
 const group=europeCareerGroups().find(g=>g.competitionId===id);
 if(!group)return undefined;
 return europeLeaguePolicy(id,group.edition,group.associationId,divisions.find(d=>d.id===id)?.countryId);
}
// The canonical membership is immutable in season one; cache only its generated regular schedule.
const canonicalRegularIndex=new Map<string,Map<string,WorldCalendarFixture>>();
function canonicalRegularFixtures(world:WorldCareer,id:string){
 const key=JSON.stringify([world.season,id]);let index=canonicalRegularIndex.get(key);
 if(!index){index=new Map(worldDivisionCalendar(world.season,id,clubsInWorldLeague(world,id),worldLeaguePolicy(world,id)).map(f=>[f.id,f]));canonicalRegularIndex.set(key,index);}
 return index;
}
export function worldLeagueStageStatus(world:WorldCareer,id:string,date:string,hour=17,calendar?:readonly WorldCalendarFixture[],managed?:readonly ManagedResult[]){
 const policy=worldLeaguePolicy(world,id);
 if(!policy)return null;
 const phase:PhaseAudit=policy.phase??{phase:'UNVERIFIED_FINAL',formatSource:''};
 const ids=clubsInWorldLeague(world,id),events=(calendar??worldCalendar(world)).filter(f=>f.competitionId===id);
 const complete=regularStageComplete(world.season,id,[...canonicalRegularFixtures(world,id).values()],events,date,hour,world.simulationDates,managed);
 const status=phase.phase==='MEMBERSHIP_CONFLICT'?'MEMBERSHIP_CONFLICT':complete?'AWAITING_FINAL_ADJUDICATION':'REGULAR_STAGE';
 return {status,phase,scheduled:events.length,complete,finalAdjudicationAllowed:false as const,
  finalStagePlan:complete&&id==='at-bundesliga'?previewCanonicalFinalStage(world,id,date,hour,calendar,managed):null,
  englandPlayoffPlan:complete&&(id==='en-championship'||id==='en-league1'||id==='en-league2')?previewCanonicalEnglandPlayoffs(world,id,date,hour,calendar,managed):null,
  nationalGovernance:worldNationalRuleProfile(world,getCompetition(id)?.governingId??''),
  reserveRelegation:(clubId:string)=>{
   if(!ids.includes(clubId))throw Error('Not a member of this group');
   const club=getClubReference(clubId);if(!club)throw Error('Unknown reference identity');
   return phase.reserveRelegation==='PROHIBITED'&&(!!club.parentClubId||club.teamKind==='RESERVE')?'BLOCKED_RELEGATION':'REVIEW_REQUIRED';
  },
  reservePromotion:(clubId:string)=>{
   if(!ids.includes(clubId))throw Error('Not a member of this group');
   const club=getClubReference(clubId);
   if(!club)throw Error('Unknown reference identity');
   const reserve=!!club.parentClubId||club.teamKind==='RESERVE'||club.teamKind==='FEDERATION_DEVELOPMENT';
   if(reserve&&phase.reserveTopTier==='PROHIBITED')return 'BLOCKED_TOP_TIER';
   if(reserve&&phase.reserveTopTier==='PARENT_IN_TARGET'&&club.parentClubId&&phase.destinationLeague&&world.membership[club.parentClubId]===phase.destinationLeague)return 'BLOCKED_TOP_TIER';
   return 'REVIEW_REQUIRED';
  }};
}
/** England 2026/27 projection only: no clock, fixture, save or rollover mutation. */
export function previewCanonicalEnglandPlayoffs(world:WorldCareer,id:EnglandPlayoffDivision,date:string,hour=17,calendar?:readonly WorldCalendarFixture[],managed?:readonly ManagedResult[],scores:readonly EnglandPlayoffScore[]=[]){
 if(!hasCanonicalEuropeMembership(world)||world.season!==1||!['en-championship','en-league1','en-league2'].includes(id))return null;
 validateWorldCareer(world);
 const events=(calendar??worldCalendar(world)).filter(f=>f.competitionId===id);
 if(!regularStageComplete(world.season,id,[...canonicalRegularFixtures(world,id).values()],events,date,hour,world.simulationDates,managed))return null;
 if(managed&&managed.some(f=>{const k=regularKey(world.season,id,f.round,f.homeClubId,f.awayClubId),s=world.leagueScoreOverrides?.[k];return !s||s[0]!==f.homeGoals||s[1]!==f.awayGoals;}))return null;
 const table=worldLeagueTable(world,id,date,hour,events);
 // Aggregate ties involving a playoff or automatic promotion position need
 // separately verified EFL tie-break evidence; never promote on alphabetical order.
 const limit=id==='en-championship'?8:id==='en-league2'?7:6;
 for(let i=0;i<limit&&i+1<table.length;i++){const a=table[i],b=table[i+1];if(a.points===b.points&&a.gf-a.ga===b.gf-b.ga&&a.gf===b.gf)return null;}
 return replayEnglandPlayoffs(2026,id,table.map(r=>r.id),scores);
}
/** England season movement projection. No world rollover or live membership mutation. */
export function previewCanonicalEnglandMovement(world:WorldCareer,date:string,ledgers:EnglandPlayoffLedgers,boundary:readonly EnglandBoundaryAdmission[]=[],hour=17,calendar?:readonly WorldCalendarFixture[],managedByLeague:Partial<Record<EnglandDivision,readonly ManagedResult[]>>={}){
 if(!hasCanonicalEuropeMembership(world)||world.season!==1)return null;
 validateWorldCareer(world);
 const schedule=calendar??worldCalendar(world),rankings={} as Record<EnglandDivision,string[]>;
 for(const [i,id] of ENGLAND_DIVISIONS.entries()){
  const events=schedule.filter(f=>f.competitionId===id),managed=managedByLeague[id];
  if(!regularStageComplete(world.season,id,[...canonicalRegularFixtures(world,id).values()],events,date,hour,world.simulationDates,managed))return null;
  if(managed&&managed.some(f=>{const k=regularKey(world.season,id,f.round,f.homeClubId,f.awayClubId),s=world.leagueScoreOverrides?.[k];return !s||s[0]!==f.homeGoals||s[1]!==f.awayGoals;}))return null;
  const table=worldLeagueTable(world,id,date,hour,events),drops=[3,3,4,2][i],cut=table.length-drops;
  if(table.length!==(i===0?20:24))return null;
  const tied=(a:typeof table[number],b:typeof table[number])=>a.points===b.points&&a.gf-a.ga===b.gf-b.ga&&a.gf===b.gf;
  if(tied(table[cut-1],table[cut]))return null;
  if(id!=='en-premier'&&!previewCanonicalEnglandPlayoffs(world,id,date,hour,events,managed,ledgers[id]??[]))return null;
  rankings[id]=table.map(r=>r.id);
 }
 for(const row of boundary){
  const c=getClubReference(row.clubId);
  if(!c||c.teamKind!=='FIRST_TEAM'||c.parentClubId||!REFERENCE_MEMBERSHIPS.some(m=>m.clubId===row.clubId&&m.tier===5&&m.edition==='2026/27'&&m.evidence==='VERIFIED'&&(m.organizerAssociationId==='fa-eng'||getCompetition(m.competitionId)?.governingId==='fa-eng')))throw Error('External boundary club identity or membership unverified');
 }
 return planEnglandMovement(2026,world.membership,rankings as EnglandRankings,ledgers,boundary);
}
/** Canonical read-only phase projection. No fixture or save mutations. */
export function previewCanonicalFinalStage(world:WorldCareer,id:string,date:string,hour=17,calendar?:readonly WorldCalendarFixture[],managed?:readonly ManagedResult[]){
 if(!hasCanonicalEuropeMembership(world)||id!=='at-bundesliga')return null;
 validateWorldCareer(world);
 const events=(calendar??worldCalendar(world)).filter(f=>f.competitionId===id),expected=[...canonicalRegularFixtures(world,id).values()];
 if(!regularStageComplete(world.season,id,expected,events,date,hour,world.simulationDates,managed))return null;
 if(managed&&managed.some(f=>{const k=regularKey(world.season,id,f.round,f.homeClubId,f.awayClubId),s=world.leagueScoreOverrides?.[k];return !s||s[0]!==f.homeGoals||s[1]!==f.awayGoals;}))return null;
 const last=events.map(f=>world.simulationDates?.[f.id]??f.date).sort().pop();
 return planAustriaFinalStage(world.season,clubsInWorldLeague(world,id),worldLeagueResults(world,id,date,hour,events),last);
}
export function previewCanonicalFinalResults(world:WorldCareer,id:string,date:string,scores:readonly SplitScore[],hour=17,calendar?:readonly WorldCalendarFixture[],managed?:readonly ManagedResult[]){
 const plan=previewCanonicalFinalStage(world,id,date,hour,calendar,managed);
 if(!plan||plan.status!=='SPLIT_PLAN_READY')throw Error('Canonical final stage unavailable');
 const byId=new Map(plan.fixtures.map(f=>[f.id,f]));
 if(scores.some(s=>{const f=byId.get(s.id);return !f||f.date>date||f.date===date&&hour<17;}))throw Error('Future or invalid final fixture');
 const events=(calendar??worldCalendar(world)).filter(f=>f.competitionId===id);
 const last=events.map(f=>world.simulationDates?.[f.id]??f.date).sort().pop();
 return resolveAustriaFinalStage(world.season,clubsInWorldLeague(world,id),worldLeagueResults(world,id,date,hour,events),scores,last);
}
/** Game-only starting access entitlements, never an actual admission. */
/** Game-only qualifying routing, independent of historical UEFA field. */
export function worldEuropeanQualificationPlan(world:WorldCareer){
 if(!hasCanonicalEuropeMembership(world))return null;
 validateWorldCareer(world);
 return simulationQualificationPlan(2025+world.season);
}
/** Replay supplied slot assignments only after identity and admission evidence checks.
 * No official assignment, calendar insertion, managed matches or save mutation. */
export function previewCanonicalQualification(world:WorldCareer,assignments:readonly (QualificationAssignment&{entry:EntryEvidence})[],ledger:readonly QualificationWave[]){
 if(!hasCanonicalEuropeMembership(world))return null;
 validateWorldCareer(world);
 const edition=2025+world.season;
 const slots=new Map(potentialSimulationAccessSlots().map(s=>[s.id,s]));
 for(const a of assignments){
  const slot=slots.get(a.slotId);
  if(!slot||slot.association!==a.association||!Object.prototype.hasOwnProperty.call(world.membership,a.clubId))throw Error('Invalid career qualification assignment');
  const identity=getClubReference(a.clubId);
  if(!identity||identity.associationId!==a.association||assessCareerClubEntry(identity,edition,slot.competition as EntryCompetition,a.entry).status!=='EVIDENCE_COMPLETE')throw Error('Career qualification admission evidence incomplete');
 }
 return replaySimulationQualification(edition,assignments,ledger);
}
/** Calendar projection for the explicit, user-defined access simulation.
 * This API neither persists qualifying records nor changes the manager clock. */
export function worldEuropeanQualificationWindows(world:WorldCareer){
 if(!hasCanonicalEuropeMembership(world))return null;
 validateWorldCareer(world);
 return simulationQualificationWindows(2025+world.season);
}
export function previewCanonicalQualificationCalendar(world:WorldCareer,assignments:readonly (QualificationAssignment&{entry:EntryEvidence})[],records:readonly DatedQualificationWave[],seed:string,asOf:string,hour=23){
 if(!hasCanonicalEuropeMembership(world))return null;
 // Reuse the canonical membership/admission check before scheduling.
 previewCanonicalQualification(world,assignments,[]);
 const domestic=worldCalendar(world).map(f=>{
  const lockedDate=world.simulationDates?.[f.id];
  // Previously due regular fixtures are immutable in this read-only projection.
  const due=(lockedDate??f.date)<asOf||(lockedDate??f.date)===asOf&&f.kickoffHour<=hour;
  return {...f,date:lockedDate??f.date,locked:!!lockedDate||due,played:!!lockedDate};
 });
 return simulationQualificationCalendar(2025+world.season,assignments,records,seed,domestic,asOf,hour);
}
/** Attach only a fully sourced 242-slot field, before any regular match has been recorded. */
export function activateCanonicalQualification(world:WorldCareer,assignments:readonly (CareerQualificationAssignment&{entry:EntryEvidence})[],seed:string):WorldCareer{
 if(!hasCanonicalEuropeMembership(world)||world.qualificationRuntime||Object.keys(world.simulationDates??{}).length||Object.keys(world.leagueScoreOverrides??{}).length)throw Error('Qualification must start in a pristine canonical career');
 previewCanonicalQualification(world,assignments,[]);
 return {...world,qualificationRuntime:createQualificationRuntime(assignments,seed)};
}
export function validateCanonicalQualificationRuntime(world:WorldCareer,date:string,hour:number){
 const runtime=world.qualificationRuntime;if(!runtime)return;
 if(!hasCanonicalEuropeMembership(world)||runtime.edition!==2025+world.season)throw Error('Invalid career qualification edition');
 const assignments=runtime.assignments.map(a=>{if(!a.entry)throw Error('Missing admission evidence');return {...a,entry:a.entry};});
 previewCanonicalQualification(world,assignments,[]);
 qualificationRuntimeView(runtime,date,hour);
}
export function worldEuropeanAccessProfile(world:WorldCareer,association:string){
 if(!hasCanonicalEuropeMembership(world))return null;
 validateWorldCareer(world);
 return associationAccessSimulation(association,2025+world.season);
}
export function previewCanonicalEuropeanAdmission(world:WorldCareer,clubId:string,competition:EntryCompetition,entry?:EntryEvidence){
 if(!hasCanonicalEuropeMembership(world))return null;
 validateWorldCareer(world);
 if(!Object.prototype.hasOwnProperty.call(world.membership,clubId))throw Error('Club not in canonical career membership');
 const identity=getClubReference(clubId);if(!identity)throw Error('Unknown club identity');
 return assessCareerClubEntry(identity,2025+world.season,competition,entry);
}

/** National administrative rule profile only; league formats and UEFA eligibility remain separate. */
export function worldNationalRuleProfile(world:WorldCareer,associationId:string){
 if(!hasCanonicalEuropeMembership(world))return null;
 if(!Number.isSafeInteger(world.season)||world.season<1||getAssociation(associationId)?.confederationId!=='UEFA')throw Error('Invalid career national governance query');
 return nationalSimulationProfile(associationId,2025+world.season);
}
export function worldLeagueRoundDate(world:WorldCareer|undefined,id:string,round:number,totalRounds:number){
 const policy=worldLeaguePolicy(world,id);
 return policy?europeLeagueRoundDate(policy,round,totalRounds):undefined;
}
// Competition-adjusted transfer funds. Old saves fall back to catalogue budgets.
export function worldClubBudget(world:WorldCareer|undefined,clubId:string):number {
 const value=world?.competitionBudgets?.[clubId];
 return Number.isSafeInteger(value)?value!:WORLD_CLUBS.find(c=>c.id===clubId)?.transferBudget??0;
}
export function initialWorldCareer(season=1):WorldCareer{return {version:1,season,membership:Object.fromEntries(base.map(c=>[c.id,c.leagueId]))};}
// Stateless deterministic results: the date is the simulation cursor, not a second save clock.
export function worldLeagueResults(world:WorldCareer, leagueId:string, throughDate:string,hour=17,calendar?:readonly WorldCalendarFixture[]):Result[]{
 const ids=clubsInWorldLeague(world,leagueId); if(ids.length<2)return [];
 const strength=new Map(base.map(c=>[c.id,c.strength]));
 return worldCalendarThrough((calendar??worldCalendar(world)).filter(f=>f.competitionId===leagueId).map(f=>world.simulationDates?.[f.id]?{...f,date:world.simulationDates[f.id]}:f),throughDate,hour).map(({round,home,away})=>{
 const f={round,home,away};
 const override=world.leagueScoreOverrides?.[JSON.stringify([world.season,leagueId,round,home,away])];
 if(override)return {...f,homeGoals:override[0],awayGoals:override[1]};
 let seed=2166136261; for(const ch of `${world.season}:${leagueId}:${f.round}:${f.home}:${f.away}`)seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0;
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 // Unknown operational ratings use a symmetric match model, not an invented club rating.
 const h=strength.get(f.home),a=strength.get(f.away);
 const delta=hasCanonicalEuropeMembership(world)&&(h===undefined||a===undefined)?0:((h??65)-(a??65))/22;
 const goals=(adv:number)=>Math.max(0,Math.min(7,Math.floor(random()*4+adv)));
 return {...f,homeGoals:goals(delta+0.35),awayGoals:goals(-delta)};
 });
}
export function worldLeagueTable(world:WorldCareer,leagueId:string,date:string,hour=17,calendar?:readonly WorldCalendarFixture[]){const ids=clubsInWorldLeague(world,leagueId);if(ids.length<2)return [];const results=worldLeagueResults(world,leagueId,date,hour,calendar);return rankLeague(standings(ids,results),results,worldLeaguePolicy(world,leagueId)?.rules??leagueRules(divisions.find(d=>d.id===leagueId)?.countryId??""));}
export function finishWorldSeason(world:WorldCareer, actual?:{leagueId:string;results:Result[];cupWinners?:Record<string,string>;cupFinalists?:Record<string,string[]>; europeanAccess?:QualificationOptions; promotionScores?:import("./promotionEngine").PromotionScores; calendar?:readonly WorldCalendarFixture[]}):WorldCareer{
 assertCareerGovernanceRollover(world);
 const clubs=validateWorldCareer(world);
 const rankings:Record<string,string[]>={},champions:Record<string,string>={},cups:Record<string,string>={},cupFinalists:Record<string,string[]>={};
 for(const d of divisions){const ids=clubs.filter(c=>c.leagueId===d.id).map(c=>c.id);const results=actual?.leagueId===d.id?actual.results:worldLeagueResults(world,d.id,"9999-12-31",17,actual?.calendar);completedRanking(ids,results);rankings[d.id]=rankLeague(standings(ids,results),results,leagueRules(d.countryId)).map(r=>r.id);champions[d.id]=rankings[d.id][0];}
 for(const cup of worldDomesticCalendar(world.season,"9999-12-31",17,actual?.calendar,world)){if(!cup.champion)throw Error('Incomplete world cup');cups[cup.country]=cup.champion;cupFinalists[cup.country]=cup.finalists;}
 const associations=['england','spain','germany','italy','france','portugal','netherlands','belgium','turkey','greece'];
 for(const [country,id] of Object.entries(actual?.cupWinners??{})) if(clubs.some(c=>c.id===id&&c.countryId===country)) cups[country]=id;
 const europeanQualified=qualifyAdvanced(associations.map((association,i)=>{
 const top=divisions.find(d=>d.countryId===association&&d.tier===1)!;
 const ranking=[...rankings[top.id]];
 const cupWinner=cups[association];
 if(!ranking.includes(cupWinner)) ranking.push(cupWinner);
 for(const d of divisions.filter(d=>d.countryId===association&&d.tier>1).sort((a,b)=>a.tier-b.tier)) for(const id of rankings[d.id]) if(!ranking.includes(id)) ranking.push(id);
 const slots=i<6?4:3;
 return {association,ranking,cupWinner,access:{ucl:slots,uel:slots,uecl:slots}};
 }),actual?.europeanAccess);
 const next=seasonPromotion(clubs,divisions,rankings,world.season,id=>base.find(c=>c.id===id)?.strength??65,{...world.worldPromotionScores,...actual?.promotionScores});return {version:1,season:world.season+1,membership:Object.fromEntries(next.clubs.map(c=>[c.id,c.leagueId])),...(world.competitionBudgets?{competitionBudgets:{...world.competitionBudgets}}:{}),lastSeason:{champions,cups,rankings,cupFinalists:{...cupFinalists,...actual?.cupFinalists},moves:next.moves.length,promotionPlayoffs:next.playoffs,europeanQualified,...(actual?.europeanAccess?.titleHolders?{europeanChampions:actual.europeanAccess.titleHolders}:{})}};
}
export function normalizeCareerResults(ids:string[],fixtures:readonly {round?:number;homeClubId:string;awayClubId:string;played:boolean;homeGoals:number|null;awayGoals:number|null}[],legs:1|2|3|4=2):Result[]{
 const expected=leagueFixturesForLegs(ids,legs);
 const keyed=(round:number|undefined,home:string,away:string)=>JSON.stringify(legs>2?[round,home,away]:[home,away]);
 const byPair=new Map(fixtures.map(f=>[keyed(f.round,f.homeClubId,f.awayClubId),f]));
 if(fixtures.length!==expected.length||byPair.size!==expected.length)throw Error("Invalid career fixtures");
 return expected.map(f=>{const r=byPair.get(keyed(f.round,f.home,f.away));if(!r||!r.played||r.homeGoals===null||r.awayGoals===null||![r.homeGoals,r.awayGoals].every(n=>Number.isSafeInteger(n)&&n>=0))throw Error("Incomplete career season");return {...f,homeGoals:r.homeGoals,awayGoals:r.awayGoals};});
}
// Synchronize only completed managed fixtures using the existing override fields.
export function syncCanonicalLeagueResults(world:WorldCareer|undefined,id:string,fixtures:readonly {round:number;homeClubId:string;awayClubId:string;played:boolean;playedDate?:string;homeGoals:number|null;awayGoals:number|null}[]){
 if(!world||!hasCanonicalEuropeMembership(world))return world;
 const locks={...world.simulationDates},scores={...world.leagueScoreOverrides};
 let changed=false;
 for(const f of fixtures){if(!f.played||!f.playedDate||f.homeGoals===null||f.awayGoals===null)continue;
  if(world.membership[f.homeClubId]!==id||world.membership[f.awayClubId]!==id)throw Error('Invalid canonical result membership');
  const key=regularKey(world.season,id,f.round,f.homeClubId,f.awayClubId),prior=scores[key];
  assertRegularLock(canonicalRegularFixtures(world,id).get(key),f.playedDate,[f.homeGoals,f.awayGoals],seasonCalendarHorizon(world.season));
  if(prior&&(prior[0]!==f.homeGoals||prior[1]!==f.awayGoals||locks[key]!==f.playedDate))throw Error('Completed canonical league result changed');
  if(!prior){locks[key]=f.playedDate;scores[key]=[f.homeGoals,f.awayGoals];changed=true;}
 }
 return changed?{...world,simulationDates:locks,leagueScoreOverrides:scores}:world;
}
export function clubsInWorldLeague(world:WorldCareer,id:string){
 if(hasCanonicalEuropeMembership(world)){
  const g=europeCareerGroups().find(g=>g.competitionId===id);if(!g)return [];
  // Preserve the managed fixture ordering for groups already supported by the match engine.
  const existing=base.filter(c=>world.membership[c.id]===id).map(c=>c.id),seen=new Set(existing);
  return [...existing,...g.clubIds.filter(id=>!seen.has(id)&&world.membership[id]===g.competitionId)];
 }
 return base.filter(c=>world.membership[c.id]===id).map(c=>c.id);
}

// Resolve live membership for covered divisions; retain catalogue for other countries.
export function careerLeagueClubs(world:WorldCareer|undefined,id:string){
 const division=divisions.find(d=>d.id===id);
 if(hasCanonicalEuropeMembership(world)&&(!division||!isEuropeCareerLeaguePlayable(id)))return [];
 if(!world||!division)return WORLD_CLUBS.filter(c=>c.leagueId===id);
 return base.filter(c=>world.membership[c.id]===id).map(c=>({...c,leagueId:id,tier:division.tier,transferBudget:worldClubBudget(world,c.id)}));
}

export function validateWorldCareer(world:WorldCareer){
 if(!world || !world.membership || typeof world.membership!=="object" || Array.isArray(world.membership)|| world.version!==1||!Number.isSafeInteger(world.season)||world.season<1)throw Error('Invalid world');
 const canonical=hasCanonicalEuropeMembership(world);
 if(world.membershipSource!==undefined&&!canonical)throw Error('Unknown world membership source');
 if(world.qualificationRuntime!==undefined&&(!canonical||world.qualificationRuntime.version!==1||world.qualificationRuntime.edition!==2026))throw Error('Invalid world qualification state');
 if(canonical){
  const expected=initialEuropeWorldCareer().membership;
  if(world.season!==1||Object.keys(world.membership).length!==Object.keys(expected).length||Object.entries(expected).some(([id,league])=>!Object.prototype.hasOwnProperty.call(world.membership,id)||world.membership[id]!==league))throw Error('Invalid UEFA reference membership');
 }else if(Object.keys(world.membership).length!==base.length)throw Error('Invalid legacy world membership count');
 if(world.competitionBudgets!==undefined&&(!world.competitionBudgets||typeof world.competitionBudgets!=="object"||Array.isArray(world.competitionBudgets)||Object.entries(world.competitionBudgets).some(([id,v])=>!Object.prototype.hasOwnProperty.call(world.membership,id)||!Number.isSafeInteger(v))))throw Error('Invalid world competition budgets');
 if(world.simulationDates!==undefined){if(!world.simulationDates||typeof world.simulationDates!=="object"||Array.isArray(world.simulationDates))throw Error("Invalid world simulation dates");for(const [id,date] of Object.entries(world.simulationDates)){let key:unknown;try{key=JSON.parse(id);}catch{throw Error("Invalid world simulation fixture");}if(!Array.isArray(key)||key[0]!==world.season||(key.length!==3&&key.length!==5)||typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date+"T00:00:00Z").toISOString().slice(0,10)!==date)throw Error("Invalid world simulation fixture");}}
 if(world.leagueScoreOverrides!==undefined){if(!world.leagueScoreOverrides||typeof world.leagueScoreOverrides!=="object"||Array.isArray(world.leagueScoreOverrides))throw Error("Invalid world league scores");for(const [id,score] of Object.entries(world.leagueScoreOverrides)){let k:unknown;try{k=JSON.parse(id);}catch{throw Error("Invalid world league score key");}if(!Array.isArray(k)||k.length!==5||k[0]!==world.season||typeof k[1]!=="string"||!Number.isSafeInteger(k[2])||k[2]<1||typeof k[3]!=="string"||typeof k[4]!=="string"||k[3]===k[4]||world.membership[k[3]]!==k[1]||world.membership[k[4]]!==k[1]||!world.simulationDates?.[id]||!Array.isArray(score)||score.length!==2||!score.every(n=>Number.isSafeInteger(n)&&n>=0))throw Error("Invalid world league score");}}
 if(world.worldPromotionScores!==undefined){const scores=world.worldPromotionScores;if(!scores||typeof scores!=="object"||Array.isArray(scores))throw Error("Invalid world playoff scores");for(const [id,r] of Object.entries(scores)){if(!id.startsWith(`promotion:${world.season}:`)||!r||typeof r.home!=="string"||typeof r.away!=="string"||r.home===r.away||!world.membership[r.home]||world.membership[r.home]!==world.membership[r.away]||!id.startsWith(`promotion:${world.season}:${world.membership[r.home]}:`)||!['1','2','3'].includes(id.split(':').pop()!)||![r.homeGoals,r.awayGoals].every(n=>Number.isSafeInteger(n)&&n>=0)||!r.playedDate||!/^\d{4}-\d{2}-\d{2}$/.test(r.playedDate)||!Number.isFinite(Date.parse(r.playedDate))||new Date(r.playedDate+'T00:00:00Z').toISOString().slice(0,10)!==r.playedDate||(r.homeGoals===r.awayGoals?(!Array.isArray(r.penalties)||r.penalties.length!==2||!r.penalties.every(n=>Number.isSafeInteger(n)&&n>=0)||r.penalties[0]===r.penalties[1]):r.penalties!==undefined))throw Error("Invalid world playoff score");}}
 if(canonical){
  for(const [id,date] of Object.entries(world.simulationDates??{})){
   const key=JSON.parse(id),league=key[1];
   const expected=typeof league==='string'&&worldLeaguePolicy(world,league)?canonicalRegularFixtures(world,league).get(id):undefined;
   assertRegularLock(expected,date,world.leagueScoreOverrides?.[id],seasonCalendarHorizon(world.season));
  }
  if(world.lastSeason||Object.keys(world.worldPromotionScores??{}).length||Object.keys(world.domesticCupOverrides??{}).length||Object.keys(world.superCupOverrides??{}).length)throw Error('Unsupported final or cup state in canonical regular season');
 }
 if(world.domesticCupOverrides!==undefined)validateDomesticOverrides(world.season,world.domesticCupOverrides);
 if(world.superCupOverrides!==undefined){
  const cups=world.superCupOverrides;if(!cups||typeof cups!=="object"||Array.isArray(cups))throw Error('Invalid world Super Cups');
  for(const [country,cup] of Object.entries(cups)){
   if(!cup||cup.country!==country||cup.season!==world.season||![1,2].includes(cup.round)||!Array.isArray(cup.entrants)||cup.entrants.length<2||new Set(cup.entrants).size!==cup.entrants.length||!Array.isArray(cup.matches)||!cup.matches.length||cup.history!==undefined&&!Array.isArray(cup.history)||cup.champion!==undefined&&!cup.entrants.includes(cup.champion))throw Error('Invalid world Super Cup');
   const ids=new Set<string>();for(const m of [...(cup.history??[]),...cup.matches]){if(!m||typeof m.id!=="string"||ids.has(m.id)||m.home===m.away||!cup.entrants.includes(m.home)||!cup.entrants.includes(m.away)||m.winner!==undefined&&(m.winner!==m.home&&m.winner!==m.away||![m.homeGoals,m.awayGoals].every(n=>Number.isSafeInteger(n)&&n!>=0)||!m.playedDate||!/^\d{4}-\d{2}-\d{2}$/.test(m.playedDate)||!Number.isFinite(Date.parse(m.playedDate))))throw Error('Invalid world Super Cup result');ids.add(m.id);}
  }
 }
 if(canonical)return base.filter(c=>isEuropeCareerLeaguePlayable(world.membership[c.id])).map(c=>{const d=divisions.find(d=>d.id===world.membership[c.id])!;return {...c,leagueId:d.id,tier:d.tier};});
 const clubs=base.map(c=>{const d=divisions.find(d=>d.id===world.membership[c.id]);if(!d||d.countryId!==c.countryId)throw Error('Invalid membership');return {...c,leagueId:d.id,tier:d.tier};});
 for(const d of divisions)if(clubs.filter(c=>c.leagueId===d.id).length!==base.filter(c=>c.leagueId===d.id).length)throw Error('Invalid division size');
 return clubs;
}

/** Validate a canonical manager snapshot without rewriting any saved data.
 * Pre-sync snapshots may lack overrides; if present they must agree exactly. */
export function validateCanonicalCareerSnapshot(state:import('../types/career').ManagerCareerState):void {
 const world=state.worldCareer;if(!world||!hasCanonicalEuropeMembership(world))return;
 if(world.qualificationRuntime){if(!state.board.clock)throw Error('Qualification clock missing');validateCanonicalQualificationRuntime(world,state.board.clock.date,state.board.clock.hour);}
 if(state.season!==world.season||world.membership[state.clubId]!==state.leagueId||!canManageEuropeClub(world,state.clubId))throw Error('Invalid canonical managed club');
 const expected=canonicalRegularFixtures(world,state.leagueId),ids=clubsInWorldLeague(world,state.leagueId);
 if(!Array.isArray(state.fixtures)||state.fixtures.length!==expected.size||!Array.isArray(state.table)||state.table.length!==ids.length)throw Error('Invalid canonical managed schedule');
 const seen=new Set<string>(),localIds=new Set<string>(),results:Result[]=[];
 for(const f of state.fixtures){
  const key=regularKey(world.season,state.leagueId,f.round,f.homeClubId,f.awayClubId),event=expected.get(key),score=world.leagueScoreOverrides?.[key];
  if(!event||seen.has(key)||typeof f.id!=='string'||!f.id||localIds.has(f.id)||typeof f.played!=='boolean')throw Error('Invalid canonical managed fixture identity');
  seen.add(key);localIds.add(f.id);
  if(f.played){
   if(!validRegularScore([f.homeGoals,f.awayGoals]))throw Error('Invalid canonical managed score');
   if(f.playedDate!==undefined)assertRegularLock(event,f.playedDate,[f.homeGoals,f.awayGoals],seasonCalendarHorizon(world.season));
   if(score&&(score[0]!==f.homeGoals||score[1]!==f.awayGoals||world.simulationDates?.[key]!==f.playedDate))throw Error('Canonical managed score mismatch');
   results.push({round:f.round,home:f.homeClubId,away:f.awayClubId,homeGoals:f.homeGoals!,awayGoals:f.awayGoals!});
  }else if(f.homeGoals!==null||f.awayGoals!==null||score||f.playedDate!==undefined)throw Error('Pending canonical fixture contains a result');
 }
 const computed=new Map(standings(ids,results).map(r=>[r.id,r]));
 const tableIds=new Set<string>();
 for(const row of state.table){const r=computed.get(row.clubId);if(!r||tableIds.has(row.clubId)||row.played!==r.played||row.won!==r.wins||row.drawn!==r.draws||row.lost!==r.losses||row.goalsFor!==r.gf||row.goalsAgainst!==r.ga||row.points!==r.points)throw Error('Canonical standings mismatch');tableIds.add(row.clubId);}
 const rounds=Math.max(...[...expected.values()].map(f=>f.round));
 if(state.totalRounds!==rounds||!Number.isSafeInteger(state.currentRound)||state.currentRound<1||state.currentRound>rounds)throw Error('Invalid canonical round cursor');
}
export function previewCareerPromotion(world:WorldCareer,leagueId:string,results:Result[],scores:import("./promotionEngine").PromotionScores={},calendar?:readonly WorldCalendarFixture[]) {if(hasCanonicalEuropeMembership(world))return [];const clubs=validateWorldCareer(world);const rankings=Object.fromEntries(divisions.map(d=>{const ids=clubsInWorldLeague(world,d.id);const rs=d.id===leagueId?results:worldLeagueResults(world,d.id,"9999-12-31",17,calendar);completedRanking(ids,rs);return [d.id,rankLeague(standings(ids,rs),rs,leagueRules(d.countryId)).map(r=>r.id)];}));return seasonPromotion(clubs,divisions,rankings,world.season,id=>base.find(c=>c.id===id)?.strength??65,{...world.worldPromotionScores,...scores}).playoffs;}

let canonicalCalendarCache:{signature:string;events:ReturnType<typeof worldDivisionCalendar>}|undefined;
const calendarCache=new WeakMap<WorldCareer,{signature:string;events:ReturnType<typeof worldDivisionCalendar>}>();
export function worldCalendar(world:WorldCareer){const signature=JSON.stringify([world.season,world.membershipSource,world.membership]);const cached=hasCanonicalEuropeMembership(world)?canonicalCalendarCache:calendarCache.get(world);if(hasCanonicalEuropeMembership(world))validateWorldCareer(world);if(cached?.signature===signature)return cached.events.map(f=>({...f}));if(!hasCanonicalEuropeMembership(world))validateWorldCareer(world);const cups=worldDomesticCalendar(world.season,"9999-12-31",17,undefined,world).flatMap(c=>c.events);const events=resolveGlobalConflicts(activeDivisions(world).flatMap(d=>worldDivisionCalendar(world.season,d.id,clubsInWorldLeague(world,d.id),worldLeaguePolicy(world,d.id))),cups).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));if(hasCanonicalEuropeMembership(world))canonicalCalendarCache={signature,events};else calendarCache.set(world,{signature,events});return events.map(f=>({...f}));}

export function worldCompetitionCalendar(world:WorldCareer,date:string,hour=17,calendar?:readonly WorldCalendarFixture[]){const leagues=worldCalendar(world);const ids=new Set(leagues.map(f=>f.id));return [...(calendar?calendar.filter(f=>ids.has(f.id)):leagues),...worldDomesticCalendar(world.season,date,hour,calendar,world).flatMap(c=>c.events)].sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));}
