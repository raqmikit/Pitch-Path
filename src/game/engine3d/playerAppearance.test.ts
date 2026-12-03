import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFootballerPose,
  contrastInkColor,
  createZeroPose,
  derivePlayerAppearance,
  hashPlayerSeed,
  resolveClubKitPattern,
} from './playerAppearance';
import { PlayerAnimState } from './types';

test('hashPlayerSeed and derivePlayerAppearance are deterministic and varied across a squad', () => {
  const a1 = derivePlayerAppearance('p-1', 'Lamine Yamal', 19, 'FWD');
  const a2 = derivePlayerAppearance('p-1', 'Lamine Yamal', 19, 'FWD');
  assert.deepEqual(a1, a2);
  assert.equal(hashPlayerSeed('p-1', 'Lamine Yamal', 19), a1.seed);

  // Across 22 players we should see multiple hairstyles & accents
  const hairs = new Set<string>();
  for (let i = 1; i <= 22; i++) {
    const prof = derivePlayerAppearance(`sq-${i}`, `Player ${i}`, i, i === 1 ? 'GK' : 'MID');
    hairs.add(prof.hairStyle);
    if (i === 1) {
      assert.equal(prof.sleeveStyle, 'long_undershirt');
      assert.equal(prof.wristTape, 'both');
    }
  }
  assert.ok(hairs.size >= 4, `expected diverse hairstyles across squad, got ${hairs.size}`);
});

test('resolveClubKitPattern assigns authentic patterns to iconic clubs', () => {
  assert.equal(
    resolveClubKitPattern({
      id: 'barcelona',
      name: 'FC Barcelona',
      primaryColor: '#A50044',
      secondaryColor: '#004D98',
    }),
    'vertical_stripes'
  );
  assert.equal(
    resolveClubKitPattern({
      id: 'arsenal',
      name: 'Arsenal',
      primaryColor: '#EF0107',
      secondaryColor: '#FFFFFF',
    }),
    'contrast_sleeves'
  );
  assert.equal(
    resolveClubKitPattern({
      id: 'real-madrid',
      name: 'Real Madrid',
      primaryColor: '#FFFFFF',
      secondaryColor: '#1E3A8A',
    }),
    'solid_trim'
  );
  assert.equal(contrastInkColor('#FFFFFF'), '#0F172A');
  assert.equal(contrastInkColor('#0F172A'), '#FFFFFF');
});

test('computeFootballerPose obeys anatomical joint bounds across all animation states', () => {
  const states: PlayerAnimState[] = [
    'idle',
    'walk',
    'jog',
    'dribble',
    'sprint',
    'pass',
    'shoot',
    'tackle',
    'dive',
    'celebrate',
    'stunned',
  ];
  const pose = createZeroPose();

  for (const state of states) {
    for (let step = 0; step < 12; step++) {
      const phase = (step / 12) * Math.PI * 2;
      computeFootballerPose(state, phase, step % 2 === 0 ? 1 : -1, step * 0.25, pose);

      for (const [k, v] of Object.entries(pose)) {
        assert.ok(Number.isFinite(v), `non-finite ${k} in state ${state}`);
      }
      // Knees must never hyper-extend forward (> 0)
      assert.ok(
        pose.leftKneeZ <= 0.01 && pose.rightKneeZ <= 0.01,
        `knee hyper-extended in ${state}: L=${pose.leftKneeZ}, R=${pose.rightKneeZ}`
      );
      // Elbows bend forward (>= 0)
      assert.ok(
        pose.leftElbowZ >= 0 && pose.rightElbowZ >= 0,
        `elbow hyper-extended in ${state}: L=${pose.leftElbowZ}, R=${pose.rightElbowZ}`
      );
    }
  }
});

test('sprint cycle produces dynamic knee bend and arm pump', () => {
  const pose = createZeroPose();
  let maxKneeFold = 0;
  let maxElbowBend = 0;
  for (let i = 0; i < 24; i++) {
    computeFootballerPose('sprint', (i / 24) * Math.PI * 2, 0, i * 0.1, pose);
    maxKneeFold = Math.max(maxKneeFold, -pose.leftKneeZ, -pose.rightKneeZ);
    maxElbowBend = Math.max(maxElbowBend, pose.leftElbowZ, pose.rightElbowZ);
  }
  assert.ok(maxKneeFold > 1.0, `expected deep sprint knee fold, got ${maxKneeFold}`);
  assert.ok(maxElbowBend > 1.2, `expected athletic sprint elbow bend, got ${maxElbowBend}`);
});
