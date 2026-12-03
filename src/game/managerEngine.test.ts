import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DATA_SOURCES_CATALOG,
  ENGLISH_DOMESTIC_CUPS,
  HISTORICAL_ERAS,
  MOROCCAN_DOMESTIC_CUPS,
  WEEKLY_TRAINING_SCHEDULE,
  WORLD_CLUBS,
  WORLD_CONTINENTS,
  WORLD_COUNTRIES,
  WORLD_LEAGUES,
  computeMarketValueEstimate,
  computePlayerDetailedAttrs,
  getClubsByCountry,
  getClubsByLeague,
  getCountriesByContinent,
  getDomesticCupDefsByCountry,
  getLeaguesByCountry,
} from '../data/worldDatabase';
import {
  DAILY_TIMELINE_SLOTS,
  DEFAULT_DAILY_SCHEDULE,
  HANSI_FLICK_PRESET,
  acceptManagerJobOffer,
  advanceInGameTime,
  advanceManagerSeason,
  answerPressConference,
  buildEnglishDomesticCups,
  buildMoroccanDomesticCups,
  buyTransferTarget,
  completeAgendaSlot,
  computeAnalyticsOverview,
  computeClubFinancialReport,
  createManagerCareer,
  evaluateJobInterview,
  generateInboxForRound,
  getNextUserFixture,
  handleBoardRequest,
  performPersonalLifeAction,
  playDomesticCupRound,
  promoteYouthTalent,
  recordManagerMatchAndAdvance,
  resolveInboxMessage,
  runTeamTraining,
  searchWorldEntities,
  sellSquadPlayer,
  simulateDetailedMatch,
  talkToSquadPlayer,
  updateDailySchedule,
  updateExperienceSettings,
  updateTactics,
  upgradeStaffMember,
} from './managerEngine';

test('World database covers all 4 requested continents with countries, leagues, divisions, and 8 clubs per league', () => {
  assert.equal(WORLD_CONTINENTS.length, 4);
  const ids = WORLD_CONTINENTS.map((c) => c.id);
  assert.deepEqual(ids, ['europe', 'africa', 'americas', 'asia']);

  for (const cont of WORLD_CONTINENTS) {
    const countries = getCountriesByContinent(cont.id);
    assert.ok(countries.length >= 3, `Expected >= 3 countries in ${cont.id}`);
  }

  for (const country of WORLD_COUNTRIES) {
    const leagues = getLeaguesByCountry(country.id);
    assert.ok(leagues.length >= 1, `Expected >= 1 league in ${country.id}`);
  }

  for (const league of WORLD_LEAGUES) {
    const clubs = getClubsByLeague(league.id);
    const expectedCount = league.id === 'ma-botola1' || league.id === 'ma-botola2' ? 16 : 8;
    assert.equal(clubs.length, expectedCount, `Expected ${expectedCount} clubs in ${league.id}`);
  }

  assert.ok(WORLD_CLUBS.length >= 176);
});

test('Hansi Flick preset creates FC Barcelona career with 4-2-3-1 high pressing and authentic squad', () => {
  const career = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    clubId: 'es-barcelona',
  });

  assert.equal(career.coach.firstName, 'هانزي');
  assert.equal(career.coach.lastName, 'فليك');
  assert.equal(career.tactics.formation, '4-2-3-1');
  assert.equal(career.tactics.pressing, 'high');
  assert.equal(career.tactics.defensiveLine, 'high');
  assert.equal(career.squad.filter((p) => p.isStarter).length, 11);
  assert.ok(career.squad.some((p) => p.name === 'لامين يامال'));
  assert.ok(career.squad.some((p) => p.name === 'بيدري'));
});

test('simulateDetailedMatch produces consistent FM stats with possession summing to 100%', () => {
  const career = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    clubId: 'ma-wydad',
  });
  const fixture = getNextUserFixture(career);
  assert.ok(fixture);

  const sim = simulateDetailedMatch(career, fixture, 4242);
  assert.equal(sim.stats.homePossession + sim.stats.awayPossession, 100);
  assert.ok(sim.stats.homeShots >= sim.stats.homeShotsOnTarget);
  assert.ok(sim.stats.awayShots >= sim.stats.awayShotsOnTarget);
  assert.ok(sim.stats.homeXG > 0 && sim.stats.awayXG > 0);
  assert.ok(sim.managerRating >= 4.5 && sim.managerRating <= 9.8);
});

