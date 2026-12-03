import { individualAttributes } from '../game/playerEngine';
import { GREECE_ROSTER } from './greeceRoster';
import { TURKEY_ROSTER } from './turkeyRoster';
import { NETHERLANDS_ROSTER } from './netherlandsRoster';
import { BELGIUM_ROSTER } from './belgiumRoster';
import { PORTUGAL_ROSTER } from './portugalRoster';
import { FRANCE_ROSTER } from './franceRoster';
import { ITALY_ROSTER } from './italyRoster';
import { SPAIN_ROSTER } from './spainRoster';
import { GERMANY_ROSTER } from './germanyRoster';
import { ENGLAND_ROSTER } from './englandRoster';
import {
  Club,
  ContinentId,
  DivisionTier,
  PlayerRole,
  SquadPlayer,
  TrainingDrillDef,
  TransferTarget,
  WorldClub,
  WorldContinent,
  WorldCountry,
  WorldLeague,
} from '../types/career';

export const WORLD_CONTINENTS: WorldContinent[] = [
  {
    id: 'europe',
    order: 1,
    nameAr: 'أوروبا',
    confederation: 'UEFA',
    subtitleAr: 'الدوريات الخمسة الكبرى، الدرجات الثانية، ودوري أبطال أوروبا',
    continentalCupAr: 'دوري أبطال أوروبا (UEFA Champions League)',
  },
  {
    id: 'africa',
    order: 2,
    nameAr: 'إفريقيا',
    confederation: 'CAF',
    subtitleAr: 'البطولة المغربية، الدوري المصري، الجزائري، التونسي ودوري أبطال إفريقيا',
    continentalCupAr: 'دوري أبطال إفريقيا (CAF Champions League)',
  },
  {
    id: 'americas',
    order: 3,
    nameAr: 'أمريكا',
    confederation: 'CONMEBOL / CONCACAF',
    subtitleAr: 'الدوري البرازيلي، الأرجنتيني، الأمريكي وكوبا ليبرتادوريس',
    continentalCupAr: 'كوبا ليبرتادوريس (Copa Libertadores)',
  },
  {
    id: 'asia',
    order: 4,
    nameAr: 'آسيا',
    confederation: 'AFC',
    subtitleAr: 'دوري روشن السعودي، الدوري الياباني، دوري نجوم قطر ودوري أبطال آسيا',
    continentalCupAr: 'دوري أبطال آسيا للنخبة (AFC Champions League Elite)',
  },
];

export const WORLD_COUNTRIES: WorldCountry[] = [
  // أوروبا
  { id: 'spain', continentId: 'europe', nameAr: 'إسبانيا', code: 'ESP', languageAr: 'الإسبانية', currencySymbol: '€' },
  { id: 'england', continentId: 'europe', nameAr: 'إنجلترا', code: 'ENG', languageAr: 'الإنجليزية', currencySymbol: '€' },
  { id: 'france', continentId: 'europe', nameAr: 'فرنسا', code: 'FRA', languageAr: 'الفرنسية', currencySymbol: '€' },
  { id: 'germany', continentId: 'europe', nameAr: 'ألمانيا', code: 'GER', languageAr: 'الألمانية', currencySymbol: '€' },
  { id: 'italy', continentId: 'europe', nameAr: 'إيطاليا', code: 'ITA', languageAr: 'الإيطالية', currencySymbol: '€' },
  // إفريقيا
  { id: 'morocco', continentId: 'africa', nameAr: 'المغرب', code: 'MAR', languageAr: 'العربية', currencySymbol: '€' },
  { id: 'egypt', continentId: 'africa', nameAr: 'مصر', code: 'EGY', languageAr: 'العربية', currencySymbol: '€' },
  { id: 'algeria', continentId: 'africa', nameAr: 'الجزائر', code: 'ALG', languageAr: 'العربية', currencySymbol: '€' },
  { id: 'tunisia', continentId: 'africa', nameAr: 'تونس', code: 'TUN', languageAr: 'العربية', currencySymbol: '€' },
  // أمريكا
  { id: 'brazil', continentId: 'americas', nameAr: 'البرازيل', code: 'BRA', languageAr: 'البرتغالية', currencySymbol: '€' },
  { id: 'argentina', continentId: 'americas', nameAr: 'الأرجنتين', code: 'ARG', languageAr: 'الإسبانية', currencySymbol: '€' },
  { id: 'usa', continentId: 'americas', nameAr: 'الولايات المتحدة', code: 'USA', languageAr: 'الإنجليزية', currencySymbol: '€' },
  // آسيا
  { id: 'saudi', continentId: 'asia', nameAr: 'السعودية', code: 'KSA', languageAr: 'العربية', currencySymbol: '€' },
  { id: 'japan', continentId: 'asia', nameAr: 'اليابان', code: 'JPN', languageAr: 'اليابانية', currencySymbol: '€' },
  { id: 'qatar', continentId: 'asia', nameAr: 'قطر', code: 'QAT', languageAr: 'العربية', currencySymbol: '€' },
];

export const WORLD_LEAGUES: WorldLeague[] = [
  // إسبانيا
  {
    id: 'es-laliga',
    countryId: 'spain',
    continentId: 'europe',
    nameAr: 'الدوري الإسباني — La Liga',
    officialName: 'La Liga EA Sports',
    tier: 1,
    tierLabelAr: 'الدرجة الأولى',
    reputation: 94,
    promotionSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    prizeMoneyChampion: 38_000_000,
  },
  {
    id: 'es-segunda',
    countryId: 'spain',
    continentId: 'europe',
    nameAr: 'دوري الدرجة الثانية الإسباني — Segunda',
    officialName: 'La Liga Hypermotion',
    tier: 2,
    tierLabelAr: 'الدرجة الثانية',
    reputation: 72,
    promotionSpots: 2,
    relegationSpots: 2,
    continentalSpots: 0,
    prizeMoneyChampion: 8_000_000,
  },
  // إنجلترا — الهرم الإنجليزي الكامل (Transfermarkt GB1–GB4)
  {
    id: 'en-premier',
    countryId: 'england',
    continentId: 'europe',
    nameAr: 'الدوري الإنجليزي الممتاز — Premier League',
    officialName: 'Premier League',
    transfermarktCode: 'GB1',
    tier: 1,
    tierLabelAr: 'الدرجة الأولى',
    reputation: 97,
    promotionSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    prizeMoneyChampion: 45_000_000,
  },
  {
    id: 'en-championship',
    countryId: 'england',
    continentId: 'europe',
    nameAr: 'تشامبيونشيب الإنجليزي — Championship',
    officialName: 'EFL Championship',
    transfermarktCode: 'GB2',
    tier: 2,
    tierLabelAr: 'الدرجة الثانية',
    reputation: 78,
    promotionSpots: 2,
    relegationSpots: 2,
    continentalSpots: 0,
    prizeMoneyChampion: 12_000_000,
  },
  {
    id: 'en-league1',
    countryId: 'england',
    continentId: 'europe',
    nameAr: 'دوري الدرجة الأولى الإنجليزي — League One',
    officialName: 'EFL League One',
    transfermarktCode: 'GB3',
    tier: 3,
    tierLabelAr: 'الدرجة الثالثة',
    reputation: 67,
    promotionSpots: 2,
    relegationSpots: 2,
    continentalSpots: 0,
    prizeMoneyChampion: 4_500_000,
  },
  {
    id: 'en-league2',
    countryId: 'england',
    continentId: 'europe',
    nameAr: 'دوري الدرجة الثانية الإنجليزي — League Two',
    officialName: 'EFL League Two',
    transfermarktCode: 'GB4',
    tier: 4,
    tierLabelAr: 'الدرجة الرابعة',
    reputation: 58,
    promotionSpots: 2,
    relegationSpots: 2,
    continentalSpots: 0,
    prizeMoneyChampion: 1_800_000,
  },
  // فرنسا
  {
    id: 'fr-ligue1',
    countryId: 'france',
    continentId: 'europe',
    nameAr: 'الدوري الفرنسي — Ligue 1',
    officialName: 'Ligue 1 McDonald’s',
    tier: 1,
    tierLabelAr: 'الدرجة الأولى',
    reputation: 88,
    promotionSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    prizeMoneyChampion: 26_000_000,
  },
  {
    id: 'fr-ligue2',
    countryId: 'france',
    continentId: 'europe',
    nameAr: 'الدوري الفرنسي الدرجة الثانية — Ligue 2',
    officialName: 'Ligue 2 BKT',
    tier: 2,
    tierLabelAr: 'الدرجة الثانية',
    reputation: 68,
    promotionSpots: 2,
    relegationSpots: 2,
    continentalSpots: 0,
    prizeMoneyChampion: 6_500_000,
  },
  // ألمانيا
  {
    id: 'de-bundesliga',
    countryId: 'germany',
    continentId: 'europe',
    nameAr: 'الدوري الألماني — Bundesliga',
    officialName: 'Bundesliga',
    tier: 1,
    tierLabelAr: 'الدرجة الأولى',
    reputation: 92,
    promotionSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    prizeMoneyChampion: 32_000_000,
  },
  {
    id: 'de-bundesliga2',
    countryId: 'germany',
    continentId: 'europe',
    nameAr: 'الدوري الألماني الدرجة الثانية — 2. Bundesliga',
    officialName: '2. Bundesliga',
    tier: 2,
    tierLabelAr: 'الدرجة الثانية',
    reputation: 73,
    promotionSpots: 2,
    relegationSpots: 2,
    continentalSpots: 0,
    prizeMoneyChampion: 7_500_000,
  },
  // إيطاليا
  {
    id: 'it-seriea',
    countryId: 'italy',
    continentId: 'europe',
    nameAr: 'الدوري الإيطالي — Serie A',
    officialName: 'Serie A Enilive',
    tier: 1,
    tierLabelAr: 'الدرجة الأولى',
    reputation: 91,
    promotionSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    prizeMoneyChampion: 30_000_000,
  },
  // المغرب — البطولة الاحترافية إنوي 1 و 2 (MAR1 & MAR2)
  {
    id: 'ma-botola1',
    countryId: 'morocco',
    continentId: 'africa',
    nameAr: 'البطولة الاحترافية إنوي 1 — Botola Pro',
    officialName: 'Botola Pro Inwi',
    transfermarktCode: 'MAR1',
    tier: 1,
    tierLabelAr: 'القسم الأول',
    reputation: 79,
    promotionSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    prizeMoneyChampion: 5_000_000,
  },
  {
    id: 'ma-botola2',
    countryId: 'morocco',
    continentId: 'africa',
    nameAr: 'البطولة الاحترافية إنوي 2 — Botola Pro 2',
    officialName: 'Botola Pro 2 Inwi',
    transfermarktCode: 'MAR2',
    tier: 2,
    tierLabelAr: 'القسم الثاني',
    reputation: 62,
    promotionSpots: 2,
    relegationSpots: 2,
    continentalSpots: 0,
    prizeMoneyChampion: 1_500_000,
  },
  // مصر
  {
    id: 'eg-premier',
    countryId: 'egypt',
    continentId: 'africa',
    nameAr: 'الدوري المصري الممتاز',
    officialName: 'Egyptian Premier League',
    tier: 1,
    tierLabelAr: 'الدرجة الأولى',
    reputation: 77,
    promotionSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    prizeMoneyChampion: 4_800_000,
  },
  // الجزائر
  {
    id: 'dz-ligue1',
    countryId: 'algeria',
    continentId: 'africa',
    nameAr: 'الرابطة المحترفة الجزائرية الأولى',
    officialName: 'Ligue 1 Mobilis',
    tier: 1,
    tierLabelAr: 'الدرجة الأولى',
    reputation: 74,
    promotionSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    prizeMoneyChampion: 4_000_000,
  },
  // تونس
  {
    id: 'tn-ligue1',
    countryId: 'tunisia',
    continentId: 'africa',
    nameAr: 'الرابطة التونسية المحترفة الأولى',
    officialName: 'Ligue 1 Pro Tunisie',
    tier: 1,
    tierLabelAr: 'الدرجة الأولى',
    reputation: 73,
    promotionSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    prizeMoneyChampion: 3_800_000,
  },
  // البرازيل
  {
    id: 'br-seriea',
    countryId: 'brazil',
    continentId: 'americas',
    nameAr: 'الدوري البرازيلي — Brasileirão',
    officialName: 'Brasileirão Betano',
    tier: 1,
    tierLabelAr: 'الدرجة الأولى',
    reputation: 85,
    promotionSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    prizeMoneyChampion: 18_000_000,
  },
  // الأرجنتين
  {
    id: 'ar-primera',
    countryId: 'argentina',
    continentId: 'americas',
    nameAr: 'الدوري الأرجنتيني الممتاز',
    officialName: 'Liga Profesional Argentina',
    tier: 1,
    tierLabelAr: 'الدرجة الأولى',
    reputation: 83,
    promotionSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    prizeMoneyChampion: 14_000_000,
  },
  // الولايات المتحدة
  {
    id: 'us-mls',
    countryId: 'usa',
    continentId: 'americas',
    nameAr: 'الدوري الأمريكي — MLS',
    officialName: 'Major League Soccer',
    tier: 1,
    tierLabelAr: 'الدرجة الأولى',
    reputation: 80,
    promotionSpots: 0,
    relegationSpots: 0,
    continentalSpots: 3,
    prizeMoneyChampion: 12_000_000,
  },
  // السعودية
  {
    id: 'sa-roshn',
    countryId: 'saudi',
    continentId: 'asia',
    nameAr: 'دوري روشن السعودي — SPL',
    officialName: 'Roshn Saudi League',
    tier: 1,
    tierLabelAr: 'الدرجة الأولى',
    reputation: 84,
    promotionSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    prizeMoneyChampion: 22_000_000,
  },
  {
    id: 'sa-yelo',
    countryId: 'saudi',
    continentId: 'asia',
    nameAr: 'دوري يلو السعودي — الدرجة الأولى',
    officialName: 'Yelo First Division',
    tier: 2,
    tierLabelAr: 'الدرجة الثانية',
    reputation: 64,
    promotionSpots: 2,
    relegationSpots: 2,
    continentalSpots: 0,
    prizeMoneyChampion: 4_500_000,
  },
  // اليابان
  {
    id: 'jp-j1',
    countryId: 'japan',
    continentId: 'asia',
    nameAr: 'الدوري الياباني الممتاز — J1 League',
    officialName: 'Meiji Yasuda J1 League',
    tier: 1,
    tierLabelAr: 'الدرجة الأولى',
    reputation: 79,
    promotionSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    prizeMoneyChampion: 10_000_000,
  },
  // قطر
  {
    id: 'qa-qsl',
    countryId: 'qatar',
    continentId: 'asia',
    nameAr: 'دوري نجوم قطر — QSL',
    officialName: 'Ooredoo Stars League',
    tier: 1,
    tierLabelAr: 'الدرجة الأولى',
    reputation: 76,
    promotionSpots: 0,
    relegationSpots: 2,
    continentalSpots: 3,
    prizeMoneyChampion: 9_000_000,
  },
];

type ClubSeed = [
  id: string,
  name: string,
  shortName: string,
  city: string,
  stadium: string,
  primary: string,
  secondary: string,
  accent: string,
  strength: number,
  budgetMillions: number,
  stars: Array<[name: string, role: PlayerRole, age: number, nat: string, ca: number, pa: number, num: number]>
];

function buildLeagueClubs(
  leagueId: string,
  countryId: string,
  continentId: ContinentId,
  tier: DivisionTier,
  seeds: ClubSeed[]
): WorldClub[] {
  return seeds.map((s) => {
    const [id, name, shortName, city, stadium, primaryColor, secondaryColor, accentColor, strength, budgetM, stars] = s;
    const topThreshold = tier === 1 ? 82 : tier === 2 ? 71 : tier === 3 ? 67 : 63;
    const midThreshold = tier === 1 ? 74 : tier === 2 ? 66 : tier === 3 ? 63 : 59;
    const isTop = strength >= topThreshold;
    const isMid = strength >= midThreshold;
    const targetMinRank = isTop ? 2 : isMid ? 4 : 6;
    const upperTierLabel =
      tier === 2 ? 'الدرجة الأولى' : tier === 3 ? 'التشامبيونشيب' : 'دوري الدرجة الأولى (League One)';
    const boardObjectiveAr =
      tier > 1
        ? isTop
          ? `الصعود المباشر إلى ${upperTierLabel}`
          : isMid
            ? 'المنافسة على المراكز الأربعة الأولى'
            : 'تأمين البقاء وبناء مشروع شبابي'
        : isTop
          ? 'المنافسة على لقب الدوري والتأهل القاري'
          : isMid
            ? 'التأهل إلى المسابقات القارية (أول 3)'
            : 'إنهاء الموسم في منطقة الأمان';

    return {
      id,
      leagueId,
      countryId,
      continentId,
      tier,
      name,
      shortName,
      city,
      stadium,
      primaryColor,
      secondaryColor,
      accentColor,
      strength,
      transferBudget: Math.round(budgetM * 1_000_000),
      wageBudgetWeekly: Math.round(budgetM * 14_000 + 80_000),
      boardObjectiveAr,
      targetMinRank,
      starPlayers: stars.map(([pName, role, age, nationality, ca, pa, shirtNumber]) => ({
        name: pName,
        role,
        age,
        nationality,
        ca,
        pa,
        shirtNumber,
      })),
    };
  });
}

