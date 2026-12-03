import test from 'node:test';
import assert from 'node:assert/strict';
import { Club } from '../../types/career';
import { PITCH_3D, SimBall3D, UserInputSnapshot } from './types';
import {
  FIXED_DT,
  applyTacticalUpdate3D,
  buildMatchCompletionPayload,
  computeOffsideLineX,
  computeShotXG,
  createRng,
  createUnifiedMatchState,
  performSubstitution3D,
  runHeadlessMatchBatch,
  stepBallPhysics3D,
  stepUnifiedMatch,
  switchControlledPlayer,
  triggerTouchlineShout3D,
} from './footballSim';

const STRONG_CLUB: Club = {
  id: 'es-barcelona',
  name: 'برشلونة',
  shortName: 'BAR',
  division: 1,
  primaryColor: '#A50044',
  secondaryColor: '#004D98',
  accentColor: '#EDBB00',
  strength: 89,
  stadium: 'سبوتيفاي كامب نو',
};

const EQUAL_CLUB: Club = {
  id: 'es-realmadrid',
  name: 'ريال مدريد',
  shortName: 'RMA',
  division: 1,
  primaryColor: '#F8FAFC',
  secondaryColor: '#1E293B',
  accentColor: '#D97706',
  strength: 88,
  stadium: 'سانتياغو برنابيو',
};

const WEAK_CLUB: Club = {
  id: 'en-salford',
  name: 'سالفورد سيتي',
  shortName: 'SAL',
  division: 4,
  primaryColor: '#DC2626',
  secondaryColor: '#FFFFFF',
  accentColor: '#111827',
  strength: 62,
  stadium: 'مور لين',
};

function makeBall(overrides: Partial<SimBall3D> = {}): SimBall3D {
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
    ...overrides,
  };
}

test('11v11 creation spawns 22 FIFA-bounded players with 2 GKs and bench subs', () => {
  const state = createUnifiedMatchState({
    homeClub: STRONG_CLUB,
    awayClub: EQUAL_CLUB,
    userClubId: STRONG_CLUB.id,
    seed: 12345,
  });

  assert.equal(state.players.length, 22);
  const homePlayers = state.players.filter((p) => p.team === 'home');
  const awayPlayers = state.players.filter((p) => p.team === 'away');
  assert.equal(homePlayers.length, 11);
  assert.equal(awayPlayers.length, 11);
  assert.equal(homePlayers.filter((p) => p.role === 'GK').length, 1);
  assert.equal(awayPlayers.filter((p) => p.role === 'GK').length, 1);
  assert.ok(state.userBench.length >= 5, 'Should populate at least 5 bench substitutes');

  for (const p of state.players) {
    assert.ok(Math.abs(p.x) <= PITCH_3D.halfLength, `Player X out of FIFA bounds: ${p.x}`);
    assert.ok(Math.abs(p.z) <= PITCH_3D.halfWidth, `Player Z out of FIFA bounds: ${p.z}`);
  }
});

test('3D ball physics: gravity, bounce restitution, Magnus curl, and weather friction', () => {
  // 1. Gravity & ground bounce
  const dropBall = makeBall({ y: 4.0, vy: 0 });
  let bounced = false;
  for (let i = 0; i < 90; i++) {
    stepBallPhysics3D(dropBall, FIXED_DT, 'daylight');
    if (dropBall.vy > 0.5) {
      bounced = true;
      break;
    }
  }
  assert.ok(bounced, 'Ball dropped from 4m should bounce back upward off turf');
  assert.ok(dropBall.y >= PITCH_3D.ballRadius - 0.001, 'Ball must not sink under turf');

  // 2. Magnus side-spin curl curves trajectory laterally
  const straightBall = makeBall({ x: 0, y: 1.2, z: 0, vx: 24, vy: 3, vz: 0, spinY: 0 });
  const curvedBall = makeBall({ x: 0, y: 1.2, z: 0, vx: 24, vy: 3, vz: 0, spinY: 6.0 });
  for (let i = 0; i < 40; i++) {
    stepBallPhysics3D(straightBall, FIXED_DT, 'daylight');
    stepBallPhysics3D(curvedBall, FIXED_DT, 'daylight');
  }
  assert.ok(
    Math.abs(curvedBall.z - straightBall.z) > 0.8,
    `Magnus spin should produce visible lateral curve, got deltaZ=${Math.abs(curvedBall.z - straightBall.z)}`
  );

  // 3. Weather rolling resistance: wet rain skids further than heavy snow
  const rainBall = makeBall({ x: 0, y: PITCH_3D.ballRadius, z: 0, vx: 16 });
  const snowBall = makeBall({ x: 0, y: PITCH_3D.ballRadius, z: 0, vx: 16 });
  for (let i = 0; i < 90; i++) {
    stepBallPhysics3D(rainBall, FIXED_DT, 'rain');
    stepBallPhysics3D(snowBall, FIXED_DT, 'snow');
  }
  assert.ok(
    rainBall.x > snowBall.x + 1.0,
    `Wet grass should carry rolling ball further than snow (rain=${rainBall.x.toFixed(2)}m, snow=${snowBall.x.toFixed(2)}m)`
  );
});

