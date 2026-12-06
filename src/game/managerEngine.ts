import {activateCanonicalQualification} from './worldCareerEngine';
import type {CareerQualificationAssignment} from './uefaQualificationRuntime';
import type {EntryEvidence} from './uefaCareerAdmission';
import {worldEuropeanCalendar} from './worldEuropeanCalendar';
import { CONFEDERATIONS, FIFA_ASSOCIATIONS } from '../data/global/governance';
import { CLUB_REFERENCES } from '../data/global/clubs';
import { REFERENCE_MEMBERSHIPS } from '../data/global/clubMemberships';
import { COMPETITION_REFERENCES } from '../data/global/competitions';
import { UEFA_2026_INVENTORY } from '../data/global/uefa2026Participants';
import {generatedMatchOfficial,generatedTransferRepresentation} from '../data/global/careerOfficials';
import { hasVerifiedDuplicate } from '../data/global/playerIdentity';
import { CAREER_STORAGE_KEY, unwrapCareerStorage } from '../lib/careerSync';
import {worldDomesticCalendar} from './worldDomesticCalendar';
import {advanceDomesticBracket,simulateDomesticOpponent,projectDomesticCup,adoptLegacyDomesticCup,domesticTwoLeg,domesticWorldId,createDomesticEditions,initialDomesticEditions} from './unifiedDomesticCup';
import {worldExtraCompetitions} from "./worldExtraCompetitions";
import {archiveCompetitionSeason,validateCompetitionHistory} from "./competitionHistory";
import {recordSimulatedCompetitionDetails} from "./competitionMatchDetails";
import { recordCompetitionDetail, archiveCompetitionStatistics, validateCompetitionStatistics } from "./competitionStatistics";
import { settleCompetitionFinance } from "./competitionFinance";
import { advanceWorldSimulation } from "./worldSimulationEngine";
import { combinedWorldCalendar } from "./combinedWorldCalendar";
import { validatePromotionSnapshot } from "../lib/cloudRows";
import { europeanTitleHolders } from "./championsCareerEngine";
import { seasonSuperCup } from "./superCupCareer";
import { orderCupEntrants, usesExtraTime, twoLegStage, aggregateScore } from './domesticCupRules';
import { leaguePlan, leagueRules, rankLeague, type LeagueRules } from './leagueRulesEngine';
import { persistCalendarSchedule, advanceCalendar, addDays, leagueDate, weekday, nextCalendarEvent, cupDate, seasonReady, advanceEuropeanWorld, currentCalendarDate, worldSeasonCompletionDate } from "./unifiedCalendarEngine";
import { travelPlan, travelRecord } from "./travelCalendarEngine";
import { afterMatchFitness, medicalStaffLevel, matchReadiness } from "./medicalEngine";
import { trainingAbility, rollPlayerLifecycle, progressPlayer, individualAttributes } from './playerEngine';
import { validateCanonicalCareerSnapshot, syncCanonicalLeagueResults, worldLeaguePolicy, worldLeagueRoundDate, initialEuropeWorldCareer, hasCanonicalEuropeMembership, canManageEuropeClub, isEuropeCareerLeaguePlayable, initialWorldCareer, finishWorldSeason, clubsInWorldLeague, normalizeCareerResults, careerLeagueClubs, worldClubBudget, worldLeagueResults, validateWorldCareer } from './worldCareerEngine';
import { repairSavedTactics, ensureAdvancedTactics, getFormationMeta } from './tacticsAndDevEngine';
import { professionalCareer, trackProfessionalCareer, isUnemployed, endEmployment, reviewEmployment } from './professionalCareer';
import {
  BankTransaction,
  CoachBackground,
  CoachLicense,
  CoachPhilosophy,
  CoachRoleType,
  CupStageIndex,
  CupTie,
  DailySchedule,
  DetailedMatchStats,
  DomesticCupId,
  DomesticCupState,
  ExperienceSettings,
  Fixture,
  HistoricalEraId,
  InGameClock,
  InboxMessage,
  JobOffer,
  LeagueRow,
  ManagerCareerState,
  MatchEvent,
  MatchSummary,
  MatchXGPoint,
  NewsItem,
  PlayerProfile,
  PressQuestion,
  SeasonRecap,
  SquadPlayer,
  StaffState,
  TacticalSetup,
  TopScorerRow,
  TrainingDrillDef,
  TransferDealType,
  TrophyRecord,
} from '../types/career';
import {
  GLOBAL_TRANSFER_TARGETS,
  NATIONAL_TEAM_JOBS,
  TRAINING_DRILLS,
  WORLD_CLUBS,
  WORLD_LEAGUES,
  generateClubSquad,
  getClubsByCountry,
  getClubsByLeague,
  getCountryById,
  getDomesticCupDefsByCountry,
  getLeagueById,
  getWorldClubById,
} from '../data/worldDatabase';
import {
  advanceDevelopmentAfterRound,
  applyAdvancedTacticsPatch,
  computeAdvancedTacticalBonuses,
} from './tacticsAndDevEngine';

export const MANAGER_STORAGE_KEY = CAREER_STORAGE_KEY;

export const DEFAULT_DAILY_SCHEDULE: DailySchedule = {
  sleep: 8,
  training: 5,
  tactics: 2,
  education: 2,
  family: 3,
  rest: 4,
};

export const DEFAULT_EXPERIENCE_SETTINGS: ExperienceSettings = {
  realismLevel: 'realistic',
  hideExactAttributes: false,
  enableTaxes: true,
  autoSave: true,
  manualTraining: true,
  theme: 'dark',
};

export const DAY_NAMES_AR = [
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
  'الأحد',
] as const;

export const DEFAULT_CLOCK: InGameClock = {
  dayIndex: 0,
  hour: 8,
  weatherAr: 'صحو معتدل',
  tempC: 22,
  completedSlots: [],
};

export interface DailyTimelineSlot {
  id: string;
  hour: number;
  timeLabel: string;
  titleAr: string;
  categoryAr: string;
  effectAr: string;
}

export const DAILY_TIMELINE_SLOTS: DailyTimelineSlot[] = [
  {
    id: 'slot-07',
    hour: 7,
    timeLabel: '07:00',
    titleAr: 'فطور ورياضة صباحية خفيفة',
    categoryAr: 'لياقة شخصية',
    effectAr: '+3% طاقة وتركيز',
  },
  {
    id: 'slot-09',
    hour: 9,
    timeLabel: '09:00',
    titleAr: 'الوصول لمركز التدريب وفحص التقارير الطبية',
    categoryAr: 'طاقم طبي',
    effectAr: '+3% لياقة للفريق',
  },
  {
    id: 'slot-10',
    hour: 10,
    timeLabel: '10:00',
    titleAr: 'التدريب الصباحي الميداني (الضغط والانتشار)',
    categoryAr: 'تدريب ميداني',
    effectAr: '+2% جاهزية فنية',
  },
  {
    id: 'slot-12',
    hour: 12,
    timeLabel: '12:00',
    titleAr: 'اجتماع إداري مع المدير الرياضي',
    categoryAr: 'الإدارة',
    effectAr: '+2% ثقة الإدارة',
  },
  {
    id: 'slot-14',
    hour: 14,
    timeLabel: '14:00',
    titleAr: 'جلسة تحليل الفيديو وتكتيك الخصم القادم',
    categoryAr: 'تحليل فيديو',
    effectAr: '+1 تحليل تكتيكي',
  },
  {
    id: 'slot-15',
    hour: 15,
    timeLabel: '15:00',
    titleAr: 'التدريب المسائي والمحادثات الفردية',
    categoryAr: 'غرفة الملابس',
    effectAr: '+3% روح المجموعة',
  },
  {
    id: 'slot-16',
    hour: 16,
    timeLabel: '16:30',
    titleAr: 'مؤتمر صحفي ولقاء إعلامي قصير',
    categoryAr: 'الإعلام',
    effectAr: '+2% تقييم إعلامي',
  },
  {
    id: 'slot-18',
    hour: 18,
    timeLabel: '18:00',
    titleAr: 'مراجعة تقارير الكشافة والأكاديمية',
    categoryAr: 'كشافة',
    effectAr: '-4% ضغط نفسي',
  },
  {
    id: 'slot-21',
    hour: 21,
    timeLabel: '21:00',
    titleAr: 'عشاء عائلي ووقت خاص للراحة',
    categoryAr: 'حياة شخصية',
    effectAr: '+5% سعادة العائلة · +4% طاقة',
  },
];

export function generateInboxForRound(
  round: number,
  clubName: string,
  squad: SquadPlayer[],
  nextOppName: string
): InboxMessage[] {
  const mostTired = [...squad].sort((a, b) => a.stamina - b.stamina)[0];
  const topStar = [...squad].sort((a, b) => b.ca - a.ca)[0];

  return [
    {
      id: `inbox-med-r${round}`,
      time: '08:25',
      senderAr: 'د. طارق المنصوري',
      roleAr: 'طبيب الفريق الأول',
      subjectAr: `تقرير الجاهزية البدنية: ${mostTired ? mostTired.name : 'الفريق'}`,
      bodyAr: mostTired
        ? `اللاعب ${mostTired.name} يظهر علامات إجهاد بدني (لياقة ${mostTired.stamina}%) قبل مواجهة ${nextOppName}. أوصي ببرنامج استشفاء طبي خاص اليوم لتجنب خطر الإصابة العضلية.`
        : `التشكيلة في حالة بدنية جيدة قبل مواجهة ${nextOppName}.`,
      category: 'urgent',
      read: false,
      actionType: 'medical_rest',
      expiresHours: 12,
    },
    {
      id: `inbox-sd-r${round}`,
      time: '08:10',
      senderAr: 'المدير الرياضي',
      roleAr: `إدارة ${clubName}`,
      subjectAr: `مراجعة مشروع ${clubName} وموقف ${topStar ? topStar.name : 'النجوم'}`,
      bodyAr: `تلقى النادي استفسارات من أندية منافسة حول ${topStar ? topStar.name : 'ركائز الفريق'}. هل نؤكد تمسكنا الكامل بالمشروع الرياضي الحالي أمام مجلس الإدارة؟`,
      category: 'decision',
      read: false,
      actionType: 'board_meeting',
      expiresHours: 24,
    },
    {
      id: `inbox-scout-r${round}`,
      time: '07:50',
      senderAr: 'رئيس شبكة الكشافة',
      roleAr: 'قسم الاستكشاف العالمي',
      subjectAr: 'تحديث قائمة المواهب المختصرة للجولة',
      bodyAr: `رصد كشافونا 3 مواهب صاعدة بأسعار مناسبة في أوروبا وأمريكا وإفريقيا تناسب أسلوبك التكتيكي. هل ترغب في اعتماد التقرير لتعزيز مهارات التفاوض؟`,
      category: 'decision',
      read: false,
      actionType: 'scout_shortlist',
    },
    {
      id: `inbox-media-r${round}`,
      time: '07:15',
      senderAr: 'المنسق الإعلامي',
      roleAr: 'المكتب الإعلامي للنادي',
      subjectAr: `طلب حوار تلفزيوني قبل مباراة ${nextOppName}`,
      bodyAr: `قناة رياضية كبرى تطلب حواراً سريعاً مدته 10 دقائق للحديث عن تحضيرات ${clubName} وفلسفتك الفنية. قبول الحوار سيعزز صورتك الإعلامية.`,
      category: 'info',
      read: false,
      actionType: 'press_accept',
    },
    {
      id: `inbox-priv-r${round}`,
      time: '07:00',
      senderAr: 'مستشارك المالي والعائلي',
      roleAr: 'رسالة خاصة',
      subjectAr: 'تذكير بالتوازن الشخصي وكشف الحساب',
      bodyAr: `تذكير ودي بالحفاظ على توازن جدولك اليومي ومراجعة كشف الحساب البنكي الشخصي بعد كل جولة، فاستقرارك النفسي ينعكس مباشرة على قراراتك في الملعب.`,
      category: 'private',
      read: false,
    },
  ];
}

export interface NewManagerConfig {
  firstName: string;
  lastName: string;
  age: number;
  nationality: string;
  background: CoachBackground;
  license: CoachLicense;
  philosophy: CoachPhilosophy;
  clubId: string;
  eraId?: HistoricalEraId;
  coachRoleAr?: CoachRoleType;
  tactics?: Partial<TacticalSetup>;
}

export const HANSI_FLICK_PRESET: Omit<NewManagerConfig, 'clubId'> = {
  firstName: 'هانزي',
  lastName: 'فليك',
  age: 60,
  nationality: 'ألمانيا',
  background: 'مدرب محترف — نموذج فليك',
  license: 'UEFA Pro / عالمية',
  philosophy: 'ضغط عالٍ وهجوم شامل (نموذج فليك)',
  tactics: {
    formation: '4-2-3-1',
    mentality: 'attacking',
    pressing: 'high',
    defensiveLine: 'high',
    tempo: 'fast',
    buildUp: 'short',
  },
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function prependNews(existing: NewsItem[], item: NewsItem): NewsItem[] {
  return [item, ...existing].slice(0, 10);
}

function seededRandom(seed: number): () => number {
  let s = (seed >>> 0) || 1234567;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };
}

