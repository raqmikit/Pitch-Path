import { nextCalendarEvent, currentCalendarDate, seasonReady } from "../game/unifiedCalendarEngine";
import { isUnemployed, professionalCareer } from '../game/professionalCareer';
import { ProfessionalCareerPanel } from './tabs/ProfessionalCareerPanel';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AdvancedTacticsState,
  DailySchedule,
  DevelopmentPlanTemplateId,
  DomesticCupId,
  ExperienceSettings,
  ManagerCareerState,
  PlayerRole,
  StaffState,
  TacticalRoleId,
  TacticalSetup,
  TrainingDrillDef,
  TransferDealType,
} from '../types/career';
import { getLeagueById, getWorldClubById } from '../data/worldDatabase';
import {
  DAY_NAMES_AR,
  DEFAULT_CLOCK,
  DEFAULT_EXPERIENCE_SETTINGS,
  GlobalSearchResult,
  searchWorldEntities,
} from '../game/managerEngine';
import { CloudMatchLog, HallOfFameEntry } from '../lib/careerCloudService';
import { ClubCrest } from './ClubCrest';
import { DashboardTab } from './tabs/DashboardTab';
import { InboxTab } from './tabs/InboxTab';
import { AgendaTab } from './tabs/AgendaTab';
import { SquadTacticsTab } from './tabs/SquadTacticsTab';
import { DevelopmentTab } from './tabs/DevelopmentTab';
import { AnalyticsHubTab } from './tabs/AnalyticsHubTab';
import { TransfersTab } from './tabs/TransfersTab';
import { CompetitionHub } from './tabs/CompetitionHub';
import { BoardAdminTab } from './tabs/BoardAdminTab';
import { PersonalLifeTab } from './tabs/PersonalLifeTab';
import { WorldDatabaseTab } from './tabs/WorldDatabaseTab';
import { SettingsTab } from './tabs/SettingsTab';
import {
  LayoutDashboard,
  Mail,
  CalendarClock,
  Users,
  BarChart3,
  ArrowLeftRight,
  Trophy,
  Building2,
  UserCircle2,
  Globe2,
  Sliders,
  Search,
  FastForward,
  Menu,
  X,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  TrendingUp,
} from 'lucide-react';

export type HubTabId =
  | 'dashboard'
  | 'inbox'
  | 'agenda'
  | 'squad'
  | 'development'
  | 'analytics'
  | 'transfers'
  | 'league'
  | 'board'
  | 'life'
  | 'database'
  | 'settings';

