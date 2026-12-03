import { playerDevelopmentOutlook, playerPersonality } from '../../game/playerEngine';
import React, { useMemo, useState } from 'react';
import {
  DevelopmentPlanTemplateId,
  ManagerCareerState,
  PlayerRole,
  TacticalRoleId,
} from '../../types/career';
import {
  DEVELOPMENT_TEMPLATES,
  TACTICAL_ROLES,
  TACTICAL_ROLES_BY_ID,
  computeTrainingLoadOverview,
  derivePlayerDetailedAttributes,
  ensureDevelopmentCenter,
} from '../../game/tacticsAndDevEngine';
import {
  Activity,
  Award,
  BarChart3,
  Compass,
  HeartPulse,
  Plus,
  Trash2,
  Users2,
} from 'lucide-react';

interface DevelopmentTabProps {
  career: ManagerCareerState;
  onUpsertPlan: (input: {
    playerId: string;
    templateId: DevelopmentPlanTemplateId;
    targetRoleId?: TacticalRoleId;
    timeframeMonths: 1 | 3 | 6 | 12 | 24;
    intensity: 'light' | 'medium' | 'high';
  }) => void;
  onRemovePlan: (playerId: string) => void;
  onStartPositionTraining: (
    playerId: string,
    targetRole: PlayerRole,
    targetTacticalRoleId: TacticalRoleId
  ) => void;
  onCreateMentoringGroup: (mentorId: string, menteeIds: string[], focusAr: string) => void;
  onDeleteMentoringGroup: (groupId: string) => void;
  onSetWeeklyIntensity: (intensity: 'recovery' | 'balanced' | 'intense') => void;
}

type DevSubTab = 'idp' | 'positions' | 'mentoring' | 'load' | 'compare';

const ROLE_AR: Record<PlayerRole, string> = {
  GK: 'حارس',
  DEF: 'دفاع',
  MID: 'وسط',
  FWD: 'هجوم',
};

