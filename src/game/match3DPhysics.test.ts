import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  BALL_RADIUS,
  Ball3DState,
  PITCH_HALF_LENGTH,
  buildTeamPlayers3D,
  computePlayerMaxSpeed,
  computeShotLaunch3D,
  formationSlotToPitchCoords,
  isPlayerOffside,
  stepBall3D,
} from './match3DPhysics';
import { generateClubSquad, getWorldClubById } from '../data/worldDatabase';

function createBall(overrides: Partial<Ball3DState> = {}): Ball3DState {
  return {
    x: 0,
    y: BALL_RADIUS,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    spinX: 0,
    spinY: 0,
    ownerId: null,
    lastTouchTeam: null,
    lastTouchPlayerId: null,
    lastTouchPlayerName: null,
    lastPasserId: null,
    lastPasserName: null,
    lastPassTeam: null,
    ...overrides,
  };
}

describe('3D Football Match Physics Engine', () => {
  it('applies gravity and bounces off the turf realistically', () => {
    const ball = createBall({ y: 4.0, vy: 0 });
    for (let i = 0; i < 90; i += 1) {
      stepBall3D(ball, 1 / 60, 'sunny_day');
    }
    assert.ok(ball.y >= BALL_RADIUS, 'ball must never sink beneath the pitch');
    assert.ok(ball.y < 3.5, 'ball must lose height after gravity and bounce restitution');
  });

  it('curves lateral ball flight under Magnus spin', () => {
    const straight = createBall({ y: 2.0, vx: 22, vy: 5, vz: 0, spinY: 0 });
    const curved = createBall({ y: 2.0, vx: 22, vy: 5, vz: 0, spinY: 16 });
    for (let i = 0; i < 45; i += 1) {
      stepBall3D(straight, 1 / 60, 'sunny_day');
      stepBall3D(curved, 1 / 60, 'sunny_day');
    }
    assert.ok(Math.abs(curved.z - straight.z) > 0.3, 'Magnus spin must visibly curve trajectory');
  });

  it('slows down less on wet rain turf than dry turf when rolling', () => {
    const dryBall = createBall({ vx: 15 });
    const wetBall = createBall({ vx: 15 });
    for (let i = 0; i < 30; i += 1) {
      stepBall3D(dryBall, 1 / 60, 'sunny_day');
      stepBall3D(wetBall, 1 / 60, 'rain');
    }
    assert.ok(wetBall.vx > dryBall.vx, 'wet rain pitch should skid faster than dry pitch');
  });

  it('detects goals inside the goal frame and corners/goal-kicks outside', () => {
    const goalBall = createBall({ x: PITCH_HALF_LENGTH - 0.05, y: 1.1, z: 0.4, vx: 16 });
    const goalRes = stepBall3D(goalBall, 1 / 30, 'night_floodlights');
    assert.equal(goalRes.type, 'goal_home');

    const cornerBall = createBall({
      x: PITCH_HALF_LENGTH - 0.05,
      y: BALL_RADIUS,
      z: 14,
      vx: 14,
      lastTouchTeam: 'away',
    });
    const cornerRes = stepBall3D(cornerBall, 1 / 30, 'night_floodlights');
    assert.equal(cornerRes.type, 'corner');
    assert.equal(cornerRes.awardedTo, 'home');
  });

  it('enforces IFAB offside law accurately for own half vs attacking half', () => {
    const homeSquad = generateClubSquad(getWorldClubById('es-barcelona'));
    const awaySquad = generateClubSquad(getWorldClubById('es-realmadrid'));
    const home = buildTeamPlayers3D('home', homeSquad, '4-2-3-1');
    const away = buildTeamPlayers3D('away', awaySquad, '4-3-3');

    assert.equal(home.length, 11);
    assert.equal(away.length, 11);

    const striker = home[10];
    striker.x = 46;
    assert.equal(isPlayerOffside(striker, 25, away), true);

    striker.x = -5;
    assert.equal(isPlayerOffside(striker, -15, away), false);
  });

  it('maps formation slots cleanly to 3D pitch coordinates and computes shot/speed vectors', () => {
    const homeGk = formationSlotToPitchCoords(50, 90, 'home', false);
    const awayGk = formationSlotToPitchCoords(50, 90, 'away', false);
    assert.ok(homeGk.x < -30);
    assert.ok(awayGk.x > 30);

    const homeSquad = generateClubSquad(getWorldClubById('es-barcelona'));
    const home = buildTeamPlayers3D('home', homeSquad, '4-3-3');
    const striker = { ...home[10], stamina: 95, pace: 90 };
    const tiredStriker = { ...home[10], stamina: 15, pace: 90 };

    const freshSprint = computePlayerMaxSpeed(striker, true);
    const tiredWalk = computePlayerMaxSpeed(tiredStriker, false);
    assert.ok(freshSprint > tiredWalk);

    const launch = computeShotLaunch3D(striker, PITCH_HALF_LENGTH, 1.2, 0.85, 'finesse', 0.5);
    assert.ok(launch.vx > 10);
    assert.ok(launch.vy > 2);
    assert.notEqual(launch.spinY, 0);
  });
});
