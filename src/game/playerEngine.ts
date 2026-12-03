import type { SquadPlayer } from '../types/career';
const clamp = (v:number, lo:number, hi:number) => Math.max(lo, Math.min(hi,v));
export function playerAgePhase(p: SquadPlayer): 'growth'|'prime'|'decline' {
  const peak = p.role === 'GK' ? 33 : 30;
  return p.age <= 24 ? 'growth' : p.age < peak ? 'prime' : 'decline';
}
export function applyAbilityChange(p: SquadPlayer, delta:number): number {
  return clamp(p.ca + Math.round(delta), 45, Math.min(99, Math.max(p.ca,p.pa)));
}
export function trainingAbility(p: SquadPlayer, recovery:boolean, round:number, facility:number): number {
  if (recovery || p.injuredRounds > 0 || p.stamina < 45 || p.age > 24 || p.ca >= p.pa) return p.ca;
  const professionalism = playerPersonality(p).professionalism;
  const interval = Math.max(4, (facility >= 4 ? 5 : 7) + (professionalism >= 80 ? -1 : professionalism < 45 ? 1 : 0));
  return applyAbilityChange(p, (p.shirtNumber + round) % interval === 0 ? 1 : 0);
}
export function seasonAbility(p: SquadPlayer, scheduledMatches:number): number {
  const participation = clamp(p.seasonApps / Math.max(1,scheduledMatches),0,1);
  const phase = playerAgePhase(p);
  if (phase === 'growth') return applyAbilityChange(p, participation >= .65 ? 2 : participation >= .25 ? 1 : 0);
  if (phase === 'decline') return applyAbilityChange(p, -(p.age >= (p.role === 'GK' ? 38 : 35) ? 2 : 1));
  return p.ca;
}
export function playerDevelopmentOutlook(p: SquadPlayer, scheduledMatches:number) {
  return {phase:playerAgePhase(p), participation:clamp(p.seasonApps/Math.max(1,scheduledMatches),0,1), projectedCA:progressPlayer(p,p.attributeProgress?.season ?? 1,seasonAbility(p,scheduledMatches)-p.ca,"season").ca, headroom:Math.max(0,p.pa-p.ca)};
}

// Stable simulated personality; independent of render order and random state.
export function playerPersonality(p: SquadPlayer) {
  let seed = 2166136261;
  for (const c of String(p.id ?? p.name ?? p.shirtNumber)) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
  const trait = (shift:number) => 35 + ((seed >>> shift) % 61);
  return { professionalism:trait(0), ambition:trait(7), resilience:trait(14), adaptability:trait(21) };
}
export function nextMarketValue(p: SquadPlayer, nextCA:number, scheduledMatches:number): number {
  const participation = clamp(p.seasonApps / Math.max(1, scheduledMatches),0,1);
  const ageFactor = p.age <= 23 ? 1.06 : p.age >= (p.role === 'GK' ? 34 : 30) ? .88 : 1;
  const abilityFactor = Math.pow(1.08, nextCA-p.ca);
  const contractFactor = p.contractYears <= 1 ? .90 : 1;
  const performanceFactor = .96 + participation*.10;
  return Math.max(10000, Math.round(Math.max(10000,p.marketValue)*ageFactor*abilityFactor*contractFactor*performanceFactor/10000)*10000);
}
export function advancePlayerSeason(p: SquadPlayer, season:number, scheduledMatches:number): SquadPlayer {
  const developed = progressPlayer(p, season, seasonAbility(p, scheduledMatches)-p.ca, "season");
  const ca = developed.ca;
  const marketValue = nextMarketValue(p,ca,scheduledMatches);
  const record = {season,age:p.age,ca:p.ca,marketValue:p.marketValue,apps:p.seasonApps,goals:p.seasonGoals,assists:p.seasonAssists};
  return {...developed, age:p.age+1, ca, marketValue, developmentHistory:[...(p.developmentHistory ?? []).filter(r=>r.season!==season),record].slice(-30), stamina:p.injuredRounds>0?Math.min(p.stamina,65):95,chronicFatigue:Math.round(Math.max(0,Math.min(100,p.chronicFatigue??0))*.25),morale:80,form:75,seasonGoals:0,seasonAssists:0,seasonApps:0};
}

// Shared intrinsic attributes: deterministic player-specific variation, independent of fatigue.
function baseAttributes(p: SquadPlayer) {
  let seed = 2166136261;
  for (const c of String(p.id ?? p.name ?? p.shirtNumber ?? "unknown")) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
  const rating = (key:number, offset=0) => {
    let h = Math.imul(seed ^ key, 2246822519); h ^= h >>> 13;
    return clamp(Math.round(p.ca + offset + ((h >>> 0) % 15) - 7), 20, 99);
  };
  const f=p.role==='FWD', m=p.role==='MID', d=p.role==='DEF', g=p.role==='GK';
  const speed=p.age<=24?4:p.age>=32?-6:0, experience=p.age>=28?5:p.age<=20?-3:0;
  return {
    finishing:rating(1,f?7:m?0:g?-28:-14), passing:rating(2,m?6:g?-6:0),
    dribbling:rating(3,f||m?5:g?-24:-8), firstTouch:rating(4,m||f?4:-4),
    tackling:rating(5,d?7:m?0:g?-18:-16), crossing:rating(6,m?3:g?-15:0),
    pace:rating(7,speed+(g?-16:f?4:0)), endurance:rating(8,g?-8:0),
    strength:rating(9,d?5:g?3:0), agility:rating(10,f||m?3:0), recovery:rating(11,p.age<=26?4:-4),
    decisions:rating(12,experience), vision:rating(13,m?6:-2), composure:rating(14,experience),
    discipline:rating(15,2), leadership:rating(16,experience),
    reflexes:rating(17,g?8:-30), handling:rating(18,g?6:-35), positioning:rating(19,g||d?5:0),
  };
}

