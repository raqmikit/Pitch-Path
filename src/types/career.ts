import type { WorldCareer } from '../game/worldCareerEngine';
import type { ProfessionalCareer } from '../game/professionalCareer';
export type ContinentId = 'europe' | 'africa' | 'americas' | 'asia';

export type PlayerRole = 'GK' | 'DEF' | 'MID' | 'FWD';
export type LegacyPosition = 'ATT' | 'MIL' | 'DEF';
export type Position = LegacyPosition;
export type DivisionTier = 1 | 2 | 3 | 4;
export type DomesticCupId = 'en-fa-cup' | 'en-efl-cup' | 'ma-coupe-du-trone' | 'de-dfb-pokal' | 'es-copa-del-rey' | 'it-coppa-italia' | 'fr-coupe-de-france' | 'pt-taca' | 'be-cup' | 'nl-knvb' | 'tr-cup' | 'gr-cup';
export type CupStageIndex = number;

export interface CupTie {
  scheduledDate?: string;
  leg?: 1 | 2;
  firstLegId?: string;
  aggregateHomeGoals?: number;
  aggregateAwayGoals?: number;
  playedDate?: string;
  id: string;
  stage: CupStageIndex;
  homeClubId: string;
  awayClubId: string;
  played: boolean;
  homeGoals: number | null;
  awayGoals: number | null;
  winnerClubId: string | null;
  playedExtraTime?: boolean;
  decidedByPenalties?: boolean;
  penScoreAr?: string;
}

export interface DomesticCupState {
  legacySingleLeg?: boolean;
  id: DomesticCupId;
  code: string;
  nameAr: string;
  officialName: string;
  season: number;
  currentStage: CupStageIndex;
  stageCount?: number;
  preliminaryByes?: string[];
  entrantIds?: string[];
  completed: boolean;
  userEliminated: boolean;
  championClubId: string | null;
  prizeMoneyWinner: number;
  finalVenueAr?: string;
  summaryAr?: string;
  ties: CupTie[];
}

export type AppScreen = 'title' | 'setup' | 'hub' | 'match';
export type GameLifecycleState = 'title' | 'playing' | 'paused' | 'gameover';

export type FormationId =
  | '4-4-2'
  | '4-3-3'
  | '4-2-3-1'
  | '4-1-4-1'
  | '4-3-2-1'
  | '4-2-2-2'
  | '4-4-1-1'
  | '4-1-2-1-2'
  | '4-5-1'
  | '3-4-3'
  | '3-5-2'
  | '3-4-2-1'
  | '3-4-1-2'
  | '3-6-1'
  | '5-3-2'
  | '5-4-1'
  | '5-2-3'
  | '5-2-1-2';
export type Mentality = 'defensive' | 'balanced' | 'attacking';
export type PressingStyle = 'low' | 'medium' | 'high';
export type DefensiveLine = 'deep' | 'standard' | 'high';
export type TempoStyle = 'slow' | 'normal' | 'fast';
export type BuildUpStyle = 'short' | 'mixed' | 'direct';

// 41 Authentic Tactical Player Roles & Duties
export type TacticalRoleId =
  // Goalkeeper (3)
  | 'goalkeeper'
  | 'sweeper_keeper'
  | 'ball_playing_gk'
  // Defenders (10)
  | 'central_defender'
  | 'ball_playing_defender'
  | 'no_nonsense_defender'
  | 'libero'
  | 'wide_centre_back'
  | 'full_back'
  | 'wing_back'
  | 'inverted_full_back'
  | 'inverted_wing_back'
  | 'complete_wing_back'
  // Midfielders (12)
  | 'defensive_midfielder'
  | 'anchor'
  | 'half_back'
  | 'deep_lying_playmaker'
  | 'ball_winning_midfielder'
  | 'box_to_box'
  | 'central_midfielder'
  | 'advanced_playmaker'
  | 'regista'
  | 'roaming_playmaker'
  | 'mezzala'
  | 'carrilero'
  // Attacking Midfielders & Wingers (9)
  | 'winger'
  | 'inverted_winger'
  | 'inside_forward'
  | 'wide_playmaker'
  | 'attacking_midfielder'
  | 'shadow_striker'
  | 'trequartista'
  | 'enganche'
  | 'raumdeuter'
  // Forwards (7)
  | 'advanced_forward'
  | 'poacher'
  | 'target_forward'
  | 'complete_forward'
  | 'pressing_forward'
  | 'deep_lying_forward'
  | 'false_nine';