export const WORLD_CLUBS: WorldClub[] = [
  // ── إسبانيا — La Liga ──────────────────────────────────────────────────────
  ...buildLeagueClubs('es-laliga', 'spain', 'europe', 1, [
    ['es-barcelona', 'برشلونة (FC Barcelona)', 'FCB', 'برشلونة', 'سبوتيفاي كامب نو', '#A50044', '#004D98', '#EDBB00', 89, 85, [
      ['تير شتيغن', 'GK', 32, 'ألمانيا', 88, 88, 1],
      ['باو كوبارسي', 'DEF', 18, 'إسبانيا', 82, 93, 2],
      ['جول كوندي', 'DEF', 26, 'فرنسا', 86, 88, 23],
      ['أليخاندرو بالدي', 'DEF', 21, 'إسبانيا', 83, 89, 3],
      ['رونالد أراوخو', 'DEF', 26, 'أوروغواي', 86, 89, 4],
      ['بيدري', 'MID', 22, 'إسبانيا', 88, 94, 8],
      ['غافي', 'MID', 20, 'إسبانيا', 84, 92, 6],
      ['داني أولمو', 'MID', 26, 'إسبانيا', 86, 88, 20],
      ['لامين يامال', 'FWD', 18, 'إسبانيا', 87, 97, 19],
      ['رافينيا', 'FWD', 28, 'البرازيل', 88, 89, 11],
      ['روبرت ليفاندوفسكي', 'FWD', 36, 'بولندا', 88, 88, 9],
    ]],
    ['es-realmadrid', 'ريال مدريد (Real Madrid)', 'RMA', 'مدريد', 'سانتياغو برنابيو', '#F8FAFC', '#1E3A8A', '#D4AF37', 91, 120, [
      ['تيبو كورتوا', 'GK', 32, 'بلجيكا', 90, 90, 1],
      ['أنطونيو روديغر', 'DEF', 32, 'ألمانيا', 87, 87, 22],
      ['إيدير ميليتاو', 'DEF', 27, 'البرازيل', 86, 88, 3],
      ['فيديريكو فالفيردي', 'MID', 26, 'أوروغواي', 88, 90, 8],
      ['جود بيلينغهام', 'MID', 21, 'إنجلترا', 90, 95, 5],
      ['إبراهيم دياز', 'MID', 25, 'المغرب', 84, 88, 21],
      ['فينيسيوس جونيور', 'FWD', 24, 'البرازيل', 91, 94, 7],
      ['كيليان مبابي', 'FWD', 26, 'فرنسا', 92, 95, 9],
      ['رودريغو', 'FWD', 24, 'البرازيل', 86, 90, 11],
    ]],
    ['es-atletico', 'أتلتيكو مدريد (Atlético)', 'ATM', 'مدريد', 'رياض إير ميتروبوليتانو', '#CB3524', '#FFFFFF', '#1D3557', 85, 65, [
      ['يان أوبلاك', 'GK', 32, 'سلوفينيا', 88, 88, 13],
      ['خوسيه خيمينيز', 'DEF', 30, 'أوروغواي', 84, 84, 2],
      ['رودريغو دي بول', 'MID', 30, 'الأرجنتين', 84, 84, 5],
      ['أنطوان غريزمان', 'FWD', 33, 'فرنسا', 87, 87, 7],
      ['جوليان ألفاريز', 'FWD', 25, 'الأرجنتين', 87, 91, 19],
    ]],
    ['es-athletic', 'أتلتيك بيلباو', 'ATH', 'بيلباو', 'سان ماميس', '#EE2523', '#FFFFFF', '#111827', 81, 35, [
      ['أوناي سيمون', 'GK', 27, 'إسبانيا', 84, 86, 1],
      ['أويهان سانسيت', 'MID', 24, 'إسبانيا', 82, 87, 8],
      ['نيكو ويليامز', 'FWD', 22, 'إسبانيا', 86, 92, 10],
      ['إيناكي ويليامز', 'FWD', 30, 'غانا', 82, 82, 9],
    ]],
    ['es-sociedad', 'ريال سوسيداد', 'RSO', 'سان سيباستيان', 'ريالي أرينا', '#0067B1', '#FFFFFF', '#EAB308', 80, 32, [
      ['مارتن زوبيميندي', 'MID', 26, 'إسبانيا', 84, 88, 4],
      ['تاكيفوسا كوبو', 'FWD', 23, 'اليابان', 83, 89, 14],
      ['ميكيل أويارزابال', 'FWD', 27, 'إسبانيا', 83, 84, 10],
    ]],
    ['es-villarreal', 'فياريال', 'VIL', 'فياريال', 'لا سيراميكا', '#FFE667', '#005187', '#FFFFFF', 79, 28, [
      ['أليكس باينا', 'MID', 23, 'إسبانيا', 83, 88, 16],
      ['جيرارد مورينو', 'FWD', 32, 'إسبانيا', 82, 82, 7],
      ['إلياس أخوماش', 'FWD', 20, 'المغرب', 78, 86, 11],
    ]],
    ['es-betis', 'ريال بيتيس', 'BET', 'إشبيلية', 'بينيتو فيامارين', '#0BB363', '#FFFFFF', '#F59E0B', 79, 26, [
      ['إيسكو', 'MID', 32, 'إسبانيا', 83, 83, 22],
      ['عبد الصمد الزلزولي', 'FWD', 23, 'المغرب', 80, 86, 10],
    ]],
    ['es-sevilla', 'إشبيلية', 'SEV', 'إشبيلية', 'رامون سانشيز بيزخوان', '#F43333', '#FFFFFF', '#D97706', 78, 25, [
      ['دودي لوكيباكيو', 'FWD', 27, 'بلجيكا', 80, 82, 11],
      ['سوسو', 'MID', 31, 'إسبانيا', 78, 78, 10],
    ]],
  ]),

  // ── إسبانيا — Segunda División ────────────────────────────────────────────
  ...buildLeagueClubs('es-segunda', 'spain', 'europe', 2, [
    ['es-levante', 'ليفانتي', 'LEV', 'فالنسيا', 'سيوداد دي فالنسيا', '#005CA9', '#B5121B', '#FACC15', 73, 12, [
      ['خوسيه موراليس', 'FWD', 37, 'إسبانيا', 75, 75, 11],
      ['كارلوس ألفاريز', 'MID', 21, 'إسبانيا', 74, 83, 24],
    ]],
    ['es-almeria', 'ألميريا', 'ALM', 'ألميريا', 'باور هورس', '#E11D48', '#FFFFFF', '#0F172A', 74, 15, [
      ['لويس سواريز', 'FWD', 27, 'كولومبيا', 77, 80, 9],
      ['سيرجيو أريباس', 'MID', 23, 'إسبانيا', 76, 84, 11],
    ]],
    ['es-granada', 'غرناطة', 'GRA', 'غرناطة', 'نويفو لوس كارمينيس', '#DC2626', '#FFFFFF', '#1E3A8A', 73, 13, [
      ['ميرتو أوزوني', 'FWD', 29, 'ألبانيا', 76, 77, 11],
    ]],
    ['es-zaragoza', 'ريال سرقسطة', 'ZAR', 'سرقسطة', 'لا روماريدا', '#2563EB', '#FFFFFF', '#F59E0B', 71, 10, [
      ['ماريو سوبيرون', 'FWD', 27, 'إسبانيا', 73, 75, 7],
    ]],
    ['es-oviedo', 'ريال أوفييدو', 'OVI', 'أوفييدو', 'كارلوس تارتيري', '#1D4ED8', '#FFFFFF', '#FACC15', 72, 11, [
      ['سانتي كازورلا', 'MID', 40, 'إسبانيا', 75, 75, 8],
    ]],
    ['es-sporting', 'سبورتينغ خيخون', 'GIJ', 'خيخون', 'إل مولينون', '#DC2626', '#FFFFFF', '#1E40AF', 71, 9, [
      ['خوان أوتيرو', 'FWD', 29, 'كولومبيا', 73, 75, 19],
    ]],
    ['es-cadiz', 'قادش', 'CAD', 'قادش', 'نويفو ميرانديا', '#FACC15', '#1D4ED8', '#FFFFFF', 72, 11, [
      ['كريس راموس', 'FWD', 28, 'إسبانيا', 74, 77, 16],
    ]],
    ['es-malaga', 'ملقا', 'MAL', 'ملقا', 'لا روزاليدا', '#38BDF8', '#FFFFFF', '#1E3A8A', 69, 8, [
      ['ألفونسو هيريرو', 'GK', 30, 'إسبانيا', 73, 74, 1],
    ]],
  ]),

  // ── إنجلترا — Premier League ───────────────────────────────────────────────
  ...buildLeagueClubs('en-premier', 'england', 'europe', 1, [
    ['en-mancity', 'مانشستر سيتي (Man City)', 'MCI', 'مانشستر', 'استاد الاتحاد', '#6CABDD', '#FFFFFF', '#1C2C5B', 91, 130, [
      ['إيدرسون', 'GK', 31, 'البرازيل', 88, 88, 31],
      ['روبن دياز', 'DEF', 27, 'البرتغال', 88, 89, 3],
      ['رودري', 'MID', 28, 'إسبانيا', 91, 91, 16],
      ['كيفين دي بروين', 'MID', 33, 'بلجيكا', 89, 89, 17],
      ['فيل فودين', 'MID', 24, 'إنجلترا', 88, 92, 47],
      ['إيرلينغ هالاند', 'FWD', 24, 'النرويج', 92, 95, 9],
    ]],
    ['en-liverpool', 'ليفربول (Liverpool)', 'LIV', 'ليفربول', 'أنفيلد', '#C8102E', '#FFFFFF', '#00B2A9', 90, 95, [
      ['أليسون بيكر', 'GK', 32, 'البرازيل', 89, 89, 1],
      ['فيرجيل فان دايك', 'DEF', 33, 'هولندا', 89, 89, 4],
      ['أليكسيس ماك أليستر', 'MID', 26, 'الأرجنتين', 86, 89, 10],
      ['محمد صلاح', 'FWD', 32, 'مصر', 90, 90, 11],
      ['لويس دياز', 'FWD', 28, 'كولومبيا', 86, 87, 7],
    ]],
    ['en-arsenal', 'آرسنال (Arsenal)', 'ARS', 'لندن', 'استاد الإمارات', '#EF0107', '#FFFFFF', '#063672', 89, 90, [
      ['ديفيد رايا', 'GK', 29, 'إسبانيا', 85, 86, 22],
      ['ويليام ساليبا', 'DEF', 23, 'فرنسا', 88, 92, 2],
      ['ديكلان رايس', 'MID', 26, 'إنجلترا', 87, 90, 41],
      ['مارتن أوديغارد', 'MID', 26, 'النرويج', 89, 91, 8],
      ['بوكايو ساكا', 'FWD', 23, 'إنجلترا', 88, 93, 7],
    ]],
    ['en-chelsea', 'تشيلسي (Chelsea)', 'CHE', 'لندن', 'ستامفورد بريدج', '#034694', '#FFFFFF', '#DBA111', 85, 105, [
      ['كول بالمر', 'MID', 22, 'إنجلترا', 87, 92, 20],
      ['مويسيس كايسيدو', 'MID', 23, 'الإكوادور', 84, 89, 25],
      ['نيكولاس جاكسون', 'FWD', 23, 'السنغال', 82, 87, 15],
    ]],
    ['en-manutd', 'مانشستر يونايتد', 'MUN', 'مانشستر', 'أولد ترافورد', '#DA291C', '#111827', '#FBE122', 83, 85, [
      ['برونو فيرنانديز', 'MID', 30, 'البرتغال', 87, 87, 8],
      ['نصير مزراوي', 'DEF', 27, 'المغرب', 82, 84, 3],
      ['أليخاندرو غارناتشو', 'FWD', 20, 'الأرجنتين', 81, 89, 17],
    ]],
    ['en-newcastle', 'نيوكاسل يونايتد', 'NEW', 'نيوكاسل', 'سانت جيمس بارك', '#111827', '#FFFFFF', '#38BDF8', 84, 80, [
      ['برونو غيماريش', 'MID', 27, 'البرازيل', 86, 88, 39],
      ['ألكسندر إيزاك', 'FWD', 25, 'السويد', 87, 91, 14],
    ]],
    ['en-tottenham', 'توتنهام هوتسبير', 'TOT', 'لندن', 'استاد توتنهام', '#F8FAFC', '#132257', '#38BDF8', 83, 75, [
      ['هيونغ مين سون', 'FWD', 32, 'كوريا الجنوبية', 86, 86, 7],
      ['جيمس ماديسون', 'MID', 28, 'إنجلترا', 84, 85, 10],
    ]],
    ['en-astonvilla', 'أستون فيلا', 'AVL', 'برمنغهام', 'فيلا بارك', '#670E36', '#95BFE5', '#FEE505', 83, 60, [
      ['إيميليانو مارتينيز', 'GK', 32, 'الأرجنتين', 87, 87, 23],
      ['أولي واتكينز', 'FWD', 29, 'إنجلترا', 85, 86, 11],
    ]],
  ]),

  // ── إنجلترا — Championship ─────────────────────────────────────────────────
  ...buildLeagueClubs('en-championship', 'england', 'europe', 2, [
    ['en-leeds', 'ليدز يونايتد', 'LEE', 'ليدز', 'إيلاند رود', '#F8FAFC', '#1D428A', '#FFCD00', 76, 22, [
      ['ويلفريد غنونتو', 'FWD', 21, 'إيطاليا', 76, 84, 29],
    ]],
    ['en-burnley', 'بيرنلي', 'BUR', 'بيرنلي', 'تيرف مور', '#6C1D45', '#99D6EA', '#FACC15', 75, 20, [
      ['جيمس ترافورد', 'GK', 22, 'إنجلترا', 76, 85, 1],
    ]],
    ['en-sheffutd', 'شيفيلد يونايتد', 'SHU', 'شيفيلد', 'برامول لين', '#EE2737', '#FFFFFF', '#111827', 75, 18, [
      ['غوستافو هامر', 'MID', 27, 'هولندا', 77, 80, 8],
    ]],
    ['en-sunderland', 'سندرلاند', 'SUN', 'سندرلاند', 'استاد النور', '#EB172B', '#FFFFFF', '#111827', 74, 16, [
      ['جوب بيلينغهام', 'MID', 19, 'إنجلترا', 75, 87, 7],
    ]],
    ['en-middlesbrough', 'ميدلزبره', 'MID', 'ميدلزبره', 'ريفرسايد', '#DC2626', '#FFFFFF', '#1E3A8A', 73, 14, [
      ['إيمانويل لاتيه لاث', 'FWD', 26, 'ساحل العاج', 75, 79, 9],
    ]],
    ['en-westbrom', 'وست بروميتش', 'WBA', 'وست بروميتش', 'هاوثورنز', '#122F67', '#FFFFFF', '#22C55E', 73, 14, [
      ['جوش ماجا', 'FWD', 26, 'نيجيريا', 75, 78, 9],
    ]],
    ['en-norwich', 'نوريتش سيتي', 'NOR', 'نوريتش', 'كارو رود', '#FFF200', '#00A650', '#FFFFFF', 72, 13, [
      ['جوش سارجنت', 'FWD', 25, 'الولايات المتحدة', 76, 80, 9],
    ]],
    ['en-coventry', 'كوفنتري سيتي', 'COV', 'كوفنتري', 'كوفنتري أرينا', '#38BDF8', '#FFFFFF', '#0F172A', 72, 12, [
      ['حاجي رايت', 'FWD', 26, 'الولايات المتحدة', 75, 79, 11],
    ]],
  ]),

  // ── إنجلترا — EFL League One (GB3) ─────────────────────────────────────────
  ...buildLeagueClubs('en-league1', 'england', 'europe', 3, [
    ['en-cardiff', 'كارديف سيتي (Cardiff City)', 'CAR', 'كارديف', 'استاد كارديف سيتي', '#0070B5', '#FFFFFF', '#D11D27', 70, 8.5, [
      ['روبن كولويل', 'MID', 23, 'ويلز', 73, 81, 10],
      ['كالوم روبنسون', 'FWD', 30, 'أيرلندا', 73, 74, 47],
      ['أليكس روبرتسون', 'MID', 22, 'أستراليا', 71, 80, 18],
    ]],
    ['en-bolton', 'بولتون واندررز (Bolton)', 'BOL', 'بولتون', 'تافشيت كومينيتي', '#F8FAFC', '#1E3A8A', '#DC2626', 69, 7.5, [
      ['آرون كولينز', 'FWD', 28, 'ويلز', 72, 75, 19],
      ['جوش شيهان', 'MID', 30, 'ويلز', 71, 72, 8],
      ['ديون تشارلز', 'FWD', 29, 'أيرلندا الشمالية', 72, 74, 10],
    ]],
    ['en-huddersfield', 'هدرسفيلد تاون (Huddersfield)', 'HUD', 'هدرسفيلد', 'جون سميث ستاديوم', '#0E63AD', '#FFFFFF', '#FACC15', 69, 7.2, [
      ['بن وايلز', 'MID', 26, 'إنجلترا', 71, 76, 8],
      ['ميكال هيليك', 'DEF', 29, 'بولندا', 72, 73, 5],
      ['كالوم مارشال', 'FWD', 21, 'أيرلندا الشمالية', 69, 80, 29],
    ]],
    ['en-lincoln', 'لينكولن سيتي (Lincoln City)', 'LIN', 'لينكولن', 'سينسيل بانك', '#DC2626', '#FFFFFF', '#111827', 68, 5.5, [
      ['إيثان إيرهون', 'MID', 24, 'إنجلترا', 71, 79, 6],
      ['بن هاوس', 'FWD', 26, 'اسكتلندا', 70, 75, 18],
      ['شون روغان', 'DEF', 22, 'أيرلندا', 69, 78, 23],
    ]],
    ['en-reading', 'ريدينغ (Reading FC)', 'REA', 'ريدينغ', 'سيلكت كار ليزينغ', '#1D4ED8', '#FFFFFF', '#E11D48', 67, 5.0, [
      ['هارفي نيبس', 'MID', 26, 'إنجلترا', 70, 75, 7],
      ['سام سميث', 'FWD', 27, 'إنجلترا', 70, 74, 10],
      ['تشارلي سافاج', 'MID', 22, 'ويلز', 69, 79, 8],
    ]],
    ['en-wigan', 'ويغان أتلتيك (Wigan Athletic)', 'WIG', 'ويغان', 'بريك كومينيتي', '#2563EB', '#FFFFFF', '#F59E0B', 67, 5.2, [
      ['ثيلو أسغارد', 'MID', 23, 'النرويج', 71, 80, 10],
      ['سام تيكل', 'GK', 23, 'إنجلترا', 70, 81, 1],
    ]],
    ['en-barnsley', 'بارنسلي (Barnsley FC)', 'BAR', 'بارنسلي', 'أوكويل', '#E11D48', '#FFFFFF', '#111827', 66, 4.8, [
      ['آدم فيليبس', 'MID', 27, 'إنجلترا', 70, 74, 8],
      ['لوكا كونيل', 'MID', 24, 'أيرلندا', 69, 76, 48],
    ]],
    ['en-blackpool', 'بلاكبول (Blackpool FC)', 'BPL', 'بلاكبول', 'بلومفيلد رود', '#F97316', '#FFFFFF', '#111827', 66, 4.8, [
      ['كايل جوزيف', 'FWD', 24, 'اسكتلندا', 69, 76, 18],
      ['سوني كاري', 'MID', 24, 'إنجلترا', 69, 75, 16],
    ]],
  ]),

  // ── إنجلترا — EFL League Two (GB4) ─────────────────────────────────────────
  ...buildLeagueClubs('en-league2', 'england', 'europe', 4, [
    ['en-mkdons', 'إم كيه دونز (MK Dons)', 'MKD', 'ميلتون كينز', 'استاد MK', '#F8FAFC', '#111827', '#D4AF37', 65, 3.6, [
      ['أليكس غيلبي', 'MID', 30, 'إنجلترا', 68, 69, 8],
      ['جو توملينسون', 'DEF', 25, 'إنجلترا', 67, 74, 14],
    ]],
    ['en-nottscounty', 'نوتس كاونتي (Notts County)', 'NCO', 'نوتنغهام', 'ميدو لين', '#111827', '#FFFFFF', '#F59E0B', 64, 3.4, [
      ['جودي جونز', 'MID', 27, 'مالطا', 69, 73, 10],
      ['ألاسانا جاتا', 'FWD', 26, 'غامبيا', 68, 74, 29],
      ['ديفيد ماكغولدريك', 'FWD', 37, 'أيرلندا', 67, 67, 17],
    ]],
    ['en-bromley', 'بروملي (Bromley FC)', 'BRO', 'لندن', 'هايز لين', '#F8FAFC', '#1E293B', '#EF4444', 64, 3.0, [
      ['مايكل تشيك', 'FWD', 34, 'إنجلترا', 68, 68, 9],
      ['كوري وايتلي', 'MID', 32, 'إنجلترا', 66, 67, 18],
    ]],
    ['en-cambridge', 'كامبريدج يونايتد (Cambridge)', 'CAM', 'كامبريدج', 'آبي ستاديوم', '#F59E0B', '#111827', '#FFFFFF', 63, 3.1, [
      ['بول ديغبي', 'MID', 30, 'إنجلترا', 66, 67, 4],
      ['إلياس كاتشونغا', 'FWD', 33, 'الكونغو', 66, 66, 17],
    ]],
    ['en-chesterfield', 'تشيسترفيلد (Chesterfield)', 'CHE2', 'تشيسترفيلد', 'SMH Group ستاديوم', '#1D4ED8', '#FFFFFF', '#FACC15', 63, 2.9, [
      ['ويل غريغ', 'FWD', 34, 'أيرلندا الشمالية', 67, 67, 9],
      ['أرماندو دوبرا', 'MID', 24, 'ألبانيا', 67, 75, 17],
    ]],
    ['en-walsall', 'والسال (Walsall FC)', 'WAL', 'والسال', 'بيسكوت ستاديوم', '#DC2626', '#FFFFFF', '#16A34A', 62, 2.7, [
      ['ناثان لو', 'FWD', 20, 'إنجلترا', 67, 79, 19],
      ['تايلور ألين', 'DEF', 25, 'إنجلترا', 65, 72, 24],
    ]],
    ['en-gillingham', 'غيلينغهام (Gillingham FC)', 'GIL', 'غيلينغهام', 'بريستفيلد', '#2563EB', '#FFFFFF', '#111827', 62, 2.8, [
      ['برادلي داك', 'MID', 31, 'إنجلترا', 67, 68, 23],
      ['روبي ماكنزي', 'DEF', 27, 'إنجلترا', 65, 70, 14],
    ]],
    ['en-salford', 'سالفورد سيتي (Salford City)', 'SAL', 'سالفورد', 'مور لين', '#B91C1C', '#FFFFFF', '#111827', 61, 3.2, [
      ['كول ستوكتون', 'FWD', 31, 'إنجلترا', 66, 67, 9],
      ['لوك غاربوت', 'DEF', 32, 'إنجلترا', 65, 65, 29],
    ]],
  ]),

  // ── فرنسا — Ligue 1 ────────────────────────────────────────────────────────
  ...buildLeagueClubs('fr-ligue1', 'france', 'europe', 1, [
    ['fr-psg', 'باريس سان جيرمان (PSG)', 'PSG', 'باريس', 'بارك دي برانس', '#004170', '#DA291C', '#FFFFFF', 89, 120, [
      ['جيانلويجي دوناروما', 'GK', 26, 'إيطاليا', 88, 90, 1],
      ['أشرف حكيمي', 'DEF', 26, 'المغرب', 87, 90, 2],
      ['ماركينيوس', 'DEF', 30, 'البرازيل', 87, 87, 5],
      ['فيتينيا', 'MID', 25, 'البرتغال', 86, 90, 17],
      ['عثمان ديمبيلي', 'FWD', 27, 'فرنسا', 87, 89, 10],
      ['برادلي باركولا', 'FWD', 22, 'فرنسا', 84, 91, 29],
    ]],
    ['fr-marseille', 'أولمبيك مارسيليا (OM)', 'OM', 'مارسيليا', 'فيلودروم', '#2FAEE0', '#FFFFFF', '#D4AF37', 82, 48, [
      ['عز الدين أوناحي', 'MID', 24, 'المغرب', 80, 85, 8],
      ['أمين حارث', 'MID', 27, 'المغرب', 80, 82, 11],
      ['ماسون غرينوود', 'FWD', 23, 'إنجلترا', 83, 88, 10],
    ]],
    ['fr-monaco', 'آس موناكو (AS Monaco)', 'ASM', 'موناكو', 'لويس الثاني', '#E30613', '#FFFFFF', '#D4AF37', 83, 52, [
      ['إلياس بن صغير', 'MID', 20, 'المغرب', 81, 90, 7],
      ['ألكسندر غولوفين', 'MID', 28, 'روسيا', 82, 83, 10],
    ]],
    ['fr-lille', 'ليل (LOSC Lille)', 'LOSC', 'ليل', 'بيير موروا', '#E01E13', '#1E3A8A', '#FFFFFF', 81, 36, [
      ['جوناثان ديفيد', 'FWD', 25, 'كندا', 84, 87, 9],
      ['أوسامة الصحراوي', 'FWD', 23, 'المغرب', 79, 85, 11],
    ]],
    ['fr-lyon', 'أولمبيك ليون (OL)', 'OL', 'ليون', 'غروباما ستاديوم', '#14387F', '#DA291C', '#FFFFFF', 80, 38, [
      ['ألكسندر لاكازيت', 'FWD', 33, 'فرنسا', 82, 82, 10],
      ['ريان شرقي', 'MID', 21, 'فرنسا', 81, 89, 18],
    ]],
    ['fr-nice', 'نيس (OGC Nice)', 'OGCN', 'نيس', 'أليانز ريفييرا', '#CC0000', '#111827', '#FACC15', 79, 30, [
      ['سفيان ديوب', 'MID', 24, 'المغرب', 79, 84, 10],
    ]],
    ['fr-lens', 'لانس (RC Lens)', 'RCL', 'لانس', 'بولارت ديليليس', '#EC1C24', '#FFE100', '#111827', 79, 28, [
      ['نيل العيناوي', 'MID', 23, 'المغرب', 78, 85, 23],
    ]],
    ['fr-rennes', 'رين (Stade Rennais)', 'SRFC', 'رين', 'روازون بارك', '#DA291C', '#111827', '#FFFFFF', 78, 28, [
      ['أمين غويري', 'FWD', 25, 'الجزائر', 80, 84, 10],
    ]],
  ]),

  // ── فرنسا — Ligue 2 ────────────────────────────────────────────────────────
  ...buildLeagueClubs('fr-ligue2', 'france', 'europe', 2, [
    ['fr-parisfc', 'باريس إف سي', 'PFC', 'باريس', 'شارليتي', '#1E3A8A', '#FFFFFF', '#38BDF8', 73, 18, [
      ['ماكسيم لوبيز', 'MID', 27, 'فرنسا', 76, 78, 21],
    ]],
    ['fr-lorient', 'لوريان', 'FCL', 'لوريان', 'موستوار', '#F97316', '#111827', '#FFFFFF', 73, 14, [
      ['إيلي جونيور كروبي', 'FWD', 18, 'فرنسا', 74, 86, 22],
    ]],
    ['fr-metz', 'ميتز', 'FCM', 'ميتز', 'سان سيمفوريان', '#7F1D1D', '#FFFFFF', '#F59E0B', 72, 12, [
      ['غوتييه هين', 'MID', 28, 'فرنسا', 74, 75, 10],
    ]],
    ['fr-caen', 'كان (SM Caen)', 'SMC', 'كان', 'ميشيل دورنانو', '#1D4ED8', '#DC2626', '#FFFFFF', 70, 10, [
      ['ألكسندر ميندي', 'FWD', 30, 'غينيا بيساو', 74, 74, 19],
    ]],
    ['fr-guingamp', 'غانغون', 'EAG', 'غانغون', 'رودورو', '#DC2626', '#111827', '#FFFFFF', 70, 9, [
      ['جاك سيوي', 'FWD', 23, 'فرنسا', 72, 78, 9],
    ]],
    ['fr-grenoble', 'غرونوبل', 'GF38', 'غرونوبل', 'ستاد دي زالب', '#2563EB', '#FFFFFF', '#93C5FD', 69, 8, [
      ['بابي ميسا با', 'FWD', 27, 'السنغال', 73, 75, 9],
    ]],
    ['fr-amiens', 'أميان', 'ASC', 'أميان', 'ليكورن', '#F8FAFC', '#1E293B', '#94A3B8', 69, 8, [
      ['لويس مافوتا', 'FWD', 30, 'إفريقيا الوسطى', 72, 72, 9],
    ]],
    ['fr-bastia', 'باستيا', 'SCB', 'باستيا', 'أرمان سيزاري', '#0284C7', '#FFFFFF', '#111827', 69, 8, [
      ['أمين بوتره', 'FWD', 24, 'المغرب', 72, 78, 10],
    ]],
  ]),

  // ── ألمانيا — Bundesliga ───────────────────────────────────────────────────
  ...buildLeagueClubs('de-bundesliga', 'germany', 'europe', 1, [
    ['de-bayern', 'بايرن ميونخ (Bayern Munich)', 'FCB', 'ميونخ', 'أليانز أرينا', '#DC052D', '#FFFFFF', '#0066B2', 90, 105, [
      ['مانويل نوير', 'GK', 38, 'ألمانيا', 86, 86, 1],
      ['ألفونسو ديفيز', 'DEF', 24, 'كندا', 85, 89, 19],
      ['يوشوا كيميش', 'MID', 30, 'ألمانيا', 88, 88, 6],
      ['جمال موسيالا', 'MID', 22, 'ألمانيا', 89, 95, 42],
      ['مايكل أوليسي', 'FWD', 23, 'فرنسا', 85, 90, 17],
      ['هاري كين', 'FWD', 31, 'إنجلترا', 91, 91, 9],
    ]],
    ['de-leverkusen', 'باير ليفركوزن', 'B04', 'ليفركوزن', 'باي أرينا', '#E32221', '#111827', '#FACC15', 87, 70, [
      ['فلوريان فيرتز', 'MID', 21, 'ألمانيا', 89, 95, 10],
      ['غرانيت تشاكا', 'MID', 32, 'سويسرا', 86, 86, 34],
      ['أمين عدلي', 'FWD', 24, 'المغرب', 81, 86, 21],
      ['فيكتور بونيفاس', 'FWD', 24, 'نيجيريا', 84, 88, 22],
    ]],
    ['de-dortmund', 'بوروسيا دورتموند (BVB)', 'BVB', 'دورتموند', 'سيغنال إيدونا بارك', '#FDE100', '#111827', '#FFFFFF', 84, 65, [
      ['جوليان براندت', 'MID', 28, 'ألمانيا', 84, 85, 10],
      ['سيرهو غيراسي', 'FWD', 28, 'غينيا', 85, 86, 9],
    ]],
    ['de-leipzig', 'آر بي لايبزيغ', 'RBL', 'لايبزيغ', 'ريد بول أرينا', '#DD0741', '#FFFFFF', '#001F47', 84, 60, [
      ['تشافي سيمونز', 'MID', 21, 'هولندا', 85, 92, 10],
      ['بنيامين شيشكو', 'FWD', 21, 'سلوفينيا', 83, 90, 30],
    ]],
    ['de-frankfurt', 'آينتراخت فرانكفورت', 'SGE', 'فرانكفورت', 'دويتشه بنك بارك', '#E1000F', '#111827', '#FFFFFF', 81, 42, [
      ['عمر مرموش', 'FWD', 26, 'مصر', 85, 89, 7],
      ['هوغو إيكيتيكي', 'FWD', 22, 'فرنسا', 81, 87, 11],
    ]],
    ['de-stuttgart', 'شتوتغارت (VfB)', 'VFB', 'شتوتغارت', 'إم إتش بي أرينا', '#FFFFFF', '#E32219', '#111827', 81, 38, [
      ['دينيز أونداف', 'FWD', 28, 'ألمانيا', 82, 83, 26],
    ]],
    ['de-freiburg', 'فرايبورغ', 'SCF', 'فرايبورغ', 'أوروبا بارك', '#CC0000', '#111827', '#FFFFFF', 78, 25, [
      ['فينتشينزو غريفو', 'MID', 31, 'إيطاليا', 81, 81, 32],
    ]],
    ['de-wolfsburg', 'فولفسبورغ', 'WOB', 'فولفسبورغ', 'فولكسفاغن أرينا', '#65B32E', '#FFFFFF', '#111827', 78, 30, [
      ['محمد عمورة', 'FWD', 24, 'الجزائر', 80, 86, 9],
    ]],
  ]),

  // ── ألمانيا — 2. Bundesliga ────────────────────────────────────────────────
  ...buildLeagueClubs('de-bundesliga2', 'germany', 'europe', 2, [
    ['de-hsv', 'هامبورغ (HSV)', 'HSV', 'هامبورغ', 'فولكسبارك', '#005B9E', '#FFFFFF', '#111827', 74, 15, [
      ['دافي سيلكي', 'FWD', 30, 'ألمانيا', 75, 75, 27],
    ]],
    ['de-koln', 'كولن (FC Köln)', 'KOE', 'كولن', 'راين إنرجي', '#ED1C24', '#FFFFFF', '#111827', 74, 14, [
      ['تيم ليمبيرلي', 'FWD', 23, 'ألمانيا', 75, 81, 19],
    ]],
    ['de-schalke', 'شالكه 04', 'S04', 'غيلسنكيرشن', 'فيلتينس أرينا', '#004D9D', '#FFFFFF', '#38BDF8', 72, 12, [
      ['موسى سيلا', 'FWD', 25, 'مالي', 75, 80, 9],
    ]],
    ['de-hertha', 'هرتا برلين', 'BSC', 'برلين', 'الملعب الأولمبي', '#005CA9', '#FFFFFF', '#111827', 73, 14, [
      ['فابيان ريس', 'FWD', 27, 'ألمانيا', 76, 78, 11],
    ]],
    ['de-dusseldorf', 'فورتونا دوسلدورف', 'F95', 'دوسلدورف', 'ميركور شبيل أرينا', '#E30613', '#FFFFFF', '#111827', 73, 12, [
      ['دافيد كوناكي', 'FWD', 27, 'بولندا', 74, 76, 24],
    ]],
    ['de-hannover', 'هانوفر 96', 'H96', 'هانوفر', 'هاينتس فون هايدن', '#16A34A', '#111827', '#FFFFFF', 72, 11, [
      ['نيكولو تريزولدي', 'FWD', 20, 'ألمانيا', 73, 83, 9],
    ]],
    ['de-karlsruhe', 'كارلسروه', 'KSC', 'كارلسروه', 'فيلدبارك', '#1D4ED8', '#FFFFFF', '#93C5FD', 71, 9, [
      ['مارفين وانيتزيك', 'MID', 31, 'ألمانيا', 75, 75, 10],
    ]],
    ['de-nurnberg', 'نورنبرغ', 'FCN', 'نورنبرغ', 'ماكس مورلوك', '#881337', '#FFFFFF', '#111827', 70, 9, [
      ['ستيفانوس تزيماس', 'FWD', 19, 'اليونان', 74, 85, 9],
    ]],
  ]),

  // ── إيطاليا — Serie A ──────────────────────────────────────────────────────
  ...buildLeagueClubs('it-seriea', 'italy', 'europe', 1, [
    ['it-inter', 'إنتر ميلان (Inter)', 'INT', 'ميلانو', 'سان سيرو', '#010E80', '#111827', '#D4AF37', 89, 75, [
      ['يان سومر', 'GK', 36, 'سويسرا', 86, 86, 1],
      ['أليساندرو باستوني', 'DEF', 25, 'إيطاليا', 87, 90, 95],
      ['نيكولو باريلا', 'MID', 28, 'إيطاليا', 88, 89, 23],
      ['لاوتارو مارتينيز', 'FWD', 27, 'الأرجنتين', 90, 91, 10],
      ['ماركوس تورام', 'FWD', 27, 'فرنسا', 86, 88, 9],
    ]],
    ['it-milan', 'إيه سي ميلان (AC Milan)', 'ACM', 'ميلانو', 'سان سيرو', '#FB090B', '#111827', '#FFFFFF', 85, 65, [
      ['مايك مينيان', 'GK', 29, 'فرنسا', 87, 88, 16],
      ['ثيو هيرنانديز', 'DEF', 27, 'فرنسا', 87, 88, 19],
      ['رافاييل لياو', 'FWD', 25, 'البرتغال', 87, 91, 10],
      ['كريستيان بوليسيتش', 'FWD', 26, 'الولايات المتحدة', 85, 87, 11],
    ]],
    ['it-juventus', 'يوفنتوس (Juventus)', 'JUV', 'تورينو', 'أليانز ستاديوم', '#111827', '#FFFFFF', '#D4AF37', 85, 65, [
      ['كينان يلدز', 'FWD', 19, 'تركيا', 81, 90, 10],
      ['دوشان فلاهوفيتش', 'FWD', 25, 'صربيا', 85, 88, 9],
    ]],
    ['it-napoli', 'نابولي (Napoli)', 'NAP', 'نابولي', 'دييغو أرماندو مارادونا', '#12A0D7', '#FFFFFF', '#003C82', 85, 60, [
      ['خفيتشا كفاراتسخيليا', 'FWD', 24, 'جورجيا', 87, 91, 77],
      ['روميلو لوكاكو', 'FWD', 31, 'بلجيكا', 84, 84, 11],
    ]],
    ['it-atalanta', 'أتالانتا', 'ATA', 'بيرغامو', 'جيويس ستاديوم', '#1E71B8', '#111827', '#FFFFFF', 84, 48, [
      ['أديمولا لوكمان', 'FWD', 27, 'نيجيريا', 85, 87, 11],
      ['ماتيو ريتيغي', 'FWD', 25, 'إيطاليا', 83, 86, 32],
    ]],
    ['it-roma', 'إيه إس روما', 'ROM', 'روما', 'أولمبيكو', '#8E1F2F', '#F0BC42', '#FFFFFF', 82, 45, [
      ['باولو ديبالا', 'FWD', 31, 'الأرجنتين', 86, 86, 21],
    ]],
    ['it-lazio', 'لاتسيو', 'LAZ', 'روما', 'أولمبيكو', '#87D8F7', '#FFFFFF', '#1E3A8A', 81, 38, [
      ['ماتيا زاكاني', 'FWD', 29, 'إيطاليا', 82, 83, 10],
    ]],
    ['it-fiorentina', 'فيورنتينا', 'FIO', 'فلورنسا', 'أرتيميو فرانكي', '#482E92', '#FFFFFF', '#F59E0B', 80, 35, [
      ['أمير ريتشاردسون', 'MID', 23, 'المغرب', 78, 85, 24],
      ['مويس كين', 'FWD', 25, 'إيطاليا', 81, 85, 20],
    ]],
  ]),

  // ── المغرب — البطولة الاحترافية إنوي 1 (Botola Pro Inwi · MAR1 · 16 نادياً) ──
  ...buildLeagueClubs('ma-botola1', 'morocco', 'africa', 1, [
    ['ma-wydad', 'الوداد الرياضي (WAC)', 'WAC', 'الدار البيضاء', 'مركب محمد الخامس', '#DC2626', '#FFFFFF', '#D4AF37', 79, 13, [
      ['يوسف المطيع', 'GK', 30, 'المغرب', 76, 77, 1],
      ['جمال حركاس', 'DEF', 29, 'المغرب', 77, 78, 5],
      ['أيمن الديراني', 'DEF', 28, 'المغرب', 75, 76, 4],
      ['أسامة زمراوي', 'MID', 23, 'المغرب', 76, 83, 8],
      ['محمد رايحي', 'FWD', 30, 'المغرب', 78, 79, 10],
      ['كاسيوس مايلولا', 'FWD', 23, 'جنوب إفريقيا', 77, 84, 11],
    ]],
    ['ma-raja', 'الرجاء الرياضي (RCA)', 'RCA', 'الدار البيضاء', 'مركب محمد الخامس', '#15803D', '#FFFFFF', '#FACC15', 79, 13, [
      ['أنس الزنيتي', 'GK', 36, 'المغرب', 78, 78, 1],
      ['عبد الله خفيفي', 'DEF', 31, 'المغرب', 76, 76, 5],
      ['محمد بولكسوت', 'DEF', 26, 'المغرب', 75, 79, 27],
      ['يسري بوزوق', 'FWD', 28, 'الجزائر', 78, 80, 10],
      ['آدم النفاتي', 'MID', 30, 'المغرب', 77, 78, 7],
      ['نوفل الزرهوني', 'FWD', 29, 'المغرب', 77, 78, 11],
    ]],
    ['ma-asfar', 'الجيش الملكي (AS FAR)', 'FAR', 'الرباط', 'المركب الرياضي الأمير مولاي عبد الله', '#111827', '#DC2626', '#16A34A', 80, 15, [
      ['أيوب الخياطي', 'GK', 28, 'المغرب', 76, 78, 1],
      ['محمد ربيع حريمات', 'MID', 30, 'المغرب', 79, 80, 8],
      ['أمين زحزوح', 'MID', 24, 'المغرب', 78, 85, 10],
      ['أحمد حمودان', 'FWD', 33, 'المغرب', 76, 76, 7],
      ['يوسف الفحلي', 'FWD', 27, 'المغرب', 76, 79, 11],
    ]],
    ['ma-berkane', 'نهضة بركان (RSB)', 'RSB', 'بركان', 'الملعب البلدي لبركان', '#F97316', '#111827', '#FFFFFF', 79, 12, [
      ['منير المحمدي', 'GK', 35, 'المغرب', 79, 79, 1],
      ['إيسوفو دايو', 'DEF', 33, 'بوركينا فاسو', 78, 78, 4],
      ['ياسين لبحيري', 'MID', 30, 'المغرب', 76, 77, 8],
      ['يوسف مهري', 'FWD', 25, 'المغرب', 77, 83, 11],
      ['أسامة المليوي', 'FWD', 28, 'المغرب', 77, 80, 9],
    ]],
    ['ma-mas', 'المغرب الفاسي (MAS)', 'MAS', 'فاس', 'المركب الرياضي لفاس', '#FACC15', '#111827', '#FFFFFF', 76, 8.5, [
      ['صلاح الدين شهاب', 'GK', 31, 'المغرب', 74, 75, 1],
      ['طارق أستاتي', 'DEF', 32, 'المغرب', 73, 73, 4],
      ['حميد أحداد', 'FWD', 30, 'المغرب', 75, 76, 9],
      ['كابيلو سيكانينغ', 'FWD', 30, 'بوتسوانا', 75, 76, 11],
    ]],
    ['ma-fus', 'الفتح الرباطي (FUS)', 'FUS', 'الرباط', 'الأمير مولاي الحسن', '#E11D48', '#FFFFFF', '#0F172A', 75, 8.5, [
      ['رشيد غنيمي', 'GK', 24, 'المغرب', 74, 80, 1],
      ['أمين عزري', 'MID', 26, 'المغرب', 74, 78, 10],
      ['حمزة الهنوري', 'FWD', 27, 'المغرب', 75, 78, 9],
    ]],
    ['ma-irt', 'اتحاد طنجة (IRT)', 'IRT', 'طنجة', 'ملعب ابن بطوطة الكبير', '#1D4ED8', '#FFFFFF', '#38BDF8', 73, 7.5, [
      ['محسن متولي', 'MID', 38, 'المغرب', 74, 74, 10],
      ['أمين الوعد', 'GK', 28, 'المغرب', 72, 74, 1],
      ['أحمد شنتوف', 'FWD', 27, 'المغرب', 72, 76, 9],
    ]],
    ['ma-husa', 'حسنية أكادير (HUSA)', 'HUSA', 'أكادير', 'ملعب أدرار الكبير', '#DC2626', '#FFFFFF', '#F59E0B', 72, 6.5, [
      ['جلال طاشطاش', 'MID', 27, 'المغرب', 72, 75, 8],
      ['جمال الشماخ', 'DEF', 24, 'المغرب', 73, 80, 3],
      ['كاتي كاتولوندي', 'FWD', 25, 'الكونغو', 72, 77, 9],
    ]],
    ['ma-ocs', 'أولمبيك آسفي (OCS)', 'OCS', 'آسفي', 'ملعب المسيرة الخضراء', '#1E3A8A', '#DC2626', '#FFFFFF', 73, 6.8, [
      ['حمزة حمياني', 'GK', 30, 'المغرب', 73, 74, 1],
      ['سفيان المودن', 'MID', 30, 'المغرب', 73, 74, 10],
      ['الشرقي البحري', 'FWD', 31, 'المغرب', 74, 74, 9],
      ['عبد الله ديارا', 'FWD', 25, 'مالي', 73, 78, 11],
    ]],
    ['ma-dhj', 'الدفاع الحسني الجديدي (DHJ)', 'DHJ', 'الجديدة', 'ملعب العبدي', '#16A34A', '#FFFFFF', '#111827', 73, 7.0, [
      ['باباكار نياس', 'GK', 28, 'موريتانيا', 74, 76, 1],
      ['عبد الله فرح', 'MID', 23, 'المغرب', 73, 80, 10],
      ['ياسين الواتكي', 'MID', 26, 'المغرب', 72, 76, 8],
      ['عماد سابيق', 'FWD', 26, 'المغرب', 73, 77, 9],
    ]],
    ['ma-uts', 'اتحاد تواركة (UTS)', 'UTS', 'الرباط', 'الأمير مولاي الحسن', '#FACC15', '#15803D', '#FFFFFF', 72, 6.5, [
      ['رضا أسامة', 'GK', 23, 'المغرب', 72, 79, 1],
      ['حمزة الركراكي', 'DEF', 28, 'المغرب', 73, 75, 5],
      ['عمر العرجون', 'MID', 29, 'المغرب', 73, 74, 6],
      ['معاذ ضحاك', 'FWD', 20, 'المغرب', 73, 83, 11],
    ]],
    ['ma-rcaz', 'نهضة الزمامرة (RCAZ)', 'RCAZ', 'الزمامرة', 'ملعب أحمد شكري', '#1D4ED8', '#FACC15', '#FFFFFF', 72, 6.2, [
      ['عبد الصمد المباركي', 'MID', 32, 'المغرب', 72, 72, 10],
      ['محسن بوريقة', 'FWD', 24, 'المغرب', 73, 79, 9],
      ['زهير الواصلي', 'FWD', 30, 'المغرب', 72, 73, 11],
    ]],
    ['ma-codm', 'النادي المكناسي (CODM)', 'CODM', 'مكناس', 'الملعب الشرفي بمكناس', '#DC2626', '#FFFFFF', '#111827', 71, 6.0, [
      ['أيمن مجيد', 'GK', 29, 'المغرب', 72, 74, 1],
      ['بدر كدارين', 'DEF', 27, 'المغرب', 72, 75, 3],
      ['العربي الناجي', 'MID', 34, 'المغرب', 72, 72, 6],
      ['زكرياء بحرو', 'FWD', 26, 'المغرب', 71, 76, 11],
    ]],
    ['ma-kacm', 'الكوكب المراكشي (KACM)', 'KACM', 'مراكش', 'الملعب الكبير لمراكش', '#DC2626', '#FFFFFF', '#111827', 71, 6.0, [
      ['حمزة فونتي', 'FWD', 24, 'المغرب', 72, 79, 9],
      ['ياسين الغزواني', 'MID', 26, 'المغرب', 71, 76, 10],
      ['إسماعيل محراب', 'DEF', 25, 'المغرب', 70, 75, 4],
    ]],
    ['ma-od', 'أولمبيك الدشيرة (OD)', 'OD', 'الدشيرة', 'ملعب أحمد فانا', '#15803D', '#FFFFFF', '#FACC15', 70, 5.2, [
      ['سفيان بنجديدة', 'FWD', 24, 'المغرب', 71, 78, 9],
      ['أمين الصبار', 'MID', 25, 'المغرب', 70, 75, 8],
    ]],
    ['ma-usm', 'اتحاد يعقوب المنصور (USYM)', 'USYM', 'الرباط', 'ملعب يعقوب المنصور', '#0284C7', '#FFFFFF', '#F59E0B', 70, 5.2, [
      ['المهدي بلعروسي', 'MID', 23, 'المغرب', 71, 78, 8],
      ['نبيل الجعدي', 'FWD', 28, 'المغرب', 71, 73, 10],
    ]],
  ]),

  // ── المغرب — البطولة الاحترافية إنوي 2 (Botola Pro 2 · MAR2 · 16 نادياً) ────
  ...buildLeagueClubs('ma-botola2', 'morocco', 'africa', 2, [
    ['ma-mat', 'المغرب التطواني (MAT)', 'MAT', 'تطوان', 'ملعب سانية الرمل', '#DC2626', '#FFFFFF', '#1D4ED8', 70, 4.8, [
      ['يحيى الفيلالي', 'GK', 33, 'المغرب', 71, 71, 1],
      ['محمد كمال', 'MID', 29, 'المغرب', 71, 73, 10],
      ['حمزة الدرعي', 'FWD', 25, 'المغرب', 70, 76, 9],
    ]],
    ['ma-wst', 'وداد تمارة (WST)', 'WST', 'تمارة', 'الملعب البلدي لتمارة', '#16A34A', '#FFFFFF', '#111827', 69, 3.8, [
      ['أنس لمرابط', 'DEF', 28, 'المغرب', 69, 72, 5],
      ['سعد العروسي', 'FWD', 24, 'المغرب', 70, 76, 9],
    ]],
    ['ma-usat', 'أمل تيزنيت (USAT)', 'USAT', 'تيزنيت', 'ملعب المسيرة تيزنيت', '#0284C7', '#FFFFFF', '#FACC15', 68, 3.4, [
      ['يوسف أيت بنعدي', 'MID', 24, 'المغرب', 69, 75, 8],
      ['إبراهيم أوبلا', 'FWD', 25, 'المغرب', 69, 74, 11],
    ]],
    ['ma-jsm', 'شباب المسيرة (JSM)', 'JSM', 'العيون', 'ملعب الشيخ محمد الأغظف', '#15803D', '#DC2626', '#FFFFFF', 68, 3.6, [
      ['عبد الرحيم السعيدي', 'MID', 26, 'المغرب', 69, 74, 10],
      ['كريم الهاشمي', 'FWD', 25, 'المغرب', 69, 75, 9],
    ]],
    ['ma-cak', 'شباب أطلس خنيفرة (CAK)', 'CAK', 'خنيفرة', 'الملعب البلدي لخنيفرة', '#DC2626', '#FFFFFF', '#111827', 67, 3.3, [
      ['أيوب بنعدي', 'MID', 26, 'المغرب', 68, 73, 8],
      ['عمر الطاهري', 'FWD', 24, 'المغرب', 68, 75, 9],
    ]],
    ['ma-jss', 'شباب السوالم الرياضي (JSS)', 'JSS', 'حد السوالم', 'الملعب البلدي ببرشيد', '#FACC15', '#1E3A8A', '#FFFFFF', 68, 3.8, [
      ['هشام العلوش', 'GK', 32, 'المغرب', 69, 69, 1],
      ['توفيق الصفصافي', 'MID', 27, 'المغرب', 69, 72, 10],
      ['يوسف الليموري', 'FWD', 25, 'المغرب', 69, 74, 11],
    ]],
    ['ma-sm', 'سطاد المغربي (SM)', 'SM', 'الرباط', 'ملعب أحمد الشهود', '#DC2626', '#111827', '#FFFFFF', 67, 3.4, [
      ['المهدي الباسل', 'DEF', 29, 'المغرب', 68, 70, 4],
      ['رشيد أيت حمو', 'MID', 25, 'المغرب', 68, 74, 8],
    ]],
    ['ma-waf', 'وداد فاس (WAF)', 'WAF', 'فاس', 'ملعب الحسن الثاني فاس', '#111827', '#FFFFFF', '#94A3B8', 67, 3.2, [
      ['حمزة بوعلام', 'MID', 26, 'المغرب', 68, 73, 10],
      ['رضوان الكروي', 'FWD', 27, 'المغرب', 68, 72, 9],
    ]],
    ['ma-mco', 'مولودية وجدة (MCO)', 'MCO', 'وجدة', 'الملعب الشرفي وجدة', '#15803D', '#FFFFFF', '#FACC15', 67, 3.6, [
      ['يوسف أنور', 'FWD', 29, 'المغرب', 69, 71, 11],
      ['شعيب المفتول', 'MID', 26, 'المغرب', 68, 73, 8],
    ]],
    ['ma-cjbg', 'شباب بنجرير (CJBG)', 'CJBG', 'بنجرير', 'الملعب البلدي ببنجرير', '#16A34A', '#FFFFFF', '#111827', 66, 3.0, [
      ['إسماعيل العماري', 'FWD', 25, 'المغرب', 67, 73, 9],
      ['محمد زرهوني', 'MID', 24, 'المغرب', 67, 74, 10],
    ]],
    ['ma-usmo', 'الاتحاد الإسلامي الوجدي (USMO)', 'USMO', 'وجدة', 'الملعب البلدي بوجدة', '#DC2626', '#15803D', '#FFFFFF', 66, 3.0, [
      ['أمين الدغوغي', 'FWD', 26, 'المغرب', 67, 72, 9],
      ['نور الدين المتطوعي', 'MID', 27, 'المغرب', 67, 71, 6],
    ]],
    ['ma-sccm', 'شباب المحمدية (SCCM)', 'SCCM', 'المحمدية', 'ملعب البشير المحمدية', '#DC2626', '#111827', '#FFFFFF', 66, 3.5, [
      ['أيمن ديراني', 'DEF', 23, 'المغرب', 67, 75, 4],
      ['عزيز النخلي', 'FWD', 24, 'المغرب', 68, 75, 11],
    ]],
    ['ma-kac', 'النادي القنيطري (KAC)', 'KAC', 'القنيطرة', 'الملعب البلدي القنيطرة', '#16A34A', '#FFFFFF', '#FACC15', 67, 3.6, [
      ['أيوب الملياني', 'MID', 25, 'المغرب', 69, 75, 10],
      ['مروان فخر', 'GK', 32, 'المغرب', 68, 69, 1],
    ]],
    ['ma-ock', 'أولمبيك خريبكة (OCK)', 'OCK', 'خريبكة', 'مركب الفوسفاط خريبكة', '#16A34A', '#FFFFFF', '#111827', 67, 3.6, [
      ['زهير الهاشيمي', 'DEF', 28, 'المغرب', 69, 72, 4],
      ['أيوب لكحل', 'FWD', 27, 'المغرب', 68, 72, 11],
    ]],
    ['ma-rsmb', 'رجاء بني ملال (RBM)', 'RBM', 'بني ملال', 'الملعب الشرفي بني ملال', '#16A34A', '#FFFFFF', '#0F172A', 65, 3.0, [
      ['ياسين الصالحي', 'FWD', 26, 'المغرب', 68, 73, 9],
    ]],
    ['ma-rac', 'الراسينغ البيضاوي (RAC)', 'RAC', 'الدار البيضاء', 'ملعب الأب جيكو', '#2563EB', '#FFFFFF', '#111827', 65, 2.8, [
      ['إسماعيل خافي', 'FWD', 25, 'المغرب', 67, 74, 9],
    ]],
  ]),

  // ── مصر — الدوري المصري الممتاز ───────────────────────────────────────────
  ...buildLeagueClubs('eg-premier', 'egypt', 'africa', 1, [
    ['eg-ahly', 'الأهلي المصري (Al Ahly)', 'AHL', 'القاهرة', 'ستاد القاهرة الدولي', '#DC2626', '#FFFFFF', '#D4AF37', 80, 18, [
      ['محمد الشناوي', 'GK', 36, 'مصر', 80, 80, 1],
      ['أشرف داري', 'DEF', 25, 'المغرب', 78, 82, 15],
      ['إمام عاشور', 'MID', 27, 'مصر', 81, 84, 22],
      ['وسام أبو علي', 'FWD', 26, 'فلسطين', 80, 84, 9],
      ['حسين الشحات', 'FWD', 32, 'مصر', 79, 79, 14],
    ]],
    ['eg-zamalek', 'الزمالك (Zamalek)', 'ZAM', 'القاهرة', 'ستاد القاهرة الدولي', '#FFFFFF', '#DC2626', '#111827', 78, 14, [
      ['أحمد سيد زيزو', 'FWD', 29, 'مصر', 82, 83, 25],
      ['محمود بنتايك', 'DEF', 25, 'المغرب', 77, 82, 3],
      ['سيف الدين الجزيري', 'FWD', 32, 'تونس', 77, 77, 30],
    ]],
    ['eg-pyramids', 'بيراميدز (Pyramids)', 'PYR', 'القاهرة', 'ستاد الدفاع الجوي', '#1D4ED8', '#FFFFFF', '#F59E0B', 78, 16, [
      ['محمد الشيبي', 'DEF', 32, 'المغرب', 79, 79, 15],
      ['فيستون ماييلي', 'FWD', 30, 'الكونغو', 79, 80, 9],
    ]],
    ['eg-masry', 'المصري البورسعيدي', 'MAS', 'بورسعيد', 'ستاد برج العرب', '#16A34A', '#FFFFFF', '#111827', 74, 8, [
      ['صلاح محسن', 'FWD', 26, 'مصر', 75, 78, 9],
    ]],
    ['eg-ismaily', 'الإسماعيلي', 'ISM', 'الإسماعيلية', 'ستاد الإسماعيلية', '#FACC15', '#1D4ED8', '#FFFFFF', 72, 6, [
      ['عبد الرحمن مجدي', 'MID', 27, 'مصر', 74, 77, 10],
    ]],
    ['eg-smouha', 'سموحة', 'SMO', 'الإسكندرية', 'ستاد الإسكندرية', '#2563EB', '#FFFFFF', '#93C5FD', 72, 6, [
      ['حسام حسن', 'FWD', 31, 'مصر', 74, 74, 9],
    ]],
    ['eg-ceramica', 'سيراميكا كليوباترا', 'CER', 'القاهرة', 'المقاولون العرب', '#991B1B', '#F59E0B', '#FFFFFF', 73, 8, [
      ['أحمد قندوسي', 'MID', 25, 'الجزائر', 77, 82, 8],
    ]],
    ['eg-ittihad', 'الاتحاد السكندري', 'ITH', 'الإسكندرية', 'ستاد الإسكندرية', '#15803D', '#FFFFFF', '#111827', 72, 6, [
      ['مابولولو', 'FWD', 32, 'أنغولا', 76, 76, 9],
    ]],
  ]),

  // ── الجزائر — الرابطة المحترفة الأولى ──────────────────────────────────────
  ...buildLeagueClubs('dz-ligue1', 'algeria', 'africa', 1, [
    ['dz-mca', 'مولودية الجزائر (MCA)', 'MCA', 'الجزائر', 'ملعب 5 جويلية', '#15803D', '#DC2626', '#FFFFFF', 76, 10, [
      ['أندي ديلور', 'FWD', 33, 'الجزائر', 77, 77, 9],
      ['زكرياء نعيجي', 'FWD', 30, 'الجزائر', 76, 77, 11],
    ]],
    ['dz-crb', 'شباب بلوزداد (CRB)', 'CRB', 'الجزائر', 'نيلسون مانديلا', '#DC2626', '#FFFFFF', '#111827', 76, 10, [
      ['عبد الرحمن مزيان', 'FWD', 30, 'الجزائر', 76, 77, 11],
      ['إسلام سليماني', 'FWD', 36, 'الجزائر', 76, 76, 9],
    ]],
    ['dz-usma', 'اتحاد الجزائر (USMA)', 'USMA', 'الجزائر', 'عمر حمادي', '#DC2626', '#111827', '#FFFFFF', 75, 9, [
      ['إسماعيل بلقاسمي', 'FWD', 31, 'الجزائر', 75, 75, 9],
    ]],
    ['dz-jsk', 'شبيبة القبائل (JSK)', 'JSK', 'تيزي وزو', 'حسين آيت أحمد', '#FACC15', '#16A34A', '#FFFFFF', 74, 8, [
      ['رياض بودبوز', 'MID', 34, 'الجزائر', 76, 76, 10],
    ]],
    ['dz-csc', 'شباب قسنطينة (CSC)', 'CSC', 'قسنطينة', 'الشهيد حملاوي', '#16A34A', '#111827', '#FFFFFF', 74, 7, [
      ['إبراهيم ذيب', 'FWD', 31, 'الجزائر', 75, 75, 10],
    ]],
    ['dz-ess', 'وفاق سطيف (ESS)', 'ESS', 'سطيف', '8 ماي 1945', '#111827', '#FFFFFF', '#94A3B8', 73, 7, [
      ['أكرم جحنيط', 'MID', 32, 'الجزائر', 74, 74, 8],
    ]],
    ['dz-pac', 'نادي بارادو', 'PAC', 'الجزائر', 'الدار البيضاء', '#2563EB', '#FACC15', '#FFFFFF', 72, 6, [
      ['عادل بولبينة', 'FWD', 21, 'الجزائر', 75, 84, 11],
    ]],
    ['dz-mco', 'مولودية وهران (MCO)', 'MCO', 'وهران', 'ميلود هدفي', '#DC2626', '#FFFFFF', '#111827', 72, 6, [
      ['مروان دهار', 'FWD', 32, 'الجزائر', 73, 73, 9],
    ]],
  ]),

  // ── تونس — الرابطة المحترفة الأولى ────────────────────────────────────────
  ...buildLeagueClubs('tn-ligue1', 'tunisia', 'africa', 1, [
    ['tn-est', 'الترجي التونسي (EST)', 'EST', 'تونس', 'حمادي العقربي برادس', '#DC2626', '#FACC15', '#111827', 77, 11, [
      ['أمان الله مميش', 'GK', 20, 'تونس', 76, 85, 1],
      ['يوسف بلايلي', 'FWD', 32, 'الجزائر', 79, 79, 10],
      ['يان ساس', 'FWD', 27, 'البرازيل', 77, 79, 11],
    ]],
    ['tn-ca', 'النادي الإفريقي (CA)', 'CA', 'تونس', 'رادس الأولمبي', '#DC2626', '#FFFFFF', '#111827', 75, 8, [
      ['حمدي العبيدي', 'FWD', 22, 'تونس', 75, 82, 9],
    ]],
    ['tn-ess', 'النجم الساحلي (ESS)', 'ESS', 'سوسة', 'الملعب الأولمبي بسوسة', '#E11D48', '#FFFFFF', '#F59E0B', 74, 7, [
      ['فراس شواط', 'FWD', 28, 'تونس', 75, 76, 9],
    ]],
    ['tn-css', 'النادي الصفاقسي (CSS)', 'CSS', 'صفاقس', 'الطيب المهيري', '#111827', '#FFFFFF', '#94A3B8', 74, 7, [
      ['علاء غرام', 'DEF', 23, 'تونس', 75, 81, 4],
    ]],
    ['tn-usmo', 'الاتحاد المنستيري', 'USMO', 'المنستير', 'مصطفى بن جنات', '#1D4ED8', '#FFFFFF', '#38BDF8', 74, 7, [
      ['حازم مستوري', 'FWD', 27, 'تونس', 75, 78, 9],
    ]],
    ['tn-st', 'الملعب التونسي', 'ST', 'تونس', 'الهادي النيفر', '#16A34A', '#DC2626', '#FFFFFF', 73, 6, [
      ['يوسف أومارو', 'MID', 31, 'النيجر', 74, 74, 6],
    ]],
    ['tn-cab', 'النادي البنزرتي', 'CAB', 'بنزرت', '15 أكتوبر', '#FACC15', '#111827', '#FFFFFF', 70, 5, [
      ['الطيب بن زيتون', 'FWD', 27, 'تونس', 71, 73, 11],
    ]],
    ['tn-ob', 'الأولمبي الباجي', 'OB', 'باجة', 'بوجمعة الكميتي', '#DC2626', '#FFFFFF', '#111827', 70, 5, [
      ['ربيع الحمري', 'FWD', 29, 'تونس', 71, 72, 9],
    ]],
  ]),

  // ── البرازيل — Brasileirão ─────────────────────────────────────────────────
  ...buildLeagueClubs('br-seriea', 'brazil', 'americas', 1, [
    ['br-flamengo', 'فلامنغو (Flamengo)', 'FLA', 'ريو دي جانيرو', 'ماراكانا', '#DC2626', '#111827', '#FFFFFF', 83, 45, [
      ['جورجيان دي أراسكايتا', 'MID', 30, 'أوروغواي', 84, 84, 14],
      ['بيدرو', 'FWD', 27, 'البرازيل', 83, 85, 9],
      ['جيرسون', 'MID', 27, 'البرازيل', 83, 84, 8],
    ]],
    ['br-palmeiras', 'بالميراس (Palmeiras)', 'PAL', 'ساو باولو', 'أليانز باركي', '#006437', '#FFFFFF', '#D4AF37', 83, 42, [
      ['إستيفاو ويليان', 'FWD', 18, 'البرازيل', 82, 94, 41],
      ['رافائيل فيغا', 'MID', 29, 'البرازيل', 83, 83, 23],
    ]],
    ['br-botafogo', 'بوتافوغو (Botafogo)', 'BOT', 'ريو دي جانيرو', 'نيلتون سانتوس', '#111827', '#FFFFFF', '#FACC15', 82, 38, [
      ['إيغور جيسوس', 'FWD', 24, 'البرازيل', 81, 86, 99],
      ['تياغو ألمادا', 'MID', 23, 'الأرجنتين', 82, 88, 18],
    ]],
    ['br-saopaulo', 'ساو باولو', 'SAO', 'ساو باولو', 'مورومبي', '#DC2626', '#FFFFFF', '#111827', 80, 28, [
      ['لوكاس مورا', 'FWD', 32, 'البرازيل', 81, 81, 7],
    ]],
    ['br-atleticomg', 'أتلتيكو مينيرو', 'CAM', 'بيلو هوريزونتي', 'أرينا إم آر في', '#111827', '#FFFFFF', '#F59E0B', 80, 30, [
      ['هالك', 'FWD', 38, 'البرازيل', 81, 81, 7],
    ]],
    ['br-corinthians', 'كورينثيانز', 'COR', 'ساو باولو', 'نيو كيميكا أرينا', '#FFFFFF', '#111827', '#DC2626', 79, 28, [
      ['ممفيس ديباي', 'FWD', 31, 'هولندا', 82, 82, 94],
    ]],
    ['br-internacional', 'إنترناسيونال', 'SCI', 'بورتو أليغري', 'بيرا ريو', '#DC2626', '#FFFFFF', '#F59E0B', 79, 25, [
      ['رافائيل سانتوس بوري', 'FWD', 29, 'كولومبيا', 80, 81, 19],
    ]],
    ['br-fluminense', 'فلومينينسي', 'FLU', 'ريو دي جانيرو', 'ماراكانا', '#881337', '#15803D', '#FFFFFF', 78, 22, [
      ['تياغو سيلفا', 'DEF', 40, 'البرازيل', 81, 81, 3],
    ]],
  ]),

  // ── الأرجنتين — Liga Profesional ───────────────────────────────────────────
  ...buildLeagueClubs('ar-primera', 'argentina', 'americas', 1, [
    ['ar-river', 'ريفر بليت (River Plate)', 'RIV', 'بوينس آيرس', 'مونومنتال', '#FFFFFF', '#DC2626', '#111827', 81, 30, [
      ['فرانكو ماستانتونو', 'MID', 17, 'الأرجنتين', 78, 92, 30],
      ['ميغيل بورخا', 'FWD', 32, 'كولومبيا', 80, 80, 9],
    ]],
    ['ar-boca', 'بوكا جونيورز (Boca Juniors)', 'BOC', 'بوينس آيرس', 'لا بومبونيرا', '#0033A0', '#FACC15', '#FFFFFF', 80, 28, [
      ['إدينسون كافاني', 'FWD', 38, 'أوروغواي', 80, 80, 10],
      ['كيفين زينون', 'MID', 23, 'الأرجنتين', 79, 85, 22],
    ]],
    ['ar-racing', 'راسينغ كلوب', 'RAC', 'أفيلانيدا', 'إل سيليندرو', '#38BDF8', '#FFFFFF', '#1E3A8A', 79, 22, [
      ['أدريان مارتينيز', 'FWD', 32, 'الأرجنتين', 79, 79, 9],
    ]],
    ['ar-velez', 'فيليز سارسفيلد', 'VEL', 'بوينس آيرس', 'خوسيه أمالفيتاني', '#1D4ED8', '#FFFFFF', '#93C5FD', 78, 18, [
      ['تياغو فرنانديز', 'FWD', 20, 'الأرجنتين', 77, 86, 20],
    ]],
    ['ar-independiente', 'إنديبندينتي', 'IND', 'أفيلانيدا', 'ليبرتادوريس دي أمريكا', '#DC2626', '#FFFFFF', '#111827', 76, 15, [
      ['غابرييل أفالوس', 'FWD', 34, 'باراغواي', 76, 76, 9],
    ]],
    ['ar-sanlorenzo', 'سان لورينزو', 'SLO', 'بوينس آيرس', 'بيدرو بيديغاين', '#1E3A8A', '#DC2626', '#FFFFFF', 76, 14, [
      ['إيكر مونياين', 'MID', 32, 'إسبانيا', 78, 78, 80],
    ]],
    ['ar-estudiantes', 'إستوديانتس', 'EST', 'لا بلاتا', 'خورخي لويس هيرشي', '#DC2626', '#FFFFFF', '#111827', 77, 16, [
      ['سانتياغو أسكاسيبار', 'MID', 28, 'الأرجنتين', 78, 80, 5],
    ]],
    ['ar-talleres', 'تايريس كوردوبا', 'TAL', 'كوردوبا', 'ماريو كيمبيس', '#1E3A8A', '#FFFFFF', '#F59E0B', 76, 15, [
      ['روبن بوتا', 'MID', 35, 'الأرجنتين', 76, 76, 10],
    ]],
  ]),

  // ── الولايات المتحدة — MLS ────────────────────────────────────────────────
  ...buildLeagueClubs('us-mls', 'usa', 'americas', 1, [
    ['us-intermiami', 'إنتر ميامي (Inter Miami)', 'MIA', 'ميامي', 'تشيس ستاديوم', '#F472B6', '#111827', '#FFFFFF', 82, 42, [
      ['ليونيل ميسي', 'FWD', 37, 'الأرجنتين', 89, 89, 10],
      ['لويس سواريز', 'FWD', 38, 'أوروغواي', 82, 82, 9],
      ['سيرجيو بوسكيتس', 'MID', 36, 'إسبانيا', 81, 81, 5],
      ['جوردي ألبا', 'DEF', 35, 'إسبانيا', 81, 81, 18],
    ]],
    ['us-lafc', 'لوس أنجلوس إف سي (LAFC)', 'LAFC', 'لوس أنجلوس', 'بي إم أو ستاديوم', '#111827', '#D4AF37', '#FFFFFF', 79, 32, [
      ['دينيس بوانغا', 'FWD', 30, 'الغابون', 81, 82, 99],
      ['أوليفييه جيرو', 'FWD', 38, 'فرنسا', 80, 80, 9],
    ]],
    ['us-lagalaxy', 'لوس أنجلوس غالاكسي', 'LAG', 'لوس أنجلوس', 'ديغنيتي هيلث', '#FFFFFF', '#1E3A8A', '#FACC15', 79, 30, [
      ['ريكي بويج', 'MID', 25, 'إسبانيا', 82, 86, 10],
      ['ماركو رويس', 'MID', 35, 'ألمانيا', 81, 81, 18],
    ]],
    ['us-columbus', 'كولومبوس كرو', 'CLB', 'كولومبوس', 'لور دوت كوم', '#FACC15', '#111827', '#FFFFFF', 79, 26, [
      ['كوتشو هيرنانديز', 'FWD', 25, 'كولومبيا', 81, 84, 9],
    ]],
    ['us-cincinnati', 'إف سي سينسيناتي', 'CIN', 'سينسيناتي', 'تي كيو إل ستاديوم', '#1D4ED8', '#F97316', '#FFFFFF', 78, 25, [
      ['لوتشيانو أكوستا', 'MID', 30, 'الأرجنتين', 81, 81, 10],
    ]],
    ['us-seattle', 'سياتل ساوندرز', 'SEA', 'سياتل', 'لومن فيلد', '#65A30D', '#1E3A8A', '#FFFFFF', 77, 22, [
      ['جوردان موريس', 'FWD', 30, 'الولايات المتحدة', 78, 78, 13],
    ]],
    ['us-nycfc', 'نيويورك سيتي', 'NYC', 'نيويورك', 'يانكي ستاديوم', '#38BDF8', '#1E3A8A', '#FFFFFF', 76, 24, [
      ['سانتياغو رودريغيز', 'MID', 25, 'أوروغواي', 78, 82, 10],
    ]],
    ['us-atlanta', 'أتلانتا يونايتد', 'ATL', 'أتلانتا', 'مرسيدس بنز ستاديوم', '#991B1B', '#111827', '#D4AF37', 76, 24, [
      ['أليكسي ميرانتشوك', 'MID', 29, 'روسيا', 79, 80, 59],
    ]],
  ]),

  // ── السعودية — دوري روشن السعودي (SPL) ───────────────────────────────────
  ...buildLeagueClubs('sa-roshn', 'saudi', 'asia', 1, [
    ['sa-hilal', 'الهلال السعودي (Al-Hilal)', 'HIL', 'الرياض', 'المملكة أرينا', '#1D4ED8', '#FFFFFF', '#38BDF8', 85, 95, [
      ['ياسين بونو', 'GK', 33, 'المغرب', 86, 86, 37],
      ['خاليدو كوليبالي', 'DEF', 33, 'السنغال', 84, 84, 3],
      ['جواو كانسيلو', 'DEF', 30, 'البرتغال', 86, 86, 20],
      ['سيرجي ميلينكوفيتش سافيتش', 'MID', 30, 'صربيا', 86, 86, 22],
      ['روبن نيفيز', 'MID', 27, 'البرتغال', 85, 86, 8],
      ['سالم الدوسري', 'FWD', 33, 'السعودية', 84, 84, 29],
      ['ألكسندر ميتروفيتش', 'FWD', 30, 'صربيا', 86, 86, 9],
    ]],
    ['sa-nassr', 'النصر السعودي (Al-Nassr)', 'NAS', 'الرياض', 'الأول بارك', '#FACC15', '#1E3A8A', '#FFFFFF', 84, 90, [
      ['إيميريك لابورت', 'DEF', 30, 'إسبانيا', 84, 84, 27],
      ['مارسيلو بروزوفيتش', 'MID', 32, 'كرواتيا', 83, 83, 77],
      ['ساديو ماني', 'FWD', 32, 'السنغال', 84, 84, 10],
      ['كريستيانو رونالدو', 'FWD', 40, 'البرتغال', 87, 87, 7],
    ]],
    ['sa-ittihad', 'الاتحاد السعودي (Al-Ittihad)', 'ITT', 'جدة', 'الجوهرة المشعة', '#FACC15', '#111827', '#FFFFFF', 83, 85, [
      ['نغولو كانتي', 'MID', 33, 'فرنسا', 85, 85, 7],
      ['موسى ديابي', 'FWD', 25, 'فرنسا', 84, 87, 19],
      ['كريم بنزيما', 'FWD', 37, 'فرنسا', 86, 86, 9],
    ]],
    ['sa-ahli', 'الأهلي السعودي (Al-Ahli)', 'AHL', 'جدة', 'الجوهرة المشعة', '#15803D', '#FFFFFF', '#D4AF37', 82, 75, [
      ['إدوارد ميندي', 'GK', 33, 'السنغال', 83, 83, 16],
      ['فرانك كيسي', 'MID', 28, 'ساحل العاج', 83, 84, 79],
      ['رياض محرز', 'FWD', 34, 'الجزائر', 85, 85, 7],
      ['إيفان توني', 'FWD', 29, 'إنجلترا', 83, 84, 99],
    ]],
    ['sa-shabab', 'الشباب السعودي', 'SHA', 'الرياض', 'ملعب الشباب', '#FFFFFF', '#111827', '#F97316', 78, 35, [
      ['يانيك كاراسكو', 'FWD', 31, 'بلجيكا', 82, 82, 10],
      ['عبد الرزاق حمد الله', 'FWD', 34, 'المغرب', 80, 80, 9],
    ]],
    ['sa-qadsiah', 'القادسية السعودي', 'QAD', 'الخبر', 'الأمير محمد بن فهد', '#DC2626', '#FACC15', '#FFFFFF', 79, 45, [
      ['بيير إيميريك أوباميانغ', 'FWD', 35, 'الغابون', 82, 82, 10],
      ['ناتشو فيرنانديز', 'DEF', 35, 'إسبانيا', 82, 82, 6],
    ]],
    ['sa-ettifaq', 'الاتفاق السعودي', 'ETT', 'الدمام', 'ملعب الاتفاق', '#16A34A', '#DC2626', '#FFFFFF', 77, 30, [
      ['جورجينيو فينالدوم', 'MID', 34, 'هولندا', 80, 80, 8],
    ]],
    ['sa-taawoun', 'التعاون السعودي', 'TAA', 'بريدة', 'مدينة الملك عبد الله', '#FACC15', '#1D4ED8', '#FFFFFF', 76, 24, [
      ['موسى بارو', 'FWD', 26, 'غامبيا', 78, 81, 99],
    ]],
  ]),

  // ── السعودية — دوري يلو (الدرجة الثانية) ──────────────────────────────────
  ...buildLeagueClubs('sa-yelo', 'saudi', 'asia', 2, [
    ['sa-neom', 'نيوم الرياضي (NEOM SC)', 'NEO', 'تبوك', 'مدينة الملك خالد', '#0F766E', '#FACC15', '#FFFFFF', 74, 28, [
      ['سلمان الفرج', 'MID', 35, 'السعودية', 76, 76, 7],
      ['رومارينيو', 'FWD', 34, 'البرازيل', 77, 77, 90],
    ]],
    ['sa-abha', 'أبها', 'ABH', 'أبها', 'الأمير سلطان بن عبد العزيز', '#DC2626', '#1D4ED8', '#FFFFFF', 70, 10, [
      ['سعد بقير', 'MID', 31, 'تونس', 73, 73, 10],
    ]],
    ['sa-hazem', 'الحزم', 'HAZ', 'الرس', 'ملعب الحزم', '#FACC15', '#DC2626', '#1D4ED8', 70, 9, [
      ['كريم يودا', 'MID', 36, 'فرنسا', 71, 71, 11],
    ]],
    ['sa-tai', 'الطائي', 'TAI', 'حائل', 'الأمير عبد العزيز بن مساعد', '#94A3B8', '#FFFFFF', '#111827', 69, 9, [
      ['أندريه كورديا', 'FWD', 25, 'رومانيا', 72, 76, 11],
    ]],
    ['sa-adalah', 'العدالة', 'ADA', 'الأحساء', 'الأمير عبد الله بن جلوي', '#DC2626', '#1D4ED8', '#FFFFFF', 68, 7, [
      ['آلان ليما', 'FWD', 26, 'البرازيل', 70, 74, 9],
    ]],
    ['sa-jabalain', 'الجبلين', 'JAB', 'حائل', 'ملعب حائل', '#92400E', '#FFFFFF', '#F59E0B', 68, 7, [
      ['كاكا مينديز', 'MID', 29, 'البرازيل', 70, 72, 10],
    ]],
    ['sa-faisaly', 'الفيصلي السعودي', 'FAI', 'حرمة', 'المجمعة الرياضية', '#7F1D1D', '#FFFFFF', '#FACC15', 69, 8, [
      ['لوكاس سوزا', 'MID', 34, 'البرازيل', 71, 71, 6],
    ]],
    ['sa-arabi', 'العربي السعودي', 'ARA', 'عنيزة', 'إدارة التعليم', '#DC2626', '#FFFFFF', '#111827', 68, 7, [
      ['أولا جون', 'FWD', 32, 'هولندا', 71, 71, 11],
    ]],
  ]),

  // ── اليابان — J1 League ────────────────────────────────────────────────────
  ...buildLeagueClubs('jp-j1', 'japan', 'asia', 1, [
    ['jp-vissel', 'فيسيل كوبي (Vissel Kobe)', 'VIS', 'كوبي', 'نويفير ستاديوم', '#881337', '#FFFFFF', '#111827', 78, 22, [
      ['يويا أوساكو', 'FWD', 34, 'اليابان', 79, 79, 10],
      ['يوشينوري موتو', 'FWD', 32, 'اليابان', 79, 79, 11],
    ]],
    ['jp-marinos', 'يوكوهاما إف مارينوس', 'YFM', 'يوكوهاما', 'نيسان ستاديوم', '#1D4ED8', '#DC2626', '#FFFFFF', 77, 20, [
      ['أندرسون لوبيز', 'FWD', 31, 'البرازيل', 78, 78, 10],
    ]],
    ['jp-urawa', 'أوراوا ريد دايموندز', 'URA', 'سايتاما', 'سايتاما 2002', '#DC2626', '#111827', '#FFFFFF', 77, 22, [
      ['ريوما واتانابي', 'MID', 28, 'اليابان', 77, 79, 13],
    ]],
    ['jp-kawasaki', 'كاواساكي فرونتالي', 'KAW', 'كاواساكي', 'تودوروكي', '#0284C7', '#111827', '#FFFFFF', 76, 18, [
      ['ياسوتو واكيزاكا', 'MID', 29, 'اليابان', 78, 79, 14],
    ]],
    ['jp-hiroshima', 'سانفريس هيروشيما', 'SAN', 'هيروشيما', 'إيديون بيس وينغ', '#6D28D9', '#FFFFFF', '#FACC15', 77, 19, [
      ['موتسوكي كاتو', 'FWD', 27, 'اليابان', 76, 79, 51],
    ]],
    ['jp-kashima', 'كاشيما أنتلرز', 'KAS', 'كاشيما', 'كاشيما سوكر', '#991B1B', '#1E3A8A', '#FFFFFF', 76, 18, [
      ['يوما سوزوكي', 'FWD', 28, 'اليابان', 78, 79, 40],
    ]],
    ['jp-gamba', 'غامبا أوساكا', 'GAM', 'أوساكا', 'سويتا ستاديوم', '#1D4ED8', '#111827', '#FFFFFF', 75, 16, [
      ['تاكاشي أوسامي', 'FWD', 32, 'اليابان', 77, 77, 7],
    ]],
    ['jp-fctokyo', 'إف سي طوكيو', 'TOK', 'طوكيو', 'أجينوموتو ستاديوم', '#1D4ED8', '#DC2626', '#FFFFFF', 75, 17, [
      ['ريوتارو أراكي', 'MID', 23, 'اليابان', 76, 82, 71],
    ]],
  ]),

  // ── قطر — دوري نجوم قطر (QSL) ─────────────────────────────────────────────
  ...buildLeagueClubs('qa-qsl', 'qatar', 'asia', 1, [
    ['qa-sadd', 'السد القطري (Al Sadd)', 'SAD', 'الدوحة', 'جاسم بن حمد', '#FFFFFF', '#111827', '#D4AF37', 79, 35, [
      ['أكرم عفيف', 'FWD', 28, 'قطر', 83, 85, 10],
      ['رومان سايس', 'DEF', 34, 'المغرب', 79, 79, 6],
      ['حسن الهيدوس', 'MID', 34, 'قطر', 78, 78, 11],
    ]],
    ['qa-duhail', 'الدحيل (Al-Duhail)', 'DUH', 'الدوحة', 'عبد الله بن خليفة', '#DC2626', '#FFFFFF', '#111827', 78, 32, [
      ['المعز علي', 'FWD', 28, 'قطر', 80, 81, 19],
      ['حكيم زياش', 'MID', 31, 'المغرب', 82, 82, 22],
      ['مايكل أولونغا', 'FWD', 30, 'كينيا', 80, 80, 14],
    ]],
    ['qa-rayyan', 'الريان القطري', 'RAY', 'الريان', 'أحمد بن علي', '#DC2626', '#111827', '#FFFFFF', 77, 28, [
      ['روجر غيديس', 'FWD', 28, 'البرازيل', 80, 81, 96],
      ['محمود تريزيجيه', 'FWD', 30, 'مصر', 79, 80, 7],
    ]],
    ['qa-gharafa', 'الغرافة القطري', 'GHA', 'الدوحة', 'ثاني بن جاسم', '#FACC15', '#1D4ED8', '#FFFFFF', 77, 26, [
      ['خوسيلو', 'FWD', 34, 'إسبانيا', 81, 81, 9],
      ['ياسين براهيمي', 'MID', 35, 'الجزائر', 80, 80, 8],
    ]],
    ['qa-arabi', 'العربي القطري', 'ARB', 'الدوحة', 'الثمامة', '#DC2626', '#FFFFFF', '#111827', 76, 25, [
      ['ماركو فيراتي', 'MID', 32, 'إيطاليا', 82, 82, 7],
      ['يوسف المساكني', 'FWD', 34, 'تونس', 79, 79, 28],
    ]],
    ['qa-wakrah', 'الوكرة', 'WAK', 'الوكرة', 'استاد الجنوب', '#38BDF8', '#FFFFFF', '#1E3A8A', 75, 18, [
      ['حمدي فتحي', 'MID', 30, 'مصر', 77, 78, 8],
    ]],
    ['qa-qatarsc', 'نادي قطر', 'QSC', 'الدوحة', 'سحيم بن حمد', '#FACC15', '#111827', '#FFFFFF', 74, 16, [
      ['بدر بانون', 'DEF', 31, 'المغرب', 76, 76, 13],
    ]],
    ['qa-shamal', 'الشمال', 'SHA', 'الشمال', 'استاد البيت', '#DC2626', '#FFFFFF', '#111827', 73, 14, [
      ['بغداد بونجاح', 'FWD', 33, 'الجزائر', 79, 79, 11],
    ]],
  ]),
];