export const DevelopmentTab: React.FC<DevelopmentTabProps> = ({
  career,
  onUpsertPlan,
  onRemovePlan,
  onStartPositionTraining,
  onCreateMentoringGroup,
  onDeleteMentoringGroup,
  onSetWeeklyIntensity,
}) => {
  const [subTab, setSubTab] = useState<DevSubTab>('idp');
  const dev = useMemo(() => ensureDevelopmentCenter(career), [career]);
  const loadList = useMemo(() => computeTrainingLoadOverview(career), [career]);
  const hideExact = Boolean(career.board.experienceSettings?.hideExactAttributes);

  // IDP form state
  const [idpPlayerId, setIdpPlayerId] = useState<string>(career.squad[0]?.id ?? '');
  const [idpTemplateId, setIdpTemplateId] = useState<DevelopmentPlanTemplateId>('wonderkid_project');
  const [idpTimeframe, setIdpTimeframe] = useState<1 | 3 | 6 | 12 | 24>(6);
  const [idpIntensity, setIdpIntensity] = useState<'light' | 'medium' | 'high'>('medium');

  // Position training state
  const [posPlayerId, setPosPlayerId] = useState<string>(
    career.squad.find((p) => p.role !== 'GK')?.id ?? career.squad[0]?.id ?? ''
  );
  const [posTargetRole, setPosTargetRole] = useState<PlayerRole>('MID');
  const [posTargetTactical, setPosTargetTactical] = useState<TacticalRoleId>('inverted_wing_back');

  // Mentoring form state
  const seniorCandidates = useMemo(
    () => [...career.squad].filter((p) => p.age >= 25).sort((a, b) => b.ca - a.ca),
    [career.squad]
  );
  const youthCandidates = useMemo(
    () => [...career.squad].filter((p) => p.age <= 24).sort((a, b) => (b.pa - b.ca) - (a.pa - a.ca)),
    [career.squad]
  );
  const [mentorId, setMentorId] = useState<string>(seniorCandidates[0]?.id ?? career.squad[0]?.id ?? '');
  const [selectedMentees, setSelectedMentees] = useState<string[]>(
    youthCandidates.slice(0, 2).map((p) => p.id)
  );
  const [mentorFocus, setMentorFocus] = useState<string>('الاحترافية والهدوء التكتيكي');

  // Player comparison state
  const [compareA, setCompareA] = useState<string>(career.squad[0]?.id ?? '');
  const [compareB, setCompareB] = useState<string>(career.squad[1]?.id ?? career.squad[0]?.id ?? '');

  const playerA = career.squad.find((p) => p.id === compareA) ?? career.squad[0];
  const playerB = career.squad.find((p) => p.id === compareB) ?? career.squad[1] ?? career.squad[0];
  const attrsA = useMemo(() => (playerA ? derivePlayerDetailedAttributes(playerA) : null), [playerA]);
  const attrsB = useMemo(() => (playerB ? derivePlayerDetailedAttributes(playerB) : null), [playerB]);

  const outlook = playerA ? playerDevelopmentOutlook(playerA, career.fixtures.length) : null;
  const highRiskCount = loadList.filter((l) => l.status === 'critical' || l.status === 'heavy').length;

  const toggleMentee = (id: string) => {
    setSelectedMentees((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id].slice(0, 3)
    );
  };

  return (
    <div className="space-y-5">
      {outlook && playerA && <div className="rounded-xl border border-[var(--fcl-border)] bg-[var(--fcl-card)] p-4">
        <div className="font-bold">توقع تطور اللاعب — {playerA.name}</div>
        <div className="text-sm">{({growth:'مرحلة النمو',prime:'مرحلة الذروة',decline:'مرحلة التراجع'})[outlook.phase]} · المشاركة: {Math.round(outlook.participation*100)}%</div>
        {!hideExact && <div className="text-sm">الاحترافية: {playerPersonality(playerA).professionalism} · الطموح: {playerPersonality(playerA).ambition} · المرونة: {playerPersonality(playerA).resilience} · التكيف: {playerPersonality(playerA).adaptability}</div>}
        <div className="text-sm">القيمة السوقية: {playerA.marketValue.toLocaleString('ar')} €</div>
        {!hideExact && (playerA.developmentHistory ?? []).slice(-5).map(r => <div key={r.season} className="text-xs">الموسم {r.season} · العمر {r.age} · CA {r.ca} · المباريات {r.apps} · القيمة {r.marketValue.toLocaleString('ar')} €</div>)}
        {!hideExact && <div className="text-sm">القدرة المتوقعة عند نهاية الموسم: {outlook.projectedCA} · هامش التطور: {outlook.headroom}</div>}
      </div>}
      {(career.retiredPlayers ?? []).length > 0 && <details className="rounded-xl border border-[var(--fcl-border)] p-4"><summary className="font-bold cursor-pointer">أرشيف المعتزلين ({career.retiredPlayers?.length})</summary>{(career.retiredPlayers ?? []).slice().reverse().map(r => <div key={`${r.player.id}-${r.season}`} className="text-sm py-1">{r.player.name} · {r.player.age} سنة · الموسم {r.season} · {r.clubId}</div>)}</details>}
      {/* Header KPIs & Sub-Tab Navigation */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-4">
          <div className="text-xs text-[var(--fcl-muted)]">الخطط الفردية النشطة (IDP)</div>
          <div className="mt-1 font-mono-tabular font-extrabold text-2xl text-[#10B981]">
            {dev.plans.length}
          </div>
        </div>
        <div className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-4">
          <div className="text-xs text-[var(--fcl-muted)]">مجموعات الإرشاد</div>
          <div className="mt-1 font-mono-tabular font-extrabold text-2xl text-[#38BDF8]">
            {dev.mentoringGroups.length}
          </div>
        </div>
        <div className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-4">
          <div className="text-xs text-[var(--fcl-muted)]">تحويل المراكز النشط</div>
          <div className="mt-1 font-mono-tabular font-extrabold text-2xl text-amber-400">
            {dev.positionTrainings.length}
          </div>
        </div>
        <div className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-4">
          <div className="text-xs text-[var(--fcl-muted)]">لاعبون بخطر إجهاد/إصابة</div>
          <div className={`mt-1 font-mono-tabular font-extrabold text-2xl ${highRiskCount > 0 ? 'text-[#EF4444]' : 'text-[#10B981]'}`}>
            {highRiskCount}
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-3" role="tablist">
        {[
          { id: 'idp' as const, label: 'الخطط الفردية (20 قالباً)', icon: Award },
          { id: 'positions' as const, label: 'تغيير المراكز والأدوار', icon: Compass },
          { id: 'mentoring' as const, label: 'الإرشاد والمجموعات', icon: Users2 },
          { id: 'load' as const, label: 'الأحمال وخطر الإصابات', icon: HeartPulse },
          { id: 'compare' as const, label: 'التقارير ومقارنة اللاعبين', icon: BarChart3 },
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(t.id)}
              className={`h-9 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#10B981] text-[#05120B]'
                  : 'bg-[var(--fcl-surface)] text-[var(--fcl-muted)] hover:text-[var(--fcl-text)] border border-[var(--fcl-border)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* ===================================================================== */}
      {/* SUB-TAB 1: INDIVIDUAL DEVELOPMENT PLANS (20 TEMPLATES)                */}
      {/* ===================================================================== */}
      {subTab === 'idp' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Create / Assign IDP Card */}
          <section className="lg:col-span-5 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-4">
            <div>
              <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
                إنشاء خطة تطوير فردية (IDP)
              </h2>
              <p className="text-xs text-[var(--fcl-muted)]">
                اختر قالباً من 20 خطة واقعية لتوجيه نمو اللاعب تدريجياً عبر المباريات والحصص التدريبية.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label htmlFor="idp-player" className="block font-bold text-[var(--fcl-muted)] mb-1">
                  اختر اللاعب
                </label>
                <select
                  id="idp-player"
                  value={idpPlayerId}
                  onChange={(e) => setIdpPlayerId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-[var(--fcl-text)]"
                >
                  {career.squad.map((p) => (
                    <option key={p.id} value={p.id}>
                      #{p.shirtNumber} {p.name} ({ROLE_AR[p.role]} · {p.age} سنة · CA{' '}
                      {hideExact ? `${p.ca - 2}-${p.ca + 2}` : p.ca} / PA {hideExact ? `${p.pa - 3}-${p.pa + 2}` : p.pa})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="idp-template" className="block font-bold text-[var(--fcl-muted)] mb-1">
                  قالب الخطة الفردية (20 قالباً متاحاً)
                </label>
                <select
                  id="idp-template"
                  value={idpTemplateId}
                  onChange={(e) => setIdpTemplateId(e.target.value as DevelopmentPlanTemplateId)}
                  className="w-full h-10 px-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-[var(--fcl-text)]"
                >
                  {DEVELOPMENT_TEMPLATES.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      [{tpl.categoryAr}] {tpl.nameAr}
                    </option>
                  ))}
                </select>
                {(() => {
                  const sel = DEVELOPMENT_TEMPLATES.find((t) => t.id === idpTemplateId);
                  return sel ? (
                    <div className="mt-1.5 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-2.5 text-[11px] text-[var(--fcl-muted)]">
                      <div>التركيز: <strong className="text-[var(--fcl-text)]">{sel.focusSkillsAr}</strong></div>
                      <div className="mt-0.5 text-[#10B981]">المستهدف: {sel.kpiLabelAr}</div>
                    </div>
                  ) : null;
                })()}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="idp-timeframe" className="block font-bold text-[var(--fcl-muted)] mb-1">
                    الإطار الزمني
                  </label>
                  <select
                    id="idp-timeframe"
                    value={idpTimeframe}
                    onChange={(e) => setIdpTimeframe(Number(e.target.value) as 1 | 3 | 6 | 12 | 24)}
                    className="w-full h-9 px-2.5 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-[var(--fcl-text)]"
                  >
                    <option value={1}>شهر واحد (قصيرة)</option>
                    <option value={3}>3 أشهر</option>
                    <option value={6}>6 أشهر</option>
                    <option value={12}>موسم كامل (12 شهراً)</option>
                    <option value={24}>مشروع طويل (موسمان)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="idp-intensity" className="block font-bold text-[var(--fcl-muted)] mb-1">
                    شدة التدريب
                  </label>
                  <select
                    id="idp-intensity"
                    value={idpIntensity}
                    onChange={(e) => setIdpIntensity(e.target.value as 'light' | 'medium' | 'high')}
                    className="w-full h-9 px-2.5 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-[var(--fcl-text)]"
                  >
                    <option value="light">خفيفة (حماية من الإجهاد)</option>
                    <option value="medium">متوازنة</option>
                    <option value="high">مكثفة (نمو أسرع + حمل أعلى)</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onUpsertPlan({
                    playerId: idpPlayerId,
                    templateId: idpTemplateId,
                    timeframeMonths: idpTimeframe,
                    intensity: idpIntensity,
                  })
                }
                className="w-full h-10 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#05120B] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>اعتماد خطة التطوير الفردية</span>
              </button>
            </div>
          </section>

          {/* Active IDPs List */}
          <section className="lg:col-span-7 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-4">
            <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
              الخطط الفردية الجارية ({dev.plans.length})
            </h2>

            {dev.plans.length === 0 ? (
              <p className="text-xs text-[var(--fcl-muted)]">
                لا توجد خطط فردية نشطة حالياً. أنشئ خطة من القائمة الجانبية لتسريع تطور نجومك الشباب.
              </p>
            ) : (
              <div className="space-y-3">
                {dev.plans.map((plan) => {
                  const player = career.squad.find((p) => p.id === plan.playerId);
                  const tpl = DEVELOPMENT_TEMPLATES.find((t) => t.id === plan.templateId);
                  if (!player) return null;
                  return (
                    <div
                      key={plan.playerId}
                      className="rounded-xl bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-4 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="font-bold text-sm text-[var(--fcl-text)]">
                            #{player.shirtNumber} {player.name}{' '}
                            <span className="text-xs font-normal text-[var(--fcl-muted)]">
                              ({player.age} سنة · CA {hideExact ? `${player.ca - 2}-${player.ca + 2}` : player.ca})
                            </span>
                          </div>
                          <div className="text-xs text-[#10B981] font-semibold mt-0.5">
                            {tpl?.nameAr} · {plan.timeframeMonths} أشهر · شدة{' '}
                            {plan.intensity === 'high' ? 'مكثفة' : plan.intensity === 'light' ? 'خفيفة' : 'متوازنة'}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemovePlan(plan.playerId)}
                          aria-label={`إلغاء خطة ${player.name}`}
                          className="p-1.5 rounded-lg bg-[#EF4444]/12 hover:bg-[#EF4444]/22 text-[#EF4444] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] mb-1">
                          <span className="text-[var(--fcl-muted)]">المؤشر المستهدف: {plan.kpiLabelAr}</span>
                          <span className="font-mono-tabular font-bold text-[#10B981]">{plan.progressPct}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-[var(--fcl-card)] overflow-hidden">
                          <div
                            className="h-full bg-[#10B981] rounded-full"
                            style={{ width: `${plan.progressPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 2: POSITION & ROLE CONVERSION TRAINING                        */}
      {/* ===================================================================== */}
      {subTab === 'positions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-4">
            <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
              تدريب تغيير المركز والدور التكتيكي
            </h2>
            <p className="text-xs text-[var(--fcl-muted)]">
              يتم التأقلم تدريجياً حسب عمر اللاعب ودقائق مشاركته وجودة مرافق التدريب، ولا يحدث تحويل فوري غير واقعي.
            </p>
            <div className="space-y-3 text-xs">
              <div>
                <label htmlFor="pos-player" className="block font-bold text-[var(--fcl-muted)] mb-1">اللاعب</label>
                <select
                  id="pos-player"
                  value={posPlayerId}
                  onChange={(e) => setPosPlayerId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-[var(--fcl-text)]"
                >
                  {career.squad.filter((p) => p.role !== 'GK').map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (المركز الحالي: {ROLE_AR[p.role]} · {p.age} سنة)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="pos-role" className="block font-bold text-[var(--fcl-muted)] mb-1">المركز المستهدف</label>
                <select
                  id="pos-role"
                  value={posTargetRole}
                  onChange={(e) => setPosTargetRole(e.target.value as PlayerRole)}
                  className="w-full h-10 px-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-[var(--fcl-text)]"
                >
                  <option value="DEF">مدافع (DEF)</option>
                  <option value="MID">لاعب وسط (MID)</option>
                  <option value="FWD">مهاجم / جناح (FWD)</option>
                </select>
              </div>
              <div>
                <label htmlFor="pos-tac-role" className="block font-bold text-[var(--fcl-muted)] mb-1">الدور التكتيكي المستهدف</label>
                <select
                  id="pos-tac-role"
                  value={posTargetTactical}
                  onChange={(e) => setPosTargetTactical(e.target.value as TacticalRoleId)}
                  className="w-full h-10 px-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-[var(--fcl-text)]"
                >
                  {TACTICAL_ROLES.filter((r) => r.group !== 'GK').map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.nameAr} ({r.nameEn})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="button"
                onClick={() => onStartPositionTraining(posPlayerId, posTargetRole, posTargetTactical)}
                className="w-full h-10 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#05120B] font-extrabold text-xs cursor-pointer"
              >
                بدء برنامج التأقلم التدريجي
              </button>
            </div>
          </section>

          <section className="lg:col-span-7 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-3">
            <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
              برامج تحويل المراكز الجارية ({dev.positionTrainings.length})
            </h2>
            {dev.positionTrainings.length === 0 ? (
              <p className="text-xs text-[var(--fcl-muted)]">
                لا يوجد لاعبون قيد تحويل المركز حالياً. مثال واقعي: تحويل ظهير سريع إلى «ظهير داخلي (Inverted Wing-Back)» أو جناح إلى «مهاجم وهمي».
              </p>
            ) : (
              dev.positionTrainings.map((pt) => {
                const p = career.squad.find((sp) => sp.id === pt.playerId);
                const roleDef = TACTICAL_ROLES_BY_ID[pt.targetTacticalRoleId];
                if (!p) return null;
                return (
                  <div key={pt.playerId} className="rounded-xl bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-4">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-[var(--fcl-text)]">
                        {p.name}: {ROLE_AR[p.role]} ← {ROLE_AR[pt.targetRole]} ({roleDef?.nameAr})
                      </span>
                      <span className="font-mono-tabular font-bold text-[#38BDF8]">{pt.familiarityPct}%</span>
                    </div>
                    <div className="mt-2 h-2 rounded-full bg-[var(--fcl-card)] overflow-hidden">
                      <div className="h-full bg-[#38BDF8] rounded-full" style={{ width: `${pt.familiarityPct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 3: MENTORING GROUPS                                           */}
      {/* ===================================================================== */}
      {subTab === 'mentoring' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-5 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-4">
            <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
              إنشاء مجموعة إرشاد (Mentoring Group)
            </h2>
            <p className="text-xs text-[var(--fcl-muted)]">
              اربط قائداً مخضرماً مع 1 إلى 3 لاعبين شباب لنقل الاحترافية والهدوء التكتيكي وتسريع النضج.
            </p>
            <div className="space-y-3 text-xs">
              <div>
                <label htmlFor="mentor-select" className="block font-bold text-[var(--fcl-muted)] mb-1">
                  القائد الموجّه (Mentor)
                </label>
                <select
                  id="mentor-select"
                  value={mentorId}
                  onChange={(e) => setMentorId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-[var(--fcl-text)]"
                >
                  {career.squad.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({ROLE_AR[p.role]} · {p.age} سنة · CA {p.ca})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="font-bold text-[var(--fcl-muted)] mb-1.5">
                  اختر اللاعبين الشباب (حتى 3 لاعبين)
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
                  {career.squad
                    .filter((p) => p.id !== mentorId)
                    .map((p) => {
                      const picked = selectedMentees.includes(p.id);
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => toggleMentee(p.id)}
                          className={`px-2.5 py-1 rounded-md text-[11px] font-bold border cursor-pointer ${
                            picked
                              ? 'bg-[#10B981] text-[#05120B] border-[#10B981]'
                              : 'bg-[var(--fcl-surface)] text-[var(--fcl-text)] border-[var(--fcl-border)]'
                          }`}
                        >
                          {p.name.split(' ')[0]} ({p.age})
                        </button>
                      );
                    })}
                </div>
              </div>

              <div>
                <label htmlFor="mentor-focus" className="block font-bold text-[var(--fcl-muted)] mb-1">
                  محور الإرشاد
                </label>
                <select
                  id="mentor-focus"
                  value={mentorFocus}
                  onChange={(e) => setMentorFocus(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-[var(--fcl-text)]"
                >
                  <option value="الاحترافية والهدوء التكتيكي">الاحترافية والهدوء التكتيكي</option>
                  <option value="القيادة والشخصية في المباريات الكبرى">القيادة والشخصية في المباريات الكبرى</option>
                  <option value="اتخاذ القرار والتمركز الذكي">اتخاذ القرار والتمركز الذكي</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => onCreateMentoringGroup(mentorId, selectedMentees, mentorFocus)}
                className="w-full h-10 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#05120B] font-extrabold text-xs cursor-pointer"
              >
                اعتماد مجموعة الإرشاد
              </button>
            </div>
          </section>

          <section className="lg:col-span-7 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-3">
            <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
              مجموعات الإرشاد النشطة ({dev.mentoringGroups.length})
            </h2>
            {dev.mentoringGroups.map((grp) => {
              const mentor = career.squad.find((p) => p.id === grp.mentorId);
              const mentees = grp.menteeIds
                .map((id) => career.squad.find((p) => p.id === id))
                .filter(Boolean);
              return (
                <div
                  key={grp.id}
                  className="rounded-xl bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-4 flex items-start justify-between gap-3"
                >
                  <div className="space-y-1 text-xs">
                    <div className="font-bold text-sm text-[var(--fcl-text)]">
                      {grp.nameAr} · توافق{' '}
                      <span className="font-mono-tabular text-[#10B981]">{grp.compatibilityScore}%</span>
                    </div>
                    <div className="text-[var(--fcl-muted)]">
                      الموجّه: <strong className="text-[var(--fcl-text)]">{mentor?.name ?? 'قائد'}</strong>
                    </div>
                    <div className="text-[var(--fcl-muted)]">
                      المتدرّبون:{' '}
                      <strong className="text-[#38BDF8]">
                        {mentees.map((m) => m?.name).join(' · ')}
                      </strong>
                    </div>
                    <div className="text-[11px] text-amber-400">المحور: {grp.focusAr}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteMentoringGroup(grp.id)}
                    aria-label={`حذف ${grp.nameAr}`}
                    className="p-1.5 rounded-lg bg-[#EF4444]/12 text-[#EF4444] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 4: TRAINING LOAD & INJURY RISK MONITOR                        */}
      {/* ===================================================================== */}
      {subTab === 'load' && (
        <section className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display font-bold text-lg text-[var(--fcl-text)] flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#10B981]" />
                <span>مراقبة الأحمال التدريبية وخطر الإصابات</span>
              </h2>
              <p className="text-xs text-[var(--fcl-muted)]">
                وازن بين شدة التطوير الأسبوعي وحماية عضلات اللاعبين من الإجهاد المتراكم.
              </p>
            </div>
            <div className="flex gap-1.5">
              {[
                { id: 'recovery' as const, label: 'استشفائي خفيف' },
                { id: 'balanced' as const, label: 'متوازن' },
                { id: 'intense' as const, label: 'مكثف (تطور سريع)' },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSetWeeklyIntensity(opt.id)}
                  className={`h-9 px-3 rounded-lg text-xs font-bold border cursor-pointer ${
                    dev.weeklyIntensity === opt.id
                      ? 'bg-[#10B981] text-[#05120B] border-[#10B981]'
                      : 'bg-[var(--fcl-surface)] text-[var(--fcl-text)] border-[var(--fcl-border)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-[var(--fcl-border)] text-[var(--fcl-muted)]">
                  <th className="py-2 px-2">اللاعب</th>
                  <th className="py-2 px-2">اللياقة</th>
                  <th className="py-2 px-2">الحمل التدريبي</th>
                  <th className="py-2 px-2">خطر الإصابة</th>
                  <th className="py-2 px-2">التوصية الطبية</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--fcl-border)] tabular-nums">
                {loadList.map((row) => (
                  <tr key={row.playerId}>
                    <td className="py-2.5 px-2 font-bold text-[var(--fcl-text)]">
                      {row.playerName} <span className="text-[var(--fcl-muted)] font-normal">({ROLE_AR[row.role]})</span>
                    </td>
                    <td className="py-2.5 px-2 font-mono-tabular">{row.stamina}%</td>
                    <td className="py-2.5 px-2 w-36">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-[var(--fcl-surface)] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              row.loadScore >= 75 ? 'bg-[#EF4444]' : row.loadScore >= 55 ? 'bg-amber-400' : 'bg-[#10B981]'
                            }`}
                            style={{ width: `${row.loadScore}%` }}
                          />
                        </div>
                        <span className="font-mono-tabular font-bold">{row.loadScore}%</span>
                      </div>
                    </td>
                    <td className="py-2.5 px-2 font-mono-tabular font-bold">
                      <span
                        className={
                          row.status === 'critical'
                            ? 'text-[#EF4444]'
                            : row.status === 'heavy'
                              ? 'text-amber-400'
                              : 'text-[#10B981]'
                        }
                      >
                        {row.injuryRiskPct}%
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-[var(--fcl-muted)]">{row.medicalAdviceAr}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 5: SVG RADAR COMPARISON & HISTORICAL GROWTH REPORTS           */}
      {/* ===================================================================== */}
      {subTab === 'compare' && playerA && playerB && attrsA && attrsB && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-4">
            <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
              مقارنة رادار القدرات بين لاعبين
            </h2>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <select
                aria-label="اللاعب الأول للمقارنة"
                value={compareA}
                onChange={(e) => setCompareA(e.target.value)}
                className="h-9 px-3 rounded-lg bg-[var(--fcl-surface)] border border-[#10B981]/50 text-[var(--fcl-text)] font-bold"
              >
                {career.squad.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({ROLE_AR[p.role]})
                  </option>
                ))}
              </select>
              <select
                aria-label="اللاعب الثاني للمقارنة"
                value={compareB}
                onChange={(e) => setCompareB(e.target.value)}
                className="h-9 px-3 rounded-lg bg-[var(--fcl-surface)] border border-[#38BDF8]/50 text-[var(--fcl-text)] font-bold"
              >
                {career.squad.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({ROLE_AR[p.role]})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-6">
              {/* Clean 6-axis SVG Radar Chart */}
              <PlayerRadarSvg attrsA={attrsA} attrsB={attrsB} />

              <div className="flex-1 w-full space-y-2 text-xs">
                {[
                  { label: 'السرعة', a: attrsA.pace, b: attrsB.pace },
                  { label: 'التسديد', a: attrsA.shooting, b: attrsB.shooting },
                  { label: 'التمرير', a: attrsA.passing, b: attrsB.passing },
                  { label: 'المراوغة', a: attrsA.dribbling, b: attrsB.dribbling },
                  { label: 'الدفاع', a: attrsA.defending, b: attrsB.defending },
                  { label: 'البدنية', a: attrsA.physical, b: attrsB.physical },
                  { label: 'الذكاء التكتيكي', a: attrsA.tacticalIQ, b: attrsB.tacticalIQ },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] px-3 py-1.5"
                  >
                    <span className="font-mono-tabular font-bold text-[#10B981]">{row.a}</span>
                    <span className="text-[var(--fcl-muted)]">{row.label}</span>
                    <span className="font-mono-tabular font-bold text-[#38BDF8]">{row.b}</span>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="lg:col-span-5 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-3">
            <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
              سجل تطور الفريق عبر الجولات
            </h2>
            <div className="space-y-2 text-xs">
              {dev.history.slice().reverse().map((snap, i) => (
                <div
                  key={i}
                  className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] px-3.5 py-2.5 flex items-center justify-between"
                >
                  <span className="font-bold text-[var(--fcl-text)]">الجولة {snap.round}</span>
                  <span className="font-mono-tabular text-[#10B981]">معدل CA: {snap.avgCa}</span>
                  <span className="font-mono-tabular text-[#38BDF8]">الشباب: {snap.youthAvgCa}</span>
                  <span className="font-mono-tabular text-amber-400">الحمل: {snap.avgLoad}%</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};

function PlayerRadarSvg({
  attrsA,
  attrsB,
}: {
  attrsA: ReturnType<typeof derivePlayerDetailedAttributes>;
  attrsB: ReturnType<typeof derivePlayerDetailedAttributes>;
}) {
  const axes = [
    { label: 'سرعة', a: attrsA.pace, b: attrsB.pace },
    { label: 'تسديد', a: attrsA.shooting, b: attrsB.shooting },
    { label: 'تمرير', a: attrsA.passing, b: attrsB.passing },
    { label: 'مراوغة', a: attrsA.dribbling, b: attrsB.dribbling },
    { label: 'دفاع', a: attrsA.defending, b: attrsB.defending },
    { label: 'بدنية', a: attrsA.physical, b: attrsB.physical },
  ];
  const cx = 110;
  const cy = 110;
  const rMax = 76;

  const toPoly = (vals: number[]) =>
    vals
      .map((v, i) => {
        const angle = (Math.PI * 2 * i) / vals.length - Math.PI / 2;
        const r = (v / 100) * rMax;
        return `${(cx + Math.cos(angle) * r).toFixed(1)},${(cy + Math.sin(angle) * r).toFixed(1)}`;
      })
      .join(' ');

  return (
    <svg width="220" height="220" viewBox="0 0 220 220" className="shrink-0" aria-label="رادار مقارنة اللاعبين">
      {[0.33, 0.66, 1].map((scale) => (
        <polygon
          key={scale}
          points={toPoly(axes.map(() => scale * 100))}
          fill="none"
          stroke="rgba(148,163,184,0.28)"
          strokeWidth="1"
        />
      ))}
      {axes.map((ax, i) => {
        const angle = (Math.PI * 2 * i) / axes.length - Math.PI / 2;
        const lx = cx + Math.cos(angle) * (rMax + 18);
        const ly = cy + Math.sin(angle) * (rMax + 16);
        return (
          <g key={ax.label}>
            <line
              x1={cx}
              y1={cy}
              x2={cx + Math.cos(angle) * rMax}
              y2={cy + Math.sin(angle) * rMax}
              stroke="rgba(148,163,184,0.22)"
              strokeWidth="1"
            />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="10"
              fill="#94a3b8"
              fontWeight="700"
            >
              {ax.label}
            </text>
          </g>
        );
      })}
      <polygon
        points={toPoly(axes.map((ax) => ax.a))}
        fill="rgba(16,185,129,0.28)"
        stroke="#10B981"
        strokeWidth="2"
      />
      <polygon
        points={toPoly(axes.map((ax) => ax.b))}
        fill="rgba(56,189,248,0.22)"
        stroke="#38BDF8"
        strokeWidth="2"
      />
    </svg>
  );
}
