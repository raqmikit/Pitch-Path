import { injuryLabel, matchReadiness, chronicFatigue, rehabilitationStatus } from "../../game/medicalEngine";
import React, { useMemo, useRef, useState } from 'react';
import {
  AdvancedTacticsState,
  BuildUpStyle,
  DefensiveLine,
  FormationId,
  ManagerCareerState,
  Mentality,
  PlayerIndividualInstructions,
  PlayerRole,
  PressingStyle,
  RoleDuty,
  SetPieceRoutineConfig,
  TacticalRoleId,
  TacticalSetup,
  TeamInstructionsState,
  TempoStyle,
  TrainingDrillDef,
} from '../../types/career';
import { TRAINING_DRILLS, WEEKLY_TRAINING_SCHEDULE } from '../../data/worldDatabase';
import { computeSquadOverall, formatMoneyAr } from '../../game/managerEngine';
import {
  ALL_FORMATIONS,
  ROLE_DUTY_LABELS_AR,
  TACTICAL_ROLES_BY_ID,
  computeTacticalAnalysis,
  ensureAdvancedTactics,
  getAllowedRolesForSlot,
  getFormationMeta,
} from '../../game/tacticsAndDevEngine';
import { PlayerDetailModal } from '../PlayerDetailModal';
import { SquadOverview } from './SquadOverview';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  Crown,
  Dumbbell,
  Flag,
  Layers,
  Move,
  Redo2,
  Shield,
  Sliders,
  Sparkles,
  Target,
  Undo2,
  Users,
} from 'lucide-react';

interface SquadTacticsTabProps {
  career: ManagerCareerState;
  initialSearch?: string;
  onUpdateTactics: (patch: Partial<TacticalSetup>) => void;
  onUpdateAdvancedTactics: (patch: Partial<AdvancedTacticsState>, tacticsPatch?: Partial<TacticalSetup>) => void;
  onSwapSlotPlayer: (slotIndex: number, playerId: string) => void;
  onMoveSlotPosition: (slotIndex: number, x: number, y: number) => void;
  onAutoPickSquad: (strategy: 'best' | 'rotate' | 'youth') => void;
  onSavePreset: (nameAr: string) => void;
  onLoadPreset: (presetId: string) => void;
  onUndoTactics: () => void;
  onRedoTactics: () => void;
  onToggleStarter: (playerId: string) => void;
  onRunTraining: (drillId: TrainingDrillDef['id']) => void;
  onPromoteYouth: () => void;
  onSellPlayer: (playerId: string) => void;
  onTalkToPlayer: (playerId: string, topic: 'praise' | 'promise' | 'discipline') => void;
}

type TacticsSubTab = 'overview' | 'pitch' | 'roles' | 'setpieces' | 'analysis' | 'training';

const ROLE_LABELS: Record<PlayerRole, string> = {
  GK: 'حارس',
  DEF: 'دفاع',
  MID: 'وسط',
  FWD: 'هجوم',
};

