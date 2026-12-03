import React, { useMemo, useState } from 'react';
import { ManagerCareerState, SquadPlayer } from '../../types/career';
import { computePlayerDetailedAttrs, getWorldClubById } from '../../data/worldDatabase';
import { computeAnalyticsOverview } from '../../game/managerEngine';
import { nextOpponentReport, tacticalIntelligence, matchPreparation, type knownClubForm } from '../../game/competitionHub';
import { reviewMatchLineup } from '../../game/preMatchLineup';
import { matchReadiness } from '../../game/medicalEngine';
import { BarChart3, Crosshair, Activity } from 'lucide-react';

interface AnalyticsHubTabProps {
  career: ManagerCareerState;
  onGoToTab: (tab: 'squad'|'development'|'dashboard') => void;
}

const RADAR_AXES = ['التسديد', 'التمرير', 'المراوغة', 'الدفاع', 'السرعة', 'الرؤية'] as const;

function getPlayerRadarValues(player: SquadPlayer): number[] {
  const d = computePlayerDetailedAttrs(player);
  return [
    d.technical[0]?.value ?? player.ca, // Finishing
    d.technical[1]?.value ?? player.ca, // Passing
    d.technical[2]?.value ?? player.ca, // Dribbling
    d.technical[4]?.value ?? player.ca, // Tackling
    d.physical[0]?.value ?? player.ca, // Pace
    d.mental[1]?.value ?? player.ca, // Vision
  ];
}

