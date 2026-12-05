import React, { useMemo, useState } from 'react';
import {
  CoachBackground,
  CoachLicense,
  CoachPhilosophy,
  CoachRoleType,
  ContinentId,
  HistoricalEraId,
} from '../types/career';
import {
  HISTORICAL_ERAS,
  WORLD_CONTINENTS,
  getCountriesByContinent,
  getCountryById,
  getDomesticCupDefsByCountry,
  getLeagueById,
  getLeaguesByCountry,
  getWorldClubById,
} from '../data/worldDatabase';
import { HANSI_FLICK_PRESET, NewManagerConfig, formatMoneyAr, setupCareerLeagueClubs } from '../game/managerEngine';
import { ClubCrest } from './ClubCrest';

interface CareerSetupWizardProps {
  onCancel: () => void;
  onComplete: (config: NewManagerConfig) => void;
}

const BACKGROUNDS: CoachBackground[] = [
  'مدرب محترف — نموذج فليك',
  'لاعب دولي سابق',
  'مدرب أكاديمية شباب',
  'مدرب مبتدئ من الصفر',
];

const LICENSES: CoachLicense[] = [
  'رخصة ابتدائية',
  'رخصة قارية B',
  'رخصة قارية A',
  'UEFA Pro / عالمية',
];

const PHILOSOPHIES: CoachPhilosophy[] = [
  'ضغط عالٍ وهجوم شامل (نموذج فليك)',
  'الاستحواذ وبناء اللعب القصير',
  'التحولات السريعة والهجمات المرتدة',
  'التنظيم الدفاعي والصلابة التكتيكية',
];

const COACH_ROLES: CoachRoleType[] = [
  'مدير فني شامل (First Team Manager)',
  'مدرب رئيسي (Head Coach)',
  'مدير رياضي ومدرب (General Manager)',
];

const STEPS = [
  { id: 1, title: 'ملف المدرب' },
  { id: 2, title: 'القارة' },
  { id: 3, title: 'البلد' },
  { id: 4, title: 'الدوري والدرجة' },
  { id: 5, title: 'الفريق' },
];

