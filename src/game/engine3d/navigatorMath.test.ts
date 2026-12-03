import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CAMERA_NAVIGATOR,
  applyCameraNavigatorTransform,
  clampCameraNavigatorState,
  clampPitchPoint,
  computeWaypointSteering,
  findBestPassTarget3D,
  minimapNormToPitch,
  transformScreenInputToPitch,
} from './navigatorMath';
import { createUnifiedMatchState } from './footballSim';
import { PITCH_3D } from './types';

const TEST_HOME = {
  id: 'home-test',
  name: 'نادي النصر الاختباري',
  shortName: 'نصر',
  leagueId: 'premier',
  division: 1 as const,
  primaryColor: '#10B981',
  secondaryColor: '#0F172A',
  accentColor: '#FACC15',
  strength: 82,
  budget: 50,
  stadium: 'استاد التجربة',
  reputation: 80,
};

const TEST_AWAY = {
  id: 'away-test',
  name: 'نادي الخصم الاختباري',
  shortName: 'خصم',
  leagueId: 'premier',
  division: 1 as const,
  primaryColor: '#EF4444',
  secondaryColor: '#FFFFFF',
  accentColor: '#F59E0B',
  strength: 79,
  budget: 45,
  stadium: 'استاد الخصم',
  reputation: 78,
};

describe('3D Navigator & Movement Math', () => {
  it('maps broadcast camera (-Z forward) screen inputs identically to pitch XZ', () => {
    const up = transformScreenInputToPitch(0, -1, 0, -1);
    assert.ok(Math.abs(up.x) < 1e-6);
    assert.ok(Math.abs(up.z - -1) < 1e-6);
    assert.ok(Math.abs(up.magnitude - 1) < 1e-6);

    const right = transformScreenInputToPitch(1, 0, 0, -1);
    assert.ok(Math.abs(right.x - 1) < 1e-6);
    assert.ok(Math.abs(right.z) < 1e-6);
  });

  it('rotates movement vector naturally for behind-player (+X forward) camera', () => {
    // Camera facing +X: pressing Up (inputZ = -1) moves +X; pressing Right (inputX = +1) moves +Z
    const up = transformScreenInputToPitch(0, -1, 1, 0);
    assert.ok(Math.abs(up.x - 1) < 1e-6);
    assert.ok(Math.abs(up.z) < 1e-6);

    const right = transformScreenInputToPitch(1, 0, 1, 0);
    assert.ok(Math.abs(right.x) < 1e-6);
    assert.ok(Math.abs(right.z - 1) < 1e-6);
  });

  it('applies radial deadzone and analog throttling cleanly', () => {
    const dead = transformScreenInputToPitch(0.05, -0.05, 0, -1);
    assert.equal(dead.magnitude, 0);
    assert.equal(dead.x, 0);
    assert.equal(dead.z, 0);

    const half = transformScreenInputToPitch(0.56, 0, 0, -1);
    assert.ok(half.magnitude > 0.45 && half.magnitude < 0.55);
    assert.ok(half.x > 0.45 && half.x < 0.55);
  });

  it('computes waypoint steering with sprint when far and arrival when inside radius', () => {
    const far = computeWaypointSteering(0, 0, 15, 0);
    assert.equal(far.arrived, false);
    assert.equal(far.sprint, true);
    assert.ok(Math.abs(far.moveX - 1) < 1e-6);
    assert.ok(Math.abs(far.moveZ) < 1e-6);

    const close = computeWaypointSteering(14.5, 0.2, 15, 0, 1.25);
    assert.equal(close.arrived, true);
    assert.equal(close.moveX, 0);
    assert.equal(close.moveZ, 0);
  });

  it('clamps camera navigator orbit, zoom, and pan offsets and rotates camera around target', () => {
    const clamped = clampCameraNavigatorState({ orbitDeg: 180, zoom: 0.2, panX: 99, panZ: -99 });
    assert.equal(clamped.orbitDeg, 60);
    assert.equal(clamped.zoom, 0.7);
    assert.equal(clamped.panX, 22);
    assert.equal(clamped.panZ, -14);

    // 0° orbit and zoom 1 preserves base camera exactly
    const identity = applyCameraNavigatorTransform(0, 24, 42, 0, 1, 0, DEFAULT_CAMERA_NAVIGATOR);
    assert.equal(identity.camX, 0);
    assert.equal(identity.camY, 24);
    assert.equal(identity.camZ, 42);

    // +30° orbit preserves horizontal radius from target
    const orbited = applyCameraNavigatorTransform(0, 24, 40, 0, 1, 0, {
      orbitDeg: 30,
      zoom: 1,
      panX: 0,
      panZ: 0,
    });
    const r = Math.hypot(orbited.camX - orbited.targetX, orbited.camZ - orbited.targetZ);
    assert.ok(Math.abs(r - 40) < 1e-4);
    assert.ok(orbited.camX < 0);
  });

  it('finds best pass target along aim direction and respects manual mode', () => {
    const state = createUnifiedMatchState({
      homeClub: TEST_HOME,
      awayClub: TEST_AWAY,
      userClubId: TEST_HOME.id,
      seed: 42,
    });
    const passer = state.players.find((p) => p.team === 'home' && p.role === 'MID')!;
    const manual = findBestPassTarget3D(state.players, passer, 1, 0, 'manual', false);
    assert.equal(manual, null);

    const assisted = findBestPassTarget3D(state.players, passer, 1, 0, 'assisted', false);
    assert.ok(assisted !== null);
    assert.equal(assisted.team, 'home');
    assert.notEqual(assisted.id, passer.id);
    assert.notEqual(assisted.role, 'GK');
  });

  it('clamps pitch points and converts minimap normalized clicks inside bounds', () => {
    const clamped = clampPitchPoint(999, -999);
    assert.equal(clamped.x, PITCH_3D.halfLength - 1);
    assert.equal(clamped.z, -PITCH_3D.halfWidth + 1);

    const center = minimapNormToPitch(0.5, 0.5);
    assert.ok(Math.abs(center.x) < 1e-6);
    assert.ok(Math.abs(center.z) < 1e-6);
  });
});
