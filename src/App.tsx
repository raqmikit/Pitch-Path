import {disciplineForCompetition} from './game/disciplineEngine';
import { CareerSync, careerStorageKey } from './lib/careerSync';
import { CareerTabLease, CareerTabWriteError, GuestCareerWriter } from './lib/careerTabLease';
import { settleCompetitionFinance } from './game/competitionFinance';
import { recordCompetitionMatch,simulateCompetitionMatch,readyCompetitionEvent,isUserEvent } from "./game/competitionMatchIntegration";
import { nextCalendarEvent, seasonReady, persistCalendarSchedule } from './game/unifiedCalendarEngine';
import { renewProfessionalContract, endEmployment, waitForJob, isUnemployed } from './game/professionalCareer';
import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, auth, supabase, type User } from './lib/supabaseAuth';
import { AuthDialog } from './components/AuthDialog';
import {
  CloudMatchLog,
  HallOfFameEntry,
  careerSyncTransport,
  subscribeHallOfFame,
  subscribeMatchLogs,
} from './lib/careerCloudService';
import {
  AdvancedTacticsState,
  AppScreen,
  Club,
  DailySchedule,
  DevelopmentPlanTemplateId,
  DomesticCupId,
  ExperienceSettings,
  GameLifecycleState,
  ManagerCareerState,
  MatchSummary,
  PlayerRole,
  StaffState,
  TacticalRoleId,
  TacticalSetup,
  TrainingDrillDef,
  TransferDealType,
} from './types/career';
import { getWorldClubById, toEngineClub } from './data/worldDatabase';
import {
  HANSI_FLICK_PRESET,
  NewManagerConfig,
  acceptManagerJobOffer,
  advanceInGameTime,
  advanceManagerSeason,
  answerPressConference,
  buyTransferTarget,
  completeAgendaSlot,
  createUnifiedManagerCareer,
  handleBoardRequest,
  loadManagerCareerFromStorage,
  performPersonalLifeAction,
  promoteYouthTalent,
  resolveInboxMessage,
  runTeamTraining,
  sellSquadPlayer,
  talkToSquadPlayer,
  toggleSquadStarter,
  updateDailySchedule,
  updateExperienceSettings,
  updateTactics,
  upgradeStaffMember,
} from './game/managerEngine';
import {
  applyAdvancedTacticsPatch,
  autoPickSquadForMatch,
  createMentoringGroup,
  deleteMentoringGroup,
  loadTacticalPreset,
  moveSlotCustomPosition,
  redoTacticsChange,
  repairSavedTactics,
  removeDevelopmentPlan,
  saveTacticalPreset,
  setWeeklyTrainingIntensity,
  startPositionTraining,
  swapOrAssignPlayerToSlot,
  undoTacticsChange,
  upsertDevelopmentPlan,
} from './game/tacticsAndDevEngine';
import { preparedMatchCareer, reviewMatchLineup } from './game/preMatchLineup';
import { ensureAdvancedTactics, clearTacticalSlot } from './game/tacticsAndDevEngine';
import { FootballEngine3D } from './game/engine3d/renderer3d';
import {
  CameraPreset,
  ControlAssistMode,
  DebugOverlayOptions,
  HudSnapshot3D,
  Match3DCompletionPayload,
  MatchViewMode,
  QualityPreset,
  TouchlineShoutId,
  WeatherPreset,
} from './game/engine3d/types';
import { sound } from './game/sound';
import { TitleScreen } from './components/TitleScreen';
import { CareerSetupWizard } from './components/CareerSetupWizard';
import { ManagerHub } from './components/ManagerHub';
import { MatchHud } from './components/MatchHud';
import { PauseModal, PostMatchModal, SeasonRecapModal } from './components/MatchModals';

interface ActiveMatchSession {
  id: string;
  fixtureId: string;
  homeClub: Club;
  awayClub: Club;
  playerClubId: string;
  isQuickMatch: boolean;
  season?: number;
  competitionId?: string;
  promotionView?: "2d_tactical" | "3d_play";
}

const INITIAL_HUD_3D: HudSnapshot3D = {
  homeGoals: 0,
  awayGoals: 0,
  clockMinute: 0,
  stoppageMinutes: 0,
  half: 1,
  phase: 'kickoff',
  controlledPlayerName: 'اللاعب النشط',
  controlledPlayerNumber: 9,
  controlledPlayerRole: 'FWD',
  controlledPlayerStamina: 1,
  matchRating: 6.5,
  possessionHomePct: 50,
  shotsHome: 0,
  shotsAway: 0,
  xgHome: 0,
  xgAway: 0,
  bannerText: null,
  bannerSubtext: null,
  bannerTeamColor: null,
  activeShoutAr: null,
  viewMode: '3d_play',
  cameraPreset: 'broadcast',
  weather: 'night',
  quality: 'high',
  assistMode: 'assisted',
  isReplayActive: false,
  replayProgress: 0,
  replaySpeed: 0.45,
  hasReplayAvailable: false,
  subsUsed: 0,
  maxSubs: 5,
  userTactics: {
    formation: '4-2-3-1',
    mentality: 'attacking',
    pressing: 'high',
    defensiveLine: 'high',
    tempo: 'fast',
    buildUp: 'short',
  },
  fps: 60,
  frameTimeMs: 16.6,
  drawCalls: 0,
  lastEventAr: null,
};

const INITIAL_DEBUG_OPTS: DebugOverlayOptions = {
  enabled: false,
  showBallTrajectory: true,
  showOffsideLines: true,
  showTacticalZones: false,
  showAIDecisions: true,
  showPassingOptions: false,
};

function createDefaultFlickCareer(): ManagerCareerState {
  return createUnifiedManagerCareer({
    ...HANSI_FLICK_PRESET,
    clubId: 'es-barcelona',
  });
}

function getAutostartMode(): 'none' | 'hub' | 'setup' | 'match' {
  if (typeof window === 'undefined') return 'none';
  const params = new URLSearchParams(window.location.search);
  const auto = params.get('autostart');
  if (auto === 'match') return 'match';
  if (auto === 'setup') return 'setup';
  if (auto === '1' || auto === 'true' || auto === 'hub') return 'hub';
  return 'none';
}

function tabErrorMessage(err: CareerTabWriteError): string {
  return err.code === 'unsupported'
    ? 'متصفحك لا يدعم قفل الحفظ الآمن. افتح اللعبة عبر HTTPS في متصفح حديث؛ المباريات السريعة ما زالت متاحة.'
    : 'الحفظ مقفل أو تغيّر في تبويب آخر. أغلق التبويب الآخر ثم أعد فتح هذه الصفحة لاسترجاع آخر تقدم محفوظ.';
}
function formatCloudErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (/Cloud conflict|40001/i.test(raw)) return "تعارض الحفظ بين الأجهزة. اختر النسخة المحلية أو السحابية صراحةً؛ لم تُحذف أي نسخة.";
  if (/quota exceeded|resource-exhausted/i.test(raw)) {
    return 'تم تجاوز حصة قاعدة البيانات مؤقتاً — حفظك المحلي ما زال نشطاً.';
  }
  if (/permission-denied|insufficient permissions/i.test(raw)) {
    return 'تعذر الوصول إلى السحابة — تحقق من حسابك. الحفظ المحلي نشط.';
  }
  if (/offline|unavailable|network/i.test(raw)) {
    return 'الاتصال بقاعدة البيانات غير متاح حالياً — تم حفظ تقدمك محلياً.';
  }
  return `المزامنة السحابية غير متاحة — ${raw.slice(0,180)}`;
}

