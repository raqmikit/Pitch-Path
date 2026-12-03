import * as THREE from 'three';
import { Club } from '../../types/career';
import {
  computeFootballerPose,
  contrastInkColor,
  createZeroPose,
  derivePlayerAppearance,
  HairStyle,
  resolveClubKitPattern,
} from './playerAppearance';
import {
  createBootTexture,
  createFabricBumpTexture,
  createFaceTexture,
  createJerseyTexture,
  createProFootballTextures,
  createShortsTexture,
  createSockTexture,
} from './playerTextures';
import { PITCH_3D, PlayerAnimState, SimPlayer3D } from './types';

export interface CharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  upperBodyPivot: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftElbow: THREE.Group;
  rightElbow: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
  headGroup: THREE.Group;
  controlRing: THREE.Mesh;
  chargeArc: THREE.Mesh;
  applyState: (
    x: number,
    y: number,
    z: number,
    facingAngle: number,
    animState: PlayerAnimState,
    stridePhase: number,
    diveDirZ: number,
    isControlled: boolean,
    chargeRatio: number,
    elapsed: number
  ) => void;
}

export interface BallRig {
  mesh: THREE.Mesh;
  shadow: THREE.Mesh;
  update: (
    x: number,
    y: number,
    z: number,
    vx: number,
    vz: number,
    dt: number
  ) => void;
  dispose: () => void;
}

export interface SharedCharacterAssets {
  maxAniso: number;
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  contactShadowTex: THREE.CanvasTexture;
  fabricBumpTex: THREE.CanvasTexture;
  // Shared sculpted geometries reused across all 22 footballers
  shadowGeo: THREE.CircleGeometry;
  ringGeo: THREE.RingGeometry;
  overheadCursorGeo: THREE.ConeGeometry;
  chargeGeo: THREE.RingGeometry;
  torsoGeo: THREE.LatheGeometry;
  collarGeo: THREE.TorusGeometry;
  pelvisGeo: THREE.LatheGeometry;
  neckGeo: THREE.CylinderGeometry;
  headGeo: THREE.SphereGeometry;
  earGeo: THREE.SphereGeometry;
  noseGeo: THREE.ConeGeometry;
  headbandGeo: THREE.TorusGeometry;
  hairGeos: Record<HairStyle, THREE.BufferGeometry[]>;
  shoulderCapGeo: THREE.SphereGeometry;
  sleeveGeo: THREE.CylinderGeometry;
  sleeveCuffGeo: THREE.CylinderGeometry;
  upperArmGeo: THREE.CylinderGeometry;
  elbowJointGeo: THREE.SphereGeometry;
  forearmGeo: THREE.CylinderGeometry;
  wristTapeGeo: THREE.CylinderGeometry;
  captainBandGeo: THREE.CylinderGeometry;
  handGeo: THREE.SphereGeometry;
  gkGlovePalmGeo: THREE.BoxGeometry;
  gkGloveCuffGeo: THREE.CylinderGeometry;
  shortsLegGeo: THREE.CylinderGeometry;
  quadGeo: THREE.CylinderGeometry;
  kneeCapGeo: THREE.SphereGeometry;
  calfSockGeo: THREE.LatheGeometry;
  bootUpperGeo: THREE.CapsuleGeometry;
  bootSoleGeo: THREE.BoxGeometry;
  bootHeelGeo: THREE.CylinderGeometry;
  studGeo: THREE.CylinderGeometry;
  // Shared reusable materials
  shadowMat: THREE.MeshBasicMaterial;
  whiteTapeMat: THREE.MeshStandardMaterial;
  studMetalMat: THREE.MeshStandardMaterial;
  soleDarkMat: THREE.MeshStandardMaterial;
  captainBandMat: THREE.MeshStandardMaterial;
  gkGloveBodyMat: THREE.MeshStandardMaterial;
  gkGlovePalmMat: THREE.MeshStandardMaterial;
  // Caches to avoid duplicate per-club shorts/socks/face textures
  shortsMatCache: Map<string, THREE.MeshStandardMaterial>;
  sockMatCache: Map<string, THREE.MeshStandardMaterial>;
  bootMatCache: Map<string, THREE.MeshStandardMaterial>;
  dispose: () => void;
}

