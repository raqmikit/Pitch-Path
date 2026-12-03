import { PlayerAttributes } from '../types/career';

export const PITCH = {
  width: 1200,
  height: 760,
  marginX: 70,
  marginY: 56,
  goalWidth: 164,
  goalDepth: 34,
  penaltyAreaWidth: 150,
  penaltyAreaHeight: 330,
  centerCircleRadius: 88,
} as const;

export const PLAYFIELD = {
  left: PITCH.marginX,
  right: PITCH.width - PITCH.marginX,
  top: PITCH.marginY,
  bottom: PITCH.height - PITCH.marginY,
  centerX: PITCH.width / 2,
  centerY: PITCH.height / 2,
  goalTop: PITCH.height / 2 - PITCH.goalWidth / 2,
  goalBottom: PITCH.height / 2 + PITCH.goalWidth / 2,
} as const;

export type AIRole = 'GK' | 'DEF' | 'MID' | 'FWD';

export interface Vec2 {
  x: number;
  y: number;
}

export interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number;       // height for visual lob/bounce
  vz: number;
  spin: number;    // curve rad/s
  radius: number;
  ownerId: string | null;
  lastTouchTeam: 'home' | 'away' | null;
  lastTouchActorId: string | null;
  previousTouchActorId: string | null;
  previousTouchTeam: 'home' | 'away' | null;
}

export interface ActorDecisionInput {
  role: AIRole;
  team: 'home' | 'away';
  x: number;
  y: number;
  homeAnchorX: number;
  homeAnchorY: number;
  ballX: number;
  ballY: number;
  ballOwnerTeam: 'home' | 'away' | null;
  isBallCarrier: boolean;
  isClosestChaser: boolean;
}

export interface ActorDecisionOutput {
  targetX: number;
  targetY: number;
  intent: 'patrol_goal' | 'press_ball' | 'hold_line' | 'orbit_support' | 'attack_space' | 'drive_goal';
  wantsTackle: boolean;
  wantsShoot: boolean;
  wantsPass: boolean;
}

export function clampVal(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

export function normalize(dx: number, dy: number): Vec2 {
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) return { x: 1, y: 0 };
  return { x: dx / len, y: dy / len };
}

/**
 * Computes kick velocity vector given aim direction, charge ratio (0..1), and player attributes.
 */
export function computeKickVelocity(
  aimX: number,
  aimY: number,
  chargeRatio: number,
  shootingStat: number,
  isPass: boolean
): { vx: number; vy: number; vz: number; spin: number } {
  const dir = normalize(aimX, aimY);
  const clampedCharge = clampVal(chargeRatio, 0, 1);
  const statScale = 0.82 + (clampVal(shootingStat, 40, 99) - 40) / 140; // ~0.82..1.24

  if (isPass) {
    const speed = (410 + clampedCharge * 190) * statScale;
    return {
      vx: dir.x * speed,
      vy: dir.y * speed,
      vz: 45,
      spin: 0,
    };
  }

  const speed = (520 + clampedCharge * 420) * statScale;
  const loft = 90 + clampedCharge * 160;
  // Subtle finesse curl on high-power angled shots
  const spin = Math.sign(dir.y) * clampedCharge * 1.45;
  return {
    vx: dir.x * speed,
    vy: dir.y * speed,
    vz: loft,
    spin,
  };
}

/**
 * Checks whether the ball has crossed either goal line inside the posts.
 */
export function detectGoal(ball: Pick<BallState, 'x' | 'y' | 'radius'>): 'home' | 'away' | null {
  const inMouth = ball.y > PLAYFIELD.goalTop + ball.radius * 0.4 &&
    ball.y < PLAYFIELD.goalBottom - ball.radius * 0.4;

  if (!inMouth) return null;

  // Home attacks right (+X), Away attacks left (-X)
  if (ball.x - ball.radius > PLAYFIELD.right + 4) {
    return 'home';
  }
  if (ball.x + ball.radius < PLAYFIELD.left - 4) {
    return 'away';
  }
  return null;
}