export type RoleDuty = 'defend' | 'support' | 'attack' | 'automatic';

export interface TeamInstructionsState {
  // Phase 1: In Possession
  width: 'narrow' | 'standard' | 'wide';
  passingLength: 'short' | 'mixed' | 'direct';
  playOutOfDefense: boolean;
  focusPlay: 'balanced' | 'left' | 'right' | 'both_flanks' | 'middle';
  passIntoSpace: boolean;
  overlapFlanks: boolean;
  underlapFlanks: boolean;
  crossStyle: 'low' | 'whipped' | 'floated' | 'mixed';
  creativeFreedom: 'disciplined' | 'balanced' | 'expressive';
  // Phase 2: Transitions
  onLoss: 'counter_press' | 'regroup';
  onWin: 'counter_attack' | 'hold_shape';
  gkDistributionSpeed: 'fast' | 'normal' | 'slow';
  gkDistributionType: 'short_cb' | 'roll_fb' | 'long_fwd' | 'mixed';
  // Phase 3: Out of Possession
  pressLine: 'low' | 'mid' | 'high';
  offsideTrap: boolean;
  preventCrosses: boolean;
  tackleIntensity: 'stay_on_feet' | 'normal' | 'get_stuck_in';
  markingType: 'zonal' | 'tight_man';
}

export interface PlayerIndividualInstructions {
  shootFrequency: 'less' | 'normal' | 'more';
  dribbleFrequency: 'less' | 'normal' | 'more';
  passRisk: 'safe' | 'normal' | 'risky';
  positioning: 'hold' | 'normal' | 'roam';
  widthBehavior: 'cut_inside' | 'normal' | 'stay_wider';
  pressIntensity: 'less' | 'normal' | 'urgent';
  markTighter: boolean;
}

export interface TacticalSlotAssignment {
  slotIndex: number; // 0..10
  playerId: string | null;
  roleId: TacticalRoleId;
  duty: RoleDuty;
  customX?: number; // 8..92 (% pitch width)
  customY?: number; // 10..92 (% pitch length)
  instructions?: Partial<PlayerIndividualInstructions>;
}

export interface SetPieceRoutineConfig {
  penaltyTakers: string[]; // player IDs priority order
  cornerLeftTakers: string[];
  cornerRightTakers: string[];
  freeKickTakers: string[];
  throwInTakers: string[];
  attackingCornerRoutine: 'near_post' | 'far_post' | 'short' | 'edge_of_box' | 'mixed';
  defendingCornerSetup: 'zonal' | 'man' | 'hybrid';
  attackingFreeKickRoutine: 'direct_shot' | 'far_post_cross' | 'short_combo';
  throwInRoutine: 'short' | 'long_box' | 'quick';
}

export interface TacticalPreset {
  id: string;
  nameAr: string;
  formation: FormationId;
  inPossessionShape: FormationId;
  outOfPossessionShape: FormationId;
  mentality: Mentality;
  pressing: PressingStyle;
  defensiveLine: DefensiveLine;
  tempo: TempoStyle;
  buildUp: BuildUpStyle;
  teamInstructions: TeamInstructionsState;
  savedAtRound: number;
}

