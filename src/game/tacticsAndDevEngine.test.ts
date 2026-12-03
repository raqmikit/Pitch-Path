import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { HANSI_FLICK_PRESET, createManagerCareer } from './managerEngine';
import {
  ALL_FORMATIONS,
  DEVELOPMENT_TEMPLATES,
  TACTICAL_ROLES,
  advanceDevelopmentAfterRound,
  applyAdvancedTacticsPatch,
  autoPickSquadForMatch,
  computeAdvancedTacticalBonuses,
  computeTacticalAnalysis,
  computeTrainingLoadOverview,
  createMentoringGroup,
  derivePlayerDetailedAttributes,
  detectTacticalConflicts,
  ensureAdvancedTactics,
  ensureDevelopmentCenter,
  loadTacticalPreset,
  moveSlotCustomPosition,
  redoTacticsChange,
  saveTacticalPreset,
  startPositionTraining,
  swapOrAssignPlayerToSlot,
  undoTacticsChange,
  upsertDevelopmentPlan,
} from './tacticsAndDevEngine';

describe('Advanced Tactical System & Player Development Engine', () => {
  it('provides all 18 formations with 11 valid slots each and all 41 tactical roles', () => {
    assert.equal(ALL_FORMATIONS.length, 18);
    assert.equal(TACTICAL_ROLES.length, 41);
    assert.equal(DEVELOPMENT_TEMPLATES.length, 20);

    for (const f of ALL_FORMATIONS) {
      assert.equal(f.slots.length, 11, `${f.id} must define 11 slots`);
      assert.equal(f.slots[0].role, 'GK', `${f.id} slot 0 must be GK`);
    }
  });

  it('detects tactical conflicts when contradictory instructions are enabled', () => {
    const career = createManagerCareer({ ...HANSI_FLICK_PRESET, clubId: 'es-barcelona' });
    const adv = ensureAdvancedTactics(career);

    const conflictingTactics = {
      ...career.tactics,
      defensiveLine: 'deep' as const,
    };
    const conflictingAdv = {
      ...adv,
      teamInstructions: {
        ...adv.teamInstructions,
        offsideTrap: true,
        onLoss: 'counter_press' as const,
        pressLine: 'low' as const,
        overlapFlanks: true,
        width: 'narrow' as const,
      },
      slots: adv.slots.map((s, idx) =>
        idx === 4
          ? {
              ...s,
              roleId: 'anchor' as const,
              instructions: { ...s.instructions, positioning: 'roam' as const },
            }
          : s
      ),
    };

    const conflicts = detectTacticalConflicts(conflictingTactics, conflictingAdv, career.squad);
    assert.ok(conflicts.length >= 3, 'should detect multiple tactical conflicts');
    assert.ok(conflicts.some((c) => c.severity === 'critical'));
  });

  it('supports drag/drop slot swap, blocks injured players, custom move, auto-pick, presets, and undo/redo', () => {
    let career = createManagerCareer({ ...HANSI_FLICK_PRESET, clubId: 'es-barcelona' });
    const injuredTarget = career.squad[13];
    career = {
      ...career,
      squad: career.squad.map((p) => (p.id === injuredTarget.id ? { ...p, injuredRounds: 3 } : p)),
    };

    const blocked = swapOrAssignPlayerToSlot(career, 10, injuredTarget.id);
    assert.equal(blocked.state, career, 'injured player cannot be assigned to starting XI');

    const healthyBench = career.squad.find((p) => !p.isStarter && p.injuredRounds === 0 && p.role !== 'GK');
    assert.ok(healthyBench);
    const assigned = swapOrAssignPlayerToSlot(career, 10, healthyBench.id);
    assert.equal(ensureAdvancedTactics(assigned.state).slots[10].playerId, healthyBench.id);

    const moved = moveSlotCustomPosition(assigned.state, 10, 62, 18);
    assert.equal(ensureAdvancedTactics(moved).slots[10].customX, 62);
    assert.equal(ensureAdvancedTactics(moved).slots[10].customY, 18);

    const saved = saveTacticalPreset(moved, 'خطة الضغط');
    const presetId = ensureAdvancedTactics(saved).presets[0].id;
    const changed = applyAdvancedTacticsPatch(saved, {}, { formation: '4-1-2-1-2' });
    assert.equal(changed.tactics.formation, '4-1-2-1-2');

    const undone = undoTacticsChange(changed);
    assert.equal(undone.tactics.formation, saved.tactics.formation);
    const redone = redoTacticsChange(undone);
    assert.equal(redone.tactics.formation, '4-1-2-1-2');

    const reloaded = loadTacticalPreset(redone, presetId);
    assert.equal(reloaded.tactics.formation, saved.tactics.formation);

    const youthPicked = autoPickSquadForMatch(reloaded, 'youth');
    assert.equal(youthPicked.state.squad.filter((p) => p.isStarter).length, 11);
  });

  it('computes 9-zone smart tactical analysis and match engine tactical bonuses', () => {
    const career = createManagerCareer({ ...HANSI_FLICK_PRESET, clubId: 'es-barcelona' });
    const report = computeTacticalAnalysis(career);
    assert.equal(Object.keys(report.zoneCoverage).length, 9);
    assert.ok(report.compactness >= 0 && report.compactness <= 100);
    assert.ok(report.roleHarmony >= 0 && report.roleHarmony <= 100);
    assert.ok(report.recommendationsAr.length >= 1);

    const bonuses = computeAdvancedTacticalBonuses(career);
    assert.ok(Number.isFinite(bonuses.attackBonus));
    assert.ok(Number.isFinite(bonuses.defenseBonus));
    assert.ok(Number.isFinite(bonuses.possessionBonus));
  });

  it('manages IDP plans, position training, mentoring, load monitoring, and realistic multi-round growth', () => {
    let career = createManagerCareer({ ...HANSI_FLICK_PRESET, clubId: 'es-barcelona' });
    const gk = career.squad.find((p) => p.role === 'GK')!;
    const gkBlock = startPositionTraining(career, gk.id, 'FWD', 'advanced_forward');
    assert.equal(gkBlock.state, career, 'GK cannot convert to outfield');

    const youngOutfield =
      career.squad.find((p) => p.role !== 'GK' && p.age <= 22) ??
      career.squad.find((p) => p.role !== 'GK')!;
    const veteran =
      career.squad.find((p) => p.id !== youngOutfield.id && p.age >= 27) ??
      career.squad.find((p) => p.id !== youngOutfield.id)!;

    const initialDev = ensureDevelopmentCenter(career);
    const beforePlanCount = initialDev.plans.filter((p) => p.playerId !== youngOutfield.id).length;

    career = upsertDevelopmentPlan(career, {
      playerId: youngOutfield.id,
      templateId: DEVELOPMENT_TEMPLATES[0].id,
      timeframeMonths: 6,
      intensity: 'high',
    }).state;
    career = startPositionTraining(career, youngOutfield.id, 'MID', 'mezzala').state;
    career = createMentoringGroup(career, veteran.id, [youngOutfield.id], 'الاحترافية').state;

    const dev = ensureDevelopmentCenter(career);
    assert.equal(dev.plans.length, beforePlanCount + 1);
    assert.ok(dev.positionTrainings.some((pt) => pt.playerId === youngOutfield.id));
    assert.ok(dev.mentoringGroups.some((g) => g.mentorId === veteran.id));

    const loads = computeTrainingLoadOverview(career);
    assert.equal(loads.length, career.squad.length);
    const attrs = derivePlayerDetailedAttributes(youngOutfield);
    assert.ok(attrs.pace >= 30 && attrs.pace <= 99);

    const beforeCa = youngOutfield.ca;
    const beforeFam = dev.positionTrainings.find((pt) => pt.playerId === youngOutfield.id)!.familiarityPct;
    let progressed = career;
    for (let r = 1; r <= 6; r += 1) {
      progressed = advanceDevelopmentAfterRound(
        { ...progressed, currentRound: r },
        'V',
        r * 77 + 13
      );
    }
    const updatedYoung = progressed.squad.find((p) => p.id === youngOutfield.id)!;
    assert.ok(updatedYoung.ca <= updatedYoung.pa, 'CA must never exceed PA (anti-exploit)');
    assert.ok(updatedYoung.ca - beforeCa <= 6, 'growth over 6 rounds must remain realistic');
    const updatedPt = ensureDevelopmentCenter(progressed).positionTrainings.find(
      (pt) => pt.playerId === youngOutfield.id
    );
    assert.ok(
      updatedPt ? updatedPt.familiarityPct > beforeFam : updatedYoung.role === 'MID',
      'position training must either increase familiarity or finish role conversion'
    );
  });
});
