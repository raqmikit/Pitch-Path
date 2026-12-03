import React, { useEffect, useState } from 'react';
import { Gamepad2 } from 'lucide-react';
import {
  Club,
  DefensiveLine,
  FormationId,
  Mentality,
  PressingStyle,
  TacticalSetup,
} from '../types/career';
import {
  BenchSubPlayer,
  CameraPreset,
  ControlAssistMode,
  DebugOverlayOptions,
  HudSnapshot3D,
  MatchViewMode,
  QualityPreset,
  SimPlayer3D,
  TouchlineShoutId,
  WeatherPreset,
} from '../game/engine3d/types';
import { ClubCrest } from './ClubCrest';
import {
  MatchActionButtonsPad,
  Navigator3DRadarPanel,
  VirtualJoystickCluster,
  VirtualMatchAction,
} from './MatchControlsOverlay';

type DockTabId = 'view' | 'tactics' | 'subs' | 'weather';

interface MatchHudProps {
  homeClub: Club;
  awayClub: Club;
  hud: HudSnapshot3D;
  muted: boolean;
  paused: boolean;
  debugOpts: DebugOverlayOptions;
  onPitchUserPlayers: SimPlayer3D[];
  userBench: BenchSubPlayer[];
  staminaBarRef: React.RefObject<HTMLDivElement | null>;
  staminaGhostRef: React.RefObject<HTMLDivElement | null>;
  chargeBarRef: React.RefObject<HTMLDivElement | null>;
  minimapCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  onToggleMute: () => void;
  onPause: () => void;
  onSetViewMode: (mode: MatchViewMode) => void;
  onSetCameraPreset: (preset: CameraPreset) => void;
  onSetWeather: (weather: WeatherPreset) => void;
  onSetQuality: (quality: QualityPreset) => void;
  onSetAssistMode: (mode: ControlAssistMode) => void;
  onUpdateTactics: (patch: Partial<TacticalSetup>) => void;
  onTriggerShout: (shout: TouchlineShoutId) => void;
  onMakeSubstitution: (outPlayerId: string, benchSubId: string) => void;
  onStartReplay: (useLastGoal?: boolean) => void;
  onStopReplay: () => void;
  onSetReplaySpeed: (speed: number) => void;
  onToggleDebug: (patch: Partial<DebugOverlayOptions>) => void;
  onStepFrame: () => void;
  onSwitchPlayer: () => void;
  onVirtualMove: (x: number, z: number) => void;
  onVirtualSprint: (active: boolean) => void;
  onVirtualStartShoot: () => void;
  onVirtualReleaseShoot: () => void;
  onVirtualAction: (action: VirtualMatchAction) => void;
  onMinimapNavigate: (normX: number, normZ: number) => void;
  onNudgeCameraNav: (orbitDeltaDeg: number, zoomDelta: number) => void;
  onResetCameraNav: () => void;
  onClearWaypoint: () => void;
}

const VIEW_MODES: Array<{ id: MatchViewMode; labelAr: string }> = [
  { id: '3d_play', labelAr: '3D لعب مباشر' },
  { id: '3d_coach', labelAr: 'وضع المدرب 3D' },
  { id: '2d_tactical', labelAr: 'تكتيكي 2D' },
];

const CAMERA_PRESETS: Array<{ id: CameraPreset; labelAr: string }> = [
  { id: 'broadcast', labelAr: 'بث تلفزيوني' },
  { id: 'dynamic', labelAr: 'ديناميكية' },
  { id: 'tele', labelAr: 'تيلي قريبة' },
  { id: 'wide', labelAr: 'واسعة' },
  { id: 'tactical', labelAr: 'تكتيكية' },
  { id: 'top_down', labelAr: 'علوية' },
  { id: 'behind_player', labelAr: 'خلف اللاعب' },
  { id: 'coach', labelAr: 'دكة المدرب' },
  { id: 'goalkeeper', labelAr: 'الحارس' },
  { id: 'cinematic', labelAr: 'سينمائية' },
];

const WEATHER_PRESETS: Array<{ id: WeatherPreset; labelAr: string }> = [
  { id: 'daylight', labelAr: 'نهار صافٍ' },
  { id: 'sunset', labelAr: 'غروب' },
  { id: 'night', labelAr: 'ليلي كشافات' },
  { id: 'rain', labelAr: 'مطر غزير' },
  { id: 'snow', labelAr: 'ثلج' },
  { id: 'fog', labelAr: 'ضباب' },
];

const QUALITY_PRESETS: Array<{ id: QualityPreset; labelAr: string }> = [
  { id: 'ultra_low', labelAr: 'منخفض جداً' },
  { id: 'low', labelAr: 'منخفض' },
  { id: 'medium', labelAr: 'متوسط' },
  { id: 'high', labelAr: 'عالٍ' },
  { id: 'ultra', labelAr: 'فائق' },
];