test('Transfers buy & sell update squad list and transfer budget accurately', () => {
  const career = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    clubId: 'sa-hilal',
  });
  const target = career.transferMarket.find((t) => t.askingPrice <= career.board.transferBudget);
  assert.ok(target, 'Expected affordable transfer target for Al-Hilal');

  const buyRes = buyTransferTarget(career, target.id);
  assert.equal(buyRes.success, true);
  assert.ok(buyRes.state.board.transferBudget < career.board.transferBudget);
  assert.ok(buyRes.state.squad.some((p) => p.name === target.name));

  const benchPlayer = buyRes.state.squad.find((p) => !p.isStarter)!;
  const sellRes = sellSquadPlayer(buyRes.state, benchPlayer.id);
  assert.equal(sellRes.success, true);
  assert.ok(sellRes.state.board.transferBudget > buyRes.state.board.transferBudget);
  assert.ok(!sellRes.state.squad.some((p) => p.id === benchPlayer.id));
});

test('Training, youth promotion, tactics, board requests, staff upgrades, press, and personal life work end-to-end', () => {
  let state = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    license: 'رخصة ابتدائية',
    clubId: 'es-barcelona',
  });

  state = updateTactics(state, { formation: '4-3-3', tempo: 'normal' });
  assert.equal(state.tactics.formation, '4-3-3');

  state = runTeamTraining(state, 'gegenpress');
  assert.equal(state.trainedThisRound, true);

  const countBeforeYouth = state.squad.length;
  state = promoteYouthTalent(state);
  assert.equal(state.squad.length, countBeforeYouth + 1);

  const boardRes = handleBoardRequest(state, 'extra_budget');
  assert.equal(boardRes.success, true);
  assert.ok(boardRes.state.board.transferBudget > state.board.transferBudget);

  const staffRes = upgradeStaffMember(boardRes.state, 'scoutLevel');
  assert.equal(staffRes.success, true);
  assert.equal(staffRes.state.staff.scoutLevel, state.staff.scoutLevel + 1);

  const afterPress = answerPressConference(staffRes.state, 0);
  assert.equal(afterPress.pressQuestion?.answered, true);

  const licRes = performPersonalLifeAction(afterPress, 'study_license');
  assert.equal(licRes.success, true);
  assert.equal(licRes.state.coach.license, 'رخصة قارية B');
});

test('Full season produces recap and advances cleanly to Season 2, and job offers switch clubs', () => {
  let state = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    clubId: 'ma-mat', // Botola Pro 2 (16 clubs, 30 rounds)
  });

  for (let r = 1; r <= state.totalRounds; r++) {
    const f = getNextUserFixture(state);
    assert.ok(f);
    const sim = simulateDetailedMatch(state, f, r * 77);
    state = recordManagerMatchAndAdvance(state, {
      fixtureId: f.id,
      homeGoals: sim.homeGoals,
      awayGoals: sim.awayGoals,
      simulated: true,
      stats: sim.stats,
      events: sim.events,
      userScorers: sim.userScorers,
      scorersSummaryAr: sim.scorersSummaryAr,
      managerRating: sim.managerRating,
    });
  }

  assert.ok(state.pendingSeasonRecap, 'Expected season recap at final round');
  const s2 = advanceManagerSeason(state);
  assert.equal(s2.season, 2);
  assert.equal(s2.currentRound, 1);

  const clubOffer = s2.jobOffers.find((o) => o.type === 'club' && s2.coach.reputation >= o.reputationRequired);
  if (clubOffer) {
    const moved = acceptManagerJobOffer(s2, clubOffer.id);
    assert.equal(moved.success, true);
    assert.equal(moved.state.clubId, clubOffer.clubId);
  }
});

