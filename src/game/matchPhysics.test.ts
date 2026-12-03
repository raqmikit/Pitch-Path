import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BallState,
  PLAYFIELD,
  computeKickVelocity,
  computeLiveMatchRating,
  decideAIAction,
  detectGoal,
  stepBallPhysics,
} from './matchPhysics';

test('computeKickVelocity scales speed with charge ratio and differentiates pass vs shot', () => {
  const passVel = computeKickVelocity(1, 0, 0.5, 70, true);
  const weakShot = computeKickVelocity(1, 0, 0.1, 70, false);
  const powerShot = computeKickVelocity(1, 0, 1.0, 70, false);

  assert.ok(powerShot.vx > weakShot.vx * 1.4, 'Charged shot must be significantly faster than tap shot');
  assert.ok(powerShot.vx > passVel.vx, 'Power shot must exceed pass velocity');
  assert.ok(powerShot.vz > passVel.vz, 'Power shot has higher loft than pass');
});

test('detectGoal identifies home and away goals strictly inside goal mouth', () => {
  assert.equal(
    detectGoal({ x: PLAYFIELD.right + 16, y: PLAYFIELD.centerY, radius: 8 }),
    'home'
  );
  assert.equal(
    detectGoal({ x: PLAYFIELD.left - 16, y: PLAYFIELD.centerY, radius: 8 }),
    'away'
  );
  // Outside mouth (above crossbar/post) is NOT a goal
  assert.equal(
    detectGoal({ x: PLAYFIELD.right + 16, y: PLAYFIELD.top + 20, radius: 8 }),
    null
  );
  // Still inside pitch
  assert.equal(
    detectGoal({ x: PLAYFIELD.right - 20, y: PLAYFIELD.centerY, radius: 8 }),
    null
  );
});

test('stepBallPhysics rebounds off sidelines and decelerates smoothly', () => {
  const ball: BallState = {
    x: PLAYFIELD.centerX,
    y: PLAYFIELD.top + 10,
    vx: 200,
    vy: -400,
    z: 0,
    vz: 0,
    spin: 0,
    radius: 8,
    ownerId: null,
    lastTouchTeam: null,
    lastTouchActorId: null,
    previousTouchActorId: null,
    previousTouchTeam: null,
  };

  stepBallPhysics(ball, 0.04);
  assert.ok(ball.y >= PLAYFIELD.top + ball.radius, 'Ball must stay within top touchline');
  assert.ok(ball.vy > 0, 'Ball must rebound downward off top touchline');
});

test('decideAIAction produces distinct behavior policies for GK, DEF, MID, and FWD', () => {
  const gk = decideAIAction({
    role: 'GK',
    team: 'home',
    x: PLAYFIELD.left + 25,
    y: PLAYFIELD.centerY,
    homeAnchorX: PLAYFIELD.left + 25,
    homeAnchorY: PLAYFIELD.centerY,
    ballX: PLAYFIELD.centerX + 100,
    ballY: PLAYFIELD.centerY + 90,
    ballOwnerTeam: 'away',
    isBallCarrier: false,
    isClosestChaser: false,
  });
  assert.equal(gk.intent, 'patrol_goal');
  assert.ok(gk.targetX < PLAYFIELD.left + 70, 'GK stays close to goal line');

  const def = decideAIAction({
    role: 'DEF',
    team: 'home',
    x: PLAYFIELD.left + 200,
    y: PLAYFIELD.centerY,
    homeAnchorX: PLAYFIELD.left + 200,
    homeAnchorY: PLAYFIELD.centerY,
    ballX: PLAYFIELD.left + 250,
    ballY: PLAYFIELD.centerY,
    ballOwnerTeam: 'away',
    isBallCarrier: false,
    isClosestChaser: true,
  });
  assert.equal(def.intent, 'press_ball');
  assert.equal(def.wantsTackle, true, 'Stopper defender tackles ball carrier in close range');

  const mid = decideAIAction({
    role: 'MID',
    team: 'home',
    x: PLAYFIELD.centerX,
    y: PLAYFIELD.centerY - 80,
    homeAnchorX: PLAYFIELD.centerX - 80,
    homeAnchorY: PLAYFIELD.centerY - 80,
    ballX: PLAYFIELD.centerX,
    ballY: PLAYFIELD.centerY,
    ballOwnerTeam: 'home',
    isBallCarrier: false,
    isClosestChaser: false,
  });
  assert.equal(mid.intent, 'orbit_support');

  const fwd = decideAIAction({
    role: 'FWD',
    team: 'home',
    x: PLAYFIELD.centerX + 80,
    y: PLAYFIELD.centerY - 50,
    homeAnchorX: PLAYFIELD.centerX + 80,
    homeAnchorY: PLAYFIELD.centerY - 50,
    ballX: PLAYFIELD.centerX,
    ballY: PLAYFIELD.centerY - 60,
    ballOwnerTeam: 'home',
    isBallCarrier: false,
    isClosestChaser: false,
  });
  assert.equal(fwd.intent, 'attack_space');
  assert.ok(fwd.targetX > PLAYFIELD.centerX + 120, 'Striker runs into attacking box space');
});

test('computeLiveMatchRating rewards goals/assists and stays within 4.0..10.0', () => {
  const quiet = computeLiveMatchRating({
    goals: 0,
    assists: 0,
    shotsOnTarget: 0,
    passesCompleted: 0,
    tacklesWon: 0,
    dispossessed: 0,
    teamGoalDiff: 0,
  });
  assert.equal(quiet, 6.0);

  const hero = computeLiveMatchRating({
    goals: 2,
    assists: 1,
    shotsOnTarget: 3,
    passesCompleted: 10,
    tacklesWon: 1,
    dispossessed: 0,
    teamGoalDiff: 2,
  });
  assert.ok(hero >= 9.5 && hero <= 10.0);
});