// Reusable pose scratchpad for zero-GC per-frame animation
const POSE_SCRATCH = createZeroPose();

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.28)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function buildSculptedTorsoGeometry(): THREE.LatheGeometry {
  // Athletic V-tapered ribcage/chest profile (y = 0 waist -> y = 0.53 collar base)
  const pts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.155, 0.01),
    new THREE.Vector2(0.16, 0.1),
    new THREE.Vector2(0.185, 0.22),
    new THREE.Vector2(0.222, 0.36),
    new THREE.Vector2(0.226, 0.45),
    new THREE.Vector2(0.185, 0.51),
    new THREE.Vector2(0.095, 0.535),
    new THREE.Vector2(0.01, 0.535),
  ];
  const geo = new THREE.LatheGeometry(pts, 18);
  geo.computeVertexNormals();
  return geo;
}

function buildSculptedPelvisGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.01, -0.1),
    new THREE.Vector2(0.175, -0.09),
    new THREE.Vector2(0.195, -0.02),
    new THREE.Vector2(0.188, 0.06),
    new THREE.Vector2(0.168, 0.11),
    new THREE.Vector2(0.01, 0.11),
  ];
  const geo = new THREE.LatheGeometry(pts, 14);
  geo.computeVertexNormals();
  return geo;
}

function buildSculptedCalfGeometry(): THREE.LatheGeometry {
  // Anatomical football calf with shin-guard contour tapering cleanly to ankle
  // Local y = 0 at knee -> y = -0.37 at ankle
  const pts = [
    new THREE.Vector2(0.01, -0.37),
    new THREE.Vector2(0.044, -0.365), // Ankle
    new THREE.Vector2(0.048, -0.29),
    new THREE.Vector2(0.062, -0.18), // Shin guard / calf swell
    new THREE.Vector2(0.066, -0.11), // Peak gastrocnemius
    new THREE.Vector2(0.058, -0.03), // Just below knee
    new THREE.Vector2(0.01, -0.02),
  ];
  const geo = new THREE.LatheGeometry(pts, 12);
  geo.computeVertexNormals();
  return geo;
}