export default function App() {
  const [savedCareer, setSavedCareer] = useState<ManagerCareerState | null>(() =>
    loadManagerCareerFromStorage()
  );
  const [career, setCareer] = useState<ManagerCareerState>(
    () => loadManagerCareerFromStorage() ?? createDefaultFlickCareer()
  );
  const [screen, setScreen] = useState<AppScreen>(() => {
    const auto = getAutostartMode();
    if (auto === 'match') return 'match';
    if (auto === 'setup') return 'setup';
    if (auto === 'hub') return 'hub';
    return 'title';
  });

  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [matchSummary, setMatchSummary] = useState<MatchSummary | null>(null);
  const [showSeasonRecap, setShowSeasonRecap] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);
  const [hud, setHud] = useState<HudSnapshot3D>(INITIAL_HUD_3D);
  const [debugOpts, setDebugOpts] = useState<DebugOverlayOptions>(INITIAL_DEBUG_OPTS);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [syncPending, setSyncPending] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const [tabError, setTabError] = useState<string | null>(null);
  const [matchLogs, setMatchLogs] = useState<CloudMatchLog[]>([]);
  const [hallOfFame, setHallOfFame] = useState<HallOfFameEntry[]>([]);
  const [activeMatch, setActiveMatch] = useState<ActiveMatchSession | null>(() => {
    if (getAutostartMode() === 'match') {
      const initial = loadManagerCareerFromStorage() ?? createDefaultFlickCareer();
      const fixture = readyCompetitionEvent(initial);
      const playable=!!fixture&&isUserEvent(initial,fixture);
      const home = toEngineClub(getWorldClubById(playable?fixture!.homeClubId:'es-barcelona'));
      const away = toEngineClub(getWorldClubById(playable?fixture!.awayClubId:'es-realmadrid'));
      return {
        id: `auto-${Date.now()}`,
        fixtureId: playable?fixture!.id:'quick-match',
        season:playable?initial.season:undefined,competitionId:playable?fixture!.competitionId:undefined,
        homeClub: home,
        awayClub: away,
        playerClubId: playable?initial.clubId:home.id,
        isQuickMatch: !playable,
      };
    }
    return null;
  });

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<FootballEngine3D | null>(null);
  const staminaBarRef = useRef<HTMLDivElement | null>(null);
  const staminaGhostRef = useRef<HTMLDivElement | null>(null);
  const chargeBarRef = useRef<HTMLDivElement | null>(null);
  const minimapCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const careerRef = useRef(career);
  careerRef.current = career;
  const savedCareerRef = useRef(savedCareer);
  savedCareerRef.current = savedCareer;
  const activeMatchRef = useRef(activeMatch);
  activeMatchRef.current = activeMatch;
  const syncRef = useRef<CareerSync | null>(null);
  const guestWriterRef = useRef<GuestCareerWriter | null>(null);
  const resolvingRef = useRef(false);
  const authSyncSeqRef = useRef(0);
  const cloudOwnerReady = useRef<string|null>(null);

  // Reset window scroll when transitioning screens
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  // Mirror game lifecycle state onto document.body.dataset.state
  useEffect(() => {
    let lifecycle: GameLifecycleState = 'title';
    if (screen === 'title') {
      lifecycle = 'title';
    } else if (matchSummary || showSeasonRecap) {
      lifecycle = 'gameover';
    } else if (paused && screen === 'match') {
      lifecycle = 'paused';
    } else {
      lifecycle = 'playing';
    }
    document.body.dataset.state = lifecycle;
  }, [screen, paused, matchSummary, showSeasonRecap]);

  // Synchronize Dark / Light theme classes on documentElement
  const currentTheme = career.board.experienceSettings?.theme ?? 'dark';
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('light-theme', currentTheme === 'light');
    root.classList.toggle('dark', currentTheme !== 'light');
  }, [currentTheme]);

  // Durable per-account journal: local play continues while the network is unavailable.
  const runSync = useCallback(async (choice?: 'local'|'remote', initialize = false) => {
    const session = syncRef.current;
    if (!session || resolvingRef.current) return;
    if (choice) resolvingRef.current = true;
    const seq = authSyncSeqRef.current;
    try {
      if (choice) await session.resolve(choice); else await session.sync();
      const chosen = session.state;
      if (syncRef.current !== session || seq !== authSyncSeqRef.current) return;
      if (choice) { setScreen("title"); setMatchSummary(null); }
      if (initialize || choice || (chosen && chosen !== savedCareerRef.current)) {
        const repaired = chosen ? repairSavedTactics(chosen) : null;
        if (repaired) { careerRef.current = repaired; setCareer(repaired); }
        else { const fresh = createDefaultFlickCareer(); careerRef.current=fresh; setCareer(fresh); setScreen("title"); }
        savedCareerRef.current = repaired; setSavedCareer(repaired);
      }
      setCloudError(null);
    } catch (err) {
      if (syncRef.current === session && seq === authSyncSeqRef.current) {
        if (err instanceof CareerTabWriteError) setTabError(tabErrorMessage(err));
        else setCloudError(formatCloudErrorMessage(err));
      }
    } finally {
      if (syncRef.current === session && seq === authSyncSeqRef.current) { if (choice) resolvingRef.current = false; setSyncPending(false); }
    }
  }, []);
  useEffect(() => {
    let disposed = false;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (disposed) return;
      syncRef.current?.close(); syncRef.current = null; resolvingRef.current = false;
      guestWriterRef.current?.close(); guestWriterRef.current=null;
      setAuthUser(user); setAuthReady(true); const seq=++authSyncSeqRef.current;
      cloudOwnerReady.current = null; setSyncPending(true); setTabError(null);
      const showLocal = () => {
        const local=loadManagerCareerFromStorage(user?.uid);
        savedCareerRef.current=local; setSavedCareer(local);
        const initial=local ?? createDefaultFlickCareer(); careerRef.current=initial; setCareer(initial);
      };
      showLocal(); setScreen('title'); setMatchLogs([]); setCloudError(null);
      const current = () => !disposed && seq===authSyncSeqRef.current;
      void (async () => {
        let lease: CareerTabLease | undefined;
        try {
          // Acquire before reading the authoritative snapshot for the new writer.
          lease=await CareerTabLease.acquire(careerStorageKey(user?.uid));
          if (!current()) { lease.release(); return; }
          showLocal();
          if (!user) {
            guestWriterRef.current=new GuestCareerWriter(careerStorageKey(),localStorage,lease);
            lease=undefined; setSyncPending(false); return;
          }
          const session=new CareerSync(user.uid,localStorage,careerSyncTransport(user.uid),lease);
          syncRef.current=session; lease=undefined; cloudOwnerReady.current=user.uid;
          await runSync(undefined,true);
          if (!current() || syncRef.current!==session || session.state) return;
          const guest=loadManagerCareerFromStorage();
          if (guest && window.confirm('هل تريد نقل المسيرة المحلية القديمة إلى حسابك؟')) {
            session.stage(guest); careerRef.current=guest; savedCareerRef.current=guest; setCareer(guest); setSavedCareer(guest); await runSync();
          }
        } catch (err) {
          lease?.release();
          if (current()) {
            if (err instanceof CareerTabWriteError) setTabError(tabErrorMessage(err));
            else setCloudError(formatCloudErrorMessage(err));
            setSyncPending(false);
          }
        }
      })();
    });
    const retry = () => { if (syncRef.current?.pending) void runSync(); };
    window.addEventListener('online',retry);
    const timer = window.setInterval(retry,15000);
    return () => { disposed=true; ++authSyncSeqRef.current; unsubscribe(); window.removeEventListener('online',retry); window.clearInterval(timer); syncRef.current?.close(); syncRef.current=null; guestWriterRef.current?.close(); guestWriterRef.current=null; cloudOwnerReady.current=null; };
  }, [runSync]);

  // Subscribe to private match history logs once authenticated
  useEffect(() => {
    if (!authReady || !authUser) {
      setMatchLogs([]);
      return;
    }
    return subscribeMatchLogs(
      authUser.uid,
      (logs) => setMatchLogs(logs),
      (err) => setCloudError(prev=>prev ?? formatCloudErrorMessage(err))
    );
  }, [authReady, authUser]);

  // Subscribe to public non-PII Hall of Fame
  useEffect(() => {
    if (!authReady) return;
    return subscribeHallOfFame(
      (entries) => setHallOfFame(entries),
      () => {
        // Keep leaderboard non-blocking if offline
      }
    );
  }, [authReady]);

  // Persist career locally and asynchronously sync to Supabase when signed in
  const commitCareer = useCallback(
    (
      next: ManagerCareerState,
      options?: { matchLogged?: { season: number; summary: MatchSummary }; feedback?: string; newCareer?: boolean }
    ) => {
      if (resolvingRef.current || (auth.currentUser ? cloudOwnerReady.current !== auth.currentUser.uid : !guestWriterRef.current)) { setCloudError("المزامنة غير جاهزة. أعد المحاولة بعد استكمالها."); return false; }
      next = settleCompetitionFinance(options?.newCareer ? undefined : careerRef.current, next);
      next = persistCalendarSchedule(next);
      const uid = auth.currentUser?.uid;
      try {
        if (uid) {
          if (!syncRef.current) throw Error('Cloud journal unavailable');
          syncRef.current.stage(next, options?.matchLogged, options?.newCareer);
        } else {
          if (!guestWriterRef.current) throw Error('Local career writer unavailable');
          guestWriterRef.current.save(next);
        }
      } catch (err) {
        setFeedbackMsg('تعذر الحفظ المحلي؛ لم يُستبدل آخر تقدم محفوظ.');
        if (err instanceof CareerTabWriteError) setTabError(tabErrorMessage(err));
        else setCloudError(formatCloudErrorMessage(err));
        return false;
      }
      careerRef.current = next; savedCareerRef.current = next;
      setCareer(next); setSavedCareer(next);
      if (options?.feedback) setFeedbackMsg(options.feedback);
      if (uid) void runSync();
      return true;
    },
    [runSync]
  );

  const handleSignIn = useCallback(() => { setAuthOpen(true); }, []);
  useEffect(() => { const {data:{subscription}}=supabase.auth.onAuthStateChange((event)=>{if(event==='PASSWORD_RECOVERY') setAuthOpen(true);}); return ()=>subscription.unsubscribe(); }, []);

  const handleSignOut = useCallback(async () => {
    sound.playUiClick();
    setAuthBusy(true);
    try {
      await signOut(auth);
      setFeedbackMsg('تم تسجيل الخروج بنجاح.');
    } catch (err) {
      setCloudError(formatCloudErrorMessage(err));
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    const nextMuted = sound.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleMatchCompleted = useCallback(
    (payload: Match3DCompletionPayload) => {
      const session = activeMatchRef.current;
      if (!session) return;

      const isHome = session.playerClubId === session.homeClub.id;
      const myG = isHome ? payload.homeGoals : payload.awayGoals;
      const oppG = isHome ? payload.awayGoals : payload.homeGoals;
      const outcome: 'V' | 'N' | 'D' = myG > oppG ? 'V' : myG === oppG ? 'N' : 'D';

      if (session.isQuickMatch) {
        setMatchSummary({
          fixtureId: session.fixtureId,
          round: 1,
          homeClubId: session.homeClub.id,
          awayClubId: session.awayClub.id,
          homeGoals: payload.homeGoals,
          awayGoals: payload.awayGoals,
          userClubId: session.playerClubId,
          outcome,
          managerRating: payload.matchRating,
          simulated: false,
          seasonCompleted: false,
          stats: payload.stats,
          events:
            payload.events.length > 0
              ? payload.events
              : [
                  {
                    minute: 90,
                    team: isHome ? 'home' : 'away',
                    type: 'tactic',
                    playerName: 'نهاية المباراة',
                    detailAr: `انتهت المباراة الودية 3D بنتيجة ${payload.homeGoals} - ${payload.awayGoals}.`,
                  },
                ],
          scorersSummaryAr: payload.scorersSummaryAr,
        });
        return;
      }

      const seasonPlayed = careerRef.current.season;
      if(session.season!==undefined&&(session.season!==seasonPlayed||session.playerClubId!==careerRef.current.clubId))return;
      const event=readyCompetitionEvent(careerRef.current);
      if(!event||event.id!==session.fixtureId||(session.competitionId&&event.competitionId!==session.competitionId))return;
      const updated=recordCompetitionMatch(careerRef.current,{fixtureId:session.fixtureId,homeGoals:payload.homeGoals,awayGoals:payload.awayGoals,simulated:false,stats:payload.stats,events:payload.events,managerRating:payload.matchRating,scorersSummaryAr:payload.scorersSummaryAr,userScorers:payload.userScorers});

      if (updated === careerRef.current) return;
      const committed = commitCareer(
        updated,
        updated.lastMatch
          ? { matchLogged: { season: seasonPlayed, summary: updated.lastMatch } }
          : undefined
      );
      if (committed && updated.lastMatch) {
        setMatchSummary(updated.lastMatch);
      }
    },
    [commitCareer]
  );

  // Mount & manage the 3D WebGL Football Engine (Title Stadium Flyover OR Active 3D/Coach/2D Match)
  const canvasActive = screen === 'title' || screen === 'match';
  const matchSessionId = activeMatch?.id ?? 'attract';

  useEffect(() => {
    if (!canvasActive || !viewportRef.current) return;

    const container = viewportRef.current;
    const isMatch = screen === 'match' && activeMatchRef.current !== null;
    const session = activeMatchRef.current;
    const currentCareer = careerRef.current;
    const suspended=session?.competitionId?disciplineForCompetition(currentCareer,session.competitionId).suspendedIds:new Set<string>();

    const homeClub =
      isMatch && session
        ? session.homeClub
        : toEngineClub(getWorldClubById('es-barcelona'));
    const awayClub =
      isMatch && session
        ? session.awayClub
        : toEngineClub(getWorldClubById('es-realmadrid'));

    const clockWeather = currentCareer.board.clock?.weatherAr ?? '';
    const initialWeather: WeatherPreset = !isMatch
      ? 'night'
      : /مطر/i.test(clockWeather)
        ? 'rain'
        : /ضباب/i.test(clockWeather)
          ? 'fog'
          : /ثلج/i.test(clockWeather)
            ? 'snow'
            : 'night';

    setHud({
      ...INITIAL_HUD_3D,
      weather: initialWeather,
      userTactics: currentCareer.tactics,
    });
    setDebugOpts(INITIAL_DEBUG_OPTS);

    const engine = new FootballEngine3D(container, {
      mode: isMatch ? 'playable' : 'attract',
      homeClub,
      awayClub,
      playerClubId: isMatch && session ? session.playerClubId : homeClub.id,
      userSquad: isMatch && session && !session.isQuickMatch ? currentCareer.squad.filter(p=>!suspended.has(p.id)) : undefined,
      userTactics: currentCareer.tactics,
      userAdvancedTactics: isMatch && session && !session.isQuickMatch ? ensureAdvancedTactics(currentCareer) : undefined,
      weather: initialWeather,
      initialViewMode: session?.promotionView ?? '3d_play',
      matchDurationSeconds: 120,
      onHudUpdate: isMatch ? (snap) => setHud(snap) : undefined,
      onStaminaChange: isMatch
        ? (stamina, ghost, charge) => {
            if (staminaBarRef.current) {
              staminaBarRef.current.style.transform = `scaleX(${Math.max(0.01, stamina)})`;
            }
            if (staminaGhostRef.current) {
              staminaGhostRef.current.style.transform = `scaleX(${Math.max(0.01, ghost)})`;
            }
            if (chargeBarRef.current) {
              chargeBarRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, charge))})`;
            }
          }
        : undefined,
      onMatchEnd: isMatch ? handleMatchCompleted : undefined,
    });

    engineRef.current = engine;
    if (session?.promotionView && isMatch) engine.setViewMode(session.promotionView);
    if (isMatch && minimapCanvasRef.current) {
      engine.attachMinimapCanvas(minimapCanvasRef.current);
    }
    engine.start();

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [canvasActive, screen, matchSessionId, handleMatchCompleted]);

  // Keep live minimap canvas attached whenever MatchHud mounts or viewMode switches back to 3D
  useEffect(() => {
    if (screen === 'match' && engineRef.current) {
      engineRef.current.attachMinimapCanvas(
        hud.viewMode === '2d_tactical' ? null : minimapCanvasRef.current
      );
    }
  }, [screen, hud.viewMode, matchSessionId]);

  // Global keyboard shortcuts for Mute [M] and Pause [Escape / P]
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      if (e.code === 'KeyM') {
        handleToggleMute();
      } else if ((e.code === 'Escape' || e.code === 'KeyP') && screen === 'match' && !matchSummary) {
        e.preventDefault();
        setPaused((prev) => {
          const next = !prev;
          engineRef.current?.setPaused(next);
          return next;
        });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, matchSummary, handleToggleMute]);

  // Navigation & Career Setup Handlers
  const handleContinueCareer = useCallback(() => {
    sound.playUiClick();
    if (!authReady || syncPending || tabError || (auth.currentUser ? cloudOwnerReady.current !== auth.currentUser.uid : !guestWriterRef.current)) return;
    if (savedCareerRef.current) {
      setCareer(savedCareerRef.current);
    }
    setMatchSummary(null);
    setShowSeasonRecap(false);
    setPaused(false);
    setFeedbackMsg(null);
    setScreen('hub');
  }, [authReady, syncPending, tabError]);

  const handleOpenNewCareerWizard = useCallback(() => {
    if (!authReady || syncPending || tabError || (auth.currentUser ? cloudOwnerReady.current !== auth.currentUser.uid : !guestWriterRef.current)) return;
    sound.playUiClick();
    setMatchSummary(null);
    setShowSeasonRecap(false);
    setPaused(false);
    setFeedbackMsg(null);
    setScreen('setup');
  }, [authReady, syncPending, tabError]);

  const handleCompleteWizard = useCallback(
    (config: NewManagerConfig) => {
      sound.playUiClick();
      if (auth.currentUser && cloudOwnerReady.current !== auth.currentUser.uid) return;
      if (savedCareerRef.current && !window.confirm("إنشاء مسيرة جديدة سيستبدل المسيرة الحالية. هل أنت متأكد؟")) return;
      let fresh:ManagerCareerState;
      try{fresh=createUnifiedManagerCareer(config);}catch(error){setFeedbackMsg(error instanceof Error?error.message:'تعذر إنشاء المسيرة.');return;}
      if (!commitCareer(fresh, {
        newCareer: true,
        feedback: `تم توقيع العقد الرسمي! مرحباً بك مدرباً لنادي ${getWorldClubById(fresh.clubId).name}.`,
      })) return;
      setMatchSummary(null);
      setShowSeasonRecap(false);
      setPaused(false);
      setScreen('hub');
    },
    [commitCareer]
  );

  const handleQuickMatch = useCallback(() => {
    sound.playUiClick();
    const home = toEngineClub(getWorldClubById('es-barcelona'));
    const away = toEngineClub(getWorldClubById('es-realmadrid'));
    setPaused(false);
    setMatchSummary(null);
    setActiveMatch({
      id: `quick-${Date.now()}`,
      fixtureId: 'quick-match',
      homeClub: home,
      awayClub: away,
      playerClubId: home.id,
      isQuickMatch: true,
    });
    setScreen('match');
  }, []);

  const handlePlayCareerMatch = useCallback((promotionView: "2d_tactical" | "3d_play") => {
    const event=readyCompetitionEvent(career);
    if(!event){setFeedbackMsg("تقدم إلى موعد المباراة أولاً.");return;}
    if(!isUserEvent(career,event)){setFeedbackMsg("هذا حدث للأندية المنافسة؛ استخدم المحاكاة.");return;}
    const prepared=preparedMatchCareer(career);
    if(!prepared){setFeedbackMsg('لا يمكن بدء المباراة: '+reviewMatchLineup(career).blockers.join(' · '));return;}
    if(prepared!==career&&!commitCareer(prepared))return;
    sound.playUiClick();setPaused(false);setMatchSummary(null);
    setActiveMatch({id:`career-${career.season}-${event.id}-${Date.now()}`,fixtureId:event.id,season:career.season,competitionId:event.competitionId,homeClub:toEngineClub(getWorldClubById(event.homeClubId)),awayClub:toEngineClub(getWorldClubById(event.awayClubId)),playerClubId:career.clubId,isQuickMatch:false,promotionView});setScreen('match');
  },[career,commitCareer]);

  const handleSimulateCareerMatch = useCallback(() => {
    const event=readyCompetitionEvent(career);
    if(!event){setFeedbackMsg("تقدم إلى موعد المباراة أولاً.");return;}
    if(isUserEvent(career,event)&&!preparedMatchCareer(career)){setFeedbackMsg('لا يمكن بدء المباراة: '+reviewMatchLineup(career).blockers.join(' · '));return;}
    sound.playUiClick();const updated=simulateCompetitionMatch(career);if(updated===career)return;
    const summary=isUserEvent(career,event)&&updated.lastMatch?.fixtureId===event.id?updated.lastMatch:undefined;
    if (commitCareer(updated,{feedback:"تمت محاكاة الحدث القادم",...(summary?{matchLogged:{season:career.season,summary}}:{})}) && summary) setMatchSummary(summary);
  },[career,commitCareer]);

  // Manager Hub Action Handlers
  const handleUpdateTactics = useCallback(
    (patch: Partial<TacticalSetup>) => {
      sound.playUiClick();
      const updated = updateTactics(career, patch);
      commitCareer(updated, { feedback: 'تم تحديث التكتيك وأسلوب اللعب بنجاح.' });
    },
    [career, commitCareer]
  );

  const handleUpdateAdvancedTactics = useCallback(
    (patch: Partial<AdvancedTacticsState>, tacticsPatch?: Partial<TacticalSetup>) => {
      sound.playUiClick();
      commitCareer(applyAdvancedTacticsPatch(career, patch, tacticsPatch));
    },
    [career, commitCareer]
  );

  const handleSwapSlotPlayer = useCallback(
    (slotIndex: number, playerId: string) => {
      sound.playUiClick();
      const res = swapOrAssignPlayerToSlot(career, slotIndex, playerId);
      commitCareer(res.state, { feedback: res.messageAr });
    },
    [career, commitCareer]
  );

  const handleMoveSlotPosition = useCallback(
    (slotIndex: number, x: number, y: number) => {
      commitCareer(moveSlotCustomPosition(career, slotIndex, x, y));
    },
    [career, commitCareer]
  );

  const handleAutoPickSquad = useCallback(
    (strategy: 'best' | 'rotate' | 'youth') => {
      sound.playUiClick();
      const res = autoPickSquadForMatch(career, strategy);
      commitCareer(res.state, { feedback: res.messageAr });
    },
    [career, commitCareer]
  );

  const handleSavePreset = useCallback(
    (nameAr: string) => {
      sound.playUiClick();
      commitCareer(saveTacticalPreset(career, nameAr), {
        feedback: `تم حفظ النموذج التكتيكي "${nameAr}".`,
      });
    },
    [career, commitCareer]
  );

  const handleLoadPreset = useCallback(
    (presetId: string) => {
      sound.playUiClick();
      commitCareer(loadTacticalPreset(career, presetId), {
        feedback: 'تم تحميل النموذج التكتيكي بنجاح.',
      });
    },
    [career, commitCareer]
  );

  const handleUndoTactics = useCallback(() => {
    sound.playUiClick();
    commitCareer(undoTacticsChange(career));
  }, [career, commitCareer]);

  const handleRedoTactics = useCallback(() => {
    sound.playUiClick();
    commitCareer(redoTacticsChange(career));
  }, [career, commitCareer]);

  const handleUpsertDevPlan = useCallback(
    (input: {
      playerId: string;
      templateId: DevelopmentPlanTemplateId;
      targetRoleId?: TacticalRoleId;
      timeframeMonths: 1 | 3 | 6 | 12 | 24;
      intensity: 'light' | 'medium' | 'high';
    }) => {
      sound.playUiClick();
      const res = upsertDevelopmentPlan(career, input);
      commitCareer(res.state, { feedback: res.messageAr });
    },
    [career, commitCareer]
  );

  const handleRemoveDevPlan = useCallback(
    (playerId: string) => {
      sound.playUiClick();
      commitCareer(removeDevelopmentPlan(career, playerId));
    },
    [career, commitCareer]
  );

  const handleStartPositionTraining = useCallback(
    (playerId: string, targetRole: PlayerRole, targetTacticalRoleId: TacticalRoleId) => {
      sound.playUiClick();
      const res = startPositionTraining(career, playerId, targetRole, targetTacticalRoleId);
      commitCareer(res.state, { feedback: res.messageAr });
    },
    [career, commitCareer]
  );

  const handleCreateMentoringGroup = useCallback(
    (mentorId: string, menteeIds: string[], focusAr: string) => {
      sound.playUiClick();
      const res = createMentoringGroup(career, mentorId, menteeIds, focusAr);
      commitCareer(res.state, { feedback: res.messageAr });
    },
    [career, commitCareer]
  );

  const handleDeleteMentoringGroup = useCallback(
    (groupId: string) => {
      sound.playUiClick();
      commitCareer(deleteMentoringGroup(career, groupId));
    },
    [career, commitCareer]
  );

  const handleSetWeeklyIntensity = useCallback(
    (intensity: 'recovery' | 'balanced' | 'intense') => {
      sound.playUiClick();
      commitCareer(setWeeklyTrainingIntensity(career, intensity));
    },
    [career, commitCareer]
  );

  const handleToggleStarter = useCallback(
    (playerId: string) => {
      sound.playUiClick();
      const adv=ensureAdvancedTactics(career);
      const slot=adv.slots.find(s=>s.playerId===playerId);
      if(slot){commitCareer(clearTacticalSlot(career,slot.slotIndex));return;}
      setFeedbackMsg('اختر مركز اللاعب المستهدف من الملعب أولاً.');
    },
    [career, commitCareer]
  );

  const handleRunTraining = useCallback(
    (drillId: TrainingDrillDef['id']) => {
      sound.playUiClick();
      const updated = runTeamTraining(career, drillId);
      if (updated === career) {
        setFeedbackMsg('أنهى الفريق حصته التدريبية لهذه الجولة بالفعل.');
        return;
      }
      commitCareer(updated, { feedback: 'أتم الفريق الحصة التدريبية بنجاح وتحسنت الجاهزية!' });
    },
    [career, commitCareer]
  );

  const handlePromoteYouth = useCallback(() => {
    sound.playUiClick();
    const updated = promoteYouthTalent(career);
    if (updated === career) {
      setFeedbackMsg('تم تصعيد موهبة من الأكاديمية بالفعل هذا الموسم.');
      return;
    }
    commitCareer(updated, { feedback: 'تم تصعيد موهبة شابة جديدة من أكاديمية النادي!' });
  }, [career, commitCareer]);

  const handleBuyTarget = useCallback(
    (targetId: string, dealType: TransferDealType) => {
      sound.playUiClick();
      const result = buyTransferTarget(career, targetId, dealType);
      if (!result.success) {
        setFeedbackMsg(result.messageAr);
        return;
      }
      commitCareer(result.state, { feedback: result.messageAr });
    },
    [career, commitCareer]
  );

  const handleSellPlayer = useCallback(
    (playerId: string) => {
      sound.playUiClick();
      const result = sellSquadPlayer(career, playerId);
      if (!result.success) {
        setFeedbackMsg(result.messageAr);
        return;
      }
      commitCareer(result.state, { feedback: result.messageAr });
    },
    [career, commitCareer]
  );

  const handleTalkToPlayer = useCallback(
    (playerId: string, topic: 'praise' | 'promise' | 'discipline') => {
      sound.playUiClick();
      const result = talkToSquadPlayer(career, playerId, topic);
      if (!result.success) {
        setFeedbackMsg(result.messageAr);
        return;
      }
      commitCareer(result.state, { feedback: result.messageAr });
    },
    [career, commitCareer]
  );

  const handleBoardAction = useCallback(
    (action: 'extra_budget' | 'upgrade_training' | 'upgrade_academy') => {
      sound.playUiClick();
      const result = handleBoardRequest(career, action);
      if (!result.success) {
        setFeedbackMsg(result.messageAr);
        return;
      }
      commitCareer(result.state, { feedback: result.messageAr });
    },
    [career, commitCareer]
  );

  const handleStaffUpgrade = useCallback(
    (role: keyof StaffState) => {
      sound.playUiClick();
      const result = upgradeStaffMember(career, role);
      if (!result.success) {
        setFeedbackMsg(result.messageAr);
        return;
      }
      commitCareer(result.state, { feedback: result.messageAr });
    },
    [career, commitCareer]
  );

  const handlePressAnswer = useCallback(
    (optionIdx: number) => {
      sound.playUiClick();
      const updated = answerPressConference(career, optionIdx);
      commitCareer(updated, { feedback: 'تم نشر تصريحاتك الرسمية في المؤتمر الصحفي!' });
    },
    [career, commitCareer]
  );

  const handlePersonalLifeAction = useCallback(
    (
      action: 'family_rest' | 'upgrade_housing' | 'upgrade_car' | 'study_license' | 'learn_language'
    ) => {
      sound.playUiClick();
      const result = performPersonalLifeAction(career, action);
      if (!result.success) {
        setFeedbackMsg(result.messageAr);
        return;
      }
      commitCareer(result.state, { feedback: result.messageAr });
    },
    [career, commitCareer]
  );

  const handleAcceptJobOffer = useCallback(
    (offerId: string) => {
      sound.playUiClick();
      const result = acceptManagerJobOffer(career, offerId);
      if (!result.success) {
        setFeedbackMsg(result.messageAr);
        return;
      }
      commitCareer(result.state, { feedback: result.messageAr });
    },
    [career, commitCareer]
  );

  const handleUpdateDailySchedule = useCallback(
    (schedule: DailySchedule) => {
      sound.playUiClick();
      const result = updateDailySchedule(career, schedule);
      if (!result.success) {
        setFeedbackMsg(result.messageAr);
        return;
      }
      commitCareer(result.state, { feedback: result.messageAr });
    },
    [career, commitCareer]
  );

  const handleApplyQuickMod = useCallback(
    (patch: { bonusBudget?: number; bonusReputation?: number }) => {
      sound.playUiClick();
      const next: ManagerCareerState = {
        ...career,
        coach: {
          ...career.coach,
          reputation: Math.min(99, Math.max(1, career.coach.reputation + (patch.bonusReputation ?? 0))),
        },
        board: {
          ...career.board,
          transferBudget: career.board.transferBudget + (patch.bonusBudget ?? 0),
        },
      };
      commitCareer(next, {
        feedback: patch.bonusBudget
          ? 'تم تطبيق سيناريو المستثمر الجديد (+25 مليون يورو لميزانية النادي)!'
          : 'تمت ترقية سمعة المدرب بنجاح (+8) عبر محرر FCL!',
      });
    },
    [career, commitCareer]
  );

  const handleResolveInbox = useCallback(
    (messageId: string, accept: boolean) => {
      sound.playUiClick();
      const result = resolveInboxMessage(career, messageId, accept);
      if (!result.success) {
        setFeedbackMsg(result.messageAr);
        return;
      }
      commitCareer(result.state, { feedback: result.messageAr });
    },
    [career, commitCareer]
  );

  const handleAdvanceTime = useCallback(
    (mode: 'hour' | 'day' | 'matchday') => {
      sound.playUiClick();
      const result = advanceInGameTime(career, mode);
      commitCareer(result.state, { feedback: result.messageAr });
    },
    [career, commitCareer]
  );

  const handleCompleteAgendaSlot = useCallback(
    (slotId: string) => {
      sound.playUiClick();
      const result = completeAgendaSlot(career, slotId);
      if (!result.success) {
        setFeedbackMsg(result.messageAr);
        return;
      }
      commitCareer(result.state, { feedback: result.messageAr });
    },
    [career, commitCareer]
  );

  const handleUpdateSettings = useCallback(
    (patch: Partial<ExperienceSettings>) => {
      sound.playUiClick();
      const updated = updateExperienceSettings(career, patch);
      commitCareer(updated, {
        feedback: patch.theme
          ? patch.theme === 'light'
            ? 'تم التبديل إلى الوضع الفاتح بنجاح.'
            : 'تم التبديل إلى الوضع الداكن بنجاح.'
          : 'تم تحديث إعدادات الواقعية والتجربة بنجاح.',
      });
    },
    [career, commitCareer]
  );

  const handlePlayCupRound = useCallback(
    (cupId: DomesticCupId) => {
      sound.playUiClick();
      if(nextCalendarEvent(career)?.cupId!==cupId){setFeedbackMsg("هذه البطولة ليست الحدث القادم في التقويم.");return;}
      handleSimulateCareerMatch();
    },
    [career, handleSimulateCareerMatch]
  );

  // Match Modals Handlers
  const handleResumeMatch = useCallback(() => {
    sound.playUiClick();
    setPaused(false);
    engineRef.current?.setPaused(false);
  }, []);

  const handleSimulateRestOfMatch = useCallback(() => {
    sound.playUiClick();
    setPaused(false);
    engineRef.current?.setPaused(false);
    engineRef.current?.finishImmediately();
  }, []);

  const handleQuitMatchToHub = useCallback(() => {
    sound.playUiClick();
    setPaused(false);
    setMatchSummary(null);
    const wasQuick = activeMatch?.isQuickMatch;
    setActiveMatch(null);
    setScreen(wasQuick ? 'title' : 'hub');
  }, [activeMatch]);

  const handlePostMatchContinue = useCallback(() => {
    sound.playUiClick();
    const wasQuick = activeMatch?.isQuickMatch;
    const completedSeason = matchSummary?.seasonCompleted;
    setMatchSummary(null);
    setActiveMatch(null);
    setPaused(false);

    if (wasQuick) {
      setScreen('title');
      return;
    }

    setScreen('hub');
    if (completedSeason && seasonReady(career)) {
      setShowSeasonRecap(true);
    }
  }, [activeMatch, matchSummary, career]);

  const handleAdvanceSeason = useCallback(() => {
    sound.playUiClick();
    if (!seasonReady(career)) {setFeedbackMsg("أكمل المباريات المتبقية قبل إنهاء الموسم.");setShowSeasonRecap(false);return;}
    const nextSeason = advanceManagerSeason(career);
    if (!commitCareer(nextSeason, { feedback: isUnemployed(nextSeason) ? "انتهى العقد. انتقل إلى سوق العمل." : `انطلق الموسم ${nextSeason.season} بنجاح!` })) return;
    setShowSeasonRecap(false);
    setScreen('hub');
  }, [career, commitCareer]);

  // Live 3D Match Engine Controls Handlers
  const handleSetViewMode = useCallback((mode: MatchViewMode) => {
    sound.playUiClick();
    engineRef.current?.setViewMode(mode);
  }, []);

  const handleSetCameraPreset = useCallback((preset: CameraPreset) => {
    sound.playUiClick();
    engineRef.current?.setCameraPreset(preset);
  }, []);

  const handleSetWeather = useCallback((weather: WeatherPreset) => {
    sound.playUiClick();
    engineRef.current?.setWeather(weather);
  }, []);

  const handleSetQuality = useCallback((quality: QualityPreset) => {
    sound.playUiClick();
    engineRef.current?.setQuality(quality);
  }, []);

  const handleSetAssistMode = useCallback((mode: ControlAssistMode) => {
    sound.playUiClick();
    engineRef.current?.setAssistMode(mode);
  }, []);

  const handleLiveTactics = useCallback((patch: Partial<TacticalSetup>) => {
    sound.playUiClick();
    engineRef.current?.updateUserTactics(patch);
  }, []);

  const handleTriggerShout = useCallback((shout: TouchlineShoutId) => {
    sound.playUiClick();
    engineRef.current?.triggerShout(shout);
  }, []);

  const handleMakeSubstitution = useCallback((outPlayerId: string, benchSubId: string) => {
    sound.playUiClick();
    engineRef.current?.makeSubstitution(outPlayerId, benchSubId);
  }, []);

  const handleStartReplay = useCallback((useLastGoal = false) => {
    sound.playUiClick();
    engineRef.current?.startInstantReplay(useLastGoal);
  }, []);

  const handleStopReplay = useCallback(() => {
    sound.playUiClick();
    engineRef.current?.stopReplay();
  }, []);

  const handleSetReplaySpeed = useCallback((speed: number) => {
    sound.playUiClick();
    engineRef.current?.setReplaySpeed(speed);
  }, []);

  const handleToggleDebug = useCallback((patch: Partial<DebugOverlayOptions>) => {
    setDebugOpts((prev) => {
      const next = { ...prev, ...patch };
      engineRef.current?.setDebugOptions(next);
      return next;
    });
  }, []);

  const handleStepFrame = useCallback(() => {
    engineRef.current?.stepSingleFrame();
  }, []);

  const handleSwitchPlayer = useCallback(() => {
    engineRef.current?.switchPlayerNow();
  }, []);

  const handleVirtualMove = useCallback((x: number, z: number) => {
    engineRef.current?.setVirtualMove(x, z);
  }, []);

  const handleVirtualSprint = useCallback((active: boolean) => {
    engineRef.current?.setVirtualSprint(active);
  }, []);

  const handleVirtualStartShoot = useCallback(() => {
    engineRef.current?.startVirtualShoot();
  }, []);

  const handleVirtualReleaseShoot = useCallback(() => {
    engineRef.current?.releaseVirtualShoot();
  }, []);

  const handleVirtualAction = useCallback(
    (action: 'pass' | 'through' | 'cross' | 'tackle' | 'switch' | 'skill') => {
      engineRef.current?.triggerVirtualAction(action);
    },
    []
  );

  const handleMinimapNavigate = useCallback((normX: number, normZ: number) => {
    engineRef.current?.handleMinimapClick(normX, normZ);
  }, []);

  const handleNudgeCameraNav = useCallback((orbitDeltaDeg: number, zoomDelta: number) => {
    engineRef.current?.nudgeCameraNavigator(orbitDeltaDeg, zoomDelta);
  }, []);

  const handleResetCameraNav = useCallback(() => {
    engineRef.current?.resetCameraNavigator();
  }, []);

  const handleClearWaypoint = useCallback(() => {
    engineRef.current?.clearPitchWaypoint();
  }, []);

  const onPitchUserPlayers = engineRef.current
    ? engineRef.current.state.players.filter((p) => p.team === engineRef.current?.state.userTeam)
    : [];
  const userBench = engineRef.current ? engineRef.current.state.userBench : [];

  return (
    <div className="relative min-h-screen w-full bg-[var(--fcl-bg)]">
      {tabError && <div className="fixed top-12 left-2 right-2 z-[110] bg-slate-900 text-white p-3 rounded text-center" role="alert">{tabError}<button className="mx-2 underline" onClick={()=>window.location.reload()}>إعادة فتح اللعبة</button></div>}
      {!tabError && (!authReady || syncPending || (authUser && cloudError)) && <div className="fixed top-12 left-2 right-2 z-[100] bg-slate-900 text-white p-3 rounded text-center" role="status">{!authReady || syncPending ? 'جاري استرجاع المسيرة السحابية، يرجى الانتظار...' : cloudError}{cloudError && <button className="mx-2 underline" onClick={()=>void runSync()}>إعادة المزامنة</button>}{cloudError && /تعارض الحفظ/.test(cloudError) && <><button className="mx-2 underline" onClick={()=>{if(window.confirm("رفع النسخة المحلية مع حفظ نسخة احتياطية من السحابة؟"))void runSync("local");}}>اعتماد المحلية</button><button className="mx-2 underline" onClick={()=>{if(window.confirm("استرجاع السحابة مع حفظ نسخة احتياطية من المحلية؟"))void runSync("remote");}}>اعتماد السحابة</button></>}</div>}
      {authOpen && <AuthDialog onClose={()=>setAuthOpen(false)} />}
      {/* Isolated Full-Viewport 3D WebGL + Unified 2D Tactical Layer */}
      {canvasActive && (
        <div
          ref={viewportRef}
          data-testid="engine-3d-viewport"
           data-user-lineup={JSON.stringify(hud.userLineup??[])}
          className="fixed inset-0 z-10 overflow-hidden bg-[#07110C]"
        />
      )}

      {/* Title Screen */}
      {screen === 'title' && (
        <TitleScreen
          savedCareer={savedCareer}
          muted={muted}
          authUser={authUser}
          authBusy={authBusy}
          onContinueCareer={handleContinueCareer}
          onNewCareerWizard={handleOpenNewCareerWizard}
          onQuickMatch={handleQuickMatch}
          onToggleMute={handleToggleMute}
          onSignIn={() => {
            void handleSignIn();
          }}
          onSignOut={() => {
            void handleSignOut();
          }}
        />
      )}

      {/* 5-Step New Football Coach Career Setup Wizard */}
      {screen === 'setup' && (
        <CareerSetupWizard
          onCancel={() => {
            sound.playUiClick();
            setScreen(savedCareer ? 'hub' : 'title');
          }}
          onComplete={handleCompleteWizard}
        />
      )}

      {/* Manager Hub */}
      {screen === 'hub' && (
        <ManagerHub
          career={career}
          matchLogs={matchLogs}
          hallOfFame={hallOfFame}
          authUser={authUser}
          authBusy={authBusy}
          cloudError={cloudError}
          feedbackMsg={feedbackMsg}
          muted={muted}
          onDismissFeedback={() => {
            setFeedbackMsg(null);
            setCloudError(null);
          }}
          onPlayMatch3D={() => handlePlayCareerMatch("3d_play")}
          onPlayMatch2D={() => handlePlayCareerMatch("2d_tactical")}
          onSimulateMatch={handleSimulateCareerMatch}
          onOpenSeasonRecap={() => setShowSeasonRecap(true)}
          onUpdateTactics={handleUpdateTactics}
          onUpdateAdvancedTactics={handleUpdateAdvancedTactics}
          onSwapSlotPlayer={handleSwapSlotPlayer}
          onMoveSlotPosition={handleMoveSlotPosition}
          onAutoPickSquad={handleAutoPickSquad}
          onSavePreset={handleSavePreset}
          onLoadPreset={handleLoadPreset}
          onUndoTactics={handleUndoTactics}
          onRedoTactics={handleRedoTactics}
          onUpsertDevPlan={handleUpsertDevPlan}
          onRemoveDevPlan={handleRemoveDevPlan}
          onStartPositionTraining={handleStartPositionTraining}
          onCreateMentoringGroup={handleCreateMentoringGroup}
          onDeleteMentoringGroup={handleDeleteMentoringGroup}
          onSetWeeklyIntensity={handleSetWeeklyIntensity}
          onToggleStarter={handleToggleStarter}
          onRunTraining={handleRunTraining}
          onPromoteYouth={handlePromoteYouth}
          onBuyTarget={handleBuyTarget}
          onSellPlayer={handleSellPlayer}
          onTalkToPlayer={handleTalkToPlayer}
          onBoardRequest={handleBoardAction}
          onUpgradeStaff={handleStaffUpgrade}
          onAnswerPress={handlePressAnswer}
          onLifeAction={handlePersonalLifeAction}
          onUpdateDailySchedule={handleUpdateDailySchedule}
          onAcceptJob={handleAcceptJobOffer}
          onResignProfessional={() => commitCareer(endEmployment(career, "resigned"), {feedback:"تمت الاستقالة."})}
          onWaitForJob={() => commitCareer(waitForJob(career))}
          onRenewProfessionalContract={() => { const next = renewProfessionalContract(career); if (next !== career) commitCareer(next, {feedback: "تم تمديد العقد لموسم إضافي."}); }}
          onApplyQuickMod={handleApplyQuickMod}
          onResolveInbox={handleResolveInbox}
          onAdvanceTime={handleAdvanceTime}
          onCompleteAgendaSlot={handleCompleteAgendaSlot}
          onUpdateSettings={handleUpdateSettings}
          onPlayCupRound={handlePlayCupRound}
          onNewCareerWizard={handleOpenNewCareerWizard}
          onBackToTitle={() => {
            sound.playUiClick();
            setScreen('title');
          }}
          onToggleMute={handleToggleMute}
          onSignIn={() => {
            void handleSignIn();
          }}
          onSignOut={() => {
            void handleSignOut();
          }}
        />
      )}

      {/* Live 3D / Coach / 2D Match Broadcast HUD */}
      {screen === 'match' && activeMatch && !matchSummary && (
        <MatchHud
          homeClub={activeMatch.homeClub}
          awayClub={activeMatch.awayClub}
          hud={hud}
          muted={muted}
          paused={paused}
          debugOpts={debugOpts}
          onPitchUserPlayers={onPitchUserPlayers}
          userBench={userBench}
          staminaBarRef={staminaBarRef}
          staminaGhostRef={staminaGhostRef}
          chargeBarRef={chargeBarRef}
          minimapCanvasRef={minimapCanvasRef}
          onToggleMute={handleToggleMute}
          onPause={() => {
            setPaused(true);
            engineRef.current?.setPaused(true);
          }}
          onSetViewMode={handleSetViewMode}
          onSetCameraPreset={handleSetCameraPreset}
          onSetWeather={handleSetWeather}
          onSetQuality={handleSetQuality}
          onSetAssistMode={handleSetAssistMode}
          onUpdateTactics={handleLiveTactics}
          onTriggerShout={handleTriggerShout}
          onMakeSubstitution={handleMakeSubstitution}
          onStartReplay={handleStartReplay}
          onStopReplay={handleStopReplay}
          onSetReplaySpeed={handleSetReplaySpeed}
          onToggleDebug={handleToggleDebug}
          onStepFrame={handleStepFrame}
          onSwitchPlayer={handleSwitchPlayer}
          onVirtualMove={handleVirtualMove}
          onVirtualSprint={handleVirtualSprint}
          onVirtualStartShoot={handleVirtualStartShoot}
          onVirtualReleaseShoot={handleVirtualReleaseShoot}
          onVirtualAction={handleVirtualAction}
          onMinimapNavigate={handleMinimapNavigate}
          onNudgeCameraNav={handleNudgeCameraNav}
          onResetCameraNav={handleResetCameraNav}
          onClearWaypoint={handleClearWaypoint}
        />
      )}

      {/* Pause Modal */}
      {screen === 'match' && paused && activeMatch && !matchSummary && (
        <PauseModal
          homeClub={activeMatch.homeClub}
          awayClub={activeMatch.awayClub}
          homeGoals={hud.homeGoals}
          awayGoals={hud.awayGoals}
          clockMinute={hud.clockMinute}
          onResume={handleResumeMatch}
          onSimulateRest={handleSimulateRestOfMatch}
          onQuitToHub={handleQuitMatchToHub}
        />
      )}

      {/* Post-Match FM Analysis Modal */}
      {matchSummary && (
        <PostMatchModal
          summary={matchSummary}
          isQuickMatch={Boolean(activeMatch?.isQuickMatch)}
          onContinue={handlePostMatchContinue}
          onReplayQuick={activeMatch?.isQuickMatch ? handleQuickMatch : undefined}
        />
      )}

      {/* End-of-Season Trophy & Promotion Modal */}
      {showSeasonRecap && career.pendingSeasonRecap && seasonReady(career) && (
        <SeasonRecapModal
          recap={career.pendingSeasonRecap}
          onNextSeason={handleAdvanceSeason}
        />
      )}
    </div>
  );
}
