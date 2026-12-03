import { matchReadiness } from "../medicalEngine";
import { getFormationMeta, TACTICAL_ROLES_BY_ID } from "../tacticsAndDevEngine";
import type { AdvancedTacticsState } from "../../types/career";
import {
  Club,
  DetailedMatchStats,
  FormationId,
  SquadPlayer,
  TacticalSetup,
} from '../../types/career';
import {
  BenchSubPlayer,
  ControlAssistMode,
  Match3DCompletionPayload,
  PITCH_3D,
  PlayerSlotRole,
  ReplayFrame3D,
  SetPieceKind,
  SimBall3D,
  SimPlayer3D,
  TeamSide,
  TouchlineShoutId,
  UnifiedMatchState,
  UserInputSnapshot,
  WeatherPreset,
} from './types';
import { findBestPassTarget3D } from './navigatorMath';

export const FIXED_DT = 1 / 60;
const GRAVITY = 9.81;
const REPLAY_MAX_FRAMES = 90; // 6s @ 15Hz

export const DEFAULT_TACTICS_3D: TacticalSetup = {
  formation: '4-2-3-1',
  mentality: 'balanced',
  pressing: 'medium',
  defensiveLine: 'standard',
  tempo: 'normal',
  buildUp: 'mixed',
};

export interface FormationSlot {
  role: PlayerSlotRole;
  x: number; // relative to home defending -X attacking +X (-50..+10 at kickoff)
  z: number; // -30..+30
  defaultNum: number;
}

export const FORMATION_SLOTS: Partial<Record<FormationId, FormationSlot[]>> = {
  '4-2-3-1': [
    { role: 'GK', x: -49.2, z: 0, defaultNum: 1 },
    { role: 'DEF', x: -34, z: -20, defaultNum: 2 },
    { role: 'DEF', x: -36, z: -7, defaultNum: 4 },
    { role: 'DEF', x: -36, z: 7, defaultNum: 5 },
    { role: 'DEF', x: -34, z: 20, defaultNum: 3 },
    { role: 'MID', x: -21, z: -8, defaultNum: 6 },
    { role: 'MID', x: -21, z: 8, defaultNum: 8 },
    { role: 'MID', x: -10, z: -21, defaultNum: 7 },
    { role: 'MID', x: -10, z: 0, defaultNum: 10 },
    { role: 'MID', x: -10, z: 21, defaultNum: 11 },
    { role: 'FWD', x: -2.2, z: 0, defaultNum: 9 },
  ],
  '4-3-3': [
    { role: 'GK', x: -49.2, z: 0, defaultNum: 1 },
    { role: 'DEF', x: -34, z: -21, defaultNum: 2 },
    { role: 'DEF', x: -36, z: -7.5, defaultNum: 4 },
    { role: 'DEF', x: -36, z: 7.5, defaultNum: 5 },
    { role: 'DEF', x: -34, z: 21, defaultNum: 3 },
    { role: 'MID', x: -21, z: 0, defaultNum: 6 },
    { role: 'MID', x: -15, z: -12, defaultNum: 8 },
    { role: 'MID', x: -15, z: 12, defaultNum: 10 },
    { role: 'FWD', x: -4.5, z: -19, defaultNum: 7 },
    { role: 'FWD', x: -2.2, z: 0, defaultNum: 9 },
    { role: 'FWD', x: -4.5, z: 19, defaultNum: 11 },
  ],
  '4-4-2': [
    { role: 'GK', x: -49.2, z: 0, defaultNum: 1 },
    { role: 'DEF', x: -34, z: -20.5, defaultNum: 2 },
    { role: 'DEF', x: -36, z: -7, defaultNum: 4 },
    { role: 'DEF', x: -36, z: 7, defaultNum: 5 },
    { role: 'DEF', x: -34, z: 20.5, defaultNum: 3 },
    { role: 'MID', x: -17, z: -22, defaultNum: 7 },
    { role: 'MID', x: -19, z: -7, defaultNum: 6 },
    { role: 'MID', x: -19, z: 7, defaultNum: 8 },
    { role: 'MID', x: -17, z: 22, defaultNum: 11 },
    { role: 'FWD', x: -3.2, z: -6.5, defaultNum: 9 },
    { role: 'FWD', x: -3.2, z: 6.5, defaultNum: 10 },
  ],
  '3-5-2': [
    { role: 'GK', x: -49.2, z: 0, defaultNum: 1 },
    { role: 'DEF', x: -36, z: -13.5, defaultNum: 4 },
    { role: 'DEF', x: -37.5, z: 0, defaultNum: 5 },
    { role: 'DEF', x: -36, z: 13.5, defaultNum: 6 },
    { role: 'MID', x: -20, z: -24, defaultNum: 2 },
    { role: 'MID', x: -22, z: -8, defaultNum: 8 },
    { role: 'MID', x: -15, z: 0, defaultNum: 10 },
    { role: 'MID', x: -22, z: 8, defaultNum: 14 },
    { role: 'MID', x: -20, z: 24, defaultNum: 3 },
    { role: 'FWD', x: -3.0, z: -6.5, defaultNum: 9 },
    { role: 'FWD', x: -3.0, z: 6.5, defaultNum: 11 },
  ],
};

const SKIN_TONES = ['#F2C9A5', '#E0AC84', '#C6865A', '#9A603D', '#6D4127', '#F6D7BC'];
const HAIR_COLORS = ['#1C1917', '#3B281B', '#5A3A22', '#B5894A', '#111827', '#4B2E1E'];
const BOOT_COLORS = ['#10B981', '#F59E0B', '#EF4444', '#38BDF8', '#F8FAFC', '#A855F7'];

const FALLBACK_SURNAMES = [
  'ألبيرتو',
  'كوستا',
  'مارتينيز',
  'بيلينغهام',
  'سيلفا',
  'أولمو',
  'فالفيردي',
  'توريس',
  'مورينو',
  'ديمبيلي',
  'إبراهيم',
  'غوميز',
  'أندرسن',
  'دياز',
  'رافينيا',
  'مينديز',
];

