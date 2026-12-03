import React, { useState } from 'react';
import { CoachLicense, DailySchedule, JobOffer, ManagerCareerState } from '../../types/career';
import { DEFAULT_DAILY_SCHEDULE, formatMoneyAr } from '../../game/managerEngine';
import { JobInterviewModal } from '../JobInterviewModal';

interface PersonalLifeTabProps {
  career: ManagerCareerState;
  onLifeAction: (
    action: 'family_rest' | 'upgrade_housing' | 'upgrade_car' | 'study_license' | 'learn_language'
  ) => void;
  onAcceptJob: (offerId: string) => void;
  onUpdateDailySchedule: (schedule: DailySchedule) => void;
}

const HOUSING_LABELS: Record<1 | 2 | 3, string> = {
  1: 'شقة عصرية',
  2: 'فيلا عائلية راقية',
  3: 'قصر فاخر خاص',
};

const CAR_LABELS: Record<1 | 2 | 3, string> = {
  1: 'سيارة عملية يومية',
  2: 'سيارة رياضية فاخرة',
  3: 'أسطول سيارات فارهة',
};

const LICENSE_ORDER: CoachLicense[] = [
  'رخصة ابتدائية',
  'رخصة قارية B',
  'رخصة قارية A',
  'UEFA Pro / عالمية',
];

