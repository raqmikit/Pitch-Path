import {nextSuspensions} from './disciplineEngine';
import { advanceMedical, afterTrainingFatigue, repairMedicalLineup, matchReadiness } from "./medicalEngine";
import { progressPlayer, individualAttributes } from './playerEngine';
import {
  AdvancedTacticsState,
  DevelopmentCenterState,
  DevelopmentPlanTemplateId,
  FormationId,
  IndividualDevelopmentPlan,
  ManagerCareerState,
  Match3DSettings,
  MentoringGroup,
  PlayerIndividualInstructions,
  PlayerRole,
  PositionTrainingPlan,
  RoleDuty,
  SetPieceRoutineConfig,
  SquadPlayer,
  TacticalPreset,
  TacticalRoleId,
  TacticalSetup,
  TacticalSlotAssignment,
  TeamInstructionsState,
} from '../types/career';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

// ============================================================================
// 1. ALL 18 AUTHENTIC FORMATIONS + SLOT COORDINATES & DEFAULT ROLES
// ============================================================================

export interface FormationSlotTemplate {
  x: number; // 0..100 (left to right on pitch)
  y: number; // 0..100 (top=attacking goal, bottom=own goal)
  role: PlayerRole;
  lineLabelAr: string;
  defaultRoleId: TacticalRoleId;
  defaultDuty: RoleDuty;
}

export interface FormationMeta {
  id: FormationId;
  category: '4_def' | '3_def' | '5_def';
  labelAr: string;
  styleTagAr: string;
  attackMod: number;
  defenseMod: number;
  possessionMod: number;
  widthMod: number;
  slots: FormationSlotTemplate[];
}

const GK: FormationSlotTemplate = {
  x: 50,
  y: 90,
  role: 'GK',
  lineLabelAr: 'حارس',
  defaultRoleId: 'sweeper_keeper',
  defaultDuty: 'support',
};