interface ManagerHubProps {
  career: ManagerCareerState;
  matchLogs: CloudMatchLog[];
  hallOfFame: HallOfFameEntry[];
  authUser: { uid: string; displayName: string | null; email: string | null } | null;
  authBusy: boolean;
  cloudError: string | null;
  feedbackMsg: string | null;
  muted: boolean;
  onDismissFeedback: () => void;
  onPlayMatch3D: () => void;
  onPlayMatch2D: () => void;
  onSimulateMatch: () => void;
  onOpenSeasonRecap: () => void;
  onUpdateTactics: (patch: Partial<TacticalSetup>) => void;
  onUpdateAdvancedTactics: (patch: Partial<AdvancedTacticsState>, tacticsPatch?: Partial<TacticalSetup>) => void;
  onSwapSlotPlayer: (slotIndex: number, playerId: string) => void;
  onMoveSlotPosition: (slotIndex: number, x: number, y: number) => void;
  onAutoPickSquad: (strategy: 'best' | 'rotate' | 'youth') => void;
  onSavePreset: (nameAr: string) => void;
  onLoadPreset: (presetId: string) => void;
  onUndoTactics: () => void;
  onRedoTactics: () => void;
  onUpsertDevPlan: (input: {
    playerId: string;
    templateId: DevelopmentPlanTemplateId;
    targetRoleId?: TacticalRoleId;
    timeframeMonths: 1 | 3 | 6 | 12 | 24;
    intensity: 'light' | 'medium' | 'high';
  }) => void;
  onRemoveDevPlan: (playerId: string) => void;
  onStartPositionTraining: (
    playerId: string,
    targetRole: PlayerRole,
    targetTacticalRoleId: TacticalRoleId
  ) => void;
  onCreateMentoringGroup: (mentorId: string, menteeIds: string[], focusAr: string) => void;
  onDeleteMentoringGroup: (groupId: string) => void;
  onSetWeeklyIntensity: (intensity: 'recovery' | 'balanced' | 'intense') => void;
  onToggleStarter: (playerId: string) => void;
  onRunTraining: (drillId: TrainingDrillDef['id']) => void;
  onPromoteYouth: () => void;
  onBuyTarget: (targetId: string, dealType: TransferDealType) => void;
  onSellPlayer: (playerId: string) => void;
  onTalkToPlayer: (playerId: string, topic: 'praise' | 'promise' | 'discipline') => void;
  onBoardRequest: (action: 'extra_budget' | 'upgrade_training' | 'upgrade_academy') => void;
  onUpgradeStaff: (role: keyof StaffState) => void;
  onAnswerPress: (optionIdx: number) => void;
  onLifeAction: (
    action: 'family_rest' | 'upgrade_housing' | 'upgrade_car' | 'study_license' | 'learn_language'
  ) => void;
  onUpdateDailySchedule: (schedule: DailySchedule) => void;
  onAcceptJob: (offerId: string) => void;
  onRenewProfessionalContract: () => void;
  onResignProfessional: () => void;
  onWaitForJob: () => void;
  onApplyQuickMod: (patch: { bonusBudget?: number; bonusReputation?: number }) => void;
  onResolveInbox: (messageId: string, accept: boolean) => void;
  onAdvanceTime: (mode: 'hour' | 'day' | 'matchday') => void;
  onCompleteAgendaSlot: (slotId: string) => void;
  onUpdateSettings: (patch: Partial<ExperienceSettings>) => void;
  onPlayCupRound: (cupId: DomesticCupId) => void;
  onNewCareerWizard: () => void;
  onBackToTitle: () => void;
  onToggleMute: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{
  id: HubTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'الرئيسية', icon: LayoutDashboard },
  { id: 'inbox', label: 'البريد والرسائل', icon: Mail },
  { id: 'agenda', label: 'الأجندة واليوم', icon: CalendarClock },
  { id: 'squad', label: 'الفريق والتكتيك', icon: Users },
  { id: 'development', label: 'تطوير اللاعبين', icon: TrendingUp },
  { id: 'analytics', label: 'مركز التحليل', icon: BarChart3 },
  { id: 'transfers', label: 'سوق الانتقالات', icon: ArrowLeftRight },
  { id: 'league', label: 'المسابقات', icon: Trophy },
  { id: 'board', label: 'الإدارة والمالية', icon: Building2 },
  { id: 'life', label: 'حياة المدرب', icon: UserCircle2 },
  { id: 'database', label: 'موسوعة العالم', icon: Globe2 },
  { id: 'settings', label: 'الإعدادات والواقعية', icon: Sliders },
];