export interface AdvancedTacticsState {
  inPossessionShape: FormationId;
  outOfPossessionShape: FormationId;
  slots: TacticalSlotAssignment[];
  captainId: string | null;
  viceCaptainId: string | null;
  teamInstructions: TeamInstructionsState;
  setPieces: SetPieceRoutineConfig;
  presets: TacticalPreset[];
  tacticalFamiliarity: number; // 30..100
  undoStack?: Array<{
    formation: FormationId;
    inPossessionShape: FormationId;
    outOfPossessionShape: FormationId;
    slots: TacticalSlotAssignment[];
    teamInstructions: TeamInstructionsState;
  }>;
  redoStack?: Array<{
    formation: FormationId;
    inPossessionShape: FormationId;
    outOfPossessionShape: FormationId;
    slots: TacticalSlotAssignment[];
    teamInstructions: TeamInstructionsState;
  }>;
}

// 20 Authentic Individual Development Plan (IDP) Templates
export type DevelopmentPlanTemplateId =
  | 'poacher_finisher'
  | 'speed_winger'
  | 'modern_playmaker'
  | 'defensive_anchor'
  | 'box_to_box_engine'
  | 'modern_ball_cb'
  | 'attacking_fullback'
  | 'sweeper_goalkeeper'
  | 'team_leader'
  | 'wonderkid_project'
  | 'weak_foot_mastery'
  | 'physical_athleticism'
  | 'tactical_iq'
  | 'spatial_positioning'
  | 'set_piece_specialist'
  | 'injury_rehab'
  | 'form_recovery'
  | 'veteran_maintenance'
  | 'position_conversion'
  | 'utility_versatility';

export interface IndividualDevelopmentPlan {
  playerId: string;
  templateId: DevelopmentPlanTemplateId;
  targetRoleId: TacticalRoleId;
  timeframeMonths: 1 | 3 | 6 | 12 | 24;
  intensity: 'light' | 'medium' | 'high';
  progressPct: number; // 0..100
  startRound: number;
  kpiLabelAr: string;
  targetGain: number;
  achievedGain: number;
}

export interface PositionTrainingPlan {
  playerId: string;
  targetRole: PlayerRole;
  targetTacticalRoleId: TacticalRoleId;
  familiarityPct: number; // 0..100
  roundsSpent: number;
}

export interface MentoringGroup {
  id: string;
  nameAr: string;
  mentorId: string;
  menteeIds: string[];
  focusAr: string;
  compatibilityScore: number; // 20..100
  roundsActive: number;
}

export interface DevelopmentSnapshot {
  round: number;
  avgCa: number;
  youthAvgCa: number;
  avgLoad: number;
  completedPlans: number;
}

export interface DevelopmentCenterState {
  plans: IndividualDevelopmentPlan[];
  positionTrainings: PositionTrainingPlan[];
  mentoringGroups: MentoringGroup[];
  weeklyIntensity: 'recovery' | 'balanced' | 'intense';
  playerLoadById: Record<string, number>; // 0..100 accumulated weekly training load
  history: DevelopmentSnapshot[];
}

// 3D Football Gameplay & Match Engine Configuration
export type Match3DMode = 'play' | 'coach' | 'highlights' | 'sim' | 'commentary';
export type Match3DCameraId =
  | 'broadcast'
  | 'dynamic'
  | 'tele'
  | 'wide'
  | 'tactical'
  | 'behind_player'
  | 'coach_sideline'
  | 'top_down';
export type Match3DWeatherId = 'sunny_day' | 'overcast' | 'night_floodlights' | 'rain';
export type Match3DGraphicsQuality = 'low' | 'medium' | 'high' | 'ultra';
export type Match3DDifficulty = 'beginner' | 'amateur' | 'professional' | 'world_class' | 'legendary' | 'ultimate';

export interface Match3DSettings {
  mode: Match3DMode;
  camera: Match3DCameraId;
  weather: Match3DWeatherId;
  graphics: Match3DGraphicsQuality;
  difficulty: Match3DDifficulty;
  durationMinutes: 4 | 6 | 8 | 10 | 15;
  showRadar: boolean;
  showPlayerNames: boolean;
  showAutoSwitch: boolean;
  engineType: '3d' | '2d';
}

