import React from 'react';
import { Club, MatchSummary, SeasonRecap } from '../types/career';
import { getLeagueById, getWorldClubById } from '../data/worldDatabase';
import { formatMoneyAr } from '../game/managerEngine';
import { ClubCrest } from './ClubCrest';

interface PauseModalProps {
  homeClub: Club;
  awayClub: Club;
  homeGoals: number;
  awayGoals: number;
  clockMinute: number;
  onResume: () => void;
  onSimulateRest: () => void;
  onQuitToHub: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  homeClub,
  awayClub,
  homeGoals,
  awayGoals,
  clockMinute,
  onResume,
  onSimulateRest,
  onQuitToHub,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="المباراة متوقفة مؤقتاً"
      className="pp-game-dialog fixed inset-0 z-40 flex items-center justify-center bg-[#060C09]/88 p-4"
    >
      <div className="w-full max-w-md rounded-xl bg-[#0F1B15] border border-white/12 p-6 shadow-2xl">
        <div className="text-center">
          <div className="text-xs font-semibold text-emerald-400">
            الدقيقة {Math.round(clockMinute)}&apos; · إيقاف مؤقت
          </div>
          <h2 className="mt-1 font-display font-bold text-3xl text-white">توقف المباراة</h2>
        </div>

        <div className="mt-5 flex items-center justify-center gap-5 py-4 rounded-lg bg-[#0A130E] border border-white/10">
          <div className="flex flex-col items-center gap-1.5">
            <ClubCrest club={homeClub} size={42} />
            <span className="text-xs font-semibold text-emerald-100/80">{homeClub.shortName}</span>
          </div>
          <div className="font-mono-tabular font-bold text-3xl text-white">
            {homeGoals} - {awayGoals}
          </div>
          <div className="flex flex-col items-center gap-1.5">
            <ClubCrest club={awayClub} size={42} />
            <span className="text-xs font-semibold text-emerald-100/80">{awayClub.shortName}</span>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full h-11 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-bold text-sm transition-colors cursor-pointer"
          >
            استئناف المباراة
          </button>
          <button
            type="button"
            onClick={onSimulateRest}
            className="w-full h-11 rounded-lg bg-[#16271F] hover:bg-[#1E3329] border border-white/12 text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            محاكاة باقي الدقائق فوراً
          </button>
          <button
            type="button"
            onClick={onQuitToHub}
            className="w-full h-10 rounded-lg text-emerald-100/70 hover:text-white text-sm font-medium transition-colors cursor-pointer"
          >
            العودة إلى لوحة القيادة
          </button>
        </div>
      </div>
    </div>
  );
};

interface PostMatchModalProps {
  summary: MatchSummary;
  isQuickMatch: boolean;
  onContinue: () => void;
  onReplayQuick?: () => void;
}

