import { currentCalendarDate, unifiedCalendar, weekday } from "../../game/unifiedCalendarEngine";
import { travelPlan } from "../../game/travelCalendarEngine";
import React from 'react';
import { ManagerCareerState } from '../../types/career';
import { WEEKLY_TRAINING_SCHEDULE, getWorldClubById } from '../../data/worldDatabase';
import {
  DAILY_TIMELINE_SLOTS,
  DAY_NAMES_AR,
  DEFAULT_CLOCK,
  getNextUserFixture,
} from '../../game/managerEngine';
import { Calendar, Clock, CloudSun, CheckCircle2, Play, FastForward } from 'lucide-react';

interface AgendaTabProps {
  career: ManagerCareerState;
  onAdvanceTime: (mode: 'hour' | 'day' | 'matchday') => void;
  onCompleteSlot: (slotId: string) => void;
  onPlayMatch2D: () => void;
  onPlayMatch3D: () => void;
  onSimulateMatch: () => void;
}

export const AgendaTab: React.FC<AgendaTabProps> = ({
  career,
  onAdvanceTime,
  onCompleteSlot,
  onPlayMatch2D,
  onPlayMatch3D,
  onSimulateMatch,
}) => {
  const clock = career.board.clock ?? DEFAULT_CLOCK;
  const date = currentCalendarDate(career);
  const dayName = DAY_NAMES_AR[weekday(date)] ?? DAY_NAMES_AR[0];
  const [filter,setFilter] = React.useState("all");
  const [history,setHistory] = React.useState(false);
  const upcoming = React.useMemo(()=>unifiedCalendar(career),[career]);
  const allEvents = React.useMemo(()=>history?unifiedCalendar(career,true):upcoming,[career,history,upcoming]);
  const displayed = allEvents.filter(f => (history ? f.played : !f.played) && (f.homeClubId===career.clubId || f.awayClubId===career.clubId) && (filter==="all" || f.competitionType===filter));
  const nextFixture = getNextUserFixture(career);
  const event = upcoming.find(f=>f.homeClubId===career.clubId||f.awayClubId===career.clubId);
  const trip = event ? travelPlan(career, event) : null;
  const isMatchDay = !!upcoming[0] && date === upcoming[0].date && clock.hour >= 17;
  const nextEvent=upcoming[0];
  const opponentClub=nextEvent&&(nextEvent.homeClubId===career.clubId||nextEvent.awayClubId===career.clubId)?getWorldClubById(nextEvent.homeClubId===career.clubId?nextEvent.awayClubId:nextEvent.homeClubId):null;

  return (
    <div className="space-y-6">
      {trip && <section className="rounded-xl border border-[var(--fcl-border)] p-4 bg-[var(--fcl-card)]">
        <h3 className="font-bold">السفر وضغط المباريات</h3>
        <p>موعد المحاكاة: {trip.date} · أيام الراحة: {trip.restDays}</p>
        <p>المسافة: {trip.km} كم ({trip.estimated ? 'تقديرية' : 'خط مستقيم'}) · {({none:'داخل الميدان',bus:'حافلة',train:'قطار',plane:'طائرة'})[trip.mode]} · {trip.hours} ساعة</p>
        <p>تكلفة تقديرية: €{trip.cost.toLocaleString()} · عبء الإرهاق: {trip.burden}/18</p>
        {trip.burden >= 6 && <p>توصية: تدوير التشكيلة وتخفيف الحمل التدريبي.</p>}
      </section>}
      <section className="rounded-xl border border-[var(--fcl-border)] p-4 bg-[var(--fcl-card)]">
        <h3 className="font-bold mb-3">التقويم الموحد — جميع المسابقات</h3>
        <div className="flex flex-wrap gap-2 mb-3"><button onClick={()=>setHistory(false)} aria-pressed={!history}>القادمة</button><button onClick={()=>setHistory(true)} aria-pressed={history}>النتائج السابقة</button><select aria-label="المسابقة" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">كل المسابقات</option><option value="league">الدوري</option><option value="cup">الكؤوس</option><option value="super">السوبر</option><option value="promotion">ملحق الصعود</option><option value="europe">أوروبا</option></select></div>
        {displayed.length===0 && <p>لا توجد مباريات في هذا العرض.</p>}
        {displayed.map(f => <div key={f.id} className="flex flex-wrap justify-between gap-2 py-2 border-b border-[var(--fcl-border)]"><span>{f.date} · {String(f.kickoffHour).padStart(2,"0")}:00</span><span>{getWorldClubById(f.homeClubId).name} × {getWorldClubById(f.awayClubId).name}</span><span>{f.competitionName} · {f.round} {f.played ? `· ${f.homeGoals} - ${f.awayGoals}` : ""}</span></div>)}
        <p className="text-xs opacity-70 mt-2">{displayed.length} مباراة · {history?"سجل النتائج":"المواعيد القادمة"}</p>
        <p className="text-xs opacity-70 mt-2">المواعيد محاكاة وليست التقويم الرسمي.</p>
      </section>
      {/* Live In-Game Clock, Weather & Time Advance Controls */}
      <section className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8]">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-[#38BDF8]">
                الأجندة الزمنية للمدرب · الموسم {career.season} · الجولة {career.currentRound}
              </div>
              <h2 className="mt-0.5 font-display font-bold text-xl text-[var(--fcl-text)] flex flex-wrap items-center gap-2">
                <span>{dayName} · {date}</span>
                <span className="font-mono-tabular text-[#10B981]">
                  {String(clock.hour).padStart(2, '0')}:00
                </span>
                <span className="text-xs font-normal text-[var(--fcl-muted)] inline-flex items-center gap-1">
                  <CloudSun className="w-4 h-4 text-[#F59E0B]" />
                  {clock.weatherAr} · {clock.tempC}°C
                </span>
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onAdvanceTime('hour')}
              className="h-9 px-3.5 rounded-lg bg-[var(--fcl-surface)] hover:bg-[var(--fcl-elevated)] border border-[var(--fcl-border)] text-xs font-bold text-[var(--fcl-text)] whitespace-nowrap cursor-pointer"
            >
              +2 ساعة
            </button>
            <button
              type="button"
              onClick={() => onAdvanceTime('day')}
              className="h-9 px-3.5 rounded-lg bg-[var(--fcl-surface)] hover:bg-[var(--fcl-elevated)] border border-[var(--fcl-border)] text-xs font-bold text-[var(--fcl-text)] whitespace-nowrap cursor-pointer"
            >
              اليوم التالي
            </button>
            <button
              type="button"
              onClick={() => isMatchDay ? onSimulateMatch() : onAdvanceTime('matchday')}
              disabled={!upcoming.length}
              className="h-9 px-4 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#05120B] text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <FastForward className="w-3.5 h-3.5" />
              {isMatchDay ? "محاكاة الحدث القادم" : "متابعة إلى الحدث القادم"}
            </button>
          </div>
        </div>

        {isMatchDay && !opponentClub && <button onClick={onSimulateMatch}>محاكاة المباراة القادمة</button>}
        {isMatchDay && opponentClub && (
          <div className="mt-4 pt-4 border-t border-[var(--fcl-border)] flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold text-[#10B981]">
              موعد المباراة الرسمية أمام {opponentClub.name} حان الآن — تشكيلة {career.tactics.formation} جاهزة!
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSimulateMatch}
                className="h-9 px-4 rounded-lg bg-[var(--fcl-surface)] hover:bg-[var(--fcl-elevated)] border border-[var(--fcl-border)] text-xs font-bold text-[var(--fcl-text)] whitespace-nowrap cursor-pointer"
              >
                محاكاة فورية
              </button>
              {opponentClub && (
                <button type="button" onClick={onPlayMatch3D} className="h-9 px-4 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] text-xs font-bold">قيادة المباراة 3D</button>
              )}
              <button
                type="button"
                onClick={onPlayMatch2D}
                className="h-9 px-4 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#05120B] text-xs font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                قيادة المباراة 2D
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Interactive 07:00 - 21:00 Daily Timeline */}
      <section className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">
              الخط الزمني اليومي للمدرب (07:00 — 21:00)
            </h3>
            <p className="text-xs text-[var(--fcl-muted)] mt-0.5">
              نفّذ مهامك اليومية مباشرة لرفع جاهزية الفريق، ثقة الإدارة، وتوازنك الشخصي.
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-bold text-[#10B981]">
            المنجز اليوم: {clock.completedSlots.length} / {DAILY_TIMELINE_SLOTS.length}
          </span>
        </div>

        <div className="divide-y divide-[var(--fcl-border)] border-t border-[var(--fcl-border)]">
          {DAILY_TIMELINE_SLOTS.map((slot) => {
            const done = clock.completedSlots.includes(slot.id);
            const isCurrentWindow = !done && Math.abs(slot.hour - clock.hour) <= 1;

            return (
              <div
                key={slot.id}
                className={`py-3.5 px-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                  isCurrentWindow ? 'bg-[#10B981]/6 rounded-lg px-3' : ''
                }`}
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <span
                    className={`font-mono-tabular text-xs font-extrabold w-12 shrink-0 ${
                      done ? 'text-[#10B981]' : isCurrentWindow ? 'text-[#F59E0B]' : 'text-[var(--fcl-muted)]'
                    }`}
                  >
                    {slot.timeLabel}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--fcl-text)]">{slot.titleAr}</div>
                    <div className="text-xs text-[var(--fcl-muted)] mt-0.5">
                      {slot.categoryAr} · <span className="text-[#38BDF8]">{slot.effectAr}</span>
                    </div>
                  </div>
                </div>

                <div className="shrink-0">
                  {done ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#10B981]">
                      <CheckCircle2 className="w-4 h-4" />
                      تم الإنجاز
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onCompleteSlot(slot.id)}
                      className="h-8 px-4 rounded-lg bg-[var(--fcl-surface)] hover:bg-[#10B981] hover:text-[#05120B] border border-[var(--fcl-border)] text-xs font-bold text-[var(--fcl-text)] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      تنفيذ النشاط
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7-Day Weekly Calendar Strip */}
      <section className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
        <div className="flex items-center gap-2 mb-4">
          <Calendar className="w-4 h-4 text-[#10B981]" />
          <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">
            التقويم الأسبوعي للفريق (الإثنين — الأحد)
          </h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {WEEKLY_TRAINING_SCHEDULE.map((day, idx) => {
            const isToday = idx === clock.dayIndex;
            return (
              <div
                key={day.dayAr}
                className={`rounded-lg p-3 border flex flex-col justify-between gap-2 ${
                  isToday
                    ? 'bg-[#10B981]/12 border-[#10B981]/50'
                    : 'bg-[var(--fcl-surface)] border-[var(--fcl-border)]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold text-[var(--fcl-text)]">{day.dayAr}</span>
                  <span
                    className={`text-[10px] font-bold ${
                      day.intensity === 'مباراة'
                        ? 'text-[#10B981]'
                        : day.intensity === 'عالٍ'
                          ? 'text-[#F59E0B]'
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
            );
          })}
        </div>
      </section>
    </div>
  );
};
