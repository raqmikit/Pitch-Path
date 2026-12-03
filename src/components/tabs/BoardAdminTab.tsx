import { competitionFinanceReport } from '../../game/competitionFinance';
import React from 'react';
import { Building2, Dumbbell, HeartPulse, GraduationCap, Search } from 'lucide-react';
import { medicalStaffLevel, medicalSupport } from '../../game/medicalEngine';
import { ManagerCareerState, StaffState } from '../../types/career';
import { getWorldClubById } from '../../data/worldDatabase';
import { computeClubFinancialReport, formatMoneyAr } from '../../game/managerEngine';

interface BoardAdminTabProps {
  career: ManagerCareerState;
  onBoardRequest: (action: 'extra_budget' | 'upgrade_training' | 'upgrade_academy') => void;
  onUpgradeStaff: (role: keyof StaffState) => void;
  onAnswerPress: (optionIdx: number) => void;
}

const STAFF_ROLES: Array<{
  key: keyof StaffState;
  titleAr: string;
  effectAr: string;
}> = [
  {
    key: 'assistantLevel',
    titleAr: 'مساعد المدرب',
    effectAr: 'يرفع الفعالية الهجومية والدفاعية أثناء المباريات.',
  },
  {
    key: 'analystLevel',
    titleAr: 'المحلل التكتيكي',
    effectAr: 'يعزز قراءة الخصم وتطبيق الضغط العالي ومصيدة التسلل.',
  },
  {
    key: 'fitnessLevel',
    titleAr: 'مدرب اللياقة البدنية',
    effectAr: 'يقلل إرهاق اللاعبين الأساسيين بعد كل جولة.',
  },
  {
    key: 'scoutLevel',
    titleAr: 'رئيس الكشافة',
    effectAr: 'يحسّن تقارير المواهب وسوق الانتقالات.',
  },
  {
    key: 'doctorLevel',
    titleAr: 'الطبيب الرياضي',
    effectAr: 'يسرّع الاستشفاء ويحافظ على جاهزية التشكيلة.',
  },
  { key: 'physioLevel', titleAr: 'أخصائي العلاج الطبيعي', effectAr: 'يحسن استعادة اللياقة ويقلل مدة الإصابات.' },
  { key: 'medicalCenterLevel', titleAr: 'تجهيز المركز الطبي', effectAr: 'يحسن الوقاية والتأهيل الطبي.' },
];