export function individualAttributes(p: SquadPlayer): ReturnType<typeof baseAttributes> {
  const base = baseAttributes(p);
  for (const key of Object.keys(base) as (keyof typeof base)[]) {
    const v = p.attributeProgress?.values?.[key];
    if (typeof v === 'number' && Number.isFinite(v)) base[key] = clamp(v,20,99);
  }
  return base;
}
const focuses: Record<string, (keyof ReturnType<typeof baseAttributes>)[]> = {
  finishing:['finishing','composure','positioning'], possession:['passing','firstTouch','vision'], defense:['tackling','positioning','strength'], gegenpress:['endurance','tackling','decisions'],
  poacher_finisher:['finishing','positioning','composure'], speed_winger:['pace','dribbling','crossing'], modern_playmaker:['vision','passing','firstTouch'], defensive_anchor:['tackling','positioning','discipline'], box_to_box_engine:['endurance','positioning','finishing'], modern_ball_cb:['passing','tackling','strength'], attacking_fullback:['pace','crossing','endurance'], sweeper_goalkeeper:['reflexes','handling','passing'], team_leader:['leadership','composure','decisions'], weak_foot_mastery:['firstTouch','finishing','passing'], physical_athleticism:['endurance','strength','pace'], tactical_iq:['decisions','vision','positioning'], spatial_positioning:['positioning','decisions','agility'], set_piece_specialist:['crossing','finishing','composure'], utility_versatility:['passing','positioning','decisions'], position_conversion:['positioning','decisions','firstTouch'], form_recovery:['composure','decisions','discipline']
};
export function progressPlayer(p: SquadPlayer, season:number, delta:number, focus:string): SquadPlayer {
  const old = p.attributeProgress;
  const budget = old?.season === season ? old : {season,abilityGain:0,skillGain:0,values:{}};
  const values = individualAttributes(p);
  const limit = p.age <= 21 ? 5 : p.age <= 24 ? 4 : p.age <= 29 ? 2 : 1;
  const blocked = p.injuredRounds > 0 || p.stamina < 45 || ['recovery','injury_rehab'].includes(focus);
  const requested = delta > 0 ? (blocked ? 0 : Math.min(delta,Math.max(0,limit-budget.abilityGain))) : delta;
  const ca = applyAbilityChange(p,requested);
  const change = ca-p.ca;
  let skillGain = budget.skillGain;
  const defaults: (keyof typeof values)[] = p.role==='GK'?['reflexes','handling','positioning']:p.role==='DEF'?['tackling','positioning','strength']:p.role==='MID'?['passing','vision','decisions']:['finishing','pace','composure'];
  if (change > 0) {
    for (const key of focuses[focus] ?? defaults) {
      if (skillGain >= limit*3) break;
      const gain = Math.min(change,99-values[key],limit*3-skillGain);
      values[key] += gain; skillGain += gain;
    }
  } else if (change < 0) {
    for (const key of (['pace','endurance','agility','recovery'] as const)) values[key]=clamp(values[key]+change,20,99);
  }
  return {...p,ca,attributeProgress:{season,abilityGain:budget.abilityGain+Math.max(0,change),skillGain,values}};
}

// Deterministic simulated retirement, evaluated once at season rollover.
export function shouldRetire(p: SquadPlayer, season: number): boolean {
  const age = p.age + 1;
  const minimum = p.role === 'GK' ? 37 : 34;
  const maximum = p.role === 'GK' ? 43 : 40;
  if (age >= maximum) return true;
  if (age < minimum) return false;
  let hash = 2166136261;
  for (const c of `${p.id}:${season}:retirement`) hash = Math.imul(hash ^ c.charCodeAt(0), 16777619);
  const probability = clamp(.10 + (age-minimum)*.12 + (p.ca<60?.12:0) + (p.seasonApps<8?.08:0),0,.95);
  return (hash >>> 0)/4294967296 < probability;
}
export function rollPlayerLifecycle(squad: SquadPlayer[], season: number, matches: number) {
  const retired: SquadPlayer[] = [];
  const active: SquadPlayer[] = [];
  for (const p of squad) {
    const next = advancePlayerSeason(p,season,matches);
    if (shouldRetire(p,season)) retired.push({...next,isStarter:false});
    else active.push(next);
  }
  // Fill vacated starting positions from available reserves, prioritizing role.
  for (const p of squad.filter(p=>p.isStarter && retired.some(r=>r.id===p.id))) {
    const reserve = active.filter(a=>!a.isStarter && a.injuredRounds===0 && a.role===p.role).sort((a,b)=>b.ca-a.ca)[0];
    if (reserve) reserve.isStarter=true;
  }
  return {active,retired};
}