export function createSharedCharacterAssets(maxAniso = 4): SharedCharacterAssets {
  const contactShadowTex = createContactShadowTexture();
  const fabricBumpTex = createFabricBumpTexture();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [contactShadowTex, fabricBumpTex];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const shadowGeo = trackGeo(new THREE.CircleGeometry(0.58, 20));
  const ringGeo = trackGeo(new THREE.RingGeometry(0.58, 0.74, 32));
  const overheadCursorGeo = trackGeo(new THREE.ConeGeometry(0.16, 0.28, 4));
  const chargeGeo = trackGeo(new THREE.RingGeometry(0.79, 0.94, 28));

  const torsoGeo = trackGeo(buildSculptedTorsoGeometry());
  const collarGeo = trackGeo(new THREE.TorusGeometry(0.092, 0.018, 8, 18));
  const pelvisGeo = trackGeo(buildSculptedPelvisGeometry());
  const neckGeo = trackGeo(new THREE.CylinderGeometry(0.058, 0.068, 0.12, 10));
  const headGeo = trackGeo(new THREE.SphereGeometry(0.132, 18, 14));
  const earGeo = trackGeo(new THREE.SphereGeometry(0.024, 8, 6));
  const noseGeo = trackGeo(new THREE.ConeGeometry(0.017, 0.042, 6));
  const headbandGeo = trackGeo(new THREE.TorusGeometry(0.132, 0.014, 6, 18));

  // 6 distinct sculpted hairstyle geometry kits (shared across all players!)
  const baseCrownGeo = trackGeo(
    new THREE.SphereGeometry(0.138, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52)
  );
  const quiffCrestGeo = trackGeo(new THREE.CapsuleGeometry(0.048, 0.085, 6, 10));
  const afroGeo = trackGeo(new THREE.DodecahedronGeometry(0.158, 1));
  const bunKnotGeo = trackGeo(new THREE.SphereGeometry(0.056, 10, 8));
  const sideSweepGeo = trackGeo(new THREE.BoxGeometry(0.16, 0.055, 0.14));
  const buzzGeo = trackGeo(
    new THREE.SphereGeometry(0.135, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.44)
  );

  const hairGeos: Record<HairStyle, THREE.BufferGeometry[]> = {
    fade: [baseCrownGeo],
    quiff: [baseCrownGeo, quiffCrestGeo],
    afro: [afroGeo],
    bun: [baseCrownGeo, bunKnotGeo],
    sidepart: [baseCrownGeo, sideSweepGeo],
    buzz: [buzzGeo],
  };

  // Arms (2-segment with rounded shoulder & elbow joints)
  const shoulderCapGeo = trackGeo(new THREE.SphereGeometry(0.072, 10, 8));
  const sleeveGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.058, 0.18, 10));
  const sleeveCuffGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.059, 0.024, 10));
  const upperArmGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.046, 0.14, 10));
  const elbowJointGeo = trackGeo(new THREE.SphereGeometry(0.045, 8, 6));
  const forearmGeo = trackGeo(new THREE.CylinderGeometry(0.046, 0.036, 0.23, 10));
  const wristTapeGeo = trackGeo(new THREE.CylinderGeometry(0.041, 0.039, 0.05, 10));
  const captainBandGeo = trackGeo(new THREE.CylinderGeometry(0.065, 0.063, 0.055, 10));
  const handGeo = trackGeo(new THREE.SphereGeometry(0.042, 8, 6));
  const gkGlovePalmGeo = trackGeo(new THREE.BoxGeometry(0.078, 0.105, 0.044));
  const gkGloveCuffGeo = trackGeo(new THREE.CylinderGeometry(0.048, 0.046, 0.05, 10));

  // Legs (2-segment with sculpted knee, ribbed calf & aerodynamic cleat + metallic studs)
  const shortsLegGeo = trackGeo(new THREE.CylinderGeometry(0.092, 0.082, 0.26, 12));
  const quadGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.058, 0.19, 10));
  const kneeCapGeo = trackGeo(new THREE.SphereGeometry(0.056, 10, 8));
  const calfSockGeo = trackGeo(buildSculptedCalfGeometry());
  const bootUpperGeo = trackGeo(new THREE.CapsuleGeometry(0.046, 0.13, 6, 10));
  const bootSoleGeo = trackGeo(new THREE.BoxGeometry(0.23, 0.022, 0.094));
  const bootHeelGeo = trackGeo(new THREE.CylinderGeometry(0.046, 0.05, 0.065, 8));
  const studGeo = trackGeo(new THREE.CylinderGeometry(0.008, 0.006, 0.018, 6));

  // Shared materials with deliberate PBR roughness contrast
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.56,
    })
  );
  const whiteTapeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.85,
      metalness: 0.0,
    })
  );
  const studMetalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.2,
      metalness: 0.85,
    })
  );
  const soleDarkMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.42,
      metalness: 0.12,
    })
  );
  const captainBandMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      roughness: 0.34,
      metalness: 0.22,
    })
  );
  const gkGloveBodyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.45,
      metalness: 0.05,
    })
  );
  const gkGlovePalmMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.65,
      metalness: 0.02,
    })
  );

  return {
    maxAniso,
    geometries,
    materials,
    textures,
    contactShadowTex,
    fabricBumpTex,
    shadowGeo,
    ringGeo,
    overheadCursorGeo,
    chargeGeo,
    torsoGeo,
    collarGeo,
    pelvisGeo,
    neckGeo,
    headGeo,
    earGeo,
    noseGeo,
    headbandGeo,
    hairGeos,
    shoulderCapGeo,
    sleeveGeo,
    sleeveCuffGeo,
    upperArmGeo,
    elbowJointGeo,
    forearmGeo,
    wristTapeGeo,
    captainBandGeo,
    handGeo,
    gkGlovePalmGeo,
    gkGloveCuffGeo,
    shortsLegGeo,
    quadGeo,
    kneeCapGeo,
    calfSockGeo,
    bootUpperGeo,
    bootSoleGeo,
    bootHeelGeo,
    studGeo,
    shadowMat,
    whiteTapeMat,
    studMetalMat,
    soleDarkMat,
    captainBandMat,
    gkGloveBodyMat,
    gkGlovePalmMat,
    shortsMatCache: new Map(),
    sockMatCache: new Map(),
    bootMatCache: new Map(),
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
    },
  };
}

function getCachedShortsMaterial(
  shared: SharedCharacterAssets,
  shortsHex: string,
  accentHex: string
): THREE.MeshStandardMaterial {
  const key = `${shortsHex}|${accentHex}`;
  const existing = shared.shortsMatCache.get(key);
  if (existing) return existing;

  const tex = createShortsTexture(shortsHex, accentHex, shared.maxAniso);
  shared.textures.push(tex);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    bumpMap: shared.fabricBumpTex,
    bumpScale: 0.008,
    roughness: 0.84,
    metalness: 0.02,
  });
  shared.materials.push(mat);
  shared.shortsMatCache.set(key, mat);
  return mat;
}

function getCachedSockMaterial(
  shared: SharedCharacterAssets,
  sockHex: string,
  accentHex: string
): THREE.MeshStandardMaterial {
  const key = `${sockHex}|${accentHex}`;
  const existing = shared.sockMatCache.get(key);
  if (existing) return existing;

  const tex = createSockTexture(sockHex, accentHex, shared.maxAniso);
  shared.textures.push(tex);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.88,
    metalness: 0.0,
  });
  shared.materials.push(mat);
  shared.sockMatCache.set(key, mat);
  return mat;
}