// Regional fallback names used to complete each real club's 14-player matchday squad cleanly
const REGIONAL_FIRST_NAMES: Record<ContinentId, string[]> = {
  europe: ['ماركوس', 'لوكاس', 'ألكسندر', 'ماتيو', 'هوغو', 'دانيال', 'أدريان', 'نيكولا', 'أوليفر', 'توماس', 'سيرجيو', 'كارلوس'],
  africa: ['أمين', 'يوسف', 'سفيان', 'أنس', 'إلياس', 'مهدي', 'وليد', 'أيوب', 'حمزة', 'عمر', 'كريم', 'طارق'],
  americas: ['غابرييل', 'ماتيوس', 'رافاييل', 'دييغو', 'جوليان', 'لوتشيانو', 'إنزو', 'تياغو', 'لوكاس', 'سانتياغو', 'أندريس', 'خافيير'],
  asia: ['فهد', 'سالم', 'عبدالله', 'نواف', 'تركي', 'هاروتو', 'رين', 'تاكومي', 'كوجي', 'راشد', 'جاسم', 'سعود'],
};

const REGIONAL_LAST_NAMES: Record<ContinentId, string[]> = {
  europe: ['غارسيا', 'مولر', 'مورو', 'كوستا', 'روسو', 'سميث', 'بيرنارد', 'نافارو', 'شولتز', 'كونتي', 'دياز', 'لورينت'],
  africa: ['العلوي', 'بنعلي', 'الإدريسي', 'المنصوري', 'الحداد', 'السعيدي', 'المرابط', 'الزهراني', 'الشريف', 'النجار', 'قاسمي', 'بلحاج'],
  americas: ['سيلفا', 'سانتوس', 'فيرنانديز', 'غوميز', 'أوليفيرا', 'ألفاريز', 'بيريرا', 'روميرو', 'مارتينيز', 'كاسترو', 'موراليس', 'أورتيز'],
  asia: ['الدوسري', 'الشهراني', 'العويس', 'الغامدي', 'الحربي', 'تاناكا', 'ساتو', 'سوزوكي', 'ناكامورا', 'المري', 'الهاجري', 'العنزي'],
};

