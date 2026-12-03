import { ControlAssistMode, PITCH_3D, SimPlayer3D } from './types';

export interface PitchVector2D {
  x: number;
  z: number;
  magnitude: number;
}

export interface WaypointSteering {
  moveX: number;
  moveZ: number;
  sprint: boolean;
  arrived: boolean;
  distance: number;
}

export interface CameraNavigatorState {
  orbitDeg: number;
  zoom: number;
  panX: number;
  panZ: number;
}

export interface CameraTransformResult {
  camX: number;
  camY: number;
  camZ: number;
  targetX: number;
  targetY: number;
  targetZ: number;
}

export const DEFAULT_CAMERA_NAVIGATOR: CameraNavigatorState = {
  orbitDeg: 0,
  zoom: 1,
  panX: 0,
  panZ: 0,
};

function clampVal(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Clamps any world XZ coordinate safely inside the playable FIFA turf boundaries.
 */
export function clampPitchPoint(x: number, z: number, margin = 1.0): { x: number; z: number } {
  return {
    x: clampVal(x, -PITCH_3D.halfLength + margin, PITCH_3D.halfLength - margin),
    z: clampVal(z, -PITCH_3D.halfWidth + margin, PITCH_3D.halfWidth - margin),
  };
}

/**
 * Converts normalized 2D joystick / keyboard screen input (inputX right = +1, inputZ down = +1, up = -1)
 * into a world-space pitch movement vector aligned with the active camera's horizontal view direction.
 *
 * When the camera looks toward -Z (Broadcast / Dynamic / Tele / Top-Down), camForward = (0, -1),
 * so inputX = +1 maps to +X and inputZ = -1 (Up) maps to -Z (identical to classic broadcast controls).
 * When the camera is behind the player (+X) or orbited by the 3D Navigator, pressing Up moves forward on screen.
 */
export function transformScreenInputToPitch(
  inputX: number,
  inputZ: number,
  camForwardX: number,
  camForwardZ: number,
  deadzone = 0.12
): PitchVector2D {
  const rawMag = Math.hypot(inputX, inputZ);
  if (rawMag <= deadzone) {
    return { x: 0, z: 0, magnitude: 0 };
  }

  const clampedRaw = Math.min(1, rawMag);
  const rescaledMag = clampVal((clampedRaw - deadzone) / (1 - deadzone), 0, 1);
  const normScreenRight = (inputX / rawMag) * rescaledMag;
  // Screen "up" is inputZ = -1, which corresponds to moving forward along camForward
  const normScreenForward = (-inputZ / rawMag) * rescaledMag;

  const fLen = Math.hypot(camForwardX, camForwardZ);
  const fx = fLen > 1e-4 ? camForwardX / fLen : 0;
  const fz = fLen > 1e-4 ? camForwardZ / fLen : -1;

  // In a right-handed Y-up coordinate system (Three.js), Right = Forward x Up(0,1,0) = (-fz, 0, fx)
  const rx = -fz;
  const rz = fx;

  return {
    x: rx * normScreenRight + fx * normScreenForward,
    z: rz * normScreenRight + fz * normScreenForward,
    magnitude: rescaledMag,
  };
}

/**
 * Shared pass-target selector used by both the live 3D Pass-Target Navigator and gameplay kicks,
 * guaranteeing 100% parity between the highlighted receiver and the actual pass destination.
 */
export function findBestPassTarget3D(
  players: readonly SimPlayer3D[],
  passer: SimPlayer3D,
  aimX: number,
  aimZ: number,
  assistMode: ControlAssistMode,
  isThrough: boolean
): SimPlayer3D | null {
  if (assistMode === 'manual') return null;

  const aimLen = Math.hypot(aimX, aimZ);
  const ax = aimLen > 0.1 ? aimX / aimLen : Math.cos(passer.facingAngle);
  const az = aimLen > 0.1 ? aimZ / aimLen : Math.sin(passer.facingAngle);
  const coneThreshold = assistMode === 'semi' ? 0.55 : -0.1;

  let best: SimPlayer3D | null = null;
  let bestScore = -Infinity;

  for (const mate of players) {
    if (mate.team !== passer.team || mate.id === passer.id || mate.role === 'GK') continue;
    const dx = mate.x - passer.x;
    const dz = mate.z - passer.z;
    const d = Math.hypot(dx, dz);
    if (d < 3.5 || d > 44) continue;

    const dot = (dx / d) * ax + (dz / d) * az;
    if (dot < coneThreshold) continue;

    const attackDir = passer.team === 'home' ? 1 : -1;
    const forwardBonus = isThrough ? (mate.x - passer.x) * attackDir * 0.18 : 0;
    const score = dot * 18 - d * 0.22 + forwardBonus;

    if (score > bestScore) {
      bestScore = score;
      best = mate;
    }
  }
  return best;
}

/**
 * Computes smooth analog steering toward an active 3D pitch waypoint (click-to-move / radar navigation).
 */
export function computeWaypointSteering(
  playerX: number,
  playerZ: number,
  waypointX: number,
  waypointZ: number,
  arriveRadius = 1.25
): WaypointSteering {
  const dx = waypointX - playerX;
  const dz = waypointZ - playerZ;
  const distance = Math.hypot(dx, dz);

  if (distance <= arriveRadius) {
    return { moveX: 0, moveZ: 0, sprint: false, arrived: true, distance };
  }

  // Smoothly decelerate inside 4.5m so player lands crisply on the beacon
  const throttle = clampVal(distance / 4.5, 0.35, 1.0);
  return {
    moveX: (dx / distance) * throttle,
    moveZ: (dz / distance) * throttle,
    sprint: distance > 7.5,
    arrived: false,
    distance,
  };
}

/**
 * Clamps 3D Camera Navigator orbit, zoom, and pan offsets within safe stadium bounds.
 */
export function clampCameraNavigatorState(
  next: Partial<CameraNavigatorState>,
  base: CameraNavigatorState = DEFAULT_CAMERA_NAVIGATOR
): CameraNavigatorState {
  return {
    orbitDeg: clampVal(next.orbitDeg ?? base.orbitDeg, -60, 60),
    zoom: Number(clampVal(next.zoom ?? base.zoom, 0.7, 1.45).toFixed(3)),
    panX: clampVal(next.panX ?? base.panX, -22, 22),
    panZ: clampVal(next.panZ ?? base.panZ, -14, 14),
  };
}

/**
 * Applies user 3D Navigator orbit (around Y), zoom distance scaling, and pitch pan offsets
 * on top of any camera preset's desired position & target.
 */
export function applyCameraNavigatorTransform(
  baseCamX: number,
  baseCamY: number,
  baseCamZ: number,
  baseTargetX: number,
  baseTargetY: number,
  baseTargetZ: number,
  nav: CameraNavigatorState
): CameraTransformResult {
  const targetX = clampVal(baseTargetX + nav.panX, -PITCH_3D.halfLength * 0.85, PITCH_3D.halfLength * 0.85);
  const targetZ = clampVal(baseTargetZ + nav.panZ, -PITCH_3D.halfWidth * 0.85, PITCH_3D.halfWidth * 0.85);
  const targetY = baseTargetY;

  const offX = (baseCamX - baseTargetX) * nav.zoom;
  const offY = Math.max(2.6, (baseCamY - baseTargetY) * nav.zoom);
  const offZ = (baseCamZ - baseTargetZ) * nav.zoom;

  const rad = (nav.orbitDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const rotX = offX * cos - offZ * sin;
  const rotZ = offX * sin + offZ * cos;

  return {
    camX: targetX + rotX,
    camY: targetY + offY,
    camZ: targetZ + rotZ,
    targetX,
    targetY,
    targetZ,
  };
}

/**
 * Converts a normalized [0..1, 0..1] click on the 2D tactical minimap canvas into world pitch coordinates.
 */
export function minimapNormToPitch(normX: number, normZ: number): { x: number; z: number } {
  const x = (clampVal(normX, 0, 1) - 0.5) * PITCH_3D.length;
  const z = (clampVal(normZ, 0, 1) - 0.5) * PITCH_3D.width;
  return clampPitchPoint(x, z, 1.2);
}