export function formatMoneyAr(amount: number): string {
  const abs = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}${(abs / 1_000_000).toFixed(1)} م€`;
  }
  if (abs >= 1_000) {
    return `${sign}${Math.round(abs / 1_000)} ألف€`;
  }
  return `${sign}${Math.round(abs)} €`;
}

export function computeSquadOverall(squad: SquadPlayer[]): number {
  const starters = squad.filter((p) => p.isStarter);
  const group = starters.length >= 6 ? starters : squad;
  if (group.length === 0) return 70;
  const total = group.reduce((acc, p) => acc + p.ca, 0);
  return Math.round(total / group.length);
}

export function computeAverageStamina(squad: SquadPlayer[]): number {
  const starters = squad.filter((p) => p.isStarter);
  const group = starters.length > 0 ? starters : squad;
  if (group.length === 0) return 85;
  return Math.round(group.reduce((acc, p) => acc + matchReadiness(p), 0) / group.length);
}

export function generateLeagueSchedule(clubIds: string[],rules?:LeagueRules): Fixture[] {
  if(clubIds.length<2) return [];
  const counts = new Map<number,number>();
  return leaguePlan(clubIds,rules??leagueRules('')).fixtures.map(f=>{
    const index=counts.get(f.round)??0;counts.set(f.round,index+1);
    return {id:`r${f.round}-m${index}`,round:f.round,homeClubId:f.home,awayClubId:f.away,played:false,homeGoals:null,awayGoals:null};
  });
}

export function sortLeagueTable(rows: LeagueRow[], countryId='', fixtures: Fixture[]=[], rules?:LeagueRules): LeagueRow[] {
  const results=fixtures.flatMap(f=>f.played&&f.homeGoals!==null&&f.awayGoals!==null?[{round:f.round,home:f.homeClubId,away:f.awayClubId,homeGoals:f.homeGoals,awayGoals:f.awayGoals}]:[]);
  return rankLeague(rows.map(r=>({id:r.clubId,points:r.points,gf:r.goalsFor,ga:r.goalsAgainst,row:r})),results,rules??leagueRules(countryId)).map(r=>r.row);
}

function buildInitialTable(leagueId: string, world?: ManagerCareerState["worldCareer"]): LeagueRow[] {
  return careerLeagueClubs(world, leagueId).map((club) => ({
    clubId: club.id,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    points: 0,
    form: [],
  }));
}

function buildInitialTopScorers(leagueId: string, userClubId: string, userSquad: SquadPlayer[], world?: ManagerCareerState["worldCareer"]): TopScorerRow[] {
  const rows: TopScorerRow[] = [];
  const clubs = careerLeagueClubs(world, leagueId);
  for (const club of clubs) {
    if (club.id === userClubId) {
      const attackers = userSquad
        .filter((p) => p.role === 'FWD' || p.role === 'MID')
        .sort((a, b) => b.ca - a.ca)
        .slice(0, 2);
      attackers.forEach((p) => {
        rows.push({
          id: p.id,
          name: p.name,
          clubId: club.id,
          goals: 0,
          assists: 0,
          isUserClub: true,
        });
      });
    } else {
      const star = club.starPlayers.find((s) => s.role === 'FWD') ?? club.starPlayers[0];
      rows.push({
        id: `${club.id}-scorer`,
        name: star ? star.name : `مهاجم ${club.shortName}`,
        clubId: club.id,
        goals: 0,
        assists: 0,
        isUserClub: false,
      });
    }
  }
  return rows.slice(0, 24);
}

function buildTransferMarketForClub(_clubId: string, squad: SquadPlayer[]) {
  const ownedNames = new Set(squad.map((p) => p.name));
  return GLOBAL_TRANSFER_TARGETS.filter((t) => !ownedNames.has(t.name) && !hasVerifiedDuplicate(squad,t)).slice(0, 25);
}

export function buildJobOffers(reputation: number, currentClubId: string, world?:ManagerCareerState['worldCareer']): JobOffer[] {
  const offers: JobOffer[] = [];

  // Club offers across continents matched to reputation
  const candidates = WORLD_CLUBS.filter((c) => c.id !== currentClubId && (!hasCanonicalEuropeMembership(world)||canManageEuropeClub(world!,c.id)))
    .filter((c) => {
      const minRep = Math.max(25, c.strength - 18);
      return reputation + 16 >= minRep;
    })
    .sort((a, b) => Math.abs(a.strength - (reputation + 6)) - Math.abs(b.strength - (reputation + 6)));

  // Pick a diverse set of up to 4 clubs
  const seenCountries = new Set<string>();
  for (const club of candidates) {
    if (offers.length >= 4) break;
    if (seenCountries.has(club.countryId) && candidates.length > 6) continue;
    seenCountries.add(club.countryId);
    const league = getLeagueById(world?.membership[club.id]??club.leagueId);
    const country = getCountryById(club.countryId);
    offers.push({
      id: `job-${club.id}`,
      type: 'club',
      clubId: club.id,
      titleAr: club.name,
      countryNameAr: country.nameAr,
      leagueNameAr: `${league.nameAr} (${league.tierLabelAr})`,
      reputationRequired: Math.max(25, club.strength - 16),
      salaryWeekly: Math.round(club.strength * 1_100),
      transferBudget: club.transferBudget,
      objectiveAr: club.boardObjectiveAr,
    });
  }

  // Add 2 National Team opportunities
  NATIONAL_TEAM_JOBS.slice(0, 2).forEach((nat) => {
    offers.push({
      id: nat.id,
      type: 'national',
      titleAr: nat.titleAr,
      countryNameAr: nat.countryNameAr,
      leagueNameAr: nat.leagueNameAr,
      reputationRequired: nat.reputationRequired,
      salaryWeekly: nat.salaryWeekly,
      transferBudget: 0,
      objectiveAr: 'قيادة المنتخب نحو التتويج القاري والمونديالي',
    });
  });

  return offers;
}

export function generatePressQuestion(round: number, clubName: string, lastOutcome?: 'V' | 'N' | 'D'): PressQuestion {
  const templates: Array<{
    journalistAr: string;
    outletAr: string;
    questionAr: string;
    options: PressQuestion['options'];
  }> = [
    {
      journalistAr: 'طارق المنصوري',
      outletAr: 'صحيفة الميدان الرياضي',
      questionAr:
        lastOutcome === 'V'
          ? `فوز لافت مع ${clubName} بأداء هجومي قوي! هل نرى بصمة الضغط العالي ومصيدة التسلل تتضح أكثر في المباريات القادمة؟`
          : lastOutcome === 'D'
            ? `الجماهير قلقة بعد الخسارة الأخيرة مع ${clubName}. هل ستغير خطتك التكتيكية أم ستتمسك بفلسفتك؟`
            : `الأنظار تتجه نحو ${clubName} في الجولة ${round}. ما رسالتك لغرفة الملابس والجماهير قبل اللقاء القادم؟`,
      options: [
        {
          labelAr: 'نلعب بشجاعة وهوية واضحة — أثق تماماً في لاعبي الفريق.',
          toneAr: 'ثقة وحماية اللاعبين (أسلوب فليك)',
          moraleDelta: 6,
          boardDelta: 3,
          mediaDelta: 4,
          stressDelta: -2,
          headlineAr: `المدرب يؤكد ثقته المطلقة في مجموعة ${clubName} ويعد بكرة قدم هجومية.`,
        },
        {
          labelAr: 'المعايير هنا عالية جداً، ويجب على الجميع مضاعفة المجهود في التدريبات.',
          toneAr: 'صرامة وانضباط تكتيكي',
          moraleDelta: -1,
          boardDelta: 6,
          mediaDelta: 3,
          stressDelta: 2,
          headlineAr: `رسالة صارمة من مدرب ${clubName} تطالب بالانضباط الكامل قبل الجولة ${round}.`,
        },
        {
          labelAr: 'نعمل خطوة بخطوة وهدفنا إسعاد الجماهير بتحقيق أهداف مجلس الإدارة.',
          toneAr: 'هدوء ودبلوماسية',
          moraleDelta: 3,
          boardDelta: 5,
          mediaDelta: 2,
          stressDelta: -3,
          headlineAr: `تصريحات متزنة من مدرب ${clubName} تلقى استحسان الإدارة والصحافة.`,
        },
      ],
    },
    {
      journalistAr: 'سارة بنجلون',
      outletAr: 'شبكة الكرة العالمية',
      questionAr: `بخصوص سوق الانتقالات وأكاديمية الشباب في ${clubName}، هل تفضل الاعتماد على المواهب الشابة أم إبرام صفقات كبرى؟`,
      options: [
        {
          labelAr: 'أكاديمية النادي كنز حقيقي وسنمنح الشباب فرصتهم إلى جانب النجوم.',
          toneAr: 'تطوير المواهب (لاماسيا / الشباب)',
          moraleDelta: 5,
          boardDelta: 5,
          mediaDelta: 5,
          stressDelta: -1,
          headlineAr: `إشادة واسعة برؤية مدرب ${clubName} في دمج مواهب الأكاديمية بالفريق الأول.`,
        },
        {
          labelAr: 'نراقب السوق بدقة، وإذا توفرت صفقة تصنع الفارق سنتحرك فوراً.',
          toneAr: 'طموح في الميركاتو',
          moraleDelta: 2,
          boardDelta: 2,
          mediaDelta: 6,
          stressDelta: 1,
          headlineAr: `مدرب ${clubName} يلمح لتحركات قوية في سوق الانتقالات القادم.`,
        },
        {
          labelAr: 'تركيزي الكامل الآن على المجموعة الحالية وتحقيق النقاط الثلاث.',
          toneAr: 'تركيز ميداني',
          moraleDelta: 4,
          boardDelta: 4,
          mediaDelta: 1,
          stressDelta: -2,
          headlineAr: `مدرب ${clubName} يغلق ملف الانتقالات مؤقتاً ويركز على الميدان.`,
        },
      ],
    },
  ];

  const picked = templates[round % templates.length];
  return {
    id: `press-r${round}`,
    journalistAr: picked.journalistAr,
    outletAr: picked.outletAr,
    questionAr: picked.questionAr,
    answered: false,
    options: picked.options,
  };
}

export function createManagerCareer(config: NewManagerConfig): ManagerCareerState {
  const state = createManagerCareerBase(config);
  return {...state, professional: professionalCareer(state), ...(state.continentId === 'europe' ? {worldCareer: initialWorldCareer(state.season)} : {})};
}
// New application careers use one canonical set of domestic editions. The
// original constructor remains available for legacy import/regression fixtures.
/** Explicit activation with the complete admitted field; no invented initial entrants. */
export function startManagerQualification(state:ManagerCareerState,assignments:readonly (CareerQualificationAssignment&{entry:EntryEvidence})[],seed:string):ManagerCareerState{
 if(!state.worldCareer||state.fixtures.some(f=>f.played)||state.coach.careerMatches!==0)throw Error('Qualification must be activated before the first career match');
 const world=activateCanonicalQualification(state.worldCareer,assignments,seed);
 const old=currentCalendarDate(state),date=old<'2026-06-29'?old:'2026-06-29';
 return {...state,worldCareer:world,board:{...state.board,calendarSchedule:undefined,clock:{...(state.board.clock??DEFAULT_CLOCK),date,dayIndex:weekday(date),hour:8,completedSlots:[]}}};
}
export function createUnifiedManagerCareer(config:NewManagerConfig):ManagerCareerState{
 const profile=WORLD_CLUBS.find(c=>c.id===config.clubId);
 if(!profile)throw Error('لا يوجد ملف تشغيلي لهذا النادي بعد.');
 if(profile.continentId==='europe'&&(config.eraId??'2026')==='2026'){
  const world=initialEuropeWorldCareer();
  if(!canManageEuropeClub(world,profile.id))throw Error('هذا النادي أو مجموعته لا يملك جميع متطلبات المحاكاة بعد.');
  const state=createManagerCareerBase(config,world);
  const first=state.fixtures.find(f=>f.homeClubId===state.clubId||f.awayClubId===state.clubId);
  const start=worldLeagueRoundDate(world,state.leagueId,1,state.totalRounds)!;
  const date=addDays(start,-6);
  return {...state,currentRound:first?.round??1,board:{...state.board,clock:{...DEFAULT_CLOCK,date,dayIndex:weekday(date)}},worldCareer:world,professional:professionalCareer(state)};
 }
 const state=createManagerCareer(config);
 return state.worldCareer?{...state,worldCareer:{...state.worldCareer,domesticCupOverrides:initialDomesticEditions(state.season)}}:state;
}
// Real new-career club selection uses the same canonical membership as the
// fixtures and world table. Historical eras retain the legacy path.
export function setupCareerLeagueClubs(leagueId:string,eraId:HistoricalEraId='2026'){
 const league=WORLD_LEAGUES.find(l=>l.id===leagueId);
 if(!league)return [];
 if(league.continentId!=='europe'||eraId!=='2026')return getClubsByLeague(leagueId);
 const world=initialEuropeWorldCareer();
 return careerLeagueClubs(world,leagueId).filter(c=>canManageEuropeClub(world,c.id));
}
function createManagerCareerBase(config: NewManagerConfig, world?:ManagerCareerState['worldCareer']): ManagerCareerState {
  const club = getWorldClubById(config.clubId);
  const league = getLeagueById(world?.membership[club.id]??club.leagueId);
  const country = getCountryById(club.countryId);
  const squad = generateClubSquad(club);
  const leagueClubs = careerLeagueClubs(world,league.id);
  const fixtures = generateLeagueSchedule(leagueClubs.map((c) => c.id),worldLeaguePolicy(world,league.id)?.rules);
  const table = buildInitialTable(league.id,world);
  const topScorers = buildInitialTopScorers(league.id, club.id, squad,world);

  const isFlick = config.background === 'مدرب محترف — نموذج فليك';
  const isExPro = config.background === 'لاعب دولي سابق';
  const isYouth = config.background === 'مدرب أكاديمية شباب';

  const baseReputation = isFlick ? 84 : isExPro ? 64 : isYouth ? 52 : 38;
  const baseSalary = Math.round(club.strength * (isFlick ? 1_450 : 850));

  const attributes = isFlick
    ? {
        tacticalAnalysis: 89,
        leadership: 88,
        youthDevelopment: 86,
        manManagement: 90,
        negotiation: 76,
        pressingMastery: 94,
      }
    : isExPro
      ? {
          tacticalAnalysis: 70,
          leadership: 78,
          youthDevelopment: 66,
          manManagement: 76,
          negotiation: 68,
          pressingMastery: 68,
        }
      : isYouth
        ? {
            tacticalAnalysis: 72,
            leadership: 64,
            youthDevelopment: 84,
            manManagement: 72,
            negotiation: 58,
            pressingMastery: 70,
          }
        : {
            tacticalAnalysis: 65,
            leadership: 54,
            youthDevelopment: 72,
            manManagement: 52,
            negotiation: 42,
            pressingMastery: 58,
          };

  const defaultTactics: TacticalSetup = {
    formation: config.tactics?.formation ?? (isFlick ? '4-2-3-1' : '4-3-3'),
    mentality: config.tactics?.mentality ?? (isFlick ? 'attacking' : 'balanced'),
    pressing: config.tactics?.pressing ?? (isFlick ? 'high' : 'medium'),
    defensiveLine: config.tactics?.defensiveLine ?? (isFlick ? 'high' : 'standard'),
    tempo: config.tactics?.tempo ?? (isFlick ? 'fast' : 'normal'),
    buildUp: config.tactics?.buildUp ?? 'short',
  };

  const languages = Array.from(new Set(['العربية', country.languageAr, isFlick ? 'الألمانية' : 'الإنجليزية']));

  return {
    version: 2,
    season: 1,
    currentRound: 1,
    totalRounds: Math.max(0,...fixtures.map(f=>f.round)),
    continentId: club.continentId,
    countryId: club.countryId,
    leagueId: league.id,
    clubId: club.id,
    nationalTeamName: null,
    trainedThisRound: false,
    youthPromotedThisSeason: false,
    coach: {
      firstName: config.firstName.trim() || 'هانزي',
      lastName: config.lastName.trim() || 'فليك',
      age: clamp(Math.round(config.age || 36), 24, 72),
      nationality: config.nationality.trim() || 'المغرب',
      background: config.background,
      license: config.license,
      philosophy: config.philosophy,
      languages,
      reputation: baseReputation,
      attributes,
      salaryWeekly: baseSalary,
      careerMatches: 0,
      careerWins: 0,
      careerDraws: 0,
      careerLosses: 0,
      careerGoalsFor: 0,
      careerGoalsAgainst: 0,
      trophies: [],
    },
    tactics: defaultTactics,
    squad,
    board: {
      confidence: isFlick ? 80 : 72,
      fansApproval: isFlick ? 82 : 70,
      dressingRoomMorale: 78,
      transferBudget: club.transferBudget,
      wageBudgetWeekly: club.wageBudgetWeekly,
      trainingFacilityLevel: club.strength >= 84 ? 4 : club.strength >= 76 ? 3 : 2,
      youthAcademyLevel: club.id === 'es-barcelona' ? 5 : club.strength >= 82 ? 4 : 2,
      objectiveAr: club.boardObjectiveAr,
      targetMinRank: club.targetMinRank,
      budgetRequestedThisSeason: false,
      coachRoleAr: config.coachRoleAr ?? 'مدير فني شامل (First Team Manager)',
      eraId: config.eraId ?? '2026',
      seasonRevenueTickets: Math.round(club.strength * 240_000),
      seasonRevenueBroadcast: Math.round(club.strength * 420_000),
      seasonRevenueSponsors: Math.round(club.strength * 290_000),
      seasonTransferIncome: 0,
      seasonTransferSpend: 0,
      clock: { ...DEFAULT_CLOCK },
      inbox: generateInboxForRound(
        1,
        club.name,
        squad,
        getWorldClubById(
          fixtures.find((f) => f.round === 1 && (f.homeClubId === club.id || f.awayClubId === club.id))
            ?.homeClubId === club.id
            ? (fixtures.find((f) => f.round === 1 && f.homeClubId === club.id)?.awayClubId ?? club.id)
            : (fixtures.find((f) => f.round === 1 && f.awayClubId === club.id)?.homeClubId ?? club.id)
        ).name
      ),
      experienceSettings: { ...DEFAULT_EXPERIENCE_SETTINGS },
      xgHistory: [],
      ...(!hasCanonicalEuropeMembership(world)&&getDomesticCupDefsByCountry(club.countryId).length > 0
        ? { domesticCups: buildDomesticCupsForCountry(club.countryId, club.id, 1) }
        : {}),
    },
    staff: {
      assistantLevel: club.strength >= 84 ? 4 : 2,
      analystLevel: isFlick ? 4 : 2,
      fitnessLevel: club.strength >= 82 ? 3 : 2,
      scoutLevel: club.strength >= 82 ? 3 : 2,
      doctorLevel: club.strength >= 82 ? 3 : 2,
      physioLevel: club.strength >= 82 ? 3 : 1,
      medicalCenterLevel: club.strength >= 82 ? 3 : 1,
    },
    personalLife: {
      bankBalance: isFlick ? 3_500_000 : isExPro ? 1_200_000 : 120_000,
      housingTier: isFlick ? 2 : 1,
      carTier: isFlick ? 2 : 1,
      stress: 22,
      energy: 90,
      familyHappiness: 82,
      mediaRating: isFlick ? 78 : 60,
      dailySchedule: { ...DEFAULT_DAILY_SCHEDULE },
      sleepQuality: 84,
      health: 92,
      jobSatisfaction: 80,
      bankTransactions: [
        {
          id: 'tx-init-sign',
          labelAr: `مكافأة توقيع العقد مع ${club.name}`,
          amount: Math.round(baseSalary * 2),
          round: 1,
          type: 'income',
        },
        {
          id: 'tx-init-rent',
          labelAr: 'تجهيز السكن والمصاريف الشخصية الأولية',
          amount: -(isFlick ? 14_000 : 6_000),
          round: 1,
          type: 'expense',
        },
      ],
    },
    table,
    fixtures,
    topScorers,
    transferMarket: buildTransferMarketForClub(club.id, squad),
    jobOffers: buildJobOffers(baseReputation, club.id,world),
    news: [
      {
        id: 'welcome-1',
        round: 1,
        headline: `تعيين ${config.firstName.trim() || 'هانزي'} ${config.lastName.trim() || 'فليك'} مدرباً جديداً لنادي ${club.name} في ${league.nameAr}.`,
        category: 'إدارة',
      },
      {
        id: 'welcome-2',
        round: 1,
        headline: `هدف مجلس الإدارة هذا الموسم: ${club.boardObjectiveAr}.`,
        category: 'إعلام',
      },
    ],
    pressQuestion: generatePressQuestion(1, club.name),
    lastMatch: null,
    pendingSeasonRecap: null,
  };
}

export function getNextUserFixture(state: ManagerCareerState): Fixture | null {
  if(isUnemployed(state)) return null;
  return (
    state.fixtures.find(
      (f) =>
        !f.played &&
        f.round === state.currentRound &&
        (f.homeClubId === state.clubId || f.awayClubId === state.clubId)
    ) ?? null
  );
}

export function computeTacticalModifier(
  tactics: TacticalSetup,
  squad: SquadPlayer[],
  coach: ManagerCareerState['coach'],
  staff: StaffState
): { attackBonus: number; defenseBonus: number; possessionBonus: number } {
  const avgStamina = computeAverageStamina(squad);
  let attackBonus = 0;
  let defenseBonus = 0;
  let possessionBonus = 0;

  if (tactics.mentality === 'attacking') {
    attackBonus += 3.2;
    defenseBonus -= 1.2;
    possessionBonus += 3;
  } else if (tactics.mentality === 'defensive') {
    attackBonus -= 1.6;
    defenseBonus += 3.0;
    possessionBonus -= 5;
  }

  if (tactics.pressing === 'high') {
    const pressScale = (coach.attributes.pressingMastery / 85) * (avgStamina >= 62 ? 1 : 0.45);
    attackBonus += 2.6 * pressScale;
    possessionBonus += 4;
    if (avgStamina < 60) defenseBonus -= 2.2;
  } else if (tactics.pressing === 'low') {
    defenseBonus += 1.4;
    possessionBonus -= 3;
  }

  if (tactics.defensiveLine === 'high') {
    possessionBonus += 3;
    attackBonus += 1.2;
    defenseBonus += coach.attributes.tacticalAnalysis >= 80 ? 0.6 : -1.1;
  } else if (tactics.defensiveLine === 'deep') {
    defenseBonus += 1.6;
    possessionBonus -= 2;
  }

  if (tactics.buildUp === 'short') {
    possessionBonus += 4;
  } else if (tactics.buildUp === 'direct') {
    attackBonus += 1.0;
    possessionBonus -= 3;
  }

  if (tactics.formation === '4-2-3-1') {
    attackBonus += 1.0;
    possessionBonus += 2;
  } else if (tactics.formation === '4-3-3') {
    attackBonus += 1.2;
  } else if (tactics.formation === '3-5-2') {
    possessionBonus += 3;
  } else if (tactics.formation === '4-4-2') {
    defenseBonus += 1.0;
  }

  // Staff tactical boost
  const staffBoost = (staff.assistantLevel + staff.analystLevel) * 0.35;
  attackBonus += staffBoost;
  defenseBonus += staffBoost;

  return { attackBonus, defenseBonus, possessionBonus };
}

export function simulateDetailedMatch(
  state: ManagerCareerState,
  fixture: Fixture,
  seed: number
): {
  homeGoals: number;
  awayGoals: number;
  stats: DetailedMatchStats;
  events: MatchEvent[];
  userScorers: Array<{ playerId: string; playerName: string; isAssist?: boolean }>;
  scorersSummaryAr: string[];
  managerRating: number;
} {
  const rand = seededRandom(seed);
  const homeClub = getWorldClubById(fixture.homeClubId);
  const awayClub = getWorldClubById(fixture.awayClubId);
  const userIsHome = fixture.homeClubId === state.clubId;
  const tacticalSlots=ensureAdvancedTactics(state).slots;
  const formationSlots=getFormationMeta(state.tactics.formation).slots;
  const designated=tacticalSlots.flatMap(s=>{const p=state.squad.find(x=>x.id===s.playerId&&x.injuredRounds===0);return p?[{p,role:formationSlots[s.slotIndex].role}]:[];});
  // Independent referee stream, before score generation. Aggregate model limits
  // dismissals to one user player and weights disadvantage by remaining minutes.
  const referee=seededRandom(seed^0x5ad31);
  const cardEvents:MatchEvent[]=[];
  const sentOff=new Map<string,number>();
  const team=userIsHome?'home' as const:'away' as const;
  const cautionChance=state.tactics.pressing==='high'?0.14:state.tactics.pressing==='medium'?0.10:0.07;
  for(const {p} of designated){
   const first=1+Math.floor(referee()*75);
   if(!sentOff.size&&designated.length>=8&&referee()<0.004){
    sentOff.set(p.id,first);cardEvents.push({minute:first,team,type:'red',dismissal:'direct',playerId:p.id,playerName:p.name,detailAr:'طرد مباشر: '+p.name});continue;
   }
   if(referee()<cautionChance){
    cardEvents.push({minute:first,team,type:'yellow',playerId:p.id,playerName:p.name,detailAr:'إنذار: '+p.name});
    if(!sentOff.size&&designated.length>=8&&referee()<0.06){
     const minute=first+1+Math.floor(referee()*(90-first));sentOff.set(p.id,minute);
     cardEvents.push({minute,team,type:'yellow',playerId:p.id,playerName:p.name,detailAr:'إنذار ثانٍ: '+p.name},{minute,team,type:'red',dismissal:'second_yellow',playerId:p.id,playerName:p.name,detailAr:'طرد بعد إنذار ثانٍ: '+p.name});
    }
   }
  }
  const numericalPenalty=[...sentOff.values()].reduce((n,minute)=>n+9*(90-minute)/90,0);

  const userSquadOvr = computeSquadOverall(state.squad);
  const tac = computeTacticalModifier(state.tactics, state.squad, state.coach, state.staff);
  const advBonus = computeAdvancedTacticalBonuses(state);
  const moraleFactor = (state.board.dressingRoomMorale - 70) * 0.08;
  const stressPenalty = state.personalLife.stress > 75 ? -1.8 : 0;

  const userAttack =
    userSquadOvr + tac.attackBonus + advBonus.attackBonus * 0.65 + advBonus.setPieceBonus + moraleFactor + stressPenalty - numericalPenalty;
  const userDefense =
    userSquadOvr + tac.defenseBonus + advBonus.defenseBonus * 0.65 + advBonus.pressBonus * 0.25 + moraleFactor * 0.6 + stressPenalty - numericalPenalty;

  // Dynamic AI opponent tactical adaptation factor
  const aiAdapt = ((seed % 7) - 3) * 0.35;
  const homeAtt = userIsHome ? userAttack + 2.2 : homeClub.strength + 2.2 + aiAdapt;
  const homeDef = userIsHome ? userDefense + 1.5 : homeClub.strength + 1.5 - aiAdapt * 0.5;
  const awayAtt = !userIsHome ? userAttack : awayClub.strength + aiAdapt;
  const awayDef = !userIsHome ? userDefense : awayClub.strength - aiAdapt * 0.5;

  const homeLambda = clamp(1.38 + (homeAtt - awayDef) * 0.052 + (rand() - 0.5) * 0.5, 0.35, 3.8);
  const awayLambda = clamp(1.12 + (awayAtt - homeDef) * 0.052 + (rand() - 0.5) * 0.5, 0.25, 3.5);

  const sampleGoals = (lambda: number) => {
    let g = 0;
    for (let i = 0; i < 6; i++) {
      if (rand() < lambda / 5.4) g++;
    }
    return clamp(g, 0, 6);
  };

  const homeGoals = sampleGoals(homeLambda);
  const awayGoals = sampleGoals(awayLambda);

  // FM-style possession & match stats
  const totalPossBonus = tac.possessionBonus + advBonus.possessionBonus * 0.65 + advBonus.pressBonus * 0.35;
  const baseHomePoss = 50 + (homeAtt - awayAtt) * 0.45 + (userIsHome ? totalPossBonus : -totalPossBonus) + (rand() - 0.5) * 8;
  const homePossession = clamp(Math.round(baseHomePoss), 31, 72);
  const awayPossession = 100 - homePossession;

  const homeShots = clamp(Math.round(homeLambda * 6.2 + homeGoals * 1.4 + rand() * 5), homeGoals + 2, 26);
  const awayShots = clamp(Math.round(awayLambda * 6.2 + awayGoals * 1.4 + rand() * 5), awayGoals + 2, 24);
  const homeShotsOnTarget = clamp(Math.max(homeGoals, Math.round(homeShots * (0.38 + rand() * 0.18))), homeGoals, homeShots);
  const awayShotsOnTarget = clamp(Math.max(awayGoals, Math.round(awayShots * (0.36 + rand() * 0.18))), awayGoals, awayShots);

  const homeBigChances = clamp(homeGoals + Math.floor(rand() * 3), homeGoals, 8);
  const awayBigChances = clamp(awayGoals + Math.floor(rand() * 3), awayGoals, 7);

  const homePassAccuracy = clamp(Math.round(74 + (homePossession - 45) * 0.32 + rand() * 8), 68, 94);
  const awayPassAccuracy = clamp(Math.round(74 + (awayPossession - 45) * 0.32 + rand() * 8), 68, 94);

  const homeXG = Number(clamp(homeLambda * 0.82 + homeGoals * 0.24 + (rand() - 0.5) * 0.35, 0.18, 4.8).toFixed(2));
  const awayXG = Number(clamp(awayLambda * 0.82 + awayGoals * 0.24 + (rand() - 0.5) * 0.35, 0.15, 4.5).toFixed(2));

  const homeCorners = clamp(Math.round(homeShots * 0.42 + rand() * 3), 1, 13);
  const awayCorners = clamp(Math.round(awayShots * 0.42 + rand() * 3), 1, 12);

  // Pick realistic scorers & generate match events
  const events: MatchEvent[] = [...cardEvents];
  const userScorers: Array<{ playerId: string; playerName: string; isAssist?: boolean }> = [];
  const scorersSummaryAr: string[] = [];


  const userAttackers=designated.filter(x=>x.role==='FWD'||x.role==='MID').map(x=>x.p).sort((a,b)=>b.ca-a.ca);
  const fallbackPool=userAttackers.length?userAttackers:designated.length?designated.map(x=>x.p):state.squad.filter(p=>p.isStarter&&p.injuredRounds===0);
  if(!fallbackPool.length)throw new Error('No eligible starting players for match');

  const pickClubStar = (clubId: string, idx: number) => {
    const c = getWorldClubById(clubId);
    if (c.starPlayers.length > 0) {
      return c.starPlayers[idx % c.starPlayers.length].name;
    }
    return `مهاجم ${c.shortName}`;
  };

  for (let i = 0; i < homeGoals; i++) {
    const minute = clamp(Math.round(6 + ((i + 0.4 + rand() * 0.5) / Math.max(1, homeGoals)) * 82), 2, 92);
    if (userIsHome) {
      const eligible=fallbackPool.filter(p=>(sentOff.get(p.id)??Infinity)>minute);
      const pool=eligible.length?eligible:designated.map(x=>x.p).filter(p=>(sentOff.get(p.id)??Infinity)>minute);
      const scorer = pool[Math.floor(rand() * Math.min(4, pool.length))];
      const assister = pool[(Math.floor(rand() * pool.length) + 1) % pool.length];
      userScorers.push({ playerId: scorer.id, playerName: scorer.name });
      if (assister && assister.id !== scorer.id) {
        userScorers.push({ playerId: assister.id, playerName: assister.name, isAssist: true });
      }
      scorersSummaryAr.push(`${scorer.name} (${minute}')`);
      events.push({
        minute,
        team: 'home',
        type: 'goal',
        playerId: scorer.id,
        playerName: scorer.name,
        detailAr: `هدف رائع بتوقيع ${scorer.name} بعد هجمة منظمة!`,
      });
    } else {
      const scorerName = pickClubStar(fixture.homeClubId, i);
      scorersSummaryAr.push(`${scorerName} (${minute}')`);
      events.push({
        minute,
        team: 'home',
        type: 'goal',
        playerName: scorerName,
        detailAr: `هدف لأصحاب الأرض عبر ${scorerName}.`,
      });
    }
  }

  for (let i = 0; i < awayGoals; i++) {
    const minute = clamp(Math.round(9 + ((i + 0.4 + rand() * 0.5) / Math.max(1, awayGoals)) * 80), 3, 93);
    if (!userIsHome) {
      const eligible=fallbackPool.filter(p=>(sentOff.get(p.id)??Infinity)>minute);
      const pool=eligible.length?eligible:designated.map(x=>x.p).filter(p=>(sentOff.get(p.id)??Infinity)>minute);
      const scorer = pool[Math.floor(rand() * Math.min(4, pool.length))];
      const assister = pool[(Math.floor(rand() * pool.length) + 1) % pool.length];
      userScorers.push({ playerId: scorer.id, playerName: scorer.name });
      if (assister && assister.id !== scorer.id) {
        userScorers.push({ playerId: assister.id, playerName: assister.name, isAssist: true });
      }
      scorersSummaryAr.push(`${scorer.name} (${minute}')`);
      events.push({
        minute,
        team: 'away',
        type: 'goal',
        playerId: scorer.id,
        playerName: scorer.name,
        detailAr: `هدف حاسم خارج الديار بتوقيع ${scorer.name}!`,
      });
    } else {
      const scorerName = pickClubStar(fixture.awayClubId, i);
      scorersSummaryAr.push(`${scorerName} (${minute}')`);
      events.push({
        minute,
        team: 'away',
        type: 'goal',
        playerName: scorerName,
        detailAr: `هدف للضيوف بتسديدة من ${scorerName}.`,
      });
    }
  }

  // Add tactical & save flavor events
  events.push({
    minute: 34,
    team: userIsHome ? 'home' : 'away',
    type: 'tactic',
    playerName: `${state.coach.firstName} ${state.coach.lastName}`,
    detailAr:
      state.tactics.pressing === 'high'
        ? 'الضغط العالي ومصيدة التسلل يربكان بناء لعب الخصم.'
        : 'تنظيم تكتيكي منضبط وتغطية محكمة لخط الوسط.',
  });
  events.push({
    minute: 71,
    team: userIsHome ? 'away' : 'home',
    type: 'save',
    playerName: 'حارس المرمى',
    detailAr: 'تصدٍّ مذهل يمنع هدفاً محققاً في لحظة حاسمة!',
  });

  events.sort((a, b) => a.minute - b.minute);

  const myGoals = userIsHome ? homeGoals : awayGoals;
  const oppGoals = userIsHome ? awayGoals : homeGoals;
  const goalDiff = myGoals - oppGoals;
  const managerRating = Number(
    clamp(6.8 + goalDiff * 0.85 + (myGoals >= 3 ? 0.5 : 0) + (rand() - 0.5) * 0.4, 4.5, 9.8).toFixed(1)
  );

  // Advanced Analytics (PPDA, Field Tilt, Progressive Passes, High Turnovers)
  const userPressBase = state.tactics.pressing === 'high' ? 7.4 : state.tactics.pressing === 'medium' ? 10.6 : 13.8;
  const oppPressBase = 11.2 + (rand() - 0.5) * 3.4;
  const homePPDA = Number(clamp((userIsHome ? userPressBase : oppPressBase) + (rand() - 0.5) * 1.6, 5.5, 18.0).toFixed(1));
  const awayPPDA = Number(clamp((!userIsHome ? userPressBase : oppPressBase) + (rand() - 0.5) * 1.6, 5.5, 18.0).toFixed(1));
  const homeFieldTilt = clamp(Math.round(homePossession + (homeShots - awayShots) * 1.1), 24, 78);
  const awayFieldTilt = 100 - homeFieldTilt;
  const homeProgressivePasses = clamp(Math.round(homePossession * 0.72 + homeShots * 1.3 + rand() * 8), 18, 86);
  const awayProgressivePasses = clamp(Math.round(awayPossession * 0.72 + awayShots * 1.3 + rand() * 8), 16, 82);
  const homeHighTurnovers = clamp(Math.round((18 - homePPDA) * 0.85 + rand() * 3), 2, 16);
  const awayHighTurnovers = clamp(Math.round((18 - awayPPDA) * 0.85 + rand() * 3), 2, 15);

  return {
    homeGoals,
    awayGoals,
    stats: {
      homePossession,
      awayPossession,
      homeShots,
      awayShots,
      homeShotsOnTarget,
      awayShotsOnTarget,
      homeBigChances,
      awayBigChances,
      homePassAccuracy,
      awayPassAccuracy,
      homeXG,
      awayXG,
      homeCorners,
      awayCorners,
      homePPDA,
      awayPPDA,
      homeFieldTilt,
      awayFieldTilt,
      homeProgressivePasses,
      awayProgressivePasses,
      homeHighTurnovers,
      awayHighTurnovers,
    },
    events,
    userScorers,
    scorersSummaryAr,
    managerRating,
  };
}