// Greek candidate roster; geographic groups and eligibility are unverified.
WORLD_COUNTRIES.push({id:'greece',continentId:'europe',nameAr:'اليونان',code:'GRE',languageAr:'اليونانية',currencySymbol:'€'});
for(const [leagueId,entries] of Object.entries(GREECE_ROSTER)) {
 const tier: DivisionTier = leagueId==='gr-super'?1:leagueId.startsWith('gr-super2')?2:3;
 const officialName=tier===1?'Super League Greece':tier===2?'Super League 2 — '+leagueId.split('-').pop():'Gamma Ethniki — Group '+leagueId.split('-').pop();
 WORLD_LEAGUES.push({id:leagueId,countryId:'greece',continentId:'europe',nameAr:officialName,officialName,tier,tierLabelAr:['','الدرجة الأولى','الدرجة الثانية','الدرجة الثالثة'][tier],reputation:[0,76,61,50][tier],promotionSpots:0,relegationSpots:0,continentalSpots:0,prizeMoneyChampion:[0,5000000,1000000,200000][tier]});
 for(const entry of entries) {
  const id='gr-'+entry.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
  WORLD_CLUBS.push(...buildLeagueClubs(leagueId,'greece','europe',tier,[[id,entry,id.slice(3,6).toUpperCase(),'—','ملعب افتراضي','#334155','#FFFFFF','#94A3B8',[0,72,60,48][tier],[0,20,4,1][tier],[]]]));
 }
}