export const CareerSetupWizard: React.FC<CareerSetupWizardProps> = ({
  onCancel,
  onComplete,
}) => {
  const [step, setStep] = useState<number>(1);

  // Step 1: Coach Identity
  const [firstName, setFirstName] = useState('هانزي');
  const [lastName, setLastName] = useState('فليك');
  const [age, setAge] = useState(42);
  const [nationality, setNationality] = useState('المغرب');
  const [background, setBackground] = useState<CoachBackground>('مدرب محترف — نموذج فليك');
  const [license, setLicense] = useState<CoachLicense>('UEFA Pro / عالمية');
  const [philosophy, setPhilosophy] = useState<CoachPhilosophy>('ضغط عالٍ وهجوم شامل (نموذج فليك)');
  const [coachRoleAr, setCoachRoleAr] = useState<CoachRoleType>('مدير فني شامل (First Team Manager)');
  const [eraId, setEraId] = useState<HistoricalEraId>('2026');

  // Steps 2..5: World Selection
  const [continentId, setContinentId] = useState<ContinentId>('europe');
  const [countryId, setCountryId] = useState<string>('spain');
  const [leagueId, setLeagueId] = useState<string>('es-laliga');
  const [clubId, setClubId] = useState<string>('es-barcelona');

  const countries = useMemo(() => getCountriesByContinent(continentId), [continentId]);
  const leagues = useMemo(() => getLeaguesByCountry(countryId), [countryId]);
  const clubs = useMemo(() => setupCareerLeagueClubs(leagueId,eraId), [leagueId,eraId]);

  const selectedCountry = getCountryById(countryId);
  const selectedLeague = getLeagueById(leagueId);
  const selectedClub = getWorldClubById(clubId);

  const handleSelectContinent = (id: ContinentId) => {
    setContinentId(id);
    const nextCountries = getCountriesByContinent(id);
    if (nextCountries.length > 0) {
      const cId = nextCountries[0].id;
      setCountryId(cId);
      const nextLeagues = getLeaguesByCountry(cId);
      if (nextLeagues.length > 0) {
        const lId = nextLeagues[0].id;
        setLeagueId(lId);
        const nextClubs = setupCareerLeagueClubs(lId,eraId);
        if (nextClubs.length > 0) setClubId(nextClubs[0].id);
      }
    }
  };

  const handleSelectCountry = (cId: string) => {
    setCountryId(cId);
    const nextLeagues = getLeaguesByCountry(cId);
    if (nextLeagues.length > 0) {
      const lId = nextLeagues[0].id;
      setLeagueId(lId);
      const nextClubs = setupCareerLeagueClubs(lId,eraId);
      if (nextClubs.length > 0) setClubId(nextClubs[0].id);
    }
  };

  const handleSelectLeague = (lId: string) => {
    setLeagueId(lId);
    const nextClubs = setupCareerLeagueClubs(lId,eraId);
    if (nextClubs.length > 0) setClubId(nextClubs[0].id);
  };

  const applyFlickPreset = () => {
    setFirstName(HANSI_FLICK_PRESET.firstName);
    setLastName(HANSI_FLICK_PRESET.lastName);
    setAge(HANSI_FLICK_PRESET.age);
    setNationality(HANSI_FLICK_PRESET.nationality);
    setBackground(HANSI_FLICK_PRESET.background);
    setLicense(HANSI_FLICK_PRESET.license);
    setPhilosophy(HANSI_FLICK_PRESET.philosophy);
    setContinentId('europe');
    setCountryId('spain');
    setLeagueId('es-laliga');
    setClubId('es-barcelona');
  };

  const handleConfirm = () => {
    if(!clubs.some(c=>c.id===clubId))return;
    onComplete({
      firstName: firstName.trim() || 'مدرب',
      lastName: lastName.trim() || 'جديد',
      age,
      nationality: nationality.trim() || 'المغرب',
      background,
      license,
      philosophy,
      clubId,
      eraId,
      coachRoleAr,
      tactics:
        philosophy === 'ضغط عالٍ وهجوم شامل (نموذج فليك)'
          ? HANSI_FLICK_PRESET.tactics
          : philosophy === 'الاستحواذ وبناء اللعب القصير'
            ? { formation: '4-3-3', mentality: 'attacking', pressing: 'high', defensiveLine: 'high', tempo: 'normal', buildUp: 'short' }
            : philosophy === 'التحولات السريعة والهجمات المرتدة'
              ? { formation: '4-4-2', mentality: 'balanced', pressing: 'medium', defensiveLine: 'standard', tempo: 'fast', buildUp: 'direct' }
              : { formation: '3-5-2', mentality: 'defensive', pressing: 'low', defensiveLine: 'deep', tempo: 'slow', buildUp: 'mixed' },
    });
  };

  return (
    <div className="pp-wizard min-h-screen bg-[#0A110E] text-[#F1F5F2] flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-30 bg-[#0A110E]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="font-display font-bold text-lg text-white whitespace-nowrap">
            إنشاء مسيرة مدرب جديدة
          </div>

          {/* Stepper Indicator */}
          <nav aria-label="خطوات إنشاء المسيرة" className="hidden md:flex items-center gap-2">
            {STEPS.map((s) => {
              const active = step === s.id;
              const done = step > s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-emerald-500 text-[#05120B]'
                      : done
                        ? 'bg-[#16281F] text-emerald-300 hover:bg-[#1E352A]'
                        : 'text-emerald-100/55 hover:text-white'
                  }`}
                >
                  {s.id}. {s.title}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onCancel}
            className="text-xs font-semibold text-emerald-100/70 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            إلغاء والعودة
          </button>
        </div>
      </header>

      {/* Mobile Stepper */}
      <div className="md:hidden px-4 pt-3 flex items-center gap-1.5 overflow-x-auto">
        {STEPS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStep(s.id)}
            className={`px-3 py-1.5 rounded-md text-xs font-bold whitespace-nowrap shrink-0 ${
              step === s.id
                ? 'bg-emerald-500 text-[#05120B]'
                : 'bg-[#111D17] text-emerald-100/65'
            }`}
          >
            {s.id}. {s.title}
          </button>
        ))}
      </div>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {/* STEP 1: COACH IDENTITY */}
        {step === 1 && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-emerald-400">الخطوة 1 من 5 · الهوية التدريبية</div>
                <h1 className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-white">
                  تجهيز ملف المدرب الشخصي والمهني
                </h1>
              </div>

              <button
                type="button"
                onClick={applyFlickPreset}
                className="h-10 px-4 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-200 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                تطبيق نموذج هانزي فليك (برشلونة · 4-2-3-1)
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8 rounded-xl bg-[#0F1B15] border border-white/10 p-5 sm:p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="coach-first" className="block text-xs font-semibold text-emerald-100/75 mb-1.5">
                      الاسم الأول
                    </label>
                    <input
                      id="coach-first"
                      type="text"
                      maxLength={24}
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg bg-[#09120D] border border-white/12 text-white text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="coach-last" className="block text-xs font-semibold text-emerald-100/75 mb-1.5">
                      اللقب / اسم العائلة
                    </label>
                    <input
                      id="coach-last"
                      type="text"
                      maxLength={24}
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg bg-[#09120D] border border-white/12 text-white text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="coach-nat" className="block text-xs font-semibold text-emerald-100/75 mb-1.5">
                      الجنسية
                    </label>
                    <input
                      id="coach-nat"
                      type="text"
                      maxLength={32}
                      value={nationality}
                      onChange={(e) => setNationality(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-lg bg-[#09120D] border border-white/12 text-white text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="coach-age" className="block text-xs font-semibold text-emerald-100/75 mb-1.5">
                      العمر ({age} سنة)
                    </label>
                    <input
                      id="coach-age"
                      type="number"
                      min={24}
                      max={70}
                      value={age}
                      onChange={(e) => setAge(Number(e.target.value) || 35)}
                      className="w-full h-11 px-3.5 rounded-lg bg-[#09120D] border border-white/12 text-white text-sm font-mono-tabular"
                    />
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-emerald-100/75 mb-2">الخلفية التدريبية</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {BACKGROUNDS.map((bg) => (
                      <button
                        key={bg}
                        type="button"
                        onClick={() => setBackground(bg)}
                        className={`text-right px-3.5 py-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                          background === bg
                            ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                            : 'bg-[#09120D] border-white/10 text-emerald-100/75 hover:border-white/25'
                        }`}
                      >
                        {bg}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-emerald-100/75 mb-2">الشهادة التدريبية</div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {LICENSES.map((lic) => (
                      <button
                        key={lic}
                        type="button"
                        onClick={() => setLicense(lic)}
                        className={`px-3 py-2.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                          license === lic
                            ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                            : 'bg-[#09120D] border-white/10 text-emerald-100/70 hover:border-white/25'
                        }`}
                      >
                        {lic}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-emerald-100/75 mb-2">الفلسفة التكتيكية</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PHILOSOPHIES.map((ph) => (
                      <button
                        key={ph}
                        type="button"
                        onClick={() => setPhilosophy(ph)}
                        className={`text-right px-3.5 py-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                          philosophy === ph
                            ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                            : 'bg-[#09120D] border-white/10 text-emerald-100/75 hover:border-white/25'
                        }`}
                      >
                        {ph}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-emerald-100/75 mb-2">صلاحية ومنصب المدرب</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {COACH_ROLES.map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setCoachRoleAr(role)}
                        className={`text-right px-3 py-2.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                          coachRoleAr === role
                            ? 'bg-emerald-500/15 border-emerald-400 text-emerald-200'
                            : 'bg-[#09120D] border-white/10 text-emerald-100/70 hover:border-white/25'
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-emerald-100/75 mb-2">الحقبة التاريخية للمسيرة</div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {HISTORICAL_ERAS.map((era) => (
                      <button
                        key={era.id}
                        type="button"
                        onClick={() => setEraId(era.id)}
                        className={`text-right px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${
                          eraId === era.id
                            ? 'bg-amber-400/15 border-amber-400/60 text-amber-200 font-bold'
                            : 'bg-[#09120D] border-white/10 text-emerald-100/70 hover:border-white/25'
                        }`}
                      >
                        <div className="font-mono-tabular font-extrabold">{era.id}</div>
                        <div className="text-[10px] opacity-80 truncate">{era.titleAr}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Coach Preview Card */}
              <aside className="lg:col-span-4 rounded-xl bg-[#0F1B15] border border-white/10 p-5 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-bold text-emerald-400">معاينة بطاقة المدرب</div>
                  <h2 className="mt-2 font-display font-bold text-2xl text-white">
                    {firstName || 'المدرب'} {lastName}
                  </h2>
                  <p className="mt-1 text-xs text-emerald-100/65">
                    {age} سنة · {nationality || 'المغرب'} · {license}
                  </p>

                  <div className="mt-5 space-y-2.5 text-xs border-t border-white/10 pt-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-emerald-100/65">المنصب</span>
                      <span className="font-bold text-white truncate max-w-[190px]">{coachRoleAr}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-emerald-100/65">الحقبة</span>
                      <span className="font-mono-tabular font-bold text-amber-300">{eraId}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-emerald-100/65">الأسلوب</span>
                      <span className="font-bold text-emerald-300 truncate max-w-[190px]">{philosophy}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-emerald-100/65">الخلفية</span>
                      <span className="font-semibold text-white truncate max-w-[190px]">{background}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-emerald-100/65">التحليل التكتيكي</span>
                      <span className="font-mono-tabular font-bold text-white">
                        {background === 'مدرب محترف — نموذج فليك' ? '89/100' : '68/100'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-emerald-100/65">إتقان الضغط العالي</span>
                      <span className="font-mono-tabular font-bold text-white">
                        {background === 'مدرب محترف — نموذج فليك' ? '94/100' : '66/100'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-emerald-100/65">تطوير الشباب</span>
                      <span className="font-mono-tabular font-bold text-white">
                        {background === 'مدرب محترف — نموذج فليك' ? '86/100' : '74/100'}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="mt-6 w-full h-12 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-extrabold text-sm transition-colors cursor-pointer"
                >
                  التالي: اختيار القارة
                </button>
              </aside>
            </div>
          </section>
        )}

        {/* STEP 2: CONTINENT */}
        {step === 2 && (
          <section className="space-y-6">
            <div>
              <div className="text-xs font-bold text-emerald-400">الخطوة 2 من 5 · اختيار القارة</div>
              <h1 className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-white">
                اختر القارة التي تريد بدء مسيرتك فيها
              </h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {WORLD_CONTINENTS.map((cont) => {
                const selected = continentId === cont.id;
                const countCountries = getCountriesByContinent(cont.id).length;
                return (
                  <button
                    key={cont.id}
                    type="button"
                    onClick={() => {
                      handleSelectContinent(cont.id);
                      setStep(3);
                    }}
                    className={`text-right rounded-xl p-6 border transition-all cursor-pointer ${
                      selected
                        ? 'bg-emerald-500/12 border-emerald-400'
                        : 'bg-[#0F1B15] border-white/10 hover:border-emerald-400/50 hover:bg-[#13221A]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <div className="font-display font-extrabold text-2xl text-white">
                        {cont.order}. {cont.nameAr}
                      </div>
                      <span className="font-mono-tabular text-xs font-bold text-emerald-400">
                        {cont.confederation}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-emerald-100/75 leading-relaxed">
                      {cont.subtitleAr}
                    </p>
                    <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-emerald-100/60">
                      <span>{cont.continentalCupAr}</span>
                      <span className="font-bold text-emerald-300">{countCountries} دول متاحة</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="h-11 px-5 rounded-lg bg-[#122019] border border-white/12 text-sm font-semibold text-white cursor-pointer"
              >
                السابق: ملف المدرب
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="h-11 px-6 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-bold text-sm cursor-pointer"
              >
                التالي: اختيار البلد
              </button>
            </div>
          </section>
        )}

        {/* STEP 3: COUNTRY */}
        {step === 3 && (
          <section className="space-y-6">
            <div>
              <div className="text-xs font-bold text-emerald-400">
                الخطوة 3 من 5 · قارة {WORLD_CONTINENTS.find((c) => c.id === continentId)?.nameAr}
              </div>
              <h1 className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-white">
                اختر البلد
              </h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {countries.map((country) => {
                const selected = countryId === country.id;
                const countryLeagues = getLeaguesByCountry(country.id);
                return (
                  <button
                    key={country.id}
                    type="button"
                    onClick={() => {
                      handleSelectCountry(country.id);
                      setStep(4);
                    }}
                    className={`text-right rounded-xl p-5 border transition-all cursor-pointer ${
                      selected
                        ? 'bg-emerald-500/12 border-emerald-400'
                        : 'bg-[#0F1B15] border-white/10 hover:border-emerald-400/50 hover:bg-[#13221A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-xl text-white">
                        {country.nameAr}
                      </span>
                      <span className="font-mono-tabular text-xs font-bold text-emerald-400">
                        {country.code}
                      </span>
                    </div>
                    <div className="mt-2 text-xs text-emerald-100/65">
                      اللغة: {country.languageAr} · {countryLeagues.length} {countryLeagues.length > 1 ? 'درجات متاحة' : 'دوري متاح'}
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-white/10 text-xs text-emerald-200/85 truncate">
                      {countryLeagues.map((l) => l.nameAr).join(' · ')}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="h-11 px-5 rounded-lg bg-[#122019] border border-white/12 text-sm font-semibold text-white cursor-pointer"
              >
                السابق: القارة
              </button>
              <button
                type="button"
                onClick={() => setStep(4)}
                className="h-11 px-6 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-bold text-sm cursor-pointer"
              >
                التالي: الدوري والدرجة
              </button>
            </div>
          </section>
        )}

        {/* STEP 4: LEAGUE & DIVISION */}
        {step === 4 && (
          <section className="space-y-6">
            <div>
              <div className="text-xs font-bold text-emerald-400">
                الخطوة 4 من 5 · {selectedCountry.nameAr}
              </div>
              <h1 className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-white">
                اختر الدوري والدرجة
              </h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {leagues.map((league) => {
                const selected = leagueId === league.id;
                const leagueClubCount = getClubsByLeague(league.id).length;
                const leagueRoundCount = Math.max(0, (leagueClubCount - 1) * 2);
                return (
                  <button
                    key={league.id}
                    type="button"
                    onClick={() => {
                      handleSelectLeague(league.id);
                      setStep(5);
                    }}
                    className={`text-right rounded-xl p-6 border transition-all cursor-pointer ${
                      selected
                        ? 'bg-emerald-500/12 border-emerald-400'
                        : 'bg-[#0F1B15] border-white/10 hover:border-emerald-400/50 hover:bg-[#13221A]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-emerald-400">
                        {league.tierLabelAr}
                        {league.transfermarktCode ? ` · ${league.transfermarktCode}` : ''} · السمعة {league.reputation}/100
                      </span>
                      <span className="font-mono-tabular text-xs text-amber-300 font-bold">
                        جائزة البطل: {formatMoneyAr(league.prizeMoneyChampion)}
                      </span>
                    </div>
                    <div className="mt-2 font-display font-extrabold text-2xl text-white">
                      {league.nameAr}
                    </div>
                    <div className="mt-1 text-xs text-emerald-100/60">
                      {league.officialName} · {leagueClubCount} {leagueClubCount > 10 ? 'نادياً' : 'أندية'} · {leagueRoundCount} جولة ذهاباً وإياباً
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/10 text-xs text-emerald-100/75">
                      {league.tier === 1
                        ? `التأهل القاري: أول ${league.continentalSpots} · الهبوط: آخر ${league.relegationSpots}`
                        : `الصعود للدرجة الأعلى: أول ${league.promotionSpots}${
                            league.relegationSpots > 0 ? ` · الهبوط: آخر ${league.relegationSpots}` : ''
                          }`}
                    </div>
                  </button>
                );
              })}
            </div>

            {getDomesticCupDefsByCountry(countryId).length > 0 && (
              <div className="rounded-xl bg-[#0F1B15] border border-emerald-400/25 p-4">
                <div className="text-xs font-bold text-emerald-400">
                  {'الكؤوس المحلية المتاحة في المحاكاة'}
                </div>
                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {getDomesticCupDefsByCountry(countryId).map((cup) => (
                    <div
                      key={cup.id}
                      className="rounded-lg bg-[#09120D] border border-white/10 px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs text-white">{cup.nameAr}</span>
                        <span className="font-mono-tabular text-[11px] font-bold text-amber-300">
                          {cup.code}
                        </span>
                      </div>
                      <div className="mt-1 text-[11px] text-emerald-100/65">
                        {cup.venueAr} · جائزة البطل {formatMoneyAr(cup.prizeMoneyWinner)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => setStep(3)}
                className="h-11 px-5 rounded-lg bg-[#122019] border border-white/12 text-sm font-semibold text-white cursor-pointer"
              >
                السابق: البلد
              </button>
              <button
                type="button"
                onClick={() => setStep(5)}
                className="h-11 px-6 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-bold text-sm cursor-pointer"
              >
                التالي: اختيار الفريق
              </button>
            </div>
          </section>
        )}

        {/* STEP 5: TEAM SELECTION */}
        {step === 5 && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <div className="text-xs font-bold text-emerald-400">
                  الخطوة 5 من 5 · {selectedCountry.nameAr} · {selectedLeague.nameAr} ({selectedLeague.tierLabelAr})
                </div>
                <h1 className="mt-1 font-display font-extrabold text-2xl sm:text-3xl text-white">
                  اختر الفريق الذي ستقوده
                </h1>
              </div>

              <button
                type="button"
                onClick={handleConfirm}
                disabled={!clubs.some(c=>c.id===clubId)}
                className="h-12 px-7 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-extrabold text-sm shadow-[0_0_24px_rgba(16,185,129,0.3)] transition-colors cursor-pointer whitespace-nowrap"
              >
                توقيع العقد مع {selectedClub.name}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {clubs.length===0&&<p className="text-sm text-amber-300">هذه المجموعة مسجلة في قاعدة UEFA، لكنها تحتاج استكمال الملفات التشغيلية وقواعد المحاكاة قبل بدء المسيرة.</p>}
              {continentId==='europe'&&eraId==='2026'&&<p className="text-sm text-amber-300">العضويات الموسمية الجديدة مفعلة. الكؤوس والمسابقات القارية والانتقال إلى الموسم التالي بانتظار إعادة بناء قواعدها.</p>}
              {clubs.map((club) => {
                const selected = clubId === club.id;
                return (
                  <button
                    key={club.id}
                    type="button"
                    onClick={() => setClubId(club.id)}
                    className={`text-right rounded-xl p-5 border transition-all cursor-pointer ${
                      selected
                        ? 'bg-emerald-500/12 border-emerald-400'
                        : 'bg-[#0F1B15] border-white/10 hover:border-emerald-400/45'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <ClubCrest club={club} size={46} />
                        <div className="min-w-0">
                          <div className="font-display font-bold text-lg text-white truncate">
                            {club.name}
                          </div>
                          <div className="text-xs text-emerald-100/60 truncate">
                            {club.city} · ملعب {club.stadium}
                          </div>
                        </div>
                      </div>

                      <div className="text-left shrink-0">
                        <div className="text-[11px] text-emerald-100/55">قوة الفريق</div>
                        <div className="font-mono-tabular font-extrabold text-xl text-emerald-400">
                          {club.strength}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 text-xs border-t border-white/10 pt-3">
                      <div>
                        <span className="text-emerald-100/55 block">ميزانية الانتقالات</span>
                        <span className="font-mono-tabular font-bold text-amber-300">
                          {formatMoneyAr(club.transferBudget)}
                        </span>
                      </div>
                      <div>
                        <span className="text-emerald-100/55 block">هدف الإدارة</span>
                        <span className="font-semibold text-white">{club.boardObjectiveAr}</span>
                      </div>
                    </div>

                    {club.starPlayers.length > 0 && (
                      <div className="mt-3 text-xs text-emerald-100/70 truncate">
                        أبرز النجوم: {club.starPlayers.slice(0, 4).map((p) => p.name).join(' · ')}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2 pb-6">
              <button
                type="button"
                onClick={() => setStep(4)}
                className="h-11 px-5 rounded-lg bg-[#122019] border border-white/12 text-sm font-semibold text-white cursor-pointer"
              >
                السابق: الدوري والدرجة
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                disabled={!clubs.some(c=>c.id===clubId)}
                className="h-12 px-8 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#05120B] font-extrabold text-base cursor-pointer"
              >
                توقيع العقد وبدء المسيرة
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