function getCachedBootMaterial(
  shared: SharedCharacterAssets,
  bootHex: string,
  accentHex: string
): THREE.MeshStandardMaterial {
  const key = `${bootHex}|${accentHex}`;
  const existing = shared.bootMatCache.get(key);
  if (existing) return existing;

  const tex = createBootTexture(bootHex, accentHex, shared.maxAniso);
  shared.textures.push(tex);
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.24, // Glossy synthetic speed-boot contrast vs matte fabric (0.84)
    metalness: 0.2,
  });
  shared.materials.push(mat);
  shared.bootMatCache.set(key, mat);
  return mat;
}

function attachHairStyle(
  headGroup: THREE.Group,
  style: HairStyle,
  hairMat: THREE.Material,
  shared: SharedCharacterAssets,
  castShadow: boolean
): void {
  const geos = shared.hairGeos[style];
  if (style === 'fade') {
    const cap = new THREE.Mesh(geos[0], hairMat);
    cap.position.set(-0.006, 0.024, 0);
    cap.scale.set(1.03, 1.04, 0.94);
    cap.rotation.z = 0.14;
    cap.castShadow = castShadow;
    headGroup.add(cap);
  } else if (style === 'quiff') {
    const cap = new THREE.Mesh(geos[0], hairMat);
    cap.position.set(-0.008, 0.02, 0);
    cap.scale.set(1.02, 1.02, 0.94);
    cap.rotation.z = 0.15;
    headGroup.add(cap);

    const quiff = new THREE.Mesh(geos[1], hairMat);
    quiff.position.set(0.058, 0.135, 0);
    quiff.rotation.z = -1.15;
    quiff.scale.set(0.95, 1.0, 1.25);
    quiff.castShadow = castShadow;
    headGroup.add(quiff);
  } else if (style === 'afro') {
    const afro = new THREE.Mesh(geos[0], hairMat);
    afro.position.set(-0.015, 0.068, 0);
    afro.scale.set(1.08, 0.98, 1.06);
    afro.castShadow = castShadow;
    headGroup.add(afro);
  } else if (style === 'bun') {
    const cap = new THREE.Mesh(geos[0], hairMat);
    cap.position.set(-0.008, 0.02, 0);
    cap.scale.set(1.03, 1.04, 0.95);
    cap.rotation.z = 0.18;
    headGroup.add(cap);

    const knot = new THREE.Mesh(geos[1], hairMat);
    knot.position.set(-0.145, 0.065, 0);
    knot.castShadow = castShadow;
    headGroup.add(knot);
  } else if (style === 'sidepart') {
    const cap = new THREE.Mesh(geos[0], hairMat);
    cap.position.set(-0.006, 0.022, 0);
    cap.scale.set(1.03, 1.04, 0.95);
    cap.rotation.z = 0.12;
    headGroup.add(cap);

    const sweep = new THREE.Mesh(geos[1], hairMat);
    sweep.position.set(0.024, 0.122, 0.018);
    sweep.rotation.set(0.22, 0.18, -0.14);
    sweep.castShadow = castShadow;
    headGroup.add(sweep);
  } else {
    // 'buzz'
    const cap = new THREE.Mesh(geos[0], hairMat);
    cap.position.set(-0.004, 0.014, 0);
    cap.scale.set(1.02, 1.05, 0.93);
    cap.rotation.z = 0.12;
    headGroup.add(cap);
  }
}

/**
 * Builds a high-craft, sculpted two-joint articulated 3D footballer rig sharing geometries
 * across all 22 players. Features:
 * - Sculpted athletic V-tapered LatheGeometry torso with procedural club pattern, chest crest & back name/number
 * - Stylized procedural athletic face, anatomical neck & ears, 6 varied hairstyles & optional headband
 * - 2-joint arms (shoulder + elbow pivots) with sleeves, optional compression undershirts, wrist tape & GK gloves
 * - 2-joint legs (hip + knee pivots) with shorts, quads, kneecaps, sculpted ribbed socks & aerodynamic cleated boots
 */
