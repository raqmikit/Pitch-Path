import * as THREE from 'three';
import { PITCH_3D, SimPlayer3D } from './types';

export interface NavigatorUpdateParams {
  visible: boolean;
  controlled: SimPlayer3D | null;
  ballX: number;
  ballZ: number;
  aimX: number;
  aimZ: number;
  isCarrier: boolean;
  teamHasPossession: boolean;
  isSprinting: boolean;
  chargeRatio: number;
  passTarget: SimPlayer3D | null;
  waypoint: { x: number; z: number } | null;
  elapsed: number;
}

export interface NavigatorRig3D {
  root: THREE.Group;
  update: (params: NavigatorUpdateParams) => void;
  dispose: () => void;
}

function createGroundTriangleGeometry(tipDist: number, baseDist: number, halfWidth: number): THREE.BufferGeometry {
  const geo = new THREE.BufferGeometry();
  // Triangle lying flat in XZ plane pointing along local +X
  const verts = new Float32Array([
    tipDist, 0, 0,
    baseDist, 0, -halfWidth,
    baseDist, 0, halfWidth,
  ]);
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.computeVertexNormals();
  return geo;
}

/**
 * Zero-GC in-world 3D Pitch Navigator Rig:
 * - Controlled player ground aim chevron + state ring feedback
 * - Ball / Opponent-Goal directional compass pip
 * - Live 3D Pass-Target lock-on ring + ground pass-lane segments
 * - Click/Tap-to-Move 3D pitch waypoint beacon
 */