const ASSIST_MODES: Array<{ id: ControlAssistMode; labelAr: string }> = [
  { id: 'assisted', labelAr: 'مساعد' },
  { id: 'semi', labelAr: 'نصف مساعد' },
  { id: 'manual', labelAr: 'يدوي كامل' },
];

const FORMATIONS: FormationId[] = ['4-2-3-1', '4-3-3', '4-4-2', '3-5-2'];

const MENTALITIES: Array<{ id: Mentality; labelAr: string }> = [
  { id: 'defensive', labelAr: 'دفاعي' },
  { id: 'balanced', labelAr: 'متوازن' },
  { id: 'attacking', labelAr: 'هجومي' },
];

const PRESSING_STYLES: Array<{ id: PressingStyle; labelAr: string }> = [
  { id: 'low', labelAr: 'منخفض' },
  { id: 'medium', labelAr: 'متوسط' },
  { id: 'high', labelAr: 'ضغط عالٍ' },
];

const DEF_LINES: Array<{ id: DefensiveLine; labelAr: string }> = [
  { id: 'deep', labelAr: 'عميق' },
  { id: 'standard', labelAr: 'متوسط' },
  { id: 'high', labelAr: 'متقدم (مصيدة)' },
];

const SHOUTS: Array<{ id: TouchlineShoutId; labelAr: string }> = [
  { id: 'encourage', labelAr: 'تشجيع الفريق' },
  { id: 'press_high', labelAr: 'اضغطوا للأمام!' },
  { id: 'drop_deep', labelAr: 'انضباط دفاعي' },
  { id: 'attack_all_out', labelAr: 'هجوم شامل!' },
  { id: 'calm_down', labelAr: 'هدوء واستحواذ' },
];

const ROLE_LABELS_AR: Record<string, string> = {
  GK: 'حارس',
  DEF: 'دفاع',
  MID: 'وسط',
  FWD: 'هجوم',
};

