import { Club } from '../../types/career';
import { PlayerAnimState } from './types';

export type HairStyle = 'fade' | 'quiff' | 'afro' | 'bun' | 'sidepart' | 'buzz';
export type FacialHair = 'none' | 'stubble' | 'short_beard' | 'goatee';
export type SleeveStyle = 'short' | 'long_undershirt';
export type WristTape = 'none' | 'left' | 'right' | 'both';
export type KitPattern =
  | 'vertical_stripes'
  | 'hoops'
  | 'sash'
  | 'chevron'
  | 'contrast_sleeves'
  | 'solid_trim';

export interface PlayerAppearanceProfile {
  seed: number;
  hairStyle: HairStyle;
  facialHair: FacialHair;
  hasHeadband: boolean;
  sleeveStyle: SleeveStyle;
  wristTape: WristTape;
  sockHeight: 'standard' | 'high';
  bootAccentColor: string;
}

export interface FootballerPose {
  bodyPosY: number;
  bodyPitchZ: number; // < 0 leans forward (+X), > 0 leans backward (-X)
  bodyRollX: number; // lateral roll (dive)
  torsoTwistY: number; // counter-rotation around Y during stride
  headYawY: number;
  headPitchZ: number;
  leftHipZ: number; // > 0 swings leg forward (+X)
  leftKneeZ: number; // <= 0 bends lower leg backward (-X)
  rightHipZ: number;
  rightKneeZ: number;
  leftShoulderZ: number; // > 0 swings arm forward (+X)
  leftShoulderX: number; // abduction outward
  leftElbowZ: number; // >= 0 bends forearm forward (+X)
  rightShoulderZ: number;
  rightShoulderX: number;
  rightElbowZ: number;
}

const HAIR_STYLES: HairStyle[] = ['fade', 'quiff', 'afro', 'bun', 'sidepart', 'buzz'];
const FACIAL_HAIRS: FacialHair[] = ['none', 'none', 'stubble', 'short_beard', 'goatee', 'stubble'];
const WRIST_TAPES: WristTape[] = ['none', 'none', 'none', 'left', 'right', 'both'];
const BOOT_ACCENTS = ['#38BDF8', '#FACC15', '#F97316', '#EC4899', '#10B981', '#E2E8F0'];

/**
 * Deterministic 32-bit FNV-1a style hash for consistent player appearance across matches & views.
 */