test('GDD v2.1: Loan deals (18%), Free Agents (0€), and blocking sale of loaned players work accurately', () => {
  const career = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    clubId: 'es-barcelona',
    eraId: '2010',
    coachRoleAr: 'مدير رياضي ومدرب (General Manager)',
  });

  assert.equal(career.board.eraId, '2010');
  assert.equal(career.board.coachRoleAr, 'مدير رياضي ومدرب (General Manager)');

  // Free agent signing costs 0€
  const freeTarget = career.transferMarket.find((t) => t.askingPrice === 0);
  assert.ok(freeTarget, 'Expected free agent target in transfer market');
  const freeRes = buyTransferTarget(career, freeTarget.id, 'permanent');
  assert.equal(freeRes.success, true);
  assert.equal(freeRes.state.board.transferBudget, career.board.transferBudget);

  // Loan signing costs ~18% of negotiated price and marks isLoan = true
  const paidTarget = freeRes.state.transferMarket.find((t) => t.askingPrice > 0 && t.askingPrice <= 40_000_000);
  assert.ok(paidTarget, 'Expected paid target for loan');
  const loanRes = buyTransferTarget(freeRes.state, paidTarget.id, 'loan');
  assert.equal(loanRes.success, true);
  const loanedPlayer = loanRes.state.squad.find((p) => p.name === paidTarget.name);
  assert.ok(loanedPlayer);
  assert.equal(loanedPlayer.isLoan, true);
  assert.equal(loanedPlayer.contractYears, 1);

  // Selling a loaned player must be rejected
  const sellLoanRes = sellSquadPlayer(loanRes.state, loanedPlayer.id);
  assert.equal(sellLoanRes.success, false);
});

test('GDD v2.1: 1-on-1 talks, 24h daily schedule, job interview, financial report, detailed player attrs & PPDA analytics', () => {
  const career = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    clubId: 'es-barcelona',
  });

  // Detailed player attrs & Market Value calculator
  const firstPlayer = career.squad[0];
  const detailed = computePlayerDetailedAttrs(firstPlayer);
  assert.ok(detailed.technical.length >= 4);
  assert.ok(detailed.physical.length >= 4);
  assert.ok(detailed.mental.length >= 4);
  const mvLong = computeMarketValueEstimate(20_000_000, 22, 84, 92, 5);
  const mvShort = computeMarketValueEstimate(20_000_000, 22, 84, 92, 1);
  assert.ok(mvLong > mvShort, 'Longer contract should yield higher estimated market value');

  // 1-on-1 player talk
  const talkRes = talkToSquadPlayer(career, firstPlayer.id, 'praise');
  assert.equal(talkRes.success, true);
  const updatedPlayer = talkRes.state.squad.find((p) => p.id === firstPlayer.id)!;
  assert.ok((updatedPlayer.relationship ?? 0) > (firstPlayer.relationship ?? 75));

  // 24h daily schedule validation
  const badSched = updateDailySchedule(career, { ...DEFAULT_DAILY_SCHEDULE, sleep: 10 });
  assert.equal(badSched.success, false);
  const goodSched = updateDailySchedule(career, {
    sleep: 8,
    training: 5,
    tactics: 4,
    education: 2,
    family: 3,
    rest: 2,
  });
  assert.equal(goodSched.success, true);
  assert.equal(goodSched.state.personalLife.dailySchedule?.tactics, 4);

  // Job interview evaluation
  const clubOffer = career.jobOffers.find((o) => o.type === 'club');
  assert.ok(clubOffer);
  const interviewGood = evaluateJobInterview(career, clubOffer.id, [0, 0, 0]);
  const interviewBad = evaluateJobInterview(career, clubOffer.id, [2, 2, 2]);
  assert.ok(interviewGood.acceptancePct > interviewBad.acceptancePct);

  // Financial report & world catalog constants
  const fin = computeClubFinancialReport(career);
  assert.ok(fin.totalRevenue > 0);
  assert.ok(fin.totalExpenses > 0);
  assert.equal(fin.netBalance, fin.totalRevenue - fin.totalExpenses);
  assert.equal(HISTORICAL_ERAS.length, 5);
  assert.equal(WEEKLY_TRAINING_SCHEDULE.length, 7);
  assert.ok(DATA_SOURCES_CATALOG.length >= 5);

  // Advanced match analytics (PPDA, Field Tilt, Progressive Passes, High Turnovers)
  const fixture = getNextUserFixture(career)!;
  const sim = simulateDetailedMatch(career, fixture, 9001);
  assert.ok(typeof sim.stats.homePPDA === 'number' && sim.stats.homePPDA >= 5.5);
  assert.ok(typeof sim.stats.awayPPDA === 'number' && sim.stats.awayPPDA >= 5.5);
  assert.equal((sim.stats.homeFieldTilt ?? 0) + (sim.stats.awayFieldTilt ?? 0), 100);
  assert.ok((sim.stats.homeProgressivePasses ?? 0) > 0);
  assert.ok((sim.stats.homeHighTurnovers ?? 0) > 0);
});