test('3D ball CCD detects goalpost clang and valid goals inside 7.32m x 2.44m mouth', () => {
  // Valid goal shot into away (+X) goal mouth
  const goalBall = makeBall({ x: PITCH_3D.halfLength - 1.5, y: 1.1, z: 1.2, vx: 26, vy: 0.4, vz: 0 });
  let scoredSide: 'home' | 'away' | null = null;
  for (let i = 0; i < 20; i++) {
    const res = stepBallPhysics3D(goalBall, FIXED_DT, 'night');
    if (res.goalScored) {
      scoredSide = res.goalScored;
      break;
    }
  }
  assert.equal(scoredSide, 'home', 'Shot crossing +X goal line inside mouth must award goal to home');

  // Direct hit on the vertical goalpost at (+halfLength, halfGoalWidth)
  const postBall = makeBall({
    x: PITCH_3D.halfLength - 0.9,
    y: 1.1,
    z: PITCH_3D.halfGoalWidth,
    vx: 22,
    vy: 0,
    vz: 0,
  });
  let hitPost = false;
  for (let i = 0; i < 15; i++) {
    const res = stepBallPhysics3D(postBall, FIXED_DT, 'night');
    if (res.hitPost) {
      hitPost = true;
      break;
    }
  }
  assert.ok(hitPost, 'Ball fired directly at 3D goalpost must collide and bounce');
  assert.ok(postBall.vx < 0, 'Post collision should rebound ball back onto pitch');
});

test('Locomotion enforces turning-radius inertia and stamina drain under sprint', () => {
  const rng = createRng(777);
  const state = createUnifiedMatchState({
    homeClub: STRONG_CLUB,
    awayClub: EQUAL_CLUB,
    userClubId: STRONG_CLUB.id,
    seed: 777,
  });
  state.phase = 'live';
  const controlled = state.players.find((p) => p.isControlled)!;
  controlled.facingAngle = 0; // facing +X
  controlled.stamina = 1.0;

  // Input requests immediate 180-degree reversal (-X) while sprinting
  const reverseInput: UserInputSnapshot = {
    moveX: -1,
    moveZ: 0,
    sprint: true,
    shootCharge: 0,
    shootReleased: false,
    shootChargeOnRelease: 0,
    finesseModifier: false,
    shortPassPressed: false,
    throughBallPressed: false,
    lobCrossPressed: false,
    tacklePressed: false,
    switchPlayerPressed: false,
    assistMode: 'assisted',
  };

  // Single 60Hz tick must NOT instantaneously snap 180° (Math.PI radians)
  stepUnifiedMatch(state, reverseInput, FIXED_DT, rng, false);
  assert.ok(
    Math.abs(controlled.facingAngle) < 0.6,
    `Single tick should turn smoothly via angular inertia, got angle=${controlled.facingAngle}`
  );

  // Sustained sprint over 90 ticks (1.5s) should drain stamina measurably
  for (let i = 0; i < 90; i++) {
    stepUnifiedMatch(state, reverseInput, FIXED_DT, rng, false);
  }
  assert.ok(controlled.stamina < 0.99, `Sprint should drain stamina, got ${controlled.stamina}`);
});

test('Referee offside line evaluation triggers offside set-piece for ahead receiver', () => {
  const rng = createRng(333);
  const state = createUnifiedMatchState({
    homeClub: STRONG_CLUB,
    awayClub: EQUAL_CLUB,
    userClubId: STRONG_CLUB.id,
    seed: 333,
  });
  state.phase = 'live';
  const lineX = computeOffsideLineX(state, 'home');
  assert.ok(lineX >= 0, 'Offside line in attacking half cannot be behind halfway line');

  // Force a home striker clearly past the offside line receiving a home pass
  const homeFwd = state.players.find((p) => p.team === 'home' && p.role === 'FWD')!;
  homeFwd.x = 46;
  homeFwd.z = 2;
  homeFwd.kickCooldown = 0;

  state.ball.ownerId = null;
  state.ball.x = 45.6;
  state.ball.y = PITCH_3D.ballRadius;
  state.ball.z = 2;
  state.ball.vx = 4;
  state.ball.vz = 0;
  state.ball.passReleaseTeam = 'home';
  state.ball.passReleaseOffsideLineX = 36;
  state.ball.passReleaseEligibleOffsideIds = [homeFwd.id];

  stepUnifiedMatch(state, null, FIXED_DT, rng, true);
  assert.equal(state.stats.homeOffsides, 1, 'Touching ball while flagged at pass release must call offside');
  assert.equal(state.phase, 'set_piece');
  assert.equal(state.setPiece?.kind, 'offside');
});

