import React, { useMemo, useState } from 'react';
import { JobOffer, ManagerCareerState } from '../types/career';
import { evaluateJobInterview, formatMoneyAr } from '../game/managerEngine';

interface JobInterviewModalProps {
  career: ManagerCareerState;
  offer: JobOffer;
  onCancel: () => void;
  onSignContract: (offerId: string) => void;
}

const INTERVIEW_QUESTIONS: Array<{
  qAr: string;
  options: Array<{ labelAr: string; tagAr: string }>;
}> = [
  {
    qAr: 'ما فلسفتك التكتيكية لتحقيق أهداف النادي خلال المواسم المقبلة؟',
    options: [
      { labelAr: 'ضغط عالٍ وكرة قدم هجومية جريئة تصنع شخصية الفريق وتُمتع الجماهير.', tagAr: 'طموح وهوية واضحة' },
      { labelAr: 'توازن تكتيكي مرن يتكيف مع إمكانات التشكيلة والمنافسين.', tagAr: 'واقعية تكتيكية' },
      { labelAr: 'أحتاج أولاً لصلاحيات مطلقة وميزانية كبرى قبل الالتزام بأي أسلوب.', tagAr: 'اشتراطات عالية' },
    ],
  },
  {
    qAr: 'كيف ستتعامل مع ميزانية الانتقالات والاعتماد على أكاديمية الشباب؟',
    options: [
      { labelAr: 'دمج مواهب الأكاديمية الشابة مع صفقات ذكية محددة بعناية.', tagAr: 'رؤية مستدامة' },
      { labelAr: 'توظيف الإعارات والصفقات المجانية لتعزيز المراكز الناقصة.', tagAr: 'انضباط مالي' },
      { labelAr: 'لن أقبل بأقل من مضاعفة ميزانية الانتقالات فوراً.', tagAr: 'ضغط على الإدارة' },
    ],
  },
  {
    qAr: 'كيف ستدير غرفة الملابس وقادة الفريق عند المرور بسلسلة نتائج صعبة؟',
    options: [
      { labelAr: 'حوار مباشر وشفاف مع اللاعبين وحمايتهم أمام الإعلام.', tagAr: 'قيادة حديثة' },
      { labelAr: 'العمل الميداني المكثف وتصحيح الأخطاء عبر تحليل الفيديو.', tagAr: 'منهجية احترافية' },
      { labelAr: 'فرض عقوبات صارمة واستبعاد أي لاعب يتراجع مستواه.', tagAr: 'صرامة قصوى' },
    ],
  },
];

export const JobInterviewModal: React.FC<JobInterviewModalProps> = ({
  career,
  offer,
  onCancel,
  onSignContract,
}) => {
  const [answers, setAnswers] = useState<number[]>([0, 0, 0]);
  const [submitted, setSubmitted] = useState(false);

  const evaluation = useMemo(
    () => evaluateJobInterview(career, offer.id, answers),
    [career, offer.id, answers]
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`مقابلة توظيف ${offer.titleAr}`}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#060C09]/85 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl rounded-xl bg-[#0F1B15] border border-white/12 p-5 sm:p-6 shadow-2xl my-auto">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="text-xs font-bold text-emerald-400">
              مقابلة توظيف رسمية · {offer.countryNameAr}
            </div>
            <h2 className="mt-0.5 font-display font-bold text-2xl text-white">
              {offer.titleAr}
            </h2>
            <p className="text-xs text-emerald-100/65 mt-0.5">
              {offer.leagueNameAr} · الراتب: {formatMoneyAr(offer.salaryWeekly)}/أسبوع
            </p>
          </div>
          <div className="text-left font-mono-tabular">
            <div className="text-[11px] text-emerald-100/60">فرصة القبول التقديرية</div>
            <div
              className={`text-2xl font-extrabold ${
                evaluation.passed ? 'text-emerald-400' : 'text-amber-300'
              }`}
            >
              {evaluation.acceptancePct}%
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-4">
          {INTERVIEW_QUESTIONS.map((item, qIdx) => (
            <div key={item.qAr} className="rounded-lg bg-[#0A130E] border border-white/8 p-3.5">
              <div className="text-xs font-bold text-white mb-2.5">
                {qIdx + 1}. {item.qAr}
              </div>
              <div className="space-y-2">
                {item.options.map((opt, oIdx) => {
                  const active = answers[qIdx] === oIdx;
                  return (
                    <button
                      key={opt.tagAr}
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setAnswers((prev) => prev.map((v, i) => (i === qIdx ? oIdx : v)));
                      }}
                      className={`w-full text-right rounded-lg px-3 py-2 text-xs border transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-500/18 border-emerald-400/50 text-white'
                          : 'bg-[#0F1B15] border-white/8 text-emerald-100/75 hover:border-white/20'
                      }`}
                    >
                      <span className="font-bold text-emerald-300 ml-2">{opt.tagAr}:</span>
                      {opt.labelAr}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {submitted && (
          <div
            className={`mt-4 rounded-lg p-3.5 text-sm border ${
              evaluation.passed
                ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-200'
                : 'bg-rose-500/15 border-rose-400/35 text-rose-200'
            }`}
          >
            {evaluation.verdictAr}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="h-10 px-4 rounded-lg bg-[#16271F] hover:bg-[#1E3329] border border-white/12 text-xs font-semibold text-white cursor-pointer"
          >
            إلغاء المقابلة
          </button>

          {!submitted ? (
            <button
              type="button"
              onClick={() => setSubmitted(true)}
              className="h-10 px-5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-bold text-xs cursor-pointer"
            >
              تقديم الإجابات لمجلس الإدارة
            </button>
          ) : evaluation.passed ? (
            <button
              type="button"
              onClick={() => onSignContract(offer.id)}
              className="h-10 px-6 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-bold text-xs cursor-pointer"
            >
              توقيع العقد الرسمي والانتقال للنادي
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="h-10 px-5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-200 font-bold text-xs cursor-pointer"
            >
              تعديل الإجابات
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
