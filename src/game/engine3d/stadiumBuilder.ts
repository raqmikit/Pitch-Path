import * as THREE from 'three';
import { Club } from '../../types/career';
import { PITCH_3D, QualityPreset, TeamSide } from './types';

export interface StadiumRig {
  root: THREE.Group;
  pitchMaterial: THREE.MeshStandardMaterial;
  homeNetMesh: THREE.Mesh;
  awayNetMesh: THREE.Mesh;
  homeNetBasePos: Float32Array;
  awayNetBasePos: Float32Array;
  crowdMesh: THREE.InstancedMesh;
  crowdBasePositions: Float32Array;
  crowdPhases: Float32Array;
  crowdCount: number;
  cornerFlags: THREE.Mesh[];
  floodlightEmissives: THREE.MeshStandardMaterial[];
  adBoardTexture: THREE.CanvasTexture;
  update: (
    dt: number,
    elapsed: number,
    crowdExcitement: number,
    netRippleSide: TeamSide | null,
    netRippleTimer: number,
    isNight: boolean
  ) => void;
  setCrowdVisibilityRatio: (ratio: number) => void;
  dispose: () => void;
}

const _dummy = new THREE.Object3D();

function createPitchAlbedoTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 2048;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Rich mowed European stadium turf stripes (20 alternating bands along 105m length)
  const bands = 20;
  const bandW = w / bands;
  for (let i = 0; i < bands; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#14582A' : '#1B6E35';
    ctx.fillRect(i * bandW, 0, bandW + 1, h);
  }

  // Subtle cross-cut stadium sheen bands & organic turf grain
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let y = 0; y < h; y += 64) {
    if ((y / 64) % 2 === 0) ctx.fillRect(0, y, w, 32);
  }

  // Subtle penalty-box turf wear
  const drawWear = (cx: number, cy: number, rx: number, ry: number) => {
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    grad.addColorStop(0, 'rgba(130, 118, 72, 0.22)');
    grad.addColorStop(1, 'rgba(130, 118, 72, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  drawWear(w * 0.04, h * 0.5, 45, 75);
  drawWear(w * 0.96, h * 0.5, 45, 75);

  // Regulation FIFA crisp chalk lines
  const sx = w / PITCH_3D.length;
  const sz = h / PITCH_3D.width;
  const toX = (m: number) => (m + PITCH_3D.halfLength) * sx;
  const toY = (m: number) => (m + PITCH_3D.halfWidth) * sz;

  ctx.strokeStyle = 'rgba(248, 252, 248, 0.95)';
  ctx.fillStyle = 'rgba(248, 252, 248, 0.95)';
  ctx.lineWidth = 4.5;

  // Outer pitch boundary
  ctx.strokeRect(3, 3, w - 6, h - 6);

  // Halfway line & center circle
  ctx.beginPath();
  ctx.moveTo(w / 2, 3);
  ctx.lineTo(w / 2, h - 3);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(
    w / 2,
    h / 2,
    PITCH_3D.centerCircleRadius * sx,
    PITCH_3D.centerCircleRadius * sz,
    0,
    0,
    Math.PI * 2
  );
  ctx.stroke();

  // Center spot
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 6, 0, Math.PI * 2);
  ctx.fill();

  // Left & right penalty boxes, 6-yard boxes, penalty spots, and D-arcs
  const penW = PITCH_3D.penaltyAreaLength * sx;
  const penH = PITCH_3D.penaltyAreaHalfWidth * 2 * sz;
  const sixW = PITCH_3D.sixYardLength * sx;
  const sixH = PITCH_3D.sixYardHalfWidth * 2 * sz;

  // Left (Home)
  ctx.strokeRect(3, toY(-PITCH_3D.penaltyAreaHalfWidth), penW, penH);
  ctx.strokeRect(3, toY(-PITCH_3D.sixYardHalfWidth), sixW, sixH);
  ctx.beginPath();
  ctx.arc(toX(-PITCH_3D.halfLength + PITCH_3D.penaltySpotDist), h / 2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(
    toX(-PITCH_3D.halfLength + PITCH_3D.penaltySpotDist),
    h / 2,
    PITCH_3D.centerCircleRadius * sx,
    PITCH_3D.centerCircleRadius * sz,
    0,
    -0.93,
    0.93
  );
  ctx.stroke();

  // Right (Away)
  ctx.strokeRect(w - 3 - penW, toY(-PITCH_3D.penaltyAreaHalfWidth), penW, penH);
  ctx.strokeRect(w - 3 - sixW, toY(-PITCH_3D.sixYardHalfWidth), sixW, sixH);
  ctx.beginPath();
  ctx.arc(toX(PITCH_3D.halfLength - PITCH_3D.penaltySpotDist), h / 2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(
    toX(PITCH_3D.halfLength - PITCH_3D.penaltySpotDist),
    h / 2,
    PITCH_3D.centerCircleRadius * sx,
    PITCH_3D.centerCircleRadius * sz,
    0,
    Math.PI - 0.93,
    Math.PI + 0.93
  );
  ctx.stroke();

  // Corner arcs
  const cornerR = 1.6 * sx;
  ctx.beginPath();
  ctx.arc(3, 3, cornerR, 0, Math.PI / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w - 3, 3, cornerR, Math.PI / 2, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(3, h - 3, cornerR, -Math.PI / 2, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w - 3, h - 3, cornerR, Math.PI, Math.PI * 1.5);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createGrassBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  let seed = 104729;
  for (let i = 0; i < img.data.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const v = 100 + ((seed >>> 24) & 63);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(22, 14);
  tex.needsUpdate = true;
  return tex;
}

function createAdBoardTexture(homeClub: Club, awayClub: Club, maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#07130E';
  ctx.fillRect(0, 0, 1024, 128);

  const segments = [
    { bg: homeClub.primaryColor, fg: '#FFFFFF', text: `${homeClub.name.toUpperCase()}  ·  ${homeClub.stadium.toUpperCase()}` },
    { bg: '#0D261C', fg: '#10B981', text: 'FOOTBALL COACH LIFE  ·  FCL 3D ENGINE' },
    { bg: awayClub.primaryColor, fg: '#FFFFFF', text: `${homeClub.shortName}  VS  ${awayClub.shortName}` },
    { bg: '#111827', fg: '#F59E0B', text: 'OFFICIAL MATCHDAY BROADCAST' },
  ];

  segments.forEach((seg, i) => {
    const x = i * 256;
    ctx.fillStyle = seg.bg;
    ctx.fillRect(x, 8, 250, 112);
    ctx.fillStyle = seg.fg;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(seg.text.slice(0, 26), x + 125, 64);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createGoalNetTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(245, 250, 255, 0.85)';
  ctx.lineWidth = 3;
  const step = 16;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 3);
  return tex;
}

function buildGoalAssembly(
  side: TeamSide,
  postMat: THREE.MeshStandardMaterial,
  netMat: THREE.MeshStandardMaterial
): { group: THREE.Group; netMesh: THREE.Mesh; netBasePos: Float32Array } {
  const group = new THREE.Group();
  const dir = side === 'home' ? -1 : 1; // home goal at -52.5 extending -X; away goal at +52.5 extending +X
  const goalX = dir * PITCH_3D.halfLength;
  const hw = PITCH_3D.halfGoalWidth;
  const gh = PITCH_3D.goalHeight;
  const gd = PITCH_3D.goalDepth;
  const r = PITCH_3D.postRadius;

  // Vertical posts
  const postGeo = new THREE.CylinderGeometry(r, r, gh, 14);
  const leftPost = new THREE.Mesh(postGeo, postMat);
  leftPost.position.set(goalX, gh / 2, -hw);
  leftPost.castShadow = true;

  const rightPost = new THREE.Mesh(postGeo, postMat);
  rightPost.position.set(goalX, gh / 2, hw);
  rightPost.castShadow = true;

  // Crossbar
  const barGeo = new THREE.CylinderGeometry(r, r, PITCH_3D.goalWidth + r * 2, 14);
  const crossbar = new THREE.Mesh(barGeo, postMat);
  crossbar.rotation.x = Math.PI / 2;
  crossbar.position.set(goalX, gh, 0);
  crossbar.castShadow = true;

  // Back stanchion support frame
  const depthBarGeo = new THREE.CylinderGeometry(r * 0.6, r * 0.6, gd, 10);
  const backPostGeo = new THREE.CylinderGeometry(r * 0.6, r * 0.6, gh, 10);
  for (const sz of [-hw, hw]) {
    const topDepth = new THREE.Mesh(depthBarGeo, postMat);
    topDepth.rotation.z = Math.PI / 2;
    topDepth.position.set(goalX + dir * (gd / 2), gh, sz);
    group.add(topDepth);

    const botDepth = new THREE.Mesh(depthBarGeo, postMat);
    botDepth.rotation.z = Math.PI / 2;
    botDepth.position.set(goalX + dir * (gd / 2), 0.06, sz);
    group.add(botDepth);

    const backPost = new THREE.Mesh(backPostGeo, postMat);
    backPost.position.set(goalX + dir * gd, gh / 2, sz);
    group.add(backPost);
  }

  // Reactive subdivided back net + side & top nets
  const backNetGeo = new THREE.PlaneGeometry(PITCH_3D.goalWidth, gh, 14, 6);
  const netMesh = new THREE.Mesh(backNetGeo, netMat);
  netMesh.position.set(goalX + dir * gd, gh / 2, 0);
  netMesh.rotation.y = dir === 1 ? -Math.PI / 2 : Math.PI / 2;

  const netBasePos = new Float32Array(backNetGeo.attributes.position.array);

  const sideNetGeo = new THREE.PlaneGeometry(gd, gh, 4, 4);
  for (const sz of [-hw, hw]) {
    const sNet = new THREE.Mesh(sideNetGeo, netMat);
    sNet.position.set(goalX + dir * (gd / 2), gh / 2, sz);
    group.add(sNet);
  }

  const topNetGeo = new THREE.PlaneGeometry(gd, PITCH_3D.goalWidth, 4, 8);
  const topNet = new THREE.Mesh(topNetGeo, netMat);
  topNet.rotation.x = Math.PI / 2;
  topNet.position.set(goalX + dir * (gd / 2), gh, 0);

  group.add(leftPost, rightPost, crossbar, netMesh, topNet);
  return { group, netMesh, netBasePos };
}

export function buildStadiumRig(
  homeClub: Club,
  awayClub: Club,
  maxAnisotropy: number,
  quality: QualityPreset
): StadiumRig {
  const root = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  // 1. Extended outer horizon ground plane (eliminates floating box in void)
  const outerGroundGeo = new THREE.PlaneGeometry(460, 460);
  const outerGroundMat = new THREE.MeshStandardMaterial({
    color: 0x16241b,
    roughness: 0.96,
    metalness: 0.0,
  });
  const outerGround = new THREE.Mesh(outerGroundGeo, outerGroundMat);
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.14;
  outerGround.receiveShadow = true;
  root.add(outerGround);
  disposables.push(outerGroundGeo, outerGroundMat);

  // 2. Stadium Turf Apron (extends 12m around regulation pitch)
  const apronGeo = new THREE.PlaneGeometry(PITCH_3D.length + 22, PITCH_3D.width + 18);
  const apronMat = new THREE.MeshStandardMaterial({
    color: 0x114020,
    roughness: 0.92,
    metalness: 0.0,
  });
  const apron = new THREE.Mesh(apronGeo, apronMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = -0.04;
  apron.receiveShadow = true;
  root.add(apron);
  disposables.push(apronGeo, apronMat);

  // 3. Regulation 105m x 68m FIFA Pitch with PBR Albedo + Micro-Bump
  const pitchTex = createPitchAlbedoTexture(maxAnisotropy);
  const bumpTex = createGrassBumpTexture();
  const pitchGeo = new THREE.PlaneGeometry(PITCH_3D.length, PITCH_3D.width, 1, 1);
  const pitchMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: pitchTex,
    bumpMap: bumpTex,
    bumpScale: 0.035,
    roughness: 0.86,
    metalness: 0.0,
  });
  const pitchMesh = new THREE.Mesh(pitchGeo, pitchMaterial);
  pitchMesh.rotation.x = -Math.PI / 2;
  pitchMesh.position.y = 0;
  pitchMesh.receiveShadow = true;
  root.add(pitchMesh);
  disposables.push(pitchTex, bumpTex, pitchGeo, pitchMaterial);

  // 4. Goals & Reactive Nets
  const postMat = new THREE.MeshStandardMaterial({
    color: 0xf4f7fa,
    metalness: 0.72,
    roughness: 0.24,
  });
  const netTex = createGoalNetTexture();
  const netMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: netTex,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
    roughness: 0.75,
    depthWrite: false,
  });
  disposables.push(postMat, netTex, netMat);

  const homeGoal = buildGoalAssembly('home', postMat, netMat);
  const awayGoal = buildGoalAssembly('away', postMat, netMat);
  root.add(homeGoal.group, awayGoal.group);

  // 5. Corner Flags (4 swaying flags)
  const poleGeo = new THREE.CylinderGeometry(0.03, 0.03, 1.55, 8);
  const poleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4, metalness: 0.2 });
  const flagGeo = new THREE.PlaneGeometry(0.55, 0.36, 4, 1);
  const flagMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(homeClub.primaryColor),
    side: THREE.DoubleSide,
    roughness: 0.65,
  });
  disposables.push(poleGeo, poleMat, flagGeo, flagMat);

  const cornerFlags: THREE.Mesh[] = [];
  for (const cx of [-PITCH_3D.halfLength, PITCH_3D.halfLength]) {
    for (const cz of [-PITCH_3D.halfWidth, PITCH_3D.halfWidth]) {
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(cx, 0.78, cz);
      root.add(pole);

      const flag = new THREE.Mesh(flagGeo, flagMat);
      flag.position.set(cx + 0.28, 1.38, cz);
      root.add(flag);
      cornerFlags.push(flag);
    }
  }

  // 6. LED Perimeter Ad Boards
  const adBoardTexture = createAdBoardTexture(homeClub, awayClub, maxAnisotropy);
  const adMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: adBoardTexture,
    emissive: new THREE.Color(0x1b3328),
    emissiveMap: adBoardTexture,
    emissiveIntensity: 0.45,
    roughness: 0.32,
    metalness: 0.1,
  });
  disposables.push(adBoardTexture, adMat);

  const northAd = new THREE.Mesh(new THREE.BoxGeometry(108, 1.15, 0.28), adMat);
  northAd.position.set(0, 0.58, -PITCH_3D.halfWidth - 4.2);
  const southAd = new THREE.Mesh(new THREE.BoxGeometry(108, 1.15, 0.28), adMat);
  southAd.position.set(0, 0.58, PITCH_3D.halfWidth + 4.2);
  const westAd = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.15, 70), adMat);
  westAd.position.set(-PITCH_3D.halfLength - 5.2, 0.58, 0);
  const eastAd = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.15, 70), adMat);
  eastAd.position.set(PITCH_3D.halfLength + 5.2, 0.58, 0);
  root.add(northAd, southAd, westAd, eastAd);

  // 7. Team Dugouts & Technical Areas (South Touchline for Coach View!)
  const dugoutRoofMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.5,
    roughness: 0.35,
  });
  const dugoutGlassMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.4,
    roughness: 0.15,
    metalness: 0.2,
  });
  const seatHomeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(homeClub.primaryColor),
    roughness: 0.55,
  });
  const seatAwayMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(awayClub.primaryColor),
    roughness: 0.55,
  });
  disposables.push(dugoutRoofMat, dugoutGlassMat, seatHomeMat, seatAwayMat);

  for (const [dx, sMat] of [
    [-12, seatHomeMat],
    [12, seatAwayMat],
  ] as const) {
    const dugout = new THREE.Group();
    dugout.position.set(dx, 0, PITCH_3D.halfWidth + 2.4);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.15, 2.1), dugoutRoofMat);
    roof.position.set(0, 2.25, 0);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2.2, 0.14), dugoutGlassMat);
    backWall.position.set(0, 1.1, 1.0);
    const bench = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.55, 0.75), sMat);
    bench.position.set(0, 0.38, 0.4);
    dugout.add(roof, backWall, bench);
    root.add(dugout);
  }

  // 8. Modular Multi-Tier Stadium Stands (scaled by club tier/strength)
  const isGrandStadium = homeClub.strength >= 76 || homeClub.division === 1;
  const tiers = isGrandStadium ? 2 : 1;
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x2a333c,
    roughness: 0.85,
    metalness: 0.08,
  });
  const clubTrimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(homeClub.primaryColor),
    roughness: 0.5,
    metalness: 0.15,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0xdbe4ee,
    roughness: 0.38,
    metalness: 0.45,
  });
  const trussMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.42,
    metalness: 0.75,
  });
  disposables.push(concreteMat, clubTrimMat, roofMat, trussMat);

  const standConfigs = [
    { x: 0, z: -(PITCH_3D.halfWidth + 13), len: 114, rotY: 0 }, // North main stand
    { x: 0, z: PITCH_3D.halfWidth + 13, len: 114, rotY: Math.PI }, // South stand
    { x: -(PITCH_3D.halfLength + 13), z: 0, len: 74, rotY: Math.PI / 2 }, // West end
    { x: PITCH_3D.halfLength + 13, z: 0, len: 74, rotY: -Math.PI / 2 }, // East end
  ];

  // Collect spectator seat world positions for InstancedMesh crowd
  const seatPositions: Array<{ x: number; y: number; z: number; isHome: boolean }> = [];
  const rowsPerTier = quality === 'ultra_low' ? 3 : 6;

  standConfigs.forEach((sc, standIdx) => {
    const standGroup = new THREE.Group();
    standGroup.position.set(sc.x, 0, sc.z);
    standGroup.rotation.y = sc.rotY;

    // Front concrete fascia wall with club color trim stripe
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(sc.len, 1.8, 0.6), concreteMat);
    fascia.position.set(0, 0.9, 5.2);
    standGroup.add(fascia);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(sc.len, 0.45, 0.66), clubTrimMat);
    trim.position.set(0, 1.65, 5.18);
    standGroup.add(trim);

    for (let t = 0; t < tiers; t++) {
      const baseHeight = 1.6 + t * 6.8;
      const baseBack = 4.4 - t * 6.6;

      // Stepped seating deck
      const deck = new THREE.Mesh(new THREE.BoxGeometry(sc.len, 1.2, 8.2), concreteMat);
      deck.position.set(0, baseHeight + 2.4, baseBack - 3.6);
      deck.rotation.x = 0.46;
      standGroup.add(deck);

      // Compute spectator coordinates along the stepped rows
      const cols = Math.floor(sc.len / 2.25);
      for (let r = 0; r < rowsPerTier; r++) {
        const ly = baseHeight + 0.85 + r * 0.85;
        const lz = baseBack - 0.5 - r * 1.15;
        for (let c = 0; c < cols; c++) {
          const lx = -sc.len / 2 + 1.8 + c * ((sc.len - 3.6) / Math.max(1, cols - 1));
          const localVec = new THREE.Vector3(lx, ly, lz);
          localVec.applyAxisAngle(new THREE.Vector3(0, 1, 0), sc.rotY);
          seatPositions.push({
            x: sc.x + localVec.x,
            y: localVec.y,
            z: sc.z + localVec.z,
            isHome: standIdx !== 3, // East end = away fans!
          });
        }
      }
    }

    // Stadium outer back shell wall & cantilevered roof canopy
    const wallH = tiers === 2 ? 17.5 : 10.5;
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(sc.len, wallH, 1.0), concreteMat);
    backWall.position.set(0, wallH / 2, -(tiers === 2 ? 11.5 : 5.5));
    standGroup.add(backWall);

    const roofDepth = tiers === 2 ? 18 : 12;
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(sc.len + 2, 0.65, roofDepth), roofMat);
    canopy.position.set(0, wallH + 0.2, -(tiers === 2 ? 3.5 : 0.8));
    canopy.rotation.x = 0.08;
    standGroup.add(canopy);

    // Steel structural roof ribs
    for (let rib = -3; rib <= 3; rib++) {
      const truss = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.9, roofDepth + 1), trussMat);
      truss.position.set((rib / 3) * (sc.len * 0.44), wallH + 0.6, -(tiers === 2 ? 3.5 : 0.8));
      standGroup.add(truss);
    }

    root.add(standGroup);
  });

  // 9. Four Tall Corner Floodlight Towers (Iconic Landmark Silhouette!)
  const floodlightEmissives: THREE.MeshStandardMaterial[] = [];
  const pylonMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    metalness: 0.78,
    roughness: 0.35,
  });
  disposables.push(pylonMat);

  const cornerCoords: Array<[number, number]> = [
    [-PITCH_3D.halfLength - 14, -PITCH_3D.halfWidth - 13],
    [PITCH_3D.halfLength + 14, -PITCH_3D.halfWidth - 13],
    [-PITCH_3D.halfLength - 14, PITCH_3D.halfWidth + 13],
    [PITCH_3D.halfLength + 14, PITCH_3D.halfWidth + 13],
  ];

  cornerCoords.forEach(([fx, fz]) => {
    const tower = new THREE.Group();
    tower.position.set(fx, 0, fz);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 34, 8), pylonMat);
    pole.position.y = 17;
    tower.add(pole);

    const head = new THREE.Group();
    head.position.set(0, 34.5, 0);
    head.lookAt(0, 0, 0);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.0, 0.8), pylonMat);
    head.add(frame);

    const lampMat = new THREE.MeshStandardMaterial({
      color: 0xfff8e7,
      emissive: new THREE.Color(0xfff4d6),
      emissiveIntensity: 1.8,
      roughness: 0.2,
    });
    floodlightEmissives.push(lampMat);
    disposables.push(lampMat);

    const lampPanel = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.2), lampMat);
    lampPanel.position.z = 0.42;
    head.add(lampPanel);

    tower.add(head);
    root.add(tower);
  });

  // 10. GPU-Instanced Animated Crowd (seated stadium silhouette proportions)
  const maxCrowd = Math.min(seatPositions.length, quality === 'ultra_low' ? 400 : 1800);
  const crowdGeo = new THREE.BoxGeometry(0.68, 0.76, 0.42);
  const crowdMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.86,
    metalness: 0.0,
  });
  const crowdMesh = new THREE.InstancedMesh(crowdGeo, crowdMat, maxCrowd);
  crowdMesh.frustumCulled = false;

  const crowdBasePositions = new Float32Array(maxCrowd * 3);
  const crowdPhases = new Float32Array(maxCrowd);

  const homeColor = new THREE.Color(homeClub.primaryColor);
  const homeSec = new THREE.Color(homeClub.secondaryColor);
  const awayColor = new THREE.Color(awayClub.primaryColor);
  const neutralShirt = new THREE.Color(0xdbeafe);
  const tempColor = new THREE.Color();

  // Sample evenly across seats
  const step = seatPositions.length / Math.max(1, maxCrowd);
  let seed = 4242;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < maxCrowd; i++) {
    const seat = seatPositions[Math.min(seatPositions.length - 1, Math.floor(i * step))];
    const jitterX = (nextRand() - 0.5) * 0.25;
    const jitterZ = (nextRand() - 0.5) * 0.25;
    const scaleY = 0.85 + nextRand() * 0.3;

    crowdBasePositions[i * 3] = seat.x + jitterX;
    crowdBasePositions[i * 3 + 1] = seat.y + 0.45 * scaleY;
    crowdBasePositions[i * 3 + 2] = seat.z + jitterZ;
    crowdPhases[i] = nextRand() * Math.PI * 2;

    _dummy.position.set(
      crowdBasePositions[i * 3],
      crowdBasePositions[i * 3 + 1],
      crowdBasePositions[i * 3 + 2]
    );
    _dummy.scale.set(0.9 + nextRand() * 0.2, scaleY, 1);
    _dummy.rotation.set(0, 0, 0);
    _dummy.updateMatrix();
    crowdMesh.setMatrixAt(i, _dummy.matrix);

    const r = nextRand();
    if (seat.isHome) {
      tempColor.copy(r < 0.62 ? homeColor : r < 0.84 ? homeSec : neutralShirt);
    } else {
      tempColor.copy(r < 0.72 ? awayColor : neutralShirt);
    }
    tempColor.offsetHSL(0, (nextRand() - 0.5) * 0.08, (nextRand() - 0.5) * 0.14);
    crowdMesh.setColorAt(i, tempColor);
  }
  crowdMesh.instanceMatrix.needsUpdate = true;
  if (crowdMesh.instanceColor) crowdMesh.instanceColor.needsUpdate = true;
  root.add(crowdMesh);
  disposables.push(crowdGeo, crowdMat);

  let activeCrowdCount = maxCrowd;
  let crowdAnimAccum = 0;

  const update = (
    dt: number,
    elapsed: number,
    crowdExcitement: number,
    netRippleSide: TeamSide | null,
    netRippleTimer: number,
    isNight: boolean
  ) => {
    // Animate LED perimeter scroll gently
    adBoardTexture.offset.x = (elapsed * 0.035) % 1;

    // Animate corner flags fluttering in wind
    for (let i = 0; i < cornerFlags.length; i++) {
      cornerFlags[i].rotation.y = Math.sin(elapsed * 4.5 + i * 1.4) * 0.28;
    }

    // Adjust floodlight brightness for night/sunset vs daylight
    const targetLamp = isNight ? 3.2 : 0.7;
    for (const lm of floodlightEmissives) {
      lm.emissiveIntensity = targetLamp;
    }

    // Reactive goal net vertex ripple on goal impact
    const applyNetRipple = (mesh: THREE.Mesh, base: Float32Array, active: boolean) => {
      const attr = mesh.geometry.attributes.position as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      if (!active) {
        for (let i = 0; i < arr.length; i++) arr[i] = base[i];
        attr.needsUpdate = true;
        return;
      }
      const amp = Math.min(1, netRippleTimer) * 0.42;
      for (let i = 0; i < attr.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const bz = base[i * 3 + 2];
        const wave = Math.sin(bx * 2.1 + elapsed * 18) * Math.cos(by * 2.5 + elapsed * 14) * amp;
        arr[i * 3] = bx;
        arr[i * 3 + 1] = by;
        arr[i * 3 + 2] = bz + wave;
      }
      attr.needsUpdate = true;
    };

    if (netRippleTimer > 0 && netRippleSide) {
      applyNetRipple(homeGoal.netMesh, homeGoal.netBasePos, netRippleSide === 'home');
      applyNetRipple(awayGoal.netMesh, awayGoal.netBasePos, netRippleSide === 'away');
    }

    // Animate instanced crowd bounce at 20Hz to save CPU while keeping lively stadium energy
    crowdAnimAccum += dt;
    if (crowdAnimAccum >= 0.05) {
      crowdAnimAccum = 0;
      const bounceAmp = 0.06 + crowdExcitement * 0.32;
      const freq = 3.2 + crowdExcitement * 7.5;
      for (let i = 0; i < activeCrowdCount; i++) {
        const yOff = Math.abs(Math.sin(elapsed * freq + crowdPhases[i])) * bounceAmp;
        _dummy.position.set(
          crowdBasePositions[i * 3],
          crowdBasePositions[i * 3 + 1] + yOff,
          crowdBasePositions[i * 3 + 2]
        );
        _dummy.scale.set(1, 1, 1);
        _dummy.rotation.set(0, 0, 0);
        _dummy.updateMatrix();
        crowdMesh.setMatrixAt(i, _dummy.matrix);
      }
      crowdMesh.instanceMatrix.needsUpdate = true;
    }
  };

  const setCrowdVisibilityRatio = (ratio: number) => {
    activeCrowdCount = Math.max(0, Math.min(maxCrowd, Math.round(maxCrowd * ratio)));
    crowdMesh.count = activeCrowdCount;
  };

  const dispose = () => {
    for (const d of disposables) d.dispose();
    root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry?.dispose();
      }
    });
  };

  return {
    root,
    pitchMaterial,
    homeNetMesh: homeGoal.netMesh,
    awayNetMesh: awayGoal.netMesh,
    homeNetBasePos: homeGoal.netBasePos,
    awayNetBasePos: awayGoal.netBasePos,
    crowdMesh,
    crowdBasePositions,
    crowdPhases,
    crowdCount: maxCrowd,
    cornerFlags,
    floodlightEmissives,
    adBoardTexture,
    update,
    setCrowdVisibilityRatio,
    dispose,
  };
}