export function buildCharacterRig(
  player: SimPlayer3D,
  club: Club,
  shared: SharedCharacterAssets,
  castShadow: boolean
): CharacterRig {
  const root = new THREE.Group();
  const hScale = (player.heightM / 1.8) * 1.14;
  const wScale = player.buildScale * 1.24;
  const isGk = player.role === 'GK';

  const profile = derivePlayerAppearance(player.id, player.name, player.shirtNumber, player.role);
  const kitPattern = resolveClubKitPattern(club);

  // Kit palette (distinct goalkeeper kit vs club outfield jersey/shorts/socks)
  const jerseyHex = isGk
    ? player.team === 'home'
      ? '#FACC15'
      : '#38BDF8'
    : club.primaryColor;
  const shortsHex = isGk
    ? '#0F172A'
    : club.secondaryColor.toLowerCase() === club.primaryColor.toLowerCase()
      ? '#0F172A'
      : club.secondaryColor;
  const trimHex = isGk
    ? '#0F172A'
    : club.secondaryColor.toLowerCase() === club.primaryColor.toLowerCase()
      ? contrastInkColor(club.primaryColor)
      : club.secondaryColor;
  const sleeveHex =
    !isGk && kitPattern === 'contrast_sleeves' ? trimHex : jerseyHex;

  // Procedural wrap-around jersey texture (front crest + pattern + crisp back surname/number!)
  const jerseyTex = createJerseyTexture(
    club,
    jerseyHex,
    trimHex,
    player.shirtNumber,
    player.name,
    isGk,
    kitPattern,
    shared.maxAniso
  );
  const faceTex = createFaceTexture(
    player.skinTone,
    player.hairColor,
    profile.facialHair,
    shared.maxAniso
  );
  shared.textures.push(jerseyTex, faceTex);

  const jerseyMat = new THREE.MeshStandardMaterial({
    map: jerseyTex,
    bumpMap: shared.fabricBumpTex,
    bumpScale: 0.01,
    roughness: 0.82,
    metalness: 0.02,
  });
  const sleeveMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(sleeveHex),
    bumpMap: shared.fabricBumpTex,
    bumpScale: 0.008,
    roughness: 0.82,
    metalness: 0.02,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(trimHex),
    roughness: 0.78,
    metalness: 0.04,
  });
  const undershirtMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(isGk ? jerseyHex : shortsHex),
    roughness: 0.76,
    metalness: 0.04,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(player.skinTone),
    roughness: 0.56,
    metalness: 0.0,
  });
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    roughness: 0.56,
    metalness: 0.0,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(player.hairColor),
    roughness: 0.88,
    metalness: 0.02,
  });
  shared.materials.push(
    jerseyMat,
    sleeveMat,
    trimMat,
    undershirtMat,
    skinMat,
    faceMat,
    hairMat
  );

  const shortsMat = getCachedShortsMaterial(shared, shortsHex, jerseyHex);
  const sockMat = getCachedSockMaterial(shared, jerseyHex, trimHex);
  const bootMat = getCachedBootMaterial(shared, player.bootColor, profile.bootAccentColor);

  // Grounded contact shadow disc (y = 0.02)
  const contactShadow = new THREE.Mesh(shared.shadowGeo, shared.shadowMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.02;
  root.add(contactShadow);

  // Active Player Control Ring + Forward Facing Chevron & Charge Arc
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
  });
  const controlRing = new THREE.Mesh(shared.ringGeo, ringMat);
  controlRing.rotation.x = -Math.PI / 2;
  controlRing.position.y = 0.036;
  controlRing.visible = player.isControlled;
  root.add(controlRing);

  // Floating broadcast overhead inverted pyramid cursor above active player's head
  const overheadCursorMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.92,
  });
  const overheadCursor = new THREE.Mesh(shared.overheadCursorGeo, overheadCursorMat);
  overheadCursor.rotation.x = Math.PI;
  overheadCursor.position.y = 2.48;
  overheadCursor.visible = player.isControlled;
  root.add(overheadCursor);

  const chargeMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
  });
  const chargeArc = new THREE.Mesh(shared.chargeGeo, chargeMat);
  chargeArc.rotation.x = -Math.PI / 2;
  chargeArc.position.y = 0.042;
  chargeArc.visible = false;
  root.add(chargeArc);
  shared.materials.push(ringMat, overheadCursorMat, chargeMat);

  // Articulated Body Pivot (local +X is forward, +Y up, -Z left, +Z right)
  const bodyPivot = new THREE.Group();
  bodyPivot.scale.set(wScale, hScale, wScale);
  root.add(bodyPivot);

  // 1. Sculpted Athletic Pelvis / Shorts Base (y = 0.86)
  const pelvis = new THREE.Mesh(shared.pelvisGeo, shortsMat);
  pelvis.position.set(0, 0.87, 0);
  pelvis.scale.set(0.76, 1.02, 1.1);
  pelvis.castShadow = castShadow;
  bodyPivot.add(pelvis);

  // 2. Upper Body Pivot (allows realistic torso counter-twist during sprint & kick!)
  const upperBodyPivot = new THREE.Group();
  upperBodyPivot.position.set(0, 0.93, 0);
  bodyPivot.add(upperBodyPivot);

  // Sculpted V-tapered athletic chest/torso with wrap-around kit & back surname/number
  const torso = new THREE.Mesh(shared.torsoGeo, jerseyMat);
  torso.scale.set(0.76, 1.0, 1.14);
  torso.castShadow = castShadow;
  upperBodyPivot.add(torso);

  // Ribbed V-neck collar ring
  const collar = new THREE.Mesh(shared.collarGeo, trimMat);
  collar.position.set(0, 0.532, 0);
  collar.rotation.x = Math.PI / 2;
  collar.scale.set(0.86, 1.06, 1.0);
  upperBodyPivot.add(collar);

  // Anatomical neck
  const neck = new THREE.Mesh(shared.neckGeo, skinMat);
  neck.position.set(0, 0.58, 0);
  upperBodyPivot.add(neck);

  // 3. Sculpted Head + Expressive Face + Ears + Nose + Varied Hairstyles
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.71, 0);
  upperBodyPivot.add(headGroup);

  const headMesh = new THREE.Mesh(shared.headGeo, faceMat);
  headMesh.scale.set(1.02, 1.08, 0.93);
  headMesh.castShadow = castShadow;
  headGroup.add(headMesh);

  // Ears & subtle sculpted nose bridge
  const leftEar = new THREE.Mesh(shared.earGeo, skinMat);
  leftEar.position.set(-0.005, -0.004, -0.12);
  leftEar.scale.set(0.65, 1.25, 0.55);
  const rightEar = new THREE.Mesh(shared.earGeo, skinMat);
  rightEar.position.set(-0.005, -0.004, 0.12);
  rightEar.scale.set(0.65, 1.25, 0.55);
  const nose = new THREE.Mesh(shared.noseGeo, skinMat);
  nose.position.set(0.132, -0.008, 0);
  nose.rotation.z = -Math.PI / 2 + 0.25;
  headGroup.add(leftEar, rightEar, nose);

  // Varied deterministic hairstyle
  attachHairStyle(headGroup, profile.hairStyle, hairMat, shared, castShadow);

  // Rare athletic headband accent (~10% of players)
  if (profile.hasHeadband) {
    const band = new THREE.Mesh(shared.headbandGeo, trimMat);
    band.position.set(-0.002, 0.056, 0);
    band.rotation.x = Math.PI / 2;
    band.rotation.y = 0.14;
    band.scale.set(1.02, 0.95, 1.0);
    headGroup.add(band);
  }

  // 4. Two-Joint Articulated Arms (Shoulder Pivot -> Elbow Pivot -> Hand / GK Glove)
  const makeArm = (
    sideZ: number,
    withCaptainBand: boolean,
    withWristTape: boolean
  ): { shoulder: THREE.Group; elbow: THREE.Group } => {
    const shoulder = new THREE.Group();
    shoulder.position.set(0, 0.455, sideZ * 0.255);

    // Rounded deltoid shoulder cap
    const cap = new THREE.Mesh(shared.shoulderCapGeo, sleeveMat);
    cap.castShadow = castShadow;
    shoulder.add(cap);

    // Jersey sleeve + contrast cuff stripe
    const sleeve = new THREE.Mesh(shared.sleeveGeo, sleeveMat);
    sleeve.position.y = -0.09;
    sleeve.castShadow = castShadow;
    shoulder.add(sleeve);

    const cuff = new THREE.Mesh(shared.sleeveCuffGeo, trimMat);
    cuff.position.y = -0.175;
    shoulder.add(cuff);

    if (withCaptainBand) {
      const band = new THREE.Mesh(shared.captainBandGeo, shared.captainBandMat);
      band.position.y = -0.135;
      shoulder.add(band);
    }

    // Lower upper-arm (exposed skin or long athletic compression undershirt)
    const armSkinOrUndershirt =
      profile.sleeveStyle === 'long_undershirt' ? undershirtMat : skinMat;
    const upperArm = new THREE.Mesh(shared.upperArmGeo, armSkinOrUndershirt);
    upperArm.position.y = -0.21;
    shoulder.add(upperArm);

    // Elbow joint pivot
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.275, 0);
    shoulder.add(elbow);

    const elbowJoint = new THREE.Mesh(shared.elbowJointGeo, armSkinOrUndershirt);
    elbow.add(elbowJoint);

    const forearm = new THREE.Mesh(shared.forearmGeo, armSkinOrUndershirt);
    forearm.position.y = -0.115;
    forearm.castShadow = castShadow;
    elbow.add(forearm);

    if (withWristTape && !isGk) {
      const tape = new THREE.Mesh(shared.wristTapeGeo, shared.whiteTapeMat);
      tape.position.y = -0.205;
      elbow.add(tape);
    }

    if (isGk) {
      const gloveCuff = new THREE.Mesh(shared.gkGloveCuffGeo, shared.gkGloveBodyMat);
      gloveCuff.position.y = -0.22;
      const glove = new THREE.Mesh(shared.gkGlovePalmGeo, shared.gkGloveBodyMat);
      glove.position.set(0.01, -0.275, 0);
      const palm = new THREE.Mesh(shared.gkGlovePalmGeo, shared.gkGlovePalmMat);
      palm.position.set(0.01, -0.275, -sideZ * 0.012);
      palm.scale.set(0.92, 0.92, 0.5);
      elbow.add(gloveCuff, glove, palm);
    } else {
      const hand = new THREE.Mesh(shared.handGeo, skinMat);
      hand.position.set(0.008, -0.25, 0);
      hand.scale.set(0.9, 1.25, 0.72);
      elbow.add(hand);
    }

    return { shoulder, elbow };
  };

  const leftArmRig = makeArm(
    -1,
    player.isCaptain,
    profile.wristTape === 'left' || profile.wristTape === 'both'
  );
  const rightArmRig = makeArm(
    1,
    false,
    profile.wristTape === 'right' || profile.wristTape === 'both'
  );
  upperBodyPivot.add(leftArmRig.shoulder, rightArmRig.shoulder);

  // 5. Two-Joint Articulated Legs (Hip Pivot -> Knee Pivot -> Ribbed Sock -> Cleated Boot)
  const makeLeg = (sideZ: number): { hip: THREE.Group; knee: THREE.Group } => {
    const hip = new THREE.Group();
    hip.position.set(0, 0.85, sideZ * 0.112);

    // Shorts leg
    const shortsLeg = new THREE.Mesh(shared.shortsLegGeo, shortsMat);
    shortsLeg.position.y = -0.125;
    shortsLeg.castShadow = castShadow;
    hip.add(shortsLeg);

    // Exposed athletic quad / lower thigh
    const quad = new THREE.Mesh(shared.quadGeo, skinMat);
    quad.position.y = -0.315;
    quad.castShadow = castShadow;
    hip.add(quad);

    // Knee joint pivot (at y = -0.41 from hip -> 0.44m off ground)
    const knee = new THREE.Group();
    knee.position.set(0, -0.41, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(
      shared.kneeCapGeo,
      profile.sockHeight === 'high' ? sockMat : skinMat
    );
    kneeCap.position.set(0.008, 0, 0);
    knee.add(kneeCap);

    // Sculpted calf / ribbed football sock with ankle tape
    const calf = new THREE.Mesh(shared.calfSockGeo, sockMat);
    calf.castShadow = castShadow;
    knee.add(calf);

    // Sculpted Aerodynamic Football Boot (grounded flush at y = -0.44 in knee space -> world y = 0!)
    const bootGroup = new THREE.Group();
    bootGroup.position.set(0.036, -0.398, 0);
    knee.add(bootGroup);

    const upper = new THREE.Mesh(shared.bootUpperGeo, bootMat);
    upper.rotation.z = Math.PI / 2;
    upper.scale.set(0.95, 1.0, 1.05);
    upper.castShadow = castShadow;
    bootGroup.add(upper);

    const heel = new THREE.Mesh(shared.bootHeelGeo, bootMat);
    heel.position.set(-0.072, 0.015, 0);
    bootGroup.add(heel);

    const sole = new THREE.Mesh(shared.bootSoleGeo, shared.soleDarkMat);
    sole.position.set(0.0, -0.034, 0);
    bootGroup.add(sole);

    // 4 visible metallic boot studs under soleplate
    const studOffsets: [number, number][] = [
      [0.075, -0.028],
      [0.075, 0.028],
      [-0.072, -0.028],
      [-0.072, 0.028],
    ];
    for (const [sx, sz] of studOffsets) {
      const stud = new THREE.Mesh(shared.studGeo, shared.studMetalMat);
      stud.position.set(sx, -0.048, sz);
      bootGroup.add(stud);
    }

    return { hip, knee };
  };

  const leftLegRig = makeLeg(-1);
  const rightLegRig = makeLeg(1);
  bodyPivot.add(leftLegRig.hip, rightLegRig.hip);

  const applyState = (
    x: number,
    y: number,
    z: number,
    facingAngle: number,
    animState: PlayerAnimState,
    stridePhase: number,
    diveDirZ: number,
    isControlled: boolean,
    chargeRatio: number,
    elapsed: number
  ) => {
    root.position.set(x, y, z);

    // Active control ring + subtle pulse + hovering broadcast overhead cursor
    controlRing.visible = isControlled;
    overheadCursor.visible = isControlled;
    if (isControlled) {
      const pulse = 1 + Math.sin(elapsed * 6.5) * 0.04;
      controlRing.scale.set(pulse, pulse, 1);
      overheadCursor.position.y = 2.46 + Math.sin(elapsed * 5.2) * 0.09;
      overheadCursor.rotation.y = elapsed * 2.2;
    }

    if (isControlled && chargeRatio > 0.02) {
      chargeArc.visible = true;
      const s = 0.85 + chargeRatio * 0.45;
      chargeArc.scale.set(s, s, 1);
      chargeMat.color.setHex(chargeRatio > 0.75 ? 0xef4444 : 0xfacc15);
    } else {
      chargeArc.visible = false;
    }

    // Solve two-joint athletic pose with zero per-frame allocations
    const pose = computeFootballerPose(
      animState,
      stridePhase,
      diveDirZ,
      elapsed,
      POSE_SCRATCH
    );

    // In Three.js, rotation.y = -facingAngle aligns local +X with (cos(a), 0, sin(a))!
    bodyPivot.position.y = pose.bodyPosY;
    bodyPivot.rotation.set(pose.bodyRollX, -facingAngle, pose.bodyPitchZ);

    // Torso counter-twist & head stabilization
    upperBodyPivot.rotation.set(0, pose.torsoTwistY, 0);
    headGroup.rotation.set(0, pose.headYawY, pose.headPitchZ);

    // Two-joint legs (hip + knee)
    leftLegRig.hip.rotation.z = pose.leftHipZ;
    leftLegRig.knee.rotation.z = pose.leftKneeZ;
    rightLegRig.hip.rotation.z = pose.rightHipZ;
    rightLegRig.knee.rotation.z = pose.rightKneeZ;

    // Two-joint arms (shoulder + elbow)
    leftArmRig.shoulder.rotation.set(pose.leftShoulderX, 0, pose.leftShoulderZ);
    leftArmRig.elbow.rotation.z = pose.leftElbowZ;
    rightArmRig.shoulder.rotation.set(pose.rightShoulderX, 0, pose.rightShoulderZ);
    rightArmRig.elbow.rotation.z = pose.rightElbowZ;
  };

  return {
    root,
    bodyPivot,
    upperBodyPivot,
    leftArm: leftArmRig.shoulder,
    rightArm: rightArmRig.shoulder,
    leftElbow: leftArmRig.elbow,
    rightElbow: rightArmRig.elbow,
    leftLeg: leftLegRig.hip,
    rightLeg: rightLegRig.hip,
    leftKnee: leftLegRig.knee,
    rightKnee: rightLegRig.knee,
    headGroup,
    controlRing,
    chargeArc,
    applyState,
  };
}