// Turkish historical candidate roster; promotion disabled until group rules are implemented.
WORLD_COUNTRIES.push({id:'turkey',continentId:'europe',nameAr:'تركيا',code:'TUR',languageAr:'التركية',currencySymbol:'₺'});
for(const [id,officialName,tier,reputation] of [
 ['tr-super','Süper Lig',1,80],['tr-first','TFF 1. Lig',2,65],['tr-second-white','TFF 2. Lig — White',3,55],['tr-second-red','TFF 2. Lig — Red',3,55]
] as const) WORLD_LEAGUES.push({id,countryId:'turkey',continentId:'europe',nameAr:officialName,officialName,tier,tierLabelAr:['','الدرجة الأولى','الدرجة الثانية','الدرجة الثالثة'][tier],reputation,promotionSpots:0,relegationSpots:0,continentalSpots:0,prizeMoneyChampion:[0,8000000,2000000,500000][tier]});
for(const [leagueId,entries] of Object.entries(TURKEY_ROSTER)) {
 const league=WORLD_LEAGUES.find(l=>l.id===leagueId)!;
 for(const entry of entries) {
  const id='tr-'+entry.toLowerCase().replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
  WORLD_CLUBS.push(...buildLeagueClubs(leagueId,'turkey','europe',league.tier,[[id,entry,id.slice(3,6).toUpperCase(),'—','ملعب افتراضي','#334155','#FFFFFF','#94A3B8',[0,74,65,55][league.tier],[0,25,6,2][league.tier],[]]]));
 }
}