export function hashPlayerSeed(id: string, name: string, shirtNumber: number): number {
  const input = `${id}|${name}|${shirtNumber}`;
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function derivePlayerAppearance(
  id: string,
  name: string,
  shirtNumber: number,
  role: 'GK' | 'DEF' | 'MID' | 'FWD'
): PlayerAppearanceProfile {
  const seed = hashPlayerSeed(id, name, shirtNumber);
  const hairStyle = HAIR_STYLES[seed % HAIR_STYLES.length];
  const facialHair = FACIAL_HAIRS[(seed >>> 4) % FACIAL_HAIRS.length];
  const hasHeadband = ((seed >>> 8) % 11) === 0;
  const sleeveStyle: SleeveStyle =
    role === 'GK' || ((seed >>> 12) % 4) === 0 ? 'long_undershirt' : 'short';
  const wristTape: WristTape =
    role === 'GK' ? 'both' : WRIST_TAPES[(seed >>> 16) % WRIST_TAPES.length];
  const sockHeight: 'standard' | 'high' = ((seed >>> 20) % 3) === 0 ? 'high' : 'standard';
  const bootAccentColor = BOOT_ACCENTS[(seed >>> 23) % BOOT_ACCENTS.length];

  return {
    seed,
    hairStyle,
    facialHair,
    hasHeadband,
    sleeveStyle,
    wristTape,
    sockHeight,
    bootAccentColor,
  };
}

/**
 * Resolves authentic football club kit patterns from club id/name so famous clubs look iconic.
 */
export function resolveClubKitPattern(club: Pick<Club, 'id' | 'name' | 'primaryColor' | 'secondaryColor'>): KitPattern {
  const key = `${club.id} ${club.name}`.toLowerCase();
  if (
    key.includes('barcelona') ||
    key.includes('inter') ||
    key.includes('milan') ||
    key.includes('juventus') ||
    key.includes('atletico') ||
    key.includes('newcastle') ||
    key.includes('brighton') ||
    key.includes('brentford') ||
    key.includes('porto') ||
    key.includes('athletic')
  ) {
    return 'vertical_stripes';
  }
  if (key.includes('arsenal') || key.includes('ajax') || key.includes('psg') || key.includes('paris')) {
    return 'contrast_sleeves';
  }
  if (key.includes('celtic') || key.includes('sporting') || key.includes('qpr')) {
    return 'hoops';
  }
  if (key.includes('river') || key.includes('crystal') || key.includes('galatasaray')) {
    return 'sash';
  }
  if (key.includes('real') || key.includes('city') || key.includes('liverpool') || key.includes('chelsea') || key.includes('bayern')) {
    return 'solid_trim';
  }
  const h = hashPlayerSeed(club.id, club.name, 7);
  const pool: KitPattern[] = ['solid_trim', 'chevron', 'vertical_stripes', 'contrast_sleeves', 'sash'];
  return pool[h % pool.length];
}

/**
 * Returns relative perceived luminance (0..1) of a hex color for high-contrast kit text/numbers.
 */
export function hexLuminance(hex: string): number {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return 0.5;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return 0.5;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastInkColor(bgHex: string): string {
  return hexLuminance(bgHex) > 0.58 ? '#0F172A' : '#FFFFFF';
}

export function createZeroPose(): FootballerPose {
  return {
    bodyPosY: 0,
    bodyPitchZ: 0,
    bodyRollX: 0,
    torsoTwistY: 0,
    headYawY: 0,
    headPitchZ: 0,
    leftHipZ: 0,
    leftKneeZ: 0,
    rightHipZ: 0,
    rightKneeZ: 0,
    leftShoulderZ: 0,
    leftShoulderX: 0,
    leftElbowZ: 0,
    rightShoulderZ: 0,
    rightShoulderX: 0,
    rightElbowZ: 0,
  };
}

/**
 * Pure two-joint kinematic pose solver (writes into `out` with zero GC allocations per frame).
 * Coordinate convention:
 * - Local +X = forward, +Y = up, -Z = left, +Z = right.
 * - Hip/Shoulder Z > 0 swings limb forward (+X).
 * - Knee Z <= 0 folds lower leg backward (-X) — anatomically clamped so knee never hyper-extends!
 * - Elbow Z >= 0 folds forearm forward (+X) toward chest.
 */
export function computeFootballerPose(
  animState: PlayerAnimState,
  stridePhase: number,
  diveDirZ: number,
  elapsed: number,
  out: FootballerPose
): FootballerPose {
  // Reset defaults
  out.bodyPosY = 0;
  out.bodyPitchZ = 0;
  out.bodyRollX = 0;
  out.torsoTwistY = 0;
  out.headYawY = 0;
  out.headPitchZ = 0;
  out.leftHipZ = 0;
  out.leftKneeZ = 0;
  out.rightHipZ = 0;
  out.rightKneeZ = 0;
  out.leftShoulderZ = 0;
  out.leftShoulderX = 0.07;
  out.leftElbowZ = 0.22;
  out.rightShoulderZ = 0;
  out.rightShoulderX = -0.07;
  out.rightElbowZ = 0.22;

  if (animState === 'dive') {
    const dir = diveDirZ === 0 ? 1 : Math.sign(diveDirZ);
    out.bodyPosY = 0.56;
    out.bodyPitchZ = -0.08;
    out.bodyRollX = dir * 1.32;
    out.leftShoulderZ = 2.68;
    out.rightShoulderZ = 2.58;
    out.leftShoulderX = 0.14;
    out.rightShoulderX = -0.14;
    out.leftElbowZ = 0.12;
    out.rightElbowZ = 0.12;
    out.leftHipZ = -0.28;
    out.rightHipZ = -0.16;
    out.leftKneeZ = -0.34;
    out.rightKneeZ = -0.22;
    out.headPitchZ = 0.14;
    return out;
  }

  if (animState === 'tackle') {
    out.bodyPosY = -0.34;
    out.bodyPitchZ = 0.88;
    out.torsoTwistY = 0.22;
    out.rightHipZ = 0.86;
    out.rightKneeZ = -0.14; // Extended tackling leg
    out.leftHipZ = -0.36;
    out.leftKneeZ = -1.22; // Trailing knee tucked cleanly behind
    out.leftShoulderZ = -0.62;
    out.leftShoulderX = 0.35;
    out.leftElbowZ = 0.55;
    out.rightShoulderZ = 0.48;
    out.rightShoulderX = -0.28;
    out.rightElbowZ = 0.72;
    out.headPitchZ = -0.35;
    return out;
  }

  if (animState === 'celebrate') {
    const t = elapsed * 9.2 + stridePhase;
    const hop = Math.abs(Math.sin(t)) * 0.42;
    out.bodyPosY = hop;
    out.bodyPitchZ = 0.08;
    out.torsoTwistY = Math.sin(t * 0.5) * 0.18;
    out.leftShoulderZ = 2.48 + Math.sin(t) * 0.18;
    out.rightShoulderZ = 2.48 - Math.sin(t) * 0.18;
    out.leftShoulderX = 0.26;
    out.rightShoulderX = -0.26;
    out.leftElbowZ = 0.38;
    out.rightElbowZ = 0.38;
    out.leftHipZ = Math.sin(t) * 0.32;
    out.rightHipZ = -Math.sin(t) * 0.32;
    out.leftKneeZ = -0.32 - Math.max(0, -Math.sin(t)) * 0.45;
    out.rightKneeZ = -0.32 - Math.max(0, Math.sin(t)) * 0.45;
    out.headPitchZ = 0.16;
    return out;
  }

  if (animState === 'shoot' || animState === 'pass') {
    const isShoot = animState === 'shoot';
    out.bodyPosY = isShoot ? 0.05 : 0.02;
    out.bodyPitchZ = isShoot ? -0.18 : -0.11;
    out.torsoTwistY = isShoot ? -0.34 : -0.2;
    // Kicking right leg follows through cleanly forward with crisp knee snap
    out.rightHipZ = isShoot ? 1.12 : 0.68;
    out.rightKneeZ = isShoot ? -0.12 : -0.22;
    // Planted left leg slightly bent for stability
    out.leftHipZ = isShoot ? -0.34 : -0.22;
    out.leftKneeZ = isShoot ? -0.26 : -0.18;
    // Counter-balancing arms
    out.leftShoulderZ = isShoot ? 0.82 : 0.52;
    out.leftShoulderX = isShoot ? 0.42 : 0.26;
    out.leftElbowZ = 0.68;
    out.rightShoulderZ = isShoot ? -0.68 : -0.42;
    out.rightShoulderX = isShoot ? -0.36 : -0.22;
    out.rightElbowZ = 0.54;
    out.headPitchZ = -0.12;
    return out;
  }

  if (animState === 'stunned') {
    const sway = Math.sin(elapsed * 5.2) * 0.08;
    out.bodyPitchZ = -0.26;
    out.torsoTwistY = sway;
    out.leftHipZ = 0.14;
    out.leftKneeZ = -0.34;
    out.rightHipZ = -0.14;
    out.rightKneeZ = -0.28;
    out.leftShoulderZ = 0.36;
    out.leftShoulderX = 0.22;
    out.leftElbowZ = 0.72;
    out.rightShoulderZ = -0.32;
    out.rightShoulderX = -0.22;
    out.rightElbowZ = 0.78;
    out.headPitchZ = -0.28;
    return out;
  }

  // Locomotion stride cycle with realistic athletic knee-fold & elbow-pump
  if (animState !== 'idle') {
    const isSprint = animState === 'sprint';
    const isDribble = animState === 'dribble';
    const isWalk = animState === 'walk';

    const hipAmp = isSprint ? 0.88 : isDribble ? 0.64 : animState === 'jog' ? 0.58 : 0.32;
    const kneeMaxFold = isSprint ? 1.24 : isDribble ? 0.88 : animState === 'jog' ? 0.82 : 0.42;
    const armAmp = isSprint ? 0.86 : isDribble ? 0.58 : animState === 'jog' ? 0.52 : 0.26;
    const baseElbow = isSprint ? 1.15 : isDribble ? 0.88 : animState === 'jog' ? 0.76 : 0.32;

    const s = Math.sin(stridePhase);
    const c = Math.cos(stridePhase);

    out.leftHipZ = s * hipAmp;
    out.rightHipZ = -s * hipAmp;

    // Knee folds deepest during recovery swing (when thigh drives backward / lifts forward)
    // Phase-shifted cosine creates authentic pro footballer running kick-back!
    const leftRecovery = Math.max(0, -Math.sin(stridePhase - 0.65));
    const rightRecovery = Math.max(0, Math.sin(stridePhase - 0.65));
    const stanceFlex = isWalk ? 0.06 : 0.14;
    out.leftKneeZ = -(stanceFlex + leftRecovery * kneeMaxFold);
    out.rightKneeZ = -(stanceFlex + rightRecovery * kneeMaxFold);

    // Counter-swinging arms with athletic bent elbows
    out.leftShoulderZ = -s * armAmp;
    out.rightShoulderZ = s * armAmp;
    out.leftShoulderX = isSprint ? 0.16 : 0.1;
    out.rightShoulderX = isSprint ? -0.16 : -0.1;
    out.leftElbowZ = baseElbow + Math.max(0, -s) * 0.34;
    out.rightElbowZ = baseElbow + Math.max(0, s) * 0.34;

    // Torso counter-twist, lean & stride bounce
    out.torsoTwistY = -s * (isSprint ? 0.16 : isDribble ? 0.11 : 0.08);
    out.bodyPitchZ = isSprint ? -0.2 : isDribble ? -0.13 : animState === 'jog' ? -0.09 : -0.03;
    out.bodyPosY = Math.abs(c) * (isSprint ? 0.085 : isDribble ? 0.05 : isWalk ? 0.02 : 0.045);

    // Head stabilizes upright against forward torso lean + slight glance
    out.headPitchZ = -out.bodyPitchZ * 0.65;
    out.headYawY = s * 0.05;
    return out;
  }

  // Athletic ready idle stance (slight knee softness, breathing, alert head scan)
  const breathe = Math.sin(elapsed * 2.5 + stridePhase);
  out.bodyPosY = breathe * 0.012;
  out.bodyPitchZ = -0.04;
  out.leftHipZ = 0.05;
  out.rightHipZ = -0.05;
  out.leftKneeZ = -0.1;
  out.rightKneeZ = -0.1;
  out.leftShoulderZ = 0.04 + breathe * 0.03;
  out.rightShoulderZ = -0.04 - breathe * 0.03;
  out.leftShoulderX = 0.1;
  out.rightShoulderX = -0.1;
  out.leftElbowZ = 0.32 + breathe * 0.04;
  out.rightElbowZ = 0.32 - breathe * 0.04;
  out.headYawY = Math.sin(elapsed * 0.9 + stridePhase) * 0.12;
  out.headPitchZ = 0.03;
  return out;
}
