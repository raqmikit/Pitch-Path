import React, { useEffect, useRef, useState } from 'react';
import {
  AdvancedTacticsState,
  Club,
  FormationId,
  Match3DCameraId,
  Match3DDifficulty,
  Match3DMode,
  Match3DSettings,
  Match3DWeatherId,
  Mentality,
  PressingStyle,
  SquadPlayer,
  TacticalSetup,
} from '../types/career';
import {
  Match3DCompletionPayload,
  Match3DEngine,
  Match3DHudSnapshot,
} from '../game/match3DEngine';
import { ALL_FORMATIONS } from '../game/tacticsAndDevEngine';
import { ClubCrest } from './ClubCrest';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  CloudRain,
  FastForward,
  Gamepad2,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  Sun,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface Match3DViewProps {
  sessionId: string;
  homeClub: Club;
  awayClub: Club;
  userClubId: string;
  userSquad: SquadPlayer[];
  opponentSquad: SquadPlayer[];
  userTactics: TacticalSetup;
  userAdvancedTactics?: AdvancedTacticsState;
  settings: Match3DSettings;
  muted: boolean;
  onToggleMute: () => void;
  onUpdateMatchSettings: (patch: Partial<Match3DSettings>) => void;
  onMatchComplete: (payload: Match3DCompletionPayload) => void;
  onQuitToHub: () => void;
}

const MODE_LABELS: Array<{ id: Match3DMode; label: string }> = [
  { id: 'play', label: 'لعب مباشر' },
  { id: 'coach', label: 'وضع المدرب' },
  { id: 'highlights', label: 'أهم اللقطات' },
  { id: 'sim', label: 'محاكاة حية' },
  { id: 'commentary', label: 'تعليق نصي' },
];

const CAMERA_LABELS: Array<{ id: Match3DCameraId; label: string }> = [
  { id: 'broadcast', label: 'بث تلفزيوني' },
  { id: 'dynamic', label: 'ديناميكية' },
  { id: 'tele', label: 'تيلي' },
  { id: 'wide', label: 'واسعة' },
  { id: 'tactical', label: 'تكتيكية عالية' },
  { id: 'behind_player', label: 'خلف اللاعب' },
  { id: 'coach_sideline', label: 'زاوية المدرب' },
  { id: 'top_down', label: 'من الأعلى' },
];

const WEATHER_LABELS: Array<{ id: Match3DWeatherId; label: string }> = [
  { id: 'night_floodlights', label: 'ليلي (أضواء كاشفة)' },
  { id: 'sunny_day', label: 'نهاري مشمس' },
  { id: 'overcast', label: 'غائم' },
  { id: 'rain', label: 'ممطر' },
];

const DIFFICULTY_LABELS: Array<{ id: Match3DDifficulty; label: string }> = [
  { id: 'beginner', label: 'مبتدئ' },
  { id: 'amateur', label: 'هاوٍ' },
  { id: 'professional', label: 'محترف' },
  { id: 'world_class', label: 'عالمي' },
  { id: 'legendary', label: 'أسطوري' },
  { id: 'ultimate', label: 'ألتيميت' },
];