export const ManagerHub: React.FC<ManagerHubProps> = ({
  career,
  matchLogs,
  hallOfFame,
  authUser,
  authBusy,
  cloudError,
  feedbackMsg,
  muted,
  onDismissFeedback,
  onPlayMatch3D,
  onPlayMatch2D,
  onSimulateMatch,
  onOpenSeasonRecap,
  onUpdateTactics,
  onUpdateAdvancedTactics,
  onSwapSlotPlayer,
  onMoveSlotPosition,
  onAutoPickSquad,
  onSavePreset,
  onLoadPreset,
  onUndoTactics,
  onRedoTactics,
  onUpsertDevPlan,
  onRemoveDevPlan,
  onStartPositionTraining,
  onCreateMentoringGroup,
  onDeleteMentoringGroup,
  onSetWeeklyIntensity,
  onToggleStarter,
  onRunTraining,
  onPromoteYouth,
  onBuyTarget,
  onSellPlayer,
  onTalkToPlayer,
  onBoardRequest,
  onUpgradeStaff,
  onAnswerPress,
  onLifeAction,
  onUpdateDailySchedule,
  onAcceptJob,
  onRenewProfessionalContract,
  onResignProfessional,
  onWaitForJob,
  onApplyQuickMod,
  onResolveInbox,
  onAdvanceTime,
  onCompleteAgendaSlot,
  onUpdateSettings,
  onPlayCupRound,
  onNewCareerWizard,
  onBackToTitle,
  onToggleMute,
  onSignIn,
  onSignOut,
}) => {
  const [activeTab, setActiveTab] = useState<HubTabId>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuTrigger = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const [globalQuery, setGlobalQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [squadSearchSeed, setSquadSearchSeed] = useState('');
  const [transferSearchSeed, setTransferSearchSeed] = useState('');

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    drawerRef.current?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
      if (event.key !== 'Tab') return;
      const items = Array.from(drawerRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input, a[href]') ?? []);
      const first = items[0], last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    const desktop = window.matchMedia('(min-width: 1024px)');
    const onResize = () => { if (desktop.matches) setMobileMenuOpen(false); };
    desktop.addEventListener('change', onResize);
    document.addEventListener('keydown', onKey);
    return () => { document.body.style.overflow = previous; document.removeEventListener('keydown', onKey); desktop.removeEventListener('change', onResize); menuTrigger.current?.focus(); };
  }, [mobileMenuOpen]);

  const club = getWorldClubById(career.clubId);
  const league = getLeagueById(career.leagueId);
  const clock = career.board.clock ?? DEFAULT_CLOCK;
  const settings = career.board.experienceSettings ?? DEFAULT_EXPERIENCE_SETTINGS;
  const unreadCount = (career.board.inbox ?? []).filter((m) => !m.read).length;

  const searchResults = useMemo(
    () => searchWorldEntities(career, globalQuery),
    [career, globalQuery]
  );

  const handleSelectSearchResult = (item: GlobalSearchResult) => {
    setGlobalQuery('');
    setSearchFocused(false);
    if (item.type === 'squad') {
      setSquadSearchSeed(item.titleAr);
      setActiveTab('squad');
    } else if (item.type === 'transfer') {
      setTransferSearchSeed(item.titleAr);
      setActiveTab('transfers');
    } else {
      setActiveTab('database');
    }
  };

  const handleSelectTab = (tab: HubTabId) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({top:0,behavior:'instant'});
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[var(--fcl-surface)] border-l border-[var(--fcl-border)]">
      {/* Club Identity Header */}
      <div className="h-16 px-4 flex items-center justify-between gap-2.5 border-b border-[var(--fcl-border)] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <ClubCrest club={club} size={34} />
          <div className="min-w-0">
            <div className="font-display font-bold text-sm text-[var(--fcl-text)] truncate">
              {club.name}
            </div>
            <div className="text-[11px] text-[var(--fcl-muted)] truncate">
              {league.nameAr} · م{career.season} ج{career.currentRound}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="إغلاق القائمة الجانبية"
          className="lg:hidden p-1.5 rounded-lg text-[var(--fcl-muted)] hover:text-[var(--fcl-text)] cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Coach Mini Summary */}
      <div className="px-4 py-3 border-b border-[var(--fcl-border)] bg-[var(--fcl-card)]/45">
        <div className="text-xs font-bold text-[var(--fcl-text)] truncate">
          {career.coach.firstName} {career.coach.lastName}
        </div>
        <div className="mt-0.5 flex items-center justify-between text-[11px] text-[var(--fcl-muted)]">
          <span className="truncate">{career.coach.license}</span>
          <span className="font-mono-tabular font-bold text-[#F59E0B] shrink-0">
            سمعة {career.coach.reputation}
          </span>
        </div>
      </div>

      {/* Navigation Items */}
      <nav aria-label="أقسام مكتب المدرب" className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              aria-current={active ? "page" : undefined}
              className={`w-full h-10 px-3 rounded-lg flex items-center justify-between gap-2.5 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#10B981]/16 text-[#10B981] border border-[#10B981]/35'
                  : 'text-[var(--fcl-muted)] hover:text-[var(--fcl-text)] hover:bg-[var(--fcl-card)]/60 border border-transparent'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'inbox' && unreadCount > 0 && (
                <span className="font-mono-tabular text-[11px] font-extrabold text-[#EF4444]">
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Utility Actions */}
      <div className="p-3 border-t border-[var(--fcl-border)] space-y-2 shrink-0">
        <button
          type="button"
          onClick={onNewCareerWizard}
          className="w-full h-9 rounded-lg bg-[var(--fcl-card)] hover:bg-[var(--fcl-elevated)] border border-[var(--fcl-border)] text-xs font-bold text-[var(--fcl-text)] whitespace-nowrap cursor-pointer"
        >
          مسيرة جديدة
        </button>
        <button
          type="button"
          onClick={onBackToTitle}
          className="w-full h-9 rounded-lg bg-transparent hover:bg-[var(--fcl-card)] border border-[var(--fcl-border)] text-xs font-semibold text-[var(--fcl-muted)] hover:text-[var(--fcl-text)] whitespace-nowrap cursor-pointer"
        >
          العودة للقائمة الرئيسية
        </button>
      </div>
    </div>
  );

  if(isUnemployed(career)) return <main dir="rtl" className="pp-job-screen min-h-screen p-6 space-y-4 bg-[var(--fcl-bg)] text-[var(--fcl-text)]">
    <h1 className="text-xl font-bold">سوق عمل المدربين — بدون نادٍ</h1>
    <p>أسابيع البحث: {professionalCareer(career).employment?.weeksSearching ?? 0}</p>
    <button onClick={onWaitForJob}>انتظار أسبوع</button>
    {career.jobOffers.filter(o=>o.type==='club').map(o=><div key={o.id} className="border rounded p-3"><p>{o.titleAr} · {o.salaryWeekly.toLocaleString()} / أسبوع</p><button disabled={career.coach.reputation<o.reputationRequired} onClick={()=>onAcceptJob(o.id)}>قبول العرض</button></div>)}
    <ProfessionalCareerPanel career={career} onRenew={onRenewProfessionalContract} onResign={onResignProfessional}/>
    <button onClick={onBackToTitle}>القائمة الرئيسية</button>
  </main>;
  return (
    <div dir="rtl" className="pp-workspace pp-game-shell min-h-screen bg-[var(--fcl-bg)] text-[var(--fcl-text)] flex">
      {/* Desktop Right Sidebar (RTL first flex child appears on the right) */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div ref={drawerRef} role="dialog" aria-modal="true" aria-label="قائمة التنقل" className="pp-drawer w-72 max-w-[86vw] h-full shadow-2xl">{sidebarContent}</div>
          <button
            type="button"
            aria-label="إغلاق الخلفية"
            tabIndex={-1}
            onClick={() => setMobileMenuOpen(false)}
            className="flex-1 bg-black/60 backdrop-blur-xs"
          />
        </div>
      )}

      {/* Main Workspace Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Command Bar */}
        <header className="pp-command sticky top-0 z-20 h-16 bg-[var(--fcl-surface)]/95 backdrop-blur-md border-b border-[var(--fcl-border)] px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Mobile Menu + Live Global Search */}
          <div className="flex items-center gap-2.5 flex-1 min-w-0 max-w-md">
            <button
              type="button"
              ref={menuTrigger}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(true)}
              aria-label="فتح القائمة"
              className="lg:hidden h-9 w-9 rounded-lg bg-[var(--fcl-card)] border border-[var(--fcl-border)] flex items-center justify-center text-[var(--fcl-text)] shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setSearchFocused(false); }} className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[var(--fcl-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                aria-label="بحث شامل عن لاعب أو نادي أو دوري"
                placeholder="ابحث عن لاعب، نادي، أو دوري..."
                value={globalQuery}
                onFocus={() => setSearchFocused(true)}
                onKeyDown={(e) => { if (e.key === "Escape") setSearchFocused(false); }}
                onChange={(e) => setGlobalQuery(e.target.value)}
                className="w-full h-9 pr-9 pl-3 rounded-lg bg-[var(--fcl-card)] border border-[var(--fcl-border)] text-xs text-[var(--fcl-text)] placeholder:text-[var(--fcl-muted)] focus:border-[#10B981]"
              />

              {searchFocused && globalQuery.trim().length >= 2 && (
                <div className="absolute right-0 left-0 top-11 z-40 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] shadow-2xl overflow-hidden divide-y divide-[var(--fcl-border)]">
                  {searchResults.length === 0 ? (
                    <div className="px-3.5 py-3 text-xs text-[var(--fcl-muted)]">
                      لا توجد نتائج مطابقة لـ «{globalQuery}».
                    </div>
                  ) : (
                    searchResults.map((res) => (
                      <button
                        key={`${res.type}-${res.id}`}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSelectSearchResult(res)}
                        className="w-full text-right px-3.5 py-2.5 hover:bg-[var(--fcl-elevated)] transition-colors cursor-pointer"
                      >
                        <div className="text-xs font-bold text-[var(--fcl-text)]">{res.titleAr}</div>
                        <div className="text-[11px] text-[var(--fcl-muted)]">{res.subtitleAr}</div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Live Clock + Time Advance + Utility Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectTab('agenda')}
              className="hidden xl:inline-flex items-center gap-2 h-9 px-3 rounded-lg bg-[var(--fcl-card)] border border-[var(--fcl-border)] text-xs whitespace-nowrap cursor-pointer"
            >
              <span className="font-bold text-[var(--fcl-text)]">
                {DAY_NAMES_AR[clock.dayIndex] ?? DAY_NAMES_AR[0]}
              </span>
              <span className="font-mono-tabular font-bold text-[#10B981]">
                {String(clock.hour).padStart(2, '0')}:00
              </span>
              <span className="text-[var(--fcl-muted)] font-mono-tabular">{clock.tempC}°C</span>
            </button>

            <button
              type="button"
              onClick={() => { const event=nextCalendarEvent(career); if(!event){if(seasonReady(career))onOpenSeasonRecap();else if(career.pendingSeasonRecap)onAdvanceTime("matchday");return;} if(currentCalendarDate(career)>event.date || (currentCalendarDate(career)===event.date && clock.hour>=17))onSimulateMatch();else onAdvanceTime('matchday'); }}
              aria-label="متابعة" className="pp-advance h-9 px-3 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#05120B] text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>متابعة</span>
            </button>

            <button
              type="button"
              aria-label={settings.theme === 'dark' ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن'}
              onClick={() =>
                onUpdateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })
              }
              className="h-9 w-9 rounded-lg bg-[var(--fcl-card)] hover:bg-[var(--fcl-elevated)] border border-[var(--fcl-border)] flex items-center justify-center text-[var(--fcl-text)] cursor-pointer"
            >
              {settings.theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
              className="h-9 w-9 rounded-lg bg-[var(--fcl-card)] hover:bg-[var(--fcl-elevated)] border border-[var(--fcl-border)] flex items-center justify-center text-[var(--fcl-text)] cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {authUser ? (
              <div className="flex items-center gap-2">
                <span className="hidden md:inline text-xs text-[var(--fcl-muted)] max-w-[100px] truncate">
                  {authUser.displayName ?? authUser.email ?? 'مدرب'}
                </span>
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={onSignOut}
                  className="h-9 px-3 rounded-lg bg-[var(--fcl-card)] hover:bg-[var(--fcl-elevated)] border border-[var(--fcl-border)] text-xs font-semibold text-[var(--fcl-text)] whitespace-nowrap cursor-pointer"
                >
                  خروج
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignIn}
                className="h-9 px-3 rounded-lg bg-[#10B981]/16 hover:bg-[#10B981]/25 border border-[#10B981]/35 text-xs font-bold text-[#10B981] whitespace-nowrap cursor-pointer"
              >
                تسجيل الدخول
              </button>
            )}
          </div>
        </header>

        {/* Feedback / Cloud Notice Strip */}
        {(feedbackMsg || cloudError) && (
          <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 pt-4">
            <div
              role="status"
              className={`flex items-center justify-between gap-3 rounded-lg px-4 py-2.5 text-xs sm:text-sm font-medium border ${
                cloudError
                  ? 'bg-[#EF4444]/12 border-[#EF4444]/35 text-[#EF4444]'
                  : 'bg-[#10B981]/12 border-[#10B981]/35 text-[#10B981]'
              }`}
            >
              <span>{cloudError ?? feedbackMsg}</span>
              <button
                type="button"
                onClick={onDismissFeedback}
                className="text-xs font-bold underline underline-offset-2 shrink-0 cursor-pointer"
              >
                إغلاق
              </button>
            </div>
          </div>
        )}

        {/* Active Section Content */}
        <main id="pp-main" className="pp-main flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6">
          <section className="pp-section-heading" aria-label="القسم الحالي">
            <div><p className="pp-eyebrow">PITCH PATH / مكتب المدرب</p><h1>{NAV_ITEMS.find(item => item.id === activeTab)?.label}</h1></div>
            <span className="pp-season">الموسم {career.season} · الجولة {career.currentRound}</span>
          </section>
          {activeTab === 'dashboard' && (
            <DashboardTab
              career={career}
              matchLogs={matchLogs}
              authUser={authUser}
              onPlayMatch3D={onPlayMatch3D}
              onPlayMatch2D={onPlayMatch2D}
              onSimulateMatch={onSimulateMatch}
              onAdvanceTime={onAdvanceTime}
              onOpenSeasonRecap={onOpenSeasonRecap}
              onGoToTab={handleSelectTab}
              onSignIn={onSignIn}
            />
          )}

          {activeTab === 'inbox' && (
            <InboxTab career={career} onResolveMessage={onResolveInbox} />
          )}

          {activeTab === 'agenda' && (
            <AgendaTab
              career={career}
              onAdvanceTime={onAdvanceTime}
              onCompleteSlot={onCompleteAgendaSlot}
              onPlayMatch2D={onPlayMatch2D}
              onPlayMatch3D={onPlayMatch3D}
              onSimulateMatch={onSimulateMatch}
            />
          )}

          {activeTab === 'squad' && (
            <SquadTacticsTab
              career={career}
              initialSearch={squadSearchSeed}
              onUpdateTactics={onUpdateTactics}
              onUpdateAdvancedTactics={onUpdateAdvancedTactics}
              onSwapSlotPlayer={onSwapSlotPlayer}
              onMoveSlotPosition={onMoveSlotPosition}
              onAutoPickSquad={onAutoPickSquad}
              onSavePreset={onSavePreset}
              onLoadPreset={onLoadPreset}
              onUndoTactics={onUndoTactics}
              onRedoTactics={onRedoTactics}
              onToggleStarter={onToggleStarter}
              onRunTraining={onRunTraining}
              onPromoteYouth={onPromoteYouth}
              onSellPlayer={onSellPlayer}
              onTalkToPlayer={onTalkToPlayer}
            />
          )}

          {activeTab === 'development' && (
            <DevelopmentTab
              career={career}
              onUpsertPlan={onUpsertDevPlan}
              onRemovePlan={onRemoveDevPlan}
              onStartPositionTraining={onStartPositionTraining}
              onCreateMentoringGroup={onCreateMentoringGroup}
              onDeleteMentoringGroup={onDeleteMentoringGroup}
              onSetWeeklyIntensity={onSetWeeklyIntensity}
            />
          )}

          {activeTab === 'analytics' && <AnalyticsHubTab career={career} onGoToTab={handleSelectTab} />}

          {activeTab === 'transfers' && (
            <TransfersTab
              career={career}
              initialSearch={transferSearchSeed}
              onBuyTarget={onBuyTarget}
            />
          )}

          {activeTab === 'league' && (
            <CompetitionHub
              career={career}
              hallOfFame={hallOfFame}
              authUser={authUser}
              onSignIn={onSignIn}
              onPlayCupRound={onPlayCupRound}
              onAdvanceTime={onAdvanceTime}
              onPlayMatch2D={onPlayMatch2D}
              onPlayMatch3D={onPlayMatch3D}
              onSimulateMatch={onSimulateMatch}
            />
          )}

          {activeTab === 'board' && (
            <BoardAdminTab
              career={career}
              onBoardRequest={onBoardRequest}
              onUpgradeStaff={onUpgradeStaff}
              onAnswerPress={onAnswerPress}
            />
          )}

          {activeTab === 'life' && (
            <>
            <ProfessionalCareerPanel career={career} onRenew={onRenewProfessionalContract} onResign={onResignProfessional} />
            <PersonalLifeTab
              career={career}
              onLifeAction={onLifeAction}
              onAcceptJob={onAcceptJob}
              onUpdateDailySchedule={onUpdateDailySchedule}
            />
            </>
          )}

          {activeTab === 'database' && (
            <WorldDatabaseTab career={career} onApplyQuickMod={onApplyQuickMod} />
          )}

          {activeTab === 'settings' && (
            <SettingsTab career={career} onUpdateSettings={onUpdateSettings} />
          )}
        </main>
        <nav className="pp-mobile-nav lg:hidden" aria-label="التنقل السريع">
          {NAV_ITEMS.filter(item => ['dashboard','inbox','squad','agenda'].includes(item.id)).map(item => <button key={item.id} type="button" aria-label={item.label} aria-current={activeTab === item.id ? 'page' : undefined} onClick={() => handleSelectTab(item.id)}><item.icon className="w-5 h-5"/><span aria-hidden="true">{{dashboard:"الرئيسية",inbox:"البريد",squad:"الفريق",agenda:"الأجندة"}[item.id as "dashboard"|"inbox"|"squad"|"agenda"]}</span>{item.id === 'inbox' && unreadCount > 0 && <b>{unreadCount}</b>}</button>)}
          <button type="button" aria-label="المزيد" onClick={() => setMobileMenuOpen(true)} aria-expanded={mobileMenuOpen}><Menu className="w-5 h-5"/><span>المزيد</span></button>
        </nav>
      </div>
    </div>
  );
};