export const ALL_FORMATIONS: FormationMeta[] = [
  {
    id: '4-2-3-1',
    category: '4_def',
    labelAr: '4-2-3-1 (نموذج فليك)',
    styleTagAr: 'توازن وضغط عالٍ',
    attackMod: 1.4,
    defenseMod: 0.5,
    possessionMod: 2.5,
    widthMod: 1.0,
    slots: [
      GK,
      { x: 14, y: 72, role: 'DEF', lineLabelAr: 'ظهير أيسر', defaultRoleId: 'wing_back', defaultDuty: 'attack' },
      { x: 37, y: 75, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'ball_playing_defender', defaultDuty: 'defend' },
      { x: 63, y: 75, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 86, y: 72, role: 'DEF', lineLabelAr: 'ظهير أيمن', defaultRoleId: 'full_back', defaultDuty: 'support' },
      { x: 36, y: 56, role: 'MID', lineLabelAr: 'ارتكاز أيسر', defaultRoleId: 'deep_lying_playmaker', defaultDuty: 'defend' },
      { x: 64, y: 56, role: 'MID', lineLabelAr: 'ارتكاز أيمن', defaultRoleId: 'ball_winning_midfielder', defaultDuty: 'support' },
      { x: 18, y: 34, role: 'FWD', lineLabelAr: 'جناح أيسر', defaultRoleId: 'inside_forward', defaultDuty: 'attack' },
      { x: 50, y: 37, role: 'MID', lineLabelAr: 'صانع ألعاب', defaultRoleId: 'attacking_midfielder', defaultDuty: 'attack' },
      { x: 82, y: 34, role: 'FWD', lineLabelAr: 'جناح أيمن', defaultRoleId: 'inverted_winger', defaultDuty: 'support' },
      { x: 50, y: 15, role: 'FWD', lineLabelAr: 'مهاجم صريح', defaultRoleId: 'advanced_forward', defaultDuty: 'attack' },
    ],
  },
  {
    id: '4-3-3',
    category: '4_def',
    labelAr: '4-3-3 هجومي',
    styleTagAr: 'استحواذ وأطراف',
    attackMod: 1.6,
    defenseMod: 0.2,
    possessionMod: 3.0,
    widthMod: 1.4,
    slots: [
      GK,
      { x: 14, y: 72, role: 'DEF', lineLabelAr: 'ظهير أيسر', defaultRoleId: 'wing_back', defaultDuty: 'support' },
      { x: 37, y: 75, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'ball_playing_defender', defaultDuty: 'defend' },
      { x: 63, y: 75, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 86, y: 72, role: 'DEF', lineLabelAr: 'ظهير أيمن', defaultRoleId: 'inverted_wing_back', defaultDuty: 'support' },
      { x: 26, y: 49, role: 'MID', lineLabelAr: 'وسط أيسر', defaultRoleId: 'mezzala', defaultDuty: 'attack' },
      { x: 50, y: 58, role: 'MID', lineLabelAr: 'محور ارتكاز', defaultRoleId: 'anchor', defaultDuty: 'defend' },
      { x: 74, y: 49, role: 'MID', lineLabelAr: 'وسط أيمن', defaultRoleId: 'box_to_box', defaultDuty: 'support' },
      { x: 18, y: 23, role: 'FWD', lineLabelAr: 'جناح أيسر', defaultRoleId: 'inside_forward', defaultDuty: 'attack' },
      { x: 50, y: 15, role: 'FWD', lineLabelAr: 'رأس حربة', defaultRoleId: 'complete_forward', defaultDuty: 'attack' },
      { x: 82, y: 23, role: 'FWD', lineLabelAr: 'جناح أيمن', defaultRoleId: 'winger', defaultDuty: 'attack' },
    ],
  },
  {
    id: '4-4-2',
    category: '4_def',
    labelAr: '4-4-2 كلاسيكي',
    styleTagAr: 'تنظيم وخطان متماسكين',
    attackMod: 0.9,
    defenseMod: 1.2,
    possessionMod: 0.0,
    widthMod: 1.1,
    slots: [
      GK,
      { x: 14, y: 73, role: 'DEF', lineLabelAr: 'ظهير أيسر', defaultRoleId: 'full_back', defaultDuty: 'support' },
      { x: 37, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 63, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 86, y: 73, role: 'DEF', lineLabelAr: 'ظهير أيمن', defaultRoleId: 'full_back', defaultDuty: 'support' },
      { x: 14, y: 46, role: 'MID', lineLabelAr: 'جناح أيسر', defaultRoleId: 'winger', defaultDuty: 'support' },
      { x: 38, y: 51, role: 'MID', lineLabelAr: 'وسط دفاعي', defaultRoleId: 'ball_winning_midfielder', defaultDuty: 'defend' },
      { x: 62, y: 51, role: 'MID', lineLabelAr: 'وسط محوري', defaultRoleId: 'box_to_box', defaultDuty: 'support' },
      { x: 86, y: 46, role: 'MID', lineLabelAr: 'جناح أيمن', defaultRoleId: 'inverted_winger', defaultDuty: 'attack' },
      { x: 36, y: 19, role: 'FWD', lineLabelAr: 'مهاجم أول', defaultRoleId: 'deep_lying_forward', defaultDuty: 'support' },
      { x: 64, y: 17, role: 'FWD', lineLabelAr: 'مهاجم ثانٍ', defaultRoleId: 'advanced_forward', defaultDuty: 'attack' },
    ],
  },
  {
    id: '4-1-4-1',
    category: '4_def',
    labelAr: '4-1-4-1 دفاعي متوازن',
    styleTagAr: 'إغلاق المساحات والارتداد',
    attackMod: 0.4,
    defenseMod: 1.7,
    possessionMod: 1.2,
    widthMod: 0.9,
    slots: [
      GK,
      { x: 14, y: 73, role: 'DEF', lineLabelAr: 'ظهير أيسر', defaultRoleId: 'full_back', defaultDuty: 'defend' },
      { x: 37, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 63, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'ball_playing_defender', defaultDuty: 'defend' },
      { x: 86, y: 73, role: 'DEF', lineLabelAr: 'ظهير أيمن', defaultRoleId: 'full_back', defaultDuty: 'support' },
      { x: 50, y: 61, role: 'MID', lineLabelAr: 'محور وحيد', defaultRoleId: 'anchor', defaultDuty: 'defend' },
      { x: 14, y: 42, role: 'MID', lineLabelAr: 'وسط أيسر', defaultRoleId: 'winger', defaultDuty: 'support' },
      { x: 38, y: 45, role: 'MID', lineLabelAr: 'وسط داخلي', defaultRoleId: 'central_midfielder', defaultDuty: 'support' },
      { x: 62, y: 45, role: 'MID', lineLabelAr: 'وسط داخلي', defaultRoleId: 'mezzala', defaultDuty: 'attack' },
      { x: 86, y: 42, role: 'MID', lineLabelAr: 'وسط أيمن', defaultRoleId: 'inverted_winger', defaultDuty: 'support' },
      { x: 50, y: 17, role: 'FWD', lineLabelAr: 'رأس حربة', defaultRoleId: 'pressing_forward', defaultDuty: 'attack' },
    ],
  },
  {
    id: '4-3-2-1',
    category: '4_def',
    labelAr: '4-3-2-1 (شجرة الميلاد)',
    styleTagAr: 'كثافة العمق والإبداع',
    attackMod: 1.1,
    defenseMod: 0.9,
    possessionMod: 3.1,
    widthMod: -0.5,
    slots: [
      GK,
      { x: 14, y: 72, role: 'DEF', lineLabelAr: 'ظهير أيسر', defaultRoleId: 'complete_wing_back', defaultDuty: 'attack' },
      { x: 37, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 63, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'ball_playing_defender', defaultDuty: 'defend' },
      { x: 86, y: 72, role: 'DEF', lineLabelAr: 'ظهير أيمن', defaultRoleId: 'complete_wing_back', defaultDuty: 'attack' },
      { x: 27, y: 54, role: 'MID', lineLabelAr: 'محور أيسر', defaultRoleId: 'carrilero', defaultDuty: 'support' },
      { x: 50, y: 58, role: 'MID', lineLabelAr: 'ريجيستا', defaultRoleId: 'regista', defaultDuty: 'support' },
      { x: 73, y: 54, role: 'MID', lineLabelAr: 'محور أيمن', defaultRoleId: 'ball_winning_midfielder', defaultDuty: 'defend' },
      { x: 35, y: 34, role: 'MID', lineLabelAr: 'صانع ألعاب', defaultRoleId: 'trequartista', defaultDuty: 'attack' },
      { x: 65, y: 34, role: 'MID', lineLabelAr: 'مهاجم ظل', defaultRoleId: 'shadow_striker', defaultDuty: 'attack' },
      { x: 50, y: 16, role: 'FWD', lineLabelAr: 'مهاجم صريح', defaultRoleId: 'complete_forward', defaultDuty: 'attack' },
    ],
  },
  {
    id: '4-2-2-2',
    category: '4_def',
    labelAr: '4-2-2-2 (مربع الضغط)',
    styleTagAr: 'ضغط عكسي وعمق مزدوج',
    attackMod: 1.7,
    defenseMod: 0.3,
    possessionMod: 1.4,
    widthMod: 0.2,
    slots: [
      GK,
      { x: 14, y: 72, role: 'DEF', lineLabelAr: 'ظهير أيسر', defaultRoleId: 'wing_back', defaultDuty: 'attack' },
      { x: 37, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'ball_playing_defender', defaultDuty: 'defend' },
      { x: 63, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 86, y: 72, role: 'DEF', lineLabelAr: 'ظهير أيمن', defaultRoleId: 'wing_back', defaultDuty: 'attack' },
      { x: 36, y: 57, role: 'MID', lineLabelAr: 'ارتكاز', defaultRoleId: 'defensive_midfielder', defaultDuty: 'defend' },
      { x: 64, y: 57, role: 'MID', lineLabelAr: 'ارتكاز', defaultRoleId: 'deep_lying_playmaker', defaultDuty: 'support' },
      { x: 28, y: 37, role: 'MID', lineLabelAr: 'صانع أيسر', defaultRoleId: 'advanced_playmaker', defaultDuty: 'support' },
      { x: 72, y: 37, role: 'MID', lineLabelAr: 'صانع أيمن', defaultRoleId: 'shadow_striker', defaultDuty: 'attack' },
      { x: 37, y: 17, role: 'FWD', lineLabelAr: 'مهاجم أول', defaultRoleId: 'pressing_forward', defaultDuty: 'attack' },
      { x: 63, y: 17, role: 'FWD', lineLabelAr: 'مهاجم ثانٍ', defaultRoleId: 'advanced_forward', defaultDuty: 'attack' },
    ],
  },
  {
    id: '4-4-1-1',
    category: '4_def',
    labelAr: '4-4-1-1 منضبط',
    styleTagAr: 'ترابط الخطوط والانضباط',
    attackMod: 0.7,
    defenseMod: 1.4,
    possessionMod: 0.8,
    widthMod: 0.9,
    slots: [
      GK,
      { x: 14, y: 73, role: 'DEF', lineLabelAr: 'ظهير أيسر', defaultRoleId: 'full_back', defaultDuty: 'support' },
      { x: 37, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 63, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 86, y: 73, role: 'DEF', lineLabelAr: 'ظهير أيمن', defaultRoleId: 'full_back', defaultDuty: 'defend' },
      { x: 15, y: 47, role: 'MID', lineLabelAr: 'جناح أيسر', defaultRoleId: 'winger', defaultDuty: 'support' },
      { x: 38, y: 53, role: 'MID', lineLabelAr: 'وسط', defaultRoleId: 'deep_lying_playmaker', defaultDuty: 'defend' },
      { x: 62, y: 53, role: 'MID', lineLabelAr: 'وسط', defaultRoleId: 'box_to_box', defaultDuty: 'support' },
      { x: 85, y: 47, role: 'MID', lineLabelAr: 'جناح أيمن', defaultRoleId: 'wide_playmaker', defaultDuty: 'support' },
      { x: 50, y: 31, role: 'MID', lineLabelAr: 'مهاجم مساند', defaultRoleId: 'shadow_striker', defaultDuty: 'attack' },
      { x: 50, y: 15, role: 'FWD', lineLabelAr: 'رأس حربة', defaultRoleId: 'target_forward', defaultDuty: 'support' },
    ],
  },
  {
    id: '4-1-2-1-2',
    category: '4_def',
    labelAr: '4-1-2-1-2 (دايموند)',
    styleTagAr: 'هيمنة وسط الملعب',
    attackMod: 1.4,
    defenseMod: 0.6,
    possessionMod: 3.4,
    widthMod: -0.7,
    slots: [
      GK,
      { x: 14, y: 71, role: 'DEF', lineLabelAr: 'ظهير أيسر', defaultRoleId: 'wing_back', defaultDuty: 'attack' },
      { x: 37, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'ball_playing_defender', defaultDuty: 'defend' },
      { x: 63, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 86, y: 71, role: 'DEF', lineLabelAr: 'ظهير أيمن', defaultRoleId: 'wing_back', defaultDuty: 'attack' },
      { x: 50, y: 61, role: 'MID', lineLabelAr: 'ارتكاز', defaultRoleId: 'half_back', defaultDuty: 'defend' },
      { x: 30, y: 47, role: 'MID', lineLabelAr: 'وسط أيسر', defaultRoleId: 'mezzala', defaultDuty: 'support' },
      { x: 70, y: 47, role: 'MID', lineLabelAr: 'وسط أيمن', defaultRoleId: 'carrilero', defaultDuty: 'support' },
      { x: 50, y: 33, role: 'MID', lineLabelAr: 'صانع ألعاب', defaultRoleId: 'enganche', defaultDuty: 'support' },
      { x: 36, y: 17, role: 'FWD', lineLabelAr: 'مهاجم أول', defaultRoleId: 'advanced_forward', defaultDuty: 'attack' },
      { x: 64, y: 17, role: 'FWD', lineLabelAr: 'مهاجم ثانٍ', defaultRoleId: 'poacher', defaultDuty: 'attack' },
    ],
  },
  {
    id: '4-5-1',
    category: '4_def',
    labelAr: '4-5-1 متحفظ',
    styleTagAr: 'كثافة الوسط والتحكم',
    attackMod: 0.2,
    defenseMod: 1.8,
    possessionMod: 2.0,
    widthMod: 0.8,
    slots: [
      GK,
      { x: 14, y: 74, role: 'DEF', lineLabelAr: 'ظهير أيسر', defaultRoleId: 'full_back', defaultDuty: 'defend' },
      { x: 37, y: 77, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 63, y: 77, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'no_nonsense_defender', defaultDuty: 'defend' },
      { x: 86, y: 74, role: 'DEF', lineLabelAr: 'ظهير أيمن', defaultRoleId: 'full_back', defaultDuty: 'defend' },
      { x: 13, y: 46, role: 'MID', lineLabelAr: 'جناح أيسر', defaultRoleId: 'winger', defaultDuty: 'support' },
      { x: 33, y: 52, role: 'MID', lineLabelAr: 'وسط أيسر', defaultRoleId: 'central_midfielder', defaultDuty: 'support' },
      { x: 50, y: 56, role: 'MID', lineLabelAr: 'محور', defaultRoleId: 'anchor', defaultDuty: 'defend' },
      { x: 67, y: 52, role: 'MID', lineLabelAr: 'وسط أيمن', defaultRoleId: 'box_to_box', defaultDuty: 'support' },
      { x: 87, y: 46, role: 'MID', lineLabelAr: 'جناح أيمن', defaultRoleId: 'winger', defaultDuty: 'support' },
      { x: 50, y: 17, role: 'FWD', lineLabelAr: 'رأس حربة', defaultRoleId: 'target_forward', defaultDuty: 'attack' },
    ],
  },
  {
    id: '3-4-3',
    category: '3_def',
    labelAr: '3-4-3 هجومي كاسح',
    styleTagAr: 'أجنحة طائرة وهجوم ثلاثي',
    attackMod: 2.0,
    defenseMod: -0.3,
    possessionMod: 1.8,
    widthMod: 1.6,
    slots: [
      GK,
      { x: 24, y: 75, role: 'DEF', lineLabelAr: 'مدافع أيسر', defaultRoleId: 'wide_centre_back', defaultDuty: 'support' },
      { x: 50, y: 77, role: 'DEF', lineLabelAr: 'ليبرو', defaultRoleId: 'libero', defaultDuty: 'support' },
      { x: 76, y: 75, role: 'DEF', lineLabelAr: 'مدافع أيمن', defaultRoleId: 'wide_centre_back', defaultDuty: 'support' },
      { x: 13, y: 48, role: 'DEF', lineLabelAr: 'جناح خلفي أيسر', defaultRoleId: 'wing_back', defaultDuty: 'attack' },
      { x: 39, y: 53, role: 'MID', lineLabelAr: 'وسط', defaultRoleId: 'deep_lying_playmaker', defaultDuty: 'defend' },
      { x: 61, y: 53, role: 'MID', lineLabelAr: 'وسط', defaultRoleId: 'box_to_box', defaultDuty: 'support' },
      { x: 87, y: 48, role: 'DEF', lineLabelAr: 'جناح خلفي أيمن', defaultRoleId: 'wing_back', defaultDuty: 'attack' },
      { x: 20, y: 23, role: 'FWD', lineLabelAr: 'مهاجم أيسر', defaultRoleId: 'inside_forward', defaultDuty: 'attack' },
      { x: 50, y: 15, role: 'FWD', lineLabelAr: 'رأس حربة', defaultRoleId: 'complete_forward', defaultDuty: 'attack' },
      { x: 80, y: 23, role: 'FWD', lineLabelAr: 'مهاجم أيمن', defaultRoleId: 'inside_forward', defaultDuty: 'attack' },
    ],
  },
  {
    id: '3-5-2',
    category: '3_def',
    labelAr: '3-5-2 إيطالي حديث',
    styleTagAr: 'سيطرة وسط ومهاجمان',
    attackMod: 1.2,
    defenseMod: 0.9,
    possessionMod: 2.9,
    widthMod: 1.2,
    slots: [
      GK,
      { x: 24, y: 75, role: 'DEF', lineLabelAr: 'مدافع أيسر', defaultRoleId: 'wide_centre_back', defaultDuty: 'defend' },
      { x: 50, y: 77, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'ball_playing_defender', defaultDuty: 'defend' },
      { x: 76, y: 75, role: 'DEF', lineLabelAr: 'مدافع أيمن', defaultRoleId: 'wide_centre_back', defaultDuty: 'defend' },
      { x: 13, y: 48, role: 'DEF', lineLabelAr: 'جناح خلفي أيسر', defaultRoleId: 'complete_wing_back', defaultDuty: 'support' },
      { x: 33, y: 50, role: 'MID', lineLabelAr: 'وسط أيسر', defaultRoleId: 'mezzala', defaultDuty: 'attack' },
      { x: 50, y: 58, role: 'MID', lineLabelAr: 'ريجيستا', defaultRoleId: 'regista', defaultDuty: 'support' },
      { x: 67, y: 50, role: 'MID', lineLabelAr: 'وسط أيمن', defaultRoleId: 'box_to_box', defaultDuty: 'support' },
      { x: 87, y: 48, role: 'DEF', lineLabelAr: 'جناح خلفي أيمن', defaultRoleId: 'complete_wing_back', defaultDuty: 'support' },
      { x: 36, y: 18, role: 'FWD', lineLabelAr: 'مهاجم أول', defaultRoleId: 'deep_lying_forward', defaultDuty: 'support' },
      { x: 64, y: 17, role: 'FWD', lineLabelAr: 'مهاجم ثانٍ', defaultRoleId: 'advanced_forward', defaultDuty: 'attack' },
    ],
  },
  {
    id: '3-4-2-1',
    category: '3_def',
    labelAr: '3-4-2-1 (أسلوب ألونسو)',
    styleTagAr: 'مرونة تحولات وصناعة',
    attackMod: 1.5,
    defenseMod: 0.7,
    possessionMod: 2.7,
    widthMod: 1.1,
    slots: [
      GK,
      { x: 24, y: 75, role: 'DEF', lineLabelAr: 'مدافع أيسر', defaultRoleId: 'wide_centre_back', defaultDuty: 'support' },
      { x: 50, y: 77, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'ball_playing_defender', defaultDuty: 'defend' },
      { x: 76, y: 75, role: 'DEF', lineLabelAr: 'مدافع أيمن', defaultRoleId: 'wide_centre_back', defaultDuty: 'support' },
      { x: 13, y: 50, role: 'DEF', lineLabelAr: 'ظهير جناح أيسر', defaultRoleId: 'wing_back', defaultDuty: 'attack' },
      { x: 38, y: 55, role: 'MID', lineLabelAr: 'ارتكاز أيسر', defaultRoleId: 'deep_lying_playmaker', defaultDuty: 'support' },
      { x: 62, y: 55, role: 'MID', lineLabelAr: 'ارتكاز أيمن', defaultRoleId: 'roaming_playmaker', defaultDuty: 'support' },
      { x: 87, y: 50, role: 'DEF', lineLabelAr: 'ظهير جناح أيمن', defaultRoleId: 'wing_back', defaultDuty: 'attack' },
      { x: 33, y: 33, role: 'MID', lineLabelAr: 'صانع أيسر', defaultRoleId: 'attacking_midfielder', defaultDuty: 'attack' },
      { x: 67, y: 33, role: 'MID', lineLabelAr: 'صانع أيمن', defaultRoleId: 'shadow_striker', defaultDuty: 'attack' },
      { x: 50, y: 16, role: 'FWD', lineLabelAr: 'مهاجم صريح', defaultRoleId: 'complete_forward', defaultDuty: 'attack' },
    ],
  },
  {
    id: '3-4-1-2',
    category: '3_def',
    labelAr: '3-4-1-2 هجومي بالعمق',
    styleTagAr: 'مثلث هجومي ناري',
    attackMod: 1.8,
    defenseMod: 0.2,
    possessionMod: 2.1,
    widthMod: 0.7,
    slots: [
      GK,
      { x: 24, y: 75, role: 'DEF', lineLabelAr: 'مدافع أيسر', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 50, y: 77, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'ball_playing_defender', defaultDuty: 'defend' },
      { x: 76, y: 75, role: 'DEF', lineLabelAr: 'مدافع أيمن', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 13, y: 49, role: 'DEF', lineLabelAr: 'جناح خلفي أيسر', defaultRoleId: 'wing_back', defaultDuty: 'support' },
      { x: 38, y: 54, role: 'MID', lineLabelAr: 'وسط', defaultRoleId: 'ball_winning_midfielder', defaultDuty: 'defend' },
      { x: 62, y: 54, role: 'MID', lineLabelAr: 'وسط', defaultRoleId: 'deep_lying_playmaker', defaultDuty: 'support' },
      { x: 87, y: 49, role: 'DEF', lineLabelAr: 'جناح خلفي أيمن', defaultRoleId: 'wing_back', defaultDuty: 'support' },
      { x: 50, y: 33, role: 'MID', lineLabelAr: 'صانع ألعاب', defaultRoleId: 'trequartista', defaultDuty: 'attack' },
      { x: 36, y: 17, role: 'FWD', lineLabelAr: 'مهاجم أول', defaultRoleId: 'advanced_forward', defaultDuty: 'attack' },
      { x: 64, y: 17, role: 'FWD', lineLabelAr: 'مهاجم ثانٍ', defaultRoleId: 'poacher', defaultDuty: 'attack' },
    ],
  },
  {
    id: '3-6-1',
    category: '3_def',
    labelAr: '3-6-1 تكتيكي للاستحواذ',
    styleTagAr: 'خنق الخصم في الوسط',
    attackMod: 0.8,
    defenseMod: 1.0,
    possessionMod: 4.0,
    widthMod: 0.6,
    slots: [
      GK,
      { x: 24, y: 75, role: 'DEF', lineLabelAr: 'مدافع أيسر', defaultRoleId: 'wide_centre_back', defaultDuty: 'defend' },
      { x: 50, y: 77, role: 'DEF', lineLabelAr: 'ليبرو', defaultRoleId: 'libero', defaultDuty: 'support' },
      { x: 76, y: 75, role: 'DEF', lineLabelAr: 'مدافع أيمن', defaultRoleId: 'wide_centre_back', defaultDuty: 'defend' },
      { x: 14, y: 48, role: 'MID', lineLabelAr: 'جناح أيسر', defaultRoleId: 'winger', defaultDuty: 'support' },
      { x: 36, y: 57, role: 'MID', lineLabelAr: 'ارتكاز أيسر', defaultRoleId: 'deep_lying_playmaker', defaultDuty: 'defend' },
      { x: 64, y: 57, role: 'MID', lineLabelAr: 'ارتكاز أيمن', defaultRoleId: 'defensive_midfielder', defaultDuty: 'defend' },
      { x: 34, y: 37, role: 'MID', lineLabelAr: 'وسط متقدم', defaultRoleId: 'advanced_playmaker', defaultDuty: 'support' },
      { x: 66, y: 37, role: 'MID', lineLabelAr: 'وسط متقدم', defaultRoleId: 'raumdeuter', defaultDuty: 'attack' },
      { x: 86, y: 48, role: 'MID', lineLabelAr: 'جناح أيمن', defaultRoleId: 'winger', defaultDuty: 'support' },
      { x: 50, y: 16, role: 'FWD', lineLabelAr: 'مهاجم وهمي', defaultRoleId: 'false_nine', defaultDuty: 'support' },
    ],
  },
  {
    id: '5-3-2',
    category: '5_def',
    labelAr: '5-3-2 حصن ومرتدات',
    styleTagAr: 'صلابة دفاعية وتحولات',
    attackMod: 0.5,
    defenseMod: 2.1,
    possessionMod: -1.0,
    widthMod: 0.8,
    slots: [
      GK,
      { x: 12, y: 68, role: 'DEF', lineLabelAr: 'ظهير أيسر', defaultRoleId: 'wing_back', defaultDuty: 'support' },
      { x: 30, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 50, y: 78, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'no_nonsense_defender', defaultDuty: 'defend' },
      { x: 70, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 88, y: 68, role: 'DEF', lineLabelAr: 'ظهير أيمن', defaultRoleId: 'wing_back', defaultDuty: 'support' },
      { x: 30, y: 49, role: 'MID', lineLabelAr: 'وسط أيسر', defaultRoleId: 'box_to_box', defaultDuty: 'support' },
      { x: 50, y: 55, role: 'MID', lineLabelAr: 'محور', defaultRoleId: 'anchor', defaultDuty: 'defend' },
      { x: 70, y: 49, role: 'MID', lineLabelAr: 'وسط أيمن', defaultRoleId: 'ball_winning_midfielder', defaultDuty: 'defend' },
      { x: 36, y: 20, role: 'FWD', lineLabelAr: 'مهاجم أول', defaultRoleId: 'pressing_forward', defaultDuty: 'attack' },
      { x: 64, y: 20, role: 'FWD', lineLabelAr: 'مهاجم ثانٍ', defaultRoleId: 'advanced_forward', defaultDuty: 'attack' },
    ],
  },
  {
    id: '5-4-1',
    category: '5_def',
    labelAr: '5-4-1 إغلاق محكم',
    styleTagAr: 'دفاع منخفض ومرتدة خاطفة',
    attackMod: -0.2,
    defenseMod: 2.6,
    possessionMod: -2.5,
    widthMod: 0.6,
    slots: [
      GK,
      { x: 12, y: 70, role: 'DEF', lineLabelAr: 'ظهير أيسر', defaultRoleId: 'full_back', defaultDuty: 'defend' },
      { x: 30, y: 77, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 50, y: 79, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'no_nonsense_defender', defaultDuty: 'defend' },
      { x: 70, y: 77, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 88, y: 70, role: 'DEF', lineLabelAr: 'ظهير أيمن', defaultRoleId: 'full_back', defaultDuty: 'defend' },
      { x: 16, y: 47, role: 'MID', lineLabelAr: 'وسط أيسر', defaultRoleId: 'winger', defaultDuty: 'support' },
      { x: 39, y: 52, role: 'MID', lineLabelAr: 'محور أيسر', defaultRoleId: 'defensive_midfielder', defaultDuty: 'defend' },
      { x: 61, y: 52, role: 'MID', lineLabelAr: 'محور أيمن', defaultRoleId: 'ball_winning_midfielder', defaultDuty: 'defend' },
      { x: 84, y: 47, role: 'MID', lineLabelAr: 'وسط أيمن', defaultRoleId: 'winger', defaultDuty: 'support' },
      { x: 50, y: 18, role: 'FWD', lineLabelAr: 'مهاجم وحيد', defaultRoleId: 'target_forward', defaultDuty: 'support' },
    ],
  },
  {
    id: '5-2-3',
    category: '5_def',
    labelAr: '5-2-3 تحولات سريعة',
    styleTagAr: 'دفاع خماسي وثلاثي سريع',
    attackMod: 1.3,
    defenseMod: 1.5,
    possessionMod: -0.4,
    widthMod: 1.4,
    slots: [
      GK,
      { x: 12, y: 67, role: 'DEF', lineLabelAr: 'ظهير أيسر', defaultRoleId: 'wing_back', defaultDuty: 'attack' },
      { x: 30, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'wide_centre_back', defaultDuty: 'defend' },
      { x: 50, y: 78, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 70, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'wide_centre_back', defaultDuty: 'defend' },
      { x: 88, y: 67, role: 'DEF', lineLabelAr: 'ظهير أيمن', defaultRoleId: 'wing_back', defaultDuty: 'attack' },
      { x: 38, y: 53, role: 'MID', lineLabelAr: 'ارتكاز', defaultRoleId: 'deep_lying_playmaker', defaultDuty: 'defend' },
      { x: 62, y: 53, role: 'MID', lineLabelAr: 'ارتكاز', defaultRoleId: 'box_to_box', defaultDuty: 'support' },
      { x: 20, y: 24, role: 'FWD', lineLabelAr: 'جناح أيسر', defaultRoleId: 'inside_forward', defaultDuty: 'attack' },
      { x: 50, y: 16, role: 'FWD', lineLabelAr: 'رأس حربة', defaultRoleId: 'advanced_forward', defaultDuty: 'attack' },
      { x: 80, y: 24, role: 'FWD', lineLabelAr: 'جناح أيمن', defaultRoleId: 'inside_forward', defaultDuty: 'attack' },
    ],
  },
  {
    id: '5-2-1-2',
    category: '5_def',
    labelAr: '5-2-1-2 متوازن وذكي',
    styleTagAr: 'حماية العمق وصانع ألعاب',
    attackMod: 0.9,
    defenseMod: 1.7,
    possessionMod: 0.6,
    widthMod: 0.5,
    slots: [
      GK,
      { x: 12, y: 68, role: 'DEF', lineLabelAr: 'ظهير أيسر', defaultRoleId: 'complete_wing_back', defaultDuty: 'attack' },
      { x: 30, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 50, y: 78, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'ball_playing_defender', defaultDuty: 'defend' },
      { x: 70, y: 76, role: 'DEF', lineLabelAr: 'قلب دفاع', defaultRoleId: 'central_defender', defaultDuty: 'defend' },
      { x: 88, y: 68, role: 'DEF', lineLabelAr: 'ظهير أيمن', defaultRoleId: 'complete_wing_back', defaultDuty: 'attack' },
      { x: 38, y: 54, role: 'MID', lineLabelAr: 'ارتكاز', defaultRoleId: 'ball_winning_midfielder', defaultDuty: 'defend' },
      { x: 62, y: 54, role: 'MID', lineLabelAr: 'ارتكاز', defaultRoleId: 'deep_lying_playmaker', defaultDuty: 'support' },
      { x: 50, y: 34, role: 'MID', lineLabelAr: 'صانع ألعاب', defaultRoleId: 'attacking_midfielder', defaultDuty: 'support' },
      { x: 36, y: 17, role: 'FWD', lineLabelAr: 'مهاجم أول', defaultRoleId: 'advanced_forward', defaultDuty: 'attack' },
      { x: 64, y: 17, role: 'FWD', lineLabelAr: 'مهاجم ثانٍ', defaultRoleId: 'deep_lying_forward', defaultDuty: 'support' },
    ],
  },
];