test('FCL UX v3: Inbox generation & resolution, Agenda clock/slots, Realism settings, Analytics xG, Bank ledger & Global search', () => {
  let state = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    clubId: 'es-barcelona',
  });

  // 1. Initial Inbox, Clock, Experience Settings & Bank Ledger
  assert.ok((state.board.inbox?.length ?? 0) >= 5);
  assert.equal(state.board.clock?.dayIndex, 0);
  assert.equal(state.board.clock?.hour, 8);
  assert.equal(state.board.experienceSettings?.theme, 'dark');
  assert.ok((state.personalLife.bankTransactions?.length ?? 0) >= 2);

  // 2. Inbox resolution (medical_rest, board_meeting, scout_shortlist, press_accept)
  const medMsg = state.board.inbox!.find((m) => m.actionType === 'medical_rest')!;
  const medRes = resolveInboxMessage(state, medMsg.id, true);
  assert.equal(medRes.success, true);
  assert.equal(medRes.state.board.inbox!.find((m) => m.id === medMsg.id)?.resolved, true);
  state = medRes.state;

  const boardMsg = state.board.inbox!.find((m) => m.actionType === 'board_meeting')!;
  const confBefore = state.board.confidence;
  const boardRes = resolveInboxMessage(state, boardMsg.id, true);
  assert.equal(boardRes.success, true);
  assert.ok(boardRes.state.board.confidence >= confBefore);
  state = boardRes.state;

  const scoutMsg = state.board.inbox!.find((m) => m.actionType === 'scout_shortlist')!;
  const negBefore = state.coach.attributes.negotiation;
  state = resolveInboxMessage(state, scoutMsg.id, true).state;
  assert.equal(state.coach.attributes.negotiation, negBefore + 1);

  const pressMsg = state.board.inbox!.find((m) => m.actionType === 'press_accept')!;
  const mediaBefore = state.personalLife.mediaRating;
  state = resolveInboxMessage(state, pressMsg.id, true).state;
  assert.ok(state.personalLife.mediaRating > mediaBefore);

  // 3. Agenda Daily Timeline Slots & Time Advance
  assert.equal(DAILY_TIMELINE_SLOTS.length, 9);
  const slotRes = completeAgendaSlot(state, 'slot-14');
  assert.equal(slotRes.success, true);
  assert.ok(slotRes.state.board.clock!.completedSlots.includes('slot-14'));
  // Duplicate slot completion should fail cleanly
  assert.equal(completeAgendaSlot(slotRes.state, 'slot-14').success, false);
  state = slotRes.state;

  const afterHour = advanceInGameTime(state, 'hour');
  assert.equal(afterHour.state.board.clock!.hour, 16);
  const afterDay = advanceInGameTime(afterHour.state, 'day');
  assert.equal(afterDay.state.board.clock!.dayIndex, 1);
  assert.equal(afterDay.state.board.clock!.completedSlots.length, 0);
  const afterMatchday = advanceInGameTime(afterDay.state, 'matchday');
  assert.equal(afterMatchday.readyForMatch, true);
  assert.equal(afterMatchday.state.board.clock!.dayIndex, 5);
  state = afterMatchday.state;

  // 4. Experience Settings & Theme
  state = updateExperienceSettings(state, {
    realismLevel: 'hardcore',
    hideExactAttributes: true,
    enableTaxes: true,
    theme: 'light',
  });
  assert.equal(state.board.experienceSettings?.hideExactAttributes, true);
  assert.equal(state.board.experienceSettings?.theme, 'light');

  // 5. Match advancement records xG history, refreshes inbox/clock, and logs taxed salary in bankTransactions
  const fixture = getNextUserFixture(state)!;
  const sim = simulateDetailedMatch(state, fixture, 7777);
  const afterMatch = recordManagerMatchAndAdvance(state, {
    fixtureId: fixture.id,
    homeGoals: sim.homeGoals,
    awayGoals: sim.awayGoals,
    simulated: true,
    stats: sim.stats,
    events: sim.events,
    userScorers: sim.userScorers,
    scorersSummaryAr: sim.scorersSummaryAr,
    managerRating: sim.managerRating,
  });
  assert.equal(afterMatch.board.xgHistory?.length, 1);
  assert.equal(afterMatch.board.clock?.dayIndex, 0);
  assert.ok(afterMatch.personalLife.bankTransactions!.some((tx) => tx.labelAr.includes('الضريبة')));

  // 6. Analytics overview & Global contextual search
  const overview = computeAnalyticsOverview(afterMatch);
  assert.equal(overview.xgSeries.length, 1);
  assert.ok(overview.avgXGFor > 0);
  assert.ok(overview.pressStyleNoteAr.length > 10);

  const searchRes = searchWorldEntities(afterMatch, 'لامين');
  assert.ok(searchRes.some((r) => r.type === 'squad' && r.titleAr.includes('لامين')));
  const clubSearch = searchWorldEntities(afterMatch, 'الوداد');
  assert.ok(clubSearch.some((r) => r.type === 'club'));

  // 7. generateInboxForRound helper creates 5 categorized items
  const freshInbox = generateInboxForRound(3, 'برشلونة', afterMatch.squad, 'ريال مدريد');
  assert.equal(freshInbox.length, 5);
});