export function buildNavigatorRig3D(): NavigatorRig3D {
  const root = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const groundMatOpts = {
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  } as const;

  // 1. Controlled Player Aim Chevron (flat on turf, y = 0.045)
  const aimPivot = new THREE.Group();
  aimPivot.position.y = 0.045;
  const aimChevronGeo = createGroundTriangleGeometry(1.48, 0.94, 0.34);
  const aimChevronMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    opacity: 0.92,
    ...groundMatOpts,
  });
  const aimChevron = new THREE.Mesh(aimChevronGeo, aimChevronMat);
  aimPivot.add(aimChevron);

  // Subtle forward aim tick arc
  const aimOuterGeo = new THREE.RingGeometry(0.92, 1.0, 24, 1, -Math.PI * 0.28, Math.PI * 0.56);
  const aimOuterMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    opacity: 0.65,
    ...groundMatOpts,
  });
  const aimOuterArc = new THREE.Mesh(aimOuterGeo, aimOuterMat);
  aimOuterArc.rotation.x = -Math.PI / 2;
  aimPivot.add(aimOuterArc);
  root.add(aimPivot);
  geometries.push(aimChevronGeo, aimOuterGeo);
  materials.push(aimChevronMat, aimOuterMat);

  // 2. Ball / Goal Compass Pointer (orbits at r = 1.65m around controlled player)
  const compassPivot = new THREE.Group();
  compassPivot.position.y = 0.048;
  const compassGeo = createGroundTriangleGeometry(1.92, 1.56, 0.22);
  const compassMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    opacity: 0.88,
    ...groundMatOpts,
  });
  const compassArrow = new THREE.Mesh(compassGeo, compassMat);
  compassPivot.add(compassArrow);
  root.add(compassPivot);
  geometries.push(compassGeo);
  materials.push(compassMat);

  // 3. Pass-Target Lock-On Ring + Segmented Ground Pass-Lane Ribbon
  const passGroup = new THREE.Group();
  const passRingGeo = new THREE.RingGeometry(0.68, 0.92, 28);
  const passRingMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    opacity: 0.88,
    ...groundMatOpts,
  });
  const passRing = new THREE.Mesh(passRingGeo, passRingMat);
  passRing.rotation.x = -Math.PI / 2;
  passRing.position.y = 0.042;
  passGroup.add(passRing);

  const passOuterGeo = new THREE.RingGeometry(1.02, 1.12, 28);
  const passOuterMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    opacity: 0.52,
    ...groundMatOpts,
  });
  const passOuterRing = new THREE.Mesh(passOuterGeo, passOuterMat);
  passOuterRing.rotation.x = -Math.PI / 2;
  passOuterRing.position.y = 0.043;
  passGroup.add(passOuterRing);

  // Pre-allocated 6-dash pass lane pips along ground (avoids LineWidth=1 limitations on WebGL!)
  const LANE_SEGMENTS = 6;
  const laneSegGeo = new THREE.PlaneGeometry(0.85, 0.16);
  const laneSegMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    opacity: 0.55,
    ...groundMatOpts,
  });
  const lanePips: THREE.Mesh[] = [];
  for (let i = 0; i < LANE_SEGMENTS; i++) {
    const pip = new THREE.Mesh(laneSegGeo, laneSegMat);
    pip.rotation.x = -Math.PI / 2;
    pip.position.y = 0.04;
    passGroup.add(pip);
    lanePips.push(pip);
  }
  passGroup.visible = false;
  root.add(passGroup);
  geometries.push(passRingGeo, passOuterGeo, laneSegGeo);
  materials.push(passRingMat, passOuterMat, laneSegMat);

  // 4. 3D Pitch Waypoint Beacon (click-to-navigate target marker)
  const waypointGroup = new THREE.Group();
  const wpRingGeo = new THREE.RingGeometry(0.5, 0.72, 24);
  const wpRingMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    opacity: 0.9,
    ...groundMatOpts,
  });
  const wpRing = new THREE.Mesh(wpRingGeo, wpRingMat);
  wpRing.rotation.x = -Math.PI / 2;
  wpRing.position.y = 0.044;
  waypointGroup.add(wpRing);

  const wpPulseGeo = new THREE.RingGeometry(0.75, 0.9, 24);
  const wpPulseMat = new THREE.MeshBasicMaterial({
    color: 0x6ee7b7,
    opacity: 0.55,
    ...groundMatOpts,
  });
  const wpPulse = new THREE.Mesh(wpPulseGeo, wpPulseMat);
  wpPulse.rotation.x = -Math.PI / 2;
  wpPulse.position.y = 0.042;
  waypointGroup.add(wpPulse);

  const wpConeGeo = new THREE.ConeGeometry(0.24, 0.55, 8);
  const wpConeMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.85,
  });
  const wpCone = new THREE.Mesh(wpConeGeo, wpConeMat);
  wpCone.rotation.x = Math.PI; // Inverted arrow pointing down onto the ground ring
  wpCone.position.y = 1.05;
  waypointGroup.add(wpCone);

  waypointGroup.visible = false;
  root.add(waypointGroup);
  geometries.push(wpRingGeo, wpPulseGeo, wpConeGeo);
  materials.push(wpRingMat, wpPulseMat, wpConeMat);

  const update = (params: NavigatorUpdateParams) => {
    root.visible = params.visible;
    if (!params.visible) return;

    const { controlled, elapsed } = params;
    if (!controlled) {
      aimPivot.visible = false;
      compassPivot.visible = false;
      passGroup.visible = false;
      waypointGroup.visible = false;
      return;
    }

    // 1. Update Aim Chevron
    aimPivot.visible = true;
    aimPivot.position.set(controlled.x, 0.045, controlled.z);
    const aimMag = Math.hypot(params.aimX, params.aimZ);
    const aimAngle = aimMag > 0.12 ? Math.atan2(params.aimZ, params.aimX) : controlled.facingAngle;
    // In Three.js Y-up, rotation.y = -angle aligns local +X with (cos(angle), 0, sin(angle))
    aimPivot.rotation.y = -aimAngle;

    const chevronHex =
      params.chargeRatio > 0.04
        ? params.chargeRatio > 0.72
          ? 0xef4444
          : 0xfacc15
        : params.isSprinting
          ? 0x38bdf8
          : params.teamHasPossession
            ? 0x10b981
            : 0xf43f5e;
    aimChevronMat.color.setHex(chevronHex);
    aimOuterMat.color.setHex(chevronHex);
    const chevronScale = 1 + Math.sin(elapsed * 7) * 0.04 + params.chargeRatio * 0.16;
    aimChevron.scale.set(chevronScale, 1, chevronScale);

    // 2. Update Ball / Opponent Goal Compass Pointer
    if (params.isCarrier) {
      const oppGoalX = controlled.team === 'home' ? PITCH_3D.halfLength : -PITCH_3D.halfLength;
      const gAngle = Math.atan2(-controlled.z, oppGoalX - controlled.x);
      compassPivot.visible = true;
      compassPivot.position.set(controlled.x, 0.048, controlled.z);
      compassPivot.rotation.y = -gAngle;
      compassMat.color.setHex(0x34d399);
      compassMat.opacity = 0.72;
    } else {
      const bdx = params.ballX - controlled.x;
      const bdz = params.ballZ - controlled.z;
      const bDist = Math.hypot(bdx, bdz);
      if (bDist > 3.2) {
        compassPivot.visible = true;
        compassPivot.position.set(controlled.x, 0.048, controlled.z);
        compassPivot.rotation.y = -Math.atan2(bdz, bdx);
        compassMat.color.setHex(0xfacc15);
        compassMat.opacity = Math.min(0.95, 0.45 + bDist * 0.025);
      } else {
        compassPivot.visible = false;
      }
    }

    // 3. Update Pass-Target Lock-On Ring & Ground Pass-Lane Ribbon
    const target = params.passTarget;
    if (target && params.isCarrier) {
      passGroup.visible = true;
      passRing.position.set(target.x, 0.042, target.z);
      passOuterRing.position.set(target.x, 0.043, target.z);
      const pulse = 1 + Math.sin(elapsed * 6.5) * 0.09;
      passOuterRing.scale.set(pulse, pulse, 1);

      const dx = target.x - controlled.x;
      const dz = target.z - controlled.z;
      const dist = Math.hypot(dx, dz);
      const laneAngle = Math.atan2(dz, dx);
      const flowOffset = (elapsed * 1.45) % 1;

      for (let i = 0; i < LANE_SEGMENTS; i++) {
        const pip = lanePips[i];
        const frac = (i + flowOffset) / LANE_SEGMENTS;
        const along = 1.4 + frac * Math.max(0.5, dist - 2.6);
        if (dist < 3.0 || along > dist - 1.1) {
          pip.visible = false;
          continue;
        }
        pip.visible = true;
        pip.position.set(
          controlled.x + (dx / dist) * along,
          0.04,
          controlled.z + (dz / dist) * along
        );
        // PlaneGeometry lies in XY before rotation.x = -PI/2; use rotation.z = -laneAngle in local plane
        pip.rotation.set(-Math.PI / 2, 0, -laneAngle);
      }
    } else {
      passGroup.visible = false;
    }

    // 4. Update 3D Pitch Waypoint Beacon
    if (params.waypoint) {
      waypointGroup.visible = true;
      waypointGroup.position.set(params.waypoint.x, 0, params.waypoint.z);
      const wave = 1 + ((elapsed * 1.5) % 1) * 0.65;
      wpPulse.scale.set(wave, wave, 1);
      wpPulseMat.opacity = Math.max(0.05, 0.65 * (1 - ((elapsed * 1.5) % 1)));
      wpCone.position.y = 0.95 + Math.sin(elapsed * 6) * 0.16;
      wpCone.rotation.y = elapsed * 2.2;
    } else {
      waypointGroup.visible = false;
    }
  };

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
  };

  return { root, update, dispose };
}