export const FORMATIONS_BY_ID: Record<FormationId, FormationMeta> = ALL_FORMATIONS.reduce(
  (acc, f) => {
    acc[f.id] = f;
    return acc;
  },
  {} as Record<FormationId, FormationMeta>
);

export function getFormationMeta(id: FormationId): FormationMeta {
  return FORMATIONS_BY_ID[id] ?? FORMATIONS_BY_ID['4-2-3-1'];
}

// ============================================================================
// 2. ALL 41 AUTHENTIC TACTICAL PLAYER ROLES + DUTIES
// ============================================================================

export interface TacticalRoleDef {
  id: TacticalRoleId;
  group: 'GK' | 'DEF' | 'MID' | 'AM' | 'FWD';
  nameAr: string;
  nameEn: string;
  allowedDuties: RoleDuty[];
  attackDelta: number;
  defenseDelta: number;
  possessionDelta: number;
  pressDelta: number;
  summaryAr: string;
}

export const TACTICAL_ROLES: TacticalRoleDef[] = [
  // GK (3)
  { id: 'goalkeeper', group: 'GK', nameAr: 'حارس مرمى تقليدي', nameEn: 'Goalkeeper', allowedDuties: ['defend'], attackDelta: 0, defenseDelta: 0.4, possessionDelta: -0.2, pressDelta: 0, summaryAr: 'تركيز كامل على التصدي وحماية خط المرمى.' },
  { id: 'sweeper_keeper', group: 'GK', nameAr: 'حارس ليبرو (متقدم)', nameEn: 'Sweeper Keeper', allowedDuties: ['defend', 'support', 'attack'], attackDelta: 0.2, defenseDelta: 0.5, possessionDelta: 0.6, pressDelta: 0.4, summaryAr: 'يغطي المساحات خلف الخط الدفاعي المتقدم ويبني اللعب.' },
  { id: 'ball_playing_gk', group: 'GK', nameAr: 'حارس صانع لعب', nameEn: 'Ball-Playing GK', allowedDuties: ['defend', 'support'], attackDelta: 0.3, defenseDelta: 0.2, possessionDelta: 0.9, pressDelta: 0.1, summaryAr: 'تمريرات دقيقة تحت الضغط لبدء الهجمات من الخلف.' },
  // DEF (10)
  { id: 'central_defender', group: 'DEF', nameAr: 'قلب دفاع تقليدي', nameEn: 'Central Defender', allowedDuties: ['defend'], attackDelta: 0, defenseDelta: 0.6, possessionDelta: 0, pressDelta: 0.1, summaryAr: 'رقابة لصيقة وقطع الكرات الهوائية والأرضية.' },
  { id: 'ball_playing_defender', group: 'DEF', nameAr: 'مدافع بالكرة', nameEn: 'Ball-Playing Defender', allowedDuties: ['defend', 'support'], attackDelta: 0.3, defenseDelta: 0.4, possessionDelta: 0.8, pressDelta: 0.1, summaryAr: 'يبني اللعب بتمريرات كاسرة للخطوط.' },
  { id: 'no_nonsense_defender', group: 'DEF', nameAr: 'مدافع حاسم', nameEn: 'No-Nonsense Defender', allowedDuties: ['defend'], attackDelta: -0.2, defenseDelta: 0.8, possessionDelta: -0.5, pressDelta: 0.2, summaryAr: 'تشتيت فوري دون مخاطرة في مناطق الخطورة.' },
  { id: 'libero', group: 'DEF', nameAr: 'ليبرو متقدم', nameEn: 'Libero', allowedDuties: ['support', 'attack'], attackDelta: 0.5, defenseDelta: 0.3, possessionDelta: 0.9, pressDelta: 0.2, summaryAr: 'يتقدم لخط الوسط أثناء الاستحواذ لخلق زيادة عددية.' },
  { id: 'wide_centre_back', group: 'DEF', nameAr: 'قلب دفاع جانبي', nameEn: 'Wide Centre-Back', allowedDuties: ['defend', 'support', 'attack'], attackDelta: 0.4, defenseDelta: 0.4, possessionDelta: 0.4, pressDelta: 0.3, summaryAr: 'يساند الأطراف ويدعم التدرج في خطة ثلاثي الدفاع.' },
  { id: 'full_back', group: 'DEF', nameAr: 'ظهير متوازن', nameEn: 'Full-Back', allowedDuties: ['defend', 'support', 'attack', 'automatic'], attackDelta: 0.2, defenseDelta: 0.5, possessionDelta: 0.2, pressDelta: 0.2, summaryAr: 'توازن مدروس بين الحماية الدفاعية والمساندة.' },
  { id: 'wing_back', group: 'DEF', nameAr: 'ظهير جناح هجومي', nameEn: 'Wing-Back', allowedDuties: ['defend', 'support', 'attack', 'automatic'], attackDelta: 0.6, defenseDelta: 0.1, possessionDelta: 0.4, pressDelta: 0.4, summaryAr: 'انطلاقات مستمرة على الخط وعرضيات خطيرة.' },
  { id: 'inverted_full_back', group: 'DEF', nameAr: 'ظهير مقلوب دفاعي', nameEn: 'Inverted Full-Back', allowedDuties: ['defend'], attackDelta: 0.1, defenseDelta: 0.6, possessionDelta: 0.5, pressDelta: 0.2, summaryAr: 'يتحول لقلب دفاع ثالث عند بناء اللعب لتأمين المرتدات.' },
  { id: 'inverted_wing_back', group: 'DEF', nameAr: 'ظهير داخلي (مقلوب)', nameEn: 'Inverted Wing-Back', allowedDuties: ['defend', 'support', 'attack'], attackDelta: 0.4, defenseDelta: 0.3, possessionDelta: 0.9, pressDelta: 0.4, summaryAr: 'يدخل للعمق كمحور وسط إضافي أثناء الاستحواذ.' },
  { id: 'complete_wing_back', group: 'DEF', nameAr: 'ظهير جناح شامل', nameEn: 'Complete Wing-Back', allowedDuties: ['support', 'attack'], attackDelta: 0.8, defenseDelta: -0.1, possessionDelta: 0.5, pressDelta: 0.5, summaryAr: 'حرية هجومية مطلقة لتغطية الرواق بالكامل.' },
  // MID (12)
  { id: 'defensive_midfielder', group: 'MID', nameAr: 'لاعب ارتكاز', nameEn: 'Defensive Midfielder', allowedDuties: ['defend', 'support'], attackDelta: 0.1, defenseDelta: 0.7, possessionDelta: 0.3, pressDelta: 0.3, summaryAr: 'حماية العمق أمام قلبي الدفاع وقطع التمريرات.' },
  { id: 'anchor', group: 'MID', nameAr: 'محور ثابت (Anchor)', nameEn: 'Anchor', allowedDuties: ['defend'], attackDelta: -0.1, defenseDelta: 0.9, possessionDelta: 0.2, pressDelta: 0.2, summaryAr: 'ثبات تكتيكي مطلق لإيقاف الهجمات المرتدة.' },
  { id: 'half_back', group: 'MID', nameAr: 'نصف مدافع (Half Back)', nameEn: 'Half Back', allowedDuties: ['defend'], attackDelta: 0, defenseDelta: 0.8, possessionDelta: 0.6, pressDelta: 0.2, summaryAr: 'يسقط بين قلبي الدفاع لتحرير الأظهرة للهجوم.' },
  { id: 'deep_lying_playmaker', group: 'MID', nameAr: 'صانع لعب متأخر', nameEn: 'Deep-Lying Playmaker', allowedDuties: ['defend', 'support'], attackDelta: 0.4, defenseDelta: 0.3, possessionDelta: 1.0, pressDelta: 0.1, summaryAr: 'يتحكم في إيقاع اللعب من العمق بكرات طويلة وقصيرة.' },
  { id: 'ball_winning_midfielder', group: 'MID', nameAr: 'قاطع كرات', nameEn: 'Ball-Winning Midfielder', allowedDuties: ['defend', 'support'], attackDelta: 0.1, defenseDelta: 0.7, possessionDelta: 0.1, pressDelta: 0.9, summaryAr: 'ضغط شرس واستعادة سريعة للكرة في كل أرجاء الوسط.' },
  { id: 'box_to_box', group: 'MID', nameAr: 'بوكس تو بوكس', nameEn: 'Box-to-Box Midfielder', allowedDuties: ['support'], attackDelta: 0.5, defenseDelta: 0.5, possessionDelta: 0.4, pressDelta: 0.6, summaryAr: 'مجهود بدني هائل يربط بين منطقة الجزاءين.' },
  { id: 'central_midfielder', group: 'MID', nameAr: 'وسط محوري', nameEn: 'Central Midfielder', allowedDuties: ['defend', 'support', 'attack', 'automatic'], attackDelta: 0.3, defenseDelta: 0.4, possessionDelta: 0.5, pressDelta: 0.3, summaryAr: 'دور مرن يتكيف مع تعليمات الفريق بسهولة.' },
  { id: 'advanced_playmaker', group: 'MID', nameAr: 'صانع ألعاب متقدم', nameEn: 'Advanced Playmaker', allowedDuties: ['support', 'attack'], attackDelta: 0.7, defenseDelta: -0.1, possessionDelta: 0.9, pressDelta: 0.2, summaryAr: 'يتمركز بين الخطوط لصناعة التمريرات الحاسمة.' },
  { id: 'regista', group: 'MID', nameAr: 'ريجيستا (مايسترو)', nameEn: 'Regista', allowedDuties: ['support'], attackDelta: 0.5, defenseDelta: 0.1, possessionDelta: 1.1, pressDelta: 0.2, summaryAr: 'حرية إبداعية من العمق لتوجيه كل هجمات الفريق.' },
  { id: 'roaming_playmaker', group: 'MID', nameAr: 'صانع لعب حر الحركة', nameEn: 'Roaming Playmaker', allowedDuties: ['support'], attackDelta: 0.6, defenseDelta: 0.2, possessionDelta: 0.9, pressDelta: 0.4, summaryAr: 'يطلب الكرة في كل المساحات ويدفع الهجمة للأمام.' },
  { id: 'mezzala', group: 'MID', nameAr: 'ميتزالا (وسط هجومي جانبي)', nameEn: 'Mezzala', allowedDuties: ['support', 'attack'], attackDelta: 0.7, defenseDelta: 0.1, possessionDelta: 0.5, pressDelta: 0.4, summaryAr: 'يهاجم أنصاف المساحات ويصنع التفوق على الأطراف.' },
  { id: 'carrilero', group: 'MID', nameAr: 'كاريليرو (رابط الأطراف)', nameEn: 'Carrilero', allowedDuties: ['support'], attackDelta: 0.2, defenseDelta: 0.6, possessionDelta: 0.5, pressDelta: 0.4, summaryAr: 'يغطي المساحات الجانبية عند تقدم الأظهرة.' },
  // AM / Wingers (9)
  { id: 'winger', group: 'AM', nameAr: 'جناح كلاسيكي', nameEn: 'Winger', allowedDuties: ['support', 'attack'], attackDelta: 0.6, defenseDelta: 0.1, possessionDelta: 0.2, pressDelta: 0.3, summaryAr: 'يمتد على الخط الجانبي لمراوغة الظهير وإرسال عرضيات.' },
  { id: 'inverted_winger', group: 'AM', nameAr: 'جناح مقلوب', nameEn: 'Inverted Winger', allowedDuties: ['support', 'attack'], attackDelta: 0.7, defenseDelta: 0.1, possessionDelta: 0.5, pressDelta: 0.4, summaryAr: 'يدخل للداخل بقدمه المفضلة لصناعة الفرص والتسديد.' },
  { id: 'inside_forward', group: 'AM', nameAr: 'مهاجم داخلي', nameEn: 'Inside Forward', allowedDuties: ['support', 'attack'], attackDelta: 0.9, defenseDelta: -0.1, possessionDelta: 0.2, pressDelta: 0.4, summaryAr: 'يخترق قطرياً نحو المرمى كمهاجم ثانٍ هداف.' },
  { id: 'wide_playmaker', group: 'AM', nameAr: 'صانع لعب طرفي', nameEn: 'Wide Playmaker', allowedDuties: ['support', 'attack'], attackDelta: 0.5, defenseDelta: 0.1, possessionDelta: 0.9, pressDelta: 0.2, summaryAr: 'ينجذب للعمق لصناعة اللعب ويفتح الرواق للظهير.' },
  { id: 'attacking_midfielder', group: 'AM', nameAr: 'وسط هجومي (رقم 10)', nameEn: 'Attacking Midfielder', allowedDuties: ['support', 'attack'], attackDelta: 0.7, defenseDelta: 0.1, possessionDelta: 0.6, pressDelta: 0.4, summaryAr: 'يربط الوسط بالهجوم ويسدد من حافة المنطقة.' },
  { id: 'shadow_striker', group: 'AM', nameAr: 'مهاجم ظل', nameEn: 'Shadow Striker', allowedDuties: ['attack'], attackDelta: 0.9, defenseDelta: 0, possessionDelta: 0.2, pressDelta: 0.5, summaryAr: 'يقتحم منطقة الجزاء في التوقيت المثالي للتسجيل.' },
  { id: 'trequartista', group: 'AM', nameAr: 'تريكوارتيستا', nameEn: 'Trequartista', allowedDuties: ['attack'], attackDelta: 0.8, defenseDelta: -0.3, possessionDelta: 0.7, pressDelta: -0.2, summaryAr: 'عبقرية إبداعية حرة تبحث عن الثغرات الدفاعية.' },
  { id: 'enganche', group: 'AM', nameAr: 'إنجانتشي (محور إبداعي)', nameEn: 'Enganche', allowedDuties: ['support'], attackDelta: 0.6, defenseDelta: -0.2, possessionDelta: 0.9, pressDelta: -0.1, summaryAr: 'محطة ربط ثابتة توزع الكرات الساحرة للزملاء.' },
  { id: 'raumdeuter', group: 'AM', nameAr: 'مكتشف المساحات (راومدويتر)', nameEn: 'Raumdeuter', allowedDuties: ['attack'], attackDelta: 0.9, defenseDelta: -0.1, possessionDelta: 0.1, pressDelta: 0.3, summaryAr: 'يتسلل بذكاء إلى المساحات الفارغة خلف الدفاع.' },
  // FWD (7)
  { id: 'advanced_forward', group: 'FWD', nameAr: 'مهاجم متقدم', nameEn: 'Advanced Forward', allowedDuties: ['attack'], attackDelta: 0.9, defenseDelta: -0.1, possessionDelta: 0.1, pressDelta: 0.4, summaryAr: 'يقود الخط الأمامي ويضرب مصيدة التسلل بالسرعة.' },
  { id: 'poacher', group: 'FWD', nameAr: 'قناص منطقة الجزاء', nameEn: 'Poacher', allowedDuties: ['attack'], attackDelta: 0.95, defenseDelta: -0.2, possessionDelta: -0.2, pressDelta: 0.1, summaryAr: 'متخصص في إنهاء الهجمات بلمسة واحدة داخل الصندوق.' },
  { id: 'target_forward', group: 'FWD', nameAr: 'مهاجم محطة', nameEn: 'Target Forward', allowedDuties: ['support', 'attack'], attackDelta: 0.7, defenseDelta: 0.1, possessionDelta: 0.3, pressDelta: 0.2, summaryAr: 'يتفوق هوائياً ويهيئ الكرات لقادمين من الخلف.' },
  { id: 'complete_forward', group: 'FWD', nameAr: 'مهاجم متكامل', nameEn: 'Complete Forward', allowedDuties: ['support', 'attack'], attackDelta: 1.0, defenseDelta: 0.1, possessionDelta: 0.5, pressDelta: 0.4, summaryAr: 'يجمع القوة والسرعة والصناعة والإنهاء المتقن.' },
  { id: 'pressing_forward', group: 'FWD', nameAr: 'مهاجم ضاغط', nameEn: 'Pressing Forward', allowedDuties: ['defend', 'support', 'attack'], attackDelta: 0.7, defenseDelta: 0.4, possessionDelta: 0.2, pressDelta: 1.0, summaryAr: 'خط الدفاع الأول، يطارد المدافعين والحارس بلا توقف.' },
  { id: 'deep_lying_forward', group: 'FWD', nameAr: 'مهاجم متراجع', nameEn: 'Deep-Lying Forward', allowedDuties: ['support', 'attack'], attackDelta: 0.65, defenseDelta: 0.1, possessionDelta: 0.7, pressDelta: 0.3, summaryAr: 'يسقط للعمق لسحب المدافعين وفتح المساحة للأجنحة.' },
  { id: 'false_nine', group: 'FWD', nameAr: 'مهاجم وهمي (False 9)', nameEn: 'False Nine', allowedDuties: ['support'], attackDelta: 0.6, defenseDelta: 0.1, possessionDelta: 1.0, pressDelta: 0.4, summaryAr: 'يتحول للاعب وسط إضافي ويربك رقابة قلبي الدفاع.' },
];