test('England Transfermarkt Pyramid (GB1–GB4), Multi-Tier Promotion/Relegation, FA Cup (FAC) & EFL Cup (CGB)', () => {
  const enLeagues = getLeaguesByCountry('england');
  assert.equal(enLeagues.length, 4);
  assert.deepEqual(
    enLeagues.map((l) => l.transfermarktCode),
    ['GB1', 'GB2', 'GB3', 'GB4']
  );
  assert.deepEqual(
    enLeagues.map((l) => l.tier),
    [1, 2, 3, 4]
  );

  const enClubs = getClubsByCountry('england');
  assert.equal(enClubs.length, 32);
  assert.equal(ENGLISH_DOMESTIC_CUPS.length, 2);

  // Starting in EFL League Two (GB4) initializes both FA Cup (FAC) and EFL Cup (CGB)
  let state = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    clubId: 'en-nottscounty',
  });
  assert.equal(state.leagueId, 'en-league2');
  assert.equal(state.board.domesticCups?.length, 2);
  assert.deepEqual(
    state.board.domesticCups?.map((c) => c.code),
    ['FAC', 'CGB']
  );

  // Both cups have 8 Round-of-16 ties (16 unique English clubs spanning all 4 tiers, including user)
  for (const cup of state.board.domesticCups!) {
    assert.equal(cup.ties.length, 8);
    const clubIds = cup.ties.flatMap((t) => [t.homeClubId, t.awayClubId]);
    assert.equal(new Set(clubIds).size, 16);
    assert.ok(clubIds.includes('en-nottscounty'));
  }

  // Play all 4 knockout stages of FA Cup to Wembley Final
  for (let stage = 0; stage < 4; stage++) {
    const res = playDomesticCupRound(state, 'en-fa-cup', 500 + stage * 111);
    assert.equal(res.success, true);
    state = res.state;
  }
  const faCupFinal = state.board.domesticCups!.find((c) => c.id === 'en-fa-cup')!;
  assert.equal(faCupFinal.completed, true);
  assert.ok(faCupFinal.championClubId, 'Expected FA Cup champion crowned at Wembley');
  assert.equal(faCupFinal.ties.length, 15); // 8 + 4 + 2 + 1 = 15 knockout ties

  // Multi-tier promotion: League Two (Tier 4) -> League One (Tier 3)
  const promotedState = advanceManagerSeason({
    ...state,
    pendingSeasonRecap: {
      season: 1,
      clubId: state.clubId,
      leagueId: 'en-league2',
      finalRank: 1,
      points: 34,
      won: 11,
      drawn: 1,
      lost: 2,
      goalsFor: 28,
      goalsAgainst: 11,
      championClubId: state.clubId,
      promoted: true,
      relegated: false,
      qualifiedContinental: false,
      boardVerdictAr: 'صعود تاريخي',
      trophiesWon: [],
      prizeMoney: 1_800_000,
    },
  });
  assert.equal(promotedState.leagueId, 'en-league1');
  assert.equal(promotedState.board.domesticCups?.length, 2);
  assert.equal(promotedState.board.domesticCups?.[0].season, 2);
  assert.equal(promotedState.board.domesticCups?.[0].completed, false);

  // Multi-tier relegation: Championship (Tier 2) -> League One (Tier 3)
  const champState = createManagerCareer({ ...HANSI_FLICK_PRESET, clubId: 'en-leeds' });
  const relegatedState = advanceManagerSeason({
    ...champState,
    pendingSeasonRecap: {
      season: 1,
      clubId: champState.clubId,
      leagueId: 'en-championship',
      finalRank: 8,
      points: 9,
      won: 2,
      drawn: 3,
      lost: 9,
      goalsFor: 10,
      goalsAgainst: 25,
      championClubId: 'en-burnley',
      promoted: false,
      relegated: true,
      qualifiedContinental: false,
      boardVerdictAr: 'هبوط إلى الليغ وان',
      trophiesWon: [],
      prizeMoney: 2_000_000,
    },
  });
  assert.equal(relegatedState.leagueId, 'en-league1');

  // buildEnglishDomesticCups deterministic check
  const cupsDirect = buildEnglishDomesticCups('en-arsenal', 1);
  assert.equal(cupsDirect.length, 2);
});