export const Match3DView: React.FC<Match3DViewProps> = ({
  sessionId,
  homeClub,
  awayClub,
  userClubId,
  userSquad,
  opponentSquad,
  userTactics,
  userAdvancedTactics,
  settings,
  muted,
  onToggleMute,
  onUpdateMatchSettings,
  onMatchComplete,
  onQuitToHub,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<Match3DEngine | null>(null);
  const onCompleteRef = useRef(onMatchComplete);
  onCompleteRef.current = onMatchComplete;

  const [hud, setHud] = useState<Match3DHudSnapshot | null>(null);
  const [paused, setPaused] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [pauseTab, setPauseTab] = useState<'main' | 'subs' | 'tactics' | 'stats' | 'settings'>('main');
  const [liveFormation, setLiveFormation] = useState<FormationId>(userTactics.formation);
  const [liveMentality, setLiveMentality] = useState<Mentality>(userTactics.mentality);
  const [livePressing, setLivePressing] = useState<PressingStyle>(userTactics.pressing);
  const [selectedSubOut, setSelectedSubOut] = useState<string>('');
  const [subFeedback, setSubFeedback] = useState<string | null>(null);

  // Mount Three.js engine once per sessionId
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new Match3DEngine(container, {
      homeClub,
      awayClub,
      userClubId,
      userSquad,
      opponentSquad,
      userTactics,
      userAdvancedTactics,
      settings,
      onHudUpdate: (snap) => setHud(snap),
      onMatchEnd: (payload) => onCompleteRef.current(payload),
    });

    engineRef.current = engine;
    engine.start();

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
    // Intentionally keyed strictly by sessionId so HUD updates never tear down WebGL
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionId]);

  // Escape / P toggles pause menu
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape' || e.code === 'KeyP') {
        e.preventDefault();
        setPaused((prev) => {
          const next = !prev;
          engineRef.current?.setPaused(next);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleTogglePause = (nextPaused: boolean) => {
    setPaused(nextPaused);
    engineRef.current?.setPaused(nextPaused);
  };

  const handleModeChange = (mode: Match3DMode) => {
    engineRef.current?.setMode(mode);
    onUpdateMatchSettings({ mode });
  };

  const handleCameraChange = (camera: Match3DCameraId) => {
    engineRef.current?.setCamera(camera);
    onUpdateMatchSettings({ camera });
  };

  const handleWeatherChange = (weather: Match3DWeatherId) => {
    engineRef.current?.applyWeatherPreset(weather);
    onUpdateMatchSettings({ weather });
  };

  const handleDifficultyChange = (difficulty: Match3DDifficulty) => {
    engineRef.current?.setDifficulty(difficulty);
    onUpdateMatchSettings({ difficulty });
  };

  const handleApplyLiveTactics = (
    formation: FormationId,
    mentality: Mentality,
    pressing: PressingStyle
  ) => {
    setLiveFormation(formation);
    setLiveMentality(mentality);
    setLivePressing(pressing);
    engineRef.current?.updateLiveTactics({ formation, mentality, pressing });
  };

  const activeIds = new Set(hud?.activePlayerIds ?? []);
  const onPitchPlayers = userSquad.filter((p) => activeIds.has(p.id));
  const benchPlayers = userSquad.filter((p) => !activeIds.has(p.id) && p.injuredRounds === 0);

  const handlePerformSub = (inPlayer: SquadPlayer) => {
    const outId = selectedSubOut || onPitchPlayers.find((p) => p.role === inPlayer.role)?.id || onPitchPlayers[1]?.id;
    if (!outId) return;
    const ok = engineRef.current?.makeSubstitution(outId, inPlayer);
    if (ok) {
      setSubFeedback(`تم التبديل بنجاح: دخول ${inPlayer.name}`);
      setSelectedSubOut('');
    } else {
      setSubFeedback('استنفدت التبديلات المتاحة أو اللاعب غير موجود.');
    }
  };

  const latestComment = hud?.commentaryFeed?.[0];

  return (
    <div className="fixed inset-0 z-20 select-none overflow-hidden bg-[#06120B]">
      {/* Isolated Full-Viewport WebGL Mount Container */}
      <div ref={mountRef} className="fixed inset-0 z-10" />

      {/* Top Broadcast Scoreboard (Zero backdrop-filter over WebGL!) */}
      {hud && (
        <header className="fixed top-3 inset-x-3 sm:inset-x-5 z-20 flex items-start justify-between gap-3 pointer-events-none">
          {/* Scoreboard Bar */}
          <div className="pointer-events-auto flex items-center gap-2.5 sm:gap-3.5 rounded-xl bg-[#08120D]/92 border border-white/15 px-3 py-2 shadow-xl">
            <div className="flex items-center gap-2">
              <ClubCrest club={homeClub} size={28} />
              <span className="font-display font-bold text-xs sm:text-sm text-white">
                {homeClub.shortName}
              </span>
            </div>

            <div className="px-2.5 py-0.5 rounded-lg bg-[#10B981]/20 border border-[#10B981]/40 font-mono-tabular font-extrabold text-base sm:text-lg text-white">
              {hud.homeGoals} - {hud.awayGoals}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-xs sm:text-sm text-white">
                {awayClub.shortName}
              </span>
              <ClubCrest club={awayClub} size={28} />
            </div>

            <div className="h-6 w-px bg-white/15" aria-hidden="true" />

            <div className="flex items-center gap-1.5 font-mono-tabular text-xs font-bold">
              <span className="text-[#10B981]">
                {String(hud.clockMinute).padStart(2, '0')}&apos;
              </span>
              <span className="text-white/60">ش{hud.half}</span>
              {hud.replayActive && (
                <span className="px-1.5 py-0.5 rounded bg-[#F59E0B] text-[#05120B] text-[10px] font-extrabold">
                  REPLAY
                </span>
              )}
            </div>
          </div>

          {/* Live Commentary Pill (Desktop) */}
          {latestComment && (
            <div className="hidden lg:flex pointer-events-none items-center gap-2 rounded-lg bg-[#08120D]/88 border border-white/12 px-3.5 py-2 text-xs text-emerald-100 max-w-md truncate">
              <span className="font-mono-tabular font-bold text-[#10B981] shrink-0">
                {latestComment.minute}&apos;
              </span>
              <span className="truncate">{latestComment.detailAr}</span>
            </div>
          )}

          {/* Top Right Actions: Replay / Mute / Pause */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                hud.replayActive
                  ? engineRef.current?.stopReplay()
                  : engineRef.current?.triggerInstantReplay()
              }
              aria-label="إعادة فورية"
              className="h-10 px-3 rounded-lg bg-[#08120D]/92 hover:bg-[#14261C] border border-white/15 text-xs font-bold text-amber-300 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{hud.replayActive ? 'إيقاف الإعادة' : 'إعادة فورية'}</span>
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
              className="h-10 w-10 rounded-lg bg-[#08120D]/92 hover:bg-[#14261C] border border-white/15 flex items-center justify-center text-white cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => handleTogglePause(!paused)}
              aria-label="إيقاف مؤقت وقائمة المباراة"
              className="h-10 px-3.5 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#05120B] font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Pause className="w-4 h-4" />
              <span>إيقاف مؤقت</span>
            </button>
          </div>
        </header>
      )}

      {/* Center Event Banner (Goal / Offside / Card / Shout) */}
      {hud?.bannerText && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-20 pointer-events-none">
          <div
            className="rounded-xl bg-[#08120D]/94 border-2 px-6 py-2.5 text-center shadow-2xl"
            style={{ borderColor: hud.bannerColor ?? '#10B981' }}
          >
            <div className="font-display font-extrabold text-lg sm:text-2xl text-white">
              {hud.bannerText}
            </div>
            {hud.bannerSubtext && (
              <div className="text-xs text-emerald-100/85 mt-0.5">{hud.bannerSubtext}</div>
            )}
          </div>
        </div>
      )}

      {/* Commentary Mode Live Ticker Panel */}
      {hud && hud.mode === 'commentary' && (
        <aside className="fixed top-20 right-4 z-20 w-72 rounded-xl bg-[#08120D]/92 border border-white/15 p-3.5 pointer-events-auto">
          <div className="text-xs font-bold text-[#10B981] mb-2">التعليق المباشر لحظة بلحظة</div>
          <ul className="space-y-1.5 text-xs text-emerald-50/90 max-h-48 overflow-y-auto">
            {hud.commentaryFeed.map((ev, i) => (
              <li key={i} className="pb-1.5 border-b border-white/8 last:border-0">
                <span className="font-mono-tabular font-bold text-[#F59E0B] ml-1.5">{ev.minute}&apos;</span>
                {ev.detailAr}
              </li>
            ))}
          </ul>
        </aside>
      )}

      {/* Bottom HUD Row: Active Player + Minimap Radar + Single Collapsible Dock */}
      {hud && (
        <div className="fixed bottom-3 inset-x-3 sm:inset-x-5 z-20 flex items-end justify-between gap-3 pointer-events-none">
          {/* Bottom Right (RTL start): Active Player Status + Single Collapsible Controls Dock */}
          <div className="pointer-events-auto flex flex-col items-start gap-2 max-w-md">
            {/* Collapsible Controls & Tactics Panel */}
            {dockOpen && (
              <div className="w-[320px] sm:w-[390px] rounded-xl bg-[#08120D]/94 border border-white/15 p-3.5 space-y-3 shadow-2xl text-right">
                {/* Play Modes */}
                <div>
                  <div className="text-[11px] font-bold text-emerald-300 mb-1.5 flex items-center gap-1.5">
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>وضع المباراة (تبديل فوري)</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {MODE_LABELS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => handleModeChange(m.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-bold border cursor-pointer ${
                          hud.mode === m.id
                            ? 'bg-[#10B981] text-[#05120B] border-[#10B981]'
                            : 'bg-[#101F17] text-emerald-100 border-white/10 hover:border-white/25'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 8 Camera Angles */}
                <div>
                  <div className="text-[11px] font-bold text-sky-300 mb-1.5 flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5" />
                    <span>زاوية الكاميرا (8 زوايا)</span>
                  </div>
                  <div className="grid grid-cols-4 gap-1">
                    {CAMERA_LABELS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => handleCameraChange(c.id)}
                        className={`px-1.5 py-1 rounded text-[10px] font-bold border cursor-pointer truncate ${
                          hud.camera === c.id
                            ? 'bg-[#38BDF8] text-[#04121C] border-[#38BDF8]'
                            : 'bg-[#101F17] text-slate-200 border-white/10 hover:border-white/25'
                        }`}
                      >
                        {c.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Touchline Shouts + Weather */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="text-[11px] font-bold text-amber-300 mb-1">صيحات المدرب</div>
                    <div className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => engineRef.current?.issueTouchlineShout('press')}
                        className="px-2 py-1 rounded bg-[#15281E] hover:bg-[#1E392B] border border-emerald-400/25 text-[11px] font-bold text-emerald-100 cursor-pointer"
                      >
                        ضغط عالٍ فوري
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.issueTouchlineShout('attack')}
                        className="px-2 py-1 rounded bg-[#15281E] hover:bg-[#1E392B] border border-amber-400/25 text-[11px] font-bold text-amber-200 cursor-pointer"
                      >
                        اندفاع هجومي
                      </button>
                      <button
                        type="button"
                        onClick={() => engineRef.current?.issueTouchlineShout('calm')}
                        className="px-2 py-1 rounded bg-[#15281E] hover:bg-[#1E392B] border border-sky-400/25 text-[11px] font-bold text-sky-200 cursor-pointer"
                      >
                        تهدئة واستحواذ
                      </button>
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] font-bold text-slate-300 mb-1 flex items-center gap-1">
                      <Sun className="w-3 h-3" />
                      <span>الطقس والإضاءة</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      {WEATHER_LABELS.map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => handleWeatherChange(w.id)}
                          className={`px-2 py-1 rounded text-[10px] font-bold border cursor-pointer text-right ${
                            hud.weather === w.id
                              ? 'bg-amber-400 text-[#05120B] border-amber-300'
                              : 'bg-[#101F17] text-slate-200 border-white/10'
                          }`}
                        >
                          {w.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Compact Controls Help */}
                <div className="pt-2 border-t border-white/10 text-[10px] text-emerald-100/70 leading-relaxed">
                  التحكم: WASD/الأسهم حركة · Shift جري · X تمرير · I بينية · C عرضية · Space تسديد (Shift مقوسة / Alt ساقطة) · Q تبديل لاعب · E افتكاك · يد تحكم مدعومة
                </div>
              </div>
            )}

            {/* Compact Active Player Bar + Dock Toggle */}
            <div className="flex items-center gap-2 rounded-xl bg-[#08120D]/92 border border-white/15 px-3 py-2 shadow-xl">
              <div className="w-8 h-8 rounded-full bg-[#10B981] text-[#05120B] font-mono-tabular font-extrabold text-xs flex items-center justify-center shrink-0">
                {hud.controlledPlayerNumber}
              </div>
              <div className="min-w-[110px]">
                <div className="text-xs font-bold text-white truncate max-w-[140px]">
                  {hud.controlledPlayerName}
                </div>
                <div className="mt-1 flex items-center gap-1.5">
                  <div className="w-20 h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full bg-[#10B981]"
                      style={{ width: `${hud.controlledPlayerStamina}%` }}
                    />
                  </div>
                  <span className="font-mono-tabular text-[10px] text-emerald-200">
                    {hud.controlledPlayerStamina}%
                  </span>
                </div>
                {hud.shotPower > 0.05 && (
                  <div className="mt-1 w-24 h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full bg-[#F59E0B]"
                      style={{ width: `${Math.round(hud.shotPower * 100)}%` }}
                    />
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setDockOpen((v) => !v)}
                className="h-8 px-2.5 rounded-lg bg-[#14261C] hover:bg-[#1D3628] border border-emerald-400/30 text-[11px] font-bold text-emerald-200 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>أدوات 3D</span>
                {dockOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Bottom Left: Tactical Minimap Radar */}
          {settings.showRadar && (
            <div
              dir="ltr"
              className="hidden sm:block pointer-events-none rounded-lg bg-[#08120D]/90 border border-white/15 p-1.5 shadow-xl"
            >
              <svg width="164" height="104" viewBox="-55 -36 110 72" aria-label="رادار الملعب التكتيكي">
                <rect x="-52.5" y="-34" width="105" height="68" fill="#14532d" stroke="rgba(255,255,255,0.45)" strokeWidth="1" />
                <line x1="0" y1="-34" x2="0" y2="34" stroke="rgba(255,255,255,0.4)" strokeWidth="0.8" />
                <circle cx="0" cy="0" r="9.15" fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth="0.8" />
                <rect x="-52.5" y="-20" width="16.5" height="40" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" />
                <rect x="36" y="-20" width="16.5" height="40" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="0.8" />
                {hud.radarPlayers.map((dot, idx) => (
                  <circle
                    key={idx}
                    cx={Math.max(-52, Math.min(52, dot.x))}
                    cy={Math.max(-33, Math.min(33, dot.z))}
                    r={dot.controlled ? 3.2 : 2.1}
                    fill={dot.team === 'home' ? homeClub.primaryColor : awayClub.primaryColor}
                    stroke={dot.controlled ? '#10B981' : '#ffffff'}
                    strokeWidth={dot.controlled ? 1.2 : 0.6}
                  />
                ))}
                <circle
                  cx={Math.max(-52, Math.min(52, hud.radarBall.x))}
                  cy={Math.max(-33, Math.min(33, hud.radarBall.z))}
                  r="1.9"
                  fill="#ffffff"
                  stroke="#000000"
                  strokeWidth="0.6"
                />
              </svg>
              <div className="mt-1 flex items-center justify-between text-[10px] font-mono-tabular text-emerald-100/80 px-1">
                <span>استحواذ {hud.possessionHomePct}%</span>
                <span>
                  xG {hud.homeXG} - {hud.awayXG}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Rich Pause Menu Modal */}
      {paused && hud && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="قائمة إيقاف المباراة 3D"
          className="fixed inset-0 z-30 bg-[#050C08]/88 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-2xl rounded-2xl bg-[#0B1610] border border-emerald-400/25 shadow-2xl overflow-hidden text-right">
            {/* Pause Header */}
            <div className="px-6 py-4 bg-[#0F1F17] border-b border-white/10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <ClubCrest club={homeClub} size={34} />
                <div className="font-mono-tabular font-extrabold text-xl text-white">
                  {hud.homeGoals} - {hud.awayGoals}
                </div>
                <ClubCrest club={awayClub} size={34} />
                <span className="text-xs font-bold text-[#10B981] font-mono-tabular">
                  الدقيقة {hud.clockMinute}&apos;
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleTogglePause(false)}
                className="h-9 px-4 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#05120B] font-extrabold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>استئناف المباراة</span>
              </button>
            </div>

            {/* Pause Sub-Tabs */}
            <div className="flex flex-wrap gap-1 px-6 pt-3 border-b border-white/10">
              {[
                { id: 'main' as const, label: 'القائمة الرئيسية' },
                { id: 'subs' as const, label: `التبديلات (${hud.subsUsed}/${hud.maxSubs})` },
                { id: 'tactics' as const, label: 'التكتيك المباشر' },
                { id: 'stats' as const, label: 'إحصائيات المباراة' },
                { id: 'settings' as const, label: 'الإعدادات والكاميرا' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setPauseTab(t.id)}
                  className={`px-3 py-2 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
                    pauseTab === t.id
                      ? 'border-[#10B981] text-[#10B981]'
                      : 'border-transparent text-slate-400 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-6 max-h-[60vh] overflow-y-auto space-y-4">
              {pauseTab === 'main' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => handleTogglePause(false)}
                    className="h-12 rounded-xl bg-[#10B981] hover:bg-[#059669] text-[#05120B] font-extrabold text-sm cursor-pointer"
                  >
                    استئناف اللعب فوراً
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleTogglePause(false);
                      engineRef.current?.triggerInstantReplay();
                    }}
                    className="h-12 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 text-amber-200 font-bold text-sm cursor-pointer"
                  >
                    إعادة اللقطة الأخيرة (Slow-Mo)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleTogglePause(false);
                      engineRef.current?.finishBySimulation();
                    }}
                    className="h-12 rounded-xl bg-[#14261C] hover:bg-[#1C3628] border border-white/15 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FastForward className="w-4 h-4 text-[#10B981]" />
                    <span>إنهاء المباراة بالمحاكاة</span>
                  </button>
                  <button
                    type="button"
                    onClick={onQuitToHub}
                    className="h-12 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-200 font-bold text-sm cursor-pointer"
                  >
                    العودة إلى مكتب المدرب
                  </button>
                </div>
              )}

              {pauseTab === 'subs' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-emerald-200/80">
                    <span>التبديلات المستخدمة: {hud.subsUsed} من {hud.maxSubs}</span>
                    {subFeedback && <span className="text-[#10B981] font-bold">{subFeedback}</span>}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs font-bold text-white mb-2 flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#10B981]" />
                        <span>1. اختر اللاعب الخارج من الملعب</span>
                      </div>
                      <div className="space-y-1 max-h-56 overflow-y-auto">
                        {onPitchPlayers.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setSelectedSubOut(p.id)}
                            className={`w-full px-3 py-2 rounded-lg text-xs flex items-center justify-between border cursor-pointer ${
                              selectedSubOut === p.id
                                ? 'bg-[#10B981]/20 border-[#10B981] text-white'
                                : 'bg-[#0F1F17] border-white/10 text-slate-200'
                            }`}
                          >
                            <span>#{p.shirtNumber} {p.name}</span>
                            <span className="font-mono-tabular text-emerald-300">{p.role} · {p.ca}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white mb-2">2. اضغط على البديل للدخول فوراً</div>
                      <div className="space-y-1 max-h-56 overflow-y-auto">
                        {benchPlayers.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            disabled={hud.subsUsed >= hud.maxSubs}
                            onClick={() => handlePerformSub(p)}
                            className="w-full px-3 py-2 rounded-lg bg-[#0F1F17] hover:bg-[#193024] border border-white/10 text-xs flex items-center justify-between text-white cursor-pointer disabled:opacity-40"
                          >
                            <span>#{p.shirtNumber} {p.name}</span>
                            <span className="font-mono-tabular text-amber-300">{p.role} · CA {p.ca}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {pauseTab === 'tactics' && (
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-bold text-emerald-200 mb-2">تغيير التشكيلة (18 تشكيلاً متاحاً)</div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                      {ALL_FORMATIONS.map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => handleApplyLiveTactics(f.id, liveMentality, livePressing)}
                          className={`py-1.5 rounded-lg font-mono-tabular text-xs font-bold border cursor-pointer ${
                            liveFormation === f.id
                              ? 'bg-[#10B981] text-[#05120B] border-[#10B981]'
                              : 'bg-[#0F1F17] text-slate-200 border-white/10'
                          }`}
                        >
                          {f.id}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <div className="text-xs font-bold text-emerald-200 mb-1.5">العقلية المباشرة</div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {([
                          { v: 'defensive', l: 'دفاعية' },
                          { v: 'balanced', l: 'متوازنة' },
                          { v: 'attacking', l: 'هجومية' },
                        ] as const).map((o) => (
                          <button
                            key={o.v}
                            type="button"
                            onClick={() => handleApplyLiveTactics(liveFormation, o.v, livePressing)}
                            className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                              liveMentality === o.v
                                ? 'bg-[#10B981] text-[#05120B] border-[#10B981]'
                                : 'bg-[#0F1F17] text-slate-200 border-white/10'
                            }`}
                          >
                            {o.l}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-bold text-emerald-200 mb-1.5">أسلوب الضغط</div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {([
                          { v: 'low', l: 'منخفض' },
                          { v: 'medium', l: 'متوسط' },
                          { v: 'high', l: 'ضغط عالٍ' },
                        ] as const).map((o) => (
                          <button
                            key={o.v}
                            type="button"
                            onClick={() => handleApplyLiveTactics(liveFormation, liveMentality, o.v)}
                            className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                              livePressing === o.v
                                ? 'bg-[#10B981] text-[#05120B] border-[#10B981]'
                                : 'bg-[#0F1F17] text-slate-200 border-white/10'
                            }`}
                          >
                            {o.l}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {pauseTab === 'stats' && (
                <div className="space-y-2.5 text-xs">
                  {[
                    { label: 'الاستحواذ %', h: `${hud.possessionHomePct}%`, a: `${100 - hud.possessionHomePct}%` },
                    { label: 'التسديدات', h: hud.homeShots, a: hud.awayShots },
                    { label: 'على المرمى', h: hud.homeShotsOnTarget, a: hud.awayShotsOnTarget },
                    { label: 'الأهداف المتوقعة xG', h: hud.homeXG, a: hud.awayXG },
                    { label: 'الركنيات', h: hud.homeCorners, a: hud.awayCorners },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between rounded-lg bg-[#0F1F17] border border-white/10 px-4 py-2.5"
                    >
                      <span className="font-mono-tabular font-bold text-[#10B981]">{row.h}</span>
                      <span className="text-slate-300 font-semibold">{row.label}</span>
                      <span className="font-mono-tabular font-bold text-amber-300">{row.a}</span>
                    </div>
                  ))}
                </div>
              )}

              {pauseTab === 'settings' && (
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-bold text-emerald-200 mb-1.5">مستوى الصعوبة</div>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                      {DIFFICULTY_LABELS.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => handleDifficultyChange(d.id)}
                          className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                            settings.difficulty === d.id
                              ? 'bg-[#10B981] text-[#05120B] border-[#10B981]'
                              : 'bg-[#0F1F17] text-slate-200 border-white/10'
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-bold text-emerald-200 mb-1.5 flex items-center gap-1.5">
                      <CloudRain className="w-3.5 h-3.5" />
                      <span>الطقس والوقت</span>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                      {WEATHER_LABELS.map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => handleWeatherChange(w.id)}
                          className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                            hud.weather === w.id
                              ? 'bg-amber-400 text-[#05120B] border-amber-300'
                              : 'bg-[#0F1F17] text-slate-200 border-white/10'
                          }`}
                        >
                          {w.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