export const TACTICAL_ROLES_BY_ID: Record<TacticalRoleId, TacticalRoleDef> = TACTICAL_ROLES.reduce(
  (acc, r) => {
    acc[r.id] = r;
    return acc;
  },
  {} as Record<TacticalRoleId, TacticalRoleDef>
);

export const ROLE_DUTY_LABELS_AR: Record<RoleDuty, string> = {
  defend: 'دفاع',
  support: 'مساندة',
  attack: 'هجوم',
  automatic: 'تلقائي',
};

export function getAllowedRolesForSlot(slotRole: PlayerRole, y: number): TacticalRoleDef[] {
  if (slotRole === 'GK') return TACTICAL_ROLES.filter((r) => r.group === 'GK');
  if (slotRole === 'DEF') return TACTICAL_ROLES.filter((r) => r.group === 'DEF');
  if (slotRole === 'FWD') {
    if (y >= 26) return TACTICAL_ROLES.filter((r) => r.group === 'AM' || r.group === 'FWD');
    return TACTICAL_ROLES.filter((r) => r.group === 'FWD' || r.group === 'AM');
  }
  // MID
  if (y <= 40) return TACTICAL_ROLES.filter((r) => r.group === 'AM' || r.group === 'MID');
  return TACTICAL_ROLES.filter((r) => r.group === 'MID' || r.group === 'AM');
}

// ============================================================================
// 3. DEFAULT TEAM INSTRUCTIONS, SET PIECES, ADVANCED TACTICS & 3D SETTINGS
// ============================================================================

export function buildDefaultTeamInstructions(tactics: TacticalSetup): TeamInstructionsState {
  const isHighPress = tactics.pressing === 'high';
  const isAttacking = tactics.mentality === 'attacking';
  return {
    width: isAttacking ? 'wide' : 'standard',
    passingLength: tactics.buildUp === 'short' ? 'short' : tactics.buildUp === 'direct' ? 'direct' : 'mixed',
    playOutOfDefense: tactics.buildUp !== 'direct',
    focusPlay: 'balanced',
    passIntoSpace: tactics.tempo === 'fast',
    overlapFlanks: isAttacking,
    underlapFlanks: false,
    crossStyle: 'mixed',
    creativeFreedom: isAttacking ? 'expressive' : 'balanced',
    onLoss: isHighPress ? 'counter_press' : 'regroup',
    onWin: tactics.tempo === 'fast' ? 'counter_attack' : 'hold_shape',
    gkDistributionSpeed: tactics.tempo === 'fast' ? 'fast' : 'normal',
    gkDistributionType: tactics.buildUp === 'short' ? 'short_cb' : 'mixed',
    pressLine: tactics.pressing === 'high' ? 'high' : tactics.pressing === 'low' ? 'low' : 'mid',
    offsideTrap: tactics.defensiveLine === 'high',
    preventCrosses: tactics.defensiveLine !== 'deep',
    tackleIntensity: isHighPress ? 'get_stuck_in' : 'normal',
    markingType: tactics.defensiveLine === 'high' ? 'zonal' : 'tight_man',
  };
}

export function buildDefaultSetPieces(squad: SquadPlayer[]): SetPieceRoutineConfig {
  const starters = squad.filter((p) => p.isStarter).sort((a, b) => b.ca - a.ca);
  const pool = starters.length > 0 ? starters : [...squad].sort((a, b) => b.ca - a.ca);
  const fwds = pool.filter((p) => p.role === 'FWD' || p.role === 'MID');
  const mids = pool.filter((p) => p.role === 'MID' || p.role === 'FWD');
  const defs = pool.filter((p) => p.role === 'DEF' || p.role === 'MID');
  const topIds = (list: SquadPlayer[]) => (list.length > 0 ? list : pool).slice(0, 3).map((p) => p.id);

  return {
    penaltyTakers: topIds(fwds),
    cornerLeftTakers: topIds(mids),
    cornerRightTakers: topIds([...mids].reverse()),
    freeKickTakers: topIds(fwds),
    throwInTakers: topIds(defs),
    attackingCornerRoutine: 'near_post',
    defendingCornerSetup: 'hybrid',
    attackingFreeKickRoutine: 'direct_shot',
    throwInRoutine: 'short',
  };
}

export function buildSlotsForFormation(
  formation: FormationId,
  squad: SquadPlayer[],
  existingSlots?: TacticalSlotAssignment[]
): TacticalSlotAssignment[] {
  const meta = getFormationMeta(formation);
  const starters = squad.filter((p) => p.isStarter && p.injuredRounds === 0);
  const fallbackPool = squad.filter((p) => p.injuredRounds === 0);
  const previousIds=existingSlots?new Set(existingSlots.map(s=>s.playerId)):null;
  const pool=previousIds?fallbackPool.filter(p=>previousIds.has(p.id)):starters;

  const assignedIds = new Set<string>();
  const slots: TacticalSlotAssignment[] = meta.slots.map((tpl, idx) => {
    // Keep existing player in same slot if still starter and valid role fit
    const prev = existingSlots?.[idx];
    let picked: SquadPlayer | undefined;
    if (prev?.playerId) {
      const candidate = pool.find((p) => p.id === prev.playerId && !assignedIds.has(p.id));
      if (candidate && (tpl.role === 'GK' ? candidate.role === 'GK' : candidate.role !== 'GK')) {
        picked = candidate;
      }
    }
    if (!picked) {
      picked = pool.find((p) => p.role === tpl.role && !assignedIds.has(p.id))
        ?? pool.find((p) => !assignedIds.has(p.id) && (tpl.role === 'GK' ? p.role === 'GK' : p.role !== 'GK'));
    }
    if (picked) assignedIds.add(picked.id);

    const allowed = getAllowedRolesForSlot(tpl.role, tpl.y);
    const prevRoleOk = prev?.roleId && allowed.some((r) => r.id === prev.roleId);
    const roleId = prevRoleOk ? prev!.roleId : tpl.defaultRoleId;
    const roleDef = TACTICAL_ROLES_BY_ID[roleId];
    const duty = prev?.duty && roleDef.allowedDuties.includes(prev.duty)
      ? prev.duty
      : tpl.defaultDuty;

    return {
      slotIndex: idx,
      playerId: picked?.id ?? null,
      roleId,
      duty,
      instructions: prev?.instructions,
    };
  });

  return slots;
}

// Preserve intentional empty slots; discard invalid or duplicate saved assignments.
function sanitizeTacticalSlots(state: ManagerCareerState, slots: TacticalSlotAssignment[]): TacticalSlotAssignment[] {
  const used = new Set<string>();
  return getFormationMeta(state.tactics.formation).slots.map((tpl, index) => {
    const slot = slots.find(s => s?.slotIndex === index);
    const player = state.squad.find(p => p.id === slot?.playerId && p.injuredRounds === 0);
    const valid = player && !used.has(player.id) && (player.role === 'GK') === (tpl.role === 'GK');
    if (valid) used.add(player.id);
    const roleId = slot && getAllowedRolesForSlot(tpl.role, tpl.y).some(r => r.id === slot.roleId) ? slot.roleId : tpl.defaultRoleId;
    const duty = slot && TACTICAL_ROLES_BY_ID[roleId].allowedDuties.includes(slot.duty) ? slot.duty : tpl.defaultDuty;
    return { ...slot, slotIndex: index, playerId: valid ? player.id : null, roleId, duty };
  });
}

export function repairSavedTactics(state: ManagerCareerState): ManagerCareerState {
  if (!state.board?.advancedTactics) return state;
  const adv = ensureAdvancedTactics(state);
  const ids = new Set(adv.slots.map(s => s.playerId));
  return { ...state, squad: state.squad.map(p => ({ ...p, isStarter: ids.has(p.id) })), board: { ...state.board, advancedTactics: adv } };
}

export function ensureAdvancedTactics(state: ManagerCareerState): AdvancedTacticsState {
  const existing = state.board.advancedTactics;
  if (existing && Array.isArray(existing.slots) && existing.slots.length === 11) {
    return { ...existing, slots: sanitizeTacticalSlots(state, existing.slots) };
  }

  const slots = buildSlotsForFormation(state.tactics.formation, state.squad);
  const leaders = [...state.squad]
    .filter((p) => p.isStarter)
    .sort((a, b) => (b.age * 1.4 + b.ca) - (a.age * 1.4 + a.ca));
  const captainId = leaders[0]?.id ?? state.squad[0]?.id ?? null;
  const viceCaptainId = leaders[1]?.id ?? state.squad[1]?.id ?? null;

  return {
    inPossessionShape: state.tactics.formation,
    outOfPossessionShape: state.tactics.formation === '4-3-3' ? '4-5-1' : state.tactics.formation,
    slots,
    captainId,
    viceCaptainId,
    teamInstructions: buildDefaultTeamInstructions(state.tactics),
    setPieces: buildDefaultSetPieces(state.squad),
    presets: [
      {
        id: 'preset-flick-high-press',
        nameAr: 'ضغط فليك العالي (4-2-3-1)',
        formation: '4-2-3-1',
        inPossessionShape: '3-4-2-1',
        outOfPossessionShape: '4-4-2',
        mentality: 'attacking',
        pressing: 'high',
        defensiveLine: 'high',
        tempo: 'fast',
        buildUp: 'short',
        teamInstructions: buildDefaultTeamInstructions({
          formation: '4-2-3-1',
          mentality: 'attacking',
          pressing: 'high',
          defensiveLine: 'high',
          tempo: 'fast',
          buildUp: 'short',
        }),
        savedAtRound: 1,
      },
      {
        id: 'preset-low-block-counter',
        nameAr: 'تكتل ومرتدات (5-3-2)',
        formation: '5-3-2',
        inPossessionShape: '3-5-2',
        outOfPossessionShape: '5-4-1',
        mentality: 'defensive',
        pressing: 'low',
        defensiveLine: 'deep',
        tempo: 'fast',
        buildUp: 'direct',
        teamInstructions: buildDefaultTeamInstructions({
          formation: '5-3-2',
          mentality: 'defensive',
          pressing: 'low',
          defensiveLine: 'deep',
          tempo: 'fast',
          buildUp: 'direct',
        }),
        savedAtRound: 1,
      },
    ],
    tacticalFamiliarity: 74,
    undoStack: [],
    redoStack: [],
  };
}

