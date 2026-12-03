import React from 'react';
import { nextCalendarEvent, seasonReady } from '../../game/unifiedCalendarEngine';
import { ManagerCareerState } from '../../types/career';
import { getCountryById, getLeagueById, getWorldClubById } from '../../data/worldDatabase';
import {
  getCupStageLabelAr,
  computeAverageStamina,
  computeSquadOverall,
  formatMoneyAr,
  sortLeagueTable,
} from '../../game/managerEngine';
import { CloudMatchLog } from '../../lib/careerCloudService';
import { GamePlayerCard } from '../GamePlayerCard';
import { reviewMatchLineup } from '../../game/preMatchLineup';
import { Trophy, Users, ArrowLeftRight, Building2, CalendarDays, Dumbbell } from 'lucide-react';
import { ClubCrest } from '../ClubCrest';
import { HubTabId } from '../ManagerHub';

interface DashboardTabProps {
  career: ManagerCareerState;
  matchLogs: CloudMatchLog[];
  authUser: { uid: string; displayName: string | null } | null;
  onPlayMatch3D?: () => void;
  onPlayMatch2D: () => void;
  onSimulateMatch: () => void;
  onAdvanceTime: (mode:"matchday")=>void;
  onOpenSeasonRecap: () => void;
  onGoToTab: (tab: HubTabId) => void;
  onSignIn: () => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  career,
  matchLogs,
  authUser,
  onPlayMatch3D,
  onPlayMatch2D,
  onSimulateMatch,
  onAdvanceTime,
  onOpenSeasonRecap,
  onGoToTab,
  onSignIn,
}) => {
  const handleStartLiveMatch = onPlayMatch3D ?? onPlayMatch2D;
  void handleStartLiveMatch;
  const club = getWorldClubById(career.clubId);
  const league = getLeagueById(career.leagueId);
  const country = getCountryById(career.countryId);
  const nextFixture = nextCalendarEvent(career);
  const clock=career.board.clock;const ready=!!nextFixture&&!!clock&&(clock.date>nextFixture.date||clock.date===nextFixture.date&&clock.hour>=nextFixture.kickoffHour);
  const sorted = sortLeagueTable(career.table,career.countryId,career.fixtures);
  const myRank = Math.max(1, sorted.findIndex((r) => r.clubId === career.clubId) + 1);
  const squadOvr = computeSquadOverall(career.squad);
  const avgStamina = computeAverageStamina(career.squad);
  const unreadInbox = (career.board.inbox ?? []).filter((m) => !m.read).length;

  const homeClub = nextFixture ? getWorldClubById(nextFixture.homeClubId) : null;
  const awayClub = nextFixture ? getWorldClubById(nextFixture.awayClubId) : null;

  const review=reviewMatchLineup(career);
  const captain=career.squad.find(p=>p.id===review.advanced.captainId)??career.squad[0];
  const cards=[{id:'squad',title:'الفريق والتكتيك',sub:review.filled+'/11 · جاهزية '+avgStamina+'%',Icon:Users},{id:'league',title:'المسابقات',sub:league.nameAr+' · #'+myRank,Icon:Trophy},{id:'transfers',title:'الانتقالات',sub:formatMoneyAr(career.board.transferBudget),Icon:ArrowLeftRight},{id:'board',title:'النادي والمرافق',sub:club.stadium,Icon:Building2},{id:'agenda',title:'الأجندة',sub:nextFixture?.date??'لا أحداث قادمة',Icon:CalendarDays},{id:'development',title:'تطوير اللاعبين',sub:'مركز التدريب '+career.board.trainingFacilityLevel+'/5',Icon:Dumbbell}] as const;
  return (
    <div className="pp-game-dashboard grid grid-cols-1 lg:grid-cols-12 gap-6">
      <section data-testid="game-launcher" className="pp-launcher lg:col-span-12">
        {cards.map(({id,title,sub,Icon})=><button key={id} type="button" aria-label={'فتح '+title} onClick={()=>onGoToTab(id)} className={'pp-game-tile pp-tile-'+id}><Icon aria-hidden="true"/><span><strong>{title}</strong><small>{sub}</small></span>{id==='squad'&&captain&&<GamePlayerCard player={captain} rating={career.board.experienceSettings?.hideExactAttributes?`${Math.max(45,captain.ca-2)}–${Math.min(99,captain.ca+2)}`:String(captain.ca)} fitness={captain.stamina} primaryColor={club.primaryColor} secondaryColor={club.secondaryColor}/>}</button>)}
      </section>
      {/* Main Column */}
      <div className="lg:col-span-8 space-y-6">
        {/* Next Match / Season Recap Card */}
        <section
          aria-label="المباراة القادمة"
          className="pp-match-hero rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 sm:p-6"
        >
          {career.pendingSeasonRecap && seasonReady(career) ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-[#F59E0B]">
                  انتهى الموسم {career.season} · {league.nameAr}
                </div>
                <h2 className="mt-1 font-display font-bold text-2xl text-[var(--fcl-text)]">
                  تقرير نهاية الموسم جاهز للاطلاع
                </h2>
                <p className="mt-1 text-sm text-[var(--fcl-muted)]">
                  أنهيت الدوري في المركز #{career.pendingSeasonRecap.finalRank} برصيد{' '}
                  {career.pendingSeasonRecap.points} نقطة.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenSeasonRecap}
                className="h-11 px-6 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#05120B] font-bold text-sm cursor-pointer whitespace-nowrap"
              >
                عرض حصيلة الموسم
              </button>
            </div>
          ) : nextFixture && homeClub && awayClub ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--fcl-muted)]">
                <span className="font-bold text-[#10B981]">
                  الحدث القادم · الجولة {nextFixture.round} · {nextFixture.date}
                </span>
                <span>
                  {nextFixture.competitionName} · ملعب {homeClub.stadium}
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 sm:gap-6 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] px-4 py-5">
                <div className="flex flex-col sm:flex-row items-center gap-3 min-w-0 flex-1">
                  <ClubCrest club={homeClub} size={50} />
                  <div className="text-center sm:text-right min-w-0">
                    <div className="font-display font-bold text-base sm:text-lg text-[var(--fcl-text)] truncate">
                      {homeClub.name}
                    </div>
                    <div className="text-xs text-[var(--fcl-muted)]">
                      المضيف · قوة {homeClub.id === career.clubId ? squadOvr : homeClub.strength}
                    </div>
                  </div>
                </div>

                <div className="text-center shrink-0 px-2">
                  <div className="font-mono-tabular font-extrabold text-xl text-[#10B981]">VS</div>
                  <div className="text-[11px] text-[var(--fcl-muted)] mt-0.5">
                    خطة {career.tactics.formation}
                  </div>
                </div>

                <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 min-w-0 flex-1">
                  <div className="text-center sm:text-left min-w-0">
                    <div className="font-display font-bold text-base sm:text-lg text-[var(--fcl-text)] truncate">
                      {awayClub.name}
                    </div>
                    <div className="text-xs text-[var(--fcl-muted)]">
                      الضيف · قوة {awayClub.id === career.clubId ? squadOvr : awayClub.strength}
                    </div>
                  </div>
                  <ClubCrest club={awayClub} size={50} />
                </div>
              </div>

              {(nextFixture.homeClubId===career.clubId||nextFixture.awayClubId===career.clubId)&&<div className="pp-preview-lineup" data-testid="match-lineup-preview"><div><h3>التشكيلة المعتمدة · {career.tactics.formation}</h3><div className="pp-preview-pitch" aria-label="تشكيلة ناديك">{review.advanced.slots.map((s,i)=>{const p=career.squad.find(x=>x.id===s.playerId);const tpl=review.meta.slots[i];return <span key={i} className="pp-preview-token" style={{left:(s.customX??tpl.x)+'%',top:(s.customY??tpl.y)+'%'}} title={p?.name??'شاغر'}>{p?.shirtNumber??'+'}</span>;})}</div></div><div className="pp-preview-opponent"><ClubCrest club={nextFixture.homeClubId===career.clubId?awayClub:homeClub} size={56}/><strong>{nextFixture.homeClubId===career.clubId?awayClub.name:homeClub.name}</strong><small>تشكيلة الخصم غير معلنة قبل المحاكاة</small></div><button type="button" onClick={()=>onGoToTab('squad')} className="pp-preview-action">مراجعة التشكيلة · {review.filled}/11</button><button type="button" data-testid="open-match-preparation" onClick={()=>onGoToTab('analytics')} className="pp-preview-action">فتح مركز التحضير للمباراة</button></div>}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-[var(--fcl-muted)]">
                  جاهزية التشكيلة:{' '}
                  <strong className="text-[var(--fcl-text)] font-mono-tabular">{avgStamina}%</strong> ·{' '}
                  {career.trainedThisRound ? 'تمت حصة التدريب لهذا الأسبوع' : 'التدريب الأسبوعي متاح في صفحة الفريق'}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {!ready?<button type="button" onClick={()=>onAdvanceTime("matchday")} className="h-11 px-5 rounded-lg bg-[#10B981] font-bold text-[#05120B]">التقدم إلى موعد المباراة</button>:<>
                  <button
                    type="button"
                    onClick={onSimulateMatch}
                    className="h-11 px-5 rounded-lg bg-[var(--fcl-surface)] hover:bg-[var(--fcl-elevated)] border border-[var(--fcl-border)] text-[var(--fcl-text)] font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    محاكاة تكتيكية فورية
                  </button>
                  {(nextFixture.homeClubId===career.clubId||nextFixture.awayClubId===career.clubId) && (
                    <button type="button" onClick={handleStartLiveMatch} className="h-11 px-5 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] font-bold text-sm">قيادة المباراة 3D</button>
                  )}
                  {(nextFixture.homeClubId===career.clubId||nextFixture.awayClubId===career.clubId) && <button
                    type="button"
                    onClick={onPlayMatch2D}
                    className="h-11 px-6 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#05120B] font-extrabold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    قيادة المباراة 2D
                  </button>}</>}
                </div>
              </div>
            </>
          ) : career.pendingSeasonRecap ? (
            <div className="space-y-3">
              <h2 className="font-bold text-lg">انتظار حسم ملحق الصعود العالمي</h2>
              <p className="text-sm text-[var(--fcl-muted)]">تقدم في التقويم لاستكمال نتائج المنافسين قبل الانتقال للموسم الجديد.</p>
              <button type="button" onClick={()=>onAdvanceTime("matchday")} className="h-11 px-5 rounded-lg bg-[#10B981] font-bold text-[#05120B]">استكمال الموسم العالمي</button>
            </div>
          ) : null}
        </section>

        {/* Quick Club KPIs */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-4">
            <div className="text-xs text-[var(--fcl-muted)]">المركز في الدوري</div>
            <div className="mt-1 font-mono-tabular font-extrabold text-2xl text-[var(--fcl-text)]">
              #{myRank}
            </div>
            <button
              type="button"
              onClick={() => onGoToTab('analytics')}
              className="mt-1 text-[11px] text-[#38BDF8] hover:underline cursor-pointer"
            >
              مركز التحليل ←
            </button>
          </div>
          <div className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-4">
            <div className="text-xs text-[var(--fcl-muted)]">ميزانية الانتقالات</div>
            <div className="mt-1 font-mono-tabular font-extrabold text-2xl text-[#F59E0B]">
              {formatMoneyAr(career.board.transferBudget)}
            </div>
            <button
              type="button"
              onClick={() => onGoToTab('transfers')}
              className="mt-1 text-[11px] text-[#10B981] hover:underline cursor-pointer"
            >
              فتح سوق الانتقالات ←
            </button>
          </div>
          <div className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-4">
            <div className="text-xs text-[var(--fcl-muted)]">ثقة مجلس الإدارة</div>
            <div className="mt-1 font-mono-tabular font-extrabold text-2xl text-[#10B981]">
              {career.board.confidence}%
            </div>
            <button
              type="button"
              onClick={() => onGoToTab('board')}
              className="mt-1 text-[11px] text-[var(--fcl-muted)] hover:text-[var(--fcl-text)] cursor-pointer"
            >
              ملف الإدارة ←
            </button>
          </div>
          <div className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-4">
            <div className="text-xs text-[var(--fcl-muted)]">البريد والرسائل</div>
            <div className="mt-1 font-mono-tabular font-extrabold text-2xl text-[var(--fcl-text)]">
              {unreadInbox} <span className="text-xs font-normal text-[var(--fcl-muted)]">جديدة</span>
            </div>
            <button
              type="button"
              onClick={() => onGoToTab('inbox')}
              className="mt-1 text-[11px] text-[#F59E0B] hover:underline cursor-pointer"
            >
              فتح صندوق البريد ←
            </button>
          </div>
        </section>

        {/* English Domestic Cups Callout (FA Cup & EFL Cup) */}
        {career.board.domesticCups && career.board.domesticCups.length > 0 && (
          <section
            aria-label="الكؤوس الإنجليزية المحلية"
            className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
                  الكؤوس الإنجليزية المحلية (FA Cup &amp; EFL Cup)
                </h2>
                <p className="text-xs text-[var(--fcl-muted)] mt-0.5">
                  مواجهات خروج المغلوب عبر درجات الهرم الإنجليزي نحو ملعب ويمبلي
                </p>
              </div>
              <button
                type="button"
                onClick={() => onGoToTab('league')}
                className="text-xs font-bold text-[#F59E0B] hover:underline cursor-pointer shrink-0"
              >
                فتح جدول الكؤوس ←
              </button>
            </div>
            <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {career.board.domesticCups.map((cup) => {
                const userTie = cup.ties.find(
                  (t) =>
                    t.stage === cup.currentStage &&
                    !t.played &&
                    (t.homeClubId === career.clubId || t.awayClubId === career.clubId)
                );
                const opp = userTie
                  ? getWorldClubById(
                      userTie.homeClubId === career.clubId ? userTie.awayClubId : userTie.homeClubId
                    )
                  : null;
                return (
                  <div
                    key={cup.id}
                    className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-[var(--fcl-text)]">{cup.nameAr}</span>
                      <span className="font-mono-tabular text-[11px] font-bold text-[#F59E0B]">
                        {cup.code}
                      </span>
                    </div>
                    <div className="mt-1.5 text-xs text-[var(--fcl-muted)]">
                      {cup.completed && cup.championClubId
                        ? `البطل: ${getWorldClubById(cup.championClubId).name}`
                        : opp
                          ? `${getCupStageLabelAr(cup.currentStage,cup.finalVenueAr,cup.stageCount)} · ضد ${opp.name}`
                          : cup.userEliminated
                            ? `ودّع النادي البطولة · الدور الحالي: ${getCupStageLabelAr(cup.currentStage,cup.finalVenueAr,cup.stageCount)}`
                            : getCupStageLabelAr(cup.currentStage,cup.finalVenueAr,cup.stageCount)}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* News Feed */}
        <section
          aria-label="أخبار النادي والإعلام"
          className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
        >
          <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
            آخر أخبار المسيرة والإعلام
          </h2>
          <ul className="mt-3 divide-y divide-[var(--fcl-border)]">
            {career.news.slice(0, 6).map((item) => (
              <li key={item.id} className="py-2.5 flex items-baseline justify-between gap-4 text-sm">
                <span className="text-[var(--fcl-text)]/90">{item.headline}</span>
                <span className="text-xs text-[var(--fcl-muted)] shrink-0 font-mono-tabular">
                  {item.category} · ج{item.round}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Supabase Cloud Match Logs */}
        <section
          aria-label="سجل المباريات المحفوظ في قاعدة البيانات"
          className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
              سجل المباريات السحابي (Supabase)
            </h2>
            {!authUser && (
              <button
                type="button"
                onClick={onSignIn}
                className="text-xs font-bold text-[#10B981] hover:underline cursor-pointer"
              >
                تسجيل الدخول للحفظ السحابي
              </button>
            )}
          </div>

          {!authUser ? (
            <p className="mt-2.5 text-xs text-[var(--fcl-muted)]">
              سجّل الدخول بحسابك لحفظ سجل مبارياتك رسمياً في قاعدة البيانات ومزامنة مسيرتك عبر الأجهزة.
            </p>
          ) : matchLogs.length === 0 ? (
            <p className="mt-2.5 text-xs text-[var(--fcl-muted)]">
              لم تُسجل مباريات سحابية بعد. خُض مباراتك الأولى لتُحفظ هنا تلقائياً.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--fcl-border)]">
              {matchLogs.slice(0, 6).map((log) => {
                const h = getWorldClubById(log.homeClubId);
                const a = getWorldClubById(log.awayClubId);
                return (
                  <li key={log.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                    <span className="text-[var(--fcl-text)]/90 truncate">
                      م{log.season} ج{log.round} · {h.shortName} {log.homeGoals} - {log.awayGoals} {a.shortName}
                    </span>
                    <span className="font-mono-tabular font-bold text-[#F59E0B] shrink-0">
                      تقييم {log.managerRating.toFixed(1)}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* Side Column: Coach Card */}
      <aside className="lg:col-span-4 space-y-6">
        <section className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#10B981]">بطاقة المدرب</div>
              <h2 className="mt-1 font-display font-extrabold text-2xl text-[var(--fcl-text)]">
                {career.coach.firstName} {career.coach.lastName}
              </h2>
              <p className="text-xs text-[var(--fcl-muted)] mt-0.5">
                {career.coach.age} سنة · {career.coach.nationality} · {career.coach.license}
              </p>
            </div>
            <div className="text-left">
              <div className="text-[11px] text-[var(--fcl-muted)]">السمعة</div>
              <div className="font-mono-tabular font-extrabold text-2xl text-[#F59E0B]">
                {career.coach.reputation}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-[var(--fcl-border)] space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[var(--fcl-muted)]">النادي الحالي</span>
              <span className="font-bold text-[var(--fcl-text)]">{club.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--fcl-muted)]">البلد والدوري</span>
              <span className="font-semibold text-[#38BDF8]">
                {country.nameAr} · {league.tierLabelAr}
              </span>
            </div>
            {career.nationalTeamName && (
              <div className="flex justify-between">
                <span className="text-[var(--fcl-muted)]">المنتخب الوطني</span>
                <span className="font-bold text-[#F59E0B]">{career.nationalTeamName}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-[var(--fcl-muted)]">الفلسفة</span>
              <span className="font-semibold text-[var(--fcl-text)]">{career.coach.philosophy}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--fcl-muted)]">الراتب الأسبوعي</span>
              <span className="font-mono-tabular font-bold text-[#10B981]">
                {formatMoneyAr(career.coach.salaryWeekly)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--fcl-muted)]">الحساب الشخصي</span>
              <span className="font-mono-tabular font-bold text-[var(--fcl-text)]">
                {formatMoneyAr(career.personalLife.bankBalance)}
              </span>
            </div>
          </div>

          {/* Coach Ratings Bars */}
          <div className="mt-5 pt-4 border-t border-[var(--fcl-border)] space-y-2.5">
            {[
              { label: 'التحليل التكتيكي', val: career.coach.attributes.tacticalAnalysis },
              { label: 'إتقان الضغط العالي', val: career.coach.attributes.pressingMastery },
              { label: 'القيادة', val: career.coach.attributes.leadership },
              { label: 'تطوير الشباب', val: career.coach.attributes.youthDevelopment },
              { label: 'إدارة اللاعبين', val: career.coach.attributes.manManagement },
              { label: 'التفاوض', val: career.coach.attributes.negotiation },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[var(--fcl-muted)]">{stat.label}</span>
                  <span className="font-mono-tabular font-bold text-[var(--fcl-text)]">{stat.val}/100</span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--fcl-elevated)] overflow-hidden">
                  <div
                    className="h-full bg-[#10B981] rounded-full"
                    style={{ width: `${stat.val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Career Record */}
        <section className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
          <h3 className="font-display font-bold text-base text-[var(--fcl-text)]">السجل التدريبي العام</h3>
          <div className="mt-3 grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-2.5">
              <div className="text-[11px] text-[var(--fcl-muted)]">المباريات</div>
              <div className="font-mono-tabular font-bold text-lg text-[var(--fcl-text)]">
                {career.coach.careerMatches}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-2.5">
              <div className="text-[11px] text-[var(--fcl-muted)]">الانتصارات</div>
              <div className="font-mono-tabular font-bold text-lg text-[#10B981]">
                {career.coach.careerWins}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-2.5">
              <div className="text-[11px] text-[var(--fcl-muted)]">الألقاب</div>
              <div className="font-mono-tabular font-bold text-lg text-[#F59E0B]">
                {career.coach.trophies.length}
              </div>
            </div>
          </div>
        </section>
      </aside>
    </div>
  );
};
