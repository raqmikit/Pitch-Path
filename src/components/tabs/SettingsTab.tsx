import React from 'react';
import { ExperienceSettings, ManagerCareerState, RealismLevel } from '../../types/career';
import { DEFAULT_EXPERIENCE_SETTINGS } from '../../game/managerEngine';
import { Sliders, Sun, Moon, ShieldCheck } from 'lucide-react';

interface SettingsTabProps {
  career: ManagerCareerState;
  onUpdateSettings: (patch: Partial<ExperienceSettings>) => void;
}

const REALISM_OPTIONS: Array<{
  id: RealismLevel;
  titleAr: string;
  descAr: string;
}> = [
  {
    id: 'simple',
    titleAr: 'مبسط',
    descAr: 'أرقام مكشوفة، ضغط إداري مخفف وتجربة سريعة وممتعة للمواسم المتتالية.',
  },
  {
    id: 'advanced',
    titleAr: 'متقدم',
    descAr: 'توازن ذكي بين العمق التكتيكي وسلاسة اتخاذ القرارات اليومية.',
  },
  {
    id: 'realistic',
    titleAr: 'واقعي',
    descAr: 'تجربة مدرب كرة قدم حقيقية مع ضرائب الرواتب وتفاصيل غرفة الملابس.',
  },
  {
    id: 'hardcore',
    titleAr: 'محاكاة حقيقية',
    descAr: 'أقصى درجات الواقعية: إخفاء الأرقام الدقيقة وتقارير كشافة تقديرية.',
  },
];

export const SettingsTab: React.FC<SettingsTabProps> = ({ career, onUpdateSettings }) => {
  const settings = career.board.experienceSettings ?? DEFAULT_EXPERIENCE_SETTINGS;

  const handleRealismSelect = (level: RealismLevel) => {
    const preset: Partial<ExperienceSettings> = {
      realismLevel: level,
      hideExactAttributes: level === 'hardcore',
      enableTaxes: level === 'realistic' || level === 'hardcore',
      manualTraining: level !== 'simple',
    };
    onUpdateSettings(preset);
  };

  const toggles: Array<{
    key: 'hideExactAttributes' | 'enableTaxes' | 'autoSave' | 'manualTraining';
    titleAr: string;
    descAr: string;
  }> = [
    {
      key: 'hideExactAttributes',
      titleAr: 'إخفاء الأرقام الدقيقة للقدرات (نطاقات الكشافة)',
      descAr: 'عند التفعيل، تعرض قائمة الفريق نطاقاً تقديرياً مثل (82-86) بدلاً من الرقم الدقيق لـ CA.',
    },
    {
      key: 'enableTaxes',
      titleAr: 'تفعيل الضرائب على راتب المدرب (14%)',
      descAr: 'تُخصم الضريبة تلقائياً من الراتب الأسبوعي وتُوثَّق في كشف الحساب البنكي الشخصي.',
    },
    {
      key: 'manualTraining',
      titleAr: 'التحكم اليدوي في الحصص التدريبية',
      descAr: 'اختيار برنامج التدريب الأسبوعي وتوقيت الأجندة بنفسك قبل كل جولة.',
    },
    {
      key: 'autoSave',
      titleAr: 'الحفظ التلقائي الفوري (محلي + سحابي)',
      descAr: 'حفظ كل قرار ومباراة تلقائياً دون الحاجة للضغط على زر الحفظ.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header + Dark/Light Theme Switch */}
      <section className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#10B981]/15 border border-[#10B981]/30 flex items-center justify-center text-[#10B981]">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display font-bold text-xl text-[var(--fcl-text)]">
                الإعدادات وتخصيص الواقعية
              </h2>
              <p className="text-xs text-[var(--fcl-muted)] mt-0.5">
                تحكّم في المظهر العام (الداكن / الفاتح) ودرجة عمق المحاكاة داخل اللعبة.
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="اختيار المظهر"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--fcl-surface)] border border-[var(--fcl-border)]"
          >
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              className={`h-9 px-3.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                settings.theme === 'dark'
                  ? 'bg-[#10B981] text-[#05120B]'
                  : 'text-[var(--fcl-muted)] hover:text-[var(--fcl-text)]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              الوضع الداكن
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'light' })}
              className={`h-9 px-3.5 rounded-md text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                settings.theme === 'light'
                  ? 'bg-[#10B981] text-[#05120B]'
                  : 'text-[var(--fcl-muted)] hover:text-[var(--fcl-text)]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              الوضع الفاتح
            </button>
          </div>
        </div>
      </section>

      {/* 4 Realism Levels */}
      <section className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
        <div className="flex items-center gap-2 mb-4">
          <ShieldCheck className="w-5 h-5 text-[#38BDF8]" />
          <h3 className="font-display font-bold text-lg text-[var(--fcl-text)]">
            مستوى الواقعية (Realism Preset)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {REALISM_OPTIONS.map((opt) => {
            const active = settings.realismLevel === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleRealismSelect(opt.id)}
                className={`text-right rounded-xl p-4 border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#10B981]/14 border-[#10B981] text-[var(--fcl-text)]'
                    : 'bg-[var(--fcl-surface)] border-[var(--fcl-border)] hover:border-[#10B981]/40 text-[var(--fcl-text)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-base">{opt.titleAr}</span>
                  {active && <span className="text-[11px] font-extrabold text-[#10B981]">مُفعّل</span>}
                </div>
                <p className="mt-2 text-xs text-[var(--fcl-muted)] leading-relaxed">{opt.descAr}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Granular Toggles */}
      <section className="rounded-xl bg-[var(--fcl-card)] border border-[var(--fcl-border)] p-5">
        <h3 className="font-display font-bold text-lg text-[var(--fcl-text)] mb-4">
          خيارات المحاكاة التفصيلية
        </h3>
        <div className="divide-y divide-[var(--fcl-border)]">
          {toggles.map((item) => {
            const enabled = settings[item.key];
            return (
              <div
                key={item.key}
                className="py-3.5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[var(--fcl-text)]">{item.titleAr}</div>
                  <div className="text-xs text-[var(--fcl-muted)] mt-0.5">{item.descAr}</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  aria-label={item.titleAr}
                  onClick={() => onUpdateSettings({ [item.key]: !enabled })}
                  className={`h-8 px-4 rounded-lg border text-xs font-extrabold whitespace-nowrap cursor-pointer transition-colors ${
                    enabled
                      ? 'bg-[#10B981] border-[#10B981] text-[#05120B]'
                      : 'bg-[var(--fcl-surface)] border-[var(--fcl-border)] text-[var(--fcl-muted)]'
                  }`}
                >
                  {enabled ? 'مُفعّل' : 'متوقف'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