function applyResultToTable(table: LeagueRow[], homeId: string, awayId: string, homeG: number, awayG: number): LeagueRow[] {
  return table.map((row) => {
    if (row.clubId !== homeId && row.clubId !== awayId) return row;
    const isHome = row.clubId === homeId;
    const gf = isHome ? homeG : awayG;
    const ga = isHome ? awayG : homeG;
    const res: 'V' | 'N' | 'D' = gf > ga ? 'V' : gf === ga ? 'N' : 'D';
    return {
      ...row,
      played: row.played + 1,
      won: row.won + (res === 'V' ? 1 : 0),
      drawn: row.drawn + (res === 'N' ? 1 : 0),
      lost: row.lost + (res === 'D' ? 1 : 0),
      goalsFor: row.goalsFor + gf,
      goalsAgainst: row.goalsAgainst + ga,
      points: row.points + (res === 'V' ? 3 : res === 'N' ? 1 : 0),
      form: [...row.form, res].slice(-5),
    };
  });
}

// Background league matches never advance the managed round or apply user rewards.
export function simulateDueLeagueOpponents(state:ManagerCareerState,date:string,hour:number):ManagerCareerState {
 const schedule=new Map(combinedWorldCalendar(state).filter(f=>f.competitionId===state.leagueId).map(f=>[JSON.stringify([f.round,f.home,f.away]),f]));
 let table=state.table;const scorers=new Map(state.topScorers.map(t=>[t.id,{...t}]));let changed=false;
 const fixtures=state.fixtures.map(f=>{if(f.played||f.homeClubId===state.clubId||f.awayClubId===state.clubId)return f;
  const event=schedule.get(JSON.stringify([f.round,f.homeClubId,f.awayClubId]));const scheduled=event?.date??worldLeagueRoundDate(state.worldCareer,state.leagueId,f.round,state.totalRounds)??leagueDate(state.season,f.round);if(scheduled>date||scheduled===date&&hour<(event?.kickoffHour??17))return f;
  let seed=2166136261;for(const c of f.id)seed=Math.imul(seed^c.charCodeAt(0),16777619)>>>0;const rand=seededRandom(seed);
  const diff=(getWorldClubById(f.homeClubId).strength+2-getWorldClubById(f.awayClubId).strength)*.045;
  const hg=clamp(Math.round(1.3+diff+(rand()-.5)*2.2),0,5),ag=clamp(Math.round(1.1-diff+(rand()-.5)*2.2),0,5);
  table=applyResultToTable(table,f.homeClubId,f.awayClubId,hg,ag);for(const [id,g] of [[f.homeClubId,hg],[f.awayClubId,ag]] as const){const p=scorers.get(id+'-scorer');if(p&&g>0&&rand()<.65)p.goals+=Math.min(2,g);}changed=true;
  return {...f,played:true,playedDate:scheduled,homeGoals:hg,awayGoals:ag};
 });
 return changed?{...state,...(hasCanonicalEuropeMembership(state.worldCareer)?{worldCareer:syncCanonicalLeagueResults(state.worldCareer,state.leagueId,fixtures)}:{}),fixtures,table:sortLeagueTable(table,state.countryId,fixtures,worldLeaguePolicy(state.worldCareer,state.leagueId)?.rules),topScorers:[...scorers.values()].sort((a,b)=>b.goals-a.goals)}:state;
}