export type CoachLicense = 'رخصة ابتدائية' | 'رخصة قارية B' | 'رخصة قارية A' | 'UEFA Pro / عالمية';
export type CoachPhilosophy =
  | 'ضغط عالٍ وهجوم شامل (نموذج فليك)'
  | 'الاستحواذ وبناء اللعب القصير'
  | 'التحولات السريعة والهجمات المرتدة'
  | 'التنظيم الدفاعي والصلابة التكتيكية';

export type CoachBackground = 'مدرب محترف — نموذج فليك' | 'لاعب دولي سابق' | 'مدرب أكاديمية شباب' | 'مدرب مبتدئ من الصفر';
export type CoachRoleType = 'مدير فني شامل (First Team Manager)' | 'مدرب رئيسي (Head Coach)' | 'مدير رياضي ومدرب (General Manager)';
export type HistoricalEraId = '2026' | '2010' | '2006' | '1998' | '1970';
export type TransferDealType = 'permanent' | 'loan';

export interface DailySchedule {
  sleep: number;
  training: number;
  tactics: number;
  education: number;
  family: number;
  rest: number;
}

export type RealismLevel = 'simple' | 'advanced' | 'realistic' | 'hardcore';

export interface ExperienceSettings {
  realismLevel: RealismLevel;
  hideExactAttributes: boolean;
  enableTaxes: boolean;
  autoSave: boolean;
  manualTraining: boolean;
  theme: 'dark' | 'light';
}

export interface InboxMessage {
  id: string;
  time: string;
  senderAr: string;
  roleAr: string;
  subjectAr: string;
  bodyAr: string;
  category: 'urgent' | 'decision' | 'info' | 'private';
  read: boolean;
  resolved?: boolean;
  actionType?: 'medical_rest' | 'press_accept' | 'scout_shortlist' | 'board_meeting';
  expiresHours?: number;
}

export interface BankTransaction {
  id: string;
  labelAr: string;
  amount: number;
  round: number;
  type: 'income' | 'expense';
}

export interface InGameClock {
  date?: string;
  dayIndex: number; // 0..6 (Mon..Sun)
  hour: number; // 7..23
  weatherAr: string;
  tempC: number;
  completedSlots: string[];
}

export interface MatchXGPoint {
  round: number;
  opponentShort: string;
  xgFor: number;
  xgAgainst: number;
  goalsFor: number;
  goalsAgainst: number;
  isHome: boolean;
}

export interface WorldContinent {
  id: ContinentId;
  order: number;
  nameAr: string;
  confederation: string;
  subtitleAr: string;
  continentalCupAr: string;
}

export interface WorldCountry {
  id: string;
  continentId: ContinentId;
  nameAr: string;
  code: string;
  languageAr: string;
  currencySymbol: string;
}

export interface WorldLeague {
  id: string;
  countryId: string;
  continentId: ContinentId;
  nameAr: string;
  officialName: string;
  transfermarktCode?: string;
  tier: DivisionTier;
  tierLabelAr: string;
  reputation: number; // 1..100
  promotionSpots: number;
  relegationSpots: number;
  continentalSpots: number;
  prizeMoneyChampion: number;
}

export interface WorldClub {
  id: string;
  leagueId: string;
  countryId: string;
  continentId: ContinentId;
  tier: DivisionTier;
  name: string;
  shortName: string;
  city: string;
  stadium: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  strength: number; // 55..92
  transferBudget: number;
  wageBudgetWeekly: number;
  boardObjectiveAr: string;
  targetMinRank: number;
  starPlayers: Array<{
    name: string;
    role: PlayerRole;
    age: number;
    nationality: string;
    ca: number;
    pa: number;
    shirtNumber: number;
  }>;
}