function buildRadarPolygon(values: number[], cx: number, cy: number, radius: number): string {
  return values
    .map((val, i) => {
      const angle = (Math.PI * 2 * i) / values.length - Math.PI / 2;
      const r = (Math.max(20, Math.min(100, val)) / 100) * radius;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}


function RecordedForm({label,form}:{label:string;form:ReturnType<typeof knownClubForm>}) {
 const labels={W:'فوز',D:'تعادل',L:'خسارة'};
 return <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3 space-y-2" data-testid="recorded-form">
  <h4 className="font-bold text-sm">{label}</h4>
  {form.matches.length===0?<p className="text-xs text-[var(--fcl-muted)]">لا توجد نتائج مؤكدة مؤرخة في السجل المتاح.</p>:<>
   <p className="text-xs">العينة: {form.matches.length}/5 · فوز {form.wins} · تعادل {form.draws} · خسارة {form.losses}</p>
   <p className="text-xs">له {form.gf} أهداف · عليه {form.ga} أهداف</p>
   <div className="flex flex-wrap gap-1">{form.matches.map(m=><span key={m.competitionId+':'+m.id} title={labels[m.outcome]} className={'rounded px-2 py-1 text-xs font-bold '+(m.outcome==='W'?'bg-emerald-700 text-white':m.outcome==='L'?'bg-red-700 text-white':'bg-slate-600 text-white')}>{labels[m.outcome]}</span>)}</div>
   <ul className="space-y-1 text-xs">{form.matches.map(m=><li key={m.competitionId+':'+m.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-t border-[var(--fcl-border)] pt-2"><span className="min-w-0 break-words">{getWorldClubById(m.opponentId).name} <small className="block text-[var(--fcl-muted)]">{m.date} · {m.home?'داخل الأرض':'خارج الأرض'}</small></span><b dir="ltr">{m.gf} – {m.ga}</b></li>)}</ul>
  </>}
 </div>;
}

export const AnalyticsHubTab: React.FC<AnalyticsHubTabProps> = ({ career, onGoToTab }) => {
  const analytics = useMemo(() => computeAnalyticsOverview(career), [career]);
  const sortedSquad = useMemo(() => [...career.squad].sort((a, b) => b.ca - a.ca), [career.squad]);
  const defaultOutfield = useMemo(() => {
    const outfield = sortedSquad.filter((p) => p.role !== 'GK');
    return outfield.length >= 2 ? outfield : sortedSquad;
  }, [sortedSquad]);

  const [playerAId, setPlayerAId] = useState<string>(() => defaultOutfield[0]?.id ?? '');
  const [playerBId, setPlayerBId] = useState<string>(() => defaultOutfield[1]?.id ?? defaultOutfield[0]?.id ?? '');

  const playerA = sortedSquad.find((p) => p.id === playerAId) ?? sortedSquad[0];
  const playerB = sortedSquad.find((p) => p.id === playerBId) ?? sortedSquad[1] ?? sortedSquad[0];

  const radarA = useMemo(() => (playerA ? getPlayerRadarValues(playerA) : [70, 70, 70, 70, 70, 70]), [playerA]);
  const radarB = useMemo(() => (playerB ? getPlayerRadarValues(playerB) : [70, 70, 70, 70, 70, 70]), [playerB]);

  const opponentReport = useMemo(() => nextOpponentReport(career), [career]);
  const nextOpp = opponentReport ? getWorldClubById(opponentReport.opponentId) : null;
  const preparation=useMemo(()=>matchPreparation(career,opponentReport),[career,opponentReport]);
  const intelligence = useMemo(() => {
    if(!opponentReport)return null;
    const review=reviewMatchLineup(career,opponentReport.next.competitionId);
    const readiness=career.squad.filter(p=>review.ids.has(p.id)&&p.injuredRounds===0&&!review.suspendedIds.has(p.id)).map(matchReadiness);
    return tacticalIntelligence(opponentReport.own,opponentReport.opponent,readiness,career.tactics.pressing);
  },[career,opponentReport]);

  const maxXG = useMemo(() => {
    const peak = Math.max(
      2.5,
      ...analytics.xgSeries.map((pt) => Math.max(pt.xgFor, pt.xgAgainst))
    );
    return Number((peak + 0.4).toFixed(1));
  }, [analytics.xgSeries]);

  // SVG xG Line Chart coordinates
  const chartW = 540;
  const chartH = 190;
  const padX = 34;
  const padY = 20;
  const plotW = chartW - padX * 2;
  const plotH = chartH - padY * 2;

  const xgPoints = analytics.xgSeries.map((pt, idx) => {
    const x =
      analytics.xgSeries.length === 1
        ? padX + plotW / 2
        : padX + (idx / (analytics.xgSeries.length - 1)) * plotW;
    const yFor = padY + plotH - (pt.xgFor / maxXG) * plotH;
    const yAgainst = padY + plotH - (pt.xgAgainst / maxXG) * plotH;
    return { ...pt, x, yFor, yAgainst };
  });

  const xgForPath = xgPoints.map((p) => `${p.x.toFixed(1)},${p.yFor.toFixed(1)}`).join(' ');
  const xgAgainstPath = xgPoints.map((p) => `${p.x.toFixed(1)},${p.yAgainst.toFixed(1)}`).join(' ');

  return (
    <div className="space-y-6">
      <section data-testid="match-preparation" className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-4 space-y-3">
        <h3 className="font-display font-bold text-lg">مركز التحضير للمباراة</h3>
        {preparation&&nextOpp ? <>
          <p className="text-sm font-semibold break-words">{nextOpp.name} · {opponentReport?.next.competitionName} · {preparation.date}</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <div className="rounded border border-[var(--fcl-border)] p-2">الأيام المتبقية <b className="block text-lg">{preparation.days}</b></div>
            <div className="rounded border border-[var(--fcl-border)] p-2">المراكز المشغولة <b data-testid="preparation-lineup-count" className="block text-lg">{preparation.filled}/11</b></div>
            <div className="rounded border border-[var(--fcl-border)] p-2">متوسط جاهزية المختارين المتاحين <b className="block text-lg">{preparation.averageReadiness===null?'—':preparation.averageReadiness+'%'}</b></div>
            <div className="rounded border border-[var(--fcl-border)] p-2">نتائج الخصم المعروفة <b className="block text-lg">{preparation.opponentSample}/5</b></div>
          </div>
          <p data-testid="preparation-lineup-status" className={preparation.lineupValid?'text-sm font-bold text-emerald-500':'text-sm font-bold text-red-500'}>{preparation.lineupValid?'التشكيلة صالحة وفق المراجعة الحالية':'التشكيلة تحتاج إلى تصحيح قبل المباراة'}</p>
          {preparation.blockers.map((v,i)=><p key={i} className="text-xs text-red-500">{v}</p>)}
          {preparation.warnings.map((v,i)=><p key={i} className="text-xs text-amber-500">{v}</p>)}
          <div className="rounded-lg border border-[var(--fcl-border)] p-3 space-y-2 text-xs">
            <h4 className="font-bold text-sm">التدريب والاستشفاء</h4>
            <p>الشدة الأسبوعية الحالية: {({recovery:'استشفاء',balanced:'متوازنة',intense:'مكثفة'})[preparation.intensity]} · {preparation.trained?'تم تسجيل تدريب الجولة':'لم يسجل تدريب الجولة'}</p>
            <p data-testid="preparation-training-advice">{preparation.trainingAdvice==='recovery'?'اقتراح: راجع الاستشفاء للاعبين منخفضي الجاهزية.':preparation.trainingAdvice==='light'?'اقتراح: تجنب الأحمال المرتفعة مع اقتراب المباراة.':'اقتراح: حافظ على أحمال متوازنة وراجع احتياجات الفريق.'}</p>
            {preparation.low.map(p=><p key={p.id}>{p.name} · {p.readiness}%</p>)}
          </div>
          {preparation.replacements.map(r=><div key={r.slot} className="rounded border border-[var(--fcl-border)] p-2 text-xs"><b>بدائل طبيعية للمركز {r.slot+1} · {r.player}</b><p>{r.candidates.length?r.candidates.map(p=>p.name+' '+p.readiness+'%').join(' · '):'لا يوجد بديل طبيعي جاهز في الدكة.'}</p></div>)}
          <div className="rounded border border-[var(--fcl-border)] p-3 text-xs space-y-1"><h4 className="font-bold">أولويات المراجعة التكتيكية</h4>{preparation.advice.map(a=><p key={a.id}>{a.action}</p>)}</div>
          <div className="flex flex-wrap gap-2">
            {([{tab:'squad',label:'مراجعة التشكيلة والتكتيك'},{tab:'development',label:'فتح التدريب والتطوير'},{tab:'dashboard',label:'العودة للمباراة القادمة'}] as const).map(a=><button key={a.tab} type="button" data-testid={'preparation-go-'+a.tab} onClick={()=>onGoToTab(a.tab)} className="rounded-lg border border-[var(--fcl-primary)] px-3 py-2 text-xs font-bold">{a.label}</button>)}
          </div>
          <section data-testid="discipline-panel" className="rounded-lg border border-[var(--fcl-border)] p-3 space-y-2 text-xs">
            <h4 className="font-bold text-sm">الانضباط والإيقافات</h4>
            <p>حد الإنذارات: {preparation.discipline.limit} · التراكم أو الإنذار الثاني: مباراة واحدة؛ الطرد المباشر: مباراتان في المسابقة نفسها.</p>
            <p data-testid="discipline-suspended-count">الموقوفون: {preparation.discipline.suspendedIds.size}</p>
            {preparation.discipline.players.length===0?<p>لا توجد بطاقات مسجلة في النظام الجديد لهذه المسابقة.</p>:preparation.discipline.players.map(p=><div key={p.playerId} className="rounded border border-[var(--fcl-border)] p-2"><b>{p.name}</b> · إنذارات {p.yellow} · طرد مباشر {p.directReds} · طرد بإنذارين {p.secondYellowReds} · {p.pending?'موقوف '+p.pending+' مباراة':'متاح'} · إيقافات منفذة {p.served}</div>)}
            <p className="text-[var(--fcl-muted)]">قواعد محاكاة مبسطة، تبدأ من المباريات المسجلة بعد التحديث ولا ترحل بين المسابقات أو المواسم. لا تُضاف إنذارات مباراة الطرد بإنذارين إلى التراكم. قواعد اللعبة ليست لوائح البطولات الرسمية.</p>
          </section>
          <p className="text-xs text-[var(--fcl-muted)]">لوحة مراجعة فقط: لا تغيّر التشكيلة أو التدريب. الإيقافات تدخل ضمن مراجعة أهلية التشكيلة الحالية.</p>
        </>:<p className="text-xs text-[var(--fcl-muted)]">لا توجد مباراة قادمة مؤكدة لفريقك.</p>}
      </section>
      {/* Top KPI Summary */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-4">
          <div className="text-xs text-[var(--fcl-muted)]">معدل الأهداف المتوقعة (xG)</div>
          <div className="mt-1 font-mono-tabular font-extrabold text-2xl text-[#10B981]">
            {analytics.avgXGFor.toFixed(2)}
          </div>
          <div className="mt-1 text-[11px] text-[var(--fcl-muted)]">لصالح فريقك / مباراة</div>
        </div>
        <div className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-4">
          <div className="text-xs text-[var(--fcl-muted)]">معدل الأهداف المستقبلة (xGA)</div>
          <div className="mt-1 font-mono-tabular font-extrabold text-2xl text-[#EF4444]">
            {analytics.avgXGAgainst.toFixed(2)}
          </div>
          <div className="mt-1 text-[11px] text-[var(--fcl-muted)]">ضد مرماك / مباراة</div>
        </div>
        <div className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-4">
          <div className="text-xs text-[var(--fcl-muted)]">نسبة الفوز على أرضك</div>
          <div className="mt-1 font-mono-tabular font-extrabold text-2xl text-[#38BDF8]">
            {analytics.homeWinRate}%
          </div>
          <div className="mt-1 text-[11px] text-[var(--fcl-muted)]">مباريات المضيف</div>
        </div>
        <div className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-4">
          <div className="text-xs text-[var(--fcl-muted)]">نسبة الفوز خارج الديار</div>
          <div className="mt-1 font-mono-tabular font-extrabold text-2xl text-[#F59E0B]">
            {analytics.awayWinRate}%
          </div>
          <div className="mt-1 text-[11px] text-[var(--fcl-muted)]">مباريات الضيف</div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* xG vs xGA Trend SVG Chart */}
        <section
          aria-label="منحنى الأهداف المتوقعة xG"
          className="lg:col-span-7 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 flex flex-col justify-between"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#38BDF8]" />
              <div>
                <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
                  اتجاه الأداء الهجومي والدفاعي (xG مقابل xGA)
                </h2>
                <p className="text-xs text-[var(--fcl-muted)]">
                  آخر {analytics.xgSeries.length} مواجهات مسجلة في محرك التحليل
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-[#10B981]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                xG لصالحك
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#EF4444]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444]" />
                xGA ضدك
              </span>
            </div>
          </div>

          <div dir="ltr" className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH + 24}`}
              className="w-full h-auto min-w-[340px]"
              role="img"
              aria-label="رسم بياني لمقارنة xG و xGA"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padY + plotH - ratio * plotH;
                const val = (ratio * maxXG).toFixed(1);
                return (
                  <g key={ratio}>
                    <line
                      x1={padX}
                      y1={y}
                      x2={chartW - padX}
                      y2={y}
                      stroke="currentColor"
                      strokeOpacity="0.12"
                      strokeDasharray="3 3"
                    />
                    <text
                      x={padX - 6}
                      y={y + 4}
                      textAnchor="end"
                      fill="currentColor"
                      fillOpacity="0.55"
                      fontSize="10"
                      className="font-mono-tabular"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {xgPoints.length > 1 && (
                <>
                  <polyline
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                    points={xgForPath}
                  />
                  <polyline
                    fill="none"
                    stroke="#EF4444"
                    strokeWidth="2.5"
                    strokeDasharray="5 3"
                    strokeLinejoin="round"
                    points={xgAgainstPath}
                  />
                </>
              )}

              {xgPoints.map((pt, i) => (
                <g key={`${pt.round}-${i}`}>
                  <circle cx={pt.x} cy={pt.yFor} r="4.5" fill="#10B981" />
                  <circle cx={pt.x} cy={pt.yAgainst} r="4" fill="#EF4444" />
                  <text
                    x={pt.x}
                    y={chartH + 14}
                    textAnchor="middle"
                    fill="currentColor"
                    fillOpacity="0.65"
                    fontSize="10"
                  >
                    {pt.round === 0 ? pt.opponentShort : `ج${pt.round} ${pt.opponentShort}`}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--fcl-border)] flex items-start gap-2.5 text-xs text-[var(--fcl-muted)]">
            <Activity className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
            <span>{analytics.pressStyleNoteAr}</span>
          </div>
        </section>

        {/* Interactive 2-Player SVG Radar Comparison */}
        <section
          aria-label="مقارنة رادارية بين لاعبين"
          className="lg:col-span-5 rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
        >
          <div className="flex items-center gap-2 mb-3">
            <Crosshair className="w-5 h-5 text-[#10B981]" />
            <h2 className="font-display font-bold text-lg text-[var(--fcl-text)]">
              مقارنة رادارية بين لاعبي الفريق
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2.5 mb-4">
            <label className="text-[11px] font-bold text-[#10B981] block">
              اللاعب الأول
              <select
                aria-label="اختيار اللاعب الأول للمقارنة"
                value={playerA?.id ?? ''}
                onChange={(e) => setPlayerAId(e.target.value)}
                className="mt-1 w-full h-9 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] px-2 text-xs text-[var(--fcl-text)] font-semibold"
              >
                {sortedSquad.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.role})
                  </option>
                ))}
              </select>
            </label>
            <label className="text-[11px] font-bold text-[#38BDF8] block">
              اللاعب الثاني
              <select
                aria-label="اختيار اللاعب الثاني للمقارنة"
                value={playerB?.id ?? ''}
                onChange={(e) => setPlayerBId(e.target.value)}
                className="mt-1 w-full h-9 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] px-2 text-xs text-[var(--fcl-text)] font-semibold"
              >
                {sortedSquad.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.role})
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="flex justify-center">
            <svg viewBox="0 0 260 230" className="w-full max-w-[260px] h-auto" role="img" aria-label="رادار مقارنة اللاعبين">
              {[0.33, 0.66, 1].map((scale) => (
                <polygon
                  key={scale}
                  points={buildRadarPolygon([100, 100, 100, 100, 100, 100], 130, 115, 78 * scale)}
                  fill="none"
                  stroke="currentColor"
                  strokeOpacity="0.16"
                />
              ))}

              {RADAR_AXES.map((label, i) => {
                const angle = (Math.PI * 2 * i) / RADAR_AXES.length - Math.PI / 2;
                const lx = 130 + Math.cos(angle) * 98;
                const ly = 115 + Math.sin(angle) * 95;
                const ex = 130 + Math.cos(angle) * 78;
                const ey = 115 + Math.sin(angle) * 78;
                return (
                  <g key={label}>
                    <line x1={130} y1={115} x2={ex} y2={ey} stroke="currentColor" strokeOpacity="0.14" />
                    <text
                      x={lx}
                      y={ly + 4}
                      textAnchor="middle"
                      fill="currentColor"
                      fillOpacity="0.8"
                      fontSize="10"
                      fontWeight="700"
                    >
                      {label}
                    </text>
                  </g>
                );
              })}

              <polygon
                points={buildRadarPolygon(radarA, 130, 115, 78)}
                fill="#10B981"
                fillOpacity="0.28"
                stroke="#10B981"
                strokeWidth="2"
              />
              <polygon
                points={buildRadarPolygon(radarB, 130, 115, 78)}
                fill="#38BDF8"
                fillOpacity="0.24"
                stroke="#38BDF8"
                strokeWidth="2"
              />
            </svg>
          </div>

          {playerA && playerB && (
            <div className="mt-2 grid grid-cols-3 gap-1 text-center text-[11px] font-mono-tabular border-t border-[var(--fcl-border)] pt-3">
              <div className="text-[#10B981] font-bold truncate">{playerA.name.split(' ')[0]}</div>
              <div className="text-[var(--fcl-muted)]">المحور</div>
              <div className="text-[#38BDF8] font-bold truncate">{playerB.name.split(' ')[0]}</div>
              {RADAR_AXES.map((axis, idx) => (
                <React.Fragment key={axis}>
                  <div className="font-bold text-[var(--fcl-text)]">{radarA[idx]}</div>
                  <div className="text-[var(--fcl-muted)]">{axis}</div>
                  <div className="font-bold text-[var(--fcl-text)]">{radarB[idx]}</div>
                </React.Fragment>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* RC20.0: evidence-based report, read-only and competition-aware */}
      <section data-testid="opponent-intelligence" className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-4 space-y-3">
        <h3 className="font-display font-bold text-lg">تقرير الخصم القادم</h3>
        {opponentReport && nextOpp ? <>
          <div className="rounded-lg bg-[var(--fcl-surface)] p-3">
            <h4 className="font-bold break-words">{nextOpp.name}</h4>
            <p className="text-xs text-[var(--fcl-muted)]">{opponentReport.next.competitionName} · {opponentReport.next.date} · {opponentReport.next.homeClubId===career.clubId?'داخل الأرض':'خارج الأرض'}</p>
            <p className="text-xs mt-2">القوة المرجعية للنادي: {nextOpp.strength}/99 · نجوم قاعدة البيانات: {nextOpp.starPlayers.slice(0,3).map(p=>p.name).join(' · ')||'غير متاح'}</p>
            <p className="text-xs text-[var(--fcl-muted)]">هذه بيانات مرجعية وليست تشكيلة الخصم الفعلية.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <RecordedForm label="آخر نتائج فريقك" form={opponentReport.own}/>
            <RecordedForm label="آخر نتائج الخصم" form={opponentReport.opponent}/>
            <RecordedForm label="المواجهات المباشرة المعروفة" form={opponentReport.headToHead}/>
          </div>
          {intelligence&&<section data-testid="tactical-intelligence" className="rounded-lg border border-[var(--fcl-border)] bg-[var(--fcl-surface)] p-3 space-y-3">
            <h4 className="font-bold text-base">الذكاء التكتيكي قبل المباراة</h4>
            <p className="text-xs text-[var(--fcl-muted)]">مؤشرات وصفية من آخر خمس نتائج كحد أقصى؛ ليست تنبؤات أو كشفاً لخطة الخصم.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {([{label:'فريقك',p:intelligence.ownProfile},{label:'الخصم',p:intelligence.opponentProfile}]).map(({label,p})=><div key={label} className="rounded-lg border border-[var(--fcl-border)] p-3 text-xs space-y-1">
                <h5 className="font-bold">{label} · {p.n}/5 مباريات</h5>
                <p>{p.coverage==='insufficient'?'عينة غير كافية':'عينة محدودة'}</p>
                <p>معدل التسجيل: {p.goalsPerMatch===null?'—':p.goalsPerMatch.toFixed(2)} · الاستقبال: {p.concededPerMatch===null?'—':p.concededPerMatch.toFixed(2)}</p>
                <p>شباك نظيفة: {p.n?p.cleanSheets:'—'} · بلا تسجيل: {p.n?p.failedToScore:'—'}</p>
              </div>)}
            </div>
            <p className="text-xs">جاهزية التشكيلة المختارة: {intelligence.selectedCount}/11 · أقل من 65%: {intelligence.lowReadiness}</p>
            <div className="space-y-2">{intelligence.advice.map(a=><article key={a.id} data-testid={'tactical-advice-'+a.id} className="rounded-lg border border-[var(--fcl-border)] p-3 text-xs space-y-1">
              <h5 className={a.priority==='caution'?'font-bold text-amber-500':'font-bold text-[var(--fcl-text)]'}>{a.priority==='caution'?'تنبيه':a.priority==='review'?'اقتراح للمراجعة':'معلومة'}</h5>
              <p>{a.reason}</p><p className="font-semibold">{a.action}</p>
            </article>)}</div>
            <p className="text-xs text-[var(--fcl-muted)]">حدود تحليل تجريبية: 3 مباريات على الأقل، معدل هدفين أو أكثر، أو تكرار في 60% من العينة. التوصيات اختيارية ولا تعدّل التكتيك أو التشكيلة.</p>
          </section>}
          <p className="text-xs text-[var(--fcl-muted)]">النتائج المؤكدة المؤرخة حتى {opponentReport.throughDate} من المسابقات المتاحة في حفظ الموسم الحالي فقط. غياب البيانات لا يعني ضعف الخصم؛ لا توجد توقعات مصطنعة أو تغييرات تكتيكية تلقائية.</p>
        </>:<p className="text-xs text-[var(--fcl-muted)]">لا توجد مباراة قادمة مؤكدة لفريقك.</p>}
      </section>
    </div>
  );
};