export function recordManagerMatchAndAdvance(
  state: ManagerCareerState,
  input: {
    fixtureId: string;
    homeGoals: number;
    awayGoals: number;
    simulated: boolean;
    stats?: DetailedMatchStats;
    events?: MatchEvent[];
    userScorers?: Array<{ playerId: string; playerName: string; isAssist?: boolean }>;
    scorersSummaryAr?: string[];
    managerRating?: number;
    calendarStrict?: boolean;
  }
): ManagerCareerState {
  if(isUnemployed(state)) return state;
  const fixture = state.fixtures.find((f) => f.id === input.fixtureId);
  if (!fixture || fixture.played || fixture.round !== state.currentRound || (fixture.homeClubId !== state.clubId && fixture.awayClubId !== state.clubId) || !Number.isSafeInteger(input.homeGoals) || !Number.isSafeInteger(input.awayGoals) || input.homeGoals < 0 || input.awayGoals < 0) return state;

  const matchDate = [worldLeagueRoundDate(state.worldCareer,state.leagueId,fixture.round,state.totalRounds)??leagueDate(state.season,fixture.round),currentCalendarDate(state),nextCalendarEvent(state)?.id===fixture.id?nextCalendarEvent(state)!.date: ""].sort().pop()!;
  const userIsHome = fixture.homeClubId === state.clubId;
  const myGoals = userIsHome ? input.homeGoals : input.awayGoals;
  const oppGoals = userIsHome ? input.awayGoals : input.homeGoals;
  const outcome: 'V' | 'N' | 'D' = myGoals > oppGoals ? 'V' : myGoals === oppGoals ? 'N' : 'D';

  const rand = seededRandom(state.season * 997 + state.currentRound * 131 + input.homeGoals * 19 + input.awayGoals * 7);

  // Build fallback stats if match came from live 2D canvas engine
  const stats: DetailedMatchStats = input.stats ?? {
    homePossession: userIsHome ? 56 : 44,
    awayPossession: userIsHome ? 44 : 56,
    homeShots: Math.max(input.homeGoals + 4, 11),
    awayShots: Math.max(input.awayGoals + 3, 9),
    homeShotsOnTarget: Math.max(input.homeGoals + 2, 5),
    awayShotsOnTarget: Math.max(input.awayGoals + 1, 4),
    homeBigChances: Math.max(input.homeGoals + 1, 2),
    awayBigChances: Math.max(input.awayGoals + 1, 2),
    homePassAccuracy: 85,
    awayPassAccuracy: 80,
    homeXG: Number((input.homeGoals * 0.72 + 0.55).toFixed(2)),
    awayXG: Number((input.awayGoals * 0.72 + 0.48).toFixed(2)),
    homeCorners: 6,
    awayCorners: 4,
  };

  // Update fixtures & simulate other matches in this round
  let nextTable = applyResultToTable(state.table, fixture.homeClubId, fixture.awayClubId, input.homeGoals, input.awayGoals);
  const topScorersMap = new Map(state.topScorers.map((t) => [t.id, { ...t }]));

  const nextFixtures = state.fixtures.map((f) => {
    if (f.id === fixture.id) {
      return { ...f, played: true, playedDate:matchDate, homeGoals: input.homeGoals, awayGoals: input.awayGoals };
    }
    if (!input.calendarStrict && f.round === state.currentRound && !f.played) {
      const hc = getWorldClubById(f.homeClubId);
      const ac = getWorldClubById(f.awayClubId);
      const diff = (hc.strength + 2 - ac.strength) * 0.045;
      const hg = clamp(Math.round(1.3 + diff + (rand() - 0.5) * 2.2), 0, 5);
      const ag = clamp(Math.round(1.1 - diff + (rand() - 0.5) * 2.1), 0, 5);
      nextTable = applyResultToTable(nextTable, f.homeClubId, f.awayClubId, hg, ag);

      // Award rival scorer goals
      const homeScorer = topScorersMap.get(`${f.homeClubId}-scorer`);
      if (homeScorer && hg > 0 && rand() < 0.65) homeScorer.goals += Math.min(2, hg);
      const awayScorer = topScorersMap.get(`${f.awayClubId}-scorer`);
      if (awayScorer && ag > 0 && rand() < 0.65) awayScorer.goals += Math.min(2, ag);

      return { ...f, played: true, ...(hasCanonicalEuropeMembership(state.worldCareer)?{playedDate:matchDate}:{}), homeGoals: hg, awayGoals: ag };
    }
    return f;
  });

  // Update squad stats, fatigue, morale & player growth
  const goalCounts = new Map<string, number>();
  const assistCounts = new Map<string, number>();
  (input.userScorers ?? []).forEach((s) => {
    if (s.isAssist) {
      assistCounts.set(s.playerId, (assistCounts.get(s.playerId) ?? 0) + 1);
    } else {
      goalCounts.set(s.playerId, (goalCounts.get(s.playerId) ?? 0) + 1);
    }
  });

  // If live 2D match didn't pass individual scorers, assign goals to top starter FWDs
  if ((!input.userScorers || input.userScorers.length === 0) && myGoals > 0) {
    const fwds = state.squad.filter((p) => p.isStarter && p.injuredRounds === 0 && (p.role === 'FWD' || p.role === 'MID')).sort((a, b) => b.ca - a.ca);
    if (fwds.length > 0) {
      for (let i = 0; i < myGoals; i++) {
        const p = fwds[i % fwds.length];
        goalCounts.set(p.id, (goalCounts.get(p.id) ?? 0) + 1);
      }
    }
  }

  const pressingFatigue = state.tactics.pressing === 'high' ? 14 : state.tactics.pressing === 'medium' ? 10 : 7;


  const trip = travelPlan(state, {...fixture,date:matchDate});
  const scheduleBurden = trip.burden;
  const nextSquad = state.squad.map((p) => {
    const g = goalCounts.get(p.id) ?? 0;
    const a = assistCounts.get(p.id) ?? 0;

    if (g > 0 || a > 0) {
      const existingRow = topScorersMap.get(p.id);
      if (existingRow) {
        existingRow.goals += g;
        existingRow.assists += a;
      } else {
        topScorersMap.set(p.id, {
          id: p.id,
          name: p.name,
          clubId: state.clubId,
          goals: g,
          assists: a,
          isUserClub: true,
        });
      }
    }

    // Young players with PA > CA grow when playing well!
    const youthGrowth = p.isStarter && p.injuredRounds === 0 && p.age <= 23 && p.ca < p.pa && (outcome === 'V' || g > 0) && rand() < 0.28 ? 1 : 0;

    return {
      ...progressPlayer(p, state.season, youthGrowth, "match"),
      ...afterMatchFitness(p, pressingFatigue, state.staff.fitnessLevel, scheduleBurden),
      morale: clamp(p.morale + (outcome === 'V' ? 4 : outcome === 'N' ? 0 : -4) + g * 2, 30, 100),
      form: clamp(p.form + (outcome === 'V' ? 3 : outcome === 'N' ? 0 : -3) + g * 2, 30, 100),
      seasonGoals: p.seasonGoals + g,
      seasonAssists: p.seasonAssists + a,
      seasonApps: p.seasonApps + (p.isStarter && p.injuredRounds === 0 ? 1 : 0),
    };
  });

  const nextTopScorers = Array.from(topScorersMap.values())
    .sort((a, b) => b.goals - a.goals || b.assists - a.assists)
    .slice(0, 16);

  const sortedTable = sortLeagueTable(nextTable,state.countryId,nextFixtures,worldLeaguePolicy(state.worldCareer,state.leagueId)?.rules);
  const nextUserRound=nextFixtures.find(f=>!f.played&&(f.homeClubId===state.clubId||f.awayClubId===state.clubId))?.round;
  const canonical=hasCanonicalEuropeMembership(state.worldCareer);
  const seasonCompleted = input.calendarStrict||canonical ? nextUserRound===undefined : state.currentRound >= state.totalRounds;
  if(input.calendarStrict && seasonCompleted && nextFixtures.some(f=>!f.played))return state;
  const club = getWorldClubById(state.clubId);
  const league = getLeagueById(state.leagueId);
  const oppClub = getWorldClubById(userIsHome ? fixture.awayClubId : fixture.homeClubId);

  const managerRating = input.managerRating ?? Number(clamp(6.8 + (myGoals - oppGoals) * 0.8, 4.8, 9.6).toFixed(1));

  // Coach career, board, and personal life updates
  const repDelta = outcome === 'V' ? (oppClub.strength >= club.strength ? 2 : 1) : outcome === 'D' ? -1 : 0;
  const nextReputation = clamp(state.coach.reputation + repDelta, 10, 99);
  const weeklyLivingCost = state.personalLife.housingTier * 2_500 + state.personalLife.carTier * 1_200;
  const winBonus = outcome === 'V' ? Math.round(state.coach.salaryWeekly * 0.25) : 0;

  const nextCoach = {
    ...state.coach,
    reputation: nextReputation,
    careerMatches: state.coach.careerMatches + 1,
    careerWins: state.coach.careerWins + (outcome === 'V' ? 1 : 0),
    careerDraws: state.coach.careerDraws + (outcome === 'N' ? 1 : 0),
    careerLosses: state.coach.careerLosses + (outcome === 'D' ? 1 : 0),
    careerGoalsFor: state.coach.careerGoalsFor + myGoals,
    careerGoalsAgainst: state.coach.careerGoalsAgainst + oppGoals,
  };

  const nextRoundNum = seasonCompleted ? state.totalRounds : input.calendarStrict||canonical ? nextUserRound! : state.currentRound + 1;
  const nextFixtureForInbox = nextFixtures.find(
    (f) => f.round === nextRoundNum && !f.played && (f.homeClubId === state.clubId || f.awayClubId === state.clubId)
  );
  const nextOppForInbox = nextFixtureForInbox
    ? getWorldClubById(
        nextFixtureForInbox.homeClubId === state.clubId
          ? nextFixtureForInbox.awayClubId
          : nextFixtureForInbox.homeClubId
      ).name
    : club.name;

  const xgPoint: MatchXGPoint = {
    round: fixture.round,
    opponentShort: oppClub.shortName,
    xgFor: userIsHome ? stats.homeXG : stats.awayXG,
    xgAgainst: userIsHome ? stats.awayXG : stats.homeXG,
    goalsFor: myGoals,
    goalsAgainst: oppGoals,
    isHome: userIsHome,
  };
  const nextXgHistory = [...(state.board.xgHistory ?? []), xgPoint].slice(-8);

  const taxRate = state.board.experienceSettings?.enableTaxes ? 0.14 : 0;
  const netWeeklySalary = Math.round(state.coach.salaryWeekly * (1 - taxRate));

  const nextBoard = {
    ...state.board,
    confidence: clamp(state.board.confidence + (outcome === 'V' ? 4 : outcome === 'N' ? 0 : -5), 15, 100),
    fansApproval: clamp(state.board.fansApproval + (outcome === 'V' ? 5 : outcome === 'N' ? -1 : -6), 15, 100),
    dressingRoomMorale: clamp(state.board.dressingRoomMorale + (outcome === 'V' ? 4 : outcome === 'N' ? 0 : -4), 20, 100),
    transferBudget: state.board.transferBudget + (userIsHome ? Math.round(club.strength * 14_000) : 0) - trip.cost,
    lastMatchTravel: travelRecord(state,trip),
    clock: {
      date: addDays(matchDate, 1),
      dayIndex: weekday(addDays(matchDate, 1)),
      hour: 8,
      weatherAr: fixture.round % 3 === 0 ? 'غائم جزئياً' : fixture.round % 4 === 0 ? 'زخات مطرية خفيفة' : 'صحو معتدل',
      tempC: 17 + ((fixture.round * 3) % 10),
      completedSlots: [],
    },
    inbox: generateInboxForRound(nextRoundNum, club.name, nextSquad, nextOppForInbox),
    xgHistory: nextXgHistory,
  };

  const newTx: BankTransaction[] = [
    {
      id: `tx-sal-s${state.season}-r${fixture.round}`,
      labelAr: `راتب أسبوعي${taxRate > 0 ? ' (صافي بعد الضريبة)' : ''}`,
      amount: netWeeklySalary,
      round: fixture.round,
      type: 'income',
    },
    ...(winBonus > 0
      ? [
          {
            id: `tx-win-s${state.season}-r${fixture.round}`,
            labelAr: `مكافأة الفوز أمام ${oppClub.shortName}`,
            amount: winBonus,
            round: fixture.round,
            type: 'income' as const,
          },
        ]
      : []),
    {
      id: `tx-liv-s${state.season}-r${fixture.round}`,
      labelAr: 'مصاريف السكن والسيارة والمعيشة',
      amount: -weeklyLivingCost,
      round: fixture.round,
      type: 'expense',
    },
  ];

  const nextPersonalLife = {
    ...state.personalLife,
    bankBalance: state.personalLife.bankBalance + netWeeklySalary + winBonus - weeklyLivingCost,
    stress: clamp(state.personalLife.stress + (outcome === 'D' ? 9 : outcome === 'N' ? 4 : 2), 5, 100),
    energy: clamp(state.personalLife.energy - 5, 20, 100),
    mediaRating: clamp(state.personalLife.mediaRating + (outcome === 'V' ? 3 : outcome === 'D' ? -3 : 0), 10, 100),
    sleepQuality: clamp((state.personalLife.sleepQuality ?? 82) + (outcome === 'D' ? -5 : 2), 35, 100),
    health: clamp((state.personalLife.health ?? 90) - (state.personalLife.stress > 75 ? 3 : 0), 40, 100),
    jobSatisfaction: clamp((state.personalLife.jobSatisfaction ?? 78) + (outcome === 'V' ? 4 : outcome === 'D' ? -4 : 0), 20, 100),
    bankTransactions: [...newTx, ...(state.personalLife.bankTransactions ?? [])].slice(0, 12),
  };

  const summary: MatchSummary = {
    official: generatedMatchOfficial(state.season,fixture.id),
    fixtureId: fixture.id,
    round: fixture.round,
    homeClubId: fixture.homeClubId,
    awayClubId: fixture.awayClubId,
    homeGoals: input.homeGoals,
    awayGoals: input.awayGoals,
    userClubId: state.clubId,
    outcome,
    managerRating,
    simulated: input.simulated,
    seasonCompleted:seasonCompleted&&!canonical,
    stats,
    events: input.events ?? [],
    scorersSummaryAr: input.scorersSummaryAr ?? [],
  };

  const matchHeadline =
    outcome === 'V'
      ? `انتصار ثمين لـ ${club.name} أمام ${oppClub.name} (${input.homeGoals} - ${input.awayGoals}) في الجولة ${fixture.round}.`
      : outcome === 'N'
        ? `تعادل مثير بين ${club.name} و${oppClub.name} (${input.homeGoals} - ${input.awayGoals}).`
        : `تعثر ${club.name} أمام ${oppClub.name} (${input.homeGoals} - ${input.awayGoals}) وضغط إعلامي متزايد.`;

  const nextNews: NewsItem[] = prependNews(state.news, {
    id: `m-${state.season}-${fixture.round}`,
    round: fixture.round,
    headline: matchHeadline,
    category: 'مباراة',
  });

  let pendingSeasonRecap: SeasonRecap | null = null;
  let updatedTrophies = nextCoach.trophies;

  if (seasonCompleted&&!canonical) {
    const finalRank = sortedTable.findIndex((r) => r.clubId === state.clubId) + 1;
    const myRow = sortedTable[finalRank - 1];
    const championClubId = sortedTable[0]?.clubId ?? state.clubId;
    const promoted = league.promotionSpots > 0 && finalRank <= league.promotionSpots;
    const relegated = league.relegationSpots > 0 && finalRank > sortedTable.length - league.relegationSpots;
    const qualifiedContinental = league.continentalSpots > 0 && finalRank <= league.continentalSpots;

    const trophiesWon: TrophyRecord[] = [];
    if (finalRank === 1) {
      trophiesWon.push({
        id: `trophy-s${state.season}-${league.id}`,
        season: state.season,
        title: `بطل ${league.nameAr}`,
        clubName: club.name,
        leagueName: league.nameAr,
      });
    } else if (promoted) {
      trophiesWon.push({
        id: `promo-s${state.season}-${league.id}`,
        season: state.season,
        title: `الصعود من ${league.nameAr}`,
        clubName: club.name,
        leagueName: league.nameAr,
      });
    }

    updatedTrophies = [...trophiesWon, ...nextCoach.trophies].slice(0, 40);
    const prizeMoney = Math.round(league.prizeMoneyChampion * Math.max(0.2, 1 - (finalRank - 1) * 0.12));

    const boardVerdictAr =
      finalRank === 1
        ? 'موسم تاريخي! مجلس الإدارة والجماهير يحتفلون بالتتويج باللقب.'
        : finalRank <= state.board.targetMinRank
          ? 'نجاح كامل في تحقيق أهداف الإدارة — تجديد الثقة ومكافأة مالية.'
          : 'موسم دون التوقعات المطلوبة، والإدارة تطالب بتحسين النتائج الموسم المقبل.';

    pendingSeasonRecap = {
      season: state.season,
      clubId: state.clubId,
      leagueId: state.leagueId,
      finalRank,
      points: myRow?.points ?? 0,
      won: myRow?.won ?? 0,
      drawn: myRow?.drawn ?? 0,
      lost: myRow?.lost ?? 0,
      goalsFor: myRow?.goalsFor ?? 0,
      goalsAgainst: myRow?.goalsAgainst ?? 0,
      championClubId,
      promoted,
      relegated,
      qualifiedContinental,
      boardVerdictAr,
      trophiesWon,
      prizeMoney,
    };
  }

  const baseAdvanced: ManagerCareerState = {
    ...state,
    ...(canonical?{worldCareer:syncCanonicalLeagueResults(state.worldCareer,state.leagueId,nextFixtures)}:{}),
    currentRound: nextRoundNum,
    trainedThisRound: false,
    coach: {
      ...nextCoach,
      trophies: updatedTrophies,
    },
    squad: nextSquad,
    board: nextBoard,
    personalLife: nextPersonalLife,
    table: sortedTable,
    fixtures: nextFixtures,
    topScorers: nextTopScorers,
    jobOffers: buildJobOffers(nextReputation, state.clubId,state.worldCareer),
    news: nextNews,
    pressQuestion: generatePressQuestion(state.currentRound + 1, club.name, outcome),
    lastMatch: summary,
    pendingSeasonRecap,
  };

  return reviewEmployment(state, trackProfessionalCareer(state, advanceDevelopmentAfterRound(
    recordCompetitionDetail(state,baseAdvanced,state.leagueId,nextFixtures.find(f=>f.id===fixture.id)!,input),
    outcome,
    state.season * 7919 + state.currentRound * 313 + input.homeGoals * 29 + input.awayGoals * 13
  )));
}

export function updateTactics(state: ManagerCareerState, patch: Partial<TacticalSetup>): ManagerCareerState {
  return applyAdvancedTacticsPatch(state, {}, patch, true);
}

export function toggleSquadStarter(state: ManagerCareerState, playerId: string): ManagerCareerState {
  const target = state.squad.find((p) => p.id === playerId);
  if (!target || (!target.isStarter && target.injuredRounds > 0)) return state;

  const starters = state.squad.filter((p) => p.isStarter);
  if (!target.isStarter && starters.length >= 11) {
    // Automatically swap out lowest-CA starter of same role (or any starter)
    const sameRoleStarter = starters
      .filter((p) => p.role === target.role)
      .sort((a, b) => a.ca - b.ca)[0];
    const swapOut = sameRoleStarter ?? starters.sort((a, b) => a.ca - b.ca)[0];
    return {
      ...state,
      squad: state.squad.map((p) => {
        if (p.id === target.id) return { ...p, isStarter: true };
        if (swapOut && p.id === swapOut.id) return { ...p, isStarter: false };
        return p;
      }),
    };
  }

  return {
    ...state,
    squad: state.squad.map((p) => (p.id === playerId ? { ...p, isStarter: !p.isStarter } : p)),
  };
}

export function runTeamTraining(state: ManagerCareerState, drillId: TrainingDrillDef['id']): ManagerCareerState {
  if (state.trainedThisRound) return state;
  const drill = TRAINING_DRILLS.find((d) => d.id === drillId);
  if (!drill) return state;

  const facilityBonus = state.board.trainingFacilityLevel >= 4 ? 1 : 0;

  const nextSquad = state.squad.map((p) => ({
    ...progressPlayer(p, state.season, trainingAbility(p, drill.id === 'recovery', state.currentRound, state.board.trainingFacilityLevel)-p.ca, drill.id),
    stamina: clamp(p.stamina + drill.staminaDelta, 35, 100),
    morale: clamp(p.morale + drill.moraleDelta, 25, 100),
    form: clamp(p.form + drill.formDelta + facilityBonus, 25, 100),
  }));

  const nextCoachAttrs = {
    ...state.coach.attributes,
    [drill.coachAttr]: clamp(state.coach.attributes[drill.coachAttr] + 1, 30, 99),
  };

  return {
    ...state,
    trainedThisRound: true,
    squad: nextSquad,
    coach: {
      ...state.coach,
      attributes: nextCoachAttrs,
    },
    board: {
      ...state.board,
      dressingRoomMorale: clamp(state.board.dressingRoomMorale + (drill.id === 'recovery' ? 4 : 2), 20, 100),
    },
    personalLife: {
      ...state.personalLife,
      stress: clamp(state.personalLife.stress + (drill.id === 'recovery' ? -5 : 2), 5, 100),
    },
    news: prependNews(state.news, {
      id: `train-${state.season}-${state.currentRound}`,
      round: state.currentRound,
      headline: `حصة تدريبية ناجحة: ${drill.nameAr}.`,
      category: 'مباراة',
    }),
  };
}

export function promoteYouthTalent(state: ManagerCareerState): ManagerCareerState {
  if (state.youthPromotedThisSeason) return state;
  const club = getWorldClubById(state.clubId);
  const country = getCountryById(state.countryId);
  const academyBoost = state.board.youthAcademyLevel * 3 + Math.floor(state.coach.attributes.youthDevelopment / 15);
  const ca = clamp(62 + academyBoost, 65, 81);
  const pa = clamp(ca + 11, 78, 96);

  const youthNames = ['آدم العلمي', 'إيكر توريس', 'ريان بنسعيد', 'مارك كاسادو', 'يوسف النصيري الصغير', 'تياغو موريرا'];
  const name = youthNames[(state.season + state.currentRound) % youthNames.length];

  const newPlayer: SquadPlayer = {
    id: `youth-${state.season}-${Date.now()}`,
    name,
    role: state.season % 2 === 1 ? 'MID' : 'FWD',
    age: 17,
    nationality: country.nameAr,
    shirtNumber: 30 + (state.season % 20),
    ca,
    pa,
    stamina: 95,
    morale: 88,
    form: 80,
    marketValue: Math.round((ca - 55) * 450_000),
    salaryWeekly: 4_500,
    contractYears: 4,
    isStarter: false,
    injuredRounds: 0,
    seasonGoals: 0,
    seasonAssists: 0,
    seasonApps: 0,
  };

  return {
    ...state,
    youthPromotedThisSeason: true,
    squad: [...state.squad, newPlayer],
    board: {
      ...state.board,
      fansApproval: clamp(state.board.fansApproval + 4, 15, 100),
    },
    news: prependNews(state.news, {
      id: `youth-news-${state.season}`,
      round: state.currentRound,
      headline: `تصعيد الموهبة الشابة ${name} (17 سنة · إمكانات ${pa}) من أكاديمية ${club.name} للفريق الأول!`,
      category: 'إدارة',
    }),
  };
}

export function buyTransferTarget(
  state: ManagerCareerState,
  targetId: string,
  dealType: TransferDealType = 'permanent'
): { state: ManagerCareerState; success: boolean; messageAr: string } {
  const target = state.transferMarket.find((t) => t.id === targetId);
  if (!target) {
    return { state, success: false, messageAr: 'اللاعب غير متاح في السوق حالياً.' };
  }

  // A stale transfer market must not create another copy of a verified identity.
  if (hasVerifiedDuplicate(state.squad,target) || state.squad.some(p => p.id === `signed-${target.id}-${state.season}`)) {
    return { state, success: false, messageAr: 'اللاعب موجود بالفعل في تشكيلتك.' };
  }

  const isFreeAgent = target.askingPrice <= 0;
  const effectiveDeal: TransferDealType = isFreeAgent ? 'permanent' : dealType;

  // Coach negotiation skill gives up to 12% discount; Loan fee is 18% of negotiated price
  const discountRate = clamp((state.coach.attributes.negotiation - 40) * 0.002, 0, 0.12);
  const negotiatedFull = isFreeAgent
    ? 0
    : Math.round((target.askingPrice * (1 - discountRate)) / 100_000) * 100_000;
  const finalPrice =
    effectiveDeal === 'loan'
      ? Math.max(100_000, Math.round((negotiatedFull * 0.18) / 50_000) * 50_000)
      : negotiatedFull;

  if (state.board.transferBudget < finalPrice) {
    return {
      state,
      success: false,
      messageAr: `الميزانية غير كافية (${formatMoneyAr(finalPrice)} مطلوبة مقابل ${formatMoneyAr(state.board.transferBudget)} متاحة).`,
    };
  }

  const usedNums = new Set(state.squad.map((p) => p.shirtNumber));
  let shirt = 7;
  while (usedNums.has(shirt)) shirt = (shirt % 98) + 1;

  const newPlayer: SquadPlayer = {
    id: `signed-${target.id}-${state.season}`,
    name: target.name,
    role: target.role,
    age: target.age,
    nationality: target.nationality,
    shirtNumber: shirt,
    ca: target.ca,
    pa: target.pa,
    stamina: 94,
    morale: 88,
    form: 82,
    marketValue: target.marketValue,
    salaryWeekly: target.wageDemandWeekly,
    contractYears: effectiveDeal === 'loan' ? 1 : 4,
    isStarter: false,
    injuredRounds: 0,
    seasonGoals: 0,
    seasonAssists: 0,
    seasonApps: 0,
    relationship: 82,
    isLoan: effectiveDeal === 'loan',
    representation: generatedTransferRepresentation(state.season,state.clubId,target.id),
  };

  const club = getWorldClubById(state.clubId);
  const dealHeadline = isFreeAgent
    ? `انتقال مجاني ذكي! ${club.name} يوقع مع اللاعب الحر ${target.name} بدون رسوم انتقال.`
    : effectiveDeal === 'loan'
      ? `صفقة إعارة! ${club.name} يستعير ${target.name} من ${target.fromClubName} لموسم واحد مقابل ${formatMoneyAr(finalPrice)}.`
      : `صفقة رسمية! ${club.name} يتعاقد مع ${target.name} قادماً من ${target.fromClubName} مقابل ${formatMoneyAr(finalPrice)}.`;

  const nextState: ManagerCareerState = {
    ...state,
    squad: [newPlayer, ...state.squad],
    transferMarket: state.transferMarket.filter((t) => t.id !== targetId),
    board: {
      ...state.board,
      transferBudget: state.board.transferBudget - finalPrice,
      seasonTransferSpend: (state.board.seasonTransferSpend ?? 0) + finalPrice,
      fansApproval: clamp(state.board.fansApproval + (target.ca >= 84 ? 6 : 3), 15, 100),
    },
    coach: {
      ...state.coach,
      attributes: {
        ...state.coach.attributes,
        negotiation: clamp(state.coach.attributes.negotiation + 1, 30, 99),
      },
    },
    news: prependNews(state.news, {
      id: `buy-${target.id}`,
      round: state.currentRound,
      headline: dealHeadline,
      category: 'انتقالات',
    }),
  };

  return {
    state: nextState,
    success: true,
    messageAr: isFreeAgent
      ? `تم التعاقد مجاناً مع ${target.name}!`
      : effectiveDeal === 'loan'
        ? `تمت استعارة ${target.name} لموسم واحد مقابل ${formatMoneyAr(finalPrice)}!`
        : `تم التوقيع النهائي مع ${target.name} مقابل ${formatMoneyAr(finalPrice)}!`,
  };
}