export const MatchHud: React.FC<MatchHudProps> = ({
  homeClub,
  awayClub,
  hud,
  muted,
  paused,
  debugOpts,
  onPitchUserPlayers,
  userBench,
  staminaBarRef,
  staminaGhostRef,
  chargeBarRef,
  minimapCanvasRef,
  onToggleMute,
  onPause,
  onSetViewMode,
  onSetCameraPreset,
  onSetWeather,
  onSetQuality,
  onSetAssistMode,
  onUpdateTactics,
  onTriggerShout,
  onMakeSubstitution,
  onStartReplay,
  onStopReplay,
  onSetReplaySpeed,
  onToggleDebug,
  onStepFrame,
  onSwitchPlayer,
  onVirtualMove,
  onVirtualSprint,
  onVirtualStartShoot,
  onVirtualReleaseShoot,
  onVirtualAction,
  onMinimapNavigate,
  onNudgeCameraNav,
  onResetCameraNav,
  onClearWaypoint,
}) => {
  const [dockOpen, setDockOpen] = useState(false);
  const [padVisible, setPadVisible] = useState(true);
  const [mobileRadarOpen,setMobileRadarOpen]=useState(false);
  const [dockTab, setDockTab] = useState<DockTabId>('view');
  const [selectedOutId, setSelectedOutId] = useState<string>('');
  const [selectedInId, setSelectedInId] = useState<string>('');

  // Toggle control dock via [H] and on-screen touch/controller pad via [G]
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.code === 'KeyH') {
        setDockOpen((prev) => !prev);
      } else if (e.code === 'KeyG') {
        setPadVisible((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const blurClick = (fn: () => void) => (e: React.MouseEvent<HTMLButtonElement>) => {
    e.currentTarget.blur();
    fn();
  };

  const availableBench = userBench.filter((b) => !b.used);
  const outfieldOnPitch = onPitchUserPlayers.filter((p) => p.role !== 'GK');
  const effectiveOutId =
    selectedOutId && outfieldOnPitch.some((p) => p.id === selectedOutId)
      ? selectedOutId
      : outfieldOnPitch[outfieldOnPitch.length - 1]?.id ?? '';
  const effectiveInId =
    selectedInId && availableBench.some((b) => b.id === selectedInId)
      ? selectedInId
      : availableBench[0]?.id ?? '';

  const awayPossPct = Math.max(0, 100 - hud.possessionHomePct);
  const stoppageText =
    hud.stoppageMinutes > 0 && ((hud.half === 1 && hud.clockMinute >= 45) || hud.clockMinute >= 90)
      ? `+${hud.stoppageMinutes}`
      : '';

  return (
    <div
      dir="ltr"
      className="pp-match-hud fixed inset-0 z-20 pointer-events-none select-none flex flex-col justify-between p-2.5 sm:p-4"
    >
      {/* TOP ROW: Broadcast Scoreboard + Utility Controls */}
      <div className="pp-hud-top flex flex-wrap items-start justify-between gap-2 sm:gap-3">
        <div className="flex flex-col gap-1.5">
          {/* Broadcast Scoreboard */}
          <div
            className="pp-hud-score flex items-center bg-[#09120D]/94 border border-white/15 rounded-md overflow-hidden shadow-[0_6px_22px_rgba(0,0,0,0.55)]"
            aria-label={`النتيجة ${homeClub.name} ${hud.homeGoals} - ${hud.awayGoals} ${awayClub.name}، الدقيقة ${hud.clockMinute}`}
          >
            <div className="flex items-center gap-2 pl-2.5 pr-3 py-1.5">
              <ClubCrest club={homeClub} size={24} />
              <span className="font-mono-tabular font-bold text-sm tracking-wider text-white">
                {homeClub.shortName}
              </span>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 bg-[#14231C] border-x border-white/10 font-mono-tabular font-extrabold text-xl text-white hud-text-stroke">
              <span data-testid="score-home">{Math.round(hud.homeGoals)}</span>{(hud.homeActivePlayers??11)<11&&<span className="text-xs text-red-400" aria-label="عدد لاعبي المضيف">{hud.homeActivePlayers}</span>}
              <span className="text-emerald-400/75 text-sm">-</span>
              <span data-testid="score-away">{Math.round(hud.awayGoals)}</span>{(hud.awayActivePlayers??11)<11&&<span className="text-xs text-red-400" aria-label="عدد لاعبي الضيف">{hud.awayActivePlayers}</span>}
            </div>

            <div className="flex items-center gap-2 pl-3 pr-2.5 py-1.5">
              <span className="font-mono-tabular font-bold text-sm tracking-wider text-white">
                {awayClub.shortName}
              </span>
              <ClubCrest club={awayClub} size={24} />
            </div>

            <div className="px-2.5 py-1.5 bg-emerald-500 text-[#05120B] font-mono-tabular font-extrabold text-sm min-w-[64px] text-center flex items-center justify-center gap-1">
              <span className="text-[10px] opacity-80">H{hud.half}</span>
              <span data-testid="match-clock">
                {Math.round(hud.clockMinute)}&apos;{stoppageText}
              </span>
            </div>
          </div>

          {/* Micro Live Match Telemetry Strip (Possession + Shots + xG) */}
          <div className="pp-hud-telemetry flex items-center gap-3 px-2.5 py-1 rounded bg-[#09120D]/90 border border-white/10 text-[11px] font-mono-tabular text-emerald-100/85 w-fit">
            <span>
              POSS <strong className="text-emerald-400">{hud.possessionHomePct}%</strong>-{awayPossPct}%
            </span>
            <span className="text-white/25">|</span>
            <span>
              SHOTS <strong className="text-white">{hud.shotsHome}</strong>-{hud.shotsAway}
            </span>
            <span className="text-white/25">|</span>
            <span>
              xG <strong className="text-amber-300">{hud.xgHome.toFixed(2)}</strong>-{hud.xgAway.toFixed(2)}
            </span>
          </div>

          {/* Debug Performance Strip when Debug Mode is enabled */}
          {debugOpts.enabled && (
            <div
              data-testid="debug-perf-strip"
              className="flex items-center gap-2.5 px-2.5 py-1 rounded bg-[#0A141D]/94 border border-sky-400/40 text-[11px] font-mono-tabular text-sky-200 w-fit pointer-events-auto"
            >
              <span>{hud.fps} FPS</span>
              <span className="text-white/25">·</span>
              <span>{hud.frameTimeMs.toFixed(1)} ms</span>
              <span className="text-white/25">·</span>
              <span>DC {hud.drawCalls}</span>
              <span className="text-white/25">·</span>
              <span>{hud.cameraPreset}</span>
              {paused && (
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={blurClick(onStepFrame)}
                  className="ml-1 px-2 py-0.5 rounded bg-sky-500 text-[#041019] font-bold text-[10px] cursor-pointer"
                >
                  +1 Frame
                </button>
              )}
            </div>
          )}
        </div>

        {/* Top-Right Utility Action Buttons */}
        <div className="pp-hud-actions flex items-center gap-1 sm:gap-1.5 pointer-events-auto">
          {hud.hasReplayAvailable && !hud.isReplayActive && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="btn-instant-replay"
              onClick={blurClick(() => onStartReplay(false))}
              title="إعادة فورية بطيئة"
              className="h-8 sm:h-9 px-2 sm:px-3 flex items-center gap-1.5 rounded-md bg-[#09120D]/92 border border-amber-400/40 text-amber-300 hover:bg-[#16251D] text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
            >
              <span>REPLAY</span>
            </button>
          )}

          {hud.viewMode === '3d_play' && !hud.isReplayActive && (
            <button
              type="button"
              tabIndex={-1}
              data-testid="btn-toggle-pad"
              onClick={blurClick(() => setPadVisible((prev) => !prev))}
              title="إظهار أو إخفاء أزرار التحكم [G]"
              className={`h-8 sm:h-9 px-2 sm:px-2.5 flex items-center gap-1.5 rounded-md border text-xs font-bold transition-colors cursor-pointer ${
                padVisible
                  ? 'bg-[#10291D]/95 border-emerald-400/55 text-emerald-200 hover:bg-[#173828]'
                  : 'bg-[#09120D]/92 border-white/15 text-white/70 hover:bg-[#16251D]'
              }`}
            >
              <Gamepad2 className="w-4 h-4" />
              <span dir="rtl" className="hidden sm:inline">
                {padVisible ? 'أزرار اللعب' : 'إظهار الأزرار'}
              </span>
            </button>
          )}

          <button
            type="button"
            tabIndex={-1}
            data-testid="btn-toggle-dock"
            onClick={blurClick(() => setDockOpen((prev) => !prev))}
            title="لوحة التحكم والتكتيك [H]"
            className={`h-8 sm:h-9 px-2.5 sm:px-3 flex items-center gap-1.5 rounded-md border text-[11px] sm:text-xs font-bold transition-colors cursor-pointer ${
              dockOpen
                ? 'bg-emerald-500 border-emerald-400 text-[#05120B]'
                : 'bg-[#09120D]/92 border-emerald-400/40 text-emerald-200 hover:bg-[#16251D]'
            }`}
          >
            <span dir="rtl" className="sm:hidden">
              {dockOpen ? 'إغلاق' : 'التكتيك'}
            </span>
            <span dir="rtl" className="hidden sm:inline">
              {dockOpen ? 'إغلاق التحكم' : 'التحكم والتكتيك [H]'}
            </span>
          </button>

          <button
            type="button"
            tabIndex={-1}
            data-testid="btn-toggle-debug"
            onClick={blurClick(() => onToggleDebug({ enabled: !debugOpts.enabled }))}
            title="تراكب التحليل والأداء"
            className={`h-8 sm:h-9 px-2 sm:px-2.5 flex items-center justify-center rounded-md border text-[10px] sm:text-[11px] font-mono-tabular font-bold transition-colors cursor-pointer ${
              debugOpts.enabled
                ? 'bg-sky-500 border-sky-400 text-[#041019]'
                : 'bg-[#09120D]/92 border-white/15 text-emerald-100/80 hover:bg-[#16251D]'
            }`}
          >
            DBG
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={blurClick(onToggleMute)}
            aria-label={muted ? 'تشغيل الصوت (M)' : 'كتم الصوت (M)'}
            title="الصوت [M]"
            className="h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center rounded-md bg-[#09120D]/92 border border-white/15 text-emerald-100 hover:bg-[#16261E] hover:border-emerald-400/50 transition-colors cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              {muted ? (
                <>
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </>
              ) : (
                <>
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </>
              )}
            </svg>
          </button>

          <button
            type="button"
            tabIndex={-1}
            onClick={blurClick(onPause)}
            aria-label="إيقاف مؤقت (P)"
            title="إيقاف مؤقت [P]"
            className="h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center rounded-md bg-[#09120D]/92 border border-white/15 text-emerald-100 hover:bg-[#16261E] hover:border-emerald-400/50 transition-colors cursor-pointer"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="4" width="4" height="16" rx="1" />
              <rect x="14" y="4" width="4" height="16" rx="1" />
            </svg>
          </button>
        </div>
      </div>

      {/* CENTER: Goal / Event Banner, Shout Toast, or Instant Replay Bar */}
      <div className="flex flex-col items-center justify-center gap-2 pointer-events-none">
        {hud.bannerText && !hud.isReplayActive && (
          <div
            dir="rtl"
            className="px-7 py-2.5 rounded-md bg-[#08120C]/95 border-2 shadow-[0_12px_36px_rgba(0,0,0,0.65)] text-center"
            style={{ borderColor: hud.bannerTeamColor ?? '#10B981' }}
          >
            <div className="font-display font-extrabold text-3xl sm:text-4xl text-white hud-text-stroke leading-none">
              {hud.bannerText}
            </div>
            {hud.bannerSubtext && (
              <div className="mt-1 text-xs sm:text-sm font-semibold text-emerald-200 tabular-nums">
                {hud.bannerSubtext}
              </div>
            )}
          </div>
        )}

        {hud.activeShoutAr && !hud.isReplayActive && (
          <div
            dir="rtl"
            className="px-4 py-1.5 rounded-md bg-[#12261C]/95 border border-emerald-400/55 text-xs font-bold text-emerald-200 shadow-lg"
          >
            توجيه المدرب: {hud.activeShoutAr}
          </div>
        )}

        {hud.isReplayActive && (
          <div
            dir="rtl"
            data-testid="replay-controls-bar"
            className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#09120D]/95 border border-amber-400/60 shadow-2xl"
          >
            <span className="font-mono-tabular text-xs font-extrabold text-amber-400">
              إعادة بطيئة {Math.round(hud.replayProgress * 100)}%
            </span>
            <div className="w-24 h-1.5 rounded bg-white/15 overflow-hidden" dir="ltr">
              <div
                className="h-full bg-amber-400"
                style={{ width: `${Math.round(hud.replayProgress * 100)}%` }}
              />
            </div>
            {[0.35, 0.6, 1.0].map((spd) => (
              <button
                key={spd}
                type="button"
                tabIndex={-1}
                onClick={blurClick(() => onSetReplaySpeed(spd))}
                className={`px-2 py-1 rounded text-[11px] font-mono-tabular font-bold cursor-pointer ${
                  Math.abs(hud.replaySpeed - spd) < 0.05
                    ? 'bg-amber-400 text-[#05120B]'
                    : 'bg-[#15241D] text-white/85 hover:bg-[#1E3329]'
                }`}
              >
                {spd}x
              </button>
            ))}
            <button
              type="button"
              tabIndex={-1}
              onClick={blurClick(() => onSetCameraPreset('cinematic'))}
              className="px-2.5 py-1 rounded bg-[#15241D] hover:bg-[#1E3329] text-[11px] font-bold text-sky-300 cursor-pointer"
            >
              زاوية سينمائية
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={blurClick(onStopReplay)}
              className="px-3 py-1 rounded bg-rose-500 hover:bg-rose-400 text-[#090D0B] text-xs font-extrabold cursor-pointer"
            >
              إنهاء الإعادة
            </button>
          </div>
        )}
      </div>

      {/* BOTTOM ROW: Active Player Card + Minimap + Collapsible Control Dock */}
      <div className="flex flex-col gap-2">
        {/* Collapsible Control Dock (opens cleanly above bottom bar without covering center pitch) */}
        {dockOpen && (
          <div
            dir="rtl"
            data-testid="match-control-dock"
            className="pp-match-dock pointer-events-auto self-center w-full max-w-3xl rounded-lg bg-[#09120D]/96 border border-emerald-400/35 shadow-[0_12px_32px_rgba(0,0,0,0.7)] p-3"
          >
            {/* Dock Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2 mb-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    { id: 'view', label: 'العرض والكاميرا' },
                    { id: 'tactics', label: 'التكتيك والمدرب' },
                    { id: 'subs', label: `التبديلات (${hud.subsUsed}/${hud.maxSubs})` },
                    { id: 'weather', label: 'الطقس والجودة' },
                  ] as Array<{ id: DockTabId; label: string }>
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    tabIndex={-1}
                    data-testid={`dock-tab-${t.id}`}
                    onClick={blurClick(() => setDockTab(t.id))}
                    className={`px-3 py-1.5 rounded text-xs font-bold transition-colors cursor-pointer ${
                      dockTab === t.id
                        ? 'bg-emerald-500 text-[#05120B]'
                        : 'bg-[#122019] text-emerald-100/80 hover:bg-[#1B2F25]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                tabIndex={-1}
                onClick={blurClick(() => setDockOpen(false))}
                className="px-2 py-1 rounded text-xs font-bold text-emerald-100/65 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* TAB 1: View Mode & Cameras */}
            {dockTab === 'view' && (
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold text-emerald-300 w-24 shrink-0">وضع العرض:</span>
                  {VIEW_MODES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      tabIndex={-1}
                      data-testid={`view-mode-${m.id}`}
                      onClick={blurClick(() => onSetViewMode(m.id))}
                      className={`px-3 py-1.5 rounded text-xs font-bold cursor-pointer transition-colors ${
                        hud.viewMode === m.id
                          ? 'bg-emerald-500 text-[#05120B]'
                          : 'bg-[#122019] border border-white/10 text-white/85 hover:bg-[#1A2D23]'
                      }`}
                    >
                      {m.labelAr}
                    </button>
                  ))}
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={blurClick(onSwitchPlayer)}
                    className="mr-auto px-3 py-1.5 rounded bg-sky-500/20 border border-sky-400/45 text-sky-200 text-xs font-bold hover:bg-sky-500/30 cursor-pointer"
                  >
                    تبديل اللاعب النشط [Q]
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-emerald-300 w-24 shrink-0">الكاميرا 3D:</span>
                  {CAMERA_PRESETS.map((cam) => (
                    <button
                      key={cam.id}
                      type="button"
                      tabIndex={-1}
                      data-testid={`cam-${cam.id}`}
                      onClick={blurClick(() => onSetCameraPreset(cam.id))}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold cursor-pointer transition-colors ${
                        hud.cameraPreset === cam.id && hud.viewMode !== '2d_tactical'
                          ? 'bg-amber-400 text-[#05120B] font-bold'
                          : 'bg-[#122019] border border-white/10 text-emerald-100/80 hover:bg-[#1A2D23]'
                      }`}
                    >
                      {cam.labelAr}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 2: Live Tactics & Touchline Shouts */}
            {dockTab === 'tactics' && (
              <div className="space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-emerald-300 w-20 shrink-0">التشكيلة:</span>
                  {FORMATIONS.map((f) => (
                    <button
                      key={f}
                      type="button"
                      tabIndex={-1}
                      onClick={blurClick(() => onUpdateTactics({ formation: f }))}
                      className={`px-2.5 py-1 rounded font-mono-tabular font-bold cursor-pointer ${
                        hud.userTactics.formation === f
                          ? 'bg-emerald-500 text-[#05120B]'
                          : 'bg-[#122019] border border-white/10 text-white/85 hover:bg-[#1A2D23]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}

                  <span className="text-[11px] font-bold text-emerald-300 mr-3">العقلية:</span>
                  {MENTALITIES.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      tabIndex={-1}
                      onClick={blurClick(() => onUpdateTactics({ mentality: m.id }))}
                      className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                        hud.userTactics.mentality === m.id
                          ? 'bg-amber-400 text-[#05120B]'
                          : 'bg-[#122019] border border-white/10 text-white/85 hover:bg-[#1A2D23]'
                      }`}
                    >
                      {m.labelAr}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-emerald-300 w-20 shrink-0">الضغط:</span>
                  {PRESSING_STYLES.map((pr) => (
                    <button
                      key={pr.id}
                      type="button"
                      tabIndex={-1}
                      onClick={blurClick(() => onUpdateTactics({ pressing: pr.id }))}
                      className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                        hud.userTactics.pressing === pr.id
                          ? 'bg-emerald-500 text-[#05120B]'
                          : 'bg-[#122019] border border-white/10 text-white/85 hover:bg-[#1A2D23]'
                      }`}
                    >
                      {pr.labelAr}
                    </button>
                  ))}

                  <span className="text-[11px] font-bold text-emerald-300 mr-3">خط الدفاع:</span>
                  {DEF_LINES.map((dl) => (
                    <button
                      key={dl.id}
                      type="button"
                      tabIndex={-1}
                      onClick={blurClick(() => onUpdateTactics({ defensiveLine: dl.id }))}
                      className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                        hud.userTactics.defensiveLine === dl.id
                          ? 'bg-sky-400 text-[#041019]'
                          : 'bg-[#122019] border border-white/10 text-white/85 hover:bg-[#1A2D23]'
                      }`}
                    >
                      {dl.labelAr}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-white/10">
                  <span className="text-[11px] font-bold text-amber-300 w-20 shrink-0">توجيهات الدكة:</span>
                  {SHOUTS.map((sh) => (
                    <button
                      key={sh.id}
                      type="button"
                      tabIndex={-1}
                      data-testid={`shout-${sh.id}`}
                      onClick={blurClick(() => onTriggerShout(sh.id))}
                      className="px-2.5 py-1 rounded bg-[#142920] hover:bg-emerald-500 hover:text-[#05120B] border border-emerald-400/35 text-emerald-100 font-bold transition-colors cursor-pointer"
                    >
                      {sh.labelAr}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: Live Substitutions */}
            {dockTab === 'subs' && (
              <div className="space-y-2 text-xs">
                {hud.subsUsed >= hud.maxSubs || availableBench.length === 0 ? (
                  <div className="text-emerald-100/70 py-2">
                    تم استنفاد جميع التبديلات المتاحة في هذه المباراة ({hud.subsUsed}/{hud.maxSubs}).
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
                    <div className="sm:col-span-5">
                      <label className="block text-[11px] font-bold text-rose-300 mb-1">
                        اللاعب الخارج (الأقل لياقة):
                      </label>
                      <select
                        value={effectiveOutId}
                        onChange={(e) => setSelectedOutId(e.target.value)}
                        className="w-full h-9 rounded bg-[#122019] border border-white/15 px-2.5 text-white text-xs"
                      >
                        {[...outfieldOnPitch]
                          .sort((a, b) => a.stamina - b.stamina)
                          .map((p) => (
                            <option key={p.id} value={p.id}>
                              #{p.shirtNumber} {p.name} ({ROLE_LABELS_AR[p.role] ?? p.role}) · لياقة{' '}
                              {Math.round(p.stamina * 100)}%
                            </option>
                          ))}
                      </select>
                    </div>

                    <div className="sm:col-span-5">
                      <label className="block text-[11px] font-bold text-emerald-300 mb-1">
                        البديل الداخل (جاهز 100%):
                      </label>
                      <select
                        value={effectiveInId}
                        onChange={(e) => setSelectedInId(e.target.value)}
                        className="w-full h-9 rounded bg-[#122019] border border-white/15 px-2.5 text-white text-xs"
                      >
                        {availableBench.map((b) => (
                          <option key={b.id} value={b.id}>
                            #{b.shirtNumber} {b.name} ({ROLE_LABELS_AR[b.role] ?? b.role}) · قوة {b.ca}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={blurClick(() => {
                          if (effectiveOutId && effectiveInId) {
                            onMakeSubstitution(effectiveOutId, effectiveInId);
                          }
                        })}
                        className="w-full h-9 rounded bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-extrabold text-xs cursor-pointer"
                      >
                        تنفيذ التبديل
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: Weather, Assist, Quality & Debug */}
            {dockTab === 'weather' && (
              <div className="space-y-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-emerald-300 w-20 shrink-0">الطقس:</span>
                  {WEATHER_PRESETS.map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      tabIndex={-1}
                      data-testid={`weather-${w.id}`}
                      onClick={blurClick(() => onSetWeather(w.id))}
                      className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                        hud.weather === w.id
                          ? 'bg-sky-400 text-[#041019]'
                          : 'bg-[#122019] border border-white/10 text-white/85 hover:bg-[#1A2D23]'
                      }`}
                    >
                      {w.labelAr}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold text-emerald-300 w-20 shrink-0">التحكم:</span>
                  {ASSIST_MODES.map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      tabIndex={-1}
                      onClick={blurClick(() => onSetAssistMode(a.id))}
                      className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                        hud.assistMode === a.id
                          ? 'bg-emerald-500 text-[#05120B]'
                          : 'bg-[#122019] border border-white/10 text-white/85 hover:bg-[#1A2D23]'
                      }`}
                    >
                      {a.labelAr}
                    </button>
                  ))}

                  <span className="text-[11px] font-bold text-emerald-300 mr-3">الجودة:</span>
                  {QUALITY_PRESETS.map((q) => (
                    <button
                      key={q.id}
                      type="button"
                      tabIndex={-1}
                      onClick={blurClick(() => onSetQuality(q.id))}
                      className={`px-2 py-1 rounded font-bold cursor-pointer ${
                        hud.quality === q.id
                          ? 'bg-amber-400 text-[#05120B]'
                          : 'bg-[#122019] border border-white/10 text-white/85 hover:bg-[#1A2D23]'
                      }`}
                    >
                      {q.labelAr}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/10">
                  <span className="text-[11px] font-bold text-sky-300 w-20 shrink-0">تحليل 3D:</span>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={blurClick(() =>
                      onToggleDebug({
                        enabled: true,
                        showOffsideLines: !debugOpts.showOffsideLines,
                      })
                    )}
                    className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                      debugOpts.enabled && debugOpts.showOffsideLines
                        ? 'bg-sky-400 text-[#041019]'
                        : 'bg-[#122019] border border-white/10 text-white/80'
                    }`}
                  >
                    خطوط التسلل
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={blurClick(() =>
                      onToggleDebug({
                        enabled: true,
                        showBallTrajectory: !debugOpts.showBallTrajectory,
                      })
                    )}
                    className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                      debugOpts.enabled && debugOpts.showBallTrajectory
                        ? 'bg-sky-400 text-[#041019]'
                        : 'bg-[#122019] border border-white/10 text-white/80'
                    }`}
                  >
                    مسار الكرة
                  </button>
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={blurClick(() =>
                      onToggleDebug({
                        enabled: true,
                        showAIDecisions: !debugOpts.showAIDecisions,
                      })
                    )}
                    className={`px-2.5 py-1 rounded font-bold cursor-pointer ${
                      debugOpts.enabled && debugOpts.showAIDecisions
                        ? 'bg-sky-400 text-[#041019]'
                        : 'bg-[#122019] border border-white/10 text-white/80'
                    }`}
                  >
                    حركة الذكاء الاصطناعي
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Bottom HUD Deck: Unified Grid (keeps minimap & stamina refs stably mounted across pad toggles) */}
        {(() => {
          const showTouchPad = hud.viewMode === '3d_play' && padVisible && !hud.isReplayActive;
          return (
            <div className="pp-hud-deck grid grid-cols-2 md:grid-cols-[1fr_auto_1fr] items-end gap-2 sm:gap-3">
              {/* Left Cluster: Active Controlled Player Card + Virtual Analog Movement Stick */}
              <div className="col-start-1 row-start-2 md:col-start-1 md:row-start-1 justify-self-start flex flex-col items-start gap-2">
                <div
                  dir="rtl"
                  className={`${
                    showTouchPad ? 'hidden md:block min-w-[218px] px-3 py-2' : 'block min-w-[215px] sm:min-w-[240px] px-3.5 py-2.5'
                  } pp-hud-player bg-[#09120D]/94 border border-white/14 rounded-md shadow-[0_6px_20px_rgba(0,0,0,0.55)]`}
                >
                  <div className="flex items-baseline justify-between gap-2 mb-1">
                    <div className="flex items-baseline gap-1.5 min-w-0">
                      <span className="font-mono-tabular text-xs font-extrabold text-emerald-400">
                        #{hud.controlledPlayerNumber}
                      </span>
                      <span className="font-display font-bold text-xs sm:text-sm text-white leading-none truncate max-w-[116px]">
                        {hud.controlledPlayerName}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-200/70">
                        {ROLE_LABELS_AR[hud.controlledPlayerRole] ?? hud.controlledPlayerRole}
                      </span>
                    </div>
                    <span
                      data-testid="live-match-rating"
                      className="font-mono-tabular font-bold text-sm text-amber-400 leading-none"
                    >
                      {hud.matchRating.toFixed(1)}
                    </span>
                  </div>

                  {/* Stamina Bar (direct DOM ref update, 0 React rerenders) */}
                  <div dir="ltr" className="relative h-1.5 sm:h-2 w-full rounded-sm bg-[#1A2921] overflow-hidden">
                    <div
                      ref={staminaGhostRef}
                      className="absolute inset-y-0 left-0 w-full bg-amber-400/65 origin-left"
                      style={{ transform: 'scaleX(1)' }}
                    />
                    <div
                      ref={staminaBarRef}
                      className="absolute inset-y-0 left-0 w-full bg-emerald-400 origin-left"
                      style={{ transform: 'scaleX(1)' }}
                    />
                  </div>

                  {/* Shot Power Charge Bar (direct DOM ref update) */}
                  <div dir="ltr" className="mt-1 relative h-1.5 w-full rounded-sm bg-[#1A2921] overflow-hidden">
                    <div
                      ref={chargeBarRef}
                      className="absolute inset-y-0 left-0 w-full bg-amber-400 origin-left"
                      style={{ transform: 'scaleX(0)' }}
                    />
                  </div>

                  {!showTouchPad && (
                    <div className="mt-1 flex items-center justify-between text-[10px] text-emerald-100/70">
                      <span>{hud.viewMode === '3d_coach' ? 'وضع المدرب (ذكاء اصطناعي)' : 'اللياقة وقوة التسديد'}</span>
                      <span className="font-mono-tabular text-emerald-300">{hud.userTactics.formation}</span>
                    </div>
                  )}
                </div>

                {showTouchPad && (
                  <VirtualJoystickCluster
                    disabled={paused}
                    onMove={onVirtualMove}
                    onSprintChange={onVirtualSprint}
                    onSkillBurst={() => onVirtualAction('skill')}
                  />
                )}
              </div>

              {/* Center Cluster: Interactive 3D Tactical Radar + 3D Camera/Pitch Navigator */}
              <div className="pp-hud-radar col-span-2 row-start-1 md:col-span-1 md:col-start-2 md:row-start-1 justify-self-center" data-expanded={mobileRadarOpen}>
                {hud.viewMode !== '2d_tactical' && (<>
                  <button type="button" className="pp-mobile-radar-toggle" aria-expanded={mobileRadarOpen} onClick={()=>setMobileRadarOpen(v=>!v)}>{mobileRadarOpen?"إغلاق الخريطة":"الخريطة"}</button>
                  <div className="pp-radar-content"><Navigator3DRadarPanel
                    hud={hud}
                    minimapCanvasRef={minimapCanvasRef}
                    onMinimapClick={onMinimapNavigate}
                    onNudgeCamera={onNudgeCameraNav}
                    onResetCamera={onResetCameraNav}
                    onClearWaypoint={onClearWaypoint}
                  /></div></>
                )}
              </div>

              {/* Right Cluster: Context-Aware Football Action Button Diamond OR Keyboard Legend */}
              <div className="col-start-2 row-start-2 md:col-start-3 md:row-start-1 justify-self-end">
                {showTouchPad ? (
                  <MatchActionButtonsPad
                    hud={hud}
                    onStartShoot={onVirtualStartShoot}
                    onReleaseShoot={onVirtualReleaseShoot}
                    onAction={onVirtualAction}
                  />
                ) : (
                  <div
                    dir="rtl"
                    className="hidden lg:block text-[11px] text-white/85 bg-[#09120D]/90 px-3 py-2 rounded-md border border-white/12 leading-relaxed"
                  >
                    <div>WASD/الأسهم تحرك · Space تسديد · E تمرير · R بينية · C عرضية · V مراوغة</div>
                    <div className="text-emerald-200/75">
                      X افتكاك · Q تبديل لاعب · Shift سرعة · انقر على الملعب للتوجيه 3D · G أزرار اللمس
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
};