export const DEFAULT_MATCH_3D_SETTINGS: Match3DSettings = {
  mode: 'play',
  camera: 'broadcast',
  weather: 'night_floodlights',
  graphics: 'high',
  difficulty: 'professional',
  durationMinutes: 6,
  showRadar: true,
  showPlayerNames: true,
  showAutoSwitch: true,
  engineType: '3d',
};

export function ensureMatch3DSettings(state: ManagerCareerState): Match3DSettings {
  return {
    ...DEFAULT_MATCH_3D_SETTINGS,
    ...(state.board.match3DSettings ?? {}),
  };
}

// ============================================================================
// 4. INSTRUCTION CONFLICT DETECTOR & SMART TACTICAL ANALYSIS ENGINE
// ============================================================================

export interface TacticalConflictWarning {
  id: string;
  severity: 'warning' | 'critical';
  titleAr: string;
  detailAr: string;
  playerId?: string;
}

export function detectTacticalConflicts(
  tactics: TacticalSetup,
  adv: AdvancedTacticsState,
  squad: SquadPlayer[]
): TacticalConflictWarning[] {
  const warnings: TacticalConflictWarning[] = [];
  const ti = adv.teamInstructions;

  // 1. High defensive line + traditional GK (not sweeper)
  const gkSlot = adv.slots[0];
  if (tactics.defensiveLine === 'high' && gkSlot && gkSlot.roleId === 'goalkeeper') {
    warnings.push({
      id: 'conflict-highline-gk',
      severity: 'warning',
      titleAr: 'خط دفاعي متقدم مع حارس تقليدي',
      detailAr: 'الخط الدفاعي المتقدم يترك مساحة كبيرة خلف الدفاع؛ يُنصح بتحويل الحارس إلى «حارس ليبرو (Sweeper Keeper)».',
      playerId: gkSlot.playerId ?? undefined,
    });
  }

  // 2. Play out of defense + long GK distribution
  if (ti.playOutOfDefense && ti.gkDistributionType === 'long_fwd') {
    warnings.push({
      id: 'conflict-buildup-gk',
      severity: 'warning',
      titleAr: 'تعارض في بناء اللعب من الخلف',
      detailAr: 'فعّلت «البناء من الخلف» بينما يوزّع الحارس كرات طويلة للمهاجمين. اختر توزيعاً قصيراً للمدافعين أو الأظهرة.',
    });
  }

  // 3. Offside trap with deep line
  if (ti.offsideTrap && tactics.defensiveLine === 'deep') {
    warnings.push({
      id: 'conflict-offside-deep',
      severity: 'critical',
      titleAr: 'مصيدة التسلل مع خط دفاع متأخر',
      detailAr: 'تطبيق مصيدة التسلل قرب منطقة الجزاء شديد الخطورة؛ ارفع الخط الدفاعي أو أوقف المصيدة.',
    });
  }

  // 4. Counter-press + Low pressing line
  if (ti.onLoss === 'counter_press' && ti.pressLine === 'low') {
    warnings.push({
      id: 'conflict-counterpress-low',
      severity: 'warning',
      titleAr: 'تعارض بين الضغط العكسي والكتلة المنخفضة',
      detailAr: 'الضغط العكسي الفوري يتناقض مع خط الضغط المنخفض مما يخلق فجوة بين الوسط والدفاع.',
    });
  }

  // 5. Overlap flanks + narrow width
  if (ti.overlapFlanks && ti.width === 'narrow') {
    warnings.push({
      id: 'conflict-overlap-narrow',
      severity: 'warning',
      titleAr: 'زيادة الأظهرة مع عرض هجومي ضيق',
      detailAr: 'الأظهرة تحتاج مساحة على الخط الجانبي؛ وسّع العرض الهجومي لتفعيل الأوفرلاب بفاعلية.',
    });
  }

  // 6. Individual player role vs individual instruction conflicts
  adv.slots.forEach((slot) => {
    const instr = slot.instructions;
    if (!instr) return;
    const player = squad.find((p) => p.id === slot.playerId);
    const pName = player?.name ?? `المركز ${slot.slotIndex + 1}`;
    if (slot.roleId === 'anchor' && instr.positioning === 'roam') {
      warnings.push({
        id: `conflict-anchor-roam-${slot.slotIndex}`,
        severity: 'critical',
        titleAr: `تعارض تعليمات: ${pName}`,
        detailAr: 'دور «المحور الثابت (Anchor)» يتطلب الثبات في الموقع، لكنك منحته حرية التجول (Roam).',
        playerId: player?.id,
      });
    }
    if (slot.roleId === 'winger' && instr.widthBehavior === 'cut_inside') {
      warnings.push({
        id: `conflict-winger-cut-${slot.slotIndex}`,
        severity: 'warning',
        titleAr: `تعارض دور الجناح: ${pName}`,
        detailAr: 'الجناح الكلاسيكي يلتزم بالخط؛ إذا أردته يقطع للداخل غيّر دوره إلى «جناح مقلوب» أو «مهاجم داخلي».',
        playerId: player?.id,
      });
    }
    if (slot.roleId === 'poacher' && instr.shootFrequency === 'less') {
      warnings.push({
        id: `conflict-poacher-shoot-${slot.slotIndex}`,
        severity: 'warning',
        titleAr: `تعارض دور القناص: ${pName}`,
        detailAr: 'القناص يعتمد على التسديد المباشر؛ تقليل التسديد يضعف خطورته التهديفية.',
        playerId: player?.id,
      });
    }
  });

  // 7. Injured / Exhausted starter check
  adv.slots.forEach((slot) => {
    const p = squad.find((sp) => sp.id === slot.playerId);
    if (!p) return;
    if (p.injuredRounds > 0) {
      warnings.push({
        id: `conflict-injured-${p.id}`,
        severity: 'critical',
        titleAr: `لاعب مصاب في التشكيلة: ${p.name}`,
        detailAr: `اللاعب غير مؤهل للمشاركة لمدة ${p.injuredRounds} جولات — يرجى استبداله فوراً.`,
        playerId: p.id,
      });
    } else if (p.stamina < 58) {
      warnings.push({
        id: `conflict-tired-${p.id}`,
        severity: 'warning',
        titleAr: `إرهاق شديد: ${p.name} (${p.stamina}%)`,
        detailAr: 'خطر الإصابة مرتفع وأداؤه البدني سينخفض في الشوط الثاني؛ يُنصح بالتدوير.',
        playerId: p.id,
      });
    }
  });

  return warnings;
}

export interface TacticalAnalysisReport {
  overallScore: number; // 0..100
  compactness: number; // 0..100
  counterAttackRisk: number; // 0..100 (higher = riskier)
  roleHarmony: number; // 0..100
  familiarity: number; // 0..100
  setPieceThreat: number; // 0..100
  zoneCoverage: {
    leftAttack: number;
    centerAttack: number;
    rightAttack: number;
    leftMid: number;
    centerMid: number;
    rightMid: number;
    leftDef: number;
    centerDef: number;
    rightDef: number;
  };
  strengthsAr: string[];
  weaknessesAr: string[];
  recommendationsAr: string[];
  conflicts: TacticalConflictWarning[];
}

export function computeTacticalAnalysis(state: ManagerCareerState): TacticalAnalysisReport {
  const adv = ensureAdvancedTactics(state);
  const meta = getFormationMeta(state.tactics.formation);
  const conflicts = detectTacticalConflicts(state.tactics, adv, state.squad);

  // Compute 9-zone spatial coverage from slot coordinates (custom or template)
  const zones = {
    leftAttack: 25,
    centerAttack: 25,
    rightAttack: 25,
    leftMid: 25,
    centerMid: 25,
    rightMid: 25,
    leftDef: 25,
    centerDef: 25,
    rightDef: 25,
  };

  let attackDuties = 0;
  let defendDuties = 0;
  let roleFitHits = 0;
  let totalYSpread = 0;
  let minY = 95;
  let maxY = 10;

  adv.slots.forEach((slot, idx) => {
    const tpl = meta.slots[idx];
    const x = slot.customX ?? tpl.x;
    const y = slot.customY ?? tpl.y;
    const p = state.squad.find((sp) => sp.id === slot.playerId);
    const weight = p ? 24 + (p.ca - 60) * 0.45 : 18;

    if (idx > 0) {
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }

    if (slot.duty === 'attack') attackDuties++;
    if (slot.duty === 'defend') defendDuties++;

    if (p && p.role === tpl.role) roleFitHits++;
    else if (p && ((p.role === 'MID' && tpl.role === 'FWD') || (p.role === 'FWD' && tpl.role === 'MID'))) {
      roleFitHits += 0.65;
    }

    const col = x < 34 ? 'left' : x > 66 ? 'right' : 'center';
    const row = y < 38 ? 'Attack' : y < 65 ? 'Mid' : 'Def';
    const key = `${col}${row}` as keyof typeof zones;
    zones[key] = clamp(Math.round(zones[key] + weight), 15, 100);
  });

  totalYSpread = Math.max(20, maxY - minY);
  const compactness = clamp(
    Math.round(100 - Math.abs(totalYSpread - 56) * 0.9 + (state.tactics.defensiveLine === 'high' ? 6 : 0)),
    42,
    98
  );

  const counterAttackRisk = clamp(
    Math.round(
      28 +
        (state.tactics.defensiveLine === 'high' ? 18 : state.tactics.defensiveLine === 'deep' ? -12 : 0) +
        (state.tactics.mentality === 'attacking' ? 14 : state.tactics.mentality === 'defensive' ? -12 : 0) +
        Math.max(0, attackDuties - 4) * 6 -
        Math.max(0, defendDuties - 3) * 5 +
        (adv.teamInstructions.offsideTrap ? 6 : 0)
    ),
    12,
    94
  );

  const roleHarmony = clamp(
    Math.round((roleFitHits / 11) * 84 + 16 - conflicts.filter((c) => c.severity === 'critical').length * 10 - conflicts.filter((c) => c.severity === 'warning').length * 4),
    35,
    99
  );

  const topTakerCa = adv.setPieces.freeKickTakers
    .map((id) => state.squad.find((p) => p.id === id)?.ca ?? 70)
    .reduce((a, b) => Math.max(a, b), 68);
  const setPieceThreat = clamp(Math.round(topTakerCa * 0.85 + 14), 45, 98);
  const familiarity = clamp(adv.tacticalFamiliarity, 30, 100);

  const overallScore = clamp(
    Math.round(compactness * 0.25 + roleHarmony * 0.35 + familiarity * 0.25 + (100 - counterAttackRisk) * 0.15),
    40,
    98
  );

  const strengthsAr: string[] = [];
  const weaknessesAr: string[] = [];
  const recommendationsAr: string[] = [];

  if (zones.centerMid >= 75) strengthsAr.push('تفوق عددي واضح في وسط الملعب للتحكم بإيقاع اللعب.');
  if (zones.leftAttack >= 65 && zones.rightAttack >= 65) strengthsAr.push('توازن هجومي ممتاز على الجناحين يرهق أظهرة الخصم.');
  if (compactness >= 78) strengthsAr.push('تقارب مثالي بين الخطوط يسهّل الضغط الجماعي واستعادة الكرة.');
  if (roleHarmony >= 82) strengthsAr.push('انسجام تكتيكي عالٍ بين قدرات اللاعبين والأدوار المسندة إليهم.');
  if (strengthsAr.length === 0) strengthsAr.push('تشكيلة قابلة للتكيف السريع مع مجريات المباراة.');

  if (counterAttackRisk >= 68) {
    weaknessesAr.push('مساحات مكشوفة خلف خط الدفاع قد يستغلها الخصم بالمرتدات السريعة.');
    recommendationsAr.push('حوّل أحد المحاور إلى «محور ثابت (Anchor)» أو حارسك إلى «حارس ليبرو» لتأمين الظهر.');
  }
  if (zones.leftMid < 42 || zones.rightMid < 42) {
    weaknessesAr.push('فراغ نسبي على أحد الرواقين في مرحلة الوسط.');
    recommendationsAr.push('فعّل تقدم الأظهرة (Overlap) أو انتقل لشكل أوسع عند الاستحواذ.');
  }
  if (zones.centerAttack < 50) {
    weaknessesAr.push('كثافة منخفضة داخل منطقة الجزاء عند إنهاء الهجمات.');
    recommendationsAr.push('امنح الجناح المقلوب أو صانع الألعاب واجب «هجوم» لاقتحام الصندوق.');
  }
  if (familiarity < 70) {
    weaknessesAr.push('ألفة اللاعبين مع التكتيك ما زالت في طور البناء.');
    recommendationsAr.push('ثبّت التشكيلة لعدة جولات أو نفّذ حصصاً تدريبية تكتيكية لرفع الألفة فوق 80%.');
  }
  if (recommendationsAr.length === 0) {
    recommendationsAr.push('التوازن التكتيكي ممتاز؛ حافظ على التدوير الذكي للاعبين المجهدين قبل المباريات الكبرى.');
  }

  return {
    overallScore,
    compactness,
    counterAttackRisk,
    roleHarmony,
    familiarity,
    setPieceThreat,
    zoneCoverage: zones,
    strengthsAr,
    weaknessesAr,
    recommendationsAr,
    conflicts,
  };
}

/**
 * Computes rich tactical modifiers for matchEngine / managerEngine simulation
 * combining all 18 formations, IP/OOP phases, 41 player roles/duties, team instructions,
 * set-piece quality, and tactical familiarity.
 */