export function sellSquadPlayer(
  state: ManagerCareerState,
  playerId: string
): { state: ManagerCareerState; success: boolean; messageAr: string } {
  if (state.squad.length <= 12) {
    return { state, success: false, messageAr: 'لا يمكن البيع — يجب الحفاظ على 12 لاعباً على الأقل في القائمة.' };
  }
  const player = state.squad.find((p) => p.id === playerId);
  if (!player) return { state, success: false, messageAr: 'اللاعب غير موجود.' };
  if (player.isLoan) {
    return { state, success: false, messageAr: 'لا يمكن بيع لاعب مُعار — يمكنك إنهاء إعارته بنهاية الموسم.' };
  }

  const saleValue = Math.round((player.marketValue * 0.92) / 50_000) * 50_000;
  let nextSquad = state.squad.filter((p) => p.id !== playerId);

  // If sold player was a starter, promote best bench player automatically
  if (player.isStarter) {
    const bench = nextSquad.filter((p) => !p.isStarter).sort((a, b) => b.ca - a.ca)[0];
    if (bench) {
      nextSquad = nextSquad.map((p) => (p.id === bench.id ? { ...p, isStarter: true } : p));
    }
  }

  return {
    state: {
      ...state,
      squad: nextSquad,
      board: {
        ...state.board,
        transferBudget: state.board.transferBudget + saleValue,
        seasonTransferIncome: (state.board.seasonTransferIncome ?? 0) + saleValue,
      },
      news: prependNews(state.news, {
        id: `sell-${player.id}`,
        round: state.currentRound,
        headline: `بيع اللاعب ${player.name} وإنعاش خزينة الانتقالات بمبلغ ${formatMoneyAr(saleValue)}.`,
        category: 'انتقالات',
      }),
    },
    success: true,
    messageAr: `تم بيع ${player.name} مقابل ${formatMoneyAr(saleValue)}.`,
  };
}

export function talkToSquadPlayer(
  state: ManagerCareerState,
  playerId: string,
  topic: 'praise' | 'promise' | 'discipline'
): { state: ManagerCareerState; success: boolean; messageAr: string } {
  const target = state.squad.find((p) => p.id === playerId);
  if (!target) return { state, success: false, messageAr: 'اللاعب غير موجود.' };

  const prevRel = target.relationship ?? 75;
  const relDelta = topic === 'praise' ? 7 : topic === 'promise' ? 5 : -3;
  const moraleDelta = topic === 'praise' ? 6 : topic === 'promise' ? 5 : -2;
  const formDelta = topic === 'discipline' ? 5 : 2;

  const nextSquad = state.squad.map((p) =>
    p.id === playerId
      ? {
          ...p,
          relationship: clamp(prevRel + relDelta, 15, 100),
          morale: clamp(p.morale + moraleDelta, 25, 100),
          form: clamp(p.form + formDelta, 25, 100),
        }
      : p
  );

  const label =
    topic === 'praise'
      ? `أشاد المدرب بأداء ${target.name} مما عزز ثقته وعلاقته بالطاقم.`
      : topic === 'promise'
        ? `وعد المدرب ${target.name} بدور مهم ودقائق لعب أكبر في التشكيلة.`
        : `جلسة انضباط تكتيكي مع ${target.name} رفعت تركيزه الميداني.`;

  return {
    state: {
      ...state,
      squad: nextSquad,
      board: {
        ...state.board,
        dressingRoomMorale: clamp(state.board.dressingRoomMorale + (topic === 'discipline' ? 1 : 2), 20, 100),
      },
      news: prependNews(state.news, {
        id: `talk-${playerId}-${Date.now()}`,
        round: state.currentRound,
        headline: label,
        category: 'إدارة',
      }),
    },
    success: true,
    messageAr: label,
  };
}

export function updateDailySchedule(
  state: ManagerCareerState,
  nextSchedule: DailySchedule
): { state: ManagerCareerState; success: boolean; messageAr: string } {
  const total =
    nextSchedule.sleep +
    nextSchedule.training +
    nextSchedule.tactics +
    nextSchedule.education +
    nextSchedule.family +
    nextSchedule.rest;
  if (total !== 24) {
    return {
      state,
      success: false,
      messageAr: `يجب أن يكون مجموع ساعات اليوم 24 ساعة بالضبط (الحالي: ${total} ساعة).`,
    };
  }

  const sleepEffect = nextSchedule.sleep >= 7 ? 4 : -6;
  const familyEffect = nextSchedule.family >= 3 ? 4 : -4;
  const stressEffect = nextSchedule.training + nextSchedule.tactics >= 10 ? 5 : -4;
  const tacticsBoost = nextSchedule.tactics >= 3 ? 1 : 0;

  return {
    state: {
      ...state,
      coach: {
        ...state.coach,
        attributes: {
          ...state.coach.attributes,
          tacticalAnalysis: clamp(state.coach.attributes.tacticalAnalysis + tacticsBoost, 30, 99),
        },
      },
      personalLife: {
        ...state.personalLife,
        dailySchedule: { ...nextSchedule },
        energy: clamp(state.personalLife.energy + sleepEffect, 20, 100),
        familyHappiness: clamp(state.personalLife.familyHappiness + familyEffect, 20, 100),
        stress: clamp(state.personalLife.stress + stressEffect, 5, 100),
      },
    },
    success: true,
    messageAr: 'تم اعتماد جدولك اليومي (24/24 ساعة) وتطبيق أثره على طاقتك وحياتك المهنية!',
  };
}

export function evaluateJobInterview(
  state: ManagerCareerState,
  offerId: string,
  answers: number[]
): { acceptancePct: number; passed: boolean; confidenceBonus: number; verdictAr: string } {
  const offer = state.jobOffers.find((o) => o.id === offerId);
  if (!offer) {
    return { acceptancePct: 0, passed: false, confidenceBonus: 0, verdictAr: 'العرض لم يعد متاحاً.' };
  }
  const repGap = state.coach.reputation - offer.reputationRequired;
  const licenseBonus =
    state.coach.license === 'UEFA Pro / عالمية'
      ? 12
      : state.coach.license === 'رخصة قارية A'
        ? 8
        : state.coach.license === 'رخصة قارية B'
          ? 4
          : 0;
  // Answer scores: index 0 = balanced/ambitious (+10), index 1 = pragmatic/youth (+8), index 2 = strict/demanding (+4)
  if (answers.length === 0 || answers.length > 10 || answers.some(a => !Number.isInteger(a) || a < 0 || a > 2)) return {acceptancePct:0,passed:false,confidenceBonus:0,verdictAr:"إجابات غير صالحة."};
  const answerScore = answers.reduce((acc, idx) => acc + (idx === 0 ? 10 : idx === 1 ? 8 : 4), 0);
  const acceptancePct = clamp(Math.round(52 + repGap * 1.4 + licenseBonus + answerScore), 15, 98);
  const passed = acceptancePct >= 62;
  const confidenceBonus = acceptancePct >= 82 ? 8 : acceptancePct >= 70 ? 4 : 0;

  return {
    acceptancePct,
    passed,
    confidenceBonus,
    verdictAr: passed
      ? `نجحت في مقابلة التوظيف بنسبة قبول ${acceptancePct}%! مجلس إدارة ${offer.titleAr} مستعد لتوقيع العقد.`
      : `نسبة القبول ${acceptancePct}% غير كافية حالياً — حسّن سمعتك أو قدّم رؤية تكتيكية أكثر إقناعاً.`,
  };
}

export interface ClubFinancialReport {
  revenueTickets: number;
  revenueBroadcast: number;
  revenueSponsors: number;
  revenueCompetitionAwards: number;
  transferIncome: number;
  totalRevenue: number;
  expensePlayerWages: number;
  expenseStaffAndOps: number;
  transferSpend: number;
  totalExpenses: number;
  netBalance: number;
}

export function computeClubFinancialReport(state: ManagerCareerState): ClubFinancialReport {
  const club = getWorldClubById(state.clubId);
  const entries = (state.board.competitionFinance ?? []).filter(e => e.season === state.season && e.clubId === state.clubId && e.credit);
  const sum = (kind: string) => entries.filter(e => e.kind === kind).reduce((n,e) => n + e.amount, 0);
  const revenueCompetitionAwards = sum("participation") + sum("performance") + sum("champion");
  const revenueTickets = (state.board.seasonRevenueTickets ?? Math.round(club.strength * 240_000)) + sum("tickets");
  const revenueBroadcast = (state.board.seasonRevenueBroadcast ?? Math.round(club.strength * 420_000)) + sum("broadcast");
  const revenueSponsors = state.board.seasonRevenueSponsors ?? Math.round(club.strength * 290_000);
  const transferIncome = state.board.seasonTransferIncome ?? 0;
  const totalRevenue = revenueTickets + revenueBroadcast + revenueSponsors + transferIncome + revenueCompetitionAwards;

  const weeklyWages = state.squad.reduce((acc, p) => acc + p.salaryWeekly, 0);
  const expensePlayerWages = Math.round(weeklyWages * 32);
  const staffSum =
    state.staff.assistantLevel +
    state.staff.analystLevel +
    state.staff.fitnessLevel +
    state.staff.scoutLevel +
    state.staff.doctorLevel;
  const expenseStaffAndOps = Math.round(staffSum * 550_000 + club.strength * 85_000);
  const transferSpend = state.board.seasonTransferSpend ?? 0;
  const totalExpenses = expensePlayerWages + expenseStaffAndOps + transferSpend;

  return {
    revenueTickets,
    revenueBroadcast,
    revenueSponsors,
    revenueCompetitionAwards,
    transferIncome,
    totalRevenue,
    expensePlayerWages,
    expenseStaffAndOps,
    transferSpend,
    totalExpenses,
    netBalance: totalRevenue - totalExpenses,
  };
}

export function handleBoardRequest(
  state: ManagerCareerState,
  action: 'extra_budget' | 'upgrade_training' | 'upgrade_academy'
): { state: ManagerCareerState; success: boolean; messageAr: string } {
  if (action === 'extra_budget') {
    if (state.board.budgetRequestedThisSeason) {
      return { state, success: false, messageAr: 'سبق وتقدمت بطلب زيادة الميزانية هذا الموسم.' };
    }
    if (state.board.confidence < 68) {
      return { state, success: false, messageAr: 'رفض مجلس الإدارة الطلب — تحتاج لثقة 68% على الأقل.' };
    }
    const grant = Math.max(2_000_000, Math.round(state.board.transferBudget * 0.25));
    return {
      state: {
        ...state,
        board: {
          ...state.board,
          transferBudget: state.board.transferBudget + grant,
          budgetRequestedThisSeason: true,
        },
        news: prependNews(state.news, {
          id: `board-budget-${state.season}`,
          round: state.currentRound,
          headline: `وافق مجلس الإدارة على ضخ ${formatMoneyAr(grant)} إضافية في ميزانية الانتقالات.`,
          category: 'إدارة',
        }),
      },
      success: true,
      messageAr: `وافق المجلس على منحك ${formatMoneyAr(grant)} إضافية!`,
    };
  }

  if (action === 'upgrade_training') {
    if (state.board.trainingFacilityLevel >= 5) {
      return { state, success: false, messageAr: 'مركز التدريب في أعلى مستوى عالمي (5/5).' };
    }
    const cost = state.board.trainingFacilityLevel * 2_500_000;
    if (state.board.transferBudget < cost) {
      return { state, success: false, messageAr: `التطوير يتطلب ${formatMoneyAr(cost)} من ميزانية النادي.` };
    }
    return {
      state: {
        ...state,
        board: {
          ...state.board,
          transferBudget: state.board.transferBudget - cost,
          trainingFacilityLevel: state.board.trainingFacilityLevel + 1,
          confidence: clamp(state.board.confidence + 3, 15, 100),
        },
      },
      success: true,
      messageAr: `تم تطوير مركز التدريب إلى المستوى ${state.board.trainingFacilityLevel + 1}/5!`,
    };
  }

  // upgrade_academy
  if (state.board.youthAcademyLevel >= 5) {
    return { state, success: false, messageAr: 'أكاديمية الشباب في أعلى مستوى (5/5).' };
  }
  const cost = state.board.youthAcademyLevel * 2_000_000;
  if (state.board.transferBudget < cost) {
    return { state, success: false, messageAr: `تطوير الأكاديمية يتطلب ${formatMoneyAr(cost)}.` };
  }
  return {
    state: {
      ...state,
      board: {
        ...state.board,
        transferBudget: state.board.transferBudget - cost,
        youthAcademyLevel: state.board.youthAcademyLevel + 1,
        fansApproval: clamp(state.board.fansApproval + 3, 15, 100),
      },
    },
    success: true,
    messageAr: `تم تطوير أكاديمية الشباب إلى المستوى ${state.board.youthAcademyLevel + 1}/5!`,
  };
}

export function upgradeStaffMember(
  state: ManagerCareerState,
  role: keyof StaffState
): { state: ManagerCareerState; success: boolean; messageAr: string } {
  const current = medicalStaffLevel(state.staff[role]);
  if (current >= 5) {
    return { state, success: false, messageAr: 'وصل هذا المنصب إلى أقصى مستوى (5/5).' };
  }
  const cost = current * (role === "medicalCenterLevel" ? 1_800_000 : 900_000);
  if (state.board.transferBudget < cost) {
    return { state, success: false, messageAr: `التعاقد مع كفاءة أعلى يكلف ${formatMoneyAr(cost)}.` };
  }
  return {
    state: {
      ...state,
      staff: {
        ...state.staff,
        [role]: current + 1,
      },
      board: {
        ...state.board,
        transferBudget: state.board.transferBudget - cost,
      },
    },
    success: true,
    messageAr: `تمت ترقية الطاقم الفني إلى المستوى ${current + 1}/5!`,
  };
}

export function answerPressConference(state: ManagerCareerState, optionIdx: number): ManagerCareerState {
  if (!state.pressQuestion || state.pressQuestion.answered) return state;
  const opt = state.pressQuestion.options[optionIdx];
  if (!opt) return state;

  return {
    ...state,
    pressQuestion: { ...state.pressQuestion, answered: true },
    board: {
      ...state.board,
      confidence: clamp(state.board.confidence + opt.boardDelta, 15, 100),
      dressingRoomMorale: clamp(state.board.dressingRoomMorale + opt.moraleDelta, 20, 100),
    },
    personalLife: {
      ...state.personalLife,
      mediaRating: clamp(state.personalLife.mediaRating + opt.mediaDelta, 10, 100),
      stress: clamp(state.personalLife.stress + opt.stressDelta, 5, 100),
    },
    news: prependNews(state.news, {
      id: `press-ans-${state.currentRound}`,
      round: state.currentRound,
      headline: opt.headlineAr,
      category: 'إعلام',
    }),
  };
}

export function performPersonalLifeAction(
  state: ManagerCareerState,
  action: 'family_rest' | 'upgrade_housing' | 'upgrade_car' | 'study_license' | 'learn_language'
): { state: ManagerCareerState; success: boolean; messageAr: string } {
  const pl = state.personalLife;

  if (action === 'family_rest') {
    const cost = 15_000;
    if (pl.bankBalance < cost) {
      return { state, success: false, messageAr: 'رصيدك الشخصي غير كافٍ للرحلة العائلية.' };
    }
    return {
      state: {
        ...state,
        personalLife: {
          ...pl,
          bankBalance: pl.bankBalance - cost,
          stress: clamp(pl.stress - 22, 5, 100),
          energy: clamp(pl.energy + 18, 20, 100),
          familyHappiness: clamp(pl.familyHappiness + 10, 20, 100),
        },
      },
      success: true,
      messageAr: 'إجازة عائلية مريحة! انخفض الضغط النفسي وارتفعت طاقتك.',
    };
  }

  if (action === 'upgrade_housing') {
    if (pl.housingTier >= 3) return { state, success: false, messageAr: 'أنت بالفعل تمتلك أفخم قصر!' };
    const cost = pl.housingTier === 1 ? 450_000 : 1_800_000;
    if (pl.bankBalance < cost) {
      return { state, success: false, messageAr: `يتطلب ${formatMoneyAr(cost)} من ثروتك الشخصية.` };
    }
    return {
      state: {
        ...state,
        personalLife: {
          ...pl,
          bankBalance: pl.bankBalance - cost,
          housingTier: (pl.housingTier + 1) as 2 | 3,
          familyHappiness: clamp(pl.familyHappiness + 12, 20, 100),
          stress: clamp(pl.stress - 8, 5, 100),
        },
      },
      success: true,
      messageAr: pl.housingTier === 1 ? 'مبروك! اشتريت فيلا عائلية راقية.' : 'مبروك! انتقلت إلى قصر فاخر.',
    };
  }

  if (action === 'upgrade_car') {
    if (pl.carTier >= 3) return { state, success: false, messageAr: 'تمتلك بالفعل أسطول سيارات فاخر!' };
    const cost = pl.carTier === 1 ? 140_000 : 520_000;
    if (pl.bankBalance < cost) {
      return { state, success: false, messageAr: `يتطلب ${formatMoneyAr(cost)} من حسابك الشخصي.` };
    }
    return {
      state: {
        ...state,
        personalLife: {
          ...pl,
          bankBalance: pl.bankBalance - cost,
          carTier: (pl.carTier + 1) as 2 | 3,
          mediaRating: clamp(pl.mediaRating + 4, 10, 100),
        },
      },
      success: true,
      messageAr: pl.carTier === 1 ? 'مبروك! اشتريت سيارة رياضية فاخرة.' : 'مبروك! أضفت سيارات فارهة لأسطولك.',
    };
  }

  if (action === 'study_license') {
    const order: CoachLicense[] = ['رخصة ابتدائية', 'رخصة قارية B', 'رخصة قارية A', 'UEFA Pro / عالمية'];
    const idx = order.indexOf(state.coach.license);
    if (idx >= order.length - 1) {
      return { state, success: false, messageAr: 'تحمل بالفعل أعلى شهادة تدريبية عالمية (UEFA Pro)!' };
    }
    const cost = 45_000 * (idx + 1);
    if (pl.bankBalance < cost) {
      return { state, success: false, messageAr: `تكلفة دورة الشهادة التدريبية ${formatMoneyAr(cost)}.` };
    }
    const nextLicense = order[idx + 1];
    return {
      state: {
        ...state,
        coach: {
          ...state.coach,
          license: nextLicense,
          reputation: clamp(state.coach.reputation + 6, 10, 99),
          attributes: {
            ...state.coach.attributes,
            tacticalAnalysis: clamp(state.coach.attributes.tacticalAnalysis + 4, 30, 99),
            leadership: clamp(state.coach.attributes.leadership + 3, 30, 99),
          },
        },
        personalLife: {
          ...pl,
          bankBalance: pl.bankBalance - cost,
          stress: clamp(pl.stress + 5, 5, 100),
        },
        jobOffers: buildJobOffers(clamp(state.coach.reputation + 6, 10, 99), state.clubId,state.worldCareer),
        news: prependNews(state.news, {
          id: `lic-${Date.now()}`,
          round: state.currentRound,
          headline: `إنجاز مهني! حصول المدرب على شهادة ${nextLicense} وارتفاع سمعته العالمية.`,
          category: 'حياة',
        }),
      },
      success: true,
      messageAr: `تهانينا! حصلت على ${nextLicense} (+6 سمعة).`,
    };
  }

  // learn_language
  const candidateLangs = ['الإسبانية', 'الإنجليزية', 'الفرنسية', 'الألمانية', 'الإيطالية', 'البرتغالية', 'اليابانية'];
  const nextLang = candidateLangs.find((l) => !state.coach.languages.includes(l));
  if (!nextLang) {
    return { state, success: false, messageAr: 'تتقن بالفعل جميع اللغات الكروية الرئيسية!' };
  }
  const cost = 20_000;
  if (pl.bankBalance < cost) {
    return { state, success: false, messageAr: `دورة اللغة تكلف ${formatMoneyAr(cost)}.` };
  }
  return {
    state: {
      ...state,
      coach: {
        ...state.coach,
        languages: [...state.coach.languages, nextLang],
        attributes: {
          ...state.coach.attributes,
          manManagement: clamp(state.coach.attributes.manManagement + 3, 30, 99),
          negotiation: clamp(state.coach.attributes.negotiation + 2, 30, 99),
        },
      },
      personalLife: {
        ...pl,
        bankBalance: pl.bankBalance - cost,
      },
    },
    success: true,
    messageAr: `أتقنت اللغة ${nextLang}! تحسنت قدرتك على التواصل مع اللاعبين.`,
  };
}

export function acceptManagerJobOffer(state: ManagerCareerState, offerId: string) {
  const offer = state.jobOffers.find(o => o.id === offerId);
  if(hasCanonicalEuropeMembership(state.worldCareer)&&offer?.type==='club')return {state,success:false,messageAr:'انتقال المدرب بين الأندية يحتاج استكمال قواعد الموسم الأوروبي الجديد.'};
  if (isUnemployed(state) && offer?.type !== 'club') return {state,success:false,messageAr:'اختر وظيفة في نادٍ أولاً.'};
  if (offer?.type === 'national' && state.nationalTeamName === offer.titleAr) return {state,success:false,messageAr:'تشغل هذا المنصب بالفعل.'};
  const result = acceptManagerJobOfferBase(state, offerId);
  return result.success ? {...result,state:trackProfessionalCareer(state,result.state)} : result;
}

