import {
  AdvancedTacticsState,
  FormationId,
  Match3DDifficulty,
  Match3DWeatherId,
  PlayerRole,
  SquadPlayer,
  TacticalSetup,
} from '../types/career';
import {
  derivePlayerDetailedAttributes,
  getFormationMeta,
} from './tacticsAndDevEngine';

// FIFA-proportioned 3D Football Pitch in meters (X = length -52.5..+52.5, Z = width -34..+34, Y = height >= 0)
export const PITCH_HALF_LENGTH = 52.5; // 105m total
export const PITCH_HALF_WIDTH = 34.0; // 68m total
export const GOAL_HALF_WIDTH = 3.66; // 7.32m FIFA goal width
export const GOAL_HEIGHT = 2.44; // 2.44m FIFA crossbar height
export const GOAL_DEPTH = 2.4;
export const BALL_RADIUS = 0.22;
export const GRAVITY = 9.81;

export type TeamSide = 'home' | 'away';

export interface Ball3DState {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  spinX: number; // topspin / backspin (rad/s)
  spinY: number; // sidespin / Magnus curve (rad/s)
  ownerId: string | null;
  lastTouchTeam: TeamSide | null;
  lastTouchPlayerId: string | null;
  lastTouchPlayerName: string | null;
  lastPasserId: string | null;
  lastPasserName: string | null;
  lastPassTeam: TeamSide | null;
}

export interface Player3DState {
  id: string;
  name: string;
  shirtNumber: number;
  team: TeamSide;
  role: PlayerRole;
  slotIndex: number;
  x: number;
  z: number;
  vx: number;
  vz: number;
  facing: number; // radians in XZ plane
  homeX: number; // tactical anchor in pitch coords
  homeZ: number;
  stamina: number; // 0..100
  ca: number;
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  tacticalIQ: number;
  yellowCards: number;
  redCard: boolean;
  isCaptain: boolean;
  animPhase: number;
  tackleCooldown: number;
  stunTimer: number;
  diveTimer: number;
  diveDirZ: number;
  kickTimer: number;
}

export interface BallBoundaryEvent {
  type: 'none' | 'goal_home' | 'goal_away' | 'corner' | 'goal_kick' | 'throw_in';
  awardedTo?: TeamSide;
  restartX?: number;
  restartZ?: number;
  hitPost?: boolean;
}

export interface DifficultyProfile {
  aiReactionSpeed: number;
  aiPassAccuracy: number;
  aiPressDistance: number;
  aiShotPrecision: number;
  gkReflexBonus: number;
}

