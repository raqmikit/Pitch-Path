import React from 'react';
import { ManagerCareerState } from '../types/career';
import { getLeagueById, getWorldClubById } from '../data/worldDatabase';
import { ClubCrest } from './ClubCrest';

interface TitleScreenProps {
  savedCareer: ManagerCareerState | null;
  muted: boolean;
  authUser: { uid: string; displayName: string | null; email: string | null } | null;
  authBusy: boolean;
  onContinueCareer: () => void;
  onNewCareerWizard: () => void;
  onQuickMatch: () => void;
  onToggleMute: () => void;
  onSignIn: () => void;
  onSignOut: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  savedCareer,
  muted,
  authUser,
  authBusy,
  onContinueCareer,
  onNewCareerWizard,
  onQuickMatch,
  onToggleMute,
  onSignIn,
  onSignOut,
}) => {
  const savedClub = savedCareer ? getWorldClubById(savedCareer.clubId) : null;
  const savedLeague = savedCareer ? getLeagueById(savedCareer.leagueId) : null;

  return (
    <div className="pp-title fixed inset-0 z-20 flex flex-col justify-between p-6 sm:p-10 pointer-events-none select-none">
      {/* Editorial Contrast Scrim over live 2D pitch */}
      <div
        aria-hidden="true"
        className="fixed inset-0 -z-10 bg-gradient-to-l from-[#07110C]/92 via-[#07110C]/62 to-[#07110C]/25"
      />

      {/* Top Bar: Auth Sign-In / Sign-Out + Mute */}
      <div className="pp-title-top flex items-center justify-between gap-4 pointer-events-auto">
        <div className="text-xs font-semibold text-emerald-200/80 tracking-wide">
          FOOTBALL COACH LIFE · FCL
        </div>

        <div className="pp-title-auth flex items-center gap-2.5">
          {authUser ? (
            <div className="flex items-center gap-2 bg-[#0B1410]/85 border border-emerald-400/25 rounded-lg px-3 py-1.5">
              <span className="text-xs font-semibold text-emerald-100 max-w-[160px] truncate">
                {authUser.displayName ?? authUser.email ?? 'حساب متصل'}
              </span>
              <span className="text-white/25" aria-hidden="true">·</span>
              <button
                type="button"
                disabled={authBusy}
                onClick={onSignOut}
                className="text-xs font-bold text-rose-300 hover:text-rose-200 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
              >
                تسجيل الخروج
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={authBusy}
              onClick={onSignIn}
              className="h-10 px-4 rounded-lg bg-[#0B1410]/85 hover:bg-[#15251D] border border-emerald-400/35 text-xs font-bold text-emerald-100 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60"
            >
              {authBusy ? 'جاري الدخول...' : 'تسجيل الدخول'}
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
            className="h-10 w-10 flex items-center justify-center rounded-lg bg-[#0B1410]/85 border border-white/15 text-emerald-100 hover:border-emerald-400/50 transition-colors cursor-pointer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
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
        </div>
      </div>

      {/* Main Title & Actions */}
      <div className="my-auto max-w-xl pointer-events-auto">
        <div className="text-sm font-bold text-emerald-400">
          محاكاة عالمية · أوروبا · إفريقيا · أمريكا · آسيا
        </div>
        <h1 className="mt-2 font-display font-extrabold text-4xl sm:text-6xl text-white leading-tight hud-text-stroke">
          حياة مدرب كرة القدم
        </h1>
        <p className="mt-3 text-sm sm:text-base text-emerald-100/80 leading-relaxed max-w-lg">
          اختر القارة والبلد والدوري والدرجة والفريق، طبّق فلسفتك التكتيكية على غرار هانزي فليك، وأدر الصفقات ومجلس الإدارة وحياتك الشخصية.
        </p>

        {/* Saved Career Preview if available */}
        {savedCareer && savedClub && savedLeague && (
          <div className="mt-5 flex items-center gap-3.5 rounded-xl bg-[#0D1812]/90 border border-emerald-400/25 p-3.5 max-w-md">
            <ClubCrest club={savedClub} size={42} />
            <div className="min-w-0 flex-1">
              <div className="font-bold text-sm text-white truncate">
                {savedCareer.coach.firstName} {savedCareer.coach.lastName} · {savedClub.name}
              </div>
              <div className="text-xs text-emerald-200/75 truncate">
                {savedLeague.nameAr} · الموسم {savedCareer.season} · الجولة {savedCareer.currentRound}/{savedCareer.totalRounds}
              </div>
            </div>
          </div>
        )}

        <div className="pp-title-actions mt-6 flex flex-wrap items-center gap-3">
          {savedCareer ? (
            <>
              <button
                type="button"
                onClick={onContinueCareer}
                className="h-12 px-7 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-extrabold text-base shadow-[0_0_24px_rgba(16,185,129,0.35)] transition-colors cursor-pointer whitespace-nowrap"
              >
                متابعة المسيرة
              </button>
              <button
                type="button"
                onClick={onNewCareerWizard}
                className="h-12 px-5 rounded-lg bg-[#0F1E16]/90 hover:bg-[#172B20] border border-emerald-400/35 text-white font-bold text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                مسيرة مدرب جديدة
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onNewCareerWizard}
              className="h-12 px-8 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-extrabold text-base shadow-[0_0_24px_rgba(16,185,129,0.35)] transition-colors cursor-pointer whitespace-nowrap"
            >
              بدء مسيرة مدرب جديدة
            </button>
          )}

          <button
            type="button"
            onClick={onQuickMatch}
            className="h-12 px-5 rounded-lg bg-[#0B1410]/85 hover:bg-[#15241C] border border-white/15 text-emerald-100 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
          >
            مباراة ودية سريعة 3D
          </button>
        </div>
      </div>

      {/* Footer note */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-100/60">
        <span>15 بلداً · 21 دورياً (درجة 1 و 2) · 168 نادياً · مزامنة سحابية Supabase</span>
        <span>حفظ محلي وسحابي تلقائي</span>
      </div>
    </div>
  );
};