function acceptManagerJobOfferBase(
  state: ManagerCareerState,
  offerId: string
): { state: ManagerCareerState; success: boolean; messageAr: string } {
  const offer = state.jobOffers.find((o) => o.id === offerId);
  if (!offer) return { state, success: false, messageAr: 'العرض لم يعد متاحاً.' };
  if (state.coach.reputation < offer.reputationRequired) {
    return {
      state,
      success: false,
      messageAr: `تحتاج إلى سمعة ${offer.reputationRequired} على الأقل لتولي هذا المنصب.`,
    };
  }

  if (offer.type === 'national') {
    return {
      state: {
        ...state,
        nationalTeamName: offer.titleAr,
        coach: {
          ...state.coach,
          reputation: clamp(state.coach.reputation + 5, 10, 99),
          salaryWeekly: state.coach.salaryWeekly + Math.round(offer.salaryWeekly * 0.4),
        },
        news: prependNews(state.news, {
          id: `nat-hire-${Date.now()}`,
          round: state.currentRound,
          headline: `تكليف رسمي! تعيين ${state.coach.firstName} ${state.coach.lastName} مدرباً لـ ${offer.titleAr} إلى جانب مهمته الحالية.`,
          category: 'إدارة',
        }),
      },
      success: true,
      messageAr: `أصبحت الآن أيضاً مدرباً لـ ${offer.titleAr}!`,
    };
  }

  // Club move
  const newClub = getWorldClubById(offer.clubId ?? state.clubId);
  const newLeague = getLeagueById(state.worldCareer?.membership[newClub.id] ?? newClub.leagueId);
  const newSquad = generateClubSquad(newClub);
  const leagueClubs = careerLeagueClubs(state.worldCareer, newLeague.id);
  const sameDivision = newLeague.id===state.leagueId;
  const world=state.worldCareer;
  const continuing = !state.pendingSeasonRecap && (sameDivision || !!world && world.membership[state.clubId]===state.leagueId && world.membership[newClub.id]===newLeague.id);
  let nextWorld=world;
  let continuingFixtures=state.fixtures, continuingTable=state.table;
  if(continuing&&!sameDivision&&world){
    const schedule=combinedWorldCalendar(state);const dates=new Map(schedule.map(f=>[f.id,f.date]));
    const locks={...world.simulationDates}, overrides={...world.leagueScoreOverrides};
    for(const f of state.fixtures)if(f.played&&f.homeGoals!==null&&f.awayGoals!==null){const key=JSON.stringify([state.season,state.leagueId,f.round,f.homeClubId,f.awayClubId]);locks[key]=f.playedDate??dates.get(key)??leagueDate(state.season,f.round);overrides[key]=[f.homeGoals,f.awayGoals];}
    const results=worldLeagueResults(world,newLeague.id,currentCalendarDate(state),state.board.clock?.hour??8,schedule);
    const byKey=new Map(results.map(r=>[JSON.stringify([state.season,newLeague.id,r.round,r.home,r.away]),r]));
    continuingFixtures=generateLeagueSchedule(leagueClubs.map(c=>c.id)).map(f=>{const key=JSON.stringify([state.season,newLeague.id,f.round,f.homeClubId,f.awayClubId]),r=byKey.get(key);if(!r)return f;const date=dates.get(key)??leagueDate(state.season,f.round);locks[key]=date;overrides[key]=[r.homeGoals,r.awayGoals];return {...f,played:true,playedDate:date,homeGoals:r.homeGoals,awayGoals:r.awayGoals};});
    continuingTable=buildInitialTable(newLeague.id,world);for(const f of continuingFixtures)if(f.played)continuingTable=applyResultToTable(continuingTable,f.homeClubId,f.awayClubId,f.homeGoals!,f.awayGoals!);continuingTable=sortLeagueTable(continuingTable,newClub.countryId,continuingFixtures);
    nextWorld={...world,simulationDates:locks,leagueScoreOverrides:overrides};
  }
  const remainingRound=continuingFixtures.find(f=>!f.played&&(f.homeClubId===newClub.id||f.awayClubId===newClub.id))?.round;
  if(continuing&&remainingRound===undefined)return {state,success:false,messageAr:'انتهت مباريات النادي المستهدف لهذا الموسم.'};
  const retain=continuing&&remainingRound!==undefined;
  let nextSuperCup=state.board.superCup;
  let nextDomesticCups:DomesticCupState[]|undefined;
  if(retain&&newClub.countryId!==state.countryId&&nextWorld){
    const departing=state.board.domesticCups?.filter(c=>c.season===state.season);
    if(departing?.length)nextWorld={...nextWorld,domesticCupOverrides:{...nextWorld.domesticCupOverrides,[state.countryId]:departing}};
    const schedule=combinedWorldCalendar({...state,worldCareer:nextWorld});
    const date=currentCalendarDate(state),hour=state.board.clock?.hour??8;
    let arriving=nextWorld.domesticCupOverrides?.[newClub.countryId];
    if(!arriving?.length){const primary=worldDomesticCalendar(state.season,date,hour,schedule,nextWorld).find(c=>c.country===newClub.countryId);const def=getDomesticCupDefsByCountry(newClub.countryId).find(d=>d.id!=='en-efl-cup');const secondary=worldExtraCompetitions(nextWorld,date,hour,schedule,state.countryId).find(c=>c.id==='en-efl-cup'&&c.country===newClub.countryId);arriving=[primary&&def?adoptLegacyDomesticCup(def.id,state.season,primary.events,primary.champion,"byes" in primary?primary.byes:undefined):undefined,secondary?adoptLegacyDomesticCup('en-efl-cup',state.season,secondary.events,secondary.champion??null,secondary.entrants.filter(id=>!secondary.events.some(f=>f.round===1&&(f.home===id||f.away===id)))):undefined].filter((c):c is DomesticCupState=>!!c);}
    if(arriving?.length){nextDomesticCups=arriving.map(c=>projectDomesticCup(c,date,hour,schedule).cup).map(c=>({...c,userEliminated:c.completed?c.championClubId!==newClub.id:c.ties.some(t=>t.played&&t.winnerClubId&&t.winnerClubId!==newClub.id&&(t.homeClubId===newClub.id||t.awayClubId===newClub.id))}));nextWorld={...nextWorld,domesticCupOverrides:{...nextWorld.domesticCupOverrides,[newClub.countryId]:nextDomesticCups}};}
  }
  if(newClub.countryId!==state.countryId){
    if(retain&&nextWorld){
      if(state.board.superCup?.season===state.season)nextWorld={...nextWorld,superCupOverrides:{...nextWorld.superCupOverrides,[state.countryId]:state.board.superCup}};
      nextSuperCup=worldExtraCompetitions(nextWorld,currentCalendarDate(state),state.board.clock?.hour??8,combinedWorldCalendar(state),state.countryId).find(c=>c.country===newClub.countryId&&c.id.startsWith('super-'))?.superCup;
    }else nextSuperCup=seasonSuperCup(nextWorld,newClub.countryId,state.season);
  }

  return {
    state: {
      ...state,
      worldCareer: retain ? nextWorld : state.worldCareer,
      currentRound: retain ? remainingRound! : 1,
      totalRounds: (leagueClubs.length + leagueClubs.length % 2 - 1) * 2,
      continentId: newClub.continentId,
      countryId: newClub.countryId,
      leagueId: newLeague.id,
      clubId: newClub.id,
      trainedThisRound: false,
      youthPromotedThisSeason: false,
      squad: newSquad,
      table: retain ? continuingTable : buildInitialTable(newLeague.id, state.worldCareer),
      fixtures: retain ? continuingFixtures : generateLeagueSchedule(leagueClubs.map((c) => c.id)),
      topScorers: buildInitialTopScorers(newLeague.id, newClub.id, newSquad, state.worldCareer),
      transferMarket: buildTransferMarketForClub(newClub.id, newSquad),
      coach: {
        ...state.coach,
        salaryWeekly: offer.salaryWeekly,
      },
      board: {
        ...state.board,
        competitionStatisticsHistory: archiveCompetitionStatistics(state),
        competitionMatchDetails: undefined,
        confidence: 76,
        fansApproval: 75,
        dressingRoomMorale: 78,
        transferBudget: worldClubBudget(state.worldCareer,newClub.id),
        wageBudgetWeekly: newClub.wageBudgetWeekly,
        objectiveAr: newClub.boardObjectiveAr,
        targetMinRank: newClub.targetMinRank,
        budgetRequestedThisSeason: false,
        clock: retain ? state.board.clock : { ...DEFAULT_CLOCK },
        superCup: nextSuperCup,
        calendarSchedule: undefined,
        domesticCups: nextDomesticCups ?? (retain && newClub.countryId===state.countryId ? state.board.domesticCups?.map(c=>({...c,userEliminated:c.completed?c.championClubId!==newClub.id:c.ties.some(t=>t.played&&t.winnerClubId&&t.winnerClubId!==newClub.id&&(t.homeClubId===newClub.id||t.awayClubId===newClub.id))})) :
          getDomesticCupDefsByCountry(newClub.countryId).length > 0
            ? buildDomesticCupsForCountry(newClub.countryId, newClub.id, state.season)
            : undefined),
      },
      jobOffers: buildJobOffers(state.coach.reputation, newClub.id,nextWorld),
      pressQuestion: generatePressQuestion(1, newClub.name),
      lastMatch: null,
      pendingSeasonRecap: null,
      news: prependNews(state.news, {
        id: `move-${newClub.id}-${Date.now()}`,
        round: 1,
        headline: `انتقال مدوٍّ! ${state.coach.firstName} ${state.coach.lastName} يوقع رسمياً لتدريب ${newClub.name}.`,
        category: 'إدارة',
      }),
    },
    success: true,
    messageAr: retain ? `مرحباً بك في ${newClub.name}! تستأنف الموسم الحالي.` : `مرحباً بك في ${newClub.name}! بدأ موسم جديد مع ناديك الجديد.`,
  };
}

export function advanceManagerSeason(state: ManagerCareerState): ManagerCareerState {
  if(hasCanonicalEuropeMembership(state.worldCareer)||isUnemployed(state) || !seasonReady(state)) return state;
  if(state.season >= professionalCareer(state).contract.endSeason) return endEmployment(state,'expired');
  return trackProfessionalCareer(state, advanceManagerSeasonBase(state));
}
function advanceManagerSeasonBase(state: ManagerCareerState): ManagerCareerState {
  const recap = state.pendingSeasonRecap;
  const currentLeague = getLeagueById(state.leagueId);
  const prize = recap?.prizeMoney ?? 3_000_000;

  // Handle multi-tier promotion/relegation across all country divisions (e.g., England GB1–GB4)
  let nextLeagueId = state.leagueId;
  if (recap?.promoted && currentLeague.tier > 1) {
    const upper = WORLD_LEAGUES.find(
      (l) => l.countryId === state.countryId && l.tier === currentLeague.tier - 1
    );
    if (upper) nextLeagueId = upper.id;
  } else if (recap?.relegated) {
    const lower = WORLD_LEAGUES.find(
      (l) => l.countryId === state.countryId && l.tier === currentLeague.tier + 1
    );
    if (lower) nextLeagueId = lower.id;
  }

  let nextWorld = state.worldCareer;
  let historyCalendar: ReturnType<typeof combinedWorldCalendar> | undefined;
  if (nextWorld && nextWorld.membership[state.clubId] === state.leagueId && nextWorld.season === state.season) {
    if (!recap || state.fixtures.some(f => !f.played)) return state;
    const results = normalizeCareerResults(clubsInWorldLeague(nextWorld, state.leagueId), state.fixtures);
    state = settleCompetitionFinance(state,advanceEuropeanWorld(state,"9999-12-31"));
    historyCalendar = combinedWorldCalendar(state);
    nextWorld = finishWorldSeason(state.worldCareer!.domesticCupOverrides?.[state.countryId]&&state.board.domesticCups?.length?{...state.worldCareer!,domesticCupOverrides:{...state.worldCareer!.domesticCupOverrides,[state.countryId]:state.board.domesticCups}}:state.worldCareer!, {calendar:historyCalendar,promotionScores:state.board.promotionScores,europeanAccess:{titleHolders:europeanTitleHolders(state)},leagueId: state.leagueId, results, cupFinalists: Object.fromEntries((state.board.domesticCups ?? []).filter(c=>c.id !== "en-efl-cup" && c.completed && c.championClubId).flatMap(c=>{const f=c.ties.filter(t=>t.played&&t.stage===c.currentStage).slice(-1)[0];return f?[[state.countryId,[c.championClubId!,f.homeClubId===c.championClubId?f.awayClubId:f.homeClubId]]]:[];})), cupWinners: Object.fromEntries((state.board.domesticCups ?? []).filter(c=>c.id !== "en-efl-cup" && c.completed && c.championClubId).map(c=>[state.countryId,c.championClubId!]))});
    nextLeagueId = nextWorld.membership[state.clubId];
  }
  const nextLeague = getLeagueById(nextLeagueId);
  const clubIds = nextWorld && nextWorld.membership[state.clubId] === nextLeagueId && nextWorld.season === state.season + 1
    ? clubsInWorldLeague(nextWorld, nextLeagueId) : getClubsByLeague(nextLeague.id).map(c => c.id);
  if (!clubIds.includes(state.clubId)) {
    // Keep user's club in the newly promoted/relegated league replacing the last slot
    clubIds[clubIds.length - 1] = state.clubId;
  }

  const lifecycle = rollPlayerLifecycle(state.squad, state.season, state.totalRounds);
  const nextSquad = lifecycle.active;
  const activeIds = new Set(nextSquad.map(p => p.id));
  const dev = state.board.developmentCenter;
  const nextDev = dev ? {...dev, plans: dev.plans.filter(p => activeIds.has(p.playerId)), positionTrainings: dev.positionTrainings.filter(p => activeIds.has(p.playerId)), mentoringGroups: dev.mentoringGroups.filter(g => activeIds.has(g.mentorId)).map(g => ({...g, menteeIds:g.menteeIds.filter(id => activeIds.has(id))})).filter(g => g.menteeIds.length > 0), playerLoadById: Object.fromEntries(Object.entries(dev.playerLoadById).filter(([id]) => activeIds.has(id)))} : undefined;
  const retiredPlayers = [...(state.retiredPlayers ?? []), ...lifecycle.retired.map(player => ({player, season: state.season, clubId: state.clubId}))];

  const nextTable: LeagueRow[] = clubIds.map((id) => ({
    clubId: id,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    points: 0,
    form: [],
  }));

  const club = getWorldClubById(state.clubId);

  return {
    ...state,
    season: state.season + 1,
    worldCareer: nextWorld&&nextWorld.season===state.season+1?{...nextWorld,domesticCupOverrides:initialDomesticEditions(nextWorld.season)}:nextWorld,
    retiredPlayers,
    currentRound: 1,
    totalRounds: (clubIds.length + clubIds.length % 2 - 1) * 2,
    leagueId: nextLeague.id,
    trainedThisRound: false,
    youthPromotedThisSeason: false,
    coach: {
      ...state.coach,
      age: state.coach.age + 1,
      reputation: clamp(state.coach.reputation + (recap?.finalRank === 1 ? 5 : 1), 10, 99),
    },
    squad: nextSquad,
    board: {
      ...state.board,
      clock: { ...DEFAULT_CLOCK, date:addDays(leagueDate(state.season+1,1),-6) },
      competitionHistory: archiveCompetitionSeason(state,nextWorld,historyCalendar),
      competitionStatisticsHistory: archiveCompetitionStatistics(state), competitionMatchDetails: undefined,
      championsCareer: undefined, europeanCareers: undefined, lastMatchTravel: undefined, promotionScores: undefined, promotionPlayerStats: undefined,
      promotionHistory: [...(state.board.promotionHistory ?? []), ...(Object.keys(state.board.promotionScores ?? {}).length ? [{season:state.season,clubId:state.clubId,scores:state.board.promotionScores!,playerStats:state.board.promotionPlayerStats ?? {}}] : [])],
      superCup: seasonSuperCup(nextWorld,state.countryId,state.season+1),
      superCupHistory: [...(state.board.superCupHistory??[]),...(state.board.superCup?.champion?[state.board.superCup]:[])],
      ...(nextDev ? {developmentCenter: nextDev} : {}),
      transferBudget: state.board.transferBudget + prize,
      confidence: 78,
      budgetRequestedThisSeason: false,
      ...(getDomesticCupDefsByCountry(state.countryId).length > 0
        ? { domesticCups: buildDomesticCupsForCountry(state.countryId, state.clubId, state.season + 1) }
        : {}),
    },
    personalLife: {
      ...state.personalLife,
      stress: 20,
      energy: 95,
    },
    table: nextTable,
    fixtures: generateLeagueSchedule(clubIds),
    topScorers: buildInitialTopScorers(nextLeague.id, state.clubId, nextSquad, nextWorld),
    transferMarket: buildTransferMarketForClub(state.clubId, nextSquad),
    jobOffers: buildJobOffers(state.coach.reputation, state.clubId,nextWorld),
    pressQuestion: generatePressQuestion(1, club.name),
    lastMatch: null,
    pendingSeasonRecap: null,
    news: prependNews(state.news, {
      id: `season-${state.season + 1}`,
      round: 1,
      headline: `${lifecycle.retired.length ? `اعتزال: ${lifecycle.retired.map(p=>p.name).join("، ")}. ` : ""}انطلاق الموسم ${state.season + 1} مع ${club.name} في ${nextLeague.nameAr} ومكافأة موسم ${formatMoneyAr(prize)}.`,
      category: 'إدارة',
    }),
  };
}

export function buildEnginePlayerProxy(state: ManagerCareerState): PlayerProfile {
  const star =
    state.squad.filter((p) => p.isStarter && p.role === 'FWD').sort((a, b) => b.ca - a.ca)[0] ??
    state.squad[0];
  const parts = (star?.name ?? state.coach.firstName).split(' ');
  const ovr = star?.ca ?? 82;
  const attrs = star ? individualAttributes(star) : undefined;
  const highPressBonus = state.tactics.pressing === 'high' ? 4 : 0;

  return {
    firstName: parts[0] ?? 'النجم',
    lastName: parts.slice(1).join(' ') || '',
    position: star?.role === 'DEF' ? 'DEF' : star?.role === 'MID' ? 'MIL' : 'ATT',
    shirtNumber: star?.shirtNumber ?? 10,
    age: star?.age ?? 24,
    clubId: state.clubId,
    attributes: {
      pace: clamp((attrs?.pace ?? ovr) + highPressBonus, 20, 99),
      shooting: attrs?.finishing ?? ovr,
      passing: attrs?.passing ?? ovr,
      dribbling: attrs?.dribbling ?? ovr,
      stamina: clamp(star?.stamina ?? 88, 55, 96),
      defending: attrs?.tackling ?? ovr,
    },
    energy: star?.stamina ?? 90,
    morale: star?.morale ?? 82,
    form: star?.form ?? 80,
    xp: 0,
    level: state.season,
    salaryWeekly: star?.salaryWeekly ?? 50_000,
    marketValue: star?.marketValue ?? 20_000_000,
    contractYearsLeft: star?.contractYears ?? 3,
    seasonGoals: star?.seasonGoals ?? 0,
    seasonAssists: star?.seasonAssists ?? 0,
    seasonMatches: star?.seasonApps ?? 0,
    seasonRatingSum: 0,
    careerGoals: state.coach.careerGoalsFor,
    careerAssists: 0,
    careerMatches: state.coach.careerMatches,
    careerWins: state.coach.careerWins,
    trophies: state.coach.trophies,
  };
}