function MeterBar({ label, value, colorClass }: { label: string; value: number; colorClass: string }) {
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1.5">
        <span className="text-[var(--fcl-muted)] font-medium">{label}</span>
        <span className="font-mono-tabular font-bold text-[var(--fcl-text)]">{value}%</span>
      </div>
      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${colorClass}`}
          style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        />
      </div>
    </div>
  );
}

export const BoardAdminTab: React.FC<BoardAdminTabProps> = ({
  career,
  onBoardRequest,
  onUpgradeStaff,
  onAnswerPress,
}) => {
  const club = getWorldClubById(career.clubId);
  const finance = computeClubFinancialReport(career);
  const competitionFinance = competitionFinanceReport(career);
  const totalWeeklyWages = career.squad.reduce((acc, p) => acc + p.salaryWeekly, 0);
  const trainingUpgradeCost = career.board.trainingFacilityLevel * 2_500_000;
  const academyUpgradeCost = career.board.youthAcademyLevel * 2_000_000;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <section className="pp-club-campus lg:col-span-12" data-testid="club-campus">
       <div className="pp-campus-art"><svg viewBox="0 0 320 180" role="img" aria-label="رسم توضيحي لمرافق النادي"><defs><linearGradient id="campusgrass" x2="0" y2="1"><stop stopColor="#285a40"/><stop offset="1" stopColor="#102c26"/></linearGradient></defs><path d="M0 65 160 5 320 65 160 180Z" fill="url(#campusgrass)"/><path d="M31 87 116 48 252 109 164 150Z" fill="#657887"/><ellipse cx="137" cy="95" rx="78" ry="42" fill="#142b42" stroke="#a5bed0" strokeWidth="9"/><ellipse cx="137" cy="95" rx="61" ry="30" fill="#367b4a"/><path d="M98 82 144 68 179 102 133 116Z M121 75 156 109" fill="none" stroke="#fff" strokeWidth="1.5"/>{[0,1,2].map(i=><g key={i} transform={`translate(${183+i*32} ${32+i*14})`}><path d="M0 8 26 0 41 12 16 20Z" fill="#a6c4d5"/><path d="M0 8V30L16 42V20Z" fill="#516e83"/><path d="M16 20 41 12V33L16 42Z" fill="#7896aa"/></g>)}</svg><strong>{club.stadium}</strong><small>رسم رمزي للمرافق — ليس نموذجاً ثلاثي الأبعاد للملعب</small></div>
       <div className="pp-campus-grid">{[{label:'مركز التدريب',level:career.board.trainingFacilityLevel,Icon:Dumbbell},{label:'أكاديمية الشباب',level:career.board.youthAcademyLevel,Icon:GraduationCap},{label:'المركز الطبي',level:medicalStaffLevel(career.staff.medicalCenterLevel),Icon:HeartPulse},{label:'الكشافة',level:career.staff.scoutLevel,Icon:Search},{label:'الطاقم الفني',level:career.staff.assistantLevel,Icon:Building2}].map(({label,level,Icon})=><div key={label}><Icon/><b>{label}</b><span aria-label={level+' من 5'}>{'★'.repeat(Math.max(0,Math.min(5,level)))}<i>{'☆'.repeat(Math.max(0,5-Math.min(5,level)))}</i></span><small>المستوى {level}/5</small></div>)}</div>
      </section>
      {/* Main: Board, Infrastructure & Staff */}
      <div className="lg:col-span-7 space-y-6">
        <section className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
          <h2 className="font-bold">عائدات المسابقات — تقديرات المحاكاة</h2>
          <p>إجمالي السجل: {formatMoneyAr(competitionFinance.total)}</p>
          <p>إضافات المحرك الجديد: {formatMoneyAr(competitionFinance.credited)}</p>
          {competitionFinance.entries.slice(-12).reverse().map(e=><div key={e.id} className="flex justify-between text-sm"><span>{e.competitionId} · {e.kind}</span><span>{formatMoneyAr(e.amount)}</span></div>)}
        </section>
        {/* Board Confidence & Finances */}
        <section
          aria-label="مجلس الإدارة والمالية"
          className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-bold text-xl text-[var(--fcl-text)]">
                إدارة {club.name}
              </h2>
              <p className="text-xs text-[var(--fcl-muted)] mt-0.5">
                الهدف الرسمي: {career.board.objectiveAr} (المركز #{career.board.targetMinRank} أو أفضل)
              </p>
              <p className="text-[11px] text-emerald-300/85 mt-1">
                صلاحيتك: {career.board.coachRoleAr ?? 'مدير فني شامل (First Team Manager)'} · حقبة {career.board.eraId ?? '2026'}
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <MeterBar
              label="ثقة مجلس الإدارة"
              value={career.board.confidence}
              colorClass={career.board.confidence >= 60 ? 'bg-emerald-400' : 'bg-rose-400'}
            />
            <MeterBar
              label="رضا الجماهير"
              value={career.board.fansApproval}
              colorClass="bg-sky-400"
            />
            <MeterBar
              label="روح غرفة الملابس"
              value={career.board.dressingRoomMorale}
              colorClass="bg-amber-400"
            />
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5">
              <div className="text-xs text-[var(--fcl-muted)]">ميزانية الانتقالات</div>
              <div className="mt-1 font-mono-tabular font-bold text-lg text-emerald-400">
                {formatMoneyAr(career.board.transferBudget)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5">
              <div className="text-xs text-[var(--fcl-muted)]">سقف الرواتب الأسبوعي</div>
              <div className="mt-1 font-mono-tabular font-bold text-lg text-[var(--fcl-text)]">
                {formatMoneyAr(career.board.wageBudgetWeekly)}
              </div>
            </div>
            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5">
              <div className="text-xs text-[var(--fcl-muted)]">كتلة الرواتب الحالية</div>
              <div className="mt-1 font-mono-tabular font-bold text-lg text-amber-300">
                {formatMoneyAr(totalWeeklyWages)}
              </div>
            </div>
          </div>

          {/* Board Requests & Facilities */}
          <div className="mt-5 pt-4 border-t border-white/8 space-y-3">
            <h3 className="font-display font-bold text-base text-[var(--fcl-text)]">
              طلبات الإدارة وتطوير المنشآت
            </h3>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5">
              <div>
                <div className="font-bold text-sm text-[var(--fcl-text)]">طلب زيادة ميزانية الانتقالات</div>
                <div className="text-xs text-[var(--fcl-muted)] mt-0.5">
                  يتطلب ثقة إدارة 68% على الأقل · متاح مرة واحدة كل موسم
                </div>
              </div>
              <button
                type="button"
                disabled={career.board.budgetRequestedThisSeason}
                onClick={() => onBoardRequest('extra_budget')}
                className="h-9 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-45 disabled:cursor-not-allowed text-[#05120B] font-bold text-xs whitespace-nowrap cursor-pointer"
              >
                {career.board.budgetRequestedThisSeason ? 'تم الطلب هذا الموسم' : 'تقديم الطلب'}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5">
              <div>
                <div className="font-bold text-sm text-[var(--fcl-text)]">
                  تطوير مركز التدريب · المستوى {career.board.trainingFacilityLevel}/5
                </div>
                <div className="text-xs text-[var(--fcl-muted)] mt-0.5">
                  المستوى 4+ يمنح مكافأة فورمة وتطور إضافية في كل حصة تدريبية
                </div>
              </div>
              <button
                type="button"
                disabled={career.board.trainingFacilityLevel >= 5}
                onClick={() => onBoardRequest('upgrade_training')}
                className="h-9 px-4 rounded-lg bg-[#16271F] hover:bg-[#1E3329] disabled:opacity-45 border border-white/12 text-[var(--fcl-text)] font-semibold text-xs whitespace-nowrap cursor-pointer"
              >
                {career.board.trainingFacilityLevel >= 5
                  ? 'أقصى مستوى'
                  : `تطوير · ${formatMoneyAr(trainingUpgradeCost)}`}
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5">
              <div>
                <div className="font-bold text-sm text-[var(--fcl-text)]">
                  تطوير أكاديمية الشباب · المستوى {career.board.youthAcademyLevel}/5
                </div>
                <div className="text-xs text-[var(--fcl-muted)] mt-0.5">
                  يرفع قدرات وإمكانات المواهب المصعّدة من الأكاديمية للفريق الأول
                </div>
              </div>
              <button
                type="button"
                disabled={career.board.youthAcademyLevel >= 5}
                onClick={() => onBoardRequest('upgrade_academy')}
                className="h-9 px-4 rounded-lg bg-[#16271F] hover:bg-[#1E3329] disabled:opacity-45 border border-white/12 text-[var(--fcl-text)] font-semibold text-xs whitespace-nowrap cursor-pointer"
              >
                {career.board.youthAcademyLevel >= 5
                  ? 'أقصى مستوى'
                  : `تطوير · ${formatMoneyAr(academyUpgradeCost)}`}
              </button>
            </div>
          </div>
        </section>

        {/* Detailed Season Financial Statement (Revenue vs Expenses) */}
        <section
          aria-label="الميزانية التفصيلية للموسم"
          className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">
              الميزانية التفصيلية للموسم (الإيرادات والمصروفات)
            </h3>
            <span
              className={`font-mono-tabular text-sm font-extrabold ${
                finance.netBalance >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              الصافي: {finance.netBalance >= 0 ? '+' : ''}
              {formatMoneyAr(finance.netBalance)}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5 space-y-2">
              <div className="font-bold text-emerald-400 pb-1 border-b border-white/8">
                الإيرادات الموسمية ({formatMoneyAr(finance.totalRevenue)})
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-100/70">عائدات التذاكر والملعب</span>
                <span className="font-mono-tabular font-semibold text-[var(--fcl-text)]">{formatMoneyAr(finance.revenueTickets)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-100/70">حقوق البث التلفزيوني</span>
                <span className="font-mono-tabular font-semibold text-[var(--fcl-text)]">{formatMoneyAr(finance.revenueBroadcast)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-100/70">الرعاة والتسويق</span>
                <span className="font-mono-tabular font-semibold text-[var(--fcl-text)]">{formatMoneyAr(finance.revenueSponsors)}</span>
              </div>
              <div className="flex justify-between"><span>مكافآت المسابقات الإضافية</span><span>{formatMoneyAr(finance.revenueCompetitionAwards)}</span></div>
              <div className="flex justify-between">
                <span className="text-emerald-100/70">مبيعات اللاعبين</span>
                <span className="font-mono-tabular font-semibold text-emerald-300">{formatMoneyAr(finance.transferIncome)}</span>
              </div>
            </div>

            <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5 space-y-2">
              <div className="font-bold text-rose-300 pb-1 border-b border-white/8">
                المصروفات الموسمية ({formatMoneyAr(finance.totalExpenses)})
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-100/70">رواتب اللاعبين السنوية</span>
                <span className="font-mono-tabular font-semibold text-[var(--fcl-text)]">{formatMoneyAr(finance.expensePlayerWages)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-100/70">الطاقم والتشغيل والمنشآت</span>
                <span className="font-mono-tabular font-semibold text-[var(--fcl-text)]">{formatMoneyAr(finance.expenseStaffAndOps)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-emerald-100/70">إنفاق سوق الانتقالات</span>
                <span className="font-mono-tabular font-semibold text-amber-300">{formatMoneyAr(finance.transferSpend)}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Technical & Medical Staff */}
        <section
          aria-label="الطاقم الفني والطبي"
          className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
        >
          <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">الطاقم الفني والطبي</h3>
          <p className="text-xs text-[var(--fcl-muted)] mt-0.5">
            تدعيم طاقمك المعاون ينعكس مباشرة على الأداء التكتيكي واستشفاء اللاعبين.
          </p>

          <div className="mt-3 text-xs text-[var(--fcl-muted)]">
            المصابون: {career.squad.filter(p => p.injuredRounds > 0).length} · العائدون تدريجياً: {career.squad.filter(p => !p.injuredRounds && (p.medical?.recoveryRounds ?? 0) > 0).length} · دعم الاستشفاء: +{medicalSupport(career.staff).recoveryBonus} نقطة
          </div>
          <div className="mt-4 space-y-2.5">
            {STAFF_ROLES.map((item) => {
              const level = medicalStaffLevel(career.staff[item.key]);
              const cost = level * (item.key === "medicalCenterLevel" ? 1_800_000 : 900_000);
              return (
                <div
                  key={item.key}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-3.5"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[var(--fcl-text)]">{item.titleAr}</span>
                      <span className="font-mono-tabular text-xs font-bold text-emerald-400">
                        المستوى {level}/5
                      </span>
                    </div>
                    <p className="text-xs text-[var(--fcl-muted)] mt-0.5">{item.effectAr}</p>
                  </div>
                  <button
                    type="button"
                    disabled={level >= 5}
                    onClick={() => onUpgradeStaff(item.key)}
                    className="h-9 px-4 rounded-lg bg-[#16271F] hover:bg-[#1E3329] disabled:opacity-45 border border-white/12 text-[var(--fcl-text)] font-semibold text-xs whitespace-nowrap cursor-pointer"
                  >
                    {level >= 5 ? 'نخبة عالمية' : `ترقية · ${formatMoneyAr(cost)}`}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right Column: Interactive Press Conference */}
      <div className="lg:col-span-5 space-y-6">
        <section
          aria-label="المؤتمر الصحفي"
          className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
        >
          <div className="text-xs font-bold text-amber-300">الإعلام والصحافة الرياضية</div>
          <h3 className="mt-1 font-display font-bold text-xl text-[var(--fcl-text)]">المؤتمر الصحفي</h3>

          {career.pressQuestion ? (
            <div className="mt-4 space-y-4">
              <div className="rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)] p-4">
                <div className="text-xs font-semibold text-emerald-300">
                  {career.pressQuestion.journalistAr} · {career.pressQuestion.outletAr}
                </div>
                <p className="mt-2 text-sm text-[var(--fcl-text)] leading-relaxed">
                  «{career.pressQuestion.questionAr}»
                </p>
              </div>

              {career.pressQuestion.answered ? (
                <div className="rounded-lg bg-emerald-500/12 border border-emerald-400/25 p-4 text-sm text-emerald-200">
                  تم الرد على المؤتمر الصحفي لهذه الجولة ونُشرت تصريحاتك في الأخبار الرياضية.
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="text-xs text-emerald-100/65 font-semibold">اختر تصريحك الرسمي:</div>
                  {career.pressQuestion.options.map((opt, idx) => (
                    <button
                      key={opt.toneAr}
                      type="button"
                      onClick={() => onAnswerPress(idx)}
                      className="w-full text-right rounded-lg bg-[#0A130E] hover:bg-[#16271F] border border-white/10 hover:border-emerald-400/40 p-3.5 transition-colors cursor-pointer"
                    >
                      <div className="text-xs font-bold text-emerald-400">{opt.toneAr}</div>
                      <div className="mt-1 text-sm text-[var(--fcl-text)] leading-snug">«{opt.labelAr}»</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="mt-3 text-sm text-[var(--fcl-muted)]">
              لا توجد أسئلة صحفية مجدولة في هذه اللحظة.
            </p>
          )}
        </section>

        {/* Coach Attributes Overview */}
        <section
          aria-label="قدرات المدرب الإدارية والتكتيكية"
          className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5"
        >
          <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">خصائص المدرب القيادية</h3>
          <div className="mt-4 space-y-3">
            <MeterBar label="التحليل التكتيكي" value={career.coach.attributes.tacticalAnalysis} colorClass="bg-emerald-400" />
            <MeterBar label="إتقان الضغط العالي (فليك)" value={career.coach.attributes.pressingMastery} colorClass="bg-emerald-400" />
            <MeterBar label="القيادة والشخصية" value={career.coach.attributes.leadership} colorClass="bg-sky-400" />
            <MeterBar label="إدارة غرفة الملابس" value={career.coach.attributes.manManagement} colorClass="bg-sky-400" />
            <MeterBar label="تطوير الشباب" value={career.coach.attributes.youthDevelopment} colorClass="bg-amber-400" />
            <MeterBar label="التفاوض في الصفقات" value={career.coach.attributes.negotiation} colorClass="bg-amber-400" />
          </div>
        </section>
      </div>
    </div>
  );
};