// Dutch candidate roster; parallel group promotion disabled pending group-aware rules.
WORLD_COUNTRIES.push({id:'netherlands',continentId:'europe',nameAr:'هولندا',code:'NED',languageAr:'الهولندية',currencySymbol:'€'});
for (const [id,officialName,tier,reputation,promotionSpots,relegationSpots,continentalSpots,prizeMoneyChampion] of [
 ['nl-eredivisie','Eredivisie',1,80,0,0,3,8000000],
 ['nl-eerste','Eerste Divisie',2,65,0,0,0,2000000],
 ['nl-tweede','Tweede Divisie',3,55,0,0,0,500000],
] as const) WORLD_LEAGUES.push({id,countryId:'netherlands',continentId:'europe',nameAr:officialName,officialName,tier,tierLabelAr:['','الدرجة الأولى','الدرجة الثانية','الدرجة الثالثة'][tier],reputation,promotionSpots,relegationSpots,continentalSpots,prizeMoneyChampion});
for(const [leagueId, entries] of Object.entries(NETHERLANDS_ROSTER)) {
 const league = WORLD_LEAGUES.find(l=>l.id===leagueId)!;
 for(const entry of entries) {
  const id='nl-'+entry.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
  WORLD_CLUBS.push(...buildLeagueClubs(leagueId,'netherlands','europe',league.tier,[[id,entry,entry.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),'—','ملعب افتراضي','#334155','#FFFFFF','#94A3B8',[0,74,65,55][league.tier],[0,25,6,2][league.tier],[]]]));
 }
}

// Belgian candidate roster; parallel group promotion disabled pending group-aware rules.
WORLD_COUNTRIES.push({id:'belgium',continentId:'europe',nameAr:'بلجيكا',code:'BEL',languageAr:'بلجيكاية',currencySymbol:'€'});
for (const [id,officialName,tier,reputation,promotionSpots,relegationSpots,continentalSpots,prizeMoneyChampion] of [
 ['be-pro','Belgian Pro League',1,80,0,0,3,8000000],
 ['be-challenger','Challenger Pro League',2,65,0,0,0,2000000],
 ['be-national-vv','Nationale 1 VV',3,55,0,0,0,500000],
 ['be-national-acff','Nationale 1 ACFF',3,55,0,0,0,500000],
] as const) WORLD_LEAGUES.push({id,countryId:'belgium',continentId:'europe',nameAr:officialName,officialName,tier,tierLabelAr:['','الدرجة الأولى','الدرجة الثانية','الدرجة الثالثة'][tier],reputation,promotionSpots,relegationSpots,continentalSpots,prizeMoneyChampion});
for(const [leagueId, entries] of Object.entries(BELGIUM_ROSTER)) {
 const league = WORLD_LEAGUES.find(l=>l.id===leagueId)!;
 for(const entry of entries) {
  const id='be-'+entry.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
  WORLD_CLUBS.push(...buildLeagueClubs(leagueId,'belgium','europe',league.tier,[[id,entry,entry.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),'—','ملعب افتراضي','#334155','#FFFFFF','#94A3B8',[0,74,65,55][league.tier],[0,25,6,2][league.tier],[]]]));
 }
}

// Portuguese candidate roster; parallel group promotion disabled pending group-aware rules.
WORLD_COUNTRIES.push({id:'portugal',continentId:'europe',nameAr:'البرتغال',code:'POR',languageAr:'البرتغالية',currencySymbol:'€'});
for (const [id,officialName,tier,reputation,promotionSpots,relegationSpots,continentalSpots,prizeMoneyChampion] of [
 ['pt-primeira','Primeira Liga',1,82,0,2,2,10000000],
 ['pt-segunda','Liga Portugal 2',2,65,2,0,0,2000000],
 ['pt-liga3-a','Liga 3 — Série A',3,55,0,0,0,500000],
 ['pt-liga3-b','Liga 3 — Série B',3,55,0,0,0,500000],
] as const) WORLD_LEAGUES.push({id,countryId:'portugal',continentId:'europe',nameAr:officialName,officialName,tier,tierLabelAr:['','الدرجة الأولى','الدرجة الثانية','الدرجة الثالثة'][tier],reputation,promotionSpots,relegationSpots,continentalSpots,prizeMoneyChampion});
for(const [leagueId, entries] of Object.entries(PORTUGAL_ROSTER)) {
 const league = WORLD_LEAGUES.find(l=>l.id===leagueId)!;
 for(const entry of entries) {
  const id='pt-'+entry.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
  WORLD_CLUBS.push(...buildLeagueClubs(leagueId,'portugal','europe',league.tier,[[id,entry,entry.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),'—','ملعب افتراضي','#334155','#FFFFFF','#94A3B8',[0,74,65,55][league.tier],[0,25,6,2][league.tier],[]]]));
 }
}

// Italian parallel groups: cross-group promotion disabled until implemented.
WORLD_LEAGUES.push({id:'it-serieb',countryId:'italy',continentId:'europe',nameAr:'Serie B — الدرجة الثانية',officialName:'Serie B',tier:2,tierLabelAr:'الدرجة الثانية',reputation:72,promotionSpots:2,relegationSpots:0,continentalSpots:0,prizeMoneyChampion:4000000});
for(const group of ['a','b','c']) WORLD_LEAGUES.push({id:'it-seriec-'+group,countryId:'italy',continentId:'europe',nameAr:'Serie C — '+group.toUpperCase(),officialName:'Serie C — Girone '+group.toUpperCase(),tier:3,tierLabelAr:'الدرجة الثالثة',reputation:60,promotionSpots:0,relegationSpots:0,continentalSpots:0,prizeMoneyChampion:1000000});
for (const l of WORLD_LEAGUES.filter(l=>l.countryId==='italy')) { if(l.tier===2) l.relegationSpots=0; if(l.tier===1) l.relegationSpots=2; }
// French National: no fourth tier; direct promotion approximation only.
WORLD_LEAGUES.push({id:'fr-national',countryId:'france',continentId:'europe',nameAr:'National — الدرجة الثالثة',officialName:'Championnat National',tier:3,tierLabelAr:'الدرجة الثالثة',reputation:60,promotionSpots:2,relegationSpots:0,continentalSpots:0,prizeMoneyChampion:1000000});
const existingFrench = new Map(WORLD_CLUBS.filter(c=>c.countryId==='france').map(c=>[c.id,c]));
const expandedFrench: WorldClub[] = [];
for(const [leagueId, entries] of Object.entries(FRANCE_ROSTER)) {
  const league = WORLD_LEAGUES.find(l=>l.id===leagueId)!;
  for(const entry of entries) {
    const old=existingFrench.get(entry);
    if(old){expandedFrench.push({...old,leagueId,tier:league.tier});continue;}
    if(entry.startsWith('fr-')) throw new Error('Missing club '+entry);
    const id='fr-'+entry.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
    expandedFrench.push(...buildLeagueClubs(leagueId,'france','europe',league.tier,[[id,entry,entry.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),'—','ملعب افتراضي','#334155','#FFFFFF','#94A3B8',[0,75,68,62][league.tier],[0,35,10,4][league.tier],[]]]));
  }
}
WORLD_CLUBS.splice(0,WORLD_CLUBS.length,...WORLD_CLUBS.filter(c=>c.countryId!=='france'),...expandedFrench);