export const DIFFICULTY_PROFILES: Record<Match3DDifficulty, DifficultyProfile> = {
  beginner: { aiReactionSpeed: 0.65, aiPassAccuracy: 0.72, aiPressDistance: 12, aiShotPrecision: 0.58, gkReflexBonus: 0.75 },
  amateur: { aiReactionSpeed: 0.78, aiPassAccuracy: 0.78, aiPressDistance: 14, aiShotPrecision: 0.68, gkReflexBonus: 0.85 },
  professional: { aiReactionSpeed: 0.9, aiPassAccuracy: 0.85, aiPressDistance: 16, aiShotPrecision: 0.78, gkReflexBonus: 0.96 },
  world_class: { aiReactionSpeed: 1.0, aiPassAccuracy: 0.9, aiPressDistance: 18, aiShotPrecision: 0.85, gkReflexBonus: 1.05 },
  legendary: { aiReactionSpeed: 1.08, aiPassAccuracy: 0.94, aiPressDistance: 20, aiShotPrecision: 0.9, gkReflexBonus: 1.12 },
  ultimate: { aiReactionSpeed: 1.14, aiPassAccuracy: 0.96, aiPressDistance: 22, aiShotPrecision: 0.94, gkReflexBonus: 1.18 },
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Pure 3D Football Ball Physics Step:
 * - True gravity (-9.81 m/s^2)
 * - Magnus curve from spinY & topspin/backspin from spinX
 * - Air drag + ground turf friction (modified by wet rain weather)
 * - Elastic turf bounce restitution
 * - 3D Goalpost, Crossbar, and Net collisions
 * - Accurate FIFA Goal / Corner / Goal Kick / Throw-in boundary detection
 */
export function stepBall3D(
  ball: Ball3DState,
  dt: number,
  weather: Match3DWeatherId
): BallBoundaryEvent {
  if (ball.ownerId !== null) {
    return { type: 'none' };
  }

  const isRain = weather === 'rain';
  const airDrag = isRain ? 0.992 : 0.995;
  const turfFriction = isRain ? 0.968 : 0.952; // Wet pitch skids faster!
  const bounceRestitution = isRain ? 0.52 : 0.62;

  // Apply Magnus force (cross-product approximation in horizontal plane + lift)
  const speedXZ = Math.hypot(ball.vx, ball.vz);
  if (speedXZ > 1.5 && Math.abs(ball.spinY) > 0.05) {
    const nx = -ball.vz / speedXZ;
    const nz = ball.vx / speedXZ;
    const magnusAccel = clamp(ball.spinY * speedXZ * 0.055, -14, 14);
    ball.vx += nx * magnusAccel * dt;
    ball.vz += nz * magnusAccel * dt;
  }

  // Gravity & vertical spin dip
  const dipAccel = ball.y > BALL_RADIUS + 0.05 ? ball.spinX * 0.35 : 0;
  ball.vy -= (GRAVITY + dipAccel) * dt;

  // Integrate position
  const prevX = ball.x;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;

  // Air drag
  const dragScale = Math.pow(airDrag, dt * 60);
  ball.vx *= dragScale;
  ball.vy *= dragScale;
  ball.vz *= dragScale;
  ball.spinX *= Math.pow(0.985, dt * 60);
  ball.spinY *= Math.pow(0.985, dt * 60);

  // Ground collision & turf friction
  if (ball.y <= BALL_RADIUS) {
    ball.y = BALL_RADIUS;
    if (ball.vy < -1.1) {
      ball.vy = -ball.vy * bounceRestitution;
    } else {
      ball.vy = 0;
    }
    const groundScale = Math.pow(turfFriction, dt * 60);
    ball.vx *= groundScale;
    ball.vz *= groundScale;
    if (Math.hypot(ball.vx, ball.vz) < 0.08 && ball.vy === 0) {
      ball.vx = 0;
      ball.vz = 0;
    }
  }

  // Goalpost & Crossbar physical collisions at both ends (+/- PITCH_HALF_LENGTH)
  let hitPost = false;
  for (const goalSign of [-1, 1] as const) {
    const goalX = goalSign * PITCH_HALF_LENGTH;
    if (Math.abs(ball.x - goalX) < BALL_RADIUS + 0.16) {
      // Left & right vertical posts
      for (const postSign of [-1, 1] as const) {
        const postZ = postSign * GOAL_HALF_WIDTH;
        const distPost = Math.hypot(ball.x - goalX, ball.z - postZ);
        if (distPost < BALL_RADIUS + 0.14 && ball.y <= GOAL_HEIGHT + BALL_RADIUS) {
          const nx = (ball.x - goalX) / Math.max(0.001, distPost);
          const nz = (ball.z - postZ) / Math.max(0.001, distPost);
          const dot = ball.vx * nx + ball.vz * nz;
          if (dot < 0) {
            ball.vx = (ball.vx - 2 * dot * nx) * 0.72;
            ball.vz = (ball.vz - 2 * dot * nz) * 0.72;
            ball.x = goalX + nx * (BALL_RADIUS + 0.16);
            ball.z = postZ + nz * (BALL_RADIUS + 0.16);
            hitPost = true;
          }
        }
      }
      // Horizontal crossbar
      if (Math.abs(ball.z) <= GOAL_HALF_WIDTH && Math.abs(ball.y - GOAL_HEIGHT) < BALL_RADIUS + 0.14) {
        ball.vx = -ball.vx * 0.65;
        ball.vy = Math.abs(ball.vy) * 0.55 + 2.2;
        ball.x = goalX - goalSign * (BALL_RADIUS + 0.16);
        hitPost = true;
      }
    }
  }

  // Check Goal Scored (Home attacks +X goal, Away attacks -X goal)
  if (ball.x > PITCH_HALF_LENGTH + BALL_RADIUS * 0.45 && prevX <= PITCH_HALF_LENGTH + 1.5) {
    if (Math.abs(ball.z) < GOAL_HALF_WIDTH - BALL_RADIUS * 0.5 && ball.y < GOAL_HEIGHT - BALL_RADIUS * 0.35) {
      // Slow ball inside net
      ball.vx *= 0.25;
      ball.vz *= 0.35;
      ball.x = clamp(ball.x, PITCH_HALF_LENGTH + 0.3, PITCH_HALF_LENGTH + GOAL_DEPTH - 0.3);
      return { type: 'goal_home', hitPost };
    }
    // Goal line crossed outside goal mouth -> Corner or Goal Kick
    const defenderTouched = ball.lastTouchTeam === 'away';
    return defenderTouched
      ? {
          type: 'corner',
          awardedTo: 'home',
          restartX: PITCH_HALF_LENGTH - 0.5,
          restartZ: ball.z >= 0 ? PITCH_HALF_WIDTH - 0.5 : -(PITCH_HALF_WIDTH - 0.5),
          hitPost,
        }
      : {
          type: 'goal_kick',
          awardedTo: 'away',
          restartX: PITCH_HALF_LENGTH - 5.5,
          restartZ: clamp(ball.z, -8, 8),
          hitPost,
        };
  }

  if (ball.x < -(PITCH_HALF_LENGTH + BALL_RADIUS * 0.45) && prevX >= -(PITCH_HALF_LENGTH + 1.5)) {
    if (Math.abs(ball.z) < GOAL_HALF_WIDTH - BALL_RADIUS * 0.5 && ball.y < GOAL_HEIGHT - BALL_RADIUS * 0.35) {
      ball.vx *= 0.25;
      ball.vz *= 0.35;
      ball.x = clamp(ball.x, -(PITCH_HALF_LENGTH + GOAL_DEPTH - 0.3), -(PITCH_HALF_LENGTH + 0.3));
      return { type: 'goal_away', hitPost };
    }
    const defenderTouched = ball.lastTouchTeam === 'home';
    return defenderTouched
      ? {
          type: 'corner',
          awardedTo: 'away',
          restartX: -(PITCH_HALF_LENGTH - 0.5),
          restartZ: ball.z >= 0 ? PITCH_HALF_WIDTH - 0.5 : -(PITCH_HALF_WIDTH - 0.5),
          hitPost,
        }
      : {
          type: 'goal_kick',
          awardedTo: 'home',
          restartX: -(PITCH_HALF_LENGTH - 5.5),
          restartZ: clamp(ball.z, -8, 8),
          hitPost,
        };
  }

  // Sidelines -> Throw-in
  if (Math.abs(ball.z) > PITCH_HALF_WIDTH + BALL_RADIUS) {
    const awardedTo: TeamSide = ball.lastTouchTeam === 'home' ? 'away' : 'home';
    return {
      type: 'throw_in',
      awardedTo,
      restartX: clamp(ball.x, -(PITCH_HALF_LENGTH - 2), PITCH_HALF_LENGTH - 2),
      restartZ: Math.sign(ball.z) * (PITCH_HALF_WIDTH - 0.6),
      hitPost,
    };
  }

  return { type: 'none', hitPost };
}

/**
 * Maps a 2D tactical formation slot (x: 0..100 width, y: 0..100 own-goal-bottom -> opp-goal-top)
 * into FIFA 3D pitch coordinates in meters:
 * - Home defends -X (-52.5), attacks +X (+52.5)
 * - Away defends +X (+52.5), attacks -X (-52.5)
 */
export function formationSlotToPitchCoords(
  slotX: number,
  slotY: number,
  team: TeamSide,
  inPossession: boolean,
  tactics?: TacticalSetup
): { x: number; z: number } {
  // Base horizontal spread (slotY: 90=GK -> -48m, 15=ST -> +16m in base shape)
  let baseX = ((90 - slotY) / 90) * 68 - 48; // -48..+20
  let baseZ = ((slotX - 50) / 50) * (PITCH_HALF_WIDTH - 5.5);

  if (tactics) {
    const lineShift =
      tactics.defensiveLine === 'high' ? 6.5 : tactics.defensiveLine === 'deep' ? -6.5 : 0;
    const mentalityShift =
      tactics.mentality === 'attacking' ? 5.5 : tactics.mentality === 'defensive' ? -5.0 : 0;
    if (slotY < 86) {
      baseX += lineShift + mentalityShift + (inPossession ? 8.5 : -5.5);
    } else {
      // Sweeper keeper steps up slightly with high line
      baseX = tactics.defensiveLine === 'high' ? -45.5 : -49.5;
    }
  } else if (slotY < 86) {
    baseX += inPossession ? 7.5 : -4.5;
  }

  baseX = clamp(baseX, -(PITCH_HALF_LENGTH - 2.2), PITCH_HALF_LENGTH - 8);
  baseZ = clamp(baseZ, -(PITCH_HALF_WIDTH - 3), PITCH_HALF_WIDTH - 3);

  if (team === 'away') {
    return { x: -baseX, z: -baseZ };
  }
  return { x: baseX, z: baseZ };
}

/**
 * Builds 11 authentic 3D player entities for a team from real SquadPlayer data & 18-formation setup.
 */
export function buildTeamPlayers3D(
  team: TeamSide,
  squad: SquadPlayer[],
  formation: FormationId,
  tactics?: TacticalSetup,
  advancedTactics?: AdvancedTacticsState
): Player3DState[] {
  const meta = getFormationMeta(formation);
  const starters = squad.filter((p) => p.isStarter && p.injuredRounds === 0);
  const pool =
    starters.length >= 11
      ? starters.slice(0, 11)
      : [...starters, ...squad.filter((p) => !p.isStarter && p.injuredRounds === 0)].slice(0, 11);

  const used = new Set<string>();
  return meta.slots.map((tpl, idx) => {
    const slotCfg = advancedTactics?.slots?.[idx];
    let p = slotCfg?.playerId ? squad.find((sp) => sp.id === slotCfg.playerId && !used.has(sp.id)) : undefined;
    if (!p) {
      p = pool.find((sp) => sp.role === tpl.role && !used.has(sp.id)) ?? pool.find((sp) => !used.has(sp.id)) ?? squad[idx % Math.max(1, squad.length)];
    }
    if (p) used.add(p.id);

    const attrs = p
      ? derivePlayerDetailedAttributes(p)
      : { pace: 72, shooting: 70, passing: 72, dribbling: 70, defending: 70, physical: 72, tacticalIQ: 72, mentality: 72 };

    const sx = slotCfg?.customX ?? tpl.x;
    const sy = slotCfg?.customY ?? tpl.y;
    const anchor = formationSlotToPitchCoords(sx, sy, team, false, tactics);
    // Keep starting kickoff positions in own half
    const kickoffX = team === 'home' ? Math.min(-2.5, anchor.x) : Math.max(2.5, anchor.x);

    return {
      id: p ? `${team}-${p.id}` : `${team}-slot-${idx}`,
      name: p?.name ?? `${tpl.lineLabelAr} ${idx + 1}`,
      shirtNumber: p?.shirtNumber ?? idx + 1,
      team,
      role: idx === 0 ? 'GK' : tpl.role,
      slotIndex: idx,
      x: kickoffX,
      z: anchor.z,
      vx: 0,
      vz: 0,
      facing: team === 'home' ? 0 : Math.PI,
      homeX: anchor.x,
      homeZ: anchor.z,
      stamina: p?.stamina ?? 90,
      ca: p?.ca ?? 74,
      pace: attrs.pace,
      shooting: attrs.shooting,
      passing: attrs.passing,
      dribbling: attrs.dribbling,
      defending: attrs.defending,
      tacticalIQ: attrs.tacticalIQ,
      yellowCards: 0,
      redCard: false,
      isCaptain: Boolean(advancedTactics?.captainId && p?.id === advancedTactics.captainId) || idx === 4,
      animPhase: idx * 0.7,
      tackleCooldown: 0,
      stunTimer: 0,
      diveTimer: 0,
      diveDirZ: 0,
      kickTimer: 0,
    };
  });
}

/**
 * Authentic IFAB Offside Law Check:
 * Returns true if receiver is in the opponent's half, ahead of the ball,
 * and ahead of the second-to-last defender at the moment a forward pass is played.
 */
export function isPlayerOffside(
  receiver: Player3DState,
  ballX: number,
  opponents: Player3DState[]
): boolean {
  const activeOpps = opponents.filter((o) => !o.redCard);
  if (activeOpps.length < 2) return false;

  if (receiver.team === 'home') {
    if (receiver.x <= 0.2) return false; // Own half -> never offside
    if (receiver.x <= ballX + 0.3) return false; // Behind ball -> never offside
    const sorted = [...activeOpps].sort((a, b) => b.x - a.x); // Highest X = closest to away goal
    const secondLastDefX = sorted[1].x;
    return receiver.x > secondLastDefX + 0.35;
  } else {
    if (receiver.x >= -0.2) return false;
    if (receiver.x >= ballX - 0.3) return false;
    const sorted = [...activeOpps].sort((a, b) => a.x - b.x); // Lowest X = closest to home goal
    const secondLastDefX = sorted[1].x;
    return receiver.x < secondLastDefX - 0.35;
  }
}

/**
 * Computes realistic max sprint / jog speed in meters/second from player Pace & current Stamina.
 */
export function computePlayerMaxSpeed(player: Player3DState, sprinting: boolean): number {
  const baseJog = 5.1 + (player.pace - 60) * 0.032; // ~5.1 - 6.3 m/s
  const staminaFactor = 0.76 + (clamp(player.stamina, 15, 100) / 100) * 0.24;
  const sprintMult = sprinting && player.stamina > 12 ? 1.38 : 1.0;
  return clamp(baseJog * sprintMult * staminaFactor, 3.8, 9.6);
}

/**
 * Evaluates a shot launch vector (3D velocity + spin) based on shooter skill, power bar (0..1),
 * shot type (normal / finesse / chip), and stamina fatigue.
 */
export function computeShotLaunch3D(
  shooter: Player3DState,
  targetX: number,
  targetZ: number,
  power01: number,
  shotType: 'normal' | 'finesse' | 'chip',
  rngVal: number // 0..1
): { vx: number; vy: number; vz: number; spinX: number; spinY: number } {
  const dx = targetX - shooter.x;
  const dz = targetZ - shooter.z;
  const dist = Math.max(1, Math.hypot(dx, dz));
  const nx = dx / dist;
  const nz = dz / dist;

  const skillFactor = clamp((shooter.shooting - 50) / 50, 0.1, 1.0);
  const fatigueErr = (100 - shooter.stamina) * 0.0018;
  const scatter = (rngVal - 0.5) * (0.22 - skillFactor * 0.14 + fatigueErr);
  const cos = Math.cos(scatter);
  const sin = Math.sin(scatter);
  const dirX = nx * cos - nz * sin;
  const dirZ = nx * sin + nz * cos;

  const p = clamp(power01, 0.2, 1.0);
  if (shotType === 'chip') {
    const speed = 13 + p * 8;
    return {
      vx: dirX * speed,
      vy: 6.2 + p * 3.4,
      vz: dirZ * speed,
      spinX: -6.5, // Backspin
      spinY: 0,
    };
  }

  if (shotType === 'finesse') {
    const speed = 18 + p * 10 + skillFactor * 3;
    const curveDir = shooter.z >= 0 ? -1 : 1;
    return {
      vx: dirX * speed,
      vy: 2.2 + p * 3.2,
      vz: dirZ * speed,
      spinX: 2.5,
      spinY: curveDir * (6.5 + skillFactor * 4.5),
    };
  }

  // Driven power shot
  const speed = 21 + p * 13 + skillFactor * 4;
  return {
    vx: dirX * speed,
    vy: 1.4 + p * 4.8,
    vz: dirZ * speed,
    spinX: 3.0,
    spinY: (rngVal - 0.5) * 2.5,
  };
}