export function createRng(seed: number): () => number {
  let s = (seed >>> 0) || 1337;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function wrapAngle(rad: number): number {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function dist2D(ax: number, az: number, bx: number, bz: number): number {
  return Math.hypot(bx - ax, bz - az);
}

export function getWeatherPhysics(weather: WeatherPreset): {
  grassFriction: number;
  airDrag: number;
  bounceRestitution: number;
  staminaDrainMul: number;
  windX: number;
  windZ: number;
} {
  switch (weather) {
    case 'rain':
      return {
        grassFriction: 0.36, // wet pitch skids faster!
        airDrag: 0.22,
        bounceRestitution: 0.62,
        staminaDrainMul: 1.12,
        windX: 1.2,
        windZ: 0.8,
      };
    case 'snow':
      return {
        grassFriction: 0.96, // snow slows rolling ball heavily
        airDrag: 0.26,
        bounceRestitution: 0.45,
        staminaDrainMul: 1.18,
        windX: -0.9,
        windZ: 0.6,
      };
    case 'fog':
      return {
        grassFriction: 0.54,
        airDrag: 0.2,
        bounceRestitution: 0.56,
        staminaDrainMul: 1.03,
        windX: 0.2,
        windZ: 0.2,
      };
    case 'night':
    case 'sunset':
      return {
        grassFriction: 0.48,
        airDrag: 0.18,
        bounceRestitution: 0.58,
        staminaDrainMul: 1.0,
        windX: 0.35,
        windZ: -0.25,
      };
    default:
      return {
        grassFriction: 0.52,
        airDrag: 0.18,
        bounceRestitution: 0.58,
        staminaDrainMul: 1.02,
        windX: 0.25,
        windZ: 0.15,
      };
  }
}

function buildTeamLineup(
  team: TeamSide,
  club: Club,
  tactics: TacticalSetup,
  rng: () => number,
  squad?: SquadPlayer[],
  advanced?: AdvancedTacticsState
): { starters: SimPlayer3D[]; bench: BenchSubPlayer[] } {
  const slots: FormationSlot[]=advanced?getFormationMeta(tactics.formation).slots.map((tpl,index)=>{
    const assignment=advanced.slots[index];
    return {role:tpl.role,x:tpl.role==='GK'?-49.2:-Math.max(2.2,Math.min(48,((assignment?.customY??tpl.y)-10)/80*47+2.2)),z:((assignment?.customX??tpl.x)-50)*0.6,defaultNum:index+1};
  }):FORMATION_SLOTS[tactics.formation]??FORMATION_SLOTS['4-2-3-1']!;
  const dir = team === 'home' ? 1 : -1;

  // Map real career squad players into matching formation roles
  const pool = squad ? [...squad.filter((p) => p.injuredRounds === 0)] : [];
  const usedIds = new Set<string>();

  const pickSquadPlayer = (role: PlayerSlotRole): SquadPlayer | undefined => {
    const exactStarter = pool.find((p) => p.isStarter && p.role === role && !usedIds.has(p.id));
    if (exactStarter) {
      usedIds.add(exactStarter.id);
      return exactStarter;
    }
    const anyRole = pool.find((p) => p.role === role && !usedIds.has(p.id));
    if (anyRole) {
      usedIds.add(anyRole.id);
      return anyRole;
    }
    const anyStarter = pool.find((p) => p.isStarter && !usedIds.has(p.id));
    if (anyStarter) {
      usedIds.add(anyStarter.id);
      return anyStarter;
    }
    const fallback = pool.find((p) => !usedIds.has(p.id));
    if (fallback) {
      usedIds.add(fallback.id);
      return fallback;
    }
    return undefined;
  };

  const starters: SimPlayer3D[] = slots.map((slot, idx) => {
    const assignment=advanced?.slots[idx];
    const real=advanced?pool.find(p=>p.id===assignment?.playerId&&!usedIds.has(p.id)):pickSquadPlayer(slot.role);
    if(advanced){
      if(!real||!assignment||assignment.slotIndex!==idx||(real.role==='GK')!==(slot.role==='GK'))throw new Error('Invalid manual lineup at slot '+idx);
      usedIds.add(real.id);
    }
    const baseRating = real ? real.ca : clamp(Math.round(club.strength + (rng() - 0.5) * 8), 52, 95);
    const heightM =
      slot.role === 'GK'
        ? 1.88 + rng() * 0.1
        : slot.role === 'DEF'
          ? 1.8 + rng() * 0.12
          : 1.72 + rng() * 0.14;
    const buildScale = 0.93 + rng() * 0.15;

    const anchorX = slot.x * dir;
    const anchorZ = slot.z * dir;
    const name = real
      ? real.name
      : `${FALLBACK_SURNAMES[(idx + (team === 'away' ? 5 : 0)) % FALLBACK_SURNAMES.length]}`;

    const roleBonusPace = slot.role === 'FWD' ? 5 : slot.role === 'GK' ? -14 : 0;
    const roleBonusShoot = slot.role === 'FWD' ? 7 : slot.role === 'DEF' ? -10 : 0;
    const roleBonusDef = slot.role === 'DEF' ? 8 : slot.role === 'FWD' ? -15 : 0;

    return {
      id: `${team}-${idx}`,
      squadId: real?.id,
      tacticalAssignment: assignment?{...assignment,instructions:assignment.instructions?{...assignment.instructions}:undefined}:undefined,
      team,
      role: slot.role,
      slotIndex: idx,
      name,
      shirtNumber: real?.shirtNumber ?? slot.defaultNum,
      isCaptain: advanced?real?.id===advanced.captainId:idx===8||(slot.role==='DEF'&&idx===2),
      isControlled: false,
      heightM,
      buildScale,
      skinTone: SKIN_TONES[Math.floor(rng() * SKIN_TONES.length)],
      hairColor: HAIR_COLORS[Math.floor(rng() * HAIR_COLORS.length)],
      bootColor: BOOT_COLORS[Math.floor(rng() * BOOT_COLORS.length)],
      preferredFoot: real?.preferredFoot === 'يسار' ? 'left' : rng() < 0.22 ? 'left' : 'right',
      x: anchorX,
      y: 0,
      z: anchorZ,
      vx: 0,
      vy: 0,
      vz: 0,
      facingAngle: dir === 1 ? 0 : Math.PI,
      angularVel: 0,
      homeAnchorX: anchorX,
      homeAnchorZ: anchorZ,
      pace: clamp(baseRating + roleBonusPace, 45, 99),
      shooting: clamp(baseRating + roleBonusShoot, 40, 99),
      passing: clamp(baseRating + (slot.role === 'MID' ? 5 : 0), 45, 99),
      dribbling: clamp(baseRating + (slot.role === 'FWD' || slot.role === 'MID' ? 4 : -4), 45, 99),
      defending: clamp(baseRating + roleBonusDef, 38, 99),
      physical: clamp(baseRating + (slot.role === 'DEF' ? 5 : 0), 45, 99),
      goalkeeping: slot.role === 'GK' ? clamp(baseRating + 3, 55, 99) : 30,
      stamina: real ? clamp(matchReadiness(real) / 100, 0.15, 1) : 0.96,
      moraleBoost: 0,
      yellowCards: 0,
      goals: 0,
      assists: 0,
      animState: 'idle',
      stridePhase: idx * 0.9,
      actionTimer: 0,
      kickCooldown: 0,
      tackleCooldown: 0,
      skillCooldown: 0,
      tackleTimer: 0,
      tackleDirX: dir,
      tackleDirZ: 0,
      diveDirZ: 0,
      stunTimer: 0,
      aiDecisionTimer: 0.1 + (idx % 4) * 0.04,
      aiTargetX: anchorX,
      aiTargetZ: anchorZ,
      aiIntent: 'hold_shape',
    };
  });

  const bench: BenchSubPlayer[] = pool
    .filter((p) => !usedIds.has(p.id))
    .slice(0, 7)
    .map((p) => ({
      id: p.id,
      name: p.name,
      role: p.role,
      shirtNumber: p.shirtNumber,
      ca: p.ca,
      stamina: clamp(matchReadiness(p) / 100, 0.15, 1),
      used: false,
    }));

  // Ensure bench always has at least 5 subs for tactical coach mode
  const fallbackRoles: PlayerSlotRole[] = ['FWD', 'MID', 'MID', 'DEF', 'GK'];
  let bIdx = 0;
  while (!advanced && bench.length < 5) {
    const role = fallbackRoles[bIdx % fallbackRoles.length];
    bench.push({
      id: `${team}-sub-${bIdx}`,
      name: `${FALLBACK_SURNAMES[(11 + bIdx) % FALLBACK_SURNAMES.length]} (بديل)`,
      role,
      shirtNumber: 12 + bIdx,
      ca: clamp(club.strength - 3, 55, 88),
      stamina: 1,
      used: false,
    });
    bIdx++;
  }

  return { starters, bench };
}

export function createCenterBall(): SimBall3D {
  return {
    x: 0,
    y: PITCH_3D.ballRadius,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    spinX: 0,
    spinY: 0,
    spinZ: 0,
    radius: PITCH_3D.ballRadius,
    ownerId: null,
    lastTouchTeam: null,
    lastTouchPlayerId: null,
    prevTouchPlayerId: null,
    prevTouchTeam: null,
    passReleaseTeam: null,
    passReleaseOffsideLineX: 0,
    passReleaseEligibleOffsideIds: [],
  };
}

export function createUnifiedMatchState(params: {
  homeClub: Club;
  awayClub: Club;
  userClubId: string;
  userSquad?: SquadPlayer[];
  userTactics?: TacticalSetup;
  userAdvancedTactics?: AdvancedTacticsState;
  weather?: WeatherPreset;
  matchDurationSeconds?: number;
  seed?: number;
}): UnifiedMatchState {
  const seed = params.seed ?? 20261201;
  const rng = createRng(seed);
  const userTeam: TeamSide = params.userClubId === params.homeClub.id ? 'home' : 'away';

  const homeTactics: TacticalSetup =
    userTeam === 'home' && params.userTactics
      ? { ...params.userTactics }
      : { ...DEFAULT_TACTICS_3D, formation: rng() > 0.5 ? '4-3-3' : '4-2-3-1' };

  const awayTactics: TacticalSetup =
    userTeam === 'away' && params.userTactics
      ? { ...params.userTactics }
      : { ...DEFAULT_TACTICS_3D, formation: rng() > 0.5 ? '4-4-2' : '4-2-3-1' };

  const homeLineup = buildTeamLineup(
    'home',
    params.homeClub,
    homeTactics,
    rng,
    userTeam === 'home' ? params.userSquad : undefined,
    userTeam === 'home' ? params.userAdvancedTactics : undefined
  );
  const awayLineup = buildTeamLineup(
    'away',
    params.awayClub,
    awayTactics,
    rng,
    userTeam === 'away' ? params.userSquad : undefined,
    userTeam === 'away' ? params.userAdvancedTactics : undefined
  );

  const players = [...homeLineup.starters, ...awayLineup.starters];
  // Set initial controlled user player (striker or attacking midfielder)
  const initialCtrl =
    players.find((p) => p.team === userTeam && p.role === 'FWD') ??
    players.find((p) => p.team === userTeam && p.role === 'MID');
  if (initialCtrl) {
    initialCtrl.isControlled = true;
  }

  const state: UnifiedMatchState = {
    seed,
    elapsedSeconds: 0,
    matchDurationSeconds: params.matchDurationSeconds ?? 120,
    clockMinute: 0,
    stoppageMinutes: 2 + Math.floor(rng() * 3),
    half: 1,
    phase: 'kickoff',
    phaseTimer: 0.45,
    setPiece: null,
    homeClub: params.homeClub,
    awayClub: params.awayClub,
    userTeam,
    homeTactics,
    awayTactics,
    weather: params.weather ?? 'daylight',
    homeGoals: 0,
    awayGoals: 0,
    players,
    userBench: userTeam === 'home' ? homeLineup.bench : awayLineup.bench,
    subsUsed: 0,
    maxSubs: 5,
    ball: createCenterBall(),
    stats: {
      homePossessionTicks: 1,
      awayPossessionTicks: 1,
      homeShots: 0,
      awayShots: 0,
      homeShotsOnTarget: 0,
      awayShotsOnTarget: 0,
      homeBigChances: 0,
      awayBigChances: 0,
      homePassesAttempted: 0,
      homePassesCompleted: 0,
      awayPassesAttempted: 0,
      awayPassesCompleted: 0,
      homeXG: 0,
      awayXG: 0,
      homeCorners: 0,
      awayCorners: 0,
      homeFouls: 0,
      awayFouls: 0,
      homeOffsides: 0,
      awayOffsides: 0,
      homeSaves: 0,
      awaySaves: 0,
      homeTacklesWon: 0,
      awayTacklesWon: 0,
      homeYellowCards: 0,
      awayYellowCards: 0,
    },
    events: [],
    scorersSummaryAr: [],
    bannerText: null,
    bannerSubtext: null,
    bannerTeamColor: null,
    bannerTimer: 0,
    netRippleSide: null,
    netRippleTimer: 0,
    hitstopTimer: 0,
    trauma: 0,
    crowdExcitement: 0.25,
    activeShoutAr: null,
    activeShoutTimer: 0,
    lastPassTargetId: null,
    soundQueue: [],
    particleQueue: [],
    replayBuffer: [],
    replayRecordAccum: 0,
    lastGoalReplay: null,
  };

  resetPositionsForKickoff(state, 'home');
  return state;
}

export function resetPositionsForKickoff(state: UnifiedMatchState, kickoffTeam: TeamSide): void {
  state.ball = createCenterBall();
  state.setPiece = null;
  for (const p of state.players) {
    p.x = p.homeAnchorX;
    p.y = 0;
    p.z = p.homeAnchorZ;
    p.vx = 0;
    p.vy = 0;
    p.vz = 0;
    p.facingAngle = p.team === 'home' ? 0 : Math.PI;
    p.angularVel = 0;
    p.tackleTimer = 0;
    p.stunTimer = 0;
    p.actionTimer = 0;
    p.kickCooldown = 0.2;
    p.animState = 'idle';
  }

  // Position kickoff taker right next to center spot
  const kicker =
    state.players.find((p) => p.team === kickoffTeam && p.isControlled) ??
    state.players.find((p) => p.team === kickoffTeam && p.role === 'FWD');
  if (kicker) {
    const dir = kickoffTeam === 'home' ? 1 : -1;
    kicker.x = -dir * 1.1;
    kicker.z = 0;
    kicker.facingAngle = dir === 1 ? 0 : Math.PI;
  }
}

export function applyTacticalUpdate3D(
  state: UnifiedMatchState,
  team: TeamSide,
  patch: Partial<TacticalSetup>
): void {
  const target = team === 'home' ? state.homeTactics : state.awayTactics;
  const prevFormation = target.formation;
  Object.assign(target, patch);

  if (patch.formation && patch.formation !== prevFormation) {
    const slots = FORMATION_SLOTS[patch.formation] ?? FORMATION_SLOTS['4-2-3-1']!;
    const dir = team === 'home' ? 1 : -1;
    const teamPlayers = state.players.filter((p) => p.team === team);
    teamPlayers.forEach((p, idx) => {
      const slot = slots[p.slotIndex ?? idx];
      if (!slot) return;
      p.role = slot.role;
      p.homeAnchorX = slot.x * dir;
      p.homeAnchorZ = slot.z * dir;
    });
  }
}

export const TOUCHLINE_SHOUTS_AR: Record<TouchlineShoutId, { labelAr: string; effectAr: string }> = {
  encourage: { labelAr: 'تشجيع الفريق', effectAr: '+ثقة وتناغم هجومي' },
  press_high: { labelAr: 'ضغط عالٍ فوري', effectAr: 'ضغط عكسي على حامل الكرة' },
  drop_deep: { labelAr: 'انضباط وتراجع دفاعي', effectAr: 'إغلاق المساحات الخلفية' },
  attack_all_out: { labelAr: 'هجوم شامل!', effectAr: 'زيادة الكثافة في الصندوق' },
  calm_down: { labelAr: 'تهدئة الإيقاع', effectAr: 'استحواذ وحفظ اللياقة' },
};

export function triggerTouchlineShout3D(state: UnifiedMatchState, shout: TouchlineShoutId): void {
  const info = TOUCHLINE_SHOUTS_AR[shout];
  state.activeShoutAr = `${info.labelAr} · ${info.effectAr}`;
  state.activeShoutTimer = 4.2;

  const userTactics = state.userTeam === 'home' ? state.homeTactics : state.awayTactics;
  if (shout === 'press_high') {
    userTactics.pressing = 'high';
    userTactics.defensiveLine = 'high';
  } else if (shout === 'drop_deep') {
    userTactics.mentality = 'defensive';
    userTactics.defensiveLine = 'deep';
  } else if (shout === 'attack_all_out') {
    userTactics.mentality = 'attacking';
    userTactics.tempo = 'fast';
  } else if (shout === 'calm_down') {
    userTactics.tempo = 'slow';
    userTactics.buildUp = 'short';
  }

  for (const p of state.players) {
    if (p.team !== state.userTeam) continue;
    p.moraleBoost = shout === 'encourage' ? 0.1 : 0.06;
    if (shout === 'calm_down') {
      p.stamina = Math.min(1, p.stamina + 0.06);
    }
  }

  state.events.push({
    minute: Math.max(1, Math.round(state.clockMinute)),
    team: state.userTeam,
    type: 'tactic',
    playerName: 'توجيهات المدرب',
    detailAr: `توجيه مباشر من المنطقة التقنية: ${info.labelAr}.`,
  });
}

/** Shared live referee: remove dismissed players from every physics/AI query.
 * Minimum seven is a model guard; abandonment adjudication is not yet modelled. */
export function issueMatchCard(state:UnifiedMatchState,playerId:string,card:'yellow'|'red'){
 const p=state.players.find(x=>x.id===playerId);
 if(!p||state.phase==='fulltime')return null;
 const second=card==='yellow'&&p.yellowCards>=1;
 const dismissal=card==='red'?'direct':second?'second_yellow':null;
 if(dismissal&&state.players.filter(x=>x.team===p.team).length<=7)return null;
 const minute=Math.max(1,Math.round(state.clockMinute));
 if(card==='yellow'){
  p.yellowCards++;
  if(p.team==='home')state.stats.homeYellowCards++;else state.stats.awayYellowCards++;
  state.events.push({minute,team:p.team,type:'yellow',playerId:p.squadId,playerName:p.name,detailAr:'بطاقة صفراء: '+p.name});
 }
 if(dismissal){
  state.events.push({minute,team:p.team,type:'red',dismissal,playerId:p.squadId,playerName:p.name,detailAr:(second?'طرد بعد إنذار ثانٍ: ':'طرد مباشر: ')+p.name});
  (state.departedPlayers??=[]).push({...p});
  state.players=state.players.filter(x=>x.id!==p.id);
  if(state.ball.ownerId===p.id)state.ball.ownerId=null;
  if(state.lastPassTargetId===p.id)state.lastPassTargetId=null;
  state.ball.passReleaseEligibleOffsideIds=state.ball.passReleaseEligibleOffsideIds.filter(id=>id!==p.id);
  if(p.role==='GK'){
   const emergency=state.players.filter(x=>x.team===p.team).sort((a,b)=>b.goalkeeping-a.goalkeeping||a.id.localeCompare(b.id))[0];
   if(emergency){emergency.role='GK';emergency.slotIndex=p.slotIndex;emergency.tacticalAssignment=undefined;emergency.homeAnchorX=p.homeAnchorX;emergency.homeAnchorZ=p.homeAnchorZ;emergency.x=p.x;emergency.z=p.z;}
  }
  if(p.isControlled){const replacement=state.players.find(x=>x.team===state.userTeam&&x.role!=='GK')??state.players.find(x=>x.team===state.userTeam);if(replacement)replacement.isControlled=true;}
 }
 state.bannerText=dismissal?'بطاقة حمراء':'بطاقة صفراء';
 state.bannerSubtext=p.name;state.bannerTeamColor=dismissal?'#EF4444':'#F59E0B';state.bannerTimer=2.5;
 return dismissal?'red' as const:'yellow' as const;
}

export function performSubstitution3D(
  state: UnifiedMatchState,
  outPlayerId: string,
  benchSubId: string
): boolean {
  if (state.subsUsed >= state.maxSubs) return false;
  const outPlayer = state.players.find((p) => p.id === outPlayerId && p.team === state.userTeam);
  const sub = state.userBench.find((b) => b.id === benchSubId && !b.used);
  if (!outPlayer || !sub) return false;

  const oldName = outPlayer.name;
  (state.departedPlayers??=[]).push({...outPlayer});
  sub.used = true;
  state.subsUsed++;

  outPlayer.name = sub.name;
  outPlayer.squadId = sub.id;
  outPlayer.shirtNumber = sub.shirtNumber;
  outPlayer.stamina = 1.0;
  outPlayer.pace = clamp(sub.ca + (outPlayer.role === 'FWD' ? 4 : 0), 50, 98);
  outPlayer.shooting = clamp(sub.ca, 45, 98);
  outPlayer.passing = clamp(sub.ca, 48, 98);
  outPlayer.dribbling = clamp(sub.ca, 48, 98);
  outPlayer.defending = clamp(sub.ca, 42, 98);
  outPlayer.yellowCards = 0;
  outPlayer.goals=0;
  outPlayer.assists=0;

  state.bannerText = 'تبديل تكتيكي';
  state.bannerSubtext = `دخول #${sub.shirtNumber} ${sub.name} ← خروج ${oldName}`;
  state.bannerTeamColor =
    state.userTeam === 'home' ? state.homeClub.primaryColor : state.awayClub.primaryColor;
  state.bannerTimer = 2.6;

  state.events.push({
    minute: Math.max(1, Math.round(state.clockMinute)),
    team: state.userTeam,
    type: 'tactic',
    playerName: sub.name,
    detailAr: `تبديل: دخول ${sub.name} بدلاً من ${oldName}.`,
  });
  return true;
}

/**
 * Computes realistic xG (Expected Goals) for a shot from world position (x, z)
 * factoring distance to goal, shooting angle, ball height, and nearest defender pressure.
 */
export function computeShotXG(
  team: TeamSide,
  x: number,
  z: number,
  ballY: number,
  nearestDefenderDist: number
): number {
  const goalX = team === 'home' ? PITCH_3D.halfLength : -PITCH_3D.halfLength;
  const dx = Math.abs(goalX - x);
  const dz = Math.abs(z);
  const distance = Math.hypot(dx, dz);

  // Angle subtended by the 7.32m goal posts
  const a1 = Math.atan2(PITCH_3D.halfGoalWidth - z, Math.max(0.5, dx));
  const a2 = Math.atan2(-PITCH_3D.halfGoalWidth - z, Math.max(0.5, dx));
  const angle = Math.abs(a1 - a2); // radians

  const distFactor = Math.exp(-distance / 15.5);
  const angleFactor = clamp(angle / 0.85, 0.12, 1.0);
  const pressureFactor = nearestDefenderDist < 1.8 ? 0.68 : nearestDefenderDist < 3.5 ? 0.86 : 1.0;
  const headerFactor = ballY > 1.2 ? 0.72 : 1.0;

  return clamp(Number((0.76 * distFactor * angleFactor * pressureFactor * headerFactor).toFixed(2)), 0.02, 0.88);
}

/**
 * Computes the offside line X for the attacking team (second-last defender or ball X or halfway line).
 */
export function computeOffsideLineX(state: UnifiedMatchState, attackingTeam: TeamSide): number {
  const dir = attackingTeam === 'home' ? 1 : -1;
  const defenders = state.players
    .filter((p) => p.team !== attackingTeam)
    .map((p) => p.x)
    .sort((a, b) => (dir === 1 ? b - a : a - b));

  // Second-last opponent (index 1, since index 0 is usually GK)
  const secondLastDefX = defenders[1] ?? (dir === 1 ? PITCH_3D.halfLength - 5 : -PITCH_3D.halfLength + 5);

  if (dir === 1) {
    return Math.max(0, state.ball.x, secondLastDefX);
  }
  return Math.min(0, state.ball.x, secondLastDefX);
}

/**
 * Pure 3D ball physics step with sub-stepped CCD, gravity, Magnus curve,
 * weather friction, 3D goalpost/crossbar collisions, and net interaction.
 */
export function stepBallPhysics3D(
  ball: SimBall3D,
  dt: number,
  weather: WeatherPreset
): {
  hitPost: boolean;
  hitCrossbar: boolean;
  goalScored: TeamSide | null;
  outOfBounds: { side: 'touchline' | 'goalline'; x: number; z: number } | null;
} {
  const wp = getWeatherPhysics(weather);
  const speed = Math.hypot(ball.vx, ball.vy, ball.vz);
  const substeps = speed > 18 ? 3 : 2;
  const subDt = dt / substeps;

  let hitPost = false;
  let hitCrossbar = false;

  for (let s = 0; s < substeps; s++) {
    const airborne = ball.y > ball.radius + 0.02;

    // 1. Gravity
    if (airborne || ball.vy > 0) {
      ball.vy -= GRAVITY * subDt;
    }

    // 2. Magnus Effect (side spin curves perpendicular to XZ velocity, topspin dips)
    const hSpeed = Math.hypot(ball.vx, ball.vz);
    if (hSpeed > 2.5) {
      if (Math.abs(ball.spinY) > 0.05) {
        const perpX = -ball.vz / hSpeed;
        const perpZ = ball.vx / hSpeed;
        const magnusAccel = ball.spinY * Math.min(hSpeed, 30) * 0.22;
        ball.vx += perpX * magnusAccel * subDt;
        ball.vz += perpZ * magnusAccel * subDt;
      }
      if (airborne && Math.abs(ball.spinX) > 0.05) {
        ball.vy -= ball.spinX * hSpeed * 0.055 * subDt;
      }
    }

    // 3. Wind & Air Drag
    if (airborne) {
      const airDecay = Math.exp(-wp.airDrag * subDt);
      ball.vx = (ball.vx + wp.windX * 0.25 * subDt) * airDecay;
      ball.vz = (ball.vz + wp.windZ * 0.25 * subDt) * airDecay;
      ball.vy *= Math.exp(-wp.airDrag * 0.5 * subDt);
    } else {
      // Grass rolling resistance
      const rollDecay = Math.exp(-wp.grassFriction * 1.15 * subDt);
      ball.vx *= rollDecay;
      ball.vz *= rollDecay;
      if (Math.hypot(ball.vx, ball.vz) < 0.08) {
        ball.vx = 0;
        ball.vz = 0;
      }
    }

    // Spin decay
    ball.spinX *= Math.exp(-1.5 * subDt);
    ball.spinY *= Math.exp(-1.6 * subDt);
    ball.spinZ *= Math.exp(-1.5 * subDt);

    // Integrate position
    ball.x += ball.vx * subDt;
    ball.y += ball.vy * subDt;
    ball.z += ball.vz * subDt;

    // 4. Ground plane bounce
    if (ball.y < ball.radius) {
      ball.y = ball.radius;
      if (ball.vy < -1.1) {
        ball.vy = -ball.vy * wp.bounceRestitution;
        // Ground grip slightly checks velocity on bounce
        ball.vx *= 0.92;
        ball.vz *= 0.92;
      } else {
        ball.vy = 0;
      }
    }

    // 5. 3D Goalpost & Crossbar Continuous Collision Detection
    for (const goalX of [-PITCH_3D.halfLength, PITCH_3D.halfLength]) {
      // Vertical posts at z = ±halfGoalWidth, y ∈ [0, goalHeight]
      if (ball.y <= PITCH_3D.goalHeight + ball.radius) {
        for (const postZ of [-PITCH_3D.halfGoalWidth, PITCH_3D.halfGoalWidth]) {
          const dx = ball.x - goalX;
          const dz = ball.z - postZ;
          const d = Math.hypot(dx, dz);
          const minD = ball.radius + PITCH_3D.postRadius;
          if (d < minD && d > 1e-5) {
            const nx = dx / d;
            const nz = dz / d;
            ball.x = goalX + nx * minD;
            ball.z = postZ + nz * minD;
            const dot = ball.vx * nx + ball.vz * nz;
            if (dot < 0) {
              ball.vx = (ball.vx - 2 * dot * nx) * 0.74;
              ball.vz = (ball.vz - 2 * dot * nz) * 0.74;
              hitPost = true;
            }
          }
        }
      }

      // Horizontal Crossbar at x = goalX, y = goalHeight, z ∈ [-halfGoalWidth, halfGoalWidth]
      if (Math.abs(ball.z) <= PITCH_3D.halfGoalWidth + ball.radius) {
        const dx = ball.x - goalX;
        const dy = ball.y - PITCH_3D.goalHeight;
        const d = Math.hypot(dx, dy);
        const minD = ball.radius + PITCH_3D.postRadius;
        if (d < minD && d > 1e-5) {
          const nx = dx / d;
          const ny = dy / d;
          ball.x = goalX + nx * minD;
          ball.y = PITCH_3D.goalHeight + ny * minD;
          const dot = ball.vx * nx + ball.vy * ny;
          if (dot < 0) {
            ball.vx = (ball.vx - 2 * dot * nx) * 0.74;
            ball.vy = (ball.vy - 2 * dot * ny) * 0.74;
            hitCrossbar = true;
          }
        }
      }
    }

    // 6. Goal-line technology detection (full ball over goal line inside posts & under crossbar)
    const inGoalZ = Math.abs(ball.z) < PITCH_3D.halfGoalWidth - ball.radius * 0.25;
    const underBar = ball.y < PITCH_3D.goalHeight - ball.radius * 0.2;

    if (inGoalZ && underBar) {
      if (ball.x - ball.radius > PITCH_3D.halfLength) {
        // Clamp inside reactive back net and dampen speed
        ball.x = Math.min(ball.x, PITCH_3D.halfLength + PITCH_3D.goalDepth - ball.radius);
        ball.vx *= 0.28;
        ball.vz *= 0.45;
        return { hitPost, hitCrossbar, goalScored: 'home', outOfBounds: null };
      }
      if (ball.x + ball.radius < -PITCH_3D.halfLength) {
        ball.x = Math.max(ball.x, -PITCH_3D.halfLength - PITCH_3D.goalDepth + ball.radius);
        ball.vx *= 0.28;
        ball.vz *= 0.45;
        return { hitPost, hitCrossbar, goalScored: 'away', outOfBounds: null };
      }
    }

    // 7. Out of bounds detection (touchlines & non-goal endlines)
    if (Math.abs(ball.z) > PITCH_3D.halfWidth + ball.radius) {
      return {
        hitPost,
        hitCrossbar,
        goalScored: null,
        outOfBounds: {
          side: 'touchline',
          x: clamp(ball.x, -PITCH_3D.halfLength + 1, PITCH_3D.halfLength - 1),
          z: Math.sign(ball.z) * (PITCH_3D.halfWidth - 0.2),
        },
      };
    }

    if (Math.abs(ball.x) > PITCH_3D.halfLength + ball.radius && (!inGoalZ || !underBar)) {
      return {
        hitPost,
        hitCrossbar,
        goalScored: null,
        outOfBounds: {
          side: 'goalline',
          x: Math.sign(ball.x) * PITCH_3D.halfLength,
          z: clamp(ball.z, -PITCH_3D.halfWidth + 1, PITCH_3D.halfWidth - 1),
        },
      };
    }
  }

  return { hitPost, hitCrossbar, goalScored: null, outOfBounds: null };
}

/**
 * Smart player switching: selects the best non-GK teammate based on
 * proximity to predicted ball position, intercept alignment, and tactical role.
 */
export function switchControlledPlayer(
  state: UnifiedMatchState,
  inputDirX = 0,
  inputDirZ = 0
): SimPlayer3D | null {
  const current = state.players.find((p) => p.team === state.userTeam && p.isControlled) ?? null;
  const predBallX = state.ball.x + state.ball.vx * 0.35;
  const predBallZ = state.ball.z + state.ball.vz * 0.35;

  let best: SimPlayer3D | null = null;
  let bestScore = -Infinity;

  for (const p of state.players) {
    if (p.team !== state.userTeam || p.role === 'GK') continue;
    if (current && p.id === current.id) continue;

    const d = dist2D(p.x, p.z, predBallX, predBallZ);
    let score = -d;

    // Bonus if player is goal-side between ball and own goal
    const ownGoalX = state.userTeam === 'home' ? -PITCH_3D.halfLength : PITCH_3D.halfLength;
    const playerGoalDist = Math.abs(p.x - ownGoalX);
    const ballGoalDist = Math.abs(predBallX - ownGoalX);
    if (playerGoalDist < ballGoalDist + 3) {
      score += 4.5;
    }

    // Directional bias if user is holding stick/keys toward a teammate
    if (current && (Math.abs(inputDirX) > 0.2 || Math.abs(inputDirZ) > 0.2)) {
      const toX = p.x - current.x;
      const toZ = p.z - current.z;
      const len = Math.hypot(toX, toZ) || 1;
      const dot = (toX / len) * inputDirX + (toZ / len) * inputDirZ;
      score += dot * 12;
    }

    if (score > bestScore) {
      bestScore = score;
      best = p;
    }
  }

  if (best) {
    for (const p of state.players) {
      if (p.team === state.userTeam) p.isControlled = p.id === best.id;
    }
  }
  return best;
}

function recordOffsideSnapshot(state: UnifiedMatchState, passer: SimPlayer3D): void {
  const dir = passer.team === 'home' ? 1 : -1;
  const offsideLineX = computeOffsideLineX(state, passer.team);
  const eligibleOffsideIds: string[] = [];

  for (const mate of state.players) {
    if (mate.team !== passer.team || mate.id === passer.id || mate.role === 'GK') continue;
    const pastLine = dir === 1 ? mate.x > offsideLineX + 0.35 : mate.x < offsideLineX - 0.35;
    if (pastLine) {
      eligibleOffsideIds.push(mate.id);
    }
  }

  state.ball.passReleaseTeam = passer.team;
  state.ball.passReleaseOffsideLineX = offsideLineX;
  state.ball.passReleaseEligibleOffsideIds = eligibleOffsideIds;
}

function executeKick(
  state: UnifiedMatchState,
  kicker: SimPlayer3D,
  dirX: number,
  dirZ: number,
  power01: number,
  kind: 'short_pass' | 'through_ball' | 'lob_cross' | 'shot' | 'finesse_shot',
  rng: () => number
): void {
  const len = Math.hypot(dirX, dirZ) || 1;
  const nx = dirX / len;
  const nz = dirZ / len;
  const power = clamp(power01, 0.15, 1);

  // Body orientation & fatigue error cone
  const kickAngle = Math.atan2(nz, nx);
  const bodyDelta = Math.abs(wrapAngle(kickAngle - kicker.facingAngle));
  const skill = kind === 'shot' || kind === 'finesse_shot' ? kicker.shooting : kicker.passing;
  const fatiguePenalty = (1 - kicker.stamina) * 0.08;
  const orientationPenalty = Math.min(bodyDelta, 1.5) * 0.05;
  const baseSpread = Math.max(0.015, ((100 - skill) / 900) + fatiguePenalty + orientationPenalty);
  const angleErr = (rng() * 2 - 1) * baseSpread;

  const finalAngle = kickAngle + angleErr;
  const fx = Math.cos(finalAngle);
  const fz = Math.sin(finalAngle);

  let speed = 16;
  let loftVy = 0.8;
  let spinY = 0;
  let spinX = 0;

  if (kind === 'short_pass') {
    speed = 17.5 + power * 8.5;
    loftVy = 0.4;
    recordOffsideSnapshot(state, kicker);
    if (kicker.team === 'home') state.stats.homePassesAttempted++;
    else state.stats.awayPassesAttempted++;
  } else if (kind === 'through_ball') {
    speed = 20.5 + power * 9.5;
    loftVy = 0.9;
    recordOffsideSnapshot(state, kicker);
    if (kicker.team === 'home') state.stats.homePassesAttempted++;
    else state.stats.awayPassesAttempted++;
  } else if (kind === 'lob_cross') {
    speed = 17.0 + power * 9.5;
    loftVy = 6.2 + power * 4.5;
    spinY = (kicker.preferredFoot === 'right' ? -1 : 1) * 3.8;
    recordOffsideSnapshot(state, kicker);
    if (kicker.team === 'home') state.stats.homePassesAttempted++;
    else state.stats.awayPassesAttempted++;
  } else {
    // Shot or Finesse Shot
    const isFinesse = kind === 'finesse_shot';
    const statMul = 0.88 + (skill - 50) / 165;
    speed = (isFinesse ? 21 + power * 9.5 : 23.5 + power * 13.0) * statMul;
    loftVy = isFinesse ? 2.2 + power * 2.8 : 1.3 + power * 3.5;
    spinY = isFinesse
      ? (kicker.preferredFoot === 'right' ? -1 : 1) * (5.2 + power * 3.5)
      : Math.sign(fz) * power * 2.2;
    spinX = isFinesse ? 2.8 : 1.6;
    state.ball.passReleaseTeam = null;
    state.ball.passReleaseEligibleOffsideIds = [];

    // Compute xG & register shot stats
    let nearestDef = 15;
    for (const opp of state.players) {
      if (opp.team === kicker.team || opp.role === 'GK') continue;
      const d = dist2D(kicker.x, kicker.z, opp.x, opp.z);
      if (d < nearestDef) nearestDef = d;
    }
    const xg = computeShotXG(kicker.team, kicker.x, kicker.z, state.ball.y, nearestDef);
    if (kicker.team === 'home') {
      state.stats.homeShots++;
      state.stats.homeXG = Number((state.stats.homeXG + xg).toFixed(2));
      if (xg >= 0.28) state.stats.homeBigChances++;
    } else {
      state.stats.awayShots++;
      state.stats.awayXG = Number((state.stats.awayXG + xg).toFixed(2));
      if (xg >= 0.28) state.stats.awayBigChances++;
    }

    // Check projected on-target
    const goalX = kicker.team === 'home' ? PITCH_3D.halfLength : -PITCH_3D.halfLength;
    const tGoal = (goalX - kicker.x) / (fx * speed || 0.001);
    if (tGoal > 0 && tGoal < 2.2) {
      const projZ = kicker.z + fz * speed * tGoal;
      if (Math.abs(projZ) < PITCH_3D.halfGoalWidth + 0.5) {
        if (kicker.team === 'home') state.stats.homeShotsOnTarget++;
        else state.stats.awayShotsOnTarget++;
      }
    }
  }

  state.ball.ownerId = null;
  state.ball.x = kicker.x + fx * 0.72;
  state.ball.z = kicker.z + fz * 0.72;
  state.ball.y = Math.max(PITCH_3D.ballRadius, state.ball.y);
  state.ball.vx = fx * speed;
  state.ball.vy = loftVy;
  state.ball.vz = fz * speed;
  state.ball.spinX = spinX;
  state.ball.spinY = spinY;
  state.ball.spinZ = 0;

  if (state.ball.lastTouchPlayerId !== kicker.id) {
    state.ball.prevTouchPlayerId = state.ball.lastTouchPlayerId;
    state.ball.prevTouchTeam = state.ball.lastTouchTeam;
  }
  state.ball.lastTouchPlayerId = kicker.id;
  state.ball.lastTouchTeam = kicker.team;

  kicker.facingAngle = finalAngle;
  kicker.kickCooldown = 0.28;
  kicker.animState = kind === 'shot' || kind === 'finesse_shot' ? 'shoot' : 'pass';
  kicker.actionTimer = 0.34;

  const isShot = kind === 'shot' || kind === 'finesse_shot';
  state.soundQueue.push({
    kind: isShot ? 'kick' : 'pass',
    x: kicker.x,
    intensity: isShot ? power : 0.45,
  });

  state.particleQueue.push({
    kind: isShot ? 'kick_spark' : 'turf',
    x: state.ball.x,
    y: 0.15,
    z: state.ball.z,
    color: isShot && power > 0.72 ? '#FACC15' : '#4ADE80',
    count: isShot ? Math.round(6 + power * 8) : 4,
  });

  if (isShot) {
    state.trauma = Math.min(1, state.trauma + 0.12 + power * 0.18);
    state.crowdExcitement = Math.min(1, state.crowdExcitement + 0.32);
  }
}

function findBestPassTarget(
  state: UnifiedMatchState,
  passer: SimPlayer3D,
  aimX: number,
  aimZ: number,
  assistMode: ControlAssistMode,
  isThrough: boolean
): SimPlayer3D | null {
  return findBestPassTarget3D(state.players, passer, aimX, aimZ, assistMode, isThrough);
}

/**
 * Locomotion physics update with inertia, turning radius cap, and stamina scaling.
 */
function updatePlayerLocomotion(
  p: SimPlayer3D,
  desiredVx: number,
  desiredVz: number,
  wantsSprint: boolean,
  dt: number,
  weatherStaminaMul: number
): void {
  const fatigueScale = 0.72 + p.stamina * 0.28;
  const maxRunSpeed = (5.4 + (p.pace - 40) * 0.052) * fatigueScale * (1 + p.moraleBoost * 0.25);
  const sprintMul = wantsSprint && p.stamina > 0.05 ? 1.28 : 1.0;
  const speedCap = maxRunSpeed * sprintMul;

  const desiredSpeed = Math.hypot(desiredVx, desiredVz);
  let targetVx = desiredVx;
  let targetVz = desiredVz;
  if (desiredSpeed > speedCap && desiredSpeed > 0.001) {
    targetVx = (desiredVx / desiredSpeed) * speedCap;
    targetVz = (desiredVz / desiredSpeed) * speedCap;
  }

  // Smooth turning angular velocity limit (prevents instant 180° snaps)
  if (desiredSpeed > 0.4) {
    const desiredAngle = Math.atan2(targetVz, targetVx);
    const diff = wrapAngle(desiredAngle - p.facingAngle);
    const agility = (5.8 + (p.dribbling - 50) * 0.06) * fatigueScale;
    const maxTurn = agility * dt;
    const appliedTurn = clamp(diff, -maxTurn, maxTurn);
    p.facingAngle = wrapAngle(p.facingAngle + appliedTurn);
    p.angularVel = appliedTurn / Math.max(dt, 0.001);

    // Sharp turns temporarily reduce forward acceleration (momentum inertia!)
    const turnPenalty = Math.max(0.45, 1 - Math.abs(diff) * 0.32);
    targetVx *= turnPenalty;
    targetVz *= turnPenalty;
  } else {
    p.angularVel = 0;
  }

  // Acceleration vs deceleration
  const accel = (desiredSpeed > 0.3 ? 13.5 : 10.5) * (0.85 + p.physical / 220);
  const alpha = 1 - Math.exp(-accel * dt);
  p.vx += (targetVx - p.vx) * alpha;
  p.vz += (targetVz - p.vz) * alpha;

  p.x = clamp(p.x + p.vx * dt, -PITCH_3D.halfLength + 0.5, PITCH_3D.halfLength - 0.5);
  p.z = clamp(p.z + p.vz * dt, -PITCH_3D.halfWidth + 0.5, PITCH_3D.halfWidth - 0.5);

  const curSpeed = Math.hypot(p.vx, p.vz);
  if (curSpeed > 0.35) {
    p.stridePhase += curSpeed * dt * 1.65;
  }

  // Stamina consumption vs recovery
  if (wantsSprint && curSpeed > maxRunSpeed * 0.95) {
    p.stamina = Math.max(0.05, p.stamina - 0.022 * weatherStaminaMul * dt);
  } else if (curSpeed > 2.2) {
    p.stamina = Math.max(0.08, p.stamina - 0.004 * weatherStaminaMul * dt);
  } else {
    p.stamina = Math.min(1, p.stamina + 0.015 * dt);
  }

  // Update locomotion animation state if not in an override action
  if (p.actionTimer <= 0 && p.tackleTimer <= 0 && p.stunTimer <= 0) {
    if (curSpeed < 0.45) p.animState = 'idle';
    else if (curSpeed < 3.0) p.animState = 'walk';
    else if (curSpeed < maxRunSpeed * 1.05) p.animState = 'jog';
    else p.animState = 'sprint';
  }
}

function updateUserControlledPlayer(
  state: UnifiedMatchState,
  p: SimPlayer3D,
  input: UserInputSnapshot,
  dt: number,
  rng: () => number,
  weatherStaminaMul: number
): void {
  const isCarrier = state.ball.ownerId === p.id;
  const moveLen = Math.hypot(input.moveX, input.moveZ);
  const aimX = moveLen > 0.15 ? input.moveX / moveLen : Math.cos(p.facingAngle);
  const aimZ = moveLen > 0.15 ? input.moveZ / moveLen : Math.sin(p.facingAngle);

  // Shooting
  if (input.shootReleased) {
    if (isCarrier) {
      let sx = aimX;
      let sz = aimZ;
      if (input.assistMode !== 'manual') {
        const oppGoalX = p.team === 'home' ? PITCH_3D.halfLength : -PITCH_3D.halfLength;
        const gdx = oppGoalX - p.x;
        const gdz = clamp(aimZ * 3.1, -3.1, 3.1) - p.z;
        const glen = Math.hypot(gdx, gdz) || 1;
        const gx = gdx / glen;
        const gz = gdz / glen;
        const align = sx * gx + sz * gz;
        if (align > 0.25) {
          const blend = input.assistMode === 'assisted' ? 0.55 : 0.28;
          sx = sx * (1 - blend) + gx * blend;
          sz = sz * (1 - blend) + gz * blend;
        }
      }
      executeKick(
        state,
        p,
        sx,
        sz,
        input.shootChargeOnRelease,
        input.finesseModifier ? 'finesse_shot' : 'shot',
        rng
      );
    } else if (p.tackleCooldown <= 0) {
      // Off-ball slide tackle on A/Space tap
      triggerSlideTackle(state, p, aimX, aimZ);
    }
  }

  // Short Pass / Through Ball / Lob Cross / Call for Pass
  if (input.shortPassPressed || input.throughBallPressed || input.lobCrossPressed) {
    if (isCarrier) {
      const kind = input.lobCrossPressed
        ? 'lob_cross'
        : input.throughBallPressed
          ? 'through_ball'
          : 'short_pass';
      const target = findBestPassTarget(
        state,
        p,
        aimX,
        aimZ,
        input.assistMode,
        kind === 'through_ball'
      );
      let px = aimX;
      let pz = aimZ;
      let power = 0.45;
      if (target) {
        const leadSec = kind === 'through_ball' ? 0.55 : kind === 'lob_cross' ? 0.65 : 0.28;
        const attackDir = p.team === 'home' ? 1 : -1;
        const tx = target.x + target.vx * leadSec + (kind === 'through_ball' ? attackDir * 3.2 : 0);
        const tz = target.z + target.vz * leadSec;
        const d = Math.hypot(tx - p.x, tz - p.z) || 1;
        px = (tx - p.x) / d;
        pz = (tz - p.z) / d;
        power = clamp(d / 32, 0.22, 0.95);
        state.lastPassTargetId = target.id;
      }
      executeKick(state, p, px, pz, power, kind, rng);
    } else {
      // Teammate has ball -> call for pass!
      const owner = state.players.find((o) => o.id === state.ball.ownerId);
      if (owner && owner.team === p.team) {
        const d = dist2D(owner.x, owner.z, p.x, p.z) || 1;
        executeKick(
          state,
          owner,
          (p.x + p.vx * 0.3 - owner.x) / d,
          (p.z + p.vz * 0.3 - owner.z) / d,
          clamp(d / 30, 0.28, 0.85),
          input.throughBallPressed ? 'through_ball' : 'short_pass',
          rng
        );
      } else if (input.tacklePressed || input.shortPassPressed) {
        if (p.tackleCooldown <= 0) {
          triggerSlideTackle(state, p, aimX, aimZ);
        }
      }
    }
  } else if (input.tacklePressed && !isCarrier && p.tackleCooldown <= 0) {
    triggerSlideTackle(state, p, aimX, aimZ);
  }

  // Skill Burst / Quick Feint Dash (on-ball dribble burst or off-ball explosive sprint step)
  if (input.skillBurstPressed && (p.skillCooldown ?? 0) <= 0 && p.stamina > 0.12) {
    const burstSpeed = isCarrier ? 11.4 : 12.2;
    const perpX = -aimZ;
    const perpZ = aimX;
    const juke = isCarrier ? (rng() < 0.5 ? 0.28 : -0.28) : 0;
    const bx = aimX + perpX * juke;
    const bz = aimZ + perpZ * juke;
    const bLen = Math.hypot(bx, bz) || 1;
    p.vx = (bx / bLen) * burstSpeed;
    p.vz = (bz / bLen) * burstSpeed;
    p.facingAngle = Math.atan2(p.vz, p.vx);
    p.stamina = Math.max(0.06, p.stamina - 0.065);
    p.skillCooldown = 1.35;
    p.animState = isCarrier ? 'dribble' : 'sprint';
    state.soundQueue.push({ kind: 'pass', x: p.x, intensity: 0.35 });
    state.particleQueue.push({
      kind: 'turf',
      x: p.x,
      y: 0.12,
      z: p.z,
      color: '#38BDF8',
      count: 6,
    });
  }

  // Movement (analog magnitude scales smoothly from walk -> jog -> sprint)
  const clampedMoveLen = Math.min(1, moveLen);
  const moveDirX = moveLen > 0.001 ? input.moveX / moveLen : 0;
  const moveDirZ = moveLen > 0.001 ? input.moveZ / moveLen : 0;
  const speedScalar = 10.6 * (isCarrier ? 0.95 : 1.0) * clampedMoveLen;
  updatePlayerLocomotion(
    p,
    moveDirX * speedScalar,
    moveDirZ * speedScalar,
    input.sprint && clampedMoveLen > 0.45,
    dt,
    weatherStaminaMul
  );
  if (isCarrier && Math.hypot(p.vx, p.vz) > 1.2 && p.actionTimer <= 0) {
    p.animState = 'dribble';
  }
}

function triggerSlideTackle(
  state: UnifiedMatchState,
  p: SimPlayer3D,
  dirX: number,
  dirZ: number
): void {
  const len = Math.hypot(dirX, dirZ) || 1;
  p.tackleDirX = dirX / len;
  p.tackleDirZ = dirZ / len;
  p.facingAngle = Math.atan2(p.tackleDirZ, p.tackleDirX);
  p.tackleTimer = 0.28;
  p.tackleCooldown = 1.1;
  p.animState = 'tackle';
  p.actionTimer = 0.34;
  state.soundQueue.push({ kind: 'tackle', x: p.x, intensity: 0.7 });
  state.particleQueue.push({
    kind: 'turf',
    x: p.x,
    y: 0.1,
    z: p.z,
    color: '#65A30D',
    count: 7,
  });
}

function updateAIPlayer(
  state: UnifiedMatchState,
  p: SimPlayer3D,
  dt: number,
  isPresser: boolean,
  ballOwner: SimPlayer3D | null,
  rng: () => number,
  weatherStaminaMul: number
): void {
  const tactics = p.team === 'home' ? state.homeTactics : state.awayTactics;
  const dir = p.team === 'home' ? 1 : -1;
  const oppGoalX = dir === 1 ? PITCH_3D.halfLength : -PITCH_3D.halfLength;
  const ownGoalX = -oppGoalX;
  const isCarrier = state.ball.ownerId === p.id;
  const instruction=p.tacticalAssignment?.instructions;
  const role=p.tacticalAssignment?TACTICAL_ROLES_BY_ID[p.tacticalAssignment.roleId]:undefined;
  const duty=p.tacticalAssignment?.duty;

  // 1. Goalkeeper AI
  if (p.role === 'GK') {
    if (isCarrier) {
      p.aiDecisionTimer -= dt;
      if (p.aiDecisionTimer <= 0) {
        // Distribute to open midfielder/defender
        const target =
          state.players.find((m) => m.team === p.team && m.role === 'MID') ??
          state.players.find((m) => m.team === p.team && m.role === 'DEF');
        const tx = target ? target.x : ownGoalX + dir * 28;
        const tz = target ? target.z : (rng() - 0.5) * 26;
        const d = dist2D(p.x, p.z, tx, tz) || 1;
        executeKick(state, p, (tx - p.x) / d, (tz - p.z) / d, clamp(d / 38, 0.4, 0.85), d > 25 ? 'lob_cross' : 'short_pass', rng);
        p.aiDecisionTimer = 0.7;
      }
      updatePlayerLocomotion(p, 0, 0, false, dt, weatherStaminaMul);
      return;
    }

    // Dynamic angle narrowing & predictive shot tracking
    const ballMovingToOwnGoal = (dir === 1 && state.ball.vx < -6) || (dir === -1 && state.ball.vx > 6);
    let targetZ = clamp(state.ball.z * 0.55, -PITCH_3D.halfGoalWidth + 0.5, PITCH_3D.halfGoalWidth - 0.5);
    if (ballMovingToOwnGoal) {
      const tToLine = (ownGoalX - state.ball.x) / (state.ball.vx || 0.001);
      if (tToLine > 0 && tToLine < 1.3) {
        const predZ = state.ball.z + state.ball.vz * tToLine;
        targetZ = clamp(predZ, -PITCH_3D.halfGoalWidth + 0.35, PITCH_3D.halfGoalWidth - 0.35);
      }
    }
    const ballDistToOwn = Math.abs(state.ball.x - ownGoalX);
    const stepOut = clamp(1 - ballDistToOwn / 36, 0, 1) * 3.8;
    const targetX = ownGoalX + dir * (1.5 + stepOut);
    p.aiTargetX = targetX;
    p.aiTargetZ = targetZ;
    p.aiIntent = 'gk_position';

    const dx = targetX - p.x;
    const dz = targetZ - p.z;
    const d = Math.hypot(dx, dz);
    const speed = d > 0.25 ? Math.min(8.4, d * 4.5) : 0;
    updatePlayerLocomotion(p, d > 0.2 ? (dx / d) * speed : 0, d > 0.2 ? (dz / d) * speed : 0, ballMovingToOwnGoal, dt, weatherStaminaMul);
    if (d <= 0.35) {
      p.facingAngle = Math.atan2(state.ball.z - p.z, state.ball.x - p.x);
    }
    return;
  }

  // 2. Outfield Ball Carrier AI
  if (isCarrier) {
    const distGoal = dist2D(p.x, p.z, oppGoalX, 0);
    p.aiDecisionTimer -= dt;

    if (p.aiDecisionTimer <= 0) {
      const shootRange = (p.role === 'FWD' ? 27.5 : p.role === 'MID' ? 24.0 : 18.0)+(instruction?.shootFrequency==='more'?4:instruction?.shootFrequency==='less'?-4:0)+(role?.attackDelta??0)*2;
      const inBoxAngle = Math.abs(p.z) < 20.5;

      // Shoot if in range & reasonable angle
      if (distGoal < shootRange && inBoxAngle) {
        const aimZ = (rng() - 0.5) * (PITCH_3D.goalWidth * 0.86);
        const dx = oppGoalX - p.x;
        const dz = aimZ - p.z;
        const power = clamp(0.52 + distGoal / 36 + (rng() - 0.5) * 0.16, 0.38, 0.96);
        const finesse = Math.abs(p.z) > 5.5 && distGoal < 22 && rng() < 0.48;
        executeKick(state, p, dx, dz, power, finesse ? 'finesse_shot' : 'shot', rng);
        p.aiDecisionTimer = 0.5;
        return;
      }

      // Cross from wide advanced area
      if (Math.abs(p.z) > 17 && Math.abs(oppGoalX - p.x) < 26) {
        const boxTarget = state.players.find(
          (m) => m.team === p.team && m.id !== p.id && Math.abs(oppGoalX - m.x) < 20 && Math.abs(m.z) < 12
        );
        if (boxTarget) {
          executeKick(
            state,
            p,
            boxTarget.x + boxTarget.vx * 0.38 - p.x,
            boxTarget.z - p.z,
            0.72,
            'lob_cross',
            rng
          );
          p.aiDecisionTimer = 0.55;
          return;
        }
      }

      // Check pressure from nearest opponent
      let nearestOpp = 20;
      for (const opp of state.players) {
        if (opp.team === p.team || opp.role === 'GK') continue;
        const d = dist2D(p.x, p.z, opp.x, opp.z);
        if (d < nearestOpp) nearestOpp = d;
      }

      const passThreshold =
        clamp((tactics.tempo === 'fast' ? 0.36 : tactics.buildUp === 'short' ? 0.34 : 0.28)+(instruction?.dribbleFrequency==='less'?0.15:instruction?.dribbleFrequency==='more'?-0.13:0)+(role?.possessionDelta??0)*0.05,0.1,0.7);
      const shouldLookForPass =
        p.role === 'DEF' ||
        (distGoal > 26 && (nearestOpp < 3.6 || rng() < passThreshold)) ||
        (distGoal <= 26 && nearestOpp < 2.2 && rng() < 0.35);

      if (shouldLookForPass) {
        // Pick best progressive open teammate (prioritize user player if open!)
        const mates = state.players.filter(
          (m) => m.team === p.team && m.id !== p.id && m.role !== 'GK'
        );
        let bestMate: SimPlayer3D | null = null;
        let bestVal = -Infinity;
        const offsideX = computeOffsideLineX(state, p.team);

        for (const m of mates) {
          const d = dist2D(p.x, p.z, m.x, m.z);
          if (d < 6 || d > 46) continue;
          const isOffside = dir === 1 ? m.x > offsideX + 0.1 : m.x < offsideX - 0.1;
          if (isOffside) continue;

          const progress = (m.x - p.x) * dir;
          if (progress < -4 && nearestOpp > 3.0) continue; // Avoid pointless backward passes
          const userBonus = m.isControlled ? 5.0 : 0;
          const fwdBonus = m.role === 'FWD' ? 6.5 : m.role === 'MID' ? 2.5 : 0;
          const val = progress * (instruction?.passRisk==='risky'?1.8:instruction?.passRisk==='safe'?0.8:1.45) + userBonus + fwdBonus - Math.abs(d - 20) * (instruction?.passRisk==='safe'?0.3:0.14) + rng() * 3.0;
          if (val > bestVal) {
            bestVal = val;
            bestMate = m;
          }
        }

        if (bestMate && (bestVal > 6.5 || nearestOpp < 2.8)) {
          const progress = (bestMate.x - p.x) * dir;
          const isThrough =
            progress > 7 && (bestMate.role === 'FWD' || bestMate.role === 'MID') && rng() < 0.62;
          const d = dist2D(p.x, p.z, bestMate.x, bestMate.z);
          const leadX = bestMate.x + bestMate.vx * (isThrough ? 0.55 : 0.28) + (isThrough ? dir * 5.2 : dir * 1.6);
          const leadZ = bestMate.z + bestMate.vz * 0.25;
          state.lastPassTargetId = bestMate.id;
          executeKick(
            state,
            p,
            leadX - p.x,
            leadZ - p.z,
            clamp(d / 32, 0.35, 0.95),
            isThrough ? 'through_ball' : 'short_pass',
            rng
          );
          p.aiDecisionTimer = 0.45;
          return;
        }
      }
      p.aiDecisionTimer = 0.32 + rng() * 0.2;
    }

    // Drive progressively toward opponent goal while evading closest oncoming defender
    let evadeZ = 0;
    for (const opp of state.players) {
      if (opp.team === p.team || opp.role === 'GK') continue;
      const dxOpp = (opp.x - p.x) * dir;
      const dzOpp = opp.z - p.z;
      if (dxOpp > 0 && dxOpp < 7.5 && Math.abs(dzOpp) < 4.5) {
        evadeZ += dzOpp >= 0 ? -6.5 : 6.5;
      }
    }
    const targetX = oppGoalX - dir * 8;
    const targetZ = clamp(p.z * 0.68 + evadeZ, -22, 22);
    p.aiTargetX = targetX;
    p.aiTargetZ = targetZ;
    p.aiIntent = 'drive_ball';
    const d = dist2D(p.x, p.z, targetX, targetZ) || 1;
    const driveSpeed = 9.4 + (p.pace - 65) * 0.045;
    updatePlayerLocomotion(
      p,
      ((targetX - p.x) / d) * driveSpeed,
      ((targetZ - p.z) / d) * driveSpeed,
      p.stamina > 0.22,
      dt,
      weatherStaminaMul
    );
    if (p.actionTimer <= 0) p.animState = 'dribble';
    return;
  }

  // 3. Off-ball Tactical Positioning & Team Compactness
  const teamHasBall = ballOwner?.team === p.team;
  const oppHasBall = ballOwner !== null && ballOwner.team !== p.team;
  const distToBall = dist2D(p.x, p.z, state.ball.x, state.ball.z);

  // Intended pass receiver sprints actively onto the incoming ball
  if (ballOwner === null && state.lastPassTargetId === p.id) {
    const predX = clamp(state.ball.x + state.ball.vx * 0.35, -PITCH_3D.halfLength + 1, PITCH_3D.halfLength - 1);
    const predZ = clamp(state.ball.z + state.ball.vz * 0.35, -PITCH_3D.halfWidth + 1, PITCH_3D.halfWidth - 1);
    p.aiTargetX = predX;
    p.aiTargetZ = predZ;
    p.aiIntent = 'receive_pass';
    const dx = predX - p.x;
    const dz = predZ - p.z;
    const d = Math.hypot(dx, dz) || 1;
    updatePlayerLocomotion(p, (dx / d) * 10.2, (dz / d) * 10.2, true, dt, weatherStaminaMul);
    return;
  }

  // Press ball or chase loose ball if designated presser (prevents team-wide clumping!)
  if (isPresser && !teamHasBall) {
    const chaseLoose = ballOwner === null;
    p.aiTargetX = chaseLoose ? state.ball.x + state.ball.vx * 0.22 : state.ball.x - dir * 0.7;
    p.aiTargetZ = chaseLoose ? state.ball.z + state.ball.vz * 0.22 : state.ball.z;
    p.aiIntent = chaseLoose ? 'chase_loose' : 'press_ball';

    // Consider standing/sliding tackle if close to opponent ball carrier (dt-scaled)
    if (oppHasBall && distToBall < 2.8 && distToBall > 0.95 && p.tackleCooldown <= 0) {
      const tackleRatePerSec =
        (tactics.pressing === 'high' ? 0.9 : 0.5) * (p.defending / 76)*(instruction?.markTighter?1.18:1)*(instruction?.pressIntensity==='urgent'?1.2:instruction?.pressIntensity==='less'?0.7:1);
      if (rng() < tackleRatePerSec * dt) {
        triggerSlideTackle(state, p, state.ball.x - p.x, state.ball.z - p.z);
        return;
      }
    }

    const dx = p.aiTargetX - p.x;
    const dz = p.aiTargetZ - p.z;
    const d = Math.hypot(dx, dz) || 1;
    const pressSpeed = chaseLoose ? 9.8 : tactics.pressing === 'high' ? 8.8 : 7.6;
    updatePlayerLocomotion(
      p,
      (dx / d) * pressSpeed,
      (dz / d) * pressSpeed,
      chaseLoose || (tactics.pressing === 'high' && distToBall < 14),
      dt,
      weatherStaminaMul
    );
    return;
  }

  // Dynamic Team Block Positioning based on ball position, mentality, defensive line, and possession phase
  const mentalityShift =
    tactics.mentality === 'attacking' ? 9.0 : tactics.mentality === 'defensive' ? -7.0 : 1.5;
  const lineShift =
    tactics.defensiveLine === 'high' ? 8.5 : tactics.defensiveLine === 'deep' ? -6.5 : 0;

  let targetX: number;
  let targetZ = p.homeAnchorZ * 0.78 + state.ball.z * 0.34;

  if (teamHasBall) {
    const offsideX = computeOffsideLineX(state, p.team);
    const maxLegalX =
      dir === 1
        ? Math.min(PITCH_3D.halfLength - 5, offsideX - 0.9)
        : Math.max(-PITCH_3D.halfLength + 5, offsideX + 0.9);

    if (p.role === 'FWD') {
      // Push right up against the opponent's last defensive line for through balls & box finishes
      const desiredAtkX = state.ball.x + dir * 24 + dir * mentalityShift * 0.4;
      targetX = dir === 1 ? Math.min(Math.max(desiredAtkX, 16), maxLegalX) : Math.max(Math.min(desiredAtkX, -16), maxLegalX);
      targetZ = clamp(p.homeAnchorZ * 0.58 + state.ball.z * 0.25, -18, 18);
      p.aiIntent = 'attack_space';
    } else if (p.role === 'MID') {
      // Attacking midfielders/wingers push ahead of ball; holding mids support behind/beside
      const isAdvancedMid = p.slotIndex >= 7;
      const offsetFromBall = isAdvancedMid ? 17 : 5;
      const rawX = state.ball.x + dir * (offsetFromBall + mentalityShift * 0.5);
      targetX = dir === 1 ? Math.min(rawX, maxLegalX - 1.5) : Math.max(rawX, maxLegalX + 1.5);
      p.aiIntent = isAdvancedMid ? 'attack_channel' : 'support_triangle';
    } else {
      // Defenders push up to compress pitch (Hansi Flick high line!)
      targetX = state.ball.x - dir * (16 - lineShift * 0.55);
      p.aiIntent = 'high_line_support';
    }
  } else {
    // Out of possession: compact defensive block relative to ball
    const ballFactor = p.role === 'DEF' ? 0.42 : p.role === 'MID' ? 0.54 : 0.48;
    const defShift = (p.role === 'DEF' ? lineShift : 0) + mentalityShift * 0.5 - 5.5;
    targetX = p.homeAnchorX + state.ball.x * ballFactor + dir * defShift;
    p.aiIntent = 'hold_shape';
  }

  if(duty==='attack'&&teamHasBall)targetX+=dir*2.5;
  if(duty==='defend')targetX-=dir*2.5;
  if(instruction?.positioning==='hold'){targetX=targetX*0.65+p.homeAnchorX*0.35;targetZ=targetZ*0.65+p.homeAnchorZ*0.35;}
  if(instruction?.positioning==='roam')targetZ+=state.ball.z*0.18;
  if(instruction?.widthBehavior==='stay_wider')targetZ*=1.18;
  if(instruction?.widthBehavior==='cut_inside')targetZ*=0.75;
  if(!teamHasBall&&instruction?.markTighter)targetZ=targetZ*0.85+state.ball.z*0.15;
  targetX = clamp(targetX, -PITCH_3D.halfLength + 6, PITCH_3D.halfLength - 6);
  targetZ = clamp(targetZ, -PITCH_3D.halfWidth + 3.5, PITCH_3D.halfWidth - 3.5);
  p.aiTargetX = targetX;
  p.aiTargetZ = targetZ;

  const dx = targetX - p.x;
  const dz = targetZ - p.z;
  const d = Math.hypot(dx, dz);
  if (d > 1.2) {
    const moveSpeed = Math.min(8.6, 3.0 + d * 0.58);
    updatePlayerLocomotion(p, (dx / d) * moveSpeed, (dz / d) * moveSpeed, d > 14, dt, weatherStaminaMul);
  } else {
    updatePlayerLocomotion(p, 0, 0, false, dt, weatherStaminaMul);
    p.facingAngle = Math.atan2(state.ball.z - p.z, state.ball.x - p.x);
  }
}

function handleGoalScored(state: UnifiedMatchState, scoringTeam: TeamSide): void {
  if (scoringTeam === 'home') {
    state.homeGoals++;
    state.netRippleSide = 'away'; // scored into away (+X) net
  } else {
    state.awayGoals++;
    state.netRippleSide = 'home'; // scored into home (-X) net
  }

  state.netRippleTimer = 1.6;
  state.phase = 'goal_celebration';
  state.phaseTimer = 2.6;
  state.hitstopTimer = 0.05;
  state.trauma = 0.52;
  state.crowdExcitement = 1.0;

  const club = scoringTeam === 'home' ? state.homeClub : state.awayClub;
  const scorer = state.players.find((p) => p.id === state.ball.lastTouchPlayerId && p.team === scoringTeam);
  const assister = state.players.find(
    (p) =>
      p.id === state.ball.prevTouchPlayerId &&
      p.team === scoringTeam &&
      p.id !== scorer?.id
  );

  if (scorer) {
    scorer.goals++;
    scorer.animState = 'celebrate';
    scorer.actionTimer = 2.4;
  }
  if (assister) {
    assister.assists++;
  }

  // Celebrations for scoring teammates
  for (const p of state.players) {
    if (p.team === scoringTeam && p.role !== 'GK') {
      p.animState = 'celebrate';
      p.actionTimer = 2.2;
    }
  }

  const minute = Math.max(1, Math.round(state.clockMinute));
  const scorerLabel = scorer ? `${scorer.name} (#${scorer.shirtNumber})` : club.shortName;
  const assistSuffix = assister ? ` · صناعة ${assister.name}` : '';

  state.bannerText = 'هدف!';
  state.bannerSubtext = `${club.name} · ${scorerLabel} (${minute}')${assistSuffix}`;
  state.bannerTeamColor = club.primaryColor;
  state.bannerTimer = 2.5;

  state.scorersSummaryAr.push(`${scorerLabel} (${minute}')`);
  state.events.push({
    minute,
    team: scoringTeam,
    type: 'goal',
    playerName: scorer?.name ?? club.shortName,
    detailAr: `هدف رائع لنادي ${club.name} بتوقيع ${scorerLabel}${assistSuffix}.`,
  });

  // Freeze last 6 seconds into goal replay clip
  if (state.replayBuffer.length > 8) {
    state.lastGoalReplay = state.replayBuffer.map((f) => ({
      ...f,
      players: f.players.map((pl) => ({ ...pl })),
    }));
  }

  state.soundQueue.push({ kind: 'net', x: state.ball.x, intensity: 1 });
  state.soundQueue.push({ kind: 'goal_roar', x: 0, intensity: 1 });
  state.particleQueue.push({
    kind: 'confetti',
    x: state.ball.x,
    y: 1.5,
    z: state.ball.z,
    color: club.primaryColor,
    count: 28,
  });
}

function setupSetPiece(
  state: UnifiedMatchState,
  kind: SetPieceKind,
  team: TeamSide,
  x: number,
  z: number,
  bannerAr: string
): void {
  state.phase = 'set_piece';
  state.setPiece = { kind, team, x, z, timer: 1.1 };
  state.ball.ownerId = null;
  state.ball.x = x;
  state.ball.y = PITCH_3D.ballRadius;
  state.ball.z = z;
  state.ball.vx = 0;
  state.ball.vy = 0;
  state.ball.vz = 0;
  state.ball.spinX = 0;
  state.ball.spinY = 0;
  state.ball.spinZ = 0;
  state.ball.passReleaseTeam = null;
  state.ball.passReleaseEligibleOffsideIds = [];

  const club = team === 'home' ? state.homeClub : state.awayClub;
  state.bannerText = bannerAr;
  state.bannerSubtext = club.name;
  state.bannerTeamColor = club.primaryColor;
  state.bannerTimer = 1.3;

  if (kind === 'corner') {
    if (team === 'home') state.stats.homeCorners++;
    else state.stats.awayCorners++;
  } else if (kind === 'offside') {
    if (team === 'away') state.stats.homeOffsides++;
    else state.stats.awayOffsides++;
    state.soundQueue.push({ kind: 'whistle_short', x, intensity: 0.8 });
  } else if (kind === 'free_kick') {
    state.soundQueue.push({ kind: 'whistle_short', x, intensity: 0.9 });
  }
}

function captureReplayFrame(state: UnifiedMatchState): void {
  const frame: ReplayFrame3D = {
    clockMinute: state.clockMinute,
    ballX: state.ball.x,
    ballY: state.ball.y,
    ballZ: state.ball.z,
    ballVx: state.ball.vx,
    ballVy: state.ball.vy,
    ballVz: state.ball.vz,
    players: state.players.map((p) => ({
      id: p.id,
      x: p.x,
      y: p.y,
      z: p.z,
      facingAngle: p.facingAngle,
      animState: p.animState,
      stridePhase: p.stridePhase,
      diveDirZ: p.diveDirZ,
    })),
  };
  state.replayBuffer.push(frame);
  if (state.replayBuffer.length > REPLAY_MAX_FRAMES) {
    state.replayBuffer.shift();
  }
}

/**
 * Advances the unified 11v11 football simulation by one fixed physics timestep.
 */
export function stepUnifiedMatch(
  state: UnifiedMatchState,
  input: UserInputSnapshot | null,
  dt: number,
  rng: () => number,
  aiControlsUserTeam = false
): void {
  if (state.phase === 'fulltime') return;

  // Decay visual/feedback timers
  state.trauma = Math.max(0, state.trauma - 1.65 * dt);
  state.netRippleTimer = Math.max(0, state.netRippleTimer - dt);
  state.crowdExcitement = Math.max(0.22, state.crowdExcitement - 0.18 * dt);
  if (state.bannerTimer > 0) {
    state.bannerTimer = Math.max(0, state.bannerTimer - dt);
    if (state.bannerTimer === 0) {
      state.bannerText = null;
      state.bannerSubtext = null;
      state.bannerTeamColor = null;
    }
  }
  if (state.activeShoutTimer > 0) {
    state.activeShoutTimer = Math.max(0, state.activeShoutTimer - dt);
    if (state.activeShoutTimer === 0) state.activeShoutAr = null;
  }

  // Hitstop micro-freeze on heavy impacts
  if (state.hitstopTimer > 0) {
    state.hitstopTimer = Math.max(0, state.hitstopTimer - dt);
    return;
  }

  // Record replay frames at 15Hz during active play / celebrations
  state.replayRecordAccum += dt;
  if (state.replayRecordAccum >= 1 / 15) {
    state.replayRecordAccum = 0;
    captureReplayFrame(state);
  }

  // Handle Kickoff brief countdown
  if (state.phase === 'kickoff') {
    state.phaseTimer -= dt;
    if (state.phaseTimer <= 0) {
      state.phase = 'live';
      state.soundQueue.push({ kind: 'whistle_short', x: 0, intensity: 0.9 });
    }
    return;
  }

  // Handle Goal Celebration phase
  if (state.phase === 'goal_celebration') {
    state.phaseTimer -= dt;
    // Gently settle ball inside net
    state.ball.vx *= Math.exp(-3.5 * dt);
    state.ball.vz *= Math.exp(-3.5 * dt);
    state.ball.x += state.ball.vx * dt;
    state.ball.z += state.ball.vz * dt;
    if (state.phaseTimer <= 0) {
      const concedingTeam: TeamSide = state.ball.x > 0 ? 'away' : 'home';
      resetPositionsForKickoff(state, concedingTeam);
      state.phase = 'kickoff';
      state.phaseTimer = 0.45;
    }
    return;
  }

  // Handle Halftime brief break
  if (state.phase === 'halftime') {
    state.phaseTimer -= dt;
    if (state.phaseTimer <= 0) {
      state.half = 2;
      for (const p of state.players) {
        p.stamina = Math.min(1, p.stamina + 0.16);
      }
      resetPositionsForKickoff(state, 'away');
      state.phase = 'kickoff';
      state.phaseTimer = 0.45;
    }
    return;
  }

  // Handle Set Piece quick execution (throw-in, corner, goal kick, free kick, offside)
  if (state.phase === 'set_piece' && state.setPiece) {
    state.setPiece.timer -= dt;
    if (state.setPiece.timer <= 0) {
      const sp = state.setPiece;
      // Place taker at spot and play ball immediately back into live play
      const taker =
        sp.kind === 'goal_kick'
          ? state.players.find((p) => p.team === sp.team && p.role === 'GK')
          : state.players.find((p) => p.team === sp.team && p.role !== 'GK');
      if (taker) {
        taker.x = clamp(sp.x, -PITCH_3D.halfLength + 1, PITCH_3D.halfLength - 1);
        taker.z = clamp(sp.z, -PITCH_3D.halfWidth + 1, PITCH_3D.halfWidth - 1);
        const dir = sp.team === 'home' ? 1 : -1;
        const targetX = sp.kind === 'corner' ? sp.x - dir * 9 : sp.x + dir * 16;
        const targetZ = sp.kind === 'corner' ? 0 : clamp(sp.z * 0.4, -15, 15);
        executeKick(
          state,
          taker,
          targetX - taker.x,
          targetZ - taker.z,
          sp.kind === 'corner' || sp.kind === 'goal_kick' ? 0.72 : 0.48,
          sp.kind === 'corner' || sp.kind === 'goal_kick' ? 'lob_cross' : 'short_pass',
          rng
        );
      }
      state.setPiece = null;
      state.phase = 'live';
    }
    return;
  }

  // Advance Match Clock
  state.elapsedSeconds += dt;
  const totalGameMinutes = 90 + state.stoppageMinutes;
  state.clockMinute = (state.elapsedSeconds / state.matchDurationSeconds) * totalGameMinutes;

  if (state.half === 1 && state.clockMinute >= 45) {
    state.phase = 'halftime';
    state.phaseTimer = 1.8;
    state.bannerText = 'نهاية الشوط الأول';
    state.bannerSubtext = `${state.homeClub.shortName} ${state.homeGoals} - ${state.awayGoals} ${state.awayClub.shortName}`;
    state.bannerTeamColor = '#10B981';
    state.bannerTimer = 1.7;
    state.soundQueue.push({ kind: 'whistle_long', x: 0, intensity: 1 });
    return;
  }

  if (state.elapsedSeconds >= state.matchDurationSeconds) {
    state.clockMinute = totalGameMinutes;
    state.phase = 'fulltime';
    state.soundQueue.push({ kind: 'whistle_long', x: 0, intensity: 1 });
    return;
  }

  // Handle manual player switch input
  if (input && input.switchPlayerPressed && !aiControlsUserTeam) {
    switchControlledPlayer(state, input.moveX, input.moveZ);
  }

  const wp = getWeatherPhysics(state.weather);
  const ballOwner = state.players.find((p) => p.id === state.ball.ownerId) ?? null;

  // Possession tracking
  if (ballOwner?.team === 'home') state.stats.homePossessionTicks++;
  else if (ballOwner?.team === 'away') state.stats.awayPossessionTicks++;

  // Select up to 2 pressers per team (closest to ball) so team doesn't clump blindly
  const pressers = new Set<string>();
  for (const side of ['home', 'away'] as const) {
    const tactics = side === 'home' ? state.homeTactics : state.awayTactics;
    const maxPressers = tactics.pressing === 'high' ? 2 : 1;
    const candidates = state.players
      .filter((p) => p.team === side && p.role !== 'GK' && (!p.isControlled || aiControlsUserTeam))
      .map((p) => ({ id: p.id, d: dist2D(p.x,p.z,state.ball.x,state.ball.z)*(p.tacticalAssignment?.instructions?.pressIntensity==='urgent'?0.8:p.tacticalAssignment?.instructions?.pressIntensity==='less'?1.4:1) - (p.tacticalAssignment?TACTICAL_ROLES_BY_ID[p.tacticalAssignment.roleId]?.pressDelta??0:0) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, maxPressers);
    candidates.forEach((c) => pressers.add(c.id));
  }

  // Update all 22 players
  for (const p of state.players) {
    p.kickCooldown = Math.max(0, p.kickCooldown - dt);
    p.tackleCooldown = Math.max(0, p.tackleCooldown - dt);
    p.skillCooldown = Math.max(0, (p.skillCooldown ?? 0) - dt);
    p.stunTimer = Math.max(0, p.stunTimer - dt);
    p.actionTimer = Math.max(0, p.actionTimer - dt);
    p.moraleBoost = Math.max(0, p.moraleBoost - 0.004 * dt);

    if (p.stunTimer > 0) {
      p.animState = 'stunned';
      p.vx *= Math.exp(-7 * dt);
      p.vz *= Math.exp(-7 * dt);
      p.x = clamp(p.x + p.vx * dt, -PITCH_3D.halfLength + 0.5, PITCH_3D.halfLength - 0.5);
      p.z = clamp(p.z + p.vz * dt, -PITCH_3D.halfWidth + 0.5, PITCH_3D.halfWidth - 0.5);
      continue;
    }

    if (p.tackleTimer > 0) {
      p.tackleTimer = Math.max(0, p.tackleTimer - dt);
      const slideSpeed = 10.6;
      p.vx = p.tackleDirX * slideSpeed;
      p.vz = p.tackleDirZ * slideSpeed;
      p.x = clamp(p.x + p.vx * dt, -PITCH_3D.halfLength + 0.5, PITCH_3D.halfLength - 0.5);
      p.z = clamp(p.z + p.vz * dt, -PITCH_3D.halfWidth + 0.5, PITCH_3D.halfWidth - 0.5);
      continue;
    }

    if (p.isControlled && input && !aiControlsUserTeam) {
      updateUserControlledPlayer(state, p, input, dt, rng, wp.staminaDrainMul);
    } else {
      updateAIPlayer(state, p, dt, pressers.has(p.id), ballOwner, rng, wp.staminaDrainMul);
    }
  }

  // Soft player-to-player collision separation (prevents body interpenetration)
  for (let i = 0; i < state.players.length; i++) {
    for (let j = i + 1; j < state.players.length; j++) {
      const a = state.players[i];
      const b = state.players[j];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const d = Math.hypot(dx, dz);
      const minD = 0.92;
      if (d < minD && d > 1e-4) {
        const push = (minD - d) * 0.5;
        const nx = dx / d;
        const nz = dz / d;
        a.x -= nx * push;
        a.z -= nz * push;
        b.x += nx * push;
        b.z += nz * push;
      }
    }
  }

  // Update Ball & Interactions
  const owner = state.players.find((p) => p.id === state.ball.ownerId) ?? null;

  if (owner) {
    // Dribble touch ahead of carrier's feet (never rigidly glued — smooth spring follow)
    const lead = 0.68 + Math.hypot(owner.vx, owner.vz) * 0.04;
    const tx = owner.x + Math.cos(owner.facingAngle) * lead;
    const tz = owner.z + Math.sin(owner.facingAngle) * lead;
    const follow = 1 - Math.exp(-18 * dt);
    state.ball.x += (tx - state.ball.x) * follow;
    state.ball.z += (tz - state.ball.z) * follow;
    state.ball.y = PITCH_3D.ballRadius;
    state.ball.vx = owner.vx;
    state.ball.vy = 0;
    state.ball.vz = owner.vz;

    // Tackles & challenges from opposing players
    for (const opp of state.players) {
      if (opp.team === owner.team || opp.stunTimer > 0 || opp.kickCooldown > 0) continue;
      const d = dist2D(opp.x, opp.z, state.ball.x, state.ball.z);
      const reach = opp.tackleTimer > 0 ? 1.55 : 0.92;
      if (d < reach) {
        const isSlide = opp.tackleTimer > 0;
        const winChance = isSlide
          ? clamp((2.6 + (opp.defending - owner.dribbling) * 0.045) * dt, 0.08, 0.65)
          : clamp((1.35 + (opp.defending - owner.dribbling) * 0.032) * dt, 0.015, 0.14);

        if (rng() < winChance) {
          // Check mistimed slide tackle from behind -> Referee Foul / Yellow Card
          const tackleFromBehind =
            isSlide &&
            Math.cos(opp.facingAngle) * Math.cos(owner.facingAngle) +
              Math.sin(opp.facingAngle) * Math.sin(owner.facingAngle) >
              0.55;
          if (tackleFromBehind && rng() < 0.24) {
            if (opp.team === 'home') state.stats.homeFouls++;
            else state.stats.awayFouls++;
            const carded=rng()<0.42?issueMatchCard(state,opp.id,rng()<0.08?'red':'yellow'):null;
            setupSetPiece(
              state,
              'free_kick',
              owner.team,
              owner.x,
              owner.z,
              carded==='red'?'خطأ وطرد!':carded==='yellow'?'خطأ وبطاقة صفراء!':'ركلة حرة مباشرة'
            );
            return;
          }

          // Clean tackle won!
          if (opp.team === 'home') state.stats.homeTacklesWon++;
          else state.stats.awayTacklesWon++;
          owner.stunTimer = isSlide ? 0.55 : 0.25;
          state.ball.ownerId = opp.id;
          state.ball.prevTouchPlayerId = state.ball.lastTouchPlayerId;
          state.ball.prevTouchTeam = state.ball.lastTouchTeam;
          state.ball.lastTouchPlayerId = opp.id;
          state.ball.lastTouchTeam = opp.team;
          opp.aiDecisionTimer = 0.28;

          // Auto-switch user control to user player who won the ball
          if (opp.team === state.userTeam && opp.role !== 'GK' && !aiControlsUserTeam) {
            for (const pl of state.players) {
              if (pl.team === state.userTeam) pl.isControlled = pl.id === opp.id;
            }
          }

          if (isSlide) {
            state.hitstopTimer = 0.032;
            state.trauma = Math.min(1, state.trauma + 0.22);
            state.particleQueue.push({
              kind: 'turf',
              x: state.ball.x,
              y: 0.15,
              z: state.ball.z,
              color: '#84CC16',
              count: 10,
            });
          }
          break;
        }
      }
    }
    return;
  }

  // Free Ball Physics Step
  const phys = stepBallPhysics3D(state.ball, dt, state.weather);

  if (phys.hitPost || phys.hitCrossbar) {
    state.soundQueue.push({ kind: 'post', x: state.ball.x, intensity: 1 });
    state.soundQueue.push({ kind: 'crowd_oooh', x: state.ball.x, intensity: 0.9 });
    state.hitstopTimer = 0.04;
    state.trauma = Math.min(1, state.trauma + 0.36);
    state.crowdExcitement = Math.min(1, state.crowdExcitement + 0.45);
    state.particleQueue.push({
      kind: 'post_spark',
      x: state.ball.x,
      y: state.ball.y,
      z: state.ball.z,
      color: '#FDE047',
      count: 14,
    });
  }

  if (phys.goalScored) {
    handleGoalScored(state, phys.goalScored);
    return;
  }

  if (phys.outOfBounds) {
    const lastTeam = state.ball.lastTouchTeam ?? 'home';
    const otherTeam: TeamSide = lastTeam === 'home' ? 'away' : 'home';
    if (phys.outOfBounds.side === 'touchline') {
      setupSetPiece(
        state,
        'throw_in',
        otherTeam,
        phys.outOfBounds.x,
        phys.outOfBounds.z,
        'رمية تماس'
      );
    } else {
      // Endline: if defending team touched last -> Corner kick, else Goal kick
      const attackingEnd = phys.outOfBounds.x > 0 ? 'home' : 'away';
      if (lastTeam !== attackingEnd) {
        const cornerZ = phys.outOfBounds.z >= 0 ? PITCH_3D.halfWidth - 0.6 : -PITCH_3D.halfWidth + 0.6;
        const cornerX = phys.outOfBounds.x > 0 ? PITCH_3D.halfLength - 0.6 : -PITCH_3D.halfLength + 0.6;
        setupSetPiece(state, 'corner', attackingEnd, cornerX, cornerZ, 'ركلة ركنية');
      } else {
        const gkX = phys.outOfBounds.x > 0 ? PITCH_3D.halfLength - 5.5 : -PITCH_3D.halfLength + 5.5;
        setupSetPiece(state, 'goal_kick', lastTeam === 'home' ? 'away' : 'home', gkX, 0, 'ضربة مرمى');
      }
    }
    return;
  }

  // Free ball pickup, pass reception, offside check & goalkeeper diving saves
  const ballSpeed = Math.hypot(state.ball.vx, state.ball.vy, state.ball.vz);
  for (const p of state.players) {
    if (p.kickCooldown > 0 || p.stunTimer > 0) continue;
    const reachY = p.role === 'GK' ? 2.55 : p.heightM + 0.35;
    if (state.ball.y > reachY) continue;

    const pickupRadius = p.role === 'GK' ? 1.85 : 1.05;
    const d = dist2D(p.x, p.z, state.ball.x, state.ball.z);
    if (d > pickupRadius) continue;

    // Goalkeeper diving shot-stop logic
    if (p.role === 'GK' && ballSpeed > 13.5 && state.ball.lastTouchTeam !== p.team) {
      const saveChance = clamp(
        0.44 + (p.goalkeeping - 65) * 0.011 - (ballSpeed - 20) * 0.015,
        0.22,
        0.78
      );
      p.animState = 'dive';
      p.diveDirZ = state.ball.z >= p.z ? 1 : -1;
      p.actionTimer = 0.52;

      if (rng() < saveChance) {
        if (p.team === 'home') state.stats.homeSaves++;
        else state.stats.awaySaves++;
        const clearDirX = p.team === 'home' ? 1 : -1;
        const clearDirZ = state.ball.z >= 0 ? 0.65 : -0.65;
        const nLen = Math.hypot(clearDirX, clearDirZ);
        state.ball.vx = (clearDirX / nLen) * 11.5;
        state.ball.vz = (clearDirZ / nLen) * 11.5;
        state.ball.vy = 3.2;
        p.kickCooldown = 0.45;
        state.trauma = Math.min(1, state.trauma + 0.2);
        state.crowdExcitement = Math.min(1, state.crowdExcitement + 0.4);
        state.soundQueue.push({ kind: 'save', x: p.x, intensity: 0.9 });
        state.soundQueue.push({ kind: 'crowd_oooh', x: p.x, intensity: 0.7 });
        state.particleQueue.push({
          kind: 'save_burst',
          x: state.ball.x,
          y: state.ball.y,
          z: state.ball.z,
          color: '#38BDF8',
          count: 10,
        });
        state.events.push({
          minute: Math.max(1, Math.round(state.clockMinute)),
          team: p.team,
          type: 'save',
          playerName: p.name,
          detailAr: `تصدي حاسم من الحارس ${p.name}!`,
        });
        return;
      }
      // Shot beat the keeper
      p.kickCooldown = 0.35;
      continue;
    }

    // Offside Referee Check (evaluated from exact pass release moment!)
    if (
      state.ball.passReleaseTeam === p.team &&
      state.ball.passReleaseEligibleOffsideIds.includes(p.id)
    ) {
      const oppTeam: TeamSide = p.team === 'home' ? 'away' : 'home';
      setupSetPiece(state, 'offside', oppTeam, p.x, p.z, 'تسلل!');
      return;
    }

    // Completed pass credit
    if (state.ball.passReleaseTeam === p.team && state.ball.lastTouchPlayerId !== p.id) {
      if (p.team === 'home') state.stats.homePassesCompleted++;
      else state.stats.awayPassesCompleted++;
    }

    // Take control of ball
    state.ball.ownerId = p.id;
    state.ball.passReleaseTeam = null;
    state.ball.passReleaseEligibleOffsideIds = [];
    if (state.ball.lastTouchPlayerId !== p.id) {
      state.ball.prevTouchPlayerId = state.ball.lastTouchPlayerId;
      state.ball.prevTouchTeam = state.ball.lastTouchTeam;
    }
    state.ball.lastTouchPlayerId = p.id;
    state.ball.lastTouchTeam = p.team;
    p.aiDecisionTimer = p.role === 'GK' ? 0.55 : 0.25;

    // Auto-switch control to receiving user teammate
    if (p.team === state.userTeam && p.role !== 'GK' && !aiControlsUserTeam) {
      for (const pl of state.players) {
        if (pl.team === state.userTeam) pl.isControlled = pl.id === p.id;
      }
    }
    break;
  }
}

export function buildMatchCompletionPayload(state: UnifiedMatchState): Match3DCompletionPayload {
  const totalPoss = Math.max(1, state.stats.homePossessionTicks + state.stats.awayPossessionTicks);
  const homePoss = clamp(Math.round((state.stats.homePossessionTicks / totalPoss) * 100), 25, 75);
  const awayPoss = 100 - homePoss;

  const homePassAcc =
    state.stats.homePassesAttempted > 0
      ? clamp(Math.round((state.stats.homePassesCompleted / state.stats.homePassesAttempted) * 100), 55, 96)
      : 82;
  const awayPassAcc =
    state.stats.awayPassesAttempted > 0
      ? clamp(Math.round((state.stats.awayPassesCompleted / state.stats.awayPassesAttempted) * 100), 55, 96)
      : 79;

  const stats: DetailedMatchStats = {
    homePossession: homePoss,
    awayPossession: awayPoss,
    homeShots: Math.max(state.homeGoals, state.stats.homeShots),
    awayShots: Math.max(state.awayGoals, state.stats.awayShots),
    homeShotsOnTarget: Math.max(state.homeGoals, state.stats.homeShotsOnTarget),
    awayShotsOnTarget: Math.max(state.awayGoals, state.stats.awayShotsOnTarget),
    homeBigChances: Math.max(state.homeGoals, state.stats.homeBigChances),
    awayBigChances: Math.max(state.awayGoals, state.stats.awayBigChances),
    homePassAccuracy: homePassAcc,
    awayPassAccuracy: awayPassAcc,
    homeXG: Number(Math.max(state.homeGoals * 0.45, state.stats.homeXG).toFixed(2)),
    awayXG: Number(Math.max(state.awayGoals * 0.45, state.stats.awayXG).toFixed(2)),
    homeCorners: state.stats.homeCorners,
    awayCorners: state.stats.awayCorners,
    homePPDA: Number(clamp(12.5 - (state.homeTactics.pressing === 'high' ? 3.5 : 0), 6.2, 16.5).toFixed(1)),
    awayPPDA: Number(clamp(12.5 - (state.awayTactics.pressing === 'high' ? 3.5 : 0), 6.2, 16.5).toFixed(1)),
    homeFieldTilt: clamp(homePoss + (state.stats.homeShots - state.stats.awayShots) * 2, 20, 82),
    awayFieldTilt: 100 - clamp(homePoss + (state.stats.homeShots - state.stats.awayShots) * 2, 20, 82),
    homeProgressivePasses: Math.round(state.stats.homePassesCompleted * 0.35),
    awayProgressivePasses: Math.round(state.stats.awayPassesCompleted * 0.35),
    homeHighTurnovers: state.stats.homeTacklesWon,
    awayHighTurnovers: state.stats.awayTacklesWon,
  };

  const myGoals = state.userTeam === 'home' ? state.homeGoals : state.awayGoals;
  const oppGoals = state.userTeam === 'home' ? state.awayGoals : state.homeGoals;
  const gd = myGoals - oppGoals;
  const myPoss = state.userTeam === 'home' ? homePoss : awayPoss;
  const rating = clamp(
    Number((6.5 + gd * 0.72 + (myPoss - 50) * 0.02 + state.subsUsed * 0.1).toFixed(1)),
    4.5,
    10.0
  );

  const userScorers: Array<{ playerId: string; playerName: string; isAssist?: boolean }> = [];
  for (const p of [...(state.departedPlayers??[]),...state.players]) {
    if (p.team !== state.userTeam || !p.squadId) continue;
    for (let g = 0; g < p.goals; g++) {
      userScorers.push({ playerId: p.squadId, playerName: p.name });
    }
    for (let a = 0; a < p.assists; a++) {
      userScorers.push({ playerId: p.squadId, playerName: p.name, isAssist: true });
    }
  }

  const events =
    state.events.length > 0
      ? state.events
      : [
          {
            minute: 90,
            team: state.userTeam,
            type: 'tactic' as const,
            playerName: 'صافرة النهاية',
            detailAr: `انتهت المواجهة بنتيجة ${state.homeGoals} - ${state.awayGoals}.`,
          },
        ];

  return {
    homeGoals: state.homeGoals,
    awayGoals: state.awayGoals,
    matchRating: rating,
    stats,
    events,
    scorersSummaryAr: state.scorersSummaryAr,
    userScorers,
  };
}

/**
 * Headless batch simulator for statistical realism & calibration testing (Section 38).
 */
export function runHeadlessMatchBatch(params: {
  homeClub: Club;
  awayClub: Club;
  matches: number;
  matchDurationSeconds?: number;
  baseSeed?: number;
}): {
  homeWins: number;
  draws: number;
  awayWins: number;
  avgTotalGoals: number;
  avgTotalShots: number;
  avgHomePossession: number;
} {
  let homeWins = 0;
  let draws = 0;
  let awayWins = 0;
  let totalGoals = 0;
  let totalShots = 0;
  let totalHomePoss = 0;

  const duration = params.matchDurationSeconds ?? 45;
  const stepDt = 1 / 30; // 30Hz headless physics step for rapid calibration

  for (let m = 0; m < params.matches; m++) {
    const seed = (params.baseSeed ?? 9001) + m * 7919;
    const rng = createRng(seed);
    const st = createUnifiedMatchState({
      homeClub: params.homeClub,
      awayClub: params.awayClub,
      userClubId: params.homeClub.id,
      matchDurationSeconds: duration,
      seed,
    });

    let guard = 0;
    while (st.phase !== 'fulltime' && guard < 4000) {
      stepUnifiedMatch(st, null, stepDt, rng, true);
      st.soundQueue.length = 0;
      st.particleQueue.length = 0;
      guard++;
    }

    const payload = buildMatchCompletionPayload(st);
    if (payload.homeGoals > payload.awayGoals) homeWins++;
    else if (payload.homeGoals === payload.awayGoals) draws++;
    else awayWins++;

    totalGoals += payload.homeGoals + payload.awayGoals;
    totalShots += payload.stats.homeShots + payload.stats.awayShots;
    totalHomePoss += payload.stats.homePossession;
  }

  return {
    homeWins,
    draws,
    awayWins,
    avgTotalGoals: Number((totalGoals / Math.max(1, params.matches)).toFixed(2)),
    avgTotalShots: Number((totalShots / Math.max(1, params.matches)).toFixed(2)),
    avgHomePossession: Number((totalHomePoss / Math.max(1, params.matches)).toFixed(1)),
  };
}