const existingItalian = new Map(WORLD_CLUBS.filter(c=>c.countryId==='italy').map(c=>[c.id,c]));
const expandedItalian: WorldClub[] = [];
for(const [leagueId, entries] of Object.entries(ITALY_ROSTER)) {
  const league = WORLD_LEAGUES.find(l=>l.id===leagueId)!;
  for(const entry of entries) {
    const old=existingItalian.get(entry);
    if(old){expandedItalian.push({...old,leagueId,tier:league.tier});continue;}
    if(entry.startsWith('it-')) throw new Error('Missing club '+entry);
    const id='it-'+entry.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
    expandedItalian.push(...buildLeagueClubs(leagueId,'italy','europe',league.tier,[[id,entry,entry.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),'—','ملعب افتراضي','#334155','#FFFFFF','#94A3B8',[0,75,68,62][league.tier],[0,35,10,4][league.tier],[]]]));
  }
}
WORLD_CLUBS.splice(0,WORLD_CLUBS.length,...WORLD_CLUBS.filter(c=>c.countryId!=='italy'),...expandedItalian);

// Spanish parallel groups; automatic promotion/relegation disabled pending group-aware rules.
for (const id of ['es-primera-a','es-primera-b']) WORLD_LEAGUES.push({id,countryId:'spain',continentId:'europe',nameAr:'Primera Federación — '+id.slice(-1).toUpperCase(),officialName:'Primera Federación — '+id.slice(-1).toUpperCase(),tier:3,tierLabelAr:'الدرجة الثالثة',reputation:62,promotionSpots:0,relegationSpots:0,continentalSpots:0,prizeMoneyChampion:1000000});
for (const l of WORLD_LEAGUES.filter(l=>l.countryId==='spain')) { if(l.tier===2) l.relegationSpots=0; if(l.tier===1) l.relegationSpots=2; }
const existingSpanish = new Map(WORLD_CLUBS.filter(c=>c.countryId==='spain').map(c=>[c.id,c]));
const expandedSpanish: WorldClub[] = [];
for(const [leagueId, entries] of Object.entries(SPAIN_ROSTER)) {
  const league = WORLD_LEAGUES.find(l=>l.id===leagueId)!;
  for(const entry of entries) {
    const old=existingSpanish.get(entry);
    if(old){expandedSpanish.push({...old,leagueId,tier:league.tier});continue;}
    if(entry.startsWith('es-')) throw new Error('Missing club '+entry);
    const id='es-'+entry.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
    expandedSpanish.push(...buildLeagueClubs(leagueId,'spain','europe',league.tier,[[id,entry,entry.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),'—','ملعب افتراضي','#334155','#FFFFFF','#94A3B8',[0,75,68,62][league.tier],[0,35,10,4][league.tier],[]]]));
  }
}
WORLD_CLUBS.splice(0,WORLD_CLUBS.length,...WORLD_CLUBS.filter(c=>c.countryId!=='spain'),...expandedSpanish);

// Expand German playable divisions, preserving existing club metadata.
WORLD_LEAGUES.push({id:'de-liga3',countryId:'germany',continentId:'europe',nameAr:'الدوري الألماني — 3. Liga',officialName:'3. Liga',tier:3,tierLabelAr:'الدرجة الثالثة',reputation:62,promotionSpots:2,relegationSpots:0,continentalSpots:0,prizeMoneyChampion:1000000});
const existingGerman = new Map(WORLD_CLUBS.filter(c=>c.countryId==='germany').map(c=>[c.id,c]));
const expandedGerman: WorldClub[] = [];
for(const [leagueId, entries] of Object.entries(GERMANY_ROSTER)) {
  const league = WORLD_LEAGUES.find(l=>l.id===leagueId)!;
  for(const entry of entries) {
    const old=existingGerman.get(entry);
    if(old){expandedGerman.push({...old,leagueId,tier:league.tier});continue;}
    if(entry.startsWith('de-')) throw new Error('Missing club '+entry);
    const id='de-'+entry.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
    expandedGerman.push(...buildLeagueClubs(leagueId,'germany','europe',league.tier,[[id,entry,entry.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),'—','ملعب افتراضي','#334155','#FFFFFF','#94A3B8',[0,75,68,62][league.tier],[0,35,10,4][league.tier],[]]]));
  }
}
WORLD_CLUBS.splice(0,WORLD_CLUBS.length,...WORLD_CLUBS.filter(c=>c.countryId!=='germany'),...expandedGerman);

// Expand playable English divisions from the historical reference roster.
const existingEnglish = new Map(WORLD_CLUBS.filter(c => c.countryId === 'england').map(c => [c.id, c]));
const expandedEnglish: WorldClub[] = [];
for (const [leagueId, entries] of Object.entries(ENGLAND_ROSTER)) {
  const league = WORLD_LEAGUES.find(l => l.id === leagueId)!;
  for (const entry of entries) {
    const old = existingEnglish.get(entry);
    if (old) { expandedEnglish.push({...old, leagueId, tier: league.tier}); continue; }
    if (entry.startsWith('en-')) throw new Error('Missing club '+entry);
    const id = 'en-' + entry.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
    const strength = [0,75,68,63,59][league.tier];
    expandedEnglish.push(...buildLeagueClubs(leagueId,'england','europe',league.tier,[[id,entry,entry.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase(),'—','ملعب افتراضي','#334155','#FFFFFF','#94A3B8',strength,[0,35,10,4,2][league.tier],[]]]));
  }
}
WORLD_CLUBS.splice(0,WORLD_CLUBS.length,...WORLD_CLUBS.filter(c=>c.countryId!=='england'),...expandedEnglish);

export function generateClubSquad(club: WorldClub): SquadPlayer[] {
  const roster: SquadPlayer[] = [];
  const usedNums = new Set<number>();

  // 1. Add all real star players first
  club.starPlayers.forEach((star, idx) => {
    usedNums.add(star.shirtNumber);
    const val = Math.round(Math.pow(Math.max(1, star.ca - 52), 2.35) * 45_000);
    roster.push({
      id: `${club.id}-real-${idx}`,
      name: star.name,
      role: star.role,
      age: star.age,
      nationality: star.nationality,
      shirtNumber: star.shirtNumber,
      ca: star.ca,
      pa: Math.max(star.ca, star.pa),
      stamina: 92 + ((idx * 3) % 8),
      morale: 80 + ((idx * 5) % 14),
      form: 74 + ((idx * 7) % 16),
      marketValue: Math.max(350_000, Math.round(val / 100_000) * 100_000),
      salaryWeekly: Math.max(4_000, Math.round(val / 280 / 500) * 500),
      contractYears: 2 + (idx % 4),
      isStarter: false,
      injuredRounds: 0,
      seasonGoals: 0,
      seasonAssists: 0,
      seasonApps: 0,
    });
  });

  // 2. Ensure balanced squad depth: at least 2 GK, 5 DEF, 4 MID, 3 FWD (14 total min)
  const requiredCounts: Record<PlayerRole, number> = { GK: 2, DEF: 5, MID: 4, FWD: 3 };
  const rolesOrder: PlayerRole[] = ['GK', 'DEF', 'MID', 'FWD'];
  const firstPool = REGIONAL_FIRST_NAMES[club.continentId];
  const lastPool = REGIONAL_LAST_NAMES[club.continentId];
  const country = WORLD_COUNTRIES.find((c) => c.id === club.countryId);
  const defaultNat = country?.nameAr ?? 'دولي';

  let hash = 0;
  for (let i = 0; i < club.id.length; i++) {
    hash = (hash * 31 + club.id.charCodeAt(i)) % 10_000;
  }

  let genIdx = 0;
  for (const role of rolesOrder) {
    const existingCount = roster.filter((p) => p.role === role).length;
    const needed = Math.max(0, requiredCounts[role] - existingCount);
    for (let k = 0; k < needed; k++) {
      genIdx++;
      const seed = hash + genIdx * 17;
      let shirtNumber = role === 'GK' ? (usedNums.has(1) ? 13 : 1) : 2 + ((seed + genIdx) % 35);
      while (usedNums.has(shirtNumber)) {
        shirtNumber = (shirtNumber % 98) + 1;
      }
      usedNums.add(shirtNumber);

      const age = 19 + (seed % 12);
      const ca = Math.max(58, Math.min(86, club.strength - 5 + (seed % 7)));
      const pa = Math.min(92, ca + (age <= 22 ? 6 + (seed % 6) : 2));
      const val = Math.round(Math.pow(Math.max(1, ca - 52), 2.25) * 38_000);

      roster.push({
        id: `${club.id}-gen-${role.toLowerCase()}-${k}`,
        name: `${firstPool[seed % firstPool.length]} ${lastPool[(seed + k * 3) % lastPool.length]}`,
        role,
        age,
        nationality: defaultNat,
        shirtNumber,
        ca,
        pa,
        stamina: 88 + (seed % 11),
        morale: 75 + (seed % 14),
        form: 70 + (seed % 14),
        marketValue: Math.max(250_000, Math.round(val / 50_000) * 50_000),
        salaryWeekly: Math.max(2_500, Math.round(val / 300 / 500) * 500),
        contractYears: 1 + (seed % 4),
        isStarter: false,
        injuredRounds: 0,
        seasonGoals: 0,
        seasonAssists: 0,
        seasonApps: 0,
      });
    }
  }

  // 3. Pick best starting XI: 1 GK, 4 DEF, 3 MID, 3 FWD
  const roleTargets: Record<PlayerRole, number> = { GK: 1, DEF: 4, MID: 3, FWD: 3 };
  for (const role of rolesOrder) {
    const candidates = roster
      .filter((p) => p.role === role)
      .sort((a, b) => b.ca - a.ca);
    candidates.slice(0, roleTargets[role]).forEach((p) => {
      p.isStarter = true;
    });
  }

  return roster.sort((a, b) => {
    const order: Record<PlayerRole, number> = { GK: 0, DEF: 1, MID: 2, FWD: 3 };
    if (a.isStarter !== b.isStarter) return a.isStarter ? -1 : 1;
    if (order[a.role] !== order[b.role]) return order[a.role] - order[b.role];
    return b.ca - a.ca;
  });
}

export const GLOBAL_TRANSFER_TARGETS: TransferTarget[] = [
  { id: 'tr-yamal', name: 'لامين يامال', role: 'FWD', age: 18, nationality: 'إسبانيا', fromClubName: 'برشلونة', continentId: 'europe', ca: 87, pa: 97, marketValue: 130_000_000, askingPrice: 145_000_000, wageDemandWeekly: 190_000 },
  { id: 'tr-wirtz', name: 'فلوريان فيرتز', role: 'MID', age: 21, nationality: 'ألمانيا', fromClubName: 'باير ليفركوزن', continentId: 'europe', ca: 89, pa: 95, marketValue: 120_000_000, askingPrice: 132_000_000, wageDemandWeekly: 210_000 },
  { id: 'tr-nico', name: 'نيكو ويليامز', role: 'FWD', age: 22, nationality: 'إسبانيا', fromClubName: 'أتلتيك بيلباو', continentId: 'europe', ca: 86, pa: 92, marketValue: 68_000_000, askingPrice: 62_000_000, wageDemandWeekly: 155_000 },
  { id: 'tr-gyokeres', name: 'فيكتور جيوكيريس', role: 'FWD', age: 26, nationality: 'السويد', fromClubName: 'سبورتينغ لشبونة', continentId: 'europe', ca: 87, pa: 90, marketValue: 75_000_000, askingPrice: 82_000_000, wageDemandWeekly: 165_000 },
  { id: 'tr-hakimi', name: 'أشرف حكيمي', role: 'DEF', age: 26, nationality: 'المغرب', fromClubName: 'باريس سان جيرمان', continentId: 'europe', ca: 87, pa: 90, marketValue: 65_000_000, askingPrice: 72_000_000, wageDemandWeekly: 180_000 },
  { id: 'tr-brahim', name: 'إبراهيم دياز', role: 'MID', age: 25, nationality: 'المغرب', fromClubName: 'ريال مدريد', continentId: 'europe', ca: 84, pa: 88, marketValue: 45_000_000, askingPrice: 52_000_000, wageDemandWeekly: 125_000 },
  { id: 'tr-marmoush', name: 'عمر مرموش', role: 'FWD', age: 26, nationality: 'مصر', fromClubName: 'آينتراخت فرانكفورت', continentId: 'europe', ca: 85, pa: 89, marketValue: 55_000_000, askingPrice: 60_000_000, wageDemandWeekly: 135_000 },
  { id: 'tr-kubo', name: 'تاكيفوسا كوبو', role: 'FWD', age: 23, nationality: 'اليابان', fromClubName: 'ريال سوسيداد', continentId: 'europe', ca: 83, pa: 89, marketValue: 48_000_000, askingPrice: 54_000_000, wageDemandWeekly: 110_000 },
  { id: 'tr-benseghir', name: 'إلياس بن صغير', role: 'MID', age: 20, nationality: 'المغرب', fromClubName: 'آس موناكو', continentId: 'europe', ca: 81, pa: 90, marketValue: 28_000_000, askingPrice: 34_000_000, wageDemandWeekly: 70_000 },
  { id: 'tr-estevao', name: 'إستيفاو ويليان', role: 'FWD', age: 18, nationality: 'البرازيل', fromClubName: 'بالميراس', continentId: 'americas', ca: 82, pa: 94, marketValue: 40_000_000, askingPrice: 46_000_000, wageDemandWeekly: 75_000 },
  { id: 'tr-mastantuono', name: 'فرانكو ماستانتونو', role: 'MID', age: 17, nationality: 'الأرجنتين', fromClubName: 'ريفر بليت', continentId: 'americas', ca: 78, pa: 92, marketValue: 18_000_000, askingPrice: 24_000_000, wageDemandWeekly: 42_000 },
  { id: 'tr-rahimi', name: 'سفيان رحيمي', role: 'FWD', age: 28, nationality: 'المغرب', fromClubName: 'العين الإماراتي', continentId: 'asia', ca: 82, pa: 84, marketValue: 16_000_000, askingPrice: 18_000_000, wageDemandWeekly: 58_000 },
  { id: 'tr-afif', name: 'أكرم عفيف', role: 'FWD', age: 28, nationality: 'قطر', fromClubName: 'السد القطري', continentId: 'asia', ca: 83, pa: 85, marketValue: 14_000_000, askingPrice: 17_000_000, wageDemandWeekly: 60_000 },
  { id: 'tr-zahzouh', name: 'أمين زحزوح', role: 'MID', age: 24, nationality: 'المغرب', fromClubName: 'الجيش الملكي', continentId: 'africa', ca: 78, pa: 85, marketValue: 4_500_000, askingPrice: 5_200_000, wageDemandWeekly: 18_000 },
  { id: 'tr-ashour', name: 'إمام عاشور', role: 'MID', age: 27, nationality: 'مصر', fromClubName: 'الأهلي المصري', continentId: 'africa', ca: 81, pa: 84, marketValue: 6_500_000, askingPrice: 7_800_000, wageDemandWeekly: 26_000 },
  { id: 'tr-memmiche', name: 'أمان الله مميش', role: 'GK', age: 20, nationality: 'تونس', fromClubName: 'الترجي التونسي', continentId: 'africa', ca: 76, pa: 85, marketValue: 3_200_000, askingPrice: 4_000_000, wageDemandWeekly: 14_000 },
  { id: 'tr-boulbina', name: 'عادل بولبينة', role: 'FWD', age: 21, nationality: 'الجزائر', fromClubName: 'نادي بارادو', continentId: 'africa', ca: 75, pa: 84, marketValue: 2_600_000, askingPrice: 3_200_000, wageDemandWeekly: 11_000 },
  { id: 'tr-aljuwayr', name: 'مصعب الجوير', role: 'MID', age: 21, nationality: 'السعودية', fromClubName: 'الهلال السعودي', continentId: 'asia', ca: 77, pa: 86, marketValue: 4_800_000, askingPrice: 5_600_000, wageDemandWeekly: 22_000 },
  { id: 'tr-diogo', name: 'ديوغو كوستا', role: 'GK', age: 25, nationality: 'البرتغال', fromClubName: 'إف سي بورتو', continentId: 'europe', ca: 86, pa: 90, marketValue: 45_000_000, askingPrice: 52_000_000, wageDemandWeekly: 115_000 },
  { id: 'tr-hincapie', name: 'بييرو هينكابي', role: 'DEF', age: 23, nationality: 'الإكوادور', fromClubName: 'باير ليفركوزن', continentId: 'europe', ca: 83, pa: 89, marketValue: 38_000_000, askingPrice: 44_000_000, wageDemandWeekly: 95_000 },
  { id: 'tr-zamraoui', name: 'أسامة زمراوي', role: 'MID', age: 23, nationality: 'المغرب', fromClubName: 'الوداد الرياضي', continentId: 'africa', ca: 76, pa: 83, marketValue: 2_000_000, askingPrice: 2_400_000, wageDemandWeekly: 9_500 },
  { id: 'tr-kroupi', name: 'إيلي جونيور كروبي', role: 'FWD', age: 18, nationality: 'فرنسا', fromClubName: 'لوريان', continentId: 'europe', ca: 74, pa: 87, marketValue: 6_000_000, askingPrice: 7_500_000, wageDemandWeekly: 18_000 },
  // Free Agents (انتقال مجاني)
  { id: 'tr-free-ramos', name: 'سيرجيو راموس', role: 'DEF', age: 38, nationality: 'إسبانيا', fromClubName: 'لاعب حر — انتقال مجاني', continentId: 'europe', ca: 81, pa: 81, marketValue: 2_500_000, askingPrice: 0, wageDemandWeekly: 85_000 },
  { id: 'tr-free-pogba', name: 'بول بوغبا', role: 'MID', age: 32, nationality: 'فرنسا', fromClubName: 'لاعب حر — انتقال مجاني', continentId: 'europe', ca: 82, pa: 84, marketValue: 6_000_000, askingPrice: 0, wageDemandWeekly: 95_000 },
  { id: 'tr-free-ziyech', name: 'حكيم زياش', role: 'MID', age: 32, nationality: 'المغرب', fromClubName: 'لاعب حر — انتقال مجاني', continentId: 'africa', ca: 81, pa: 82, marketValue: 5_000_000, askingPrice: 0, wageDemandWeekly: 68_000 },
  { id: 'tr-free-keylor', name: 'كيلور نافاس', role: 'GK', age: 38, nationality: 'كوستاريكا', fromClubName: 'لاعب حر — انتقال مجاني', continentId: 'americas', ca: 80, pa: 80, marketValue: 1_800_000, askingPrice: 0, wageDemandWeekly: 55_000 },
  { id: 'tr-free-youssef', name: 'يوسف عطال', role: 'DEF', age: 28, nationality: 'الجزائر', fromClubName: 'لاعب حر — انتقال مجاني', continentId: 'africa', ca: 78, pa: 80, marketValue: 4_200_000, askingPrice: 0, wageDemandWeekly: 32_000 },
];

