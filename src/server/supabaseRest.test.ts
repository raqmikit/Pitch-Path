import test from 'node:test';
import assert from 'node:assert/strict';
import { HANSI_FLICK_PRESET, createManagerCareer } from '../game/managerEngine.ts';
import {
  buildCareerRow,
  buildHallOfFameRow,
  buildMatchLogRow,
  getSupabaseRestConfig,
  isSafeUid,
  normalizeSupabaseRestUrl,
} from './supabaseRest.ts';

test('normalizeSupabaseRestUrl accepts valid HTTPS supabase.co URLs and rejects SSRF targets', () => {
  assert.equal(
    normalizeSupabaseRestUrl('https://xlgabtotcflyslhxzlkn.supabase.co/rest/v1/'),
    'https://xlgabtotcflyslhxzlkn.supabase.co/rest/v1'
  );
  assert.equal(
    normalizeSupabaseRestUrl('https://xlgabtotcflyslhxzlkn.supabase.co'),
    'https://xlgabtotcflyslhxzlkn.supabase.co/rest/v1'
  );

  // Reject non-HTTPS, loopback, metadata IP, embedded credentials, and non-supabase hosts
  assert.equal(normalizeSupabaseRestUrl('http://xlgabtotcflyslhxzlkn.supabase.co'), null);
  assert.equal(normalizeSupabaseRestUrl('https://127.0.0.1/rest/v1'), null);
  assert.equal(normalizeSupabaseRestUrl('https://localhost:54321/rest/v1'), null);
  assert.equal(normalizeSupabaseRestUrl('https://169.254.169.254/latest/meta-data'), null);
  assert.equal(normalizeSupabaseRestUrl('https://evil.com/supabase.co'), null);
  assert.equal(normalizeSupabaseRestUrl('https://user:pass@xlgabtotcflyslhxzlkn.supabase.co'), null);
  assert.equal(normalizeSupabaseRestUrl(''), null);
});

test('getSupabaseRestConfig returns null when server env vars are missing', () => {
  assert.equal(getSupabaseRestConfig({}), null);
  assert.equal(
    getSupabaseRestConfig({ SUPABASE_URL: 'https://xlgabtotcflyslhxzlkn.supabase.co' }),
    null
  );
  const cfg = getSupabaseRestConfig({
    SUPABASE_URL: 'https://xlgabtotcflyslhxzlkn.supabase.co/rest/v1/',
    SUPABASE_SECRET_KEY: 'test-key-from-env',
  });
  assert.deepEqual(cfg, {
    restBaseUrl: 'https://xlgabtotcflyslhxzlkn.supabase.co/rest/v1',
    apiKey: 'test-key-from-env',
  });
});

test('isSafeUid blocks filter injection characters and accepts legacy owner IDs', () => {
  assert.equal(isSafeUid('l6rqQ4TVGIRropZW64yEiyjAAup2'), true);
  assert.equal(isSafeUid('uid_123-abc'), true);
  assert.equal(isSafeUid('uid&or=(owner_id.neq.x)'), false);
  assert.equal(isSafeUid('../admin'), false);
  assert.equal(isSafeUid(''), false);
});

test('buildCareerRow, buildHallOfFameRow, and buildMatchLogRow enforce owner binding and exclude PII', () => {
  const career = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    clubId: 'es-barcelona',
  });
  const uid = 'l6rqQ4TVGIRropZW64yEiyjAAup2';
  const row = buildCareerRow(uid, career);
  assert.equal(row.owner_id, uid);
  assert.equal(row.version, 2);
  assert.equal(row.club_id, 'es-barcelona');
  assert.equal(row.state.version, 2);

  const hof = buildHallOfFameRow(uid, career);
  assert.equal(hof.owner_id, uid);
  assert.equal(hof.visibility, 'public');
  assert.equal('email' in hof, false);

  const log = buildMatchLogRow(
    uid,
    1,
    {
      fixtureId: 'r1-m0',
      round: 1,
      homeClubId: 'es-barcelona',
      awayClubId: 'es-realmadrid',
      homeGoals: 3,
      awayGoals: 1,
      userClubId: 'es-barcelona',
      outcome: 'V',
      managerRating: 8.7,
      simulated: false,
      seasonCompleted: false,
      stats: {
        homePossession: 58,
        awayPossession: 42,
        homeShots: 14,
        awayShots: 6,
        homeShotsOnTarget: 7,
        awayShotsOnTarget: 2,
        homeBigChances: 4,
        awayBigChances: 1,
        homePassAccuracy: 90,
        awayPassAccuracy: 82,
        homeXG: 2.4,
        awayXG: 0.7,
        homeCorners: 6,
        awayCorners: 2,
      },
      events: [],
      scorersSummaryAr: [],
    },
    's1-r1-test'
  );
  assert.equal(log.match_id, 's1-r1-test');
  assert.equal(log.owner_id, uid);
  assert.equal(log.status, 'completed');
});