// Keep alias for compatibility with 2D MatchEngine & ClubCrest
export interface Club {
  id: string;
  name: string;
  shortName: string;
  division: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  strength: number;
  stadium: string;
}

export interface PlayerSeasonRecord {
  season: number; age: number; ca: number; marketValue: number; apps: number; goals: number; assists: number;
}

export interface SquadPlayer {
  representation?: ReturnType<typeof import('../data/global/careerOfficials').generatedTransferRepresentation>;
  id: string;
  name: string;
  role: PlayerRole;
  age: number;
  nationality: string;
  shirtNumber: number;
  ca: number; // Current Ability 45..99
  pa: number; // Potential Ability 50..99
  stamina: number; // 0..100
  morale: number; // 0..100
  form: number; // 0..100
  marketValue: number;
  salaryWeekly: number;
  contractYears: number;
  isStarter: boolean;
  injuredRounds: number;
  chronicFatigue?: number; // persistent 0..100
  medical?: import("../game/medicalEngine").MedicalRecord;
  seasonGoals: number;
  seasonAssists: number;
  seasonApps: number;
  relationship?: number; // 0..100 with coach
  isLoan?: boolean;
  developmentHistory?: PlayerSeasonRecord[];
  attributeProgress?: { season: number; abilityGain: number; skillGain: number; values: Record<string, number> };
  preferredFoot?: 'يمين' | 'يسار';
}

export interface TacticalSetup {
  formation: FormationId;
  mentality: Mentality;
  pressing: PressingStyle;
  defensiveLine: DefensiveLine;
  tempo: TempoStyle;
  buildUp: BuildUpStyle;
}

export interface CoachAttributes {
  tacticalAnalysis: number; // 30..99
  leadership: number;
  youthDevelopment: number;
  manManagement: number;
  negotiation: number;
  pressingMastery: number;
}

export interface CoachProfile {
  firstName: string;
  lastName: string;
  age: number;
  nationality: string;
  background: CoachBackground;
  license: CoachLicense;
  philosophy: CoachPhilosophy;
  languages: string[];
  reputation: number; // 1..100
  attributes: CoachAttributes;
  salaryWeekly: number;
  careerMatches: number;
  careerWins: number;
  careerDraws: number;
  careerLosses: number;
  careerGoalsFor: number;
  careerGoalsAgainst: number;
  trophies: TrophyRecord[];
}

export interface PersonalLifeState {
  bankBalance: number;
  housingTier: 1 | 2 | 3; // 1: شقة، 2: فيلا، 3: قصر
  carTier: 1 | 2 | 3; // 1: عادية، 2: رياضية، 3: فاخرة
  stress: number; // 0..100 (higher = more tired/stressed)
  energy: number; // 0..100
  familyHappiness: number; // 0..100
  mediaRating: number; // 0..100
  dailySchedule?: DailySchedule;
  sleepQuality?: number; // 0..100
  health?: number; // 0..100
  jobSatisfaction?: number; // 0..100
  bankTransactions?: BankTransaction[];
}

export interface StaffState {
  assistantLevel: number; // 1..5
  analystLevel: number; // 1..5
  fitnessLevel: number; // 1..5
  scoutLevel: number; // 1..5
  doctorLevel: number; // 1..5
  physioLevel?: number; // 1..5
  medicalCenterLevel?: number; // 1..5
}