export const PostMatchModal: React.FC<PostMatchModalProps> = ({
  summary,
  isQuickMatch,
  onContinue,
  onReplayQuick,
}) => {
  const home = getWorldClubById(summary.homeClubId);
  const away = getWorldClubById(summary.awayClubId);
  const outcomeTitle =
    summary.outcome === 'V'
      ? 'انتصار مستحق'
      : summary.outcome === 'N'
        ? 'تعادل في اللقاء'
        : 'خسارة قاسية';
  const outcomeAccent =
    summary.outcome === 'V'
      ? 'text-emerald-400'
      : summary.outcome === 'N'
        ? 'text-amber-300'
        : 'text-rose-400';

  const s = summary.stats;
  const statRows: Array<{ label: string; homeVal: string | number; awayVal: string | number; homePct: number }> = [
    { label: 'الاستحواذ %', homeVal: `${s.homePossession}%`, awayVal: `${s.awayPossession}%`, homePct: s.homePossession },
    {
      label: 'التسديدات',
      homeVal: s.homeShots,
      awayVal: s.awayShots,
      homePct: Math.round((s.homeShots / Math.max(1, s.homeShots + s.awayShots)) * 100),
    },
    {
      label: 'على المرمى',
      homeVal: s.homeShotsOnTarget,
      awayVal: s.awayShotsOnTarget,
      homePct: Math.round((s.homeShotsOnTarget / Math.max(1, s.homeShotsOnTarget + s.awayShotsOnTarget)) * 100),
    },
    {
      label: 'الفرص الخطيرة',
      homeVal: s.homeBigChances,
      awayVal: s.awayBigChances,
      homePct: Math.round((s.homeBigChances / Math.max(1, s.homeBigChances + s.awayBigChances)) * 100),
    },
    {
      label: 'دقة التمرير %',
      homeVal: `${s.homePassAccuracy}%`,
      awayVal: `${s.awayPassAccuracy}%`,
      homePct: Math.round((s.homePassAccuracy / Math.max(1, s.homePassAccuracy + s.awayPassAccuracy)) * 100),
    },
    {
      label: 'الأهداف المتوقعة xG',
      homeVal: s.homeXG.toFixed(2),
      awayVal: s.awayXG.toFixed(2),
      homePct: Math.round((s.homeXG / Math.max(0.1, s.homeXG + s.awayXG)) * 100),
    },
    {
      label: 'الركنيات',
      homeVal: s.homeCorners,
      awayVal: s.awayCorners,
      homePct: Math.round((s.homeCorners / Math.max(1, s.homeCorners + s.awayCorners)) * 100),
    },
    ...(s.homePPDA !== undefined && s.awayPPDA !== undefined
      ? [
          {
            label: 'شدة الضغط PPDA (الأقل أقوى)',
            homeVal: s.homePPDA.toFixed(1),
            awayVal: s.awayPPDA.toFixed(1),
            homePct: Math.round((s.awayPPDA / Math.max(1, s.homePPDA + s.awayPPDA)) * 100),
          },
        ]
      : []),
    ...(s.homeFieldTilt !== undefined && s.awayFieldTilt !== undefined
      ? [
          {
            label: 'السيطرة الهجومية Field Tilt %',
            homeVal: `${s.homeFieldTilt}%`,
            awayVal: `${s.awayFieldTilt}%`,
            homePct: s.homeFieldTilt,
          },
        ]
      : []),
    ...(s.homeProgressivePasses !== undefined && s.awayProgressivePasses !== undefined
      ? [
          {
            label: 'التمريرات التقدمية',
            homeVal: s.homeProgressivePasses,
            awayVal: s.awayProgressivePasses,
            homePct: Math.round(
              (s.homeProgressivePasses / Math.max(1, s.homeProgressivePasses + s.awayProgressivePasses)) * 100
            ),
          },
        ]
      : []),
    ...(s.homeHighTurnovers !== undefined && s.awayHighTurnovers !== undefined
      ? [
          {
            label: 'استرجاع عالٍ للكرة',
            homeVal: s.homeHighTurnovers,
            awayVal: s.awayHighTurnovers,
            homePct: Math.round(
              (s.homeHighTurnovers / Math.max(1, s.homeHighTurnovers + s.awayHighTurnovers)) * 100
            ),
          },
        ]
      : []),
  ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="تقرير نهاية المباراة"
      className="pp-game-dialog fixed inset-0 z-40 flex items-center justify-center bg-[#060C09]/85 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl rounded-xl bg-[#0F1B15] border border-white/12 p-6 shadow-2xl my-auto">
        <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className={`text-sm font-bold ${outcomeAccent}`}>
              {isQuickMatch ? 'مباراة ودية سريعة' : `الجولة ${summary.round}`} · {outcomeTitle}
            </div>
            <h2 className="mt-0.5 font-display font-bold text-2xl sm:text-3xl text-white">
              تقرير وتحليل المباراة
            </h2>
          </div>

          <div className="text-left">
            <div className="text-xs text-emerald-100/60">تقييم المدرب</div>
            <div className="font-mono-tabular font-bold text-3xl text-amber-400">
              {summary.managerRating.toFixed(1)}
            </div>
          </div>
        </div>

        {/* Scoreline */}
        <div className="mt-4 flex items-center justify-between gap-4 px-4 py-4 rounded-lg bg-[#0A130E] border border-white/10">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <ClubCrest club={home} size={44} />
            <div className="min-w-0">
              <div className="font-bold text-sm sm:text-base text-white truncate">{home.name}</div>
              <div className="text-xs text-emerald-100/55">{home.stadium}</div>
            </div>
          </div>

          <div className="font-mono-tabular font-extrabold text-3xl sm:text-4xl text-white px-3 shrink-0" dir="ltr">
            {summary.homeGoals} : {summary.awayGoals}
          </div>

          <div className="flex items-center justify-end gap-3 min-w-0 flex-1 text-left">
            <div className="min-w-0">
              <div className="font-bold text-sm sm:text-base text-white truncate">{away.name}</div>
              <div className="text-xs text-emerald-100/55">خارج الديار</div>
            </div>
            <ClubCrest club={away} size={44} />
          </div>
        </div>

        {/* FM-style Comparison Stats */}
        <div className="mt-5 space-y-2.5">
          {statRows.map((row) => (
            <div key={row.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold tabular-nums">
                <span className="text-white font-mono-tabular w-12 text-right">{row.homeVal}</span>
                <span className="text-emerald-100/70">{row.label}</span>
                <span className="text-white font-mono-tabular w-12 text-left">{row.awayVal}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden flex">
                <div className="bg-emerald-400 h-full" style={{ width: `${row.homePct}%` }} />
                <div className="bg-sky-400/70 h-full flex-1" />
              </div>
            </div>
          ))}
        </div>

        {/* Key Match Events Timeline */}
        {summary.events.length > 0 && (
          <div className="mt-5 rounded-lg bg-[#0A130E] border border-white/10 p-3.5 max-h-40 overflow-y-auto">
            <div className="text-xs font-bold text-emerald-300 mb-2">أبرز أحداث المباراة</div>
            <ul className="space-y-1.5 text-xs">
              {summary.events.map((ev, i) => (
                <li key={`${ev.minute}-${i}`} className="flex items-start gap-2.5 text-emerald-100/85">
                  <span className="font-mono-tabular font-bold text-emerald-400 w-8 shrink-0">
                    {ev.minute}&apos;
                  </span>
                  <span className={ev.type === 'goal' ? 'font-bold text-white' : ''}>
                    {ev.detailAr}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          {isQuickMatch && onReplayQuick && (
            <button
              type="button"
              onClick={onReplayQuick}
              className="h-11 px-5 rounded-lg bg-[#16271F] hover:bg-[#1E3329] border border-white/12 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              إعادة المباراة
            </button>
          )}
          <button
            type="button"
            onClick={onContinue}
            className="h-11 px-6 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-bold text-sm transition-colors cursor-pointer"
          >
            {summary.seasonCompleted ? 'عرض حصيلة الموسم' : 'متابعة المسيرة'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface SeasonRecapModalProps {
  recap: SeasonRecap;
  onNextSeason: () => void;
}

export const SeasonRecapModal: React.FC<SeasonRecapModalProps> = ({ recap, onNextSeason }) => {
  const club = getWorldClubById(recap.clubId);
  const champion = getWorldClubById(recap.championClubId);
  const league = getLeagueById(recap.leagueId);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="حصيلة نهاية الموسم"
      className="pp-game-dialog fixed inset-0 z-50 flex items-center justify-center bg-[#060C09]/90 backdrop-blur-sm p-4"
    >
      <div className="w-full max-w-xl rounded-xl bg-[#0F1B15] border border-emerald-400/25 p-6 shadow-2xl">
        <div className="flex items-center gap-4 border-b border-white/10 pb-4">
          <ClubCrest club={club} size={56} />
          <div>
            <div className="text-xs font-bold text-emerald-400">
              نهاية الموسم {recap.season} · {league.nameAr}
            </div>
            <h2 className="mt-0.5 font-display font-bold text-2xl sm:text-3xl text-white">
              المركز #{recap.finalRank} · {recap.points} نقطة
            </h2>
          </div>
        </div>

        <p className="mt-4 text-sm text-emerald-100/85 leading-relaxed">{recap.boardVerdictAr}</p>

        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg bg-[#0A130E] border border-white/10 p-3">
            <div className="text-xs text-emerald-100/60">السجل</div>
            <div className="mt-1 font-mono-tabular font-bold text-lg text-white">
              {recap.won}ف / {recap.drawn}ت / {recap.lost}خ
            </div>
          </div>
          <div className="rounded-lg bg-[#0A130E] border border-white/10 p-3">
            <div className="text-xs text-emerald-100/60">الأهداف</div>
            <div className="mt-1 font-mono-tabular font-bold text-lg text-white">
              {recap.goalsFor} : {recap.goalsAgainst}
            </div>
          </div>
          <div className="rounded-lg bg-[#0A130E] border border-white/10 p-3">
            <div className="text-xs text-emerald-100/60">مكافأة الموسم</div>
            <div className="mt-1 font-mono-tabular font-bold text-lg text-emerald-400">
              {formatMoneyAr(recap.prizeMoney)}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-lg bg-[#0A130E] border border-white/10 p-3.5 text-sm space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-emerald-100/65">بطل الدوري</span>
            <span className="font-bold text-amber-300">{champion.name}</span>
          </div>
          {recap.promoted && (
            <div className="text-emerald-400 font-bold">
              تم الصعود رسمياً إلى الدرجة الأولى للموسم القادم!
            </div>
          )}
          {recap.relegated && (
            <div className="text-rose-400 font-bold">
              هبوط إلى الدرجة الثانية — تحدٍ جديد للعودة السريعة.
            </div>
          )}
          {recap.qualifiedContinental && (
            <div className="text-sky-300 font-semibold">
              تأهل الفريق للمشاركة في البطولة القارية الموسم القادم.
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onNextSeason}
          className="mt-6 w-full h-12 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-bold text-base transition-colors cursor-pointer"
        >
          انطلاق الموسم {recap.season + 1}
        </button>
      </div>
    </div>
  );
};