function LifeBar({ label, value, colorClass }: { label: string; value: number; colorClass: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1.5">
        <span className="text-[var(--fcl-muted)] font-medium">{label}</span>
        <span className="font-mono-tabular font-bold text-[var(--fcl-text)]">{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-[var(--fcl-elevated)] overflow-hidden">
        <div
          className={`h-full rounded-full ${colorClass}`}
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
}

const SCHEDULE_FIELDS: Array<{ key: keyof DailySchedule; labelAr: string; hintAr: string }> = [
  { key: 'sleep', labelAr: 'النوم والراحة', hintAr: '7+ ساعات تحافظ على الطاقة' },
  { key: 'training', labelAr: 'التدريب الميداني', hintAr: 'العمل اليومي في الملعب' },
  { key: 'tactics', labelAr: 'تحليل الفيديو والتكتيك', hintAr: '3+ ساعات ترفع التحليل' },
  { key: 'education', labelAr: 'التكوين والشهادات', hintAr: 'تطوير المسار التدريبي' },
  { key: 'family', labelAr: 'العائلة والحياة الخاصة', hintAr: '3+ ساعات ترفع السعادة' },
  { key: 'rest', labelAr: 'الترفيه والاستجمام', hintAr: 'توازن نفسي يومي' },
];

export const PersonalLifeTab: React.FC<PersonalLifeTabProps> = ({
  career,
  onLifeAction,
  onAcceptJob,
  onUpdateDailySchedule,
}) => {
  const pl = career.personalLife;
  const [draftSchedule, setDraftSchedule] = useState<DailySchedule>(
    () => pl.dailySchedule ?? DEFAULT_DAILY_SCHEDULE
  );
  const [interviewOffer, setInterviewOffer] = useState<JobOffer | null>(null);

  const totalHours =
    draftSchedule.sleep +
    draftSchedule.training +
    draftSchedule.tactics +
    draftSchedule.education +
    draftSchedule.family +
    draftSchedule.rest;

  const adjustHour = (key: keyof DailySchedule, delta: number) => {
    setDraftSchedule((prev) => ({
      ...prev,
      [key]: Math.max(0, Math.min(12, prev[key] + delta)),
    }));
  };

  const licenseIdx = LICENSE_ORDER.indexOf(career.coach.license);
  const nextLicense = licenseIdx < LICENSE_ORDER.length - 1 ? LICENSE_ORDER[licenseIdx + 1] : null;
  const licenseCost = 45_000 * (licenseIdx + 1);
  const housingCost = pl.housingTier === 1 ? 450_000 : 1_800_000;
  const carCost = pl.carTier === 1 ? 140_000 : 520_000;
  const transactions = pl.bankTransactions ?? [];

  // Reconstruct recent balance sparkline points (oldest -> current)
  const balanceSeries = (() => {
    const pts: number[] = [pl.bankBalance];
    let running = pl.bankBalance;
    for (const tx of transactions.slice(0, 7)) {
      running = Math.max(0, running - tx.amount);
      pts.unshift(running);
    }
    if (pts.length === 1) pts.unshift(Math.max(0, pl.bankBalance - career.coach.salaryWeekly));
    return pts;
  })();
  const minBal = Math.min(...balanceSeries);
  const maxBal = Math.max(...balanceSeries, minBal + 1);
  const sparkPoints = balanceSeries
    .map((val, i) => {
      const x = 8 + (i / Math.max(1, balanceSeries.length - 1)) * 284;
      const y = 52 - ((val - minBal) / (maxBal - minBal)) * 40;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Left: Personal Wealth, Bank Ledger, Lifestyle & Education */}
      <div className="lg:col-span-6 space-y-6">
        <section
          aria-label="حياة المدرب الشخصية"
          className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display font-bold text-xl text-[var(--fcl-text)]">
                {career.coach.firstName} {career.coach.lastName}
              </h2>
              <p className="text-xs text-[var(--fcl-muted)] mt-0.5">
                {career.coach.nationality} · {career.coach.age} سنة · {career.coach.license}
              </p>
            </div>
            <div className="text-left">
              <div className="text-xs text-[var(--fcl-muted)]">السمعة العالمية</div>
              <div className="font-mono-tabular font-extrabold text-2xl text-[#F59E0B]">
                {career.coach.reputation}/99
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5">
              <div className="text-xs text-[var(--fcl-muted)]">الرصيد البنكي الشخصي</div>
              <div className="mt-1 font-mono-tabular font-bold text-lg text-[#10B981]">
                {formatMoneyAr(pl.bankBalance)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5">
              <div className="text-xs text-[var(--fcl-muted)]">الراتب الأسبوعي</div>
              <div className="mt-1 font-mono-tabular font-bold text-lg text-[var(--fcl-text)]">
                {formatMoneyAr(career.coach.salaryWeekly)}
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3.5">
            <LifeBar
              label="الضغط النفسي"
              value={pl.stress}
              colorClass={pl.stress >= 70 ? 'bg-[#EF4444]' : 'bg-[#F59E0B]'}
            />
            <LifeBar label="الطاقة والتركيز" value={pl.energy} colorClass="bg-[#10B981]" />
            <LifeBar label="سعادة العائلة" value={pl.familyHappiness} colorClass="bg-[#38BDF8]" />
            <LifeBar label="التقييم الإعلامي" value={pl.mediaRating} colorClass="bg-[#10B981]" />
            <LifeBar label="جودة النوم" value={pl.sleepQuality ?? 84} colorClass="bg-[#38BDF8]" />
            <LifeBar label="الصحة العامة" value={pl.health ?? 92} colorClass="bg-[#10B981]" />
            <LifeBar label="الرضا الوظيفي" value={pl.jobSatisfaction ?? 80} colorClass="bg-[#F59E0B]" />
          </div>

          <div className="mt-4 pt-3 border-t border-[var(--fcl-border)] text-xs text-[var(--fcl-muted)] space-y-1">
            <div>
              السكن الحالي: <span className="font-bold text-[var(--fcl-text)]">{HOUSING_LABELS[pl.housingTier]}</span> ·
              السيارة: <span className="font-bold text-[var(--fcl-text)]">{CAR_LABELS[pl.carTier]}</span>
            </div>
            <div>
              اللغات المتقنة:{' '}
              <span className="font-bold text-[#10B981]">
                {career.coach.languages.join(' · ')}
              </span>
            </div>
          </div>
        </section>

        {/* Section 17: Personal Bank Account Ledger & SVG Balance Trend */}
        <section
          aria-label="كشف الحساب البنكي الشخصي"
          className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">
                الحساب البنكي الشخصي وكشف المعاملات
              </h3>
              <p className="text-xs text-[var(--fcl-muted)]">
                تتبع الرواتب، الضرائب، مكافآت الفوز ومصاريف المعيشة الأسبوعية.
              </p>
            </div>
            <span className="font-mono-tabular text-xs font-bold text-[#10B981]">
              {transactions.length} حركات
            </span>
          </div>

          <div dir="ltr" className="mt-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3">
            <svg viewBox="0 0 300 62" className="w-full h-14" role="img" aria-label="منحنى تطور الرصيد الشخصي">
              <polyline
                fill="none"
                stroke="#10B981"
                strokeWidth="2.4"
                strokeLinejoin="round"
                points={sparkPoints}
              />
            </svg>
          </div>

          {transactions.length === 0 ? (
            <p className="mt-3 text-xs text-[var(--fcl-muted)]">
              ستظهر تفاصيل الرواتب والمكافآت والمصاريف هنا بعد أول جولة.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[var(--fcl-border)]">
              {transactions.slice(0, 6).map((tx) => (
                <li key={tx.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold text-[var(--fcl-text)] truncate">{tx.labelAr}</div>
                    <div className="text-[11px] text-[var(--fcl-muted)] font-mono-tabular">الجولة {tx.round}</div>
                  </div>
                  <span
                    className={`font-mono-tabular font-bold shrink-0 ${
                      tx.type === 'income' ? 'text-[#10B981]' : 'text-[#EF4444]'
                    }`}
                  >
                    {tx.amount >= 0 ? '+' : '-'}
                    {formatMoneyAr(Math.abs(tx.amount))}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Actions: Rest, Lifestyle, Licenses, Languages */}
        <section
          aria-label="قرارات الحياة والتكوين"
          className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-3"
        >
          <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">أسلوب الحياة والتكوين المهني</h3>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5">
            <div>
              <div className="font-bold text-sm text-[var(--fcl-text)]">إجازة عائلية واستجمام</div>
              <div className="text-xs text-[var(--fcl-muted)] mt-0.5">
                تخفّض الضغط (-22%) وترفع الطاقة (+18%) وسعادة العائلة (+10%)
              </div>
            </div>
            <button
              type="button"
              onClick={() => onLifeAction('family_rest')}
              className="h-9 px-4 rounded-lg bg-[#10B981] hover:bg-[#059669] text-[#05120B] font-bold text-xs whitespace-nowrap cursor-pointer"
            >
              تنفيذ · {formatMoneyAr(15_000)}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5">
            <div>
              <div className="font-bold text-sm text-[var(--fcl-text)]">
                {nextLicense ? `دراسة شهادة: ${nextLicense}` : 'شهادة UEFA Pro العالمية'}
              </div>
              <div className="text-xs text-[var(--fcl-muted)] mt-0.5">
                ترفع سمعتك العالمية (+6) وتفتح أبواب كبرى الأندية والمنتخبات
              </div>
            </div>
            <button
              type="button"
              disabled={!nextLicense}
              onClick={() => onLifeAction('study_license')}
              className="h-9 px-4 rounded-lg bg-[var(--fcl-elevated)] hover:bg-[#10B981]/20 disabled:opacity-45 border border-[var(--fcl-border)] text-[var(--fcl-text)] font-semibold text-xs whitespace-nowrap cursor-pointer"
            >
              {nextLicense ? `تسجيل · ${formatMoneyAr(licenseCost)}` : 'أعلى شهادة'}
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5">
            <div>
              <div className="font-bold text-sm text-[var(--fcl-text)]">تعلم لغة كروية جديدة</div>
              <div className="text-xs text-[var(--fcl-muted)] mt-0.5">
                تحسّن التواصل داخل غرفة الملابس (+3) ومهارة التفاوض (+2)
              </div>
            </div>
            <button
              type="button"
              onClick={() => onLifeAction('learn_language')}
              className="h-9 px-4 rounded-lg bg-[var(--fcl-elevated)] hover:bg-[#10B981]/20 border border-[var(--fcl-border)] text-[var(--fcl-text)] font-semibold text-xs whitespace-nowrap cursor-pointer"
            >
              دورة لغة · {formatMoneyAr(20_000)}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              disabled={pl.housingTier >= 3}
              onClick={() => onLifeAction('upgrade_housing')}
              className="rounded-lg bg-[var(--fcl-surface)] hover:bg-[var(--fcl-elevated)] disabled:opacity-45 border border-[var(--fcl-border)] p-3.5 text-right transition-colors cursor-pointer"
            >
              <div className="font-bold text-sm text-[var(--fcl-text)]">ترقية السكن</div>
              <div className="text-xs text-[#10B981] font-mono-tabular mt-1">
                {pl.housingTier >= 3 ? 'قصر فاخر (الحد الأقصى)' : formatMoneyAr(housingCost)}
              </div>
            </button>

            <button
              type="button"
              disabled={pl.carTier >= 3}
              onClick={() => onLifeAction('upgrade_car')}
              className="rounded-lg bg-[var(--fcl-surface)] hover:bg-[var(--fcl-elevated)] disabled:opacity-45 border border-[var(--fcl-border)] p-3.5 text-right transition-colors cursor-pointer"
            >
              <div className="font-bold text-sm text-[var(--fcl-text)]">ترقية السيارة</div>
              <div className="text-xs text-[#10B981] font-mono-tabular mt-1">
                {pl.carTier >= 3 ? 'أسطول فاخر (الحد الأقصى)' : formatMoneyAr(carCost)}
              </div>
            </button>
          </div>
        </section>

        {/* 24-Hour Daily Coach Routine */}
        <section
          aria-label="الجدول اليومي للمدرب 24 ساعة"
          className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">
                توزيع ساعات يوم المدرب (24 ساعة)
              </h3>
              <p className="text-xs text-[var(--fcl-muted)]">
                وازن بين النوم، التدريب، التحليل التكتيكي والعائلة لتجنّب الإرهاق.
              </p>
            </div>
            <span
              className={`font-mono-tabular text-sm font-extrabold ${
                totalHours === 24 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {totalHours} / 24 ساعة
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {SCHEDULE_FIELDS.map((f) => (
              <div
                key={f.key}
                className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] px-3 py-2.5 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[var(--fcl-text)] truncate">{f.labelAr}</div>
                  <div className="text-[10px] text-[var(--fcl-muted)] truncate">{f.hintAr}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`تقليل ${f.labelAr}`}
                    onClick={() => adjustHour(f.key, -1)}
                    className="w-7 h-7 rounded bg-[var(--fcl-elevated)] hover:bg-[#10B981]/25 border border-[var(--fcl-border)] text-[var(--fcl-text)] font-bold text-xs cursor-pointer"
                  >
                    -
                  </button>
                  <span className="w-6 text-center font-mono-tabular text-xs font-bold text-[#10B981]">
                    {draftSchedule[f.key]}
                  </span>
                  <button
                    type="button"
                    aria-label={`زيادة ${f.labelAr}`}
                    onClick={() => adjustHour(f.key, 1)}
                    className="w-7 h-7 rounded bg-[var(--fcl-elevated)] hover:bg-[#10B981]/25 border border-[var(--fcl-border)] text-[var(--fcl-text)] font-bold text-xs cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            disabled={totalHours !== 24}
            onClick={() => onUpdateDailySchedule(draftSchedule)}
            className="w-full h-9 rounded-lg bg-[#10B981] hover:bg-[#059669] disabled:opacity-45 text-[#05120B] font-bold text-xs cursor-pointer"
          >
            {totalHours === 24
              ? 'اعتماد الجدول اليومي للمدرب'
              : `اضبط الساعات لتصبح 24 ساعة (الحالي: ${totalHours})`}
          </button>
        </section>
      </div>

      {/* Right: Global Job Market (Clubs & National Teams) */}
      <div className="lg:col-span-6 space-y-6">
        <section
          aria-label="سوق عروض التدريب"
          className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display font-bold text-xl text-[var(--fcl-text)]">
                سوق عروض التدريب العالمية
              </h3>
              <p className="text-xs text-[var(--fcl-muted)] mt-0.5">
                انتقل لتدريب أندية جديدة حول العالم أو تولَّ قيادة منتخب وطني إلى جانب ناديك.
              </p>
            </div>
          </div>

          {career.nationalTeamName && (
            <div className="mt-4 rounded-lg bg-[#10B981]/12 border border-[#10B981]/35 p-3.5 text-sm text-[#10B981] font-semibold">
              مهمتك الدولية الحالية: مدرب {career.nationalTeamName}
            </div>
          )}

          <div className="mt-4 space-y-3">
            {career.jobOffers.map((offer) => {
              const eligible = career.coach.reputation >= offer.reputationRequired;
              const alreadyThisNat =
                offer.type === 'national' && career.nationalTeamName === offer.titleAr;

              return (
                <div
                  key={offer.id}
                  className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs font-bold text-[#10B981]">
                        {offer.type === 'national' ? 'عرض منتخب وطني' : 'عرض تدريب نادي'} ·{' '}
                        {offer.countryNameAr}
                      </div>
                      <div className="font-display font-bold text-lg text-[var(--fcl-text)] mt-0.5">
                        {offer.titleAr}
                      </div>
                      <div className="text-xs text-[var(--fcl-muted)]">{offer.leagueNameAr}</div>
                    </div>
                    <div className="text-left font-mono-tabular shrink-0">
                      <div className="text-xs text-[var(--fcl-muted)]">الراتب الأسبوعي</div>
                      <div className="font-bold text-sm text-[#F59E0B]">
                        {formatMoneyAr(offer.salaryWeekly)}
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-[var(--fcl-muted)]">
                    الهدف: {offer.objectiveAr}
                    {offer.transferBudget > 0 && (
                      <> · ميزانية الانتقالات: {formatMoneyAr(offer.transferBudget)}</>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <span
                      className={`text-xs font-mono-tabular font-semibold ${
                        eligible ? 'text-[#10B981]' : 'text-[#EF4444]'
                      }`}
                    >
                      السمعة المطلوبة: {offer.reputationRequired} (سمعتك: {career.coach.reputation})
                    </span>

                    <button
                      type="button"
                      disabled={!eligible || alreadyThisNat}
                      onClick={() => {
                        if (offer.type === 'club') {
                          setInterviewOffer(offer);
                        } else {
                          onAcceptJob(offer.id);
                        }
                      }}
                      className="h-9 px-4 rounded-lg bg-[#10B981] hover:bg-[#059669] disabled:opacity-45 disabled:cursor-not-allowed text-[#05120B] font-bold text-xs whitespace-nowrap cursor-pointer"
                    >
                      {alreadyThisNat
                        ? 'تشغل المنصب حالياً'
                        : offer.type === 'national'
                          ? 'تولي قيادة المنتخب'
                          : 'إجراء مقابلة التوظيف'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Trophies Cabinet */}
        <section
          aria-label="خزانة الألقاب"
          className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
        >
          <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">
            خزانة الألقاب ({career.coach.trophies.length})
          </h3>
          {career.coach.trophies.length === 0 ? (
            <p className="mt-2 text-xs text-[var(--fcl-muted)]">
              لم تحصد ألقاباً بعد — تُوّج بالدوري أو حقق الصعود لتسجيل أول إنجاز في سيرتك التدريبية.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {career.coach.trophies.map((t) => (
                <li
                  key={t.id}
                  className="rounded-lg bg-[var(--fcl-surface)] border border-[#F59E0B]/30 px-3.5 py-2.5 flex items-center justify-between text-xs"
                >
                  <span className="font-bold text-[#F59E0B]">{t.title}</span>
                  <span className="text-[var(--fcl-muted)]">
                    {t.clubName} · الموسم {t.season}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {interviewOffer && (
        <JobInterviewModal
          career={career}
          offer={interviewOffer}
          onCancel={() => setInterviewOffer(null)}
          onSignContract={(offerId) => {
            setInterviewOffer(null);
            onAcceptJob(offerId);
          }}
        />
      )}
    </div>
  );
};