export function computeAdvancedTacticalBonuses(state: ManagerCareerState): {
  attackBonus: number;
  defenseBonus: number;
  possessionBonus: number;
  pressBonus: number;
  setPieceBonus: number;
  familiarityMultiplier: number;
} {
  const adv = ensureAdvancedTactics(state);
  const fBase = getFormationMeta(state.tactics.formation);
  const fIp = getFormationMeta(adv.inPossessionShape);
  const fOop = getFormationMeta(adv.outOfPossessionShape);

  let attackBonus = fBase.attackMod * 0.55 + fIp.attackMod * 0.45;
  let defenseBonus = fBase.defenseMod * 0.55 + fOop.defenseMod * 0.45;
  let possessionBonus = fBase.possessionMod * 0.5 + fIp.possessionMod * 0.5;
  let pressBonus = 0;

  // Player roles & duties contribution (normalized across 11 slots)
  let roleAtt = 0;
  let roleDef = 0;
  let rolePoss = 0;
  let rolePress = 0;
  const activeIds = new Set<string>();
  adv.slots.forEach((slot) => {
    const player = state.squad.find(p => p.id === slot.playerId && p.injuredRounds === 0);
    if (!player || activeIds.has(player.id)) return;
    activeIds.add(player.id);
    const instruction = slot.instructions;
    const fitness = clamp(player.stamina / 100, 0, 1);
    if (instruction?.shootFrequency === 'more') roleAtt += 0.2 * fitness;
    if (instruction?.shootFrequency === 'less') roleAtt -= 0.15;
    if (instruction?.dribbleFrequency === 'more') { roleAtt += 0.15 * fitness; rolePoss -= 0.08; }
    if (instruction?.dribbleFrequency === 'less') rolePoss += 0.1;
    if (instruction?.widthBehavior === 'stay_wider') roleAtt += 0.12;
    if (instruction?.widthBehavior === 'cut_inside') rolePoss += 0.12;
    if (instruction?.pressIntensity === 'urgent') { rolePress += 0.5 * fitness; roleDef -= 0.3 * (1 - fitness); }
    if (instruction?.pressIntensity === 'less') rolePress -= 0.25;
    if (instruction?.passRisk === 'risky') { roleAtt += 0.25; rolePoss -= 0.2; }
    if (instruction?.passRisk === 'safe') rolePoss += 0.25;
    if (instruction?.markTighter) { roleDef += 0.2; rolePress += 0.1; }
    if (instruction?.positioning === 'roam') { roleAtt += 0.2; roleDef -= 0.2; }
    if (instruction?.positioning === 'hold') roleDef += 0.15;
    const def = TACTICAL_ROLES_BY_ID[slot.roleId];
    if (!def) return;
    const dutyAtt = slot.duty === 'attack' ? 0.25 : slot.duty === 'defend' ? -0.2 : 0;
    const dutyDef = slot.duty === 'defend' ? 0.25 : slot.duty === 'attack' ? -0.18 : 0;
    roleAtt += def.attackDelta + dutyAtt;
    roleDef += def.defenseDelta + dutyDef;
    rolePoss += def.possessionDelta;
    rolePress += def.pressDelta;
  });

  attackBonus += clamp(roleAtt * 0.28, -2.0, 2.8);
  defenseBonus += clamp(roleDef * 0.28, -2.0, 2.8);
  possessionBonus += clamp(rolePoss * 0.45, -3.5, 4.5);
  pressBonus += clamp(rolePress * 0.3, -1.5, 2.8);

  // Team instructions impact
  const ti = adv.teamInstructions;
  if (ti.playOutOfDefense) possessionBonus += 1.4;
  if (ti.passIntoSpace) attackBonus += 0.55;
  if (ti.overlapFlanks || ti.underlapFlanks) attackBonus += 0.45;
  if (ti.onLoss === 'counter_press') {
    pressBonus += 1.2;
    possessionBonus += 1.5;
  } else {
    defenseBonus += 0.7;
  }
  if (ti.onWin === 'counter_attack') attackBonus += 0.6;
  else possessionBonus += 1.2;
  if (ti.offsideTrap && state.tactics.defensiveLine === 'high') {
    defenseBonus += 0.45;
    pressBonus += 0.5;
  } else if (ti.offsideTrap && state.tactics.defensiveLine === 'deep') {
    defenseBonus -= 1.4; // Penalty for contradictory tactic!
  }
  if (ti.preventCrosses) defenseBonus += 0.35;

  // Set piece quality bonus
  const topCornerCa = adv.setPieces.cornerLeftTakers
    .map((id) => state.squad.find((p) => p.id === id)?.ca ?? 68)
    .reduce((a, b) => Math.max(a, b), 68);
  const setPieceBonus = clamp((topCornerCa - 68) * 0.045, 0, 1.3);

  // Conflict penalty prevents unrealistic stacking
  const conflicts = detectTacticalConflicts(state.tactics, adv, state.squad);
  const criticalCount = conflicts.filter((c) => c.severity === 'critical').length;
  defenseBonus -= criticalCount * 0.9;
  attackBonus -= criticalCount * 0.5;

  const familiarityMultiplier = clamp(0.84 + (adv.tacticalFamiliarity / 100) * 0.22, 0.85, 1.06);

  return {
    attackBonus: Number((attackBonus * familiarityMultiplier).toFixed(2)),
    defenseBonus: Number((defenseBonus * familiarityMultiplier).toFixed(2)),
    possessionBonus: Number((possessionBonus * familiarityMultiplier).toFixed(2)),
    pressBonus: Number(pressBonus.toFixed(2)),
    setPieceBonus: Number(setPieceBonus.toFixed(2)),
    familiarityMultiplier: Number(familiarityMultiplier.toFixed(3)),
  };
}

// ============================================================================
// 5. PURE TACTICAL STATE MUTATORS (DRAG/DROP, AUTO-PICK, PRESETS, UNDO/REDO)
// ============================================================================

function pushUndoSnapshot(state: ManagerCareerState, adv: AdvancedTacticsState): AdvancedTacticsState {
  const snap = {
    formation: state.tactics.formation,
    inPossessionShape: adv.inPossessionShape,
    outOfPossessionShape: adv.outOfPossessionShape,
    slots: adv.slots.map((s) => ({ ...s, instructions: s.instructions ? { ...s.instructions } : undefined })),
    teamInstructions: { ...adv.teamInstructions },
  };
  const nextUndo = [...(adv.undoStack ?? []), snap].slice(-8);
  return { ...adv, undoStack: nextUndo, redoStack: [] };
}

export function applyAdvancedTacticsPatch(
  state: ManagerCareerState,
  patch: Partial<AdvancedTacticsState>,
  tacticsPatch?: Partial<TacticalSetup>,
  recordUndo = true
): ManagerCareerState {
  const currentAdv = ensureAdvancedTactics(state);
  const baseAdv = recordUndo ? pushUndoSnapshot(state, currentAdv) : currentAdv;
  const nextTactics: TacticalSetup = tacticsPatch ? { ...state.tactics, ...tacticsPatch } : state.tactics;

  let nextSlots = patch.slots ?? baseAdv.slots;
  let familiarityDelta = 0;

  if (tacticsPatch?.formation && tacticsPatch.formation !== state.tactics.formation) {
    nextSlots = patch.slots ?? buildSlotsForFormation(tacticsPatch.formation, state.squad, baseAdv.slots);
    familiarityDelta = -4;
  }

  // Sync squad `isStarter` flags with the 11 active slots so matchEngine & UI stay 100% consistent
  nextSlots = sanitizeTacticalSlots({ ...state, tactics: nextTactics }, nextSlots);
  const starterIds = new Set(nextSlots.map((s) => s.playerId).filter(Boolean) as string[]);
  const nextSquad = state.squad.map((p) => ({ ...p, isStarter: starterIds.has(p.id) }));

  const nextAdv: AdvancedTacticsState = {
    ...baseAdv,
    ...patch,
    slots: nextSlots,
    tacticalFamiliarity: clamp((patch.tacticalFamiliarity ?? baseAdv.tacticalFamiliarity) + familiarityDelta, 35, 100),
  };

  return {
    ...state,
    tactics: nextTactics,
    squad: repairMedicalLineup(nextSquad),
    board: {
      ...state.board,
      advancedTactics: nextAdv,
    },
  };
}

export function swapOrAssignPlayerToSlot(
  state: ManagerCareerState,
  targetSlotIndex: number,
  incomingPlayerId: string
): { state: ManagerCareerState; messageAr: string } {
  const player = state.squad.find((p) => p.id === incomingPlayerId);
  if (!player) return { state, messageAr: 'تعذر العثور على اللاعب.' };
  if(nextSuspensions(state).has(player.id))return {state,messageAr:player.name+' موقوف في المباراة القادمة.'};
  if (player.injuredRounds > 0) {
    return { state, messageAr: `${player.name} مصاب لمدة ${player.injuredRounds} جولات ولا يمكن إشراكه أساسياً.` };
  }

  const adv = ensureAdvancedTactics(state);
  const slots = adv.slots.map((s) => ({ ...s }));
  const targetSlot = slots[targetSlotIndex];
  if (!targetSlot) return { state, messageAr: 'المركز غير صالح.' };

  const keeperSlot = getFormationMeta(state.tactics.formation).slots[targetSlotIndex]?.role === 'GK';
  if ((player.role === 'GK') !== keeperSlot) return { state, messageAr: 'لا يمكن تبديل حارس المرمى بلاعب ميدان.' };
  const existingSlotIdx = slots.findIndex((s) => s.playerId === incomingPlayerId);
  const displacedPlayerId = targetSlot.playerId;
  if(existingSlotIdx===targetSlotIndex)return {state,messageAr:'اللاعب يشغل المركز بالفعل.'};

  if (existingSlotIdx >= 0) {
    // Swap two starters on the pitch
    slots[existingSlotIdx].playerId = displacedPlayerId;
    slots[targetSlotIndex].playerId = incomingPlayerId;
  } else {
    // Bring bench player into starting XI
    slots[targetSlotIndex].playerId = incomingPlayerId;
  }

  const next = applyAdvancedTacticsPatch(state, { slots });
  return { state: next, messageAr: `تم تعيين ${player.name} في التشكيلة الأساسية.${player.role!==getFormationMeta(state.tactics.formation).slots[targetSlotIndex].role?' تنبيه: خارج مركزه المعتاد.':''} الدور والتعليمات يتبعان المركز.` };
}

export function clearTacticalSlot(state:ManagerCareerState,index:number):ManagerCareerState{
  const adv=ensureAdvancedTactics(state);
  if(!adv.slots[index]?.playerId)return state;
  return applyAdvancedTacticsPatch(state,{slots:adv.slots.map(s=>s.slotIndex===index?{...s,playerId:null}:s)});
}
export function moveSlotCustomPosition(
  state: ManagerCareerState,
  slotIndex: number,
  customX: number,
  customY: number
): ManagerCareerState {
  const adv = ensureAdvancedTactics(state);
  const clampedX = clamp(Math.round(customX), 8, 92);
  const clampedY = slotIndex === 0 ? 90 : clamp(Math.round(customY), 10, 82);
  const slots = adv.slots.map((s, idx) =>
    idx === slotIndex ? { ...s, customX: clampedX, customY: clampedY } : s
  );
  return applyAdvancedTacticsPatch(state, { slots }, undefined, true);
}

export function autoPickSquadForMatch(
  state: ManagerCareerState,
  strategy: 'best' | 'rotate' | 'youth'
): { state: ManagerCareerState; messageAr: string } {
  const adv = ensureAdvancedTactics(state);
  const meta = getFormationMeta(state.tactics.formation);
  const suspended=nextSuspensions(state);
  const eligible = state.squad.filter((p) => p.injuredRounds === 0&&!suspended.has(p.id));

  const scorePlayer = (p: SquadPlayer, role: PlayerRole) => {
    const roleMatch = p.role === role ? 35 : role === 'GK' || p.role === 'GK' ? -80 : 0;
    if (strategy === 'rotate') {
      return roleMatch + matchReadiness(p) * 1.2 + p.ca * 0.1;
    }
    if (strategy === 'youth') {
      return roleMatch + (p.age <= 22 ? 22 : 0) + p.pa * 0.65 + p.ca * 0.45 + p.stamina * 0.25;
    }
    return roleMatch + p.ca * 1.15 + p.stamina * 0.35 + p.form * 0.15;
  };

  const used = new Set<string>();
  const slots: TacticalSlotAssignment[] = meta.slots.map((tpl, idx) => {
    const ranked = [...eligible]
      .filter((p) => !used.has(p.id) && (p.role === 'GK') === (tpl.role === 'GK'))
      .sort((a, b) => scorePlayer(b, tpl.role) - scorePlayer(a, tpl.role));
    const chosen = ranked[0] ?? null;
    if (chosen) used.add(chosen.id);
    const existing = adv.slots[idx];
    return {
      slotIndex: idx,
      playerId: chosen?.id ?? null,
      roleId: existing?.roleId ?? tpl.defaultRoleId,
      duty: existing?.duty ?? tpl.defaultDuty,
      instructions: existing?.instructions,
    };
  });

  const next = applyAdvancedTacticsPatch(state, { slots });
  const label =
    strategy === 'best'
      ? 'اختار المدرب المساعد أقوى 11 لاعباً جاهزاً للمباراة.'
      : strategy === 'rotate'
        ? 'طبّق المساعد تدوير التشكيلة لإراحة المجهدين وتفادي الإصابات.'
        : 'أشرك المساعد أبرز المواهب الشابة لاكتساب الخبرة الميدانية.';
  return { state: next, messageAr: label };
}

export function saveTacticalPreset(state: ManagerCareerState, nameAr: string): ManagerCareerState {
  const adv = ensureAdvancedTactics(state);
  const cleanName = nameAr.trim().slice(0, 36) || `خطة ${state.tactics.formation}`;
  const preset: TacticalPreset = {
    id: `preset-${Date.now().toString(36)}`,
    nameAr: cleanName,
    formation: state.tactics.formation,
    inPossessionShape: adv.inPossessionShape,
    outOfPossessionShape: adv.outOfPossessionShape,
    mentality: state.tactics.mentality,
    pressing: state.tactics.pressing,
    defensiveLine: state.tactics.defensiveLine,
    tempo: state.tactics.tempo,
    buildUp: state.tactics.buildUp,
    teamInstructions: { ...adv.teamInstructions },
    savedAtRound: state.currentRound,
  };
  return applyAdvancedTacticsPatch(
    state,
    { presets: [preset, ...adv.presets].slice(0, 8) },
    undefined,
    false
  );
}

export function loadTacticalPreset(state: ManagerCareerState, presetId: string): ManagerCareerState {
  const adv = ensureAdvancedTactics(state);
  const preset = adv.presets.find((p) => p.id === presetId);
  if (!preset) return state;
  return applyAdvancedTacticsPatch(
    state,
    {
      inPossessionShape: preset.inPossessionShape,
      outOfPossessionShape: preset.outOfPossessionShape,
      teamInstructions: { ...preset.teamInstructions },
    },
    {
      formation: preset.formation,
      mentality: preset.mentality,
      pressing: preset.pressing,
      defensiveLine: preset.defensiveLine,
      tempo: preset.tempo,
      buildUp: preset.buildUp,
    },
    true
  );
}

export function undoTacticsChange(state: ManagerCareerState): ManagerCareerState {
  const adv = ensureAdvancedTactics(state);
  const stack = adv.undoStack ?? [];
  if (stack.length === 0) return state;
  const last = stack[stack.length - 1];
  const currentSnap = {
    formation: state.tactics.formation,
    inPossessionShape: adv.inPossessionShape,
    outOfPossessionShape: adv.outOfPossessionShape,
    slots: adv.slots,
    teamInstructions: adv.teamInstructions,
  };
  return applyAdvancedTacticsPatch(
    state,
    {
      inPossessionShape: last.inPossessionShape,
      outOfPossessionShape: last.outOfPossessionShape,
      slots: last.slots,
      teamInstructions: last.teamInstructions,
      undoStack: stack.slice(0, -1),
      redoStack: [...(adv.redoStack ?? []), currentSnap].slice(-8),
    },
    { formation: last.formation },
    false
  );
}