export function buildBallRig(
  shared: SharedCharacterAssets,
  castShadow: boolean
): BallRig {
  const { map: ballTex, bumpMap: ballBump } = createProFootballTextures(shared.maxAniso);
  const geo = new THREE.SphereGeometry(PITCH_3D.ballRadius * 1.18, 22, 16);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: ballTex,
    bumpMap: ballBump,
    bumpScale: 0.015,
    roughness: 0.28,
    metalness: 0.06,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = castShadow;
  mesh.position.set(0, PITCH_3D.ballRadius, 0);

  const shadowGeo = new THREE.CircleGeometry(0.36, 16);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shared.contactShadowTex,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(shadowGeo, shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, 0.025, 0);

  const update = (x: number, y: number, z: number, vx: number, vz: number, dt: number) => {
    mesh.position.set(x, y, z);
    const r = PITCH_3D.ballRadius;
    mesh.rotation.z -= (vx * dt) / r;
    mesh.rotation.x += (vz * dt) / r;

    shadow.position.set(x, 0.025, z);
    const heightScale = Math.max(0.45, 1 - y * 0.09);
    shadow.scale.set(heightScale, heightScale, 1);
    shadowMat.opacity = Math.max(0.18, 0.65 - y * 0.06);
  };

  const dispose = () => {
    ballTex.dispose();
    ballBump.dispose();
    geo.dispose();
    mat.dispose();
    shadowGeo.dispose();
    shadowMat.dispose();
  };

  return { mesh, shadow, update, dispose };
}