export const SquadTacticsTab: React.FC<SquadTacticsTabProps> = ({
  career,
  initialSearch = '',
  onUpdateTactics,
  onUpdateAdvancedTactics,
  onSwapSlotPlayer,
  onMoveSlotPosition,
  onAutoPickSquad,
  onSavePreset,
  onLoadPreset,
  onUndoTactics,
  onRedoTactics,
  onToggleStarter,
  onRunTraining,
  onPromoteYouth,
  onSellPlayer,
  onTalkToPlayer,
}) => {
  const [subTab, setSubTab] = useState<TacticsSubTab>('pitch');
  const [phasePreview, setPhasePreview] = useState<'base' | 'in_possession' | 'out_of_possession'>('base');
  const [selectedSlotIdx, setSelectedSlotIdx] = useState<number>(10);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [squadQuery, setSquadQuery] = useState(initialSearch);
  const [sortBy, setSortBy] = useState<'default' | 'ca' | 'age' | 'stamina' | 'value'>('default');
  const [formationFilter, setFormationFilter] = useState<'all' | '4_def' | '3_def' | '5_def'>('all');
  const [presetName, setPresetName] = useState('');
  const [customDragMode, setCustomDragMode] = useState(false);
  const [draggingPlayerId, setDraggingPlayerId] = useState<string | null>(null);
  const [draggingSlotMove, setDraggingSlotMove] = useState<number | null>(null);
  const pitchRef = useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (initialSearch) setSquadQuery(initialSearch);
  }, [initialSearch]);

  const adv = useMemo(() => ensureAdvancedTactics(career), [career]);
  const analysis = useMemo(() => computeTacticalAnalysis(career), [career]);

  const activeFormationId: FormationId =
    phasePreview === 'in_possession'
      ? adv.inPossessionShape
      : phasePreview === 'out_of_possession'
        ? adv.outOfPossessionShape
        : career.tactics.formation;
  const formationMeta = getFormationMeta(activeFormationId);

  const hideExact = Boolean(career.board.experienceSettings?.hideExactAttributes);
  const selectedPlayer = selectedPlayerId
    ? career.squad.find((p) => p.id === selectedPlayerId) ?? null
    : null;
  const starters = career.squad.filter((p) => p.isStarter);
  const squadOvr = computeSquadOverall(career.squad);

  const displayedSquad = useMemo(() => {
    const q = squadQuery.trim().toLowerCase();
    const list = q
      ? career.squad.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.nationality.toLowerCase().includes(q) ||
            ROLE_LABELS[p.role].includes(q)
        )
      : [...career.squad];
    if (sortBy === 'ca') list.sort((a, b) => b.ca - a.ca);
    else if (sortBy === 'age') list.sort((a, b) => a.age - b.age);
    else if (sortBy === 'stamina') list.sort((a, b) => b.stamina - a.stamina);
    else if (sortBy === 'value') list.sort((a, b) => b.marketValue - a.marketValue);
    return list;
  }, [career.squad, squadQuery, sortBy]);

  const filteredFormations = useMemo(
    () =>
      formationFilter === 'all'
        ? ALL_FORMATIONS
        : ALL_FORMATIONS.filter((f) => f.category === formationFilter),
    [formationFilter]
  );

  const currentSlot = adv.slots[selectedSlotIdx] ?? adv.slots[0];
  const currentSlotTpl = formationMeta.slots[selectedSlotIdx] ?? formationMeta.slots[0];
  const currentSlotPlayer = currentSlot?.playerId
    ? career.squad.find((p) => p.id === currentSlot.playerId) ?? null
    : null;
  const allowedRolesForCurrent = getAllowedRolesForSlot(currentSlotTpl.role, currentSlotTpl.y);

  const handleUpdateSlotRole = (slotIdx: number, roleId: TacticalRoleId, duty?: RoleDuty) => {
    const roleDef = TACTICAL_ROLES_BY_ID[roleId];
    const nextSlots = adv.slots.map((s, i) => {
      if (i !== slotIdx) return s;
      const validDuty = duty && roleDef.allowedDuties.includes(duty)
        ? duty
        : roleDef.allowedDuties.includes(s.duty)
          ? s.duty
          : roleDef.allowedDuties[0];
      return { ...s, roleId, duty: validDuty };
    });
    onUpdateAdvancedTactics({ slots: nextSlots });
  };

  const handleUpdateSlotInstruction = (
    slotIdx: number,
    patch: Partial<PlayerIndividualInstructions>
  ) => {
    const nextSlots = adv.slots.map((s, i) =>
      i === slotIdx ? { ...s, instructions: { ...(s.instructions ?? {}), ...patch } } : s
    );
    onUpdateAdvancedTactics({ slots: nextSlots });
  };

  const handleUpdateTeamInstruction = (patch: Partial<TeamInstructionsState>) => {
    onUpdateAdvancedTactics({
      teamInstructions: { ...adv.teamInstructions, ...patch },
    });
  };

  const handleUpdateSetPieces = (patch: Partial<SetPieceRoutineConfig>) => {
    onUpdateAdvancedTactics({
      setPieces: { ...adv.setPieces, ...patch },
    });
  };

  const handlePitchPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (draggingSlotMove === null || !customDragMode || !pitchRef.current) return;
    const rect = pitchRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    onMoveSlotPosition(draggingSlotMove, xPct, yPct);
  };

  return (
    <div className="space-y-5">
      {/* Sub-Navigation Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-3">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="أقسام التكتيك والفريق">
          {[
            { id: 'overview' as const, label: 'قائمة الفريق', icon: Users },
            { id: 'pitch' as const, label: 'التشكيلة والملعب (18 خطة)', icon: Layers },
            { id: 'roles' as const, label: 'الأدوار والتعليمات (41 دوراً)', icon: Sliders },
            { id: 'setpieces' as const, label: 'الكرات الثابتة', icon: Flag },
            { id: 'analysis' as const, label: `التحليل التكتيكي (${analysis.overallScore}%)`, icon: Target },
            { id: 'training' as const, label: 'التدريب الأسبوعي والأكاديمية', icon: Dumbbell },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSubTab(tab.id)}
                className={`h-9 px-3 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#10B981] text-[#05120B]'
                    : 'bg-[var(--fcl-surface)] text-[var(--fcl-muted)] hover:text-[var(--fcl-text)] border border-[var(--fcl-border)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Undo / Redo + Tactical Familiarity Badge */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-[var(--fcl-muted)]">
            الألفة التكتيكية:{' '}
            <strong className="font-mono-tabular text-[#10B981]">{adv.tacticalFamiliarity}%</strong>
          </span>
          <button
            type="button"
            disabled={(adv.undoStack?.length ?? 0) === 0}
            onClick={onUndoTactics}
            aria-label="تراجع عن آخر تعديل تكتيكي"
            className="h-8 w-8 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] flex items-center justify-center text-[var(--fcl-text)] disabled:opacity-35 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={(adv.redoStack?.length ?? 0) === 0}
            onClick={onRedoTactics}
            aria-label="إعادة التعديل التكتيكي"
            className="h-8 w-8 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] flex items-center justify-center text-[var(--fcl-text)] disabled:opacity-35 cursor-pointer"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Real-time Tactical Conflict Alert Banner (if any conflicts exist) */}
      {analysis.conflicts.length > 0 && subTab !== 'training' && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-400/35 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-amber-200 font-bold">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              رصد المساعد التكتيكي {analysis.conflicts.length} تعارض/تنبيه: {analysis.conflicts[0].titleAr} —{' '}
              <span className="font-normal text-amber-100/85">{analysis.conflicts[0].detailAr}</span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSubTab('analysis')}
            className="text-xs font-extrabold text-amber-300 underline cursor-pointer shrink-0"
          >
            عرض كل التنبيهات
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 1: INTERACTIVE PITCH + 18 FORMATIONS + DRAG & DROP + SQUAD    */}
      {/* ===================================================================== */}
      {subTab === 'overview' && (
        <SquadOverview career={career} onOpenPlayer={setSelectedPlayerId} onSwapSlotPlayer={onSwapSlotPlayer} onUpdateSlotInstruction={handleUpdateSlotInstruction} />
      )}
      {subTab === 'pitch' && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left/Start Column: Interactive Drag & Drop Football Pitch */}
            <section className="lg:col-span-5 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-4 sm:p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
                    الملعب التفاعلي · {activeFormationId}
                  </h2>
                  <p className="text-[11px] text-[var(--fcl-muted)]">
                    {customDragMode
                      ? 'وضع التخصيص الحر: اسحب أي لاعب لتعديل موقعه على الملعب'
                      : 'اسحب أي لاعب من الجدول أو بين المراكز للتبديل الفوري'}
                  </p>
                </div>
                <span className="font-mono-tabular text-xs font-extrabold text-[#10B981]">
                  OVR {squadOvr}
                </span>
              </div>

              {/* Phase Shape Switcher (Base / In-Possession / Out-of-Possession) */}
              <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-[11px] font-bold">
                {[
                  { id: 'base' as const, label: `الأساسية (${career.tactics.formation})` },
                  { id: 'in_possession' as const, label: `مع الكرة (${adv.inPossessionShape})` },
                  { id: 'out_of_possession' as const, label: `بدون كرة (${adv.outOfPossessionShape})` },
                ].map((ph) => (
                  <button
                    key={ph.id}
                    type="button"
                    onClick={() => setPhasePreview(ph.id)}
                    className={`py-1.5 px-1.5 rounded-md transition-colors cursor-pointer truncate ${
                      phasePreview === ph.id
                        ? 'bg-[#10B981] text-[#05120B]'
                        : 'text-[var(--fcl-muted)] hover:text-[var(--fcl-text)]'
                    }`}
                  >
                    {ph.label}
                  </button>
                ))}
              </div>

              {/* Pitch Surface */}
              <div
                ref={pitchRef}
                dir="ltr"
                onPointerMove={handlePitchPointerMove}
                onPointerUp={() => setDraggingSlotMove(null)}
                onPointerLeave={() => setDraggingSlotMove(null)}
                className="relative w-full aspect-[4/5] max-h-[430px] mx-auto rounded-xl overflow-hidden border border-emerald-400/30 bg-[#14532D] select-none"
              >
                {/* Mowed grass stripes & crisp markings */}
                <svg viewBox="0 0 100 125" className="absolute inset-0 w-full h-full" aria-hidden="true">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
                    <rect
                      key={i}
                      x="0"
                      y={i * 12.5}
                      width="100"
                      height="12.5"
                      fill={i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)'}
                    />
                  ))}
                  <g opacity="0.42" stroke="#ffffff" strokeWidth="0.9" fill="none">
                    <rect x="4" y="4" width="92" height="117" />
                    <line x1="4" y1="62.5" x2="96" y2="62.5" />
                    <circle cx="50" cy="62.5" r="12" />
                    <rect x="24" y="4" width="52" height="18" />
                    <rect x="35" y="4" width="30" height="7" />
                    <rect x="24" y="103" width="52" height="18" />
                    <rect x="35" y="114" width="30" height="7" />
                  </g>
                </svg>

                {/* High defensive line indicator */}
                {career.tactics.defensiveLine === 'high' && (
                  <div
                    className="absolute inset-x-3 border-t border-dashed border-amber-300/70 pointer-events-none"
                    style={{ top: '64%' }}
                  />
                )}

                {/* 11 Interactive Player Tokens */}
                {adv.slots.map((slot, idx) => {
                  const tpl = formationMeta.slots[idx] ?? formationMeta.slots[0];
                  const px = phasePreview === 'base' ? (slot.customX ?? tpl.x) : tpl.x;
                  const py = phasePreview === 'base' ? (slot.customY ?? tpl.y) : tpl.y;
                  const player = slot.playerId
                    ? career.squad.find((p) => p.id === slot.playerId)
                    : null;
                  const isSelected = selectedSlotIdx === idx;
                  const isCap = player && adv.captainId === player.id;
                  const roleDef = TACTICAL_ROLES_BY_ID[slot.roleId];

                  return (
                    <button
                      key={idx}
                      type="button"
                      draggable={!customDragMode && Boolean(player)}
                      onDragStart={() => {
                        if (player) setDraggingPlayerId(player.id);
                      }}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (draggingPlayerId) {
                          onSwapSlotPlayer(idx, draggingPlayerId);
                          setDraggingPlayerId(null);
                        }
                      }}
                      onPointerDown={() => {
                        setSelectedSlotIdx(idx);
                        if (customDragMode && phasePreview === 'base') {
                          setDraggingSlotMove(idx);
                        }
                      }}
                      onClick={() => setSelectedSlotIdx(idx)}
                      style={{ left: `${px}%`, top: `${py}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center text-center w-20 cursor-pointer transition-transform ${
                        isSelected ? 'scale-110 z-20' : 'z-10 hover:scale-105'
                      }`}
                    >
                      <div
                        className={`relative w-9 h-9 rounded-full flex items-center justify-center font-mono-tabular text-xs font-extrabold shadow-lg border-2 ${
                          isSelected
                            ? 'bg-[#10B981] text-[#05120B] border-white'
                            : player && player.stamina < 62
                              ? 'bg-[#08130D] text-amber-300 border-amber-400'
                              : 'bg-[#08130D] text-white border-[#10B981]'
                        }`}
                      >
                        {player?.shirtNumber ?? idx + 1}
                        {isCap && (
                          <span
                            title="قائد الفريق"
                            className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-amber-400 text-[#05120B] text-[9px] font-black flex items-center justify-center"
                          >
                            C
                          </span>
                        )}
                      </div>
                      <span className="mt-0.5 px-1.5 py-0.5 rounded bg-[#07130D]/90 text-[10px] font-bold text-white truncate max-w-full">
                        {player ? player.name.split(' ')[0] : tpl.lineLabelAr}
                      </span>
                      <span className="text-[9px] font-semibold text-emerald-200/90 truncate max-w-full bg-black/50 px-1 rounded">
                        {roleDef ? roleDef.nameAr.split(' ')[0] : tpl.role}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Pitch Quick Actions: Auto-Pick, Custom Move, Captain */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => onAutoPickSquad('best')}
                    className="h-8 px-2.5 rounded-lg bg-[#10B981]/15 hover:bg-[#10B981]/25 border border-[#10B981]/35 text-[11px] font-bold text-[#10B981] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>اختيار المساعد (أقوى 11)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onAutoPickSquad('rotate')}
                    className="h-8 px-2.5 rounded-lg bg-[var(--fcl-surface)] hover:bg-[var(--fcl-elevated)] border border-[var(--fcl-border)] text-[11px] font-bold text-[var(--fcl-text)] cursor-pointer"
                  >
                    تدوير للإرهاق
                  </button>
                  <button
                    type="button"
                    onClick={() => onAutoPickSquad('youth')}
                    className="h-8 px-2.5 rounded-lg bg-[var(--fcl-surface)] hover:bg-[var(--fcl-elevated)] border border-[var(--fcl-border)] text-[11px] font-bold text-sky-400 cursor-pointer"
                  >
                    تشكيلة الشباب
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setPhasePreview('base');
                    setCustomDragMode((v) => !v);
                  }}
                  className={`h-8 px-2.5 rounded-lg border text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer ${
                    customDragMode
                      ? 'bg-amber-400 text-[#05120B] border-amber-300'
                      : 'bg-[var(--fcl-surface)] text-[var(--fcl-muted)] border-[var(--fcl-border)]'
                  }`}
                >
                  <Move className="w-3 h-3" />
                  <span>{customDragMode ? 'إنهاء السحب الحر' : 'تخصيص المواقع'}</span>
                </button>
              </div>
            </section>

            {/* Right Column: 18 Formations Catalog + Phase Shapes + Core Tactics + Presets */}
            <section className="lg:col-span-7 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-5">
              {/* 18 Formations Selector */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                  <div>
                    <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
                      نظام التشكيلات الشامل (18 خطة واقعية)
                    </h2>
                    <p className="text-xs text-[var(--fcl-muted)]">
                      اختر التشكيلة الأساسية وشكل الفريق أثناء الاستحواذ وبدون كرة.
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {[
                      { id: 'all' as const, label: 'الكل (18)' },
                      { id: '4_def' as const, label: '4 مدافعين' },
                      { id: '3_def' as const, label: '3 مدافعين' },
                      { id: '5_def' as const, label: '5 مدافعين' },
                    ].map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setFormationFilter(cat.id)}
                        className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer ${
                          formationFilter === cat.id
                            ? 'bg-[#10B981] text-[#05120B]'
                            : 'bg-[var(--fcl-surface)] text-[var(--fcl-muted)] border border-[var(--fcl-border)]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                  {filteredFormations.map((f) => {
                    const active =
                      phasePreview === 'in_possession'
                        ? adv.inPossessionShape === f.id
                        : phasePreview === 'out_of_possession'
                          ? adv.outOfPossessionShape === f.id
                          : career.tactics.formation === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => {
                          if (phasePreview === 'in_possession') {
                            onUpdateAdvancedTactics({ inPossessionShape: f.id });
                          } else if (phasePreview === 'out_of_possession') {
                            onUpdateAdvancedTactics({ outOfPossessionShape: f.id });
                          } else {
                            onUpdateTactics({ formation: f.id });
                          }
                        }}
                        title={f.styleTagAr}
                        className={`h-10 rounded-lg font-mono-tabular font-bold text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#10B981] text-[#05120B] border-[#10B981]'
                            : 'bg-[var(--fcl-surface)] text-[var(--fcl-text)] border-[var(--fcl-border)] hover:border-[#10B981]/50'
                        }`}
                      >
                        {f.id}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Core Tactical Philosophy Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <TacticGroup<Mentality>
                  label="العقلية"
                  value={career.tactics.mentality}
                  options={[
                    { value: 'defensive', label: 'دفاعية' },
                    { value: 'balanced', label: 'متوازنة' },
                    { value: 'attacking', label: 'هجومية' },
                  ]}
                  onChange={(mentality) => onUpdateTactics({ mentality })}
                />
                <TacticGroup<PressingStyle>
                  label="أسلوب الضغط"
                  value={career.tactics.pressing}
                  options={[
                    { value: 'low', label: 'منخفض' },
                    { value: 'medium', label: 'متوسط' },
                    { value: 'high', label: 'ضغط عالٍ' },
                  ]}
                  onChange={(pressing) => onUpdateTactics({ pressing })}
                />
                <TacticGroup<DefensiveLine>
                  label="الخط الدفاعي"
                  value={career.tactics.defensiveLine}
                  options={[
                    { value: 'deep', label: 'متأخر' },
                    { value: 'standard', label: 'متوسط' },
                    { value: 'high', label: 'متقدم (تسلل)' },
                  ]}
                  onChange={(defensiveLine) => onUpdateTactics({ defensiveLine })}
                />
                <TacticGroup<TempoStyle>
                  label="إيقاع اللعب"
                  value={career.tactics.tempo}
                  options={[
                    { value: 'slow', label: 'بطيء' },
                    { value: 'normal', label: 'متوسط' },
                    { value: 'fast', label: 'سريع' },
                  ]}
                  onChange={(tempo) => onUpdateTactics({ tempo })}
                />
              </div>

              <TacticGroup<BuildUpStyle>
                label="بناء اللعب"
                value={career.tactics.buildUp}
                options={[
                  { value: 'short', label: 'تمريرات قصيرة' },
                  { value: 'mixed', label: 'متنوع' },
                  { value: 'direct', label: 'كرات مباشرة' },
                ]}
                onChange={(buildUp) => onUpdateTactics({ buildUp })}
              />

              {/* Captain & Vice-Captain + Save/Load Tactical Presets */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[var(--fcl-border)]">
                <div className="space-y-2">
                  <div className="text-xs font-bold text-[var(--fcl-text)] flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-amber-400" />
                    <span>قائد الفريق ونائب القائد</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      aria-label="اختيار قائد الفريق"
                      value={adv.captainId ?? ''}
                      onChange={(e) => onUpdateAdvancedTactics({ captainId: e.target.value })}
                      className="h-9 px-2 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-xs text-[var(--fcl-text)]"
                    >
                      {career.squad.map((p) => (
                        <option key={p.id} value={p.id}>
                          قائد: {p.name}
                        </option>
                      ))}
                    </select>
                    <select
                      aria-label="اختيار نائب القائد"
                      value={adv.viceCaptainId ?? ''}
                      onChange={(e) => onUpdateAdvancedTactics({ viceCaptainId: e.target.value })}
                      className="h-9 px-2 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-xs text-[var(--fcl-text)]"
                    >
                      {career.squad.map((p) => (
                        <option key={p.id} value={p.id}>
                          نائب: {p.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-[var(--fcl-text)] flex items-center gap-1.5">
                    <Bookmark className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>القوالب التكتيكية المحفوظة (Presets)</span>
                  </div>
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      aria-label="اسم القالب التكتيكي الجديد"
                      placeholder="اسم الخطة (مثال: ضغط الكلاسيكو)"
                      value={presetName}
                      onChange={(e) => setPresetName(e.target.value)}
                      className="flex-1 h-9 px-2.5 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-xs text-[var(--fcl-text)]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        onSavePreset(presetName || `خطة ${career.tactics.formation}`);
                        setPresetName('');
                      }}
                      className="h-9 px-3 rounded-lg bg-[#10B981] text-[#05120B] font-bold text-xs cursor-pointer whitespace-nowrap"
                    >
                      حفظ
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {adv.presets.map((pr) => (
                      <button
                        key={pr.id}
                        type="button"
                        onClick={() => onLoadPreset(pr.id)}
                        className="px-2.5 py-1 rounded-md bg-[var(--fcl-surface)] hover:bg-[var(--fcl-elevated)] border border-[var(--fcl-border)] text-[11px] font-semibold text-[var(--fcl-text)] cursor-pointer"
                      >
                        {pr.nameAr} ({pr.formation})
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Full Interactive Squad Roster Table (Supports Drag to Pitch + Click-to-Assign) */}
          <section className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
                  قائمة لاعبي الفريق ({displayedSquad.length} / {career.squad.length} لاعباً · {starters.length} أساسياً)
                </h2>
                <span className="text-xs text-[var(--fcl-muted)]">
                  اسحب أي لاعب وأفلته على الملعب، أو اضغط «تعيين في المركز المحدد ({currentSlotTpl.lineLabelAr})»
                  {hideExact ? ' · وضع إخفاء الأرقام الدقيقة مُفعّل' : ''}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="search"
                  aria-label="بحث في قائمة لاعبي الفريق"
                  placeholder="ابحث باسم اللاعب أو المركز..."
                  value={squadQuery}
                  onChange={(e) => setSquadQuery(e.target.value)}
                  className="h-9 w-48 sm:w-56 px-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-xs text-[var(--fcl-text)] placeholder:text-[var(--fcl-muted)]"
                />
                <select
                  aria-label="ترتيب اللاعبين حسب"
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as 'default' | 'ca' | 'age' | 'stamina' | 'value')
                  }
                  className="h-9 px-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-xs font-semibold text-[var(--fcl-text)]"
                >
                  <option value="default">الترتيب الافتراضي</option>
                  <option value="ca">الأعلى قدرة (CA)</option>
                  <option value="age">الأصغر عمراً</option>
                  <option value="stamina">الأعلى لياقة</option>
                  <option value="value">الأعلى قيمة سوقية</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[var(--fcl-border)] text-[var(--fcl-muted)] text-xs">
                    <th className="py-2.5 pl-3">#</th>
                    <th className="py-2.5 px-2">اللاعب</th>
                    <th className="py-2.5 px-2">المركز</th>
                    <th className="py-2.5 px-2">العمر</th>
                    <th className="py-2.5 px-2">{hideExact ? 'تقدير CA / PA' : 'القدرة CA / PA'}</th>
                    <th className="py-2.5 px-2">اللياقة</th>
                    <th className="py-2.5 px-2">الأهداف / التمريرات</th>
                    <th className="py-2.5 px-2">القيمة</th>
                    <th className="py-2.5 pr-2 text-left">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--fcl-border)] tabular-nums">
                  {displayedSquad.map((p) => {
                    const caText = hideExact
                      ? `${Math.max(45, p.ca - 2)}-${Math.min(99, p.ca + 2)}`
                      : `${p.ca}`;
                    const paText = hideExact
                      ? `${Math.max(50, p.pa - 3)}-${Math.min(99, p.pa + 2)}`
                      : `${p.pa}`;
                    const isInjured = p.injuredRounds > 0;

                    return (
                      <tr
                        key={p.id}
                        draggable={!isInjured}
                        onDragStart={() => setDraggingPlayerId(p.id)}
                        className={p.isStarter ? 'bg-[#10B981]/8' : ''}
                      >
                        <td className="py-2.5 pl-3 font-mono-tabular text-[#10B981] font-bold">
                          {p.shirtNumber}
                        </td>
                        <td className="py-2.5 px-2">
                          <button
                            type="button"
                            onClick={() => setSelectedPlayerId(p.id)}
                            className="text-right group cursor-pointer"
                          >
                            <div className="font-bold text-[var(--fcl-text)] group-hover:text-[#10B981] transition-colors">
                              {p.name}
                              {adv.captainId === p.id && (
                                <span className="mr-1.5 text-[10px] font-extrabold text-amber-400">(القائد)</span>
                              )}
                            </div>
                            <div className="text-[11px] text-[var(--fcl-muted)]">
                              {p.nationality} · {isInjured ? `${injuryLabel[p.medical?.kind ?? "unspecified"]} (${p.injuredRounds} جولات)` : p.isStarter ? 'أساسي' : 'احتياطي'}
                              {p.isLoan ? ' · مُعار' : ''}
                            </div>
                          </button>
                        </td>
                        <td className="py-2.5 px-2 font-semibold text-[#38BDF8]">{ROLE_LABELS[p.role]}</td>
                        <td className="py-2.5 px-2 font-mono-tabular text-[var(--fcl-muted)]">{p.age}</td>
                        <td className="py-2.5 px-2 font-mono-tabular whitespace-nowrap">
                          <span className="font-bold text-[var(--fcl-text)]">{caText}</span>
                          <span className="text-[var(--fcl-muted)]"> / {paText}</span>
                        </td>
                        <td className="py-2.5 px-2 font-mono-tabular">
                          <span className={p.stamina < 65 ? 'text-[#F59E0B] font-bold' : 'text-[#10B981]'}>
                            {p.stamina}%
                          </span>
                          <div className="text-xs text-[var(--fcl-muted)]">جاهزية {matchReadiness(p)}% · إرهاق {Math.round(chronicFatigue(p))}%</div>
                          {(p.injuredRounds > 0 || (p.medical?.recoveryRounds ?? 0) > 0) && <div className="text-xs text-amber-500">{rehabilitationStatus(p)}</div>}
                        </td>
                        <td className="py-2.5 px-2 font-mono-tabular text-[var(--fcl-muted)]">
                          {p.seasonGoals} / {p.seasonAssists}
                        </td>
                        <td className="py-2.5 px-2 font-mono-tabular text-[#F59E0B]">
                          {formatMoneyAr(p.marketValue)}
                        </td>
                        <td className="py-2.5 pr-2 text-left whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isInjured}
                              onClick={() => onSwapSlotPlayer(selectedSlotIdx, p.id)}
                              className="px-2 py-1 rounded bg-[#38BDF8]/15 hover:bg-[#38BDF8]/25 border border-[#38BDF8]/30 text-[11px] font-bold text-[#38BDF8] cursor-pointer disabled:opacity-35"
                            >
                              في المركز
                            </button>
                            <button
                              type="button"
                              onClick={() => setSelectedPlayerId(p.id)}
                              className="px-2 py-1 rounded bg-[#10B981]/15 hover:bg-[#10B981]/25 border border-[#10B981]/30 text-[11px] font-semibold text-[#10B981] cursor-pointer"
                            >
                              بطاقة
                            </button>
                            <button
                              type="button"
                              disabled={isInjured}
                              onClick={() => onToggleStarter(p.id)}
                              className="px-2 py-1 rounded bg-[var(--fcl-surface)] hover:bg-[var(--fcl-elevated)] border border-[var(--fcl-border)] text-[11px] font-semibold text-[var(--fcl-text)] cursor-pointer disabled:opacity-35"
                            >
                              {p.isStarter ? 'للدكة' : 'أساسي'}
                            </button>
                            <button
                              type="button"
                              disabled={Boolean(p.isLoan)}
                              onClick={() => onSellPlayer(p.id)}
                              className="px-2 py-1 rounded bg-[#EF4444]/12 hover:bg-[#EF4444]/22 disabled:opacity-35 border border-[#EF4444]/30 text-[11px] font-semibold text-[#EF4444] cursor-pointer"
                            >
                              بيع
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 2: 41 PLAYER ROLES & DUTIES + 3-PHASE TEAM INSTRUCTIONS       */}
      {/* ===================================================================== */}
      {subTab === 'roles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Select Slot & Assign Tactical Role + Duty + Individual Instructions */}
          <section className="lg:col-span-6 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-4">
            <div>
              <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
                أدوار وواجبات اللاعبين (41 دوراً تكتيكياً)
              </h2>
              <p className="text-xs text-[var(--fcl-muted)]">
                اختر أي لاعب من الـ 11 الأساسيين لتحديد دوره التكتيكي وواجبه وتعليماته الفردية.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {adv.slots.map((slot, idx) => {
                const p = career.squad.find((sp) => sp.id === slot.playerId);
                const roleDef = TACTICAL_ROLES_BY_ID[slot.roleId];
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedSlotIdx(idx)}
                    className={`p-2 rounded-lg text-right border transition-colors cursor-pointer ${
                      selectedSlotIdx === idx
                        ? 'bg-[#10B981]/18 border-[#10B981] text-[var(--fcl-text)]'
                        : 'bg-[var(--fcl-surface)] border-[var(--fcl-border)] text-[var(--fcl-muted)] hover:text-[var(--fcl-text)]'
                    }`}
                  >
                    <div className="text-xs font-bold truncate text-[var(--fcl-text)]">
                      #{p?.shirtNumber ?? idx + 1} {p?.name.split(' ')[0] ?? formationMeta.slots[idx]?.lineLabelAr}
                    </div>
                    <div className="text-[10px] text-[#10B981] truncate">
                      {roleDef?.nameAr} · {ROLE_DUTY_LABELS_AR[slot.duty]}
                    </div>
                  </button>
                );
              })}
            </div>

            {currentSlot && (
              <div className="rounded-xl bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-4 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[var(--fcl-text)]">
                      {currentSlotPlayer?.name ?? currentSlotTpl.lineLabelAr}
                    </div>
                    <div className="text-xs text-[var(--fcl-muted)]">
                      {TACTICAL_ROLES_BY_ID[currentSlot.roleId]?.summaryAr}
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-[#38BDF8]">
                    {currentSlotTpl.lineLabelAr}
                  </span>
                </div>

                {/* Role Picker */}
                <div>
                  <label htmlFor="slot-role-select" className="block text-xs font-bold text-[var(--fcl-muted)] mb-1.5">
                    الدور التكتيكي
                  </label>
                  <select
                    id="slot-role-select"
                    value={currentSlot.roleId}
                    onChange={(e) => handleUpdateSlotRole(selectedSlotIdx, e.target.value as TacticalRoleId)}
                    className="w-full h-10 px-3 rounded-lg bg-[var(--fcl-card)] border border-[var(--fcl-border)] text-xs font-bold text-[var(--fcl-text)]"
                  >
                    {allowedRolesForCurrent.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.nameAr} ({r.nameEn})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Duty Picker */}
                <div>
                  <div className="text-xs font-bold text-[var(--fcl-muted)] mb-1.5">الواجب (Duty)</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(TACTICAL_ROLES_BY_ID[currentSlot.roleId]?.allowedDuties ?? ['support']).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => handleUpdateSlotRole(selectedSlotIdx, currentSlot.roleId, d)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                          currentSlot.duty === d
                            ? 'bg-[#10B981] text-[#05120B] border-[#10B981]'
                            : 'bg-[var(--fcl-card)] text-[var(--fcl-text)] border-[var(--fcl-border)]'
                        }`}
                      >
                        {ROLE_DUTY_LABELS_AR[d]}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Individual Player Instructions */}
                <div className="pt-3 border-t border-[var(--fcl-border)] space-y-2.5">
                  <div className="text-xs font-bold text-amber-400">
                    التعليمات الفردية (مع كاشف التعارض التلقائي)
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-[11px] text-[var(--fcl-muted)] block mb-1">التسديد</span>
                      <select
                        aria-label="تكرار التسديد"
                        value={currentSlot.instructions?.shootFrequency ?? 'normal'}
                        onChange={(e) =>
                          handleUpdateSlotInstruction(selectedSlotIdx, {
                            shootFrequency: e.target.value as PlayerIndividualInstructions['shootFrequency'],
                          })
                        }
                        className="w-full h-8 px-2 rounded bg-[var(--fcl-card)] border border-[var(--fcl-border)] text-[var(--fcl-text)]"
                      >
                        <option value="less">تسديد أقل</option>
                        <option value="normal">متوازن</option>
                        <option value="more">تسديد أكثر</option>
                      </select>
                    </div>
                    <div>
                      <span className="text-[11px] text-[var(--fcl-muted)] block mb-1">الحركة والتمركز</span>
                      <select
                        aria-label="الحركة والتمركز"
                        value={currentSlot.instructions?.positioning ?? 'normal'}
                        onChange={(e) =>
                          handleUpdateSlotInstruction(selectedSlotIdx, {
                            positioning: e.target.value as PlayerIndividualInstructions['positioning'],
                          })
                        }
                        className="w-full h-8 px-2 rounded bg-[var(--fcl-card)] border border-[var(--fcl-border)] text-[var(--fcl-text)]"
                      >
                        <option value="hold">الالتزام بالموقع (Hold)</option>
                        <option value="normal">متوازن</option>
                        <option value="roam">حرية التجول (Roam)</option>
                      </select>
                    </div>
                    <div>
                      <span className="text-[11px] text-[var(--fcl-muted)] block mb-1">العرض والاختراق</span>
                      <select
                        aria-label="العرض والاختراق"
                        value={currentSlot.instructions?.widthBehavior ?? 'normal'}
                        onChange={(e) =>
                          handleUpdateSlotInstruction(selectedSlotIdx, {
                            widthBehavior: e.target.value as PlayerIndividualInstructions['widthBehavior'],
                          })
                        }
                        className="w-full h-8 px-2 rounded bg-[var(--fcl-card)] border border-[var(--fcl-border)] text-[var(--fcl-text)]"
                      >
                        <option value="cut_inside">القطع للداخل</option>
                        <option value="normal">متوازن</option>
                        <option value="stay_wider">البقاء على الخط</option>
                      </select>
                    </div>
                    <div>
                      <span className="text-[11px] text-[var(--fcl-muted)] block mb-1">مخاطرة التمرير</span>
                      <select
                        aria-label="مخاطرة التمرير"
                        value={currentSlot.instructions?.passRisk ?? 'normal'}
                        onChange={(e) =>
                          handleUpdateSlotInstruction(selectedSlotIdx, {
                            passRisk: e.target.value as PlayerIndividualInstructions['passRisk'],
                          })
                        }
                        className="w-full h-8 px-2 rounded bg-[var(--fcl-card)] border border-[var(--fcl-border)] text-[var(--fcl-text)]"
                      >
                        <option value="safe">تمريرات آمنة</option>
                        <option value="normal">متوازن</option>
                        <option value="risky">تمريرات كاسرة للخطوط</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* Right: 3-Phase Team Instructions */}
          <section className="lg:col-span-6 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-4">
            <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
              تعليمات الفريق الجماعية (المراحل الثلاث)
            </h2>

            {/* Phase 1: In Possession */}
            <div className="rounded-xl bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-4 space-y-3">
              <div className="text-xs font-extrabold text-[#10B981]">1. مرحلة الاستحواذ (In Possession)</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TacticGroup<TeamInstructionsState['width']>
                  label="عرض الانتشار الهجومي"
                  value={adv.teamInstructions.width}
                  options={[
                    { value: 'narrow', label: 'ضيق' },
                    { value: 'standard', label: 'متوسط' },
                    { value: 'wide', label: 'عريض' },
                  ]}
                  onChange={(width) => handleUpdateTeamInstruction({ width })}
                />
                <TacticGroup<TeamInstructionsState['creativeFreedom']>
                  label="الحرية الإبداعية"
                  value={adv.teamInstructions.creativeFreedom}
                  options={[
                    { value: 'disciplined', label: 'منضبط' },
                    { value: 'balanced', label: 'متوازن' },
                    { value: 'expressive', label: 'إبداعي حر' },
                  ]}
                  onChange={(creativeFreedom) => handleUpdateTeamInstruction({ creativeFreedom })}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'playOutOfDefense' as const, label: 'البناء من الخلف' },
                  { key: 'passIntoSpace' as const, label: 'التمرير في المساحات' },
                  { key: 'overlapFlanks' as const, label: 'زيادة الأظهرة (Overlap)' },
                  { key: 'underlapFlanks' as const, label: 'اختراق داخلي (Underlap)' },
                ].map((toggle) => (
                  <button
                    key={toggle.key}
                    type="button"
                    onClick={() =>
                      handleUpdateTeamInstruction({
                        [toggle.key]: !adv.teamInstructions[toggle.key],
                      })
                    }
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                      adv.teamInstructions[toggle.key]
                        ? 'bg-[#10B981] text-[#05120B] border-[#10B981]'
                        : 'bg-[var(--fcl-card)] text-[var(--fcl-muted)] border-[var(--fcl-border)]'
                    }`}
                  >
                    {toggle.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Phase 2: Transitions */}
            <div className="rounded-xl bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-4 space-y-3">
              <div className="text-xs font-extrabold text-[#38BDF8]">2. مرحلة التحولات (Transitions)</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TacticGroup<TeamInstructionsState['onLoss']>
                  label="عند فقدان الكرة"
                  value={adv.teamInstructions.onLoss}
                  options={[
                    { value: 'counter_press', label: 'ضغط عكسي فوري' },
                    { value: 'regroup', label: 'إعادة التنظيم' },
                  ]}
                  onChange={(onLoss) => handleUpdateTeamInstruction({ onLoss })}
                />
                <TacticGroup<TeamInstructionsState['onWin']>
                  label="عند استعادة الكرة"
                  value={adv.teamInstructions.onWin}
                  options={[
                    { value: 'counter_attack', label: 'مرتدة سريعة' },
                    { value: 'hold_shape', label: 'تثبيت الشكل' },
                  ]}
                  onChange={(onWin) => handleUpdateTeamInstruction({ onWin })}
                />
              </div>
              <div>
                <label htmlFor="gk-dist-select" className="block text-[11px] font-semibold text-[var(--fcl-muted)] mb-1">
                  توزيع حارس المرمى
                </label>
                <select
                  id="gk-dist-select"
                  value={adv.teamInstructions.gkDistributionType}
                  onChange={(e) =>
                    handleUpdateTeamInstruction({
                      gkDistributionType: e.target.value as TeamInstructionsState['gkDistributionType'],
                    })
                  }
                  className="w-full h-9 px-3 rounded-lg bg-[var(--fcl-card)] border border-[var(--fcl-border)] text-xs text-[var(--fcl-text)]"
                >
                  <option value="short_cb">تمرير قصير لقلبي الدفاع</option>
                  <option value="roll_fb">دحرجة سريعة للأظهرة</option>
                  <option value="long_fwd">كرات طويلة للمهاجمين</option>
                  <option value="mixed">توزيع متنوع حسب الضغط</option>
                </select>
              </div>
            </div>

            {/* Phase 3: Out of Possession */}
            <div className="rounded-xl bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-4 space-y-3">
              <div className="text-xs font-extrabold text-amber-400">3. مرحلة الدفاع (Out of Possession)</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <TacticGroup<TeamInstructionsState['pressLine']>
                  label="خط بداية الضغط"
                  value={adv.teamInstructions.pressLine}
                  options={[
                    { value: 'low', label: 'كتلة منخفضة' },
                    { value: 'mid', label: 'خط الوسط' },
                    { value: 'high', label: 'ضغط متقدم' },
                  ]}
                  onChange={(pressLine) => handleUpdateTeamInstruction({ pressLine })}
                />
                <TacticGroup<TeamInstructionsState['markingType']>
                  label="أسلوب الرقابة"
                  value={adv.teamInstructions.markingType}
                  options={[
                    { value: 'zonal', label: 'دفاع منطقة' },
                    { value: 'tight_man', label: 'رقابة فردية لصيقة' },
                  ]}
                  onChange={(markingType) => handleUpdateTeamInstruction({ markingType })}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdateTeamInstruction({ offsideTrap: !adv.teamInstructions.offsideTrap })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    adv.teamInstructions.offsideTrap
                      ? 'bg-amber-400 text-[#05120B] border-amber-300'
                      : 'bg-[var(--fcl-card)] text-[var(--fcl-muted)] border-[var(--fcl-border)]'
                  }`}
                >
                  مصيدة التسلل (Offside Trap)
                </button>
                <button
                  type="button"
                  onClick={() => handleUpdateTeamInstruction({ preventCrosses: !adv.teamInstructions.preventCrosses })}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    adv.teamInstructions.preventCrosses
                      ? 'bg-[#10B981] text-[#05120B] border-[#10B981]'
                      : 'bg-[var(--fcl-card)] text-[var(--fcl-muted)] border-[var(--fcl-border)]'
                  }`}
                >
                  منع العرضيات على الأطراف
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 3: INTERACTIVE SET PIECES EDITOR                              */}
      {/* ===================================================================== */}
      {subTab === 'setpieces' && (
        <section className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
                محرر الكرات الثابتة (Set Pieces Studio)
              </h2>
              <p className="text-xs text-[var(--fcl-muted)]">
                ترفع دقة اختيار المنفذين والروتين التكتيكي من معدل الأهداف المتوقعة (xG) في الكرات الثابتة.
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-extrabold text-[#10B981]">
              خطورة الثابتة: {analysis.setPieceThreat}/100
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { key: 'penaltyTakers' as const, label: 'منفذ ركلات الجزاء (الأولوية #1)' },
              { key: 'freeKickTakers' as const, label: 'منفذ الركلات الحرة المباشرة' },
              { key: 'cornerLeftTakers' as const, label: 'منفذ الركنية اليسرى' },
              { key: 'cornerRightTakers' as const, label: 'منفذ الركنية اليمنى' },
              { key: 'throwInTakers' as const, label: 'منفذ رميات التماس الطويلة' },
            ].map((item) => (
              <div key={item.key} className="rounded-xl bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5">
                <label htmlFor={`sp-${item.key}`} className="block text-xs font-bold text-[var(--fcl-text)] mb-2">
                  {item.label}
                </label>
                <select
                  id={`sp-${item.key}`}
                  value={adv.setPieces[item.key][0] ?? ''}
                  onChange={(e) => {
                    const rest = adv.setPieces[item.key].filter((id) => id !== e.target.value);
                    handleUpdateSetPieces({ [item.key]: [e.target.value, ...rest].slice(0, 3) });
                  }}
                  className="w-full h-9 px-2.5 rounded-lg bg-[var(--fcl-card)] border border-[var(--fcl-border)] text-xs text-[var(--fcl-text)]"
                >
                  {career.squad
                    .filter((p) => p.role !== 'GK')
                    .sort((a, b) => b.ca - a.ca)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        #{p.shirtNumber} {p.name} ({ROLE_LABELS[p.role]} · CA {p.ca})
                      </option>
                    ))}
                </select>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2 border-t border-[var(--fcl-border)]">
            <TacticGroup<SetPieceRoutineConfig['attackingCornerRoutine']>
              label="روتين الركنيات الهجومية"
              value={adv.setPieces.attackingCornerRoutine}
              options={[
                { value: 'near_post', label: 'القائم القريب' },
                { value: 'far_post', label: 'القائم البعيد' },
                { value: 'short', label: 'ركنية قصيرة' },
              ]}
              onChange={(attackingCornerRoutine) => handleUpdateSetPieces({ attackingCornerRoutine })}
            />
            <TacticGroup<SetPieceRoutineConfig['defendingCornerSetup']>
              label="تنظيم الدفاع في الركنيات"
              value={adv.setPieces.defendingCornerSetup}
              options={[
                { value: 'zonal', label: 'منطقة' },
                { value: 'man', label: 'رجل لرجل' },
                { value: 'hybrid', label: 'مختلط' },
              ]}
              onChange={(defendingCornerSetup) => handleUpdateSetPieces({ defendingCornerSetup })}
            />
            <TacticGroup<SetPieceRoutineConfig['attackingFreeKickRoutine']>
              label="روتين الركلات الحرة"
              value={adv.setPieces.attackingFreeKickRoutine}
              options={[
                { value: 'direct_shot', label: 'تسديد مباشر' },
                { value: 'far_post_cross', label: 'عرضية متقنة' },
                { value: 'short_combo', label: 'جملة قصيرة' },
              ]}
              onChange={(attackingFreeKickRoutine) => handleUpdateSetPieces({ attackingFreeKickRoutine })}
            />
            <TacticGroup<SetPieceRoutineConfig['throwInRoutine']>
              label="أسلوب رميات التماس"
              value={adv.setPieces.throwInRoutine}
              options={[
                { value: 'short', label: 'قصيرة آمنة' },
                { value: 'long_box', label: 'طويلة للصندوق' },
                { value: 'quick', label: 'سريعة مرتدة' },
              ]}
              onChange={(throwInRoutine) => handleUpdateSetPieces({ throwInRoutine })}
            />
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 4: SMART TACTICAL ANALYSIS & ZONE HEATMAP                     */}
      {/* ===================================================================== */}
      {subTab === 'analysis' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 9-Zone Coverage Heatmap */}
          <section className="lg:col-span-5 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-4">
            <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
              خريطة تغطية المناطق (Zone Coverage)
            </h2>
            <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#0D3820] p-3 border border-emerald-400/25">
              {[
                { label: 'هجوم يسار', val: analysis.zoneCoverage.leftAttack },
                { label: 'عمق الهجوم', val: analysis.zoneCoverage.centerAttack },
                { label: 'هجوم يمين', val: analysis.zoneCoverage.rightAttack },
                { label: 'وسط يسار', val: analysis.zoneCoverage.leftMid },
                { label: 'قلب الوسط', val: analysis.zoneCoverage.centerMid },
                { label: 'وسط يمين', val: analysis.zoneCoverage.rightMid },
                { label: 'دفاع يسار', val: analysis.zoneCoverage.leftDef },
                { label: 'عمق الدفاع', val: analysis.zoneCoverage.centerDef },
                { label: 'دفاع يمين', val: analysis.zoneCoverage.rightDef },
              ].map((z) => {
                const bg =
                  z.val >= 72
                    ? 'bg-emerald-500/45 border-emerald-300/60'
                    : z.val >= 48
                      ? 'bg-amber-400/30 border-amber-300/45'
                      : 'bg-rose-500/35 border-rose-400/50';
                return (
                  <div
                    key={z.label}
                    className={`rounded-lg border p-3 text-center ${bg}`}
                  >
                    <div className="text-[11px] font-bold text-white">{z.label}</div>
                    <div className="mt-1 font-mono-tabular text-base font-extrabold text-white">
                      {z.val}%
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3">
                <div className="text-[var(--fcl-muted)]">ترابط الخطوط</div>
                <div className="mt-1 font-mono-tabular font-extrabold text-xl text-[#10B981]">
                  {analysis.compactness}%
                </div>
              </div>
              <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3">
                <div className="text-[var(--fcl-muted)]">خطر المرتدات</div>
                <div
                  className={`mt-1 font-mono-tabular font-extrabold text-xl ${
                    analysis.counterAttackRisk >= 65 ? 'text-[#EF4444]' : 'text-[#F59E0B]'
                  }`}
                >
                  {analysis.counterAttackRisk}%
                </div>
              </div>
              <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3">
                <div className="text-[var(--fcl-muted)]">انسجام الأدوار</div>
                <div className="mt-1 font-mono-tabular font-extrabold text-xl text-[#38BDF8]">
                  {analysis.roleHarmony}%
                </div>
              </div>
              <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3">
                <div className="text-[var(--fcl-muted)]">التقييم التكتيكي الكلي</div>
                <div className="mt-1 font-mono-tabular font-extrabold text-xl text-[#10B981]">
                  {analysis.overallScore}/100
                </div>
              </div>
            </div>
          </section>

          {/* Strengths, Weaknesses, Conflicts & Assistant Recommendations */}
          <section className="lg:col-span-7 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-4">
            <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
              تقرير المساعد التكتيكي الذكي
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-[#10B981]/10 border border-[#10B981]/30 p-4 space-y-2">
                <div className="text-xs font-extrabold text-[#10B981] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>نقاط القوة التكتيكية</span>
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--fcl-text)]">
                  {analysis.strengthsAr.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl bg-[#EF4444]/10 border border-[#EF4444]/30 p-4 space-y-2">
                <div className="text-xs font-extrabold text-[#EF4444] flex items-center gap-1.5">
                  <Shield className="w-4 h-4" />
                  <span>نقاط الضعف والمساحات المكشوفة</span>
                </div>
                <ul className="space-y-1.5 text-xs text-[var(--fcl-text)]">
                  {analysis.weaknessesAr.length > 0 ? (
                    analysis.weaknessesAr.map((w, i) => <li key={i}>• {w}</li>)
                  ) : (
                    <li>• لا توجد ثغرات كبرى في التنظيم الحالي.</li>
                  )}
                </ul>
              </div>
            </div>

            <div className="rounded-xl bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-4 space-y-2">
              <div className="text-xs font-extrabold text-[#38BDF8]">توصيات المساعد الميدانية</div>
              <ul className="space-y-1.5 text-xs text-[var(--fcl-text)]">
                {analysis.recommendationsAr.map((r, i) => (
                  <li key={i}>• {r}</li>
                ))}
              </ul>
            </div>

            {analysis.conflicts.length > 0 && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-400/35 p-4 space-y-2">
                <div className="text-xs font-extrabold text-amber-300">
                  التعارضات التكتيكية المرصودة ({analysis.conflicts.length})
                </div>
                <ul className="space-y-2 text-xs">
                  {analysis.conflicts.map((c) => (
                    <li key={c.id} className="pb-2 border-b border-amber-400/20 last:border-0 last:pb-0">
                      <div className="font-bold text-amber-200">{c.titleAr}</div>
                      <div className="text-[var(--fcl-muted)]">{c.detailAr}</div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        </div>
      )}

      {/* ===================================================================== */}
      {/* SUB-TAB 5: WEEKLY TRAINING & YOUTH ACADEMY (PRESERVED)                */}
      {/* ===================================================================== */}
      {subTab === 'training' && (
        <section className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
                التدريبات الأسبوعية وأكاديمية الشباب
              </h2>
              <p className="text-xs text-[var(--fcl-muted)]">
                {career.trainedThisRound
                  ? 'أنهى الفريق حصته التدريبية لهذا الأسبوع — جاهز للمباراة.'
                  : 'اختر برنامجاً تدريبياً واحداً قبل كل جولة.'}
              </p>
            </div>

            <button
              type="button"
              disabled={career.youthPromotedThisSeason}
              onClick={onPromoteYouth}
              className="h-10 px-4 rounded-lg bg-[#10B981]/15 hover:bg-[#10B981]/25 border border-[#10B981]/35 text-xs font-bold text-[#10B981] transition-colors cursor-pointer disabled:opacity-45 whitespace-nowrap"
            >
              {career.youthPromotedThisSeason
                ? 'تم تصعيد موهبة الأكاديمية هذا الموسم'
                : `تصعيد موهبة من الأكاديمية (مستوى ${career.board.youthAcademyLevel}/5)`}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {TRAINING_DRILLS.map((drill) => (
              <button
                key={drill.id}
                type="button"
                disabled={career.trainedThisRound}
                onClick={() => onRunTraining(drill.id)}
                className="text-right rounded-lg bg-[var(--fcl-surface)] hover:bg-[var(--fcl-elevated)] border border-[var(--fcl-border)] hover:border-[#10B981]/50 p-3.5 transition-colors cursor-pointer disabled:opacity-45 flex flex-col justify-between"
              >
                <div>
                  <div className="font-bold text-xs text-[var(--fcl-text)] leading-snug">{drill.nameAr}</div>
                  <p className="mt-1.5 text-[11px] text-[var(--fcl-muted)] leading-relaxed">
                    {drill.subtitleAr}
                  </p>
                </div>
                <div className="mt-3 pt-2 border-t border-[var(--fcl-border)] text-[11px] font-semibold text-[#10B981]">
                  {drill.focusAr}
                </div>
              </button>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-[var(--fcl-border)]">
            <div className="text-xs font-bold text-[#10B981] mb-2.5">
              الجدول الأسبوعي لحصص النادي (الإثنين — الأحد)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
              {WEEKLY_TRAINING_SCHEDULE.map((day) => (
                <div
                  key={day.dayAr}
                  className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-2.5 flex flex-col justify-between gap-1.5"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold text-[var(--fcl-text)]">{day.dayAr}</span>
                    <span
                      className={`text-[10px] font-bold ${
                        day.intensity === 'عالٍ'
                          ? 'text-amber-400'
                          : day.intensity === 'مباراة'
                            ? 'text-[#10B981]'
                            : 'text-[#38BDF8]'
                      }`}
                    >
                      {day.intensity}
                    </span>
                  </div>
                  <div className="text-[11px] text-[var(--fcl-text)]/85 leading-snug">
                    <span className="text-[var(--fcl-muted)]">ص: </span>
                    {day.morningAr}
                  </div>
                  <div className="text-[11px] text-[var(--fcl-muted)] leading-snug">
                    <span>م: </span>
                    {day.afternoonAr}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {selectedPlayer && (
        <PlayerDetailModal
          player={selectedPlayer}
          onClose={() => setSelectedPlayerId(null)}
          onTalk={onTalkToPlayer}
        />
      )}
    </div>
  );
};

function TacticGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (val: T) => void;
}) {
  return (
    <div>
      <div className="text-xs font-semibold text-[var(--fcl-muted)] mb-1.5">{label}</div>
      <div
        className={`grid gap-1.5 p-1 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] ${
          options.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
        }`}
      >
        {options.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`py-2 px-2 rounded-md text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              value === opt.value
                ? 'bg-[#10B981] text-[#05120B]'
                : 'text-[var(--fcl-muted)] hover:text-[var(--fcl-text)]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
}