export function redoTacticsChange(state: ManagerCareerState): ManagerCareerState {
  const adv = ensureAdvancedTactics(state);
  const redo = adv.redoStack ?? [];
  if (redo.length === 0) return state;
  const nextSnap = redo[redo.length - 1];
  const currentSnap = {
    formation: state.tactics.formation,
    inPossessionShape: adv.inPossessionShape,
    outOfPossessionShape: adv.outOfPossessionShape,
    slots: adv.slots,
    teamInstructions: adv.teamInstructions,
  };
  return applyAdvancedTacticsPatch(
    state,
    {
      inPossessionShape: nextSnap.inPossessionShape,
      outOfPossessionShape: nextSnap.outOfPossessionShape,
      slots: nextSnap.slots,
      teamInstructions: nextSnap.teamInstructions,
      undoStack: [...(adv.undoStack ?? []), currentSnap].slice(-8),
      redoStack: redo.slice(0, -1),
    },
    { formation: nextSnap.formation },
    false
  );
}

// ============================================================================
// 6. PLAYER DEVELOPMENT CENTER (20 IDP TEMPLATES, POSITION TRAINING, MENTORING, LOAD)
// ============================================================================

export interface DevelopmentTemplateDef {
  id: DevelopmentPlanTemplateId;
  nameAr: string;
  categoryAr: string;
  focusSkillsAr: string;
  recommendedRoleId: TacticalRoleId;
  kpiLabelAr: string;
  loadCost: number; // extra weekly load
  growthBoost: number; // multiplier 1.0..1.5
}

export const DEVELOPMENT_TEMPLATES: DevelopmentTemplateDef[] = [
  { id: 'poacher_finisher', nameAr: 'خطة تطوير مهاجم قناص', categoryAr: 'هجومي', focusSkillsAr: 'الإنهاء · التمركز · الهدوء أمام المرمى', recommendedRoleId: 'poacher', kpiLabelAr: '+2 قدرة إنهاء وتمركز', loadCost: 8, growthBoost: 1.35 },
  { id: 'speed_winger', nameAr: 'خطة تطوير جناح سريع', categoryAr: 'هجومي', focusSkillsAr: 'السرعة · المراوغة · العرضيات', recommendedRoleId: 'winger', kpiLabelAr: '+2 سرعة ومراوغة', loadCost: 11, growthBoost: 1.35 },
  { id: 'modern_playmaker', nameAr: 'خطة تطوير صانع ألعاب عصري', categoryAr: 'إبداعي', focusSkillsAr: 'الرؤية · التمرير البيني · اللمسة الأولى', recommendedRoleId: 'advanced_playmaker', kpiLabelAr: '+2 رؤية وتمريرات حاسمة', loadCost: 7, growthBoost: 1.3 },
  { id: 'defensive_anchor', nameAr: 'خطة تطوير لاعب ارتكاز دفاعي', categoryAr: 'وسط دفاعي', focusSkillsAr: 'الاعتراض · التمركز · التوازن', recommendedRoleId: 'anchor', kpiLabelAr: '+2 قطع كرات وانضباط', loadCost: 9, growthBoost: 1.3 },
  { id: 'box_to_box_engine', nameAr: 'خطة تطوير وسط بوكس تو بوكس', categoryAr: 'وسط شامل', focusSkillsAr: 'التحمل · التغطية · التسديد', recommendedRoleId: 'box_to_box', kpiLabelAr: '+2 لياقة وتأثير شامل', loadCost: 13, growthBoost: 1.4 },
  { id: 'modern_ball_cb', nameAr: 'خطة تطوير قلب دفاع عصري', categoryAr: 'دفاعي', focusSkillsAr: 'بناء اللعب · الرقابة · ألعاب الهواء', recommendedRoleId: 'ball_playing_defender', kpiLabelAr: '+2 دفاع وبناء لعب', loadCost: 9, growthBoost: 1.3 },
  { id: 'attacking_fullback', nameAr: 'خطة تطوير ظهير هجومي', categoryAr: 'دفاعي/طرفي', focusSkillsAr: 'الانطلاقات · العرضيات · التغطية', recommendedRoleId: 'wing_back', kpiLabelAr: '+2 عرضيات وتحمل', loadCost: 12, growthBoost: 1.35 },
  { id: 'sweeper_goalkeeper', nameAr: 'خطة تطوير حارس مرمى ليبرو', categoryAr: 'حراسة', focusSkillsAr: 'ردة الفعل · الخروج · التمرير بالقدم', recommendedRoleId: 'sweeper_keeper', kpiLabelAr: '+2 تصدي وخروج مبكر', loadCost: 7, growthBoost: 1.3 },
  { id: 'team_leader', nameAr: 'خطة تطوير قائد ميداني', categoryAr: 'ذهني', focusSkillsAr: 'القيادة · الهدوء · التواصل', recommendedRoleId: 'central_midfielder', kpiLabelAr: 'رفع المعنويات والقيادة', loadCost: 5, growthBoost: 1.15 },
  { id: 'wonderkid_project', nameAr: 'خطة تطوير موهبة شابة (Wonderkid)', categoryAr: 'شباب', focusSkillsAr: 'تطوير شامل متدرج نحو الـ PA', recommendedRoleId: 'inside_forward', kpiLabelAr: 'نمو سريع ومستدام (+3 CA)', loadCost: 10, growthBoost: 1.5 },
  { id: 'weak_foot_mastery', nameAr: 'خطة تقوية القدم الضعيفة', categoryAr: 'مهاري', focusSkillsAr: 'التحكم · التسديد والتمرير بالقدمين', recommendedRoleId: 'inverted_winger', kpiLabelAr: 'إتقان اللعب بالقدمين', loadCost: 8, growthBoost: 1.25 },
  { id: 'physical_athleticism', nameAr: 'خطة رفع اللياقة والقدرة البدنية', categoryAr: 'بدني', focusSkillsAr: 'التحمل · القوة · التسارع', recommendedRoleId: 'pressing_forward', kpiLabelAr: '+10% قدرة تحمل بدني', loadCost: 14, growthBoost: 1.3 },
  { id: 'tactical_iq', nameAr: 'خطة رفع الذكاء التكتيكي واتخاذ القرار', categoryAr: 'تكتيكي', focusSkillsAr: 'قراءة اللعب · التوقيت · الوعي', recommendedRoleId: 'deep_lying_playmaker', kpiLabelAr: 'رفع الألفة والتنفيذ التكتيكي', loadCost: 6, growthBoost: 1.28 },
  { id: 'spatial_positioning', nameAr: 'خطة تحسين التمركز والتحرك بدون كرة', categoryAr: 'تكتيكي', focusSkillsAr: 'كسر التسلل · التغطية العكسية', recommendedRoleId: 'raumdeuter', kpiLabelAr: '+2 تحرك ذكي في المساحات', loadCost: 7, growthBoost: 1.25 },
  { id: 'set_piece_specialist', nameAr: 'خطة تطوير متخصص الكرات الثابتة', categoryAr: 'مهاري', focusSkillsAr: 'الركلات الحرة · الركنيات · ركلات الجزاء', recommendedRoleId: 'attacking_midfielder', kpiLabelAr: 'دقة فائقة في الثابتة', loadCost: 6, growthBoost: 1.22 },
  { id: 'injury_rehab', nameAr: 'خطة التأهيل والعودة من الإصابة', categoryAr: 'طبي', focusSkillsAr: 'حماية العضلات · استعادة الإيقاع', recommendedRoleId: 'central_midfielder', kpiLabelAr: 'خفض خطر الإصابة 40%', loadCost: -10, growthBoost: 0.9 },
  { id: 'form_recovery', nameAr: 'خطة استعادة الفورمة والثقة', categoryAr: 'نفسي', focusSkillsAr: 'الثقة · التركيز · إنهاء الضغط', recommendedRoleId: 'complete_forward', kpiLabelAr: '+12% فورمة ومعنويات', loadCost: 3, growthBoost: 1.1 },
  { id: 'veteran_maintenance', nameAr: 'خطة الحفاظ على مستوى لاعب مخضرم', categoryAr: 'مخضرمين', focusSkillsAr: 'إبطاء التراجع البدني · حفظ الخبرة', recommendedRoleId: 'regista', kpiLabelAr: 'تثبيت القدرة لعمر +31', loadCost: -6, growthBoost: 1.0 },
  { id: 'position_conversion', nameAr: 'خطة تحويل مركز لاعب تدريجياً', categoryAr: 'تكتيكي', focusSkillsAr: 'التأقلم التدريجي على المركز الجديد', recommendedRoleId: 'inverted_wing_back', kpiLabelAr: 'إتقان مركز تكتيكي جديد', loadCost: 10, growthBoost: 1.2 },
  { id: 'utility_versatility', nameAr: 'خطة إعداد لاعب متعدد الاستخدامات (جوكر)', categoryAr: 'شامل', focusSkillsAr: 'المرونة التكتيكية في 3 مراكز', recommendedRoleId: 'carrilero', kpiLabelAr: 'مرونة تكتيكية شاملة', loadCost: 9, growthBoost: 1.25 },
];

export function ensureDevelopmentCenter(state: ManagerCareerState): DevelopmentCenterState {
  const existing = state.board.developmentCenter;
  if (existing && Array.isArray(existing.plans)) {
    return existing;
  }

  // Seed 2 realistic initial IDPs for youngest promising players + 1 mentoring group
  const youth = [...state.squad]
    .filter((p) => p.age <= 23 && p.pa > p.ca)
    .sort((a, b) => (b.pa - b.ca) - (a.pa - a.ca));
  const veterans = [...state.squad]
    .filter((p) => p.age >= 27)
    .sort((a, b) => b.ca - a.ca);

  const initialPlans: IndividualDevelopmentPlan[] = youth.slice(0, 2).map((p) => ({
    playerId: p.id,
    templateId: 'wonderkid_project',
    targetRoleId: p.role === 'GK' ? 'sweeper_keeper' : p.role === 'DEF' ? 'ball_playing_defender' : p.role === 'MID' ? 'advanced_playmaker' : 'inside_forward',
    timeframeMonths: 6,
    intensity: 'medium',
    progressPct: 18,
    startRound: state.currentRound,
    kpiLabelAr: 'نمو سريع ومستدام (+3 CA)',
    targetGain: Math.min(3, Math.max(1, p.pa - p.ca)),
    achievedGain: 0,
  }));

  const initialMentoring: MentoringGroup[] =
    veterans[0] && youth.length > 0
      ? [
          {
            id: 'mentor-grp-1',
            nameAr: 'مجموعة الإرشاد والقيادة',
            mentorId: veterans[0].id,
            menteeIds: youth.slice(0, 2).map((y) => y.id),
            focusAr: 'الاحترافية والهدوء تحت الضغط',
            compatibilityScore: 84,
            roundsActive: 1,
          },
        ]
      : [];

  const loadMap: Record<string, number> = {};
  state.squad.forEach((p) => {
    loadMap[p.id] = clamp(Math.round(100 - p.stamina + (p.isStarter ? 28 : 14)), 15, 88);
  });

  const avgCa = Math.round(state.squad.reduce((a, p) => a + p.ca, 0) / Math.max(1, state.squad.length));
  const youthAvg =
    youth.length > 0
      ? Math.round(youth.reduce((a, p) => a + p.ca, 0) / youth.length)
      : avgCa;

  return {
    plans: initialPlans,
    positionTrainings: [],
    mentoringGroups: initialMentoring,
    weeklyIntensity: 'balanced',
    playerLoadById: loadMap,
    history: [
      {
        round: state.currentRound,
        avgCa,
        youthAvgCa: youthAvg,
        avgLoad: 48,
        completedPlans: 0,
      },
    ],
  };
}

export function upsertDevelopmentPlan(
  state: ManagerCareerState,
  input: {
    playerId: string;
    templateId: DevelopmentPlanTemplateId;
    targetRoleId?: TacticalRoleId;
    timeframeMonths: 1 | 3 | 6 | 12 | 24;
    intensity: 'light' | 'medium' | 'high';
  }
): { state: ManagerCareerState; messageAr: string } {
  const player = state.squad.find((p) => p.id === input.playerId);
  if (!player) return { state, messageAr: 'اللاعب غير موجود.' };
  const tpl = DEVELOPMENT_TEMPLATES.find((t) => t.id === input.templateId) ?? DEVELOPMENT_TEMPLATES[0];
  const dev = ensureDevelopmentCenter(state);

  const plan: IndividualDevelopmentPlan = {
    playerId: player.id,
    templateId: tpl.id,
    targetRoleId: input.targetRoleId ?? tpl.recommendedRoleId,
    timeframeMonths: input.timeframeMonths,
    intensity: input.intensity,
    progressPct: 5,
    startRound: state.currentRound,
    kpiLabelAr: tpl.kpiLabelAr,
    targetGain: Math.max(1, Math.min(4, Math.max(1, player.pa - player.ca))),
    achievedGain: 0,
  };

  const plans = [plan, ...dev.plans.filter((pl) => pl.playerId !== player.id)].slice(0, 16);
  return {
    state: {
      ...state,
      board: {
        ...state.board,
        developmentCenter: { ...dev, plans },
      },
    },
    messageAr: `تم اعتماد «${tpl.nameAr}» للاعب ${player.name} بنجاح.`,
  };
}

export function removeDevelopmentPlan(state: ManagerCareerState, playerId: string): ManagerCareerState {
  const dev = ensureDevelopmentCenter(state);
  return {
    ...state,
    board: {
      ...state.board,
      developmentCenter: {
        ...dev,
        plans: dev.plans.filter((p) => p.playerId !== playerId),
      },
    },
  };
}

export function startPositionTraining(
  state: ManagerCareerState,
  playerId: string,
  targetRole: PlayerRole,
  targetTacticalRoleId: TacticalRoleId
): { state: ManagerCareerState; messageAr: string } {
  const player = state.squad.find((p) => p.id === playerId);
  if (!player) return { state, messageAr: 'اللاعب غير موجود.' };
  if (player.role === 'GK' && targetRole !== 'GK') {
    return { state, messageAr: 'لا يمكن تحويل حارس المرمى إلى لاعب ميداني بشكل واقعي.' };
  }
  const dev = ensureDevelopmentCenter(state);
  const initialFam = player.role === targetRole ? 68 : player.age <= 22 ? 32 : 20;
  const entry: PositionTrainingPlan = {
    playerId,
    targetRole,
    targetTacticalRoleId,
    familiarityPct: initialFam,
    roundsSpent: 0,
  };
  const positionTrainings = [entry, ...dev.positionTrainings.filter((pt) => pt.playerId !== playerId)].slice(0, 10);
  return {
    state: {
      ...state,
      board: {
        ...state.board,
        developmentCenter: { ...dev, positionTrainings },
      },
    },
    messageAr: `بدأ ${player.name} برنامج التأقلم التدريجي على الدور الجديد (${initialFam}%).`,
  };
}