test('Live tactics, touchline shouts, substitutions, player switch, and replay buffer work seamlessly', () => {
  const rng = createRng(505);
  const state = createUnifiedMatchState({
    homeClub: STRONG_CLUB,
    awayClub: EQUAL_CLUB,
    userClubId: STRONG_CLUB.id,
    seed: 505,
  });

  // 1. Live formation switch
  applyTacticalUpdate3D(state, 'home', { formation: '3-5-2', pressing: 'high' });
  assert.equal(state.homeTactics.formation, '3-5-2');
  assert.equal(state.players.filter((p) => p.team === 'home' && p.role === 'DEF').length, 3);

  // 2. Touchline shout
  triggerTouchlineShout3D(state, 'press_high');
  assert.ok(state.activeShoutAr && state.activeShoutAr.length > 0);
  assert.equal(state.homeTactics.pressing, 'high');

  // 3. Live bench substitution
  const outPlayer = state.players.find((p) => p.team === 'home' && p.role === 'FWD')!;
  outPlayer.stamina = 0.42;
  const sub = state.userBench[0];
  const subOk = performSubstitution3D(state, outPlayer.id, sub.id);
  assert.equal(subOk, true);
  assert.equal(state.subsUsed, 1);
  assert.equal(outPlayer.name, sub.name);
  assert.equal(outPlayer.stamina, 1.0);

  // 4. Smart player switch
  const beforeCtrl = state.players.find((p) => p.isControlled)?.id;
  const switched = switchControlledPlayer(state, 1, 0);
  assert.ok(switched && switched.id !== beforeCtrl, 'Smart switch should change active controlled player');

  // 5. Replay buffer records snapshots over live steps
  for (let i = 0; i < 60; i++) {
    stepUnifiedMatch(state, null, FIXED_DT, rng, true);
  }
  assert.ok(state.replayBuffer.length >= 10, `Replay buffer should accumulate frames, got ${state.replayBuffer.length}`);
});

test('xG formula rewards close central chances over wide long-range shots', () => {
  const closeCentral = computeShotXG('home', 44, 0.5, 0.22, 4.0);
  const wideLong = computeShotXG('home', 22, 22, 0.22, 1.4);
  assert.ok(
    closeCentral > wideLong * 3,
    `Central 8.5m shot xG (${closeCentral}) should greatly exceed wide 30m shot xG (${wideLong})`
  );
});

test('Statistical realism & determinism in headless batch simulation', () => {
  const batchA = runHeadlessMatchBatch({
    homeClub: STRONG_CLUB,
    awayClub: WEAK_CLUB,
    matches: 8,
    matchDurationSeconds: 60,
    baseSeed: 4242,
  });

  // Deterministic reproducibility check
  const batchB = runHeadlessMatchBatch({
    homeClub: STRONG_CLUB,
    awayClub: WEAK_CLUB,
    matches: 8,
    matchDurationSeconds: 60,
    baseSeed: 4242,
  });

  assert.deepEqual(batchA, batchB, 'Headless simulation with identical seed must be 100% deterministic');
  assert.ok(
    batchA.avgTotalShots >= 4,
    `Matches must generate realistic shot volume, got avgTotalShots=${batchA.avgTotalShots}`
  );
  assert.ok(
    batchA.avgTotalGoals >= 0.5 && batchA.avgTotalGoals <= 8,
    `Goals per match must stay realistic, got avgTotalGoals=${batchA.avgTotalGoals}`
  );
  assert.ok(
    batchA.homeWins >= batchA.awayWins,
    `Stronger club (${STRONG_CLUB.strength}) should outperform weaker club (${WEAK_CLUB.strength}): W=${batchA.homeWins}, D=${batchA.draws}, L=${batchA.awayWins}`
  );

  // Verify buildMatchCompletionPayload produces complete FM stats
  const single = createUnifiedMatchState({
    homeClub: STRONG_CLUB,
    awayClub: EQUAL_CLUB,
    userClubId: STRONG_CLUB.id,
    matchDurationSeconds: 10,
    seed: 99,
  });
  const rng = createRng(99);
  while (single.phase !== 'fulltime') {
    stepUnifiedMatch(single, null, 1 / 30, rng, true);
  }
  const payload = buildMatchCompletionPayload(single);
  assert.equal(payload.stats.homePossession + payload.stats.awayPossession, 100);
  assert.ok(payload.matchRating >= 4.5 && payload.matchRating <= 10.0);
});