/**
 * Advances free ball physics with grass friction, curve, and boundary/goalpost rebounds.
 */
export function stepBallPhysics(
  ball: BallState,
  dt: number
): { hitPost: boolean; goalScored: 'home' | 'away' | null } {
  let hitPost = false;

  // Apply gentle Magnus curve perpendicular to velocity
  if (Math.abs(ball.spin) > 0.01) {
    const speed = Math.hypot(ball.vx, ball.vy);
    if (speed > 80) {
      const perpX = -ball.vy / speed;
      const perpY = ball.vx / speed;
      ball.vx += perpX * ball.spin * 150 * dt;
      ball.vy += perpY * ball.spin * 150 * dt;
      ball.spin *= Math.exp(-2.8 * dt);
    }
  }

  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  // Vertical bounce
  if (ball.z > 0 || ball.vz > 0) {
    ball.z += ball.vz * dt;
    ball.vz -= 640 * dt;
    if (ball.z <= 0) {
      ball.z = 0;
      if (Math.abs(ball.vz) > 70) {
        ball.vz = -ball.vz * 0.48;
      } else {
        ball.vz = 0;
      }
    }
  }

  // Ground drag (less drag while airborne)
  const drag = ball.z > 2 ? 0.55 : 2.15;
  const decay = Math.exp(-drag * dt);
  ball.vx *= decay;
  ball.vy *= decay;
  if (Math.hypot(ball.vx, ball.vy) < 6) {
    ball.vx = 0;
    ball.vy = 0;
  }

  // Goalpost collision circles (4 posts)
  const posts: Vec2[] = [
    { x: PLAYFIELD.left, y: PLAYFIELD.goalTop },
    { x: PLAYFIELD.left, y: PLAYFIELD.goalBottom },
    { x: PLAYFIELD.right, y: PLAYFIELD.goalTop },
    { x: PLAYFIELD.right, y: PLAYFIELD.goalBottom },
  ];
  for (const post of posts) {
    const d = dist(ball.x, ball.y, post.x, post.y);
    const minD = ball.radius + 7;
    if (d < minD && d > 0.001) {
      const nx = (ball.x - post.x) / d;
      const ny = (ball.y - post.y) / d;
      ball.x = post.x + nx * minD;
      ball.y = post.y + ny * minD;
      const dot = ball.vx * nx + ball.vy * ny;
      if (dot < 0) {
        ball.vx = (ball.vx - 2 * dot * nx) * 0.78;
        ball.vy = (ball.vy - 2 * dot * ny) * 0.78;
        hitPost = true;
      }
    }
  }

  // Check goal before clamping endlines
  const goalScored = detectGoal(ball);
  if (goalScored) {
    // Keep inside net depth
    ball.x = clampVal(
      ball.x,
      PLAYFIELD.left - PITCH.goalDepth + ball.radius,
      PLAYFIELD.right + PITCH.goalDepth - ball.radius
    );
    ball.y = clampVal(
      ball.y,
      PLAYFIELD.goalTop + ball.radius,
      PLAYFIELD.goalBottom - ball.radius
    );
    return { hitPost, goalScored };
  }

  // Sideline rebounds
  if (ball.y - ball.radius < PLAYFIELD.top) {
    ball.y = PLAYFIELD.top + ball.radius;
    ball.vy = Math.abs(ball.vy) * 0.72;
  } else if (ball.y + ball.radius > PLAYFIELD.bottom) {
    ball.y = PLAYFIELD.bottom - ball.radius;
    ball.vy = -Math.abs(ball.vy) * 0.72;
  }

  const inMouth =
    ball.y > PLAYFIELD.goalTop + ball.radius * 0.4 &&
    ball.y < PLAYFIELD.goalBottom - ball.radius * 0.4;

  if (!inMouth) {
    if (ball.x - ball.radius < PLAYFIELD.left) {
      ball.x = PLAYFIELD.left + ball.radius;
      ball.vx = Math.abs(ball.vx) * 0.72;
    } else if (ball.x + ball.radius > PLAYFIELD.right) {
      ball.x = PLAYFIELD.right - ball.radius;
      ball.vx = -Math.abs(ball.vx) * 0.72;
    }
  }

  return { hitPost, goalScored: null };
}