export function resolveInboxMessage(
  state: ManagerCareerState,
  messageId: string,
  accept: boolean
): { state: ManagerCareerState; success: boolean; messageAr: string } {
  const club = getWorldClubById(state.clubId);
  const currentInbox =
    state.board.inbox && state.board.inbox.length > 0
      ? state.board.inbox
      : generateInboxForRound(state.currentRound, club.name, state.squad, club.name);
  const msg = currentInbox.find((m) => m.id === messageId);
  if (!msg) return { state, success: false, messageAr: 'الرسالة غير موجودة.' };

  const updatedInbox = currentInbox.map((m) =>
    m.id === messageId ? { ...m, read: true, resolved: true } : m
  );

  let nextSquad = state.squad;
  let nextBoard = { ...state.board, inbox: updatedInbox };
  let nextCoach = state.coach;
  let nextPersonal = state.personalLife;
  let feedback = 'تمت قراءة الرسالة وأرشفتها.';

  if (accept && !msg.resolved) {
    if (msg.actionType === 'medical_rest') {
      const tired = [...state.squad].sort((a, b) => a.stamina - b.stamina)[0];
      if (tired) {
        nextSquad = state.squad.map((p) =>
          p.id === tired.id ? { ...p, stamina: clamp(p.stamina + 14, 40, 100), morale: clamp(p.morale + 4, 25, 100) } : p
        );
        feedback = `تم منح ${tired.name} جلسة استشفاء طبية (+14% لياقة)!`;
      }
    } else if (msg.actionType === 'board_meeting') {
      nextBoard = {
        ...nextBoard,
        confidence: clamp(nextBoard.confidence + 3, 15, 100),
        dressingRoomMorale: clamp(nextBoard.dressingRoomMorale + 2, 20, 100),
      };
      feedback = 'أكّدت تمسكك بالمشروع والنجوم (+3% ثقة الإدارة)!';
    } else if (msg.actionType === 'scout_shortlist') {
      nextCoach = {
        ...state.coach,
        attributes: {
          ...state.coach.attributes,
          negotiation: clamp(state.coach.attributes.negotiation + 1, 30, 99),
        },
      };
      feedback = 'تم اعتماد تقارير الكشافة (+1 تفاوض) وتحديث قائمة المراقبة!';
    } else if (msg.actionType === 'press_accept') {
      nextPersonal = {
        ...state.personalLife,
        mediaRating: clamp(state.personalLife.mediaRating + 4, 10, 100),
      };
      feedback = 'حوار إعلامي ناجح رفع تقييمك الإعلامي (+4%)!';
    }
  } else if (!accept && !msg.resolved && msg.actionType) {
    feedback = 'تم رفض الطلب وتحديث البريد.';
  }

  return {
    state: {
      ...state,
      squad: nextSquad,
      board: nextBoard,
      coach: nextCoach,
      personalLife: nextPersonal,
    },
    success: true,
    messageAr: feedback,
  };
}

export function advanceInGameTime(
  state: ManagerCareerState,
  mode: 'hour' | 'day' | 'matchday'
): { state: ManagerCareerState; messageAr: string; readyForMatch: boolean } {
  const prevClock = state.board.clock ?? DEFAULT_CLOCK;
  const fixture = nextCalendarEvent(state);
  const qualification=state.worldCareer?.qualificationRuntime?worldEuropeanCalendar(state).find(f=>!f.played):undefined;
  const next=qualification&&(!fixture||qualification.date<fixture.date||qualification.date===fixture.date&&qualification.kickoffHour<fixture.kickoffHour)?qualification:fixture;
  const target = next?.date ?? worldSeasonCompletionDate(state);
  if (!target) return {state, messageAr:'لا توجد مباراة قادمة.', readyForMatch:false};
  const {date, hour, dayIndex, changed} = advanceCalendar(state, mode, target,next?.kickoffHour??17);
  const weatherPool = ['صحو معتدل', 'مشمس ومنعش', 'غائم جزئياً', 'نسيم بارد'];
  const weatherAr = weatherPool[(dayIndex + state.currentRound) % weatherPool.length];
  const tempC = 18 + ((dayIndex * 2 + state.currentRound) % 9);

  const nextState: ManagerCareerState = {
    ...state,
    board: {
      ...state.board,
      clock: {
        date,
        dayIndex,
        hour,
        weatherAr,
        tempC,
        completedSlots: changed ? [] : prevClock.completedSlots,
      },
    },
    personalLife: {
      ...state.personalLife,
      energy: clamp(state.personalLife.energy + (changed ? 5 : -1), 20, 100),
    },
  };

  const advanced=persistCalendarSchedule(advanceWorldSimulation(persistCalendarSchedule(nextState),date,hour));
  const upcoming=nextCalendarEvent(advanced);
  const readyForMatch=!!upcoming&&(upcoming.date<date||upcoming.date===date&&hour>=upcoming.kickoffHour);
  return {
    state: advanced,
    readyForMatch,
    messageAr: readyForMatch
      ? `وصلنا إلى موعد المباراة ${date} الساعة ${String(upcoming?.kickoffHour??17).padStart(2,'0')}:00!`
      : `تقدم الوقت إلى ${DAY_NAMES_AR[dayIndex]} الساعة ${String(hour).padStart(2, '0')}:00 (${weatherAr} · ${tempC}°C).`,
  };
}

export function completeAgendaSlot(
  state: ManagerCareerState,
  slotId: string
): { state: ManagerCareerState; success: boolean; messageAr: string } {
  const prevClock = state.board.clock ?? DEFAULT_CLOCK;
  if (prevClock.completedSlots.includes(slotId)) {
    return { state, success: false, messageAr: 'تم إنجاز هذا النشاط اليوم بالفعل.' };
  }
  const slot = DAILY_TIMELINE_SLOTS.find((s) => s.id === slotId);
  if (!slot) return { state, success: false, messageAr: 'النشاط غير موجود.' };

  let nextBoard = {
    ...state.board,
    clock: {
      ...prevClock,
      hour: Math.max(prevClock.hour, slot.hour),
      completedSlots: [...prevClock.completedSlots, slotId],
    },
  };
  let nextPersonal = { ...state.personalLife };
  let nextSquad = state.squad;
  let nextCoach = state.coach;

  if (slotId === 'slot-09') {
    nextSquad = state.squad.map((p) => ({ ...p, stamina: clamp(p.stamina + 3, 35, 100) }));
  } else if (slotId === 'slot-10') {
    nextSquad = state.squad.map((p) => ({ ...p, form: clamp(p.form + 2, 25, 100) }));
  } else if (slotId === 'slot-12') {
    nextBoard = { ...nextBoard, confidence: clamp(nextBoard.confidence + 2, 15, 100) };
  } else if (slotId === 'slot-14') {
    nextCoach = {
      ...state.coach,
      attributes: {
        ...state.coach.attributes,
        tacticalAnalysis: clamp(state.coach.attributes.tacticalAnalysis + 1, 30, 99),
      },
    };
  } else if (slotId === 'slot-15') {
    nextBoard = { ...nextBoard, dressingRoomMorale: clamp(nextBoard.dressingRoomMorale + 3, 20, 100) };
  } else if (slotId === 'slot-16') {
    nextPersonal = { ...nextPersonal, mediaRating: clamp(nextPersonal.mediaRating + 2, 10, 100) };
  } else if (slotId === 'slot-18') {
    nextPersonal = { ...nextPersonal, stress: clamp(nextPersonal.stress - 4, 5, 100) };
  } else if (slotId === 'slot-21') {
    nextPersonal = {
      ...nextPersonal,
      familyHappiness: clamp(nextPersonal.familyHappiness + 5, 20, 100),
      energy: clamp(nextPersonal.energy + 4, 20, 100),
    };
  } else {
    nextPersonal = { ...nextPersonal, energy: clamp(nextPersonal.energy + 3, 20, 100) };
  }

  return {
    state: advanceWorldSimulation({
      ...state,
      board: nextBoard,
      personalLife: nextPersonal,
      squad: nextSquad,
      coach: nextCoach,
    }),
    success: true,
    messageAr: `أنجزت «${slot.titleAr}» (${slot.effectAr}).`,
  };
}

export function updateExperienceSettings(
  state: ManagerCareerState,
  patch: Partial<ExperienceSettings>
): ManagerCareerState {
  const prev = state.board.experienceSettings ?? DEFAULT_EXPERIENCE_SETTINGS;
  return {
    ...state,
    board: {
      ...state.board,
      experienceSettings: {
        ...prev,
        ...patch,
      },
    },
  };
}

export interface AnalyticsOverview {
  xgSeries: MatchXGPoint[];
  avgXGFor: number;
  avgXGAgainst: number;
  homeWinRate: number;
  awayWinRate: number;
  pressStyleNoteAr: string;
}

export function computeAnalyticsOverview(state: ManagerCareerState): AnalyticsOverview {
  const history = state.board.xgHistory ?? [];
  // Provide baseline pre-season tactical projection before league matches are played
  const baseFor = state.tactics.mentality === 'attacking' ? 2.1 : state.tactics.mentality === 'balanced' ? 1.55 : 1.15;
  const baseAgainst = state.tactics.defensiveLine === 'high' ? 1.15 : state.tactics.defensiveLine === 'standard' ? 0.95 : 0.78;
  const xgSeries: MatchXGPoint[] =
    history.length > 0
      ? history
      : [
          {
            round: 0,
            opponentShort: 'ودي 1',
            xgFor: Number((baseFor - 0.25).toFixed(2)),
            xgAgainst: Number((baseAgainst + 0.1).toFixed(2)),
            goalsFor: 2,
            goalsAgainst: 1,
            isHome: true,
          },
          {
            round: 0,
            opponentShort: 'ودي 2',
            xgFor: Number((baseFor + 0.15).toFixed(2)),
            xgAgainst: Number((baseAgainst - 0.15).toFixed(2)),
            goalsFor: 2,
            goalsAgainst: 1,
            isHome: false,
          },
          {
            round: 0,
            opponentShort: 'ودي 3',
            xgFor: Number((baseFor + 0.3).toFixed(2)),
            xgAgainst: Number(baseAgainst.toFixed(2)),
            goalsFor: 3,
            goalsAgainst: 1,
            isHome: true,
          },
        ];

  const avgXGFor = Number(
    (xgSeries.reduce((acc, p) => acc + p.xgFor, 0) / Math.max(1, xgSeries.length)).toFixed(2)
  );
  const avgXGAgainst = Number(
    (xgSeries.reduce((acc, p) => acc + p.xgAgainst, 0) / Math.max(1, xgSeries.length)).toFixed(2)
  );

  const homeMatches = xgSeries.filter((m) => m.isHome);
  const awayMatches = xgSeries.filter((m) => !m.isHome);
  const homeWinRate =
    homeMatches.length > 0
      ? Math.round((homeMatches.filter((m) => m.goalsFor > m.goalsAgainst).length / homeMatches.length) * 100)
      : 68;
  const awayWinRate =
    awayMatches.length > 0
      ? Math.round((awayMatches.filter((m) => m.goalsFor > m.goalsAgainst).length / awayMatches.length) * 100)
      : 52;

  const pressStyleNoteAr =
    state.tactics.pressing === 'high' && state.tactics.defensiveLine === 'high'
      ? 'الضغط العالي والخط المتقدم يرفعان xG والاسترجاع العالي، مع ضرورة مراقبة المساحات خلف المدافعين.'
      : state.tactics.mentality === 'defensive'
        ? 'الكتلة الدفاعية المنظمة تقلص xGA للخصم وتعتمد على التحولات السريعة.'
        : 'توازن تكتيكي مرن يمنحك استقراراً في الاستحواذ والتحولات.';

  return {
    xgSeries,
    avgXGFor,
    avgXGAgainst,
    homeWinRate,
    awayWinRate,
    pressStyleNoteAr,
  };
}

/**
 * UEFA-01: authoritative reference catalogue for the manager engine.
 * This is the live identity/discovery path, not a second career simulation.
 * The legacy simulation catalogue remains only for existing gameplay until its
 * fixture, squad, financial and persistence consumers have been migrated.
 * National team IDs are internal association-derived identities; they do not
 * assert a verified squad, ranking, eligibility or competition entry.
 */
export function getEuropeEngineCatalogue() {
  const confederation = CONFEDERATIONS.find(c => c.id === 'UEFA');
  if (!confederation) throw Error('UEFA confederation missing');
  const associations = FIFA_ASSOCIATIONS.filter(a => a.confederationId === 'UEFA');
  const associationIds = new Set(associations.map(a => a.id));
  const clubs = CLUB_REFERENCES.filter(c => associationIds.has(c.associationId));
  const clubIds = new Set(clubs.map(c => c.id));
  const competitions = COMPETITION_REFERENCES.filter(c => c.governingId === 'UEFA' ||
    c.governingId !== null && associationIds.has(c.governingId));
  const competitionIds = new Set(competitions.map(c => c.id));
  const memberships = REFERENCE_MEMBERSHIPS.filter(m => clubIds.has(m.clubId) && competitionIds.has(m.competitionId));
  const currentMemberships = memberships.filter(m => (m.edition === '2026' || m.edition === '2026/27') && m.evidence === 'VERIFIED');
  const nationalTeams = associations.map(a => Object.freeze({
    id: 'nt-' + a.id, associationId: a.id, fifaCode: a.fifaCode,
    name: a.territoryLabelEn, nameAr: a.nameAr, category: 'senior' as const,
    sex: 'male' as const, squadStatus: 'NOT_LOADED' as const,
    participationStatus: 'NOT_ASSERTED' as const
  }));
  return {
    confederation, associations, clubs, competitions, memberships, currentMemberships,
    nationalTeams, continentalInventory: UEFA_2026_INVENTORY,
    nationalTeamCompetitions: competitions.filter(c => c.governingId === 'UEFA' && c.kind === 'national-team')
  };
}

export interface GlobalSearchResult {
  type: 'squad' | 'transfer' | 'club' | 'league' | 'association' | 'national-team' | 'competition';
  id: string;
  titleAr: string;
  subtitleAr: string;
}

export function searchWorldEntities(state: ManagerCareerState, query: string): GlobalSearchResult[] {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const results: GlobalSearchResult[] = [];

  for (const p of state.squad) {
    if (p.name.toLowerCase().includes(q) || p.nationality.toLowerCase().includes(q)) {
      results.push({
        type: 'squad',
        id: p.id,
        titleAr: p.name,
        subtitleAr: `لاعب فريقك · ${p.role} · CA ${p.ca}`,
      });
    }
    if (results.length >= 4) break;
  }

  for (const t of state.transferMarket) {
    if (t.name.toLowerCase().includes(q) || t.fromClubName.toLowerCase().includes(q)) {
      results.push({
        type: 'transfer',
        id: t.id,
        titleAr: t.name,
        subtitleAr: `سوق الانتقالات · ${t.fromClubName} · CA ${t.ca}`,
      });
    }
    if (results.length >= 7) break;
  }

  // Reference identities are authoritative for Europe. Do not silently use the
  // legacy strength-based catalogue for clubs or competition names.
  const europe = getEuropeEngineCatalogue();
  const candidates: GlobalSearchResult[] = [];
  const associationById = new Map(europe.associations.map(a => [a.id,a]));
  const membershipByClub = new Map(europe.currentMemberships.map(m => [m.clubId,m]));
  const competitionById = new Map(europe.competitions.map(c => [c.id,c]));
  const match = (...values: (string|null|undefined)[]) => values.some(v => v?.toLowerCase().includes(q));
  const label = (id: string) => {
    const a=associationById.get(id);
    return a?.nameAr ?? a?.territoryLabelEn ?? id;
  };
  if(match(europe.confederation.id,europe.confederation.nameAr,europe.confederation.nameEn)) {
    candidates.push({type:'association',id:europe.confederation.id,titleAr:europe.confederation.nameAr,subtitleAr:'اتحاد قاري · UEFA'});
  }
  for(const a of europe.associations)if(match(a.id,a.fifaCode,a.territoryLabelEn,a.nameAr,a.officialName)){
    candidates.push({type:'association',id:a.id,titleAr:a.nameAr??a.territoryLabelEn,subtitleAr:'اتحاد وطني · UEFA · '+a.fifaCode});
  }
  for(const t of europe.nationalTeams)if(match(t.id,t.fifaCode,t.name,t.nameAr)){
    candidates.push({type:'national-team',id:t.id,titleAr:'منتخب '+(t.nameAr??t.name),subtitleAr:'منتخب وطني · '+t.fifaCode+' · القوائم غير محملة'});
  }
  for(const c of europe.clubs)if(match(c.id,c.name,c.shortName)){
    const m=membershipByClub.get(c.id), league=m&&competitionById.get(m.competitionId);
    candidates.push({type:'club',id:c.id,titleAr:c.name,subtitleAr:
      'نادي · '+label(c.associationId)+(league?' · '+(league.nameAr??league.nameEn)+' · '+m!.edition:' · لا توجد عضوية موسمية مؤكدة')+
      (c.teamKind==='RESERVE'?' · فريق رديف':c.teamKind==='FEDERATION_DEVELOPMENT'?' · فريق تطوير':'')});
  }
  for(const c of europe.competitions)if(match(c.id,c.nameEn,c.nameAr)){
    const kind=c.kind==='league'?'دوري':c.kind==='national-team'?'مسابقة منتخبات':c.kind==='continental-club'?'مسابقة أندية قارية':'مسابقة';
    candidates.push({type:c.kind==='league'?'league':'competition',id:c.id,titleAr:c.nameAr??c.nameEn,
      subtitleAr:kind+' · '+(c.governingId==='UEFA'?'UEFA':label(c.governingId??''))});
  }
  // Existing non-European gameplay remains available without admitting stale
  // European entries or creating fake WorldClub objects for reference-only IDs.
  for(const c of WORLD_CLUBS)if(c.continentId!=='europe'&&match(c.id,c.name,c.city)){
    candidates.push({type:'club',id:c.id,titleAr:c.name,subtitleAr:`نادي · ${c.city} · قوة ${c.strength}`});
  }
  for(const l of WORLD_LEAGUES)if(l.continentId!=='europe'&&match(l.id,l.nameAr,l.officialName)){
    candidates.push({type:'league',id:l.id,titleAr:l.nameAr,subtitleAr:`دوري · ${l.tierLabelAr} · سمعة ${l.reputation}`});
  }
  const score=(r:GlobalSearchResult)=>r.id.toLowerCase()===q||r.titleAr.toLowerCase()===q?0:r.titleAr.toLowerCase().startsWith(q)?1:2;
  candidates.sort((a,b)=>score(a)-score(b)||a.titleAr.localeCompare(b.titleAr)||a.id.localeCompare(b.id));
  return [...results,...candidates].slice(0,12);
}

/** Run after repository dependencies are installed; no writes to careers. */
export function checkEuropeEngineCatalogue() {
  const c=getEuropeEngineCatalogue();
  if(c.associations.length!==55||c.nationalTeams.length!==55||CLUB_REFERENCES.length!==2192||REFERENCE_MEMBERSHIPS.length!==2840)throw Error('UEFA catalogue baseline mismatch');
  if(new Set(c.nationalTeams.map(t=>t.id)).size!==55||c.currentMemberships.length!==1990)throw Error('UEFA identity or membership mismatch');
  if(c.continentalInventory.clubs.length!==237||c.continentalInventory.counts.leaguePhase.primary!==108)throw Error('UEFA participant baseline mismatch');
  if(!['uefa-euro','uefa-nations-league'].every(id=>c.nationalTeamCompetitions.some(x=>x.id===id)))throw Error('Missing senior national competitions');
  const state={squad:[],transferMarket:[]} as unknown as ManagerCareerState;
  for(const [query,id] of [['uefa-euro','uefa-euro'],['fa-lie','fa-lie'],['nt-fa-eng','nt-fa-eng'],['ref-club-hr-dinamo-zagreb','ref-club-hr-dinamo-zagreb'],['ucl','ucl']]){
    if(!searchWorldEntities(state,query).some(r=>r.id===id))throw Error('Reference search failed: '+query);
  }
  return {associations:c.associations.length,nationalTeams:c.nationalTeams.length,clubs:c.clubs.length,competitions:c.competitions.length,currentMemberships:c.currentMemberships.length};
}

export const CUP_STAGE_LABELS_AR: readonly [string, string, string, string] = [
  'دور الـ16',
  'ربع النهائي',
  'نصف النهائي',
  'النهائي',
];

export function getCupStageLabelAr(stage: CupStageIndex, finalVenueAr?: string, stageCount = 4): string {
  if (stage === stageCount-1) {
    return finalVenueAr ? `النهائي — ${finalVenueAr}` : 'النهائي';
  }
  return stageCount-stage===2 ? "نصف النهائي" : stageCount-stage===3 ? "ربع النهائي" : `دور الـ${2**(stageCount-stage)}`;
}

export function buildDomesticCupsForCountry(countryId:string,userClubId:string,season:number):DomesticCupState[]{return createDomesticEditions(countryId,userClubId,season);}

export function buildEnglishDomesticCups(userClubId: string, season: number): DomesticCupState[] {
  return buildDomesticCupsForCountry('england', userClubId, season);
}

export function buildMoroccanDomesticCups(userClubId: string, season: number): DomesticCupState[] {
  return buildDomesticCupsForCountry('morocco', userClubId, season);
}