export interface BoardState {
  confidence: number; // 0..100
  fansApproval: number; // 0..100
  dressingRoomMorale: number; // 0..100
  transferBudget: number;
  wageBudgetWeekly: number;
  trainingFacilityLevel: number; // 1..5
  youthAcademyLevel: number; // 1..5
  objectiveAr: string;
  targetMinRank: number;
  budgetRequestedThisSeason: boolean;
  coachRoleAr?: CoachRoleType;
  eraId?: HistoricalEraId;
  competitionMatchDetails?: import("../game/competitionStatistics").MatchDetail[];
  competitionHistory?: import("../game/competitionHistory").CompetitionSeasonHistory[];
  competitionStatisticsHistory?: import("../game/competitionStatistics").StatisticsArchive[];
  competitionAIAccounts?: import("../game/competitionFinance").FinanceEntry[];
  competitionFinance?: import("../game/competitionFinance").FinanceEntry[];
  seasonRevenueTickets?: number;
  seasonRevenueBroadcast?: number;
  seasonRevenueSponsors?: number;
  seasonTransferIncome?: number;
  seasonTransferSpend?: number;
  clock?: InGameClock;
  calendarSchedule?: {season:number;clubId:string;dates:Record<string,string>};
  lastMatchTravel?: {season:number;clubId:string;date:string};
  inbox?: InboxMessage[];
  experienceSettings?: ExperienceSettings;
  xgHistory?: MatchXGPoint[];
  domesticCups?: DomesticCupState[];
  promotionPlayerStats?: Record<string,Record<string,{goals:number;assists:number;apps:number;yellow:number}>>;
  promotionHistory?: Array<{season:number; clubId:string; scores:NonNullable<BoardState["promotionScores"]>; playerStats:NonNullable<BoardState["promotionPlayerStats"]>}>;
  promotionScores?: import("../game/promotionEngine").PromotionScores;
  superCup?: import("../game/superCupEngine").SuperCup;
  superCupHistory?: import("../game/superCupEngine").SuperCup[];
  europeanCareers?: Partial<Record<"europa"|"conference", import("../game/championsCareerEngine").ChampionsCareer>>;
  championsCareer?: import("../game/championsCareerEngine").ChampionsCareer;
  advancedTactics?: AdvancedTacticsState;
  developmentCenter?: DevelopmentCenterState;
  match3DSettings?: Match3DSettings;
}

export interface LeagueRow {
  clubId: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  points: number;
  form: Array<'V' | 'N' | 'D'>;
}

export interface Fixture {
  playedDate?: string;
  id: string;
  round: number;
  homeClubId: string;
  awayClubId: string;
  played: boolean;
  homeGoals: number | null;
  awayGoals: number | null;
}

export interface TopScorerRow {
  id: string;
  name: string;
  clubId: string;
  goals: number;
  assists: number;
  isUserClub: boolean;
}

export interface TransferTarget {
  id: string;
  name: string;
  role: PlayerRole;
  age: number;
  nationality: string;
  fromClubName: string;
  continentId: ContinentId;
  ca: number;
  pa: number;
  marketValue: number;
  askingPrice: number;
  wageDemandWeekly: number;
}

export interface JobOffer {
  id: string;
  type: 'club' | 'national';
  clubId?: string;
  titleAr: string;
  countryNameAr: string;
  leagueNameAr: string;
  reputationRequired: number;
  salaryWeekly: number;
  transferBudget: number;
  objectiveAr: string;
}

export interface NewsItem {
  id: string;
  round: number;
  headline: string;
  category: 'مباراة' | 'انتقالات' | 'إدارة' | 'إعلام' | 'حياة';
}

export interface TrophyRecord {
  id: string;
  season: number;
  title: string;
  clubName: string;
  leagueName: string;
}

export interface MatchEvent {
  playerId?: string;
  minute: number;
  team: 'home' | 'away';
  type: 'goal' | 'chance' | 'yellow' | 'red' | 'save' | 'tactic';
  dismissal?: 'direct' | 'second_yellow';
  playerName: string;
  detailAr: string;
}