/**
 * Distinct AI movement & tactical policies for 4 archetypes:
 * - GK: Patrols goal line and tracks ball Y within mouth
 * - DEF: Holds defensive line, steps up to aggressively tackle intruders
 * - MID: Orbits play / creates passing triangles and presses midfield
 * - FWD: Makes diagonal attacking runs into open box space and shoots
 */
export function decideAIAction(input: ActorDecisionInput): ActorDecisionOutput {
  const attackDir = input.team === 'home' ? 1 : -1;
  const oppGoalX = input.team === 'home' ? PLAYFIELD.right : PLAYFIELD.left;
  const ownGoalX = input.team === 'home' ? PLAYFIELD.left : PLAYFIELD.right;
  const distToBall = dist(input.x, input.y, input.ballX, input.ballY);
  const distToOppGoal = dist(input.x, input.y, oppGoalX, PLAYFIELD.centerY);

  // 1. Goalkeeper policy
  if (input.role === 'GK') {
    if (input.isBallCarrier) {
      return {
        targetX: ownGoalX + attackDir * 55,
        targetY: PLAYFIELD.centerY,
        intent: 'patrol_goal',
        wantsTackle: false,
        wantsShoot: false,
        wantsPass: true,
      };
    }
    const desiredY = clampVal(
      input.ballY,
      PLAYFIELD.goalTop + 18,
      PLAYFIELD.goalBottom - 18
    );
    const stepOut = clampVal(1 - dist(ownGoalX, PLAYFIELD.centerY, input.ballX, input.ballY) / 420, 0, 1);
    const desiredX = ownGoalX + attackDir * (20 + stepOut * 34);
    return {
      targetX: desiredX,
      targetY: desiredY,
      intent: 'patrol_goal',
      wantsTackle: false,
      wantsShoot: false,
      wantsPass: false,
    };
  }

  // Ball carrier decision across outfield roles
  if (input.isBallCarrier) {
    const inShootRange = distToOppGoal < (input.role === 'FWD' ? 295 : 235);
    const wantsPass =
      (input.role === 'DEF' && distToOppGoal > 340) ||
      (input.role === 'MID' && distToOppGoal > 270);
    return {
      targetX: oppGoalX - attackDir * 70,
      targetY: clampVal(
        input.y * 0.65 + PLAYFIELD.centerY * 0.35,
        PLAYFIELD.top + 80,
        PLAYFIELD.bottom - 80
      ),
      intent: 'drive_goal',
      wantsTackle: false,
      wantsShoot: inShootRange,
      wantsPass,
    };
  }

  // Team does not have possession -> distinct defensive behaviors
  const opponentHasBall = input.ballOwnerTeam !== null && input.ballOwnerTeam !== input.team;
  const looseBall = input.ballOwnerTeam === null;

  if (input.role === 'DEF') {
    // Stopper Defender: holds defensive third unless ball enters zone or closest chaser
    const ballInDangerZone =
      attackDir === 1 ? input.ballX < PLAYFIELD.centerX + 90 : input.ballX > PLAYFIELD.centerX - 90;
    if (input.isClosestChaser || (ballInDangerZone && distToBall < 240)) {
      return {
        targetX: input.ballX - attackDir * 12,
        targetY: input.ballY,
        intent: 'press_ball',
        wantsTackle: opponentHasBall && distToBall < 82 && distToBall > 24,
        wantsShoot: false,
        wantsPass: false,
      };
    }
    const shiftX = (input.ballX - PLAYFIELD.centerX) * 0.25;
    const shiftY = (input.ballY - PLAYFIELD.centerY) * 0.35;
    return {
      targetX: clampVal(input.homeAnchorX + shiftX, PLAYFIELD.left + 90, PLAYFIELD.right - 90),
      targetY: clampVal(input.homeAnchorY + shiftY, PLAYFIELD.top + 60, PLAYFIELD.bottom - 60),
      intent: 'hold_line',
      wantsTackle: false,
      wantsShoot: false,
      wantsPass: false,
    };
  }

  if (input.role === 'MID') {
    // Playmaker / Kiter: presses midfield ball or orbits ball carrier at support distance
    if (input.isClosestChaser && (looseBall || opponentHasBall)) {
      return {
        targetX: input.ballX,
        targetY: input.ballY,
        intent: 'press_ball',
        wantsTackle: opponentHasBall && distToBall < 66 && distToBall > 22,
        wantsShoot: false,
        wantsPass: false,
      };
    }
    const supportOffsetX = input.ballOwnerTeam === input.team ? attackDir * 115 : -attackDir * 55;
    const orbitSide = input.homeAnchorY < PLAYFIELD.centerY ? -120 : 120;
    return {
      targetX: clampVal(input.ballX + supportOffsetX, PLAYFIELD.left + 130, PLAYFIELD.right - 130),
      targetY: clampVal(
        input.ballY * 0.5 + (PLAYFIELD.centerY + orbitSide) * 0.5,
        PLAYFIELD.top + 70,
        PLAYFIELD.bottom - 70
      ),
      intent: 'orbit_support',
      wantsTackle: false,
      wantsShoot: false,
      wantsPass: false,
    };
  }

  // FWD: Striker / Flanker makes diagonal off-the-ball runs toward the penalty box
  if (input.isClosestChaser && looseBall && distToBall < 220) {
    return {
      targetX: input.ballX,
      targetY: input.ballY,
      intent: 'press_ball',
      wantsTackle: false,
      wantsShoot: false,
      wantsPass: false,
    };
  }

  const runX =
    input.ballOwnerTeam === input.team
      ? clampVal(input.ballX + attackDir * 210, PLAYFIELD.left + 120, PLAYFIELD.right - 120)
      : clampVal(input.homeAnchorX + (input.ballX - PLAYFIELD.centerX) * 0.35, PLAYFIELD.left + 140, PLAYFIELD.right - 140);
  const oppositeWingY =
    input.ballY < PLAYFIELD.centerY ? PLAYFIELD.centerY + 125 : PLAYFIELD.centerY - 125;

  return {
    targetX: runX,
    targetY: clampVal(oppositeWingY, PLAYFIELD.top + 85, PLAYFIELD.bottom - 85),
    intent: 'attack_space',
    wantsTackle: false,
    wantsShoot: false,
    wantsPass: false,
  };
}

export function computeLiveMatchRating(stats: {
  goals: number;
  assists: number;
  shotsOnTarget: number;
  passesCompleted: number;
  tacklesWon: number;
  dispossessed: number;
  teamGoalDiff: number;
}): number {
  const raw =
    6.0 +
    stats.goals * 1.35 +
    stats.assists * 0.9 +
    stats.shotsOnTarget * 0.25 +
    stats.passesCompleted * 0.12 +
    stats.tacklesWon * 0.35 -
    stats.dispossessed * 0.22 +
    clampVal(stats.teamGoalDiff, -3, 3) * 0.2;

  return Math.round(clampVal(raw, 4.0, 10.0) * 10) / 10;
}

export function computePlayerMaxSpeed(attributes: PlayerAttributes, energy: number): number {
  const fatigueScale = 0.86 + (clampVal(energy, 20, 100) / 100) * 0.14;
  return (182 + (clampVal(attributes.pace, 40, 99) - 40) * 1.45) * fatigueScale;
}