export function playDomesticCupRound(
  state: ManagerCareerState,
  cupId: DomesticCupId,
  seed?: number,
  supplied?: {fixtureId:string;homeGoals:number;awayGoals:number},
  background?: {date:string;hour:number}
): { state: ManagerCareerState; success: boolean; messageAr: string } {
  if(isUnemployed(state)&&!background) return {state,success:false,messageAr:'لا تدرب نادياً حالياً.'};
  const cups = state.board.domesticCups ?? [];
  const cupIdx = cups.findIndex((c) => c.id === cupId);
  if (cupIdx === -1) {
    return { state, success: false, messageAr: 'هذه البطولة غير متاحة لهذا النادي.' };
  }

  const cup = cups[cupIdx];
  if (cup.completed) {
    return { state, success: false, messageAr: `انتهت بطولة ${cup.nameAr} لهذا الموسم بالفعل.` };
  }

  const stage = cup.currentStage;
  const pending = cup.ties.filter(t=>t.stage===stage&&!t.played);
  if(supplied && (!pending.some(t=>t.id===supplied.fixtureId&&(t.homeClubId===state.clubId||t.awayClubId===state.clubId))||![supplied.homeGoals,supplied.awayGoals].every(n=>Number.isSafeInteger(n)&&n>=0)))return {state,success:false,messageAr:"نتيجة غير صالحة."};
  const secondLeg = pending.some(t=>t.leg===2);
  if(!pending.length)return {state,success:false,messageAr:"لا توجد مباريات معلقة."};
  const unified=!!state.worldCareer?.domesticCupOverrides?.[state.countryId];
  const perTie=unified?new Map(combinedWorldCalendar(state).map(f=>[f.id,f])):undefined;
  const scheduledTie=(t:CupTie)=>perTie?.get(domesticWorldId(cup.season,t.id));
  const dueDate=cupDate(state,cupIdx,stage,secondLeg?2:1);
  if(background&&(!unified&&(dueDate>background.date||(dueDate===background.date&&background.hour<17))||pending.every(t=>t.homeClubId===state.clubId||t.awayClubId===state.clubId)))return {state,success:false,messageAr:"لا توجد مباريات منافسين مستحقة."};
  const firstLeg = !secondLeg && domesticTwoLeg(cup,stage);
  const event=nextCalendarEvent(state);
  const scheduledDate = background?dueDate:[dueDate,currentCalendarDate(state),event?.cupId===cupId?event.date: ""].sort().pop()!;
  const finalVenue = cup.finalVenueAr ?? (cup.code === 'MARP' ? 'المركب الرياضي الأمير مولاي عبد الله — الرباط' : 'ملعب ويمبلي — لندن');
  const stageLabel = getCupStageLabelAr(stage, finalVenue, cup.stageCount);
  const cupSeedOffset = cupId === 'en-fa-cup' ? 113 : cupId === 'en-efl-cup' ? 337 : 619;
  let rand = seededRandom(
    seed ?? state.season * 2029 + stage * 541 + (secondLeg?7919:0) + cupSeedOffset + state.currentRound * 19
  );

  const userSquadOvr = computeSquadOverall(state.squad);
  const tac = computeTacticalModifier(state.tactics, state.squad, state.coach, state.staff);
  const moraleBonus = (state.board.dressingRoomMorale - 70) * 0.08;

  const sampleGoals = (lambda: number) => {
    let g = 0;
    for (let i = 0; i < 6; i++) {
      if (rand() < lambda / 5.4) g++;
    }
    return clamp(g, 0, 6);
  };

  const stageWinners: string[] = [];

  const updatedTies = cup.ties.map((tie) => {
    if (tie.stage !== stage || tie.played || (background&&(tie.homeClubId===state.clubId||tie.awayClubId===state.clubId))) return tie;

    if(background){const f=scheduledTie(tie),date=f?.date??scheduledDate,hour=f?.kickoffHour??17;if(date>background.date||date===background.date&&hour>background.hour)return tie;return simulateDomesticOpponent(cup,tie,date);}
    if(unified&&supplied&&tie.id!==supplied.fixtureId)return tie;
    const homeClub = getWorldClubById(tie.homeClubId);
    const awayClub = getWorldClubById(tie.awayClubId);
    const homeIsUser = tie.homeClubId === state.clubId;
    const awayIsUser = tie.awayClubId === state.clubId;

    const homeStr = homeIsUser
      ? userSquadOvr + tac.attackBonus * 0.6 + tac.defenseBonus * 0.4 + moraleBonus + 1.8
      : homeClub.strength + 1.8;
    const awayStr = awayIsUser
      ? userSquadOvr + tac.attackBonus * 0.6 + tac.defenseBonus * 0.4 + moraleBonus
      : awayClub.strength;

    let homeGoals = sampleGoals(clamp(1.25 + (homeStr - awayStr) * 0.055 + (rand() - 0.5) * 0.6, 0.3, 3.8));
    let awayGoals = sampleGoals(clamp(1.05 + (awayStr - homeStr) * 0.055 + (rand() - 0.5) * 0.6, 0.25, 3.6));

    const recorded=supplied?.fixtureId===tie.id;
    if(recorded){homeGoals=supplied!.homeGoals;awayGoals=supplied!.awayGoals;}
    if(firstLeg) return {...tie,leg:1 as const,played:true,playedDate:scheduledDate,homeGoals,awayGoals,winnerClubId:null};
    const prior = secondLeg ? cup.ties.find(t=>t.id===tie.firstLegId) : undefined;
    if(secondLeg && !prior) throw Error("Missing first leg");
    let [aggHome,aggAway]=aggregateScore(homeGoals,awayGoals,prior);
    const playedExtraTime = !recorded && aggHome === aggAway && usesExtraTime(cupId, stage, cup.stageCount??4);
    if (playedExtraTime) {
      homeGoals += sampleGoals(clamp((1.25+(homeStr-awayStr)*0.055)/3,0.1,1.2));
      awayGoals += sampleGoals(clamp((1.05+(awayStr-homeStr)*0.055)/3,0.1,1.2));
    }
    [aggHome,aggAway]=aggregateScore(homeGoals,awayGoals,prior);
    let winnerClubId: string;
    let decidedByPenalties = false;
    let penScoreAr: string | undefined;

    if (aggHome > aggAway) {
      winnerClubId = tie.homeClubId;
    } else if (aggAway > aggHome) {
      winnerClubId = tie.awayClubId;
    } else {
      decidedByPenalties = true;
      const homePenBias = 0.5 + (homeStr - awayStr) * 0.008;
      const homeWinsPen = rand() < clamp(homePenBias, 0.35, 0.68);
      winnerClubId = homeWinsPen ? tie.homeClubId : tie.awayClubId;
      const winPen = 4 + Math.floor(rand() * 2);
      const losePen = winPen - 1;
      penScoreAr = homeWinsPen ? `${winPen}-${losePen} ر.ت` : `${losePen}-${winPen} ر.ت`;
    }

    stageWinners.push(winnerClubId);
    return {
      ...tie,
      played: true,
      playedDate: scheduledDate,
      homeGoals,
      awayGoals,
      winnerClubId,
      ...(secondLeg?{aggregateHomeGoals:aggHome,aggregateAwayGoals:aggAway}:{}),
      ...(playedExtraTime ? { playedExtraTime: true } : {}),
      ...(decidedByPenalties ? { decidedByPenalties: true, penScoreAr } : {}),
    };
  });

  if(updatedTies.every((t,i)=>t===cup.ties[i]))return {state,success:false,messageAr:"لا توجد مباريات مستحقة."};
  // Keep completed AI ties in the same stage; wait for the managed match.
  if(updatedTies.some(t=>t.stage===stage&&!t.played)){
    const t=unified&&supplied?updatedTies.find(t=>t.id===supplied.fixtureId&&t.played):undefined;
    const trip=t?travelPlan(state,{...t,round:stage+1,date:scheduledDate}):undefined;
    const won=!!t?.winnerClubId&&t.winnerClubId===state.clubId,lost=!!t?.winnerClubId&&!won;
    const pressing=state.tactics.pressing==='high'?14:state.tactics.pressing==='medium'?10:7;
    const next={...state,coach:won?{...state.coach,reputation:clamp(state.coach.reputation+1,10,99)}:state.coach,squad:trip?state.squad.map(p=>({...p,...afterMatchFitness(p,pressing,state.staff.fitnessLevel,trip.burden)})):state.squad,board:{...state.board,transferBudget:state.board.transferBudget-(trip?.cost??0),lastMatchTravel:trip?travelRecord(state,trip):state.board.lastMatchTravel,confidence:clamp(state.board.confidence+(won?3:lost?-2:0),15,100),fansApproval:clamp(state.board.fansApproval+(won?4:lost?-3:0),15,100),domesticCups:cups.map((c,i)=>i===cupIdx?{...cup,ties:updatedTies,userEliminated:cup.userEliminated||lost}:c)}};
    return {state:next,success:true,messageAr:t?"سُجلت نتيجة المباراة؛ في انتظار باقي الدور.":"تمت محاكاة مباريات المنافسين."};
  }
  stageWinners.splice(0,stageWinners.length,...updatedTies.filter(t=>t.stage===stage&&(secondLeg?t.leg===2:t.leg!==2)&&t.winnerClubId).map(t=>t.winnerClubId!));
  const userTieResult: CupTie | null =
    updatedTies.find(
      (t) => t.stage === stage && (secondLeg?t.leg===2:t.leg!==2) && (!unified||!background||!cup.ties.find(x=>x.id===t.id)?.played) && (t.homeClubId === state.clubId || t.awayClubId === state.clubId)
    ) ?? null;

  const advanced=advanceDomesticBracket(cup,updatedTies);
  const {currentStage:nextStage,completed,championClubId,ties:allTies}=advanced;

  const cupTrip = userTieResult ? travelPlan(state,{...userTieResult,round:stage+1,date:scheduledDate}) : null;
  const cupPressing = state.tactics.pressing === 'high' ? 14 : state.tactics.pressing === 'medium' ? 10 : 7;
  const userWonTie = userTieResult ? userTieResult.winnerClubId === state.clubId : false;
  const userEliminated = cup.userEliminated || (!firstLeg && userTieResult !== null && !userWonTie);
  const userWonCup = completed && championClubId === state.clubId;

  const updatedCup: DomesticCupState = {
    ...cup,
    currentStage: nextStage,
    completed,
    userEliminated,
    championClubId,
    ties: allTies,
  };

  const nextCups = cups.map((c, idx) => (idx === cupIdx ? updatedCup : c));
  const club = getWorldClubById(state.clubId);

  let nextTrophies = state.coach.trophies;
  let budgetBonus = 0;
  let repDelta = 0;
  let confDelta = 0;
  let fansDelta = 0;
  let headline = '';
  let messageAr = '';

  if(firstLeg) { headline= `انتهى ذهاب ${stageLabel} — ${cup.nameAr}`; messageAr= "انتهت مباراة الذهاب؛ الحسم في الإياب."; } else if (userWonCup) {
    budgetBonus = cup.prizeMoneyWinner;
    repDelta = cup.id === 'en-fa-cup' ? 5 : cup.id === 'ma-coupe-du-trone' ? 4 : 3;
    confDelta = 8;
    fansDelta = 10;
    const trophy: TrophyRecord = {
      id: `trophy-s${state.season}-${cup.id}`,
      season: state.season,
      title: `بطل ${cup.nameAr}`,
      clubName: club.name,
      leagueName: cup.nameAr,
    };
    nextTrophies = [trophy, ...state.coach.trophies].slice(0, 40);
    headline = `تتويج تاريخي في ${finalVenue}! ${club.name} يحصد لقب ${cup.nameAr} ومكافأة ${formatMoneyAr(budgetBonus)}!`;
    messageAr = `مبروك التتويج بلقب ${cup.nameAr} (${finalVenue}) (+${formatMoneyAr(budgetBonus)})!`;
  } else if (userTieResult) {
    const oppId =
      userTieResult.homeClubId === state.clubId ? userTieResult.awayClubId : userTieResult.homeClubId;
    const opp = getWorldClubById(oppId);
    const scoreStr = `${userTieResult.homeGoals} - ${userTieResult.awayGoals}${
      userTieResult.penScoreAr ? ` (${userTieResult.penScoreAr})` : ''
    }`;
    if (userWonTie) {
      budgetBonus = Math.round(cup.prizeMoneyWinner * 0.15);
      repDelta = 1;
      confDelta = 3;
      fansDelta = 4;
      headline = `${club.name} يتأهل في ${cup.nameAr} بعد تجاوز ${opp.name} (${scoreStr}) في ${stageLabel}.`;
      messageAr = `تأهل رائع في ${cup.nameAr}! فزت على ${opp.name} (${scoreStr}) وتأهلت إلى ${getCupStageLabelAr(nextStage, finalVenue, cup.stageCount)}.`;
    } else {
      confDelta = -2;
      fansDelta = -3;
      headline = `خروج ${club.name} من ${cup.nameAr} أمام ${opp.name} (${scoreStr}) في ${stageLabel}.`;
      messageAr = `انتهت مغامرة ${cup.nameAr} أمام ${opp.name} (${scoreStr}) في ${stageLabel}.`;
    }
  } else if (completed && championClubId) {
    const champ = getWorldClubById(championClubId);
    headline = `${champ.name} يُتوَّج بلقب ${cup.nameAr} للموسم ${state.season} (${finalVenue}).`;
    messageAr = `انتهى نهائي ${cup.nameAr} بتتويج ${champ.name}!`;
  } else {
    headline = `اكتملت نتائج ${stageLabel} من ${cup.nameAr}.`;
    messageAr = `تمت محاكاة ${stageLabel} في ${cup.nameAr}.`;
  }

  return {
    state: recordSimulatedCompetitionDetails(state,trackProfessionalCareer(state, {
      ...state,
      squad: cupTrip ? state.squad.map(p=>({...p,...afterMatchFitness(p,cupPressing,state.staff.fitnessLevel,cupTrip.burden)})) : state.squad,
      coach: {
        ...state.coach,
        reputation: clamp(state.coach.reputation + repDelta, 10, 99),
        trophies: nextTrophies,
      },
      board: {
        ...state.board,
        transferBudget: state.board.transferBudget + (unified?0:budgetBonus) - (cupTrip?.cost??0),
        lastMatchTravel: cupTrip ? travelRecord(state,cupTrip) : state.board.lastMatchTravel,
        confidence: clamp(state.board.confidence + confDelta, 15, 100),
        fansApproval: clamp(state.board.fansApproval + fansDelta, 15, 100),
        domesticCups: nextCups,
        clock: background?state.board.clock:{...(state.board.clock ?? DEFAULT_CLOCK),date:addDays(scheduledDate,1),dayIndex:weekday(addDays(scheduledDate,1)),hour:8,completedSlots:[]},
      },
      news: prependNews(state.news, {
        id: `cup-${cup.id}-s${state.season}-st${stage}${secondLeg?"-leg2":""}`,
        round: state.currentRound,
        headline,
        category: 'مباراة',
      }),
    }),cup.id,cup.ties.map(t=>({...t,round:t.stage})),allTies.filter(t=>t.id!==supplied?.fixtureId).map(t=>({...t,round:t.stage}))),
    success: true,
    messageAr,
  };
}

export function saveManagerCareerToStorage(state: ManagerCareerState, uid?: string): boolean {
  try {
    if(hasCanonicalEuropeMembership(state.worldCareer)){validateWorldCareer(state.worldCareer!);validateCanonicalCareerSnapshot(state);}
    localStorage.setItem(uid ? `${MANAGER_STORAGE_KEY}:${uid}` : MANAGER_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    // Preserve the last successfully stored snapshot; never truncate historical data.
    return false;
  }
}

export function loadManagerCareerFromStorage(uid?: string): ManagerCareerState | null {
  try {
    const raw = localStorage.getItem(uid ? `${MANAGER_STORAGE_KEY}:${uid}` : MANAGER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = unwrapCareerStorage(JSON.parse(raw)) as ManagerCareerState;
    if (parsed?.version !== 2 || !parsed.coach || !Array.isArray(parsed.squad) || !Array.isArray(parsed.fixtures)) {
      return null;
    }
    if(parsed.worldCareer)validateWorldCareer(parsed.worldCareer);
    validateCanonicalCareerSnapshot(parsed);
    validatePromotionSnapshot(parsed);
    validateCompetitionStatistics(parsed);
    validateCompetitionHistory(parsed);
    return repairSavedTactics(parsed);
  } catch {
    return null;
  }
}

export function clearManagerCareerStorage(uid?: string): void {
  try {
    localStorage.removeItem(uid ? `${MANAGER_STORAGE_KEY}:${uid}` : MANAGER_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function recordPromotionMatch(state:ManagerCareerState,input:{fixtureId:string;homeGoals:number;awayGoals:number;simulated:boolean;stats:DetailedMatchStats;events:MatchEvent[];managerRating:number;scorersSummaryAr:string[];userScorers?:Array<{playerId:string;playerName:string;isAssist?:boolean}>}):ManagerCareerState {
 const f=nextCalendarEvent(state);
 if(isUnemployed(state)||f?.competitionType!=="promotion"||f.id!==input.fixtureId||![input.homeGoals,input.awayGoals].every(n=>Number.isSafeInteger(n)&&n>=0))return state;
 const {homeGoals,awayGoals}=input;
 const penalties=homeGoals===awayGoals? (seededRandom(state.season*1301+f.round*97+f.id.split('').reduce((a,c)=>a+c.charCodeAt(0),0))()>=0.5?[5,4]:[4,5]) as [number,number]:undefined;
 const playedDate=[f.date,currentCalendarDate(state)].sort()[1];
 const score={home:f.homeClubId,away:f.awayClubId,homeGoals,awayGoals,playedDate,...(penalties?{penalties}:{})};
 const homeWins=homeGoals>awayGoals||(homeGoals===awayGoals&&penalties![0]>penalties![1]);
 const outcome=homeWins===(f.homeClubId===state.clubId)?'V':'D';
 const userHome=f.homeClubId===state.clubId;
 const myGoals=userHome?homeGoals:awayGoals, oppGoals=userHome?awayGoals:homeGoals;
 const eligible=state.squad.filter(p=>p.isStarter&&p.injuredRounds===0);
 const counts=new Map<string,{goals:number;assists:number;apps:number;yellow:number}>();
 for(const p of eligible)counts.set(p.id,{goals:0,assists:0,apps:1,yellow:0});
 let goals=0,assists=0;
 for(const scorer of input.userScorers??[]){const row=counts.get(scorer.playerId);if(!row)continue;if(scorer.isAssist){if(assists<myGoals){row.assists++;assists++;}}else if(goals<myGoals){row.goals++;goals++;}}
 for(const event of input.events){if(event.team!==(userHome?'home':'away')||event.type!=='yellow')continue;const matches=eligible.filter(p=>p.name===event.playerName);if(matches.length===1)counts.get(matches[0].id)!.yellow++;}
 const trip=travelPlan(state,{...f,date:playedDate});
 const pressing=state.tactics.pressing==='high'?14:state.tactics.pressing==='medium'?10:7;
 const squad=state.squad.map(p=>{const row=counts.get(p.id);return {...p,...afterMatchFitness(p,pressing,state.staff.fitnessLevel,trip.burden),morale:row?clamp(p.morale+(outcome==='V'?4:-4),30,100):p.morale,form:row?clamp(p.form+(outcome==='V'?3:-3),30,100):p.form};});
 const coach={...state.coach,careerMatches:state.coach.careerMatches+1,careerWins:state.coach.careerWins+(myGoals>oppGoals?1:0),careerDraws:state.coach.careerDraws+(myGoals===oppGoals?1:0),careerLosses:state.coach.careerLosses+(myGoals<oppGoals?1:0),careerGoalsFor:state.coach.careerGoalsFor+myGoals,careerGoalsAgainst:state.coach.careerGoalsAgainst+oppGoals};
 const next:ManagerCareerState={...state,squad,coach,lastMatch:{...input,round:f.round,homeClubId:f.homeClubId,awayClubId:f.awayClubId,userClubId:state.clubId,outcome,seasonCompleted:false,events:penalties?[...input.events,{minute:90,team:homeWins?'home':'away',type:'tactic',playerName:'ركلات الترجيح',detailAr:`ركلات الترجيح: ${penalties.join(' - ')}`}]:input.events},board:{...state.board,lastMatchTravel:travelRecord(state,trip),promotionPlayerStats:{...state.board.promotionPlayerStats,[f.id]:Object.fromEntries(counts)},promotionScores:{...state.board.promotionScores,[f.id]:score},clock:{...state.board.clock!,date:playedDate,hour:playedDate===currentCalendarDate(state)?Math.max(17,state.board.clock?.hour??8):17,dayIndex:weekday(playedDate)}}};
 return recordCompetitionDetail(state,next,"promotion",{...f,played:true,homeGoals,awayGoals,playedDate},input);
}
export function playPromotionCareer(state:ManagerCareerState):ManagerCareerState {const f=nextCalendarEvent(state);if(f?.competitionType!=="promotion")return state;const sim=simulateDetailedMatch(state,f,state.season*1301+f.round*97+state.coach.careerMatches*31);return recordPromotionMatch(state,{...sim,fixtureId:f.id,simulated:true});}