export const TRAINING_DRILLS: TrainingDrillDef[] = [
  {
    id: 'gegenpress',
    nameAr: 'الضغط العالي ومصيدة التسلل (أسلوب فليك)',
    subtitleAr: 'تدريب مكثف على استعادة الكرة في 6 ثوانٍ ورفع الخط الدفاعي بتناغم كامل',
    focusAr: '+4 فورمة · +2 إتقان الضغط · -8 لياقة',
    staminaDelta: -8,
    moraleDelta: 3,
    formDelta: 5,
    coachAttr: 'pressingMastery',
  },
  {
    id: 'possession',
    nameAr: 'الاستحواذ وبناء اللعب التكتيكي',
    subtitleAr: 'تمريرات سريعة في المساحات الضيقة وكسر خطوط الضغط المنافسة',
    focusAr: '+4 فورمة · +2 تحليل تكتيكي · -6 لياقة',
    staminaDelta: -6,
    moraleDelta: 3,
    formDelta: 4,
    coachAttr: 'tacticalAnalysis',
  },
  {
    id: 'finishing',
    nameAr: 'الإنهاء والهجمات الخاطفة',
    subtitleAr: 'تحسين الفعالية أمام المرمى ورفع الأهداف المتوقعة xG في الثلث الأخير',
    focusAr: '+5 معنويات · +4 فورمة · -7 لياقة',
    staminaDelta: -7,
    moraleDelta: 5,
    formDelta: 4,
    coachAttr: 'leadership',
  },
  {
    id: 'defense',
    nameAr: 'التنظيم الدفاعي والكرات الثابتة',
    subtitleAr: 'انضباط التغطية الدفاعية والركنيات والرقابة الصارمة في منطقة الجزاء',
    focusAr: '+3 فورمة · +2 إدارة اللاعبين · -6 لياقة',
    staminaDelta: -6,
    moraleDelta: 2,
    formDelta: 3,
    coachAttr: 'manManagement',
  },
  {
    id: 'recovery',
    nameAr: 'حصة استشفاء بدني وتأهيل طبي',
    subtitleAr: 'تخفيف الأحمال البدنية واستعادة طاقة التشكيلة قبل المباريات الحاسمة',
    focusAr: '+14 لياقة · +4 معنويات · تخفيف الإرهاق',
    staminaDelta: 14,
    moraleDelta: 4,
    formDelta: 1,
    coachAttr: 'manManagement',
  },
];

// Lookup helpers
export function getContinentById(id: ContinentId): WorldContinent {
  return WORLD_CONTINENTS.find((c) => c.id === id) ?? WORLD_CONTINENTS[0];
}

export function getCountriesByContinent(continentId: ContinentId): WorldCountry[] {
  return WORLD_COUNTRIES.filter((c) => c.continentId === continentId);
}

export function getCountryById(id: string): WorldCountry {
  return WORLD_COUNTRIES.find((c) => c.id === id) ?? WORLD_COUNTRIES[0];
}

export function getLeaguesByCountry(countryId: string): WorldLeague[] {
  return WORLD_LEAGUES.filter((l) => l.countryId === countryId).sort((a, b) => a.tier - b.tier);
}

export function getLeagueById(id: string): WorldLeague {
  return WORLD_LEAGUES.find((l) => l.id === id) ?? WORLD_LEAGUES[0];
}

export function getClubsByLeague(leagueId: string): WorldClub[] {
  return WORLD_CLUBS.filter((c) => c.leagueId === leagueId);
}

export function getClubsByCountry(countryId: string): WorldClub[] {
  return WORLD_CLUBS.filter((c) => c.countryId === countryId);
}

export function getWorldClubById(id: string): WorldClub {
  return WORLD_CLUBS.find((c) => c.id === id) ?? WORLD_CLUBS[0];
}

export interface DomesticCupDef {
  id: import('../types/career').DomesticCupId;
  countryId: string;
  code: string;
  nameAr: string;
  officialName: string;
  finalVenueAr: string;
  venueAr: string;
  prizeMoneyWinner: number;
  participantsSummaryAr: string;
  transfermarktUrl: string;
}

export const ENGLISH_DOMESTIC_CUPS: DomesticCupDef[] = [
  {
    id: 'en-fa-cup',
    countryId: 'england',
    code: 'FAC',
    nameAr: 'كأس الاتحاد الإنجليزي (FA Cup)',
    officialName: 'The Emirates FA Cup',
    finalVenueAr: 'ملعب ويمبلي — لندن',
    venueAr: 'النهائي على ملعب ويمبلي — لندن',
    prizeMoneyWinner: 2_500_000,
    participantsSummaryAr: 'بطولة خروج المغلوب الأعرق عالمياً بمشاركة جميع درجات الهرم الإنجليزي (GB1–GB4).',
    transfermarktUrl: 'https://www.transfermarkt.fr/fa-cup/startseite/pokalwettbewerb/FAC',
  },
  {
    id: 'en-efl-cup',
    countryId: 'england',
    code: 'CGB',
    nameAr: 'كأس الرابطة الإنجليزية (EFL Cup)',
    officialName: 'Carabao Cup (EFL Cup)',
    finalVenueAr: 'ملعب ويمبلي — لندن',
    venueAr: 'النهائي على ملعب ويمبلي — لندن',
    prizeMoneyWinner: 1_200_000,
    participantsSummaryAr: 'كأس أندية الدوري الإنجليزي المحترفة عبر 4 درجات (Premier League إلى League Two).',
    transfermarktUrl: 'https://www.transfermarkt.fr/efl-cup/startseite/pokalwettbewerb/CGB',
  },
];

export const MOROCCAN_DOMESTIC_CUPS: DomesticCupDef[] = [
  {
    id: 'ma-coupe-du-trone',
    countryId: 'morocco',
    code: 'MARP',
    nameAr: 'كأس العرش المغربي (Coupe du Trône)',
    officialName: 'Coupe du Trône — FRMF',
    finalVenueAr: 'المركب الرياضي الأمير مولاي عبد الله — الرباط',
    venueAr: 'النهائي بالمركب الرياضي الأمير مولاي عبد الله — الرباط',
    prizeMoneyWinner: 1_600_000,
    participantsSummaryAr: 'الكأس الفضية الغالية بنظام خروج المغلوب بمشاركة أندية البطولة الاحترافية إنوي 1 و2 (MAR1–MAR2).',
    transfermarktUrl: 'https://www.transfermarkt.fr/coupe-du-trone/startseite/pokalwettbewerb/MARP',
  },
];

export const DOMESTIC_CUPS_CATALOG: DomesticCupDef[] = [
  ...ENGLISH_DOMESTIC_CUPS,
  ...MOROCCAN_DOMESTIC_CUPS,
{"id": "de-dfb-pokal", "countryId": "germany", "code": "DFB", "nameAr": "كأس ألمانيا", "officialName": "DFB-Pokal", "finalVenueAr": "ملعب النهائي — يحدد لاحقاً", "venueAr": "ملعب النهائي — يحدد لاحقاً", "prizeMoneyWinner": 0, "participantsSummaryAr": "صيغة محاكاة: جميع أندية الدولة المتاحة في قاعدة اللعبة، خروج مغلوب بمباراة واحدة؛ ليست الصيغة الرسمية.", "transfermarktUrl": ""},
{"id": "es-copa-del-rey", "countryId": "spain", "code": "CDR", "nameAr": "كأس ملك إسبانيا", "officialName": "Copa del Rey", "finalVenueAr": "ملعب النهائي — يحدد لاحقاً", "venueAr": "ملعب النهائي — يحدد لاحقاً", "prizeMoneyWinner": 0, "participantsSummaryAr": "صيغة محاكاة: جميع أندية الدولة المتاحة في قاعدة اللعبة، خروج مغلوب بمباراة واحدة؛ ليست الصيغة الرسمية.", "transfermarktUrl": ""},
{"id": "it-coppa-italia", "countryId": "italy", "code": "CIT", "nameAr": "كأس إيطاليا", "officialName": "Coppa Italia", "finalVenueAr": "ملعب النهائي — يحدد لاحقاً", "venueAr": "ملعب النهائي — يحدد لاحقاً", "prizeMoneyWinner": 0, "participantsSummaryAr": "صيغة محاكاة: جميع أندية الدولة المتاحة في قاعدة اللعبة، خروج مغلوب بمباراة واحدة؛ ليست الصيغة الرسمية.", "transfermarktUrl": ""},
{"id": "fr-coupe-de-france", "countryId": "france", "code": "CDF", "nameAr": "كأس فرنسا", "officialName": "Coupe de France", "finalVenueAr": "ملعب النهائي — يحدد لاحقاً", "venueAr": "ملعب النهائي — يحدد لاحقاً", "prizeMoneyWinner": 0, "participantsSummaryAr": "صيغة محاكاة: جميع أندية الدولة المتاحة في قاعدة اللعبة، خروج مغلوب بمباراة واحدة؛ ليست الصيغة الرسمية.", "transfermarktUrl": ""},
{"id": "pt-taca", "countryId": "portugal", "code": "TDP", "nameAr": "كأس البرتغال", "officialName": "Taça de Portugal", "finalVenueAr": "ملعب النهائي — يحدد لاحقاً", "venueAr": "ملعب النهائي — يحدد لاحقاً", "prizeMoneyWinner": 0, "participantsSummaryAr": "صيغة محاكاة: جميع أندية الدولة المتاحة في قاعدة اللعبة، خروج مغلوب بمباراة واحدة؛ ليست الصيغة الرسمية.", "transfermarktUrl": ""},
{"id": "be-cup", "countryId": "belgium", "code": "BEC", "nameAr": "كأس بلجيكا", "officialName": "Belgian Cup", "finalVenueAr": "ملعب النهائي — يحدد لاحقاً", "venueAr": "ملعب النهائي — يحدد لاحقاً", "prizeMoneyWinner": 0, "participantsSummaryAr": "صيغة محاكاة: جميع أندية الدولة المتاحة في قاعدة اللعبة، خروج مغلوب بمباراة واحدة؛ ليست الصيغة الرسمية.", "transfermarktUrl": ""},
{"id": "nl-knvb", "countryId": "netherlands", "code": "KNV", "nameAr": "كأس هولندا", "officialName": "KNVB Beker", "finalVenueAr": "ملعب النهائي — يحدد لاحقاً", "venueAr": "ملعب النهائي — يحدد لاحقاً", "prizeMoneyWinner": 0, "participantsSummaryAr": "صيغة محاكاة: جميع أندية الدولة المتاحة في قاعدة اللعبة، خروج مغلوب بمباراة واحدة؛ ليست الصيغة الرسمية.", "transfermarktUrl": ""},
{"id": "tr-cup", "countryId": "turkey", "code": "TRC", "nameAr": "كأس تركيا", "officialName": "Türkiye Kupası", "finalVenueAr": "ملعب النهائي — يحدد لاحقاً", "venueAr": "ملعب النهائي — يحدد لاحقاً", "prizeMoneyWinner": 0, "participantsSummaryAr": "صيغة محاكاة: جميع أندية الدولة المتاحة في قاعدة اللعبة، خروج مغلوب بمباراة واحدة؛ ليست الصيغة الرسمية.", "transfermarktUrl": ""},
{"id": "gr-cup", "countryId": "greece", "code": "GRC", "nameAr": "كأس اليونان", "officialName": "Greek Cup", "finalVenueAr": "ملعب النهائي — يحدد لاحقاً", "venueAr": "ملعب النهائي — يحدد لاحقاً", "prizeMoneyWinner": 0, "participantsSummaryAr": "صيغة محاكاة: جميع أندية الدولة المتاحة في قاعدة اللعبة، خروج مغلوب بمباراة واحدة؛ ليست الصيغة الرسمية.", "transfermarktUrl": ""},
];

export function getDomesticCupDefsByCountry(countryId: string): DomesticCupDef[] {
  return DOMESTIC_CUPS_CATALOG.filter((c) => c.countryId === countryId);
}

export function toEngineClub(club: WorldClub): Club {
  return {
    id: club.id,
    name: club.name,
    shortName: club.shortName,
    division: club.tier,
    primaryColor: club.primaryColor,
    secondaryColor: club.secondaryColor,
    accentColor: club.accentColor,
    strength: club.strength,
    stadium: club.stadium,
  };
}

export const NATIONAL_TEAM_JOBS = [
  { id: 'nat-morocco', titleAr: 'منتخب المغرب (أسود الأطلس)', countryNameAr: 'المغرب', leagueNameAr: 'كأس إفريقيا وكأس العالم', reputationRequired: 65, salaryWeekly: 95_000 },
  { id: 'nat-spain', titleAr: 'منتخب إسبانيا (لا روخا)', countryNameAr: 'إسبانيا', leagueNameAr: 'يورو وكأس العالم', reputationRequired: 80, salaryWeekly: 140_000 },
  { id: 'nat-germany', titleAr: 'منتخب ألمانيا (المانشافت)', countryNameAr: 'ألمانيا', leagueNameAr: 'يورو وكأس العالم', reputationRequired: 82, salaryWeekly: 145_000 },
  { id: 'nat-france', titleAr: 'منتخب فرنسا (الديوك)', countryNameAr: 'فرنسا', leagueNameAr: 'يورو وكأس العالم', reputationRequired: 84, salaryWeekly: 150_000 },
  { id: 'nat-brazil', titleAr: 'منتخب البرازيل (السيليساو)', countryNameAr: 'البرازيل', leagueNameAr: 'كوبا أمريكا وكأس العالم', reputationRequired: 83, salaryWeekly: 145_000 },
  { id: 'nat-saudi', titleAr: 'منتخب السعودية (الأخضر)', countryNameAr: 'السعودية', leagueNameAr: 'كأس آسيا وكأس العالم', reputationRequired: 68, salaryWeekly: 130_000 },
  { id: 'nat-egypt', titleAr: 'منتخب مصر (الفراعنة)', countryNameAr: 'مصر', leagueNameAr: 'كأس إفريقيا وكأس العالم', reputationRequired: 64, salaryWeekly: 90_000 },
];

export const HISTORICAL_ERAS: Array<{
  id: '2026' | '2010' | '2006' | '1998' | '1970';
  year: string;
  titleAr: string;
  subtitleAr: string;
  varEnabled: boolean;
}> = [
  { id: '2026', year: '2026', titleAr: 'الموسم المعاصر 2026', subtitleAr: 'تكتيك الضغط العالي، تقنية VAR، وتحليلات xG وPPDA الحديثة.', varEnabled: true },
  { id: '2010', year: '2010', titleAr: 'حقبة الاستحواذ 2010', subtitleAr: 'ذروة التيكي تاكا وبناء اللعب القصير والكلاسيكو التاريخي.', varEnabled: false },
  { id: '2006', year: '2006', titleAr: 'عصر النجوم والأساطير 2006', subtitleAr: 'أيقونات الوسط الكلاسيكي والمهارة الفردية في الملاعب العالمية.', varEnabled: false },
  { id: '1998', year: '1998', titleAr: 'حقبة الألفية 1998', subtitleAr: 'كرة القدم السريعة بـ 4-4-2 والانتقالات التاريخية الكبرى.', varEnabled: false },
  { id: '1970', year: '1970', titleAr: 'المدارس الكلاسيكية 1970', subtitleAr: 'الكرة الشاملة وبداية الثورات التكتيكية الخالدة.', varEnabled: false },
];

export const DATA_SOURCES_CATALOG: Array<{
  name: string;
  typeAr: string;
  usageAr: string;
  quality: 'VERIFIED' | 'ESTIMATED' | 'HISTORICAL';
}> = [
  { name: 'API-Football v3', typeAr: 'الدوريات والأندية واللاعبون والجدول', usageAr: 'الاستيراد الأساسي وتغطية الاتحادات', quality: 'VERIFIED' },
  { name: 'Sportmonks', typeAr: 'بيانات وإحصائيات متقدمة', usageAr: 'مصدر مكمل للبطولات العالمية', quality: 'VERIFIED' },
  { name: 'StatsBomb Open Data', typeAr: 'أحداث المباريات xG وPPDA', usageAr: 'معايرة محرك المباريات التكتيكي', quality: 'VERIFIED' },
  { name: 'Transfermarkt / Capology', typeAr: 'القيم السوقية والعقود والرواتب', usageAr: 'تقدير الاقتصاد وسوق الانتقالات', quality: 'ESTIMATED' },
  { name: 'FIFA Legal & IFAB', typeAr: 'قوانين اللعب والتسجيل والانتقالات', usageAr: 'ضبط قواعد المسابقات والدرجات', quality: 'VERIFIED' },
  { name: 'RSSSF & WorldFootball', typeAr: 'الأرشيف التاريخي والحقب', usageAr: 'المواسم الكلاسيكية وسجل الأبطال', quality: 'HISTORICAL' },
];

export const WEEKLY_TRAINING_SCHEDULE: Array<{
  dayAr: string;
  morningAr: string;
  afternoonAr: string;
  intensity: 'منخفض' | 'متوسط' | 'عالٍ' | 'مباراة';
}> = [
  { dayAr: 'الاثنين', morningAr: 'استشفاء وتأهيل', afternoonAr: 'تحليل فيديو للمنافس', intensity: 'منخفض' },
  { dayAr: 'الثلاثاء', morningAr: 'لياقة بدنية وقوة', afternoonAr: 'تمرير واستحواذ', intensity: 'متوسط' },
  { dayAr: 'الأربعاء', morningAr: 'تنظيم دفاعي', afternoonAr: 'ضغط عالٍ وتحولات', intensity: 'عالٍ' },
  { dayAr: 'الخميس', morningAr: 'تحركات هجومية وإنهاء', afternoonAr: 'مباراة تدريبية مصغرة', intensity: 'عالٍ' },
  { dayAr: 'الجمعة', morningAr: 'كرات ثابتة وركنيات', afternoonAr: 'تحضير تكتيكي خفيف', intensity: 'منخفض' },
  { dayAr: 'السبت', morningAr: 'تركيز ذهني وراحة', afternoonAr: 'المباراة الرسمية', intensity: 'مباراة' },
  { dayAr: 'الأحد', morningAr: 'راحة شاملة', afternoonAr: 'إجازة عائلية للاعبين', intensity: 'منخفض' },
];

export interface PlayerDetailedAttributes {
  technical: Array<{ labelAr: string; value: number }>;
  physical: Array<{ labelAr: string; value: number }>;
  mental: Array<{ labelAr: string; value: number }>;
}

export function computePlayerDetailedAttrs(player: SquadPlayer): PlayerDetailedAttributes {
  const a = individualAttributes(player);
  const item = (labelAr:string,value:number) => ({labelAr,value});
  return {
    technical:[item('التسديد (Finishing)',a.finishing),item('التمرير (Passing)',a.passing),item('المراوغة (Dribbling)',a.dribbling),item('اللمسة الأولى',a.firstTouch),item('الافتكاك',a.tackling),item('العرضيات',a.crossing), ...(player.role==='GK'?[item('رد الفعل',a.reflexes),item('الإمساك بالكرة',a.handling)]:[])],
    physical:[item('السرعة',a.pace),item('التحمل',a.endurance),item('القوة',a.strength),item('الرشاقة',a.agility),item('الاستشفاء',a.recovery)],
    mental:[item('اتخاذ القرار',a.decisions),item('الرؤية',a.vision),item('الهدوء',a.composure),item('الانضباط',a.discipline),item('القيادة',a.leadership),item('التمركز',a.positioning)]
  };
}

export function computeMarketValueEstimate(
  baseValueEuro: number,
  age: number,
  ca: number,
  pa: number,
  contractYears: number
): number {
  const ageFactor = age <= 22 ? 1.28 : age <= 26 ? 1.15 : age <= 30 ? 0.96 : age <= 33 ? 0.68 : 0.42;
  const abilityFactor = Math.max(0.4, (ca * 0.65 + pa * 0.35) / 78);
  const contractFactor = 0.72 + Math.min(5, Math.max(1, contractYears)) * 0.09;
  return Math.round((baseValueEuro * ageFactor * abilityFactor * contractFactor) / 50_000) * 50_000;
}

