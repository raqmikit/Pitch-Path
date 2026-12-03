import test from 'node:test';
import assert from 'node:assert/strict';
import { HANSI_FLICK_PRESET, createManagerCareer } from '../game/managerEngine';
import {
  buildHallOfFameMutableFields,
  buildManagerCareerMutableFields,
  buildMatchLogFields,
} from './careerCloudPayloads';

test('buildManagerCareerMutableFields enforces blueprint length, integer, and array bounds', () => {
  const state = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    firstName: 'أ'.repeat(40),
    clubId: 'es-barcelona',
  });
  const payload = buildManagerCareerMutableFields(state);

  assert.equal(payload.version, 2);
  assert.equal(payload.coach.firstName.length, 24);
  assert.ok(payload.squad.length <= 32);
  assert.ok(payload.fixtures.length <= 380);
  assert.ok(payload.table.length <= 20);
  assert.ok(payload.news.length <= 10);

  // 16-club Botola Pro Inwi (MAR1) career must preserve all 16 table rows and 240 fixtures without truncation
  const marState = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    clubId: 'ma-wydad',
  });
  const marPayload = buildManagerCareerMutableFields(marState);
  assert.equal(marPayload.totalRounds, 30);
  assert.equal(marPayload.table.length, 16);
  assert.equal(marPayload.fixtures.length, 240);
});

test('buildHallOfFameMutableFields excludes PII and respects coachName and reputation constraints', () => {
  const state = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    clubId: 'ma-wydad',
  });
  const hof = buildHallOfFameMutableFields(state);

  assert.equal(hof.coachName, 'هانزي فليك');
  assert.ok(hof.reputation >= 1 && hof.reputation <= 100);
  assert.equal('email' in hof, false);
  assert.equal('phone' in hof, false);
});

test('buildMatchLogFields enforces terminal completed status and bounds', () => {
  const log = buildMatchLogFields('uid_123', 1, {
    fixtureId: 'r1-m0',
    round: 1,
    homeClubId: 'es-barcelona',
    awayClubId: 'es-realmadrid',
    homeGoals: 4,
    awayGoals: 0,
    userClubId: 'es-barcelona',
    outcome: 'V',
    managerRating: 9.6,
    simulated: true,
    seasonCompleted: false,
    stats: {
      homePossession: 59,
      awayPossession: 41,
      homeShots: 16,
      awayShots: 8,
      homeShotsOnTarget: 8,
      awayShotsOnTarget: 3,
      homeBigChances: 5,
      awayBigChances: 1,
      homePassAccuracy: 89,
      awayPassAccuracy: 81,
      homeXG: 2.95,
      awayXG: 0.74,
      homeCorners: 7,
      awayCorners: 3,
    },
    events: [],
    scorersSummaryAr: [],
  });

  assert.equal(log.status, 'completed');
  assert.equal(log.ownerId, 'uid_123');
  assert.equal(log.managerRating, 9.6);
  assert.equal(log.outcome, 'V');
});

test('buildManagerCareerMutableFields recovers cleanly from partial/legacy localStorage saves', () => {
  const base = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    clubId: 'ma-wydad',
  });
  const corrupted = {
    ...base,
    coach: {
      ...base.coach,
      attributes: null as unknown as typeof base.coach.attributes,
      trophies: ['legacy-string-trophy' as unknown as (typeof base.coach.trophies)[number]],
      languages: ['', 123 as unknown as string, 'العربية'],
    },
    board: null as unknown as typeof base.board,
    staff: undefined as unknown as typeof base.staff,
    personalLife: [] as unknown as typeof base.personalLife,
    pressQuestion: 'invalid' as unknown as typeof base.pressQuestion,
  };

  const payload = buildManagerCareerMutableFields(corrupted);
  assert.equal(typeof payload.coach.attributes, 'object');
  assert.notEqual(payload.coach.attributes, null);
  assert.deepEqual(payload.coach.trophies, []);
  assert.deepEqual(payload.coach.languages, ['العربية']);
  assert.equal(typeof payload.board, 'object');
  assert.notEqual(payload.board, null);
  assert.equal(typeof payload.staff, 'object');
  assert.equal(typeof payload.personalLife, 'object');
  assert.equal(Array.isArray(payload.personalLife), false);
  assert.equal(payload.pressQuestion, null);
});

test('CAREER_ALLOWED_KEYS and HOF_ALLOWED_KEYS match payload builders exactly', async () => {
  const { CAREER_ALLOWED_KEYS, HOF_ALLOWED_KEYS } = await import('./careerCloudPayloads');
  const state = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    clubId: 'es-barcelona',
  });
  const careerDocKeys = [
    'ownerId',
    ...Object.keys(buildManagerCareerMutableFields(state)),
    'createdAt',
    'updatedAt',
  ];
  for (const key of careerDocKeys) {
    assert.ok(CAREER_ALLOWED_KEYS.has(key), `Unexpected career key: ${key}`);
  }
  assert.equal(careerDocKeys.length, CAREER_ALLOWED_KEYS.size);

  const hofDocKeys = [
    'ownerId',
    ...Object.keys(buildHallOfFameMutableFields(state)),
    'visibility',
    'createdAt',
    'updatedAt',
  ];
  for (const key of hofDocKeys) {
    assert.ok(HOF_ALLOWED_KEYS.has(key), `Unexpected hallOfFame key: ${key}`);
  }
  assert.equal(hofDocKeys.length, HOF_ALLOWED_KEYS.size);
});