export function createMentoringGroup(
  state: ManagerCareerState,
  mentorId: string,
  menteeIds: string[],
  focusAr: string
): { state: ManagerCareerState; messageAr: string } {
  const mentor = state.squad.find((p) => p.id === mentorId);
  const validMentees = menteeIds
    .filter((id) => id !== mentorId)
    .map((id) => state.squad.find((p) => p.id === id))
    .filter((p): p is SquadPlayer => Boolean(p))
    .slice(0, 3);

  if (!mentor || validMentees.length === 0) {
    return { state, messageAr: 'اختر موجهاً واحداً ولاعباً شاباً واحداً على الأقل.' };
  }

  const sameRoleCount = validMentees.filter((m) => m.role === mentor.role).length;
  const ageGapOk = validMentees.every((m) => mentor.age >= m.age + 2);
  const compatibilityScore = clamp(
    55 + sameRoleCount * 12 + (ageGapOk ? 14 : -10) + (mentor.ca >= 80 ? 8 : 2),
    30,
    98
  );

  const dev = ensureDevelopmentCenter(state);
  const grp: MentoringGroup = {
    id: `mgrp-${Date.now().toString(36)}`,
    nameAr: `مجموعة ${mentor.name.split(' ')[0]}`,
    mentorId: mentor.id,
    menteeIds: validMentees.map((m) => m.id),
    focusAr: focusAr || 'الاحترافية والانضباط التكتيكي',
    compatibilityScore,
    roundsActive: 1,
  };

  return {
    state: {
      ...state,
      board: {
        ...state.board,
        developmentCenter: {
          ...dev,
          mentoringGroups: [grp, ...dev.mentoringGroups].slice(0, 4),
        },
      },
    },
    messageAr: `تم إنشاء مجموعة الإرشاد بقيادة ${mentor.name} (توافق ${compatibilityScore}%).`,
  };
}

export function deleteMentoringGroup(state: ManagerCareerState, groupId: string): ManagerCareerState {
  const dev = ensureDevelopmentCenter(state);
  return {
    ...state,
    board: {
      ...state.board,
      developmentCenter: {
        ...dev,
        mentoringGroups: dev.mentoringGroups.filter((g) => g.id !== groupId),
      },
    },
  };
}

export function setWeeklyTrainingIntensity(
  state: ManagerCareerState,
  weeklyIntensity: 'recovery' | 'balanced' | 'intense'
): ManagerCareerState {
  const dev = ensureDevelopmentCenter(state);
  return {
    ...state,
    board: {
      ...state.board,
      developmentCenter: {
        ...dev,
        weeklyIntensity,
      },
    },
  };
}

export interface PlayerLoadRiskSummary {
  playerId: string;
  playerName: string;
  role: PlayerRole;
  stamina: number;
  loadScore: number; // 0..100
  injuryRiskPct: number; // 5..85
  status: 'fresh' | 'optimal' | 'heavy' | 'critical';
  medicalAdviceAr: string;
}

export function computeTrainingLoadOverview(state: ManagerCareerState): PlayerLoadRiskSummary[] {
  const dev = ensureDevelopmentCenter(state);
  const intensityMod = dev.weeklyIntensity === 'intense' ? 14 : dev.weeklyIntensity === 'recovery' ? -12 : 0;
  const doctorRelief = state.staff.doctorLevel * 2.5 + state.staff.fitnessLevel * 2;

  return state.squad.map((p) => {
    const plan = dev.plans.find((pl) => pl.playerId === p.id);
    const tpl = plan ? DEVELOPMENT_TEMPLATES.find((t) => t.id === plan.templateId) : null;
    const planLoad = tpl ? tpl.loadCost : 0;
    const planInt = plan?.intensity === 'high' ? 9 : plan?.intensity === 'light' ? -5 : 0;

    const baseLoad = dev.playerLoadById[p.id] ?? (100 - p.stamina + (p.isStarter ? 24 : 10));
    const loadScore = clamp(Math.round(baseLoad + intensityMod + planLoad * 0.5 + planInt), 10, 100);
    const injuryRiskPct = clamp(
      Math.round(loadScore * 0.55 + Math.max(0, 72 - p.stamina) * 0.75 + (p.age >= 31 ? 8 : 0) - doctorRelief),
      4,
      88
    );

    const status: PlayerLoadRiskSummary['status'] =
      injuryRiskPct >= 55 ? 'critical' : injuryRiskPct >= 36 ? 'heavy' : loadScore >= 32 ? 'optimal' : 'fresh';

    const medicalAdviceAr =
      status === 'critical'
        ? 'خطر إصابة عضلية وشيك — يُنصح بالراحة الفورية أو تقليل شدة الخطة.'
        : status === 'heavy'
          ? 'حمل مرتفع — يُفضل التدوير في المباراة القادمة.'
          : status === 'optimal'
            ? 'حمل تدريبي مثالي للتطور المستدام.'
            : 'جاهزية ممتازة — يمكن زيادة التركيز الفردي بأمان.';

    return {
      playerId: p.id,
      playerName: p.name,
      role: p.role,
      stamina: p.stamina,
      loadScore,
      injuryRiskPct,
      status,
      medicalAdviceAr,
    };
  });
}

/**
 * Deterministic realistic 6-axis player attribute derivation (for Radar Chart & 3D Match Engine physics)
 * without mutating/bloating Supabase player objects.
 */
export function derivePlayerDetailedAttributes(p: SquadPlayer): {
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
  tacticalIQ: number;
  mentality: number;
} {
  const a = individualAttributes(p);
  const avg = (...values:number[]) => Math.round(values.reduce((sum,v)=>sum+v,0)/values.length);
  return {pace:a.pace, shooting:a.finishing, passing:a.passing, dribbling:a.dribbling,
    defending:p.role==='GK'?avg(a.reflexes,a.handling,a.positioning):avg(a.tackling,a.positioning),
    physical:clamp(avg(a.strength,a.endurance)+(p.stamina-80)*0.12,20,99),
    tacticalIQ:avg(a.decisions,a.vision,a.positioning), mentality:clamp(Math.round(avg(a.composure,a.discipline)*.65+p.morale*.35),20,99)};
}

/**
 * Advances IDPs, Position Training, Mentoring Groups, Training Load, Tactical Familiarity,
 * and realistic player CA/PA/stamina/injury progression after each completed match round.
 * Enforces anti-exploit caps (realistic annual growth ceiling, veteran decline, overtraining injury risk).
 */
export function advanceDevelopmentAfterRound(
  state: ManagerCareerState,
  outcome: 'V' | 'N' | 'D',
  seed: number
): ManagerCareerState {
  const dev = ensureDevelopmentCenter(state);
  const adv = ensureAdvancedTactics(state);
  const facilityBonus = state.board.trainingFacilityLevel * 0.08 + state.coach.attributes.youthDevelopment * 0.005;
  const intensityFactor = dev.weeklyIntensity === 'intense' ? 1.25 : dev.weeklyIntensity === 'recovery' ? 0.72 : 1.0;

  // Pseudo-random deterministic helper
  let s = (seed >>> 0) || 424242;
  const nextRand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0xffffffff;
  };

  // Map mentoring effects per mentee
  const mentorBoostByPlayer = new Map<string, number>();
  dev.mentoringGroups.forEach((grp) => {
    const mod = grp.compatibilityScore >= 65 ? 1 : -0.4;
    grp.menteeIds.forEach((mid) => {
      mentorBoostByPlayer.set(mid, (mentorBoostByPlayer.get(mid) ?? 0) + mod * (grp.compatibilityScore / 100));
    });
  });

  const nextLoadMap: Record<string, number> = { ...dev.playerLoadById };
  let completedPlansCount = 0;

  const updatedPlans: IndividualDevelopmentPlan[] = [];
  const caDeltaByPlayer = new Map<string, number>();
  const moraleDeltaByPlayer = new Map<string, number>();
  const staminaDeltaByPlayer = new Map<string, number>();
  const injuryByPlayer = new Map<string, number>();

  // 1. Evaluate IDPs
  dev.plans.forEach((plan) => {
    const player = state.squad.find((p) => p.id === plan.playerId);
    if (!player) return;
    const tpl = DEVELOPMENT_TEMPLATES.find((t) => t.id === plan.templateId);
    const playFactor = player.isStarter ? 1.3 : 0.72;
    const ageFactor = player.age <= 21 ? 1.35 : player.age <= 25 ? 1.05 : player.age <= 29 ? 0.75 : 0.45;
    const planIntFactor = plan.intensity === 'high' ? 1.25 : plan.intensity === 'light' ? 0.75 : 1.0;
    const stepBase = 100 / Math.max(4, plan.timeframeMonths * 2.5);
    const step = clamp(
      Math.round(stepBase * playFactor * ageFactor * planIntFactor * intensityFactor * (tpl?.growthBoost ?? 1.1) * (0.85 + facilityBonus)),
      3,
      28
    );

    const nextProgress = clamp(plan.progressPct + step, 0, 100);
    let achievedGain = plan.achievedGain;

    // Grant realistic capped CA +1 milestone when crossing 50% or 100%
    if (
      ((plan.progressPct < 50 && nextProgress >= 50) || nextProgress >= 100) &&
      player.ca < player.pa &&
      achievedGain < plan.targetGain &&
      player.age <= 30
    ) {
      caDeltaByPlayer.set(player.id, (caDeltaByPlayer.get(player.id) ?? 0) + 1);
      achievedGain += 1;
    }

    if (plan.templateId === 'form_recovery') {
      moraleDeltaByPlayer.set(player.id, (moraleDeltaByPlayer.get(player.id) ?? 0) + 4);
    }
    if (plan.templateId === 'injury_rehab' || plan.templateId === 'veteran_maintenance') {
      staminaDeltaByPlayer.set(player.id, (staminaDeltaByPlayer.get(player.id) ?? 0) + 6);
    }

    if (nextProgress >= 100) {
      completedPlansCount++;
    } else {
      updatedPlans.push({ ...plan, progressPct: nextProgress, achievedGain });
    }
  });

  // 2. Evaluate Position Trainings (gradual conversion — never instant!)
  const roleConversionMap = new Map<string, PlayerRole>();
  const updatedPositionTrainings: PositionTrainingPlan[] = [];
  dev.positionTrainings.forEach((pt) => {
    const player = state.squad.find((p) => p.id === pt.playerId);
    if (!player) return;
    const ageScale = player.age <= 22 ? 1.25 : player.age <= 27 ? 0.95 : 0.6;
    const playScale = player.isStarter ? 1.2 : 0.65;
    const gain = clamp(Math.round(7 * ageScale * playScale * (0.9 + facilityBonus)), 3, 14);
    const nextFam = clamp(pt.familiarityPct + gain, 0, 100);
    if (nextFam >= 100) {
      roleConversionMap.set(player.id, pt.targetRole);
    } else {
      updatedPositionTrainings.push({
        ...pt,
        familiarityPct: nextFam,
        roundsSpent: pt.roundsSpent + 1,
      });
    }
  });

  // 3. Apply loads, mentoring, realistic veteran decline, and medical injury checks
  const nextSquad = state.squad.map((p) => {
    const plan = dev.plans.find((pl) => pl.playerId === p.id);
    const tpl = plan ? DEVELOPMENT_TEMPLATES.find((t) => t.id === plan.templateId) : null;
    const prevLoad = nextLoadMap[p.id] ?? 45;
    const loadDelta =
      (p.isStarter ? 14 : -10) +
      (dev.weeklyIntensity === 'intense' ? 10 : dev.weeklyIntensity === 'recovery' ? -10 : 0) +
      (tpl ? tpl.loadCost * 0.5 : 0) -
      state.staff.fitnessLevel * 2;
    const newLoad = clamp(Math.round(prevLoad * 0.65 + 22 + loadDelta), 12, 98);
    nextLoadMap[p.id] = newLoad;

    let caChange = caDeltaByPlayer.get(p.id) ?? 0;
    const mentorBonus = mentorBoostByPlayer.get(p.id) ?? 0;
    if (mentorBonus > 0.65 && p.age <= 22 && p.ca < p.pa && nextRand() < 0.14) {
      caChange += 1;
    }

    // Realistic veteran gradual decline after 33 unless on veteran_maintenance
    if (p.age >= 33 && plan?.templateId !== 'veteran_maintenance' && nextRand() < 0.09) {
      caChange -= 1;
    }

    const medical = advanceMedical(p, newLoad, state.staff.doctorLevel, nextRand, plan?.templateId === "injury_rehab" || dev.weeklyIntensity === "recovery", state.staff);
    if (medical.injuredRounds > 0 && p.injuredRounds === 0) injuryByPlayer.set(p.id, medical.injuredRounds);

    const nextRole = roleConversionMap.get(p.id) ?? p.role;
    const moraleAdj = (moraleDeltaByPlayer.get(p.id) ?? 0) + Math.round(mentorBonus * 2);
    const staminaAdj = staminaDeltaByPlayer.get(p.id) ?? 0;

    return {
      ...progressPlayer(p, state.season, clamp(caChange, -1, 1), dev.weeklyIntensity === "recovery" ? "recovery" : plan?.templateId ?? "individual"),
      role: nextRole,
      morale: clamp(p.morale + moraleAdj, 30, 100),
      ...medical,
      chronicFatigue: afterTrainingFatigue(p, newLoad, dev.weeklyIntensity === "recovery" || plan?.templateId === "injury_rehab" || medical.injuredRounds > 0),
      stamina: clamp(medical.stamina + (p.injuredRounds > 0 || medical.injuredRounds > 0 ? 0 : staminaAdj), 35, 100),
    };
  });

  // 4. Advance Tactical Familiarity gently every match played
  const famGain = outcome === 'V' ? 3 : outcome === 'N' ? 2 : 1;
  const nextAdv: AdvancedTacticsState = {
    ...adv,
    tacticalFamiliarity: clamp(adv.tacticalFamiliarity + famGain, 35, 100),
  };

  // 5. Append snapshot to compact history (capped at 12 snapshots for Supabase document size budget)
  const avgCa = Math.round(nextSquad.reduce((a, p) => a + p.ca, 0) / Math.max(1, nextSquad.length));
  const youth = nextSquad.filter((p) => p.age <= 23);
  const youthAvgCa = youth.length > 0 ? Math.round(youth.reduce((a, p) => a + p.ca, 0) / youth.length) : avgCa;
  const avgLoad = Math.round(
    nextSquad.reduce((a, p) => a + (nextLoadMap[p.id] ?? 45), 0) / Math.max(1, nextSquad.length)
  );

  const prevHistory = dev.history ?? [];
  const nextHistory = [
    ...prevHistory,
    {
      round: state.currentRound,
      avgCa,
      youthAvgCa,
      avgLoad,
      completedPlans: (prevHistory[prevHistory.length - 1]?.completedPlans ?? 0) + completedPlansCount,
    },
  ].slice(-12);

  return {
    ...state,
    squad: repairMedicalLineup(nextSquad),
    board: {
      ...state.board,
      advancedTactics: nextAdv,
      developmentCenter: {
        ...dev,
        plans: updatedPlans,
        positionTrainings: updatedPositionTrainings,
        mentoringGroups: dev.mentoringGroups.map((g) => ({ ...g, roundsActive: g.roundsActive + 1 })),
        playerLoadById: nextLoadMap,
        history: nextHistory,
      },
    },
  };
}