test('Morocco Competitions: Botola Pro Inwi (MAR1, 16 clubs), Botola Pro 2 (MAR2, 16 clubs), Promotion/Relegation & Coupe du Trône (MARP)', () => {
  const maLeagues = getLeaguesByCountry('morocco');
  assert.equal(maLeagues.length, 2);
  assert.deepEqual(
    maLeagues.map((l) => l.transfermarktCode),
    ['MAR1', 'MAR2']
  );
  assert.deepEqual(
    maLeagues.map((l) => l.tier),
    [1, 2]
  );

  const mar1Clubs = getClubsByLeague('ma-botola1');
  const mar2Clubs = getClubsByLeague('ma-botola2');
  assert.equal(mar1Clubs.length, 16);
  assert.equal(mar2Clubs.length, 16);
  assert.equal(getClubsByCountry('morocco').length, 32);
  assert.equal(MOROCCAN_DOMESTIC_CUPS.length, 1);
  assert.equal(getDomesticCupDefsByCountry('morocco')[0]?.code, 'MARP');

  // Starting in Botola Pro Inwi (MAR1) generates 30 rounds, 240 fixtures, 16 standings rows, and Coupe du Trône (MARP)
  let state = createManagerCareer({
    ...HANSI_FLICK_PRESET,
    clubId: 'ma-wydad',
  });
  assert.equal(state.leagueId, 'ma-botola1');
  assert.equal(state.totalRounds, 30);
  assert.equal(state.table.length, 16);
  assert.equal(state.fixtures.length, 240);
  assert.equal(state.board.domesticCups?.length, 1);
  assert.equal(state.board.domesticCups?.[0]?.id, 'ma-coupe-du-trone');
  assert.equal(state.board.domesticCups?.[0]?.code, 'MARP');
  assert.ok(state.board.domesticCups?.[0]?.finalVenueAr?.includes('الرباط'));

  const throneCup = state.board.domesticCups![0];
  assert.equal(throneCup.ties.length, 8);
  const cupClubIds = throneCup.ties.flatMap((t) => [t.homeClubId, t.awayClubId]);
  assert.equal(new Set(cupClubIds).size, 16);
  assert.ok(cupClubIds.includes('ma-wydad'));
  // Ensure clubs from both MAR1 and MAR2 appear in the Coupe du Trône bracket
  const mar2IdSet = new Set(mar2Clubs.map((c) => c.id));
  assert.ok(cupClubIds.some((id) => mar2IdSet.has(id)), 'Expected Botola Pro 2 clubs in Coupe du Trône');

  // Play all 4 knockout rounds of Coupe du Trône up to Rabat final
  for (let stage = 0; stage < 4; stage++) {
    const res = playDomesticCupRound(state, 'ma-coupe-du-trone', 900 + stage * 73);
    assert.equal(res.success, true);
    state = res.state;
  }
  const finalCup = state.board.domesticCups!.find((c) => c.id === 'ma-coupe-du-trone')!;
  assert.equal(finalCup.completed, true);
  assert.ok(finalCup.championClubId, 'Expected Coupe du Trône champion crowned in Rabat');
  assert.equal(finalCup.ties.length, 15);

  // Botola Pro 2 (MAR2) -> Botola Pro Inwi (MAR1) promotion & fresh Season 2 Coupe du Trône
  const mar2State = createManagerCareer({ ...HANSI_FLICK_PRESET, clubId: 'ma-mat' });
  assert.equal(mar2State.leagueId, 'ma-botola2');
  assert.equal(mar2State.totalRounds, 30);
  assert.equal(mar2State.table.length, 16);
  assert.equal(mar2State.board.domesticCups?.[0]?.code, 'MARP');

  const promotedToMar1 = advanceManagerSeason({
    ...mar2State,
    pendingSeasonRecap: {
      season: 1,
      clubId: 'ma-mat',
      leagueId: 'ma-botola2',
      finalRank: 1,
      points: 68,
      won: 20,
      drawn: 8,
      lost: 2,
      goalsFor: 52,
      goalsAgainst: 19,
      championClubId: 'ma-mat',
      promoted: true,
      relegated: false,
      qualifiedContinental: false,
      boardVerdictAr: 'صعود مستحق إلى البطولة الاحترافية إنوي 1',
      trophiesWon: [],
      prizeMoney: 1_500_000,
    },
  });
  assert.equal(promotedToMar1.leagueId, 'ma-botola1');
  assert.equal(promotedToMar1.totalRounds, 30);
  assert.equal(promotedToMar1.table.length, 16);
  assert.equal(promotedToMar1.board.domesticCups?.[0]?.season, 2);
  assert.equal(promotedToMar1.board.domesticCups?.[0]?.completed, false);

  // Botola Pro Inwi (MAR1) -> Botola Pro 2 (MAR2) relegation
  const relegatedToMar2 = advanceManagerSeason({
    ...state,
    pendingSeasonRecap: {
      season: 1,
      clubId: 'ma-wydad',
      leagueId: 'ma-botola1',
      finalRank: 16,
      points: 20,
      won: 4,
      drawn: 8,
      lost: 18,
      goalsFor: 22,
      goalsAgainst: 48,
      championClubId: 'ma-asfar',
      promoted: false,
      relegated: true,
      qualifiedContinental: false,
      boardVerdictAr: 'هبوط إلى البطولة الاحترافية 2',
      trophiesWon: [],
      prizeMoney: 800_000,
    },
  });
  assert.equal(relegatedToMar2.leagueId, 'ma-botola2');
  assert.equal(relegatedToMar2.table.length, 16);

  // Direct builder sanity check
  const directMoroccoCups = buildMoroccanDomesticCups('ma-raja', 1);
  assert.equal(directMoroccoCups.length, 1);
  assert.equal(directMoroccoCups[0].code, 'MARP');
});