export interface DetailedMatchStats {
  homePossession: number;
  awayPossession: number;
  homeShots: number;
  awayShots: number;
  homeShotsOnTarget: number;
  awayShotsOnTarget: number;
  homeBigChances: number;
  awayBigChances: number;
  homePassAccuracy: number;
  awayPassAccuracy: number;
  homeXG: number;
  awayXG: number;
  homeCorners: number;
  awayCorners: number;
  homePPDA?: number;
  awayPPDA?: number;
  homeFieldTilt?: number;
  awayFieldTilt?: number;
  homeProgressivePasses?: number;
  awayProgressivePasses?: number;
  homeHighTurnovers?: number;
  awayHighTurnovers?: number;
}

export interface MatchSummary {
  official?: ReturnType<typeof import('../data/global/careerOfficials').generatedMatchOfficial>;
  fixtureId: string;
  round: number;
  homeClubId: string;
  awayClubId: string;
  homeGoals: number;
  awayGoals: number;
  userClubId: string;
  outcome: 'V' | 'N' | 'D';
  managerRating: number; // 4.0..10.0
  simulated: boolean;
  seasonCompleted: boolean;
  stats: DetailedMatchStats;
  events: MatchEvent[];
  scorersSummaryAr: string[];
}

export interface PressQuestion {
  id: string;
  journalistAr: string;
  outletAr: string;
  questionAr: string;
  answered: boolean;
  options: Array<{
    labelAr: string;
    toneAr: string;
    moraleDelta: number;
    boardDelta: number;
    mediaDelta: number;
    stressDelta: number;
    headlineAr: string;
  }>;
}

export interface SeasonRecap {
  season: number;
  clubId: string;
  leagueId: string;
  finalRank: number;
  points: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  championClubId: string;
  promoted: boolean;
  relegated: boolean;
  qualifiedContinental: boolean;
  boardVerdictAr: string;
  trophiesWon: TrophyRecord[];
  prizeMoney: number;
}

export interface ManagerCareerState {
  /** Cloud-only identity for a newly started career; absent in legacy saves. */
  syncCareerId?: string;
  retiredPlayers?: { player: SquadPlayer; season: number; clubId: string }[];
  worldCareer?: WorldCareer;
  professional?: ProfessionalCareer;
  version: 2;
  season: number;
  currentRound: number;
  totalRounds: number;
  continentId: ContinentId;
  countryId: string;
  leagueId: string;
  clubId: string;
  nationalTeamName: string | null;
  trainedThisRound: boolean;
  youthPromotedThisSeason: boolean;
  coach: CoachProfile;
  tactics: TacticalSetup;
  squad: SquadPlayer[];
  board: BoardState;
  staff: StaffState;
  personalLife: PersonalLifeState;
  table: LeagueRow[];
  fixtures: Fixture[];
  topScorers: TopScorerRow[];
  transferMarket: TransferTarget[];
  jobOffers: JobOffer[];
  news: NewsItem[];
  pressQuestion: PressQuestion | null;
  lastMatch: MatchSummary | null;
  pendingSeasonRecap: SeasonRecap | null;
}

export interface TrainingDrillDef {
  id: 'gegenpress' | 'finishing' | 'possession' | 'defense' | 'recovery';
  nameAr: string;
  subtitleAr: string;
  focusAr: string;
  staminaDelta: number;
  moraleDelta: number;
  formDelta: number;
  coachAttr: keyof CoachAttributes;
}

export interface PlayerAttributes {
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  stamina: number;
  defending: number;
}

// Adapter type for the 2D Canvas MatchEngine player entity
export interface PlayerProfile {
  firstName: string;
  lastName: string;
  position: LegacyPosition;
  shirtNumber: number;
  age: number;
  clubId: string;
  attributes: PlayerAttributes;
  energy: number;
  morale: number;
  form: number;
  xp: number;
  level: number;
  salaryWeekly: number;
  marketValue: number;
  contractYearsLeft: number;
  seasonGoals: number;
  seasonAssists: number;
  seasonMatches: number;
  seasonRatingSum: number;
  careerGoals: number;
  careerAssists: number;
  careerMatches: number;
  careerWins: number;
  trophies: TrophyRecord[];
}
