import { CompetitionHistoryPanel } from "./CompetitionHistoryPanel";
import { CompetitionStatisticsPanel } from "./CompetitionStatisticsPanel";
import { unifiedCalendar } from "../../game/unifiedCalendarEngine";
import React, { useState } from 'react';
import { CupStageIndex, DomesticCupId, DomesticCupState, ManagerCareerState } from '../../types/career';
import {
  getContinentById,
  getCountryById,
  getLeagueById,
  getWorldClubById,
} from '../../data/worldDatabase';
import { CUP_STAGE_LABELS_AR, formatMoneyAr, getCupStageLabelAr, sortLeagueTable } from '../../game/managerEngine';
import { HallOfFameEntry } from '../../lib/careerCloudService';
import { championsCareer, europeanPhase } from '../../game/championsCareerEngine';
import { careerCompetitions } from '../../game/competitionRegistry';
import { ClubCrest } from '../ClubCrest';

interface LeagueTabProps {
  career: ManagerCareerState;
  hallOfFame: HallOfFameEntry[];
  authUser: { uid: string; displayName: string | null } | null;
  onSignIn: () => void;
  onPlayCupRound?: (cupId: DomesticCupId) => void;
  embeddedCompetition?: 'league' | DomesticCupId;
}

export const LeagueTab: React.FC<LeagueTabProps> = ({
  career,
  hallOfFame,
  authUser,
  onSignIn,
  onPlayCupRound,
  embeddedCompetition,
}) => {
  const [localView, setSelectedView] = useState<'league' | DomesticCupId>('league');
  const selectedView = embeddedCompetition ?? localView;

  const league = getLeagueById(career.leagueId);
  const country = getCountryById(career.countryId);
  const continent = getContinentById(career.continentId);
  const sorted = sortLeagueTable(career.table,career.countryId,career.fixtures);
  const domesticCups = career.board.domesticCups ?? [];
  const competitions = careerCompetitions(career);

  const activeCup: DomesticCupState | undefined =
    selectedView === 'league'
      ? undefined
      : domesticCups.find((c) => c.id === selectedView);

  const currentRoundFixtures = career.fixtures.filter((f) => f.round === career.currentRound);
  const prevRoundFixtures =
    career.currentRound > 1
      ? career.fixtures.filter((f) => f.round === career.currentRound - 1 && f.played)
      : [];

  return (
    <div className="space-y-5">
      {!embeddedCompetition && <>
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3" aria-label="مسابقات النادي">
        {competitions.map(c => <div key={c.id} className="rounded-xl border border-[var(--fcl-border)] bg-[var(--fcl-card)] p-4">
          <div className="font-bold">{c.name}</div>
          <div className="text-xs mt-2">{c.status === 'eliminated' ? 'خرج من المسابقة' : c.status === 'completed' ? 'اكتملت المرحلة الحالية' : 'مشارك'} · {c.played}/{c.total} مباراة معروفة</div>
        </div>)}
      </section>
      {career.board.superCup?.entrants.includes(career.clubId) && <section className="rounded-xl border border-[var(--fcl-border)] p-4"><h3 className="font-bold">كأس السوبر</h3>{[...(career.board.superCup.history??[]),...career.board.superCup.matches].map(m=><div key={m.id} className="py-2">{getWorldClubById(m.home).name} — {getWorldClubById(m.away).name} {m.winner ? `· ${m.homeGoals} - ${m.awayGoals} · الفائز: ${getWorldClubById(m.winner).name}` : '· قادمة'}</div>)}</section>}
      {(['ucl','europa','conference'] as const).filter(id=>competitions.some(c=>c.id===id)).map(id=>{
        const cup=championsCareer(career,id);const phase=europeanPhase(cup);
        return <details key={id} className="rounded-xl border border-[var(--fcl-border)] p-4"><summary className="font-bold cursor-pointer">{competitions.find(c=>c.id===id)?.name} — ترتيب مرحلة الدوري</summary>
        {!cup.restrictedDraw && <p className="text-xs">قرعة بديلة غير مطابقة لجميع قيود UEFA</p>}
        <div className="overflow-x-auto"><table className="w-full text-xs"><thead><tr>{['#','النادي','لعب','ف','ت','خ','فرق','نقاط','الحالة'].map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{phase.ranks.map((r,i)=><tr key={r.id} className={r.id===career.clubId?'font-bold':''}><td>{i+1}</td><td>{getWorldClubById(r.id).name}</td><td>{r.played}</td><td>{r.wins}</td><td>{r.draws}</td><td>{r.losses}</td><td>{r.gf-r.ga}</td><td>{r.points}</td><td>{phase.complete?(i<8?'دور 16':i<24?'الملحق':'إقصاء'):'مؤقت'}</td></tr>)}</tbody></table></div>
        </details>;
      })}
      {unifiedCalendar(career,true).filter(m=>m.competitionType==="promotion").map(m=><div key={m.id} className="py-2 text-sm">ملحق الصعود · {m.date} · {getWorldClubById(m.homeClubId).name} {m.played?`${m.homeGoals} – ${m.awayGoals}`:"ضد"} {getWorldClubById(m.awayClubId).name}</div>)}
      {(career.worldCareer?.lastSeason?.promotionPlayoffs ?? []).filter(p=>p.lower===career.leagueId || p.upper===career.leagueId || p.matches.some(m=>m.home===career.clubId||m.away===career.clubId)).map(p=><details key={p.lower} className="rounded-xl border border-[var(--fcl-border)] p-4"><summary className="font-bold cursor-pointer">ملحق الصعود — الموسم السابق · {getLeagueById(p.lower).tierLabelAr}</summary>{p.matches.map((m,i)=><div key={m.id??i} className="py-2 text-sm">{m.date??''} · {getWorldClubById(m.home).name} {m.homeGoals} – {m.awayGoals} {getWorldClubById(m.away).name}{m.penalties?` (${m.penalties.join(' – ')})`:''}</div>)}<p>الصاعد: {getWorldClubById(p.winner).name}</p></details>)}
      <CompetitionStatisticsPanel career={career}/>
      <CompetitionHistoryPanel career={career}/>
      {/* Competition Switcher (League + English Domestic Cups FA Cup & EFL Cup) */}
      {domesticCups.length > 0 && (
        <div
          role="tablist"
          aria-label="المسابقات المحلية"
          className="flex flex-wrap items-center gap-2 border-b border-[var(--fcl-border)] pb-3"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedView === 'league'}
            onClick={() => setSelectedView('league')}
            className={`h-9 px-4 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
              selectedView === 'league'
                ? 'bg-[#10B981] text-[#05120B] border-[#10B981]'
                : 'bg-[var(--fcl-card)] text-[var(--fcl-muted)] border-[var(--fcl-border)] hover:text-[var(--fcl-text)]'
            }`}
          >
            جدول الدوري ({league.transfermarktCode ?? league.tierLabelAr})
          </button>
          {domesticCups.map((cup) => (
            <button
              key={cup.id}
              type="button"
              role="tab"
              aria-selected={selectedView === cup.id}
              onClick={() => setSelectedView(cup.id)}
              className={`h-9 px-4 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                selectedView === cup.id
                  ? 'bg-[#F59E0B] text-[#05120B] border-[#F59E0B]'
                  : 'bg-[var(--fcl-card)] text-[var(--fcl-muted)] border-[var(--fcl-border)] hover:text-[var(--fcl-text)]'
              }`}
            >
              {cup.nameAr} · {cup.code}
            </button>
          ))}
        </div>
      )}

      </>}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Column: League Standings OR Domestic Cup Bracket */}
        <div className="lg:col-span-8 space-y-6">
          {activeCup ? (
            <section
              aria-label={activeCup.nameAr}
              className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-mono-tabular font-bold text-[#F59E0B]">
                    {activeCup.code} · {activeCup.officialName} · الموسم {activeCup.season}
                  </div>
                  <h2 className="mt-0.5 font-display font-bold text-2xl text-[var(--fcl-text)]">
                    {activeCup.nameAr}
                  </h2>
                  <p className="text-xs text-[var(--fcl-muted)] mt-1">
                    {activeCup.summaryAr ??
                      (activeCup.code === 'MARP'
                        ? 'الكأس الفضية الغالية بنظام خروج المغلوب بمشاركة أندية البطولة الاحترافية 1 و2 (MAR1–MAR2).'
                        : 'بطولة خروج المغلوب عبر درجات الهرم الإنجليزي (GB1–GB4).')}{' '}
                    · جائزة البطل{' '}
                    <strong className="text-emerald-300 font-mono-tabular">
                      {formatMoneyAr(activeCup.prizeMoneyWinner)}
                    </strong>
                  </p>
                </div>

                {!activeCup.completed && onPlayCupRound && (
                  <button
                    type="button"
                    onClick={() => onPlayCupRound(activeCup.id)}
                    className="h-10 px-5 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#05120B] font-extrabold text-xs transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {activeCup.userEliminated
                      ? `محاكاة ${getCupStageLabelAr(activeCup.currentStage, activeCup.finalVenueAr, activeCup.stageCount)}`
                      : `خوض مباراة ${getCupStageLabelAr(activeCup.currentStage, activeCup.finalVenueAr, activeCup.stageCount)}`}
                  </button>
                )}
              </div>

              {/* Stage Stepper */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {Array.from({length:activeCup.stageCount??4}).map((_, idx) => {
                  const st = idx as CupStageIndex;
                  const stageTitle =
                    getCupStageLabelAr(st, activeCup.finalVenueAr, activeCup.stageCount);
                  const isDone = activeCup.completed || st < activeCup.currentStage;
                  const isCurrent = !activeCup.completed && st === activeCup.currentStage;
                  return (
                    <div
                      key={st}
                      className={`rounded-lg px-3 py-2 border text-xs ${
                        isCurrent
                          ? 'bg-[#10B981]/15 border-[#10B981]/50 text-[#10B981] font-bold'
                          : isDone
                            ? 'bg-[var(--fcl-surface)] border-[var(--fcl-border)] text-[var(--fcl-text)]'
                            : 'bg-[var(--fcl-surface)]/50 border-[var(--fcl-border)] text-[var(--fcl-muted)]'
                      }`}
                    >
                      <div className="font-mono-tabular text-[10px] opacity-75">الدور {idx + 1}</div>
                      <div className="truncate">{stageTitle}</div>
                    </div>
                  );
                })}
              </div>

              {/* Champion Callout */}
              {activeCup.completed && activeCup.championClubId && (
                <div className="rounded-xl bg-[#F59E0B]/12 border border-[#F59E0B]/40 p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <ClubCrest club={getWorldClubById(activeCup.championClubId)} size={42} />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#F59E0B]">
                        بطل {activeCup.nameAr} — {activeCup.finalVenueAr ?? (activeCup.code === 'MARP' ? 'المركب الرياضي الأمير مولاي عبد الله — الرباط' : 'ملعب ويمبلي — لندن')}
                      </div>
                      <div className="font-display font-extrabold text-lg text-[var(--fcl-text)] truncate">
                        {getWorldClubById(activeCup.championClubId).name}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-tabular text-xs font-bold text-emerald-300 shrink-0">
                    {activeCup.championClubId === career.clubId ? 'لقب لناديك!' : 'موسم مكتمل'}
                  </span>
                </div>
              )}

              {/* Ties Grouped By Stage (Latest first) */}
              <div className="space-y-4">
                {Array.from({length:activeCup.stageCount??4},(_,i)=>(activeCup.stageCount??4)-1-i).map((stageIdx) => {
                  const stageTies = activeCup.ties.filter((t) => t.stage === stageIdx);
                  if (stageTies.length === 0) return null;
                  return (
                    <div key={stageIdx} className="space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <h3 className="font-display font-bold text-sm text-[var(--fcl-text)]">
                          {getCupStageLabelAr(stageIdx, activeCup.finalVenueAr, activeCup.stageCount)}
                        </h3>
                        <span className="text-[var(--fcl-muted)] font-mono-tabular">
                          {stageTies.length} {stageTies.length === 1 ? 'مباراة' : 'مواجهات'}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {stageTies.map((tie) => {
                          const hc = getWorldClubById(tie.homeClubId);
                          const ac = getWorldClubById(tie.awayClubId);
                          const isMine =
                            tie.homeClubId === career.clubId || tie.awayClubId === career.clubId;
                          return (
                            <div
                              key={tie.id}
                              className={`rounded-lg px-3.5 py-2.5 border ${
                                isMine
                                  ? 'bg-[#10B981]/12 border-[#10B981]/45'
                                  : 'bg-[var(--fcl-surface)] border-[var(--fcl-border)]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                  <ClubCrest club={hc} size={22} />
                                  <div className="min-w-0">
                                    <div
                                      className={`text-xs truncate ${
                                        tie.winnerClubId === hc.id
                                          ? 'font-extrabold text-[#10B981]'
                                          : 'font-semibold text-[var(--fcl-text)]'
                                      }`}
                                    >
                                      {hc.shortName}
                                    </div>
                                    <div className="text-[10px] text-[var(--fcl-muted)]">
                                      د{hc.tier}
                                    </div>
                                  </div>
                                </div>

                                <div className="text-center shrink-0 px-2">
                                  <div
                                    className="font-mono-tabular text-xs font-extrabold text-[var(--fcl-text)]"
                                    dir="ltr"
                                  >
                                    {tie.played ? `${tie.homeGoals} - ${tie.awayGoals}` : 'VS'}
                                  </div>
                                  {tie.leg && <div className="text-[10px]">{tie.leg===1 ? "ذهاب" : "إياب"}</div>}
                                  {tie.aggregateHomeGoals!==undefined && <div className="text-[10px]" dir="ltr">{tie.aggregateHomeGoals} - {tie.aggregateAwayGoals} (Σ)</div>}
                                  {tie.decidedByPenalties && tie.penScoreAr && (
                                    <div className="text-[10px] font-mono-tabular text-[#F59E0B]">
                                      {tie.penScoreAr}
                                    </div>
                                  )}
                                </div>

                                <div className="flex items-center justify-end gap-2 min-w-0 flex-1">
                                  <div className="min-w-0 text-left">
                                    <div
                                      className={`text-xs truncate ${
                                        tie.winnerClubId === ac.id
                                          ? 'font-extrabold text-[#10B981]'
                                          : 'font-semibold text-[var(--fcl-text)]'
                                      }`}
                                    >
                                      {ac.shortName}
                                    </div>
                                    <div className="text-[10px] text-[var(--fcl-muted)]">
                                      د{ac.tier}
                                    </div>
                                  </div>
                                  <ClubCrest club={ac} size={22} />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ) : (
            <>
              <section
                aria-label="ترتيب الدوري"
                className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h2 className="font-display font-bold text-xl text-[var(--fcl-text)]">
                      {league.nameAr}
                    </h2>
                    <p className="text-xs text-[var(--fcl-muted)] mt-0.5">
                      {country.nameAr} · {continent.nameAr} · {league.tierLabelAr}
                      {league.transfermarktCode ? ` (${league.transfermarktCode})` : ''} · الموسم {career.season}
                    </p>
                  </div>
                  <div className="text-xs font-mono-tabular text-emerald-300 font-semibold">
                    الجولة {career.currentRound} / {career.totalRounds}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="pp-league-table w-full text-sm text-right border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-xs text-[var(--fcl-muted)]">
                        <th className="py-2.5 pr-2 pl-2 font-semibold">#</th>
                        <th className="py-2.5 px-2 font-semibold">الفريق</th>
                        <th className="py-2.5 px-2 font-semibold text-center">لعب</th>
                        <th className="py-2.5 px-2 font-semibold text-center">ف</th>
                        <th className="py-2.5 px-2 font-semibold text-center">ت</th>
                        <th className="py-2.5 px-2 font-semibold text-center">خ</th>
                        <th className="py-2.5 px-2 font-semibold text-center">الفارق</th>
                        <th className="py-2.5 px-2 font-semibold text-center">النقاط</th>
                        <th className="py-2.5 pl-2 pr-2 font-semibold text-center hidden sm:table-cell">آخر 5</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/6 font-mono-tabular">
                      {sorted.map((row, idx) => {
                        const rank = idx + 1;
                        const c = getWorldClubById(row.clubId);
                        const isMe = row.clubId === career.clubId;
                        const gd = row.goalsFor - row.goalsAgainst;

                        const isChampOrPromo =
                          rank === 1 || (league.promotionSpots > 0 && rank <= league.promotionSpots);
                        const isContinental =
                          !isChampOrPromo &&
                          league.continentalSpots > 0 &&
                          rank <= league.continentalSpots;
                        const isRelegation =
                          league.relegationSpots > 0 &&
                          rank > sorted.length - league.relegationSpots;

                        const rankAccent = isChampOrPromo
                          ? 'border-r-2 border-r-emerald-400 text-emerald-300'
                          : isContinental
                            ? 'border-r-2 border-r-sky-400 text-sky-300'
                            : isRelegation
                              ? 'border-r-2 border-r-rose-400 text-rose-300'
                              : 'border-r-2 border-r-transparent text-[var(--fcl-muted)]';

                        return (
                          <tr
                            key={row.clubId}
                            className={isMe ? 'bg-emerald-500/12 text-[var(--fcl-text)]' : 'hover:bg-white/[0.03] text-emerald-50/90'}
                          >
                            <td className={`py-2.5 pr-2.5 pl-2 font-bold ${rankAccent}`}>{rank}</td>
                            <td className="py-2.5 px-2 font-sans">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <ClubCrest club={c} size={24} />
                                <span className={`truncate ${isMe ? 'font-bold text-[var(--fcl-text)]' : 'font-medium'}`}>
                                  {c.name}
                                </span>
                              </div>
                            </td>
                            <td className="py-2.5 px-2 text-center">{row.played}</td>
                            <td className="py-2.5 px-2 text-center text-emerald-300">{row.won}</td>
                            <td className="py-2.5 px-2 text-center text-amber-200">{row.drawn}</td>
                            <td className="py-2.5 px-2 text-center text-rose-300">{row.lost}</td>
                            <td className="py-2.5 px-2 text-center" dir="ltr">
                              {gd > 0 ? `+${gd}` : gd}
                            </td>
                            <td className="py-2.5 px-2 text-center font-extrabold text-[var(--fcl-text)]">{row.points}</td>
                            <td className="py-2.5 pl-2 pr-2 hidden sm:table-cell">
                              <div className="flex items-center justify-center gap-1" dir="ltr">
                                {row.form.length === 0 ? (
                                  <span className="text-emerald-100/35">—</span>
                                ) : (
                                  row.form.map((res, fi) => (
                                    <span
                                      key={`${row.clubId}-f-${fi}`}
                                      className={`inline-flex items-center justify-center w-5 h-5 rounded text-[10px] font-bold ${
                                        res === 'V'
                                          ? 'bg-emerald-500/25 text-emerald-300'
                                          : res === 'N'
                                            ? 'bg-amber-400/20 text-amber-200'
                                            : 'bg-rose-500/25 text-rose-300'
                                      }`}
                                    >
                                      {res === 'V' ? 'ف' : res === 'N' ? 'ت' : 'خ'}
                                    </span>
                                  ))
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="mt-4 pt-3 border-t border-white/8 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-emerald-100/65">
                  <span className="text-emerald-300 font-semibold">
                    {league.promotionSpots > 0
                      ? `المراكز 1-${league.promotionSpots}: صعود للدرجة الأعلى`
                      : 'المركز 1: بطل الدوري'}
                  </span>
                  {league.continentalSpots > 0 && (
                    <span className="text-sky-300 font-semibold">
                      المراكز 1-{league.continentalSpots}: التأهل إلى {continent.continentalCupAr}
                    </span>
                  )}
                  {league.relegationSpots > 0 && (
                    <span className="text-rose-300 font-semibold">
                      آخر {league.relegationSpots}: منطقة الهبوط
                    </span>
                  )}
                </div>
              </section>

              {/* Round Fixtures */}
              <section
                aria-label="مباريات الجولة"
                className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
              >
                <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">
                  مباريات الجولة {career.currentRound}
                </h3>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentRoundFixtures.map((fix) => {
                    const hc = getWorldClubById(fix.homeClubId);
                    const ac = getWorldClubById(fix.awayClubId);
                    const isMine = fix.homeClubId === career.clubId || fix.awayClubId === career.clubId;
                    return (
                      <div
                        key={fix.id}
                        className={`flex items-center justify-between gap-2 rounded-lg px-3.5 py-2.5 border ${
                          isMine
                            ? 'bg-emerald-500/12 border-emerald-400/35'
                            : 'bg-[#0A130E] border-white/8'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <ClubCrest club={hc} size={22} />
                          <span className="text-xs font-semibold text-[var(--fcl-text)] truncate">{hc.shortName}</span>
                        </div>
                        <div className="font-mono-tabular text-xs font-bold text-emerald-300 px-2 shrink-0" dir="ltr">
                          {fix.played ? `${fix.homeGoals} - ${fix.awayGoals}` : 'VS'}
                        </div>
                        <div className="flex items-center justify-end gap-2 min-w-0 flex-1">
                          <span className="text-xs font-semibold text-[var(--fcl-text)] truncate">{ac.shortName}</span>
                          <ClubCrest club={ac} size={22} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {prevRoundFixtures.length > 0 && (
                  <div className="mt-5 pt-4 border-t border-white/8">
                    <div className="text-xs font-bold text-emerald-100/65 mb-2.5">
                      نتائج الجولة السابقة ({career.currentRound - 1})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {prevRoundFixtures.map((fix) => {
                        const hc = getWorldClubById(fix.homeClubId);
                        const ac = getWorldClubById(fix.awayClubId);
                        return (
                          <div
                            key={fix.id}
                            className="flex items-center justify-between gap-2 rounded-lg bg-[#0A130E]/70 border border-white/6 px-3 py-2 text-xs text-emerald-100/80"
                          >
                            <span className="truncate">{hc.name}</span>
                            <span className="font-mono-tabular font-bold text-[var(--fcl-text)] shrink-0" dir="ltr">
                              {fix.homeGoals} - {fix.awayGoals}
                            </span>
                            <span className="truncate text-left">{ac.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>
            </>
          )}
        </div>

      {/* Sidebar: Top Scorers & Global Hall of Fame */}
      <div className="lg:col-span-4 space-y-6">
        <section
          aria-label="ترتيب الهدافين"
          className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
        >
          <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">قائمة الهدافين</h3>
          <p className="text-xs text-emerald-100/55 mt-0.5">{league.nameAr}</p>

          <ul className="mt-4 divide-y divide-white/8">
            {career.topScorers.slice(0, 8).map((sc, idx) => {
              const scClub = getWorldClubById(sc.clubId);
              return (
                <li
                  key={sc.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="font-mono-tabular text-xs font-bold text-emerald-100/50 w-5">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`truncate ${
                          sc.isUserClub ? 'font-bold text-emerald-300' : 'font-semibold text-[var(--fcl-text)]'
                        }`}
                      >
                        {sc.name}
                      </div>
                      <div className="text-xs text-emerald-100/55 truncate">{scClub.name}</div>
                    </div>
                  </div>
                  <div className="text-left font-mono-tabular shrink-0">
                    <div className="font-extrabold text-[var(--fcl-text)]">{sc.goals} هدف</div>
                    <div className="text-[11px] text-emerald-100/55">{sc.assists} أسيست</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section
          aria-label="قاعة المشاهير العالمية"
          className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">قاعة المشاهير العالمية</h3>
              <p className="text-xs text-emerald-100/55 mt-0.5">أفضل المدربين المتزامنين سحابياً</p>
            </div>
          </div>

          {hallOfFame.length === 0 ? (
            <div className="mt-4 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-4 text-xs text-[var(--fcl-muted)] space-y-3">
              <p>
                {authUser
                  ? 'أكمل مبارياتك وتُوّج بالألقاب ليظهر اسمك هنا في ترتيب المدربين العالميين.'
                  : 'سجّل الدخول بحسابك لمزامنة مسيرتك والدخول في تصنيف قاعة المشاهير العالمية.'}
              </p>
              {!authUser && (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="h-9 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-bold text-xs cursor-pointer"
                >
                  تسجيل الدخول
                </button>
              )}
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-white/8">
              {hallOfFame.slice(0, 10).map((entry, idx) => {
                const isSelf = authUser?.uid === entry.ownerId;
                return (
                  <li
                    key={entry.ownerId}
                    className={`py-2.5 flex items-center justify-between gap-3 text-sm ${
                      isSelf ? 'text-emerald-300' : 'text-[var(--fcl-text)]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-bold truncate">
                        #{idx + 1} · {entry.coachName}
                      </div>
                      <div className="text-xs text-[var(--fcl-muted)] truncate">
                        {entry.clubName} · {entry.leagueName}
                      </div>
                    </div>
                    <div className="text-left font-mono-tabular shrink-0">
                      <div className="font-bold text-amber-300">{entry.trophiesCount} لقب</div>
                      <div className="text-[11px] text-[var(--fcl-muted)]">
                        سمعة {entry.reputation} · {entry.careerWins} فوز
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
      </div>
    </div>
  );
};
