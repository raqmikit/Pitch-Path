import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  AdvancedTacticsState,
  Club,
  DetailedMatchStats,
  FormationId,
  Match3DCameraId,
  Match3DDifficulty,
  Match3DGraphicsQuality,
  Match3DMode,
  Match3DSettings,
  Match3DWeatherId,
  MatchEvent,
  Mentality,
  PressingStyle,
  SquadPlayer,
  TacticalSetup,
} from '../types/career';
import {
  BALL_RADIUS,
  Ball3DState,
  DIFFICULTY_PROFILES,
  GOAL_DEPTH,
  GOAL_HALF_WIDTH,
  GOAL_HEIGHT,
  PITCH_HALF_LENGTH,
  PITCH_HALF_WIDTH,
  Player3DState,
  TeamSide,
  buildTeamPlayers3D,
  computePlayerMaxSpeed,
  computeShotLaunch3D,
  formationSlotToPitchCoords,
  isPlayerOffside,
  stepBall3D,
} from './match3DPhysics';
import { getFormationMeta } from './tacticsAndDevEngine';
import { sound } from './sound';

export interface Match3DRadarDot {
  x: number; // -52.5..52.5
  z: number; // -34..34
  team: TeamSide;
  controlled?: boolean;
}

export interface Match3DHudSnapshot {
  homeGoals: number;
  awayGoals: number;
  clockMinute: number;
  stoppageMinutes: number;
  half: 1 | 2;
  possessionHomePct: number;
  homeShots: number;
  awayShots: number;
  homeShotsOnTarget: number;
  awayShotsOnTarget: number;
  homeXG: number;
  awayXG: number;
  homeCorners: number;
  awayCorners: number;
  controlledPlayerName: string;
  controlledPlayerNumber: number;
  controlledPlayerStamina: number;
  shotPower: number; // 0..1
  mode: Match3DMode;
  camera: Match3DCameraId;
  weather: Match3DWeatherId;
  replayActive: boolean;
  bannerText: string | null;
  bannerSubtext: string | null;
  bannerColor: string | null;
  commentaryFeed: MatchEvent[];
  radarPlayers: Match3DRadarDot[];
  radarBall: { x: number; z: number };
  subsUsed: number;
  maxSubs: number;
  activePlayerIds: string[];
}

export interface Match3DCompletionPayload {
  homeGoals: number;
  awayGoals: number;
  stats: DetailedMatchStats;
  events: MatchEvent[];
  userScorers: Array<{ playerId: string; playerName: string; isAssist?: boolean }>;
  scorersSummaryAr: string[];
  managerRating: number;
}

export interface Match3DEngineOptions {
  homeClub: Club;
  awayClub: Club;
  userClubId: string;
  userSquad: SquadPlayer[];
  opponentSquad: SquadPlayer[];
  userTactics: TacticalSetup;
  userAdvancedTactics?: AdvancedTacticsState;
  settings: Match3DSettings;
  onHudUpdate: (snap: Match3DHudSnapshot) => void;
  onMatchEnd: (payload: Match3DCompletionPayload) => void;
}

interface ReplayFrame {
  bx: number;
  by: number;
  bz: number;
  players: Array<{ x: number; z: number; facing: number; anim: number }>;
}

interface PlayerVisualRig {
  group: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  torso: THREE.Mesh;
  ring: THREE.Mesh;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function detectSoftwareGl(): boolean {
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|Software|Mesa OffScreen/i.test(renderer);
  } catch {
    return true;
  }
}

function createProceduralPitchTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 2048;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  // Rich striped mowed grass turf
  const stripes = 18;
  const stripeW = c.width / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#165e2d' : '#114d24';
    ctx.fillRect(i * stripeW, 0, stripeW + 1, c.height);
  }

  // Subtle organic turf grain
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let i = 0; i < 4500; i++) {
    const x = (i * 9301 + 49297) % c.width;
    const y = (i * 4231 + 19313) % c.height;
    ctx.fillRect(x, y, 2, 2);
  }

  // Crisp FIFA white pitch markings
  const padX = 56;
  const padY = 44;
  const w = c.width - padX * 2;
  const h = c.height - padY * 2;
  const cx = c.width / 2;
  const cy = c.height / 2;

  ctx.strokeStyle = 'rgba(246, 252, 248, 0.92)';
  ctx.lineWidth = 5;

  // Outer touchline & goal lines
  ctx.strokeRect(padX, padY, w, h);

  // Halfway line & center circle
  ctx.beginPath();
  ctx.moveTo(cx, padY);
  ctx.lineTo(cx, padY + h);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, h * 0.135, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, 7, 0, Math.PI * 2);
  ctx.fill();

  // Penalty areas (16.5m / 105m ≈ 0.157 of width, 40.32m / 68m ≈ 0.593 of height)
  const penW = w * 0.157;
  const penH = h * 0.593;
  const sixW = w * 0.052;
  const sixH = h * 0.27;
  const spotDist = w * 0.105;

  // Left penalty area
  ctx.strokeRect(padX, cy - penH / 2, penW, penH);
  ctx.strokeRect(padX, cy - sixH / 2, sixW, sixH);
  ctx.beginPath();
  ctx.arc(padX + spotDist, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(padX + spotDist, cy, h * 0.135, -0.64, 0.64);
  ctx.stroke();

  // Right penalty area
  ctx.strokeRect(padX + w - penW, cy - penH / 2, penW, penH);
  ctx.strokeRect(padX + w - sixW, cy - sixH / 2, sixW, sixH);
  ctx.beginPath();
  ctx.arc(padX + w - spotDist, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(padX + w - spotDist, cy, h * 0.135, Math.PI - 0.64, Math.PI + 0.64);
  ctx.stroke();

  // Corner arcs
  const cornerR = 18;
  ctx.beginPath(); ctx.arc(padX, padY, cornerR, 0, Math.PI / 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(padX + w, padY, cornerR, Math.PI / 2, Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.arc(padX + w, padY + h, cornerR, Math.PI, Math.PI * 1.5); ctx.stroke();
  ctx.beginPath(); ctx.arc(padX, padY + h, cornerR, Math.PI * 1.5, Math.PI * 2); ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createProceduralBallTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 128);
  ctx.fillStyle = '#111827';
  const spots = [
    [32, 32], [96, 28], [160, 32], [224, 28],
    [64, 88], [128, 92], [192, 88], [16, 92],
  ];
  spots.forEach(([x, y]) => {
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.strokeStyle = '#10B981';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 64);
  ctx.lineTo(256, 64);
  ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAdBoardTexture(homeName: string, awayName: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 1024, 0);
  grad.addColorStop(0, '#062016');
  grad.addColorStop(0.5, '#0c3b28');
  grad.addColorStop(1, '#062016');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 128);
  ctx.fillStyle = '#10B981';
  ctx.fillRect(0, 0, 1024, 8);
  ctx.fillRect(0, 120, 1024, 8);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`FCL 3D  ·  ${homeName.toUpperCase()}  VS  ${awayName.toUpperCase()}  ·  LIVE`, 512, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

export class Match3DEngine {
  private container: HTMLElement;
  private opts: Match3DEngineOptions;
  private userSide: TeamSide;
  private isSoftwareGl: boolean;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private pmrem?: THREE.PMREMGenerator;
  private envRT?: THREE.WebGLRenderTarget;

  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private floodGlowMeshes: THREE.Mesh[] = [];
  private crowdMesh!: THREE.InstancedMesh;
  private crowdBaseMatrices: THREE.Matrix4[] = [];
  private crowdCheerTimer = 0;
  private rainPoints?: THREE.Points;

  private ballMesh!: THREE.Mesh;
  private ballShadow!: THREE.Mesh;
  private playerRigs = new Map<string, PlayerVisualRig>();

  // Match simulation state
  private ball: Ball3DState;
  private players: Player3DState[] = [];
  private controlledId: string;
  private mode: Match3DMode;
  private cameraId: Match3DCameraId;
  private weather: Match3DWeatherId;
  private difficulty: Match3DDifficulty;
  private graphics: Match3DGraphicsQuality;
  private userTactics: TacticalSetup;
  private userAdvancedTactics?: AdvancedTacticsState;

  private durationSeconds: number;
  private elapsedSeconds = 0;
  private half: 1 | 2 = 1;
  private stoppageMinutes = 2;
  private paused = false;
  private destroyed = false;
  private ended = false;
  private kickoffFreezeTimer = 0.8;
  private halftimeHandled = false;

  // Match stats & events
  private homeGoals = 0;
  private awayGoals = 0;
  private homePossTime = 1;
  private awayPossTime = 1;
  private homeShots = 0;
  private awayShots = 0;
  private homeShotsOnTarget = 0;
  private awayShotsOnTarget = 0;
  private homeXG = 0;
  private awayXG = 0;
  private homeCorners = 0;
  private awayCorners = 0;
  private events: MatchEvent[] = [];
  private userScorers: Array<{ playerId: string; playerName: string; isAssist?: boolean }> = [];
  private scorersSummaryAr: string[] = [];
  private subsUsed = 0;
  private readonly maxSubs = 5;

  // Banners & Replay circular buffer
  private bannerText: string | null = null;
  private bannerSubtext: string | null = null;
  private bannerColor: string | null = null;
  private bannerTimer = 0;
  private replayBuffer: ReplayFrame[] = [];
  private replayRecordAccum = 0;
  private replayActive = false;
  private replayCursor = 0;
  private shoutBoostTimer = 0;
  private shoutBoostType: 'press' | 'attack' | 'calm' | null = null;

  // Input state
  private keys = new Set<string>();
  private shotCharging = false;
  private shotPower = 0;
  private shotType: 'normal' | 'finesse' | 'chip' = 'normal';

  // Camera & loop scratch variables (zero allocation per frame)
  private camPos = new THREE.Vector3(0, 26, 46);
  private camTarget = new THREE.Vector3(0, 0, 0);
  private desiredCamPos = new THREE.Vector3();
  private desiredCamTarget = new THREE.Vector3();
  private scratchMat = new THREE.Matrix4();
  private scratchPos = new THREE.Vector3();
  private scratchQuat = new THREE.Quaternion();
  private scratchScale = new THREE.Vector3(1, 1, 1);

  private rafId: number | null = null;
  private softwareTimerId: number | null = null;
  private lastTimeMs = 0;
  private hudEmitAccum = 0;
  private rngSeed = 7717;

  // Bound event listeners
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;
  private onResizeBound: () => void;
  private onContextLostBound: (e: Event) => void;
  private onContextRestoredBound: () => void;

  constructor(container: HTMLElement, opts: Match3DEngineOptions) {
    this.container = container;
    this.opts = opts;
    this.userSide = opts.userClubId === opts.homeClub.id ? 'home' : 'away';
    this.mode = opts.settings.mode;
    this.cameraId = opts.settings.camera;
    this.weather = opts.settings.weather;
    this.difficulty = opts.settings.difficulty;
    this.graphics = opts.settings.graphics;
    this.userTactics = { ...opts.userTactics };
    this.userAdvancedTactics = opts.userAdvancedTactics;
    // Map durationMinutes (4/6/8/10/15) into crisp playable match seconds (90..360s)
    this.durationSeconds = clamp(opts.settings.durationMinutes * 22, 80, 360);
    this.isSoftwareGl = detectSoftwareGl();

    // Initialize 22 players from real squads & formations
    const homeSquad = this.userSide === 'home' ? opts.userSquad : opts.opponentSquad;
    const awaySquad = this.userSide === 'away' ? opts.userSquad : opts.opponentSquad;
    const homeFormation: FormationId = this.userSide === 'home' ? opts.userTactics.formation : '4-3-3';
    const awayFormation: FormationId = this.userSide === 'away' ? opts.userTactics.formation : '4-2-3-1';

    const homePlayers = buildTeamPlayers3D(
      'home',
      homeSquad,
      homeFormation,
      this.userSide === 'home' ? opts.userTactics : undefined,
      this.userSide === 'home' ? opts.userAdvancedTactics : undefined
    );
    const awayPlayers = buildTeamPlayers3D(
      'away',
      awaySquad,
      awayFormation,
      this.userSide === 'away' ? opts.userTactics : undefined,
      this.userSide === 'away' ? opts.userAdvancedTactics : undefined
    );
    this.players = [...homePlayers, ...awayPlayers];

    const myOutfield = this.players.filter((p) => p.team === this.userSide && p.role !== 'GK');
    this.controlledId = myOutfield[myOutfield.length - 1]?.id ?? this.players[0].id;

    this.ball = {
      x: 0,
      y: BALL_RADIUS,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      spinX: 0,
      spinY: 0,
      ownerId: null,
      lastTouchTeam: null,
      lastTouchPlayerId: null,
      lastTouchPlayerName: null,
      lastPasserId: null,
      lastPasserName: null,
      lastPassTeam: null,
    };

    this.events.push({
      minute: 1,
      team: 'home',
      type: 'tactic',
      playerName: 'صافرة البداية',
      detailAr: `انطلقت القمة ثلاثية الأبعاد بين ${opts.homeClub.name} و${opts.awayClub.name} بتشكيلة ${opts.userTactics.formation}!`,
    });

    this.onKeyDownBound = (e) => this.handleKeyDown(e);
    this.onKeyUpBound = (e) => this.handleKeyUp(e);
    this.onResizeBound = () => this.handleResize();
    this.onContextLostBound = (e) => {
      e.preventDefault();
      this.paused = true;
    };
    this.onContextRestoredBound = () => {
      this.paused = false;
    };

    this.initScene();
    this.resetKickoff('home', true);
    this.emitHud();
  }

  private nextRand(): number {
    this.rngSeed = (this.rngSeed * 1664525 + 1013904223) >>> 0;
    return this.rngSeed / 0xffffffff;
  }

  private initScene(): void {
    const width = Math.max(320, this.container.clientWidth || window.innerWidth);
    const height = Math.max(240, this.container.clientHeight || window.innerHeight);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && this.graphics !== 'low',
      powerPreference: 'high-performance',
    });
    const maxDpr = this.graphics === 'ultra' ? 2 : this.graphics === 'high' ? 1.5 : 1;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.setSize(width, height);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.92;
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.graphics !== 'low';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const canvas = this.renderer.domElement;
    canvas.dataset.testid = 'match3d-canvas';
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.addEventListener('webglcontextlost', this.onContextLostBound);
    canvas.addEventListener('webglcontextrestored', this.onContextRestoredBound);

    this.container.innerHTML = '';
    this.container.appendChild(canvas);

    this.scene = new THREE.Scene();

    // Mandatory RoomEnvironment + PMREMGenerator on ALL devices
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;

    this.camera = new THREE.PerspectiveCamera(46, width / height, 0.5, 450);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);

    // Lighting: warm directional key + cool hemisphere fill
    this.hemiLight = new THREE.HemisphereLight(0xaad4ff, 0x163821, 0.95);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    this.sunLight.position.set(42, 62, 34);
    if (!this.isSoftwareGl) {
      this.sunLight.castShadow = true;
      this.sunLight.shadow.mapSize.set(1024, 1024);
      this.sunLight.shadow.bias = -0.0005;
      this.sunLight.shadow.camera.left = -64;
      this.sunLight.shadow.camera.right = 64;
      this.sunLight.shadow.camera.top = 48;
      this.sunLight.shadow.camera.bottom = -48;
      this.sunLight.shadow.camera.near = 10;
      this.sunLight.shadow.camera.far = 170;
    }
    this.scene.add(this.sunLight);

    this.buildStadiumEnvironment();
    this.buildBallVisual();
    this.buildPlayersVisuals();
    this.applyWeatherPreset(this.weather);

    // Pre-warm shaders on GPU only
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    window.addEventListener('resize', this.onResizeBound);
  }

  private buildStadiumEnvironment(): void {
    // 1. Extended outdoor turf surround (never a floating slab in a void)
    const surroundMat = new THREE.MeshStandardMaterial({
      color: 0x143d22,
      roughness: 0.92,
      metalness: 0.0,
    });
    const surround = new THREE.Mesh(new THREE.PlaneGeometry(340, 260), surroundMat);
    surround.rotation.x = -Math.PI / 2;
    surround.position.y = -0.04;
    surround.receiveShadow = true;
    this.scene.add(surround);

    // 2. Main FIFA mowed-grass pitch surface with procedural CanvasTexture
    const pitchTex = createProceduralPitchTexture();
    pitchTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    const pitchMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pitchTex,
      roughness: 0.84,
      metalness: 0.02,
    });
    const pitchMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(PITCH_HALF_LENGTH * 2 + 6, PITCH_HALF_WIDTH * 2 + 6),
      pitchMat
    );
    pitchMesh.rotation.x = -Math.PI / 2;
    pitchMesh.position.y = 0;
    pitchMesh.receiveShadow = true;
    this.scene.add(pitchMesh);

    // 3. Running track / technical apron border
    const apronMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85, metalness: 0.05 });
    const apronTop = new THREE.Mesh(new THREE.BoxGeometry(132, 0.08, 6), apronMat);
    apronTop.position.set(0, 0.02, -(PITCH_HALF_WIDTH + 6));
    this.scene.add(apronTop);
    const apronBot = apronTop.clone();
    apronBot.position.z = PITCH_HALF_WIDTH + 6;
    this.scene.add(apronBot);

    // 4. Illuminated perimeter LED advertising boards
    const adTex = createAdBoardTexture(this.opts.homeClub.shortName, this.opts.awayClub.shortName);
    const adMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: adTex,
      emissive: 0x0a291b,
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.15,
    });
    const northBoard = new THREE.Mesh(new THREE.BoxGeometry(110, 1.05, 0.25), adMat);
    northBoard.position.set(0, 0.525, -(PITCH_HALF_WIDTH + 3.4));
    this.scene.add(northBoard);

    const westBoard = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.05, 72), adMat);
    westBoard.position.set(-(PITCH_HALF_LENGTH + 4.4), 0.525, 0);
    this.scene.add(westBoard);
    const eastBoard = westBoard.clone();
    eastBoard.position.x = PITCH_HALF_LENGTH + 4.4;
    this.scene.add(eastBoard);

    // 5. Composite 3D Goals (posts, crossbar, stanchions, woven net)
    this.buildCompositeGoal(-PITCH_HALF_LENGTH, -1);
    this.buildCompositeGoal(PITCH_HALF_LENGTH, 1);

    // 6. Corner Flags (4 composite poles + pennants)
    const poleGeo = new THREE.CylinderGeometry(0.035, 0.035, 1.5, 8);
    const poleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.4 });
    const flagGeo = new THREE.PlaneGeometry(0.45, 0.3);
    const flagMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      side: THREE.DoubleSide,
      roughness: 0.6,
    });
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const g = new THREE.Group();
        const pole = new THREE.Mesh(poleGeo, poleMat);
        pole.position.y = 0.75;
        const flag = new THREE.Mesh(flagGeo, flagMat);
        flag.position.set(0.22 * -sx, 1.32, 0);
        g.add(pole, flag);
        g.position.set(sx * PITCH_HALF_LENGTH, 0, sz * PITCH_HALF_WIDTH);
        this.scene.add(g);
      }
    }

    // 7. Team Dugout Benches (Technical Area)
    this.buildDugoutBench(-14, PITCH_HALF_WIDTH + 5.2, this.opts.homeClub.primaryColor);
    this.buildDugoutBench(14, PITCH_HALF_WIDTH + 5.2, this.opts.awayClub.primaryColor);

    // 8. 4-Sided Tiered Stadium Stands + Roof Canopies + Instanced Animated Crowd
    this.buildTieredStadiumAndCrowd();

    // 9. 4 Tall Composite Floodlight Towers (Landmarks visible on horizon!)
    const towerCoords = [
      [-64, -46],
      [64, -46],
      [-64, 46],
      [64, 46],
    ];
    towerCoords.forEach(([tx, tz]) => this.buildFloodlightTower(tx, tz));
  }

  private buildCompositeGoal(goalX: number, dirSign: 1 | -1): void {
    const group = new THREE.Group();
    const metalMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.35 });
    const netMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.38,
      wireframe: true,
      side: THREE.DoubleSide,
    });

    const postGeo = new THREE.CylinderGeometry(0.065, 0.065, GOAL_HEIGHT, 10);
    const leftPost = new THREE.Mesh(postGeo, metalMat);
    leftPost.position.set(0, GOAL_HEIGHT / 2, -GOAL_HALF_WIDTH);
    const rightPost = new THREE.Mesh(postGeo, metalMat);
    rightPost.position.set(0, GOAL_HEIGHT / 2, GOAL_HALF_WIDTH);

    const barGeo = new THREE.CylinderGeometry(0.065, 0.065, GOAL_HALF_WIDTH * 2 + 0.14, 10);
    barGeo.rotateX(Math.PI / 2);
    const crossbar = new THREE.Mesh(barGeo, metalMat);
    crossbar.position.set(0, GOAL_HEIGHT, 0);

    // Back support frame
    const backPostL = new THREE.Mesh(postGeo, metalMat);
    backPostL.position.set(dirSign * GOAL_DEPTH, GOAL_HEIGHT / 2, -GOAL_HALF_WIDTH);
    const backPostR = new THREE.Mesh(postGeo, metalMat);
    backPostR.position.set(dirSign * GOAL_DEPTH, GOAL_HEIGHT / 2, GOAL_HALF_WIDTH);

    // Net panels (back, top, left, right)
    const backNet = new THREE.Mesh(new THREE.PlaneGeometry(GOAL_HALF_WIDTH * 2, GOAL_HEIGHT, 14, 6), netMat);
    backNet.rotation.y = Math.PI / 2;
    backNet.position.set(dirSign * GOAL_DEPTH, GOAL_HEIGHT / 2, 0);

    const topNet = new THREE.Mesh(new THREE.PlaneGeometry(GOAL_DEPTH, GOAL_HALF_WIDTH * 2, 6, 14), netMat);
    topNet.rotation.x = Math.PI / 2;
    topNet.position.set((dirSign * GOAL_DEPTH) / 2, GOAL_HEIGHT, 0);

    const sideNetGeo = new THREE.PlaneGeometry(GOAL_DEPTH, GOAL_HEIGHT, 6, 6);
    const sideNetL = new THREE.Mesh(sideNetGeo, netMat);
    sideNetL.position.set((dirSign * GOAL_DEPTH) / 2, GOAL_HEIGHT / 2, -GOAL_HALF_WIDTH);
    const sideNetR = new THREE.Mesh(sideNetGeo, netMat);
    sideNetR.position.set((dirSign * GOAL_DEPTH) / 2, GOAL_HEIGHT / 2, GOAL_HALF_WIDTH);

    group.add(leftPost, rightPost, crossbar, backPostL, backPostR, backNet, topNet, sideNetL, sideNetR);
    group.position.set(goalX, 0, 0);
    this.scene.add(group);
  }

  private buildDugoutBench(x: number, z: number, accentHex: string): void {
    const g = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.4 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.15,
      metalness: 0.1,
      transparent: true,
      opacity: 0.42,
    });
    const seatMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(accentHex), roughness: 0.65 });

    const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.25, 1.8), frameMat);
    base.position.y = 0.125;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.14, 2.0), glassMat);
    roof.position.set(0, 2.1, 0);
    const back = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.9, 0.12), glassMat);
    back.position.set(0, 1.05, 0.85);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.45, 0.65), seatMat);
    seat.position.set(0, 0.48, 0.35);

    g.add(base, roof, back, seat);
    g.position.set(x, 0, z);
    this.scene.add(g);
  }

  private buildTieredStadiumAndCrowd(): void {
    const concreteDarkMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88, metalness: 0.06 });
    const concreteStepMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.84, metalness: 0.08 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.45, metalness: 0.35 });
    const accentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(this.opts.homeClub.primaryColor),
      roughness: 0.52,
      metalness: 0.12,
    });

    const addStand = (
      len: number,
      x: number,
      z: number,
      rotY: number,
      tiers: number,
      includeRoof: boolean
    ) => {
      const stand = new THREE.Group();
      for (let t = 0; t < tiers; t++) {
        const tierMesh = new THREE.Mesh(
          new THREE.BoxGeometry(len, 1.55, 2.3),
          t % 2 === 0 ? concreteDarkMat : concreteStepMat
        );
        tierMesh.position.set(0, 0.8 + t * 1.45, t * 2.1);
        stand.add(tierMesh);
      }
      // Thin architectural club-colored fascia trim strip along the front barrier
      const fasciaTrim = new THREE.Mesh(new THREE.BoxGeometry(len, 0.35, 0.25), accentMat);
      fasciaTrim.position.set(0, 1.55, -1.15);
      stand.add(fasciaTrim);

      const backWall = new THREE.Mesh(new THREE.BoxGeometry(len, tiers * 1.55 + 2.5, 0.8), concreteDarkMat);
      backWall.position.set(0, (tiers * 1.55 + 2.5) / 2, tiers * 2.1 + 0.8);
      stand.add(backWall);

      if (includeRoof) {
        const roof = new THREE.Mesh(new THREE.BoxGeometry(len + 2, 0.55, tiers * 2.2 + 4), roofMat);
        roof.position.set(0, tiers * 1.55 + 2.6, tiers * 1.05);
        stand.add(roof);
      }

      stand.position.set(x, 0, z);
      stand.rotation.y = rotY;
      this.scene.add(stand);
    };

    // North main stand, East & West goal ends, low South camera-side tier
    addStand(118, 0, -(PITCH_HALF_WIDTH + 9.5), Math.PI, 6, true);
    addStand(82, -(PITCH_HALF_LENGTH + 11.5), 0, -Math.PI / 2, 5, true);
    addStand(82, PITCH_HALF_LENGTH + 11.5, 0, Math.PI / 2, 5, true);
    addStand(118, 0, PITCH_HALF_WIDTH + 12.5, 0, 2, false);

    // Instanced animated stadium spectators (~540 colorful fans across North, West, East stands)
    const fanGeo = new THREE.CylinderGeometry(0.24, 0.3, 1.05, 6);
    const fanMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.78 });
    const palette = [
      new THREE.Color(this.opts.homeClub.primaryColor),
      new THREE.Color(this.opts.homeClub.secondaryColor),
      new THREE.Color(this.opts.awayClub.primaryColor),
      new THREE.Color('#e2e8f0'),
      new THREE.Color('#f59e0b'),
      new THREE.Color('#10b981'),
    ];

    const positions: Array<[number, number, number]> = [];
    // North stand fans
    for (let tier = 0; tier < 6; tier++) {
      for (let sx = -52; sx <= 52; sx += 2.3) {
        positions.push([sx + (tier % 2) * 0.6, 2.0 + tier * 1.45, -(PITCH_HALF_WIDTH + 9.5 + tier * 2.1)]);
      }
    }
    // West & East stand fans
    for (const side of [-1, 1]) {
      for (let tier = 0; tier < 5; tier++) {
        for (let sz = -34; sz <= 34; sz += 2.6) {
          positions.push([side * (PITCH_HALF_LENGTH + 11.5 + tier * 2.1), 2.0 + tier * 1.45, sz]);
        }
      }
    }

    this.crowdMesh = new THREE.InstancedMesh(fanGeo, fanMat, positions.length);
    const dummy = new THREE.Object3D();
    this.crowdBaseMatrices = [];
    positions.forEach(([x, y, z], idx) => {
      dummy.position.set(x, y, z);
      const scaleY = 0.88 + ((idx * 17) % 25) * 0.01;
      dummy.scale.set(1, scaleY, 1);
      dummy.updateMatrix();
      this.crowdMesh.setMatrixAt(idx, dummy.matrix);
      this.crowdBaseMatrices.push(dummy.matrix.clone());
      this.crowdMesh.setColorAt(idx, palette[idx % palette.length]);
    });
    this.crowdMesh.instanceMatrix.needsUpdate = true;
    if (this.crowdMesh.instanceColor) this.crowdMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.crowdMesh);
  }

  private buildFloodlightTower(x: number, z: number): void {
    const group = new THREE.Group();
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.65 });
    const housingMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.4 });
    const bulbMat = new THREE.MeshStandardMaterial({
      color: 0xfff8e1,
      emissive: 0xfff3c4,
      emissiveIntensity: 2.2,
      roughness: 0.1,
    });

    // Base plinth + tapered pylon + angled light bank + emissive face
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.0, 2.6), housingMat);
    plinth.position.y = 1.0;
    const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 34, 8), steelMat);
    pylon.position.y = 18;
    const bank = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.6, 1.2), housingMat);
    bank.position.set(0, 35.5, 0);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 3.0), bulbMat);
    glow.position.set(0, 35.5, 0.65);

    group.add(plinth, pylon, bank, glow);
    group.position.set(x, 0, z);
    group.lookAt(0, 12, 0);
    this.scene.add(group);
    this.floodGlowMeshes.push(glow);
  }

  private buildBallVisual(): void {
    const ballTex = createProceduralBallTexture();
    const ballMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: ballTex,
      roughness: 0.35,
      metalness: 0.05,
    });
    this.ballMesh = new THREE.Mesh(new THREE.SphereGeometry(BALL_RADIUS, 18, 16), ballMat);
    if (!this.isSoftwareGl) this.ballMesh.castShadow = true;
    this.ballMesh.position.set(0, BALL_RADIUS, 0);
    this.scene.add(this.ballMesh);

    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    });
    this.ballShadow = new THREE.Mesh(new THREE.CircleGeometry(BALL_RADIUS * 1.4, 16), shadowMat);
    this.ballShadow.rotation.x = -Math.PI / 2;
    this.ballShadow.position.y = 0.02;
    this.scene.add(this.ballShadow);
  }

  private buildPlayersVisuals(): void {
    // Shared geometries (created once for lossless performance)
    const torsoGeo = new THREE.BoxGeometry(0.54, 0.62, 0.28);
    const shortsGeo = new THREE.BoxGeometry(0.5, 0.28, 0.26);
    const legGeo = new THREE.CylinderGeometry(0.085, 0.075, 0.68, 8);
    const armGeo = new THREE.CylinderGeometry(0.065, 0.055, 0.56, 8);
    const headGeo = new THREE.SphereGeometry(0.18, 12, 10);
    const hairGeo = new THREE.SphereGeometry(0.19, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
    const ringGeo = new THREE.RingGeometry(0.55, 0.72, 24);
    const shadowGeo = new THREE.CircleGeometry(0.52, 16);

    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a074, roughness: 0.72 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1b18, roughness: 0.85 });
    const bootMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.35 });
    const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.36, depthWrite: false });
    const armbandMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });

    const homeKitMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(this.opts.homeClub.primaryColor), roughness: 0.65 });
    const homeShortsMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(this.opts.homeClub.secondaryColor), roughness: 0.72 });
    const awayKitMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(this.opts.awayClub.primaryColor), roughness: 0.65 });
    const awayShortsMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(this.opts.awayClub.secondaryColor), roughness: 0.72 });
    const homeGkMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.55 });
    const awayGkMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.55 });

    this.players.forEach((p) => {
      const group = new THREE.Group();
      const jerseyMat =
        p.role === 'GK'
          ? p.team === 'home'
            ? homeGkMat
            : awayGkMat
          : p.team === 'home'
            ? homeKitMat
            : awayKitMat;
      const shortsMat = p.team === 'home' ? homeShortsMat : awayShortsMat;

      // Ground contact shadow
      const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
      contactShadow.rotation.x = -Math.PI / 2;
      contactShadow.position.y = 0.015;
      group.add(contactShadow);

      // Active controlled indicator ring
      const ringMat = new THREE.MeshBasicMaterial({
        color: p.team === this.userSide ? 0x10b981 : 0xf43f5e,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.03;
      ring.visible = p.id === this.controlledId;
      group.add(ring);

      // Legs (pivoted near hips)
      const leftLeg = new THREE.Mesh(legGeo, bootMat);
      leftLeg.position.set(-0.14, 0.36, 0);
      const rightLeg = new THREE.Mesh(legGeo, bootMat);
      rightLeg.position.set(0.14, 0.36, 0);

      // Shorts & Torso
      const shorts = new THREE.Mesh(shortsGeo, shortsMat);
      shorts.position.y = 0.76;
      const torso = new THREE.Mesh(torsoGeo, jerseyMat);
      torso.position.y = 1.18;

      // Arms
      const leftArm = new THREE.Mesh(armGeo, jerseyMat);
      leftArm.position.set(-0.34, 1.14, 0);
      const rightArm = new THREE.Mesh(armGeo, jerseyMat);
      rightArm.position.set(0.34, 1.14, 0);

      if (p.isCaptain) {
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.1, 8), armbandMat);
        band.position.y = 0.08;
        leftArm.add(band);
      }

      // Head + Hair
      const head = new THREE.Mesh(headGeo, skinMat);
      head.position.y = 1.66;
      const hair = new THREE.Mesh(hairGeo, hairMat);
      hair.position.y = 1.68;

      if (!this.isSoftwareGl) {
        torso.castShadow = true;
        head.castShadow = true;
      }

      group.add(leftLeg, rightLeg, shorts, torso, leftArm, rightArm, head, hair);
      group.scale.set(1.24, 1.18, 1.24);
      group.position.set(p.x, 0, p.z);
      this.scene.add(group);

      this.playerRigs.set(p.id, { group, leftLeg, rightLeg, leftArm, rightArm, torso, ring });
    });
  }

  public applyWeatherPreset(weather: Match3DWeatherId): void {
    this.weather = weather;

    if (this.rainPoints) {
      this.scene.remove(this.rainPoints);
      this.rainPoints.geometry.dispose();
      (this.rainPoints.material as THREE.Material).dispose();
      this.rainPoints = undefined;
    }

    if (weather === 'sunny_day') {
      const sky = new THREE.Color(0x6ec3f4);
      this.scene.background = sky;
      this.scene.fog = new THREE.FogExp2(0x7ccbf5, 0.0032);
      this.sunLight.color.setHex(0xfff4d6);
      this.sunLight.intensity = 2.6;
      this.sunLight.position.set(48, 72, 32);
      this.hemiLight.color.setHex(0xbfe4ff);
      this.hemiLight.groundColor.setHex(0x1f4d2b);
      this.hemiLight.intensity = 1.05;
      this.floodGlowMeshes.forEach((m) => ((m.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.35));
    } else if (weather === 'overcast') {
      const sky = new THREE.Color(0x7c8ea3);
      this.scene.background = sky;
      this.scene.fog = new THREE.FogExp2(0x7c8ea3, 0.0052);
      this.sunLight.color.setHex(0xe2e8f0);
      this.sunLight.intensity = 1.65;
      this.hemiLight.color.setHex(0xcbd5e1);
      this.hemiLight.groundColor.setHex(0x1b3624);
      this.hemiLight.intensity = 1.1;
      this.floodGlowMeshes.forEach((m) => ((m.material as THREE.MeshStandardMaterial).emissiveIntensity = 1.2));
    } else if (weather === 'rain') {
      const sky = new THREE.Color(0x1e2b3a);
      this.scene.background = sky;
      this.scene.fog = new THREE.FogExp2(0x1e2b3a, 0.0068);
      this.sunLight.color.setHex(0xdbeafe);
      this.sunLight.intensity = 1.75;
      this.hemiLight.color.setHex(0x94a3b8);
      this.hemiLight.groundColor.setHex(0x0f2518);
      this.hemiLight.intensity = 0.9;
      this.floodGlowMeshes.forEach((m) => ((m.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.6));
      this.buildRainParticles();
    } else {
      // night_floodlights (default dramatic Champions League night atmosphere!)
      const sky = new THREE.Color(0x07101e);
      this.scene.background = sky;
      this.scene.fog = new THREE.FogExp2(0x081322, 0.0046);
      this.scene.environmentIntensity = 0.45;
      this.sunLight.color.setHex(0xfff6e5);
      this.sunLight.intensity = 2.05;
      this.sunLight.position.set(28, 68, 22);
      this.hemiLight.color.setHex(0x7aa8de);
      this.hemiLight.groundColor.setHex(0x0e2918);
      this.hemiLight.intensity = 0.58;
      this.floodGlowMeshes.forEach((m) => ((m.material as THREE.MeshStandardMaterial).emissiveIntensity = 2.8));
    }
  }

  private buildRainParticles(): void {
    const count = 900;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (this.nextRand() - 0.5) * 130;
      positions[i * 3 + 1] = this.nextRand() * 38;
      positions[i * 3 + 2] = (this.nextRand() - 0.5) * 90;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xcbd5e1,
      size: 0.24,
      transparent: true,
      opacity: 0.55,
    });
    this.rainPoints = new THREE.Points(geo, mat);
    this.scene.add(this.rainPoints);
  }

  // ============================================================================
  // PUBLIC LIVE CONTROLS (MODE, CAMERA, TACTICS, SHOUTS, SUBS, REPLAY, PAUSE)
  // ============================================================================

  public start(): void {
    this.lastTimeMs = performance.now();
    this.scheduleNextFrame();
  }

  public setPaused(p: boolean): void {
    this.paused = p;
    if (!p) this.lastTimeMs = performance.now();
  }

  public setMode(mode: Match3DMode): void {
    this.mode = mode;
    if (mode === 'coach' && this.cameraId === 'behind_player') {
      this.cameraId = 'coach_sideline';
    }
    this.emitHud();
  }

  public setCamera(cam: Match3DCameraId): void {
    this.cameraId = cam;
    this.emitHud();
  }

  public setDifficulty(diff: Match3DDifficulty): void {
    this.difficulty = diff;
  }

  public updateLiveTactics(patch: Partial<{ formation: FormationId; mentality: Mentality; pressing: PressingStyle }>): void {
    this.userTactics = { ...this.userTactics, ...patch };
    const meta = getFormationMeta(this.userTactics.formation);
    this.players
      .filter((p) => p.team === this.userSide)
      .forEach((p) => {
        const tpl = meta.slots[p.slotIndex];
        if (!tpl) return;
        const anchor = formationSlotToPitchCoords(tpl.x, tpl.y, this.userSide, false, this.userTactics);
        p.homeX = anchor.x;
        p.homeZ = anchor.z;
      });

    this.addEvent(
      this.userSide,
      'tactic',
      'تعديل تكتيكي',
      `تغيير خططي مباشر: ${this.userTactics.formation} · العقلية ${
        this.userTactics.mentality === 'attacking' ? 'هجومية' : this.userTactics.mentality === 'defensive' ? 'دفاعية' : 'متوازنة'
      }.`
    );
    this.emitHud();
  }

  public issueTouchlineShout(type: 'press' | 'attack' | 'calm'): void {
    this.shoutBoostType = type;
    this.shoutBoostTimer = 14;
    const msg =
      type === 'press'
        ? 'توجيه من خط التماس: اضغطوا بقوة عالية لاستعادة الكرة!'
        : type === 'attack'
          ? 'توجيه من خط التماس: اندفعوا للأمام وصنعوا الخطورة!'
          : 'توجيه من خط التماس: هدّئوا الإيقاع وحافظوا على الاستحواذ.';
    this.addEvent(this.userSide, 'tactic', 'صيحة المدرب', msg);
    this.showBanner(type === 'press' ? 'ضغط عالٍ!' : type === 'attack' ? 'هجوم شامل!' : 'تهدئة الإيقاع', msg, '#10B981', 2.0);
    this.emitHud();
  }

  public makeSubstitution(outPlayerId: string, inSquadPlayer: SquadPlayer): boolean {
    if (this.subsUsed >= this.maxSubs) return false;
    const target = this.players.find((p) => p.team === this.userSide && p.id === `${this.userSide}-${outPlayerId}`);
    if (!target) return false;

    const oldName = target.name;
    target.id = `${this.userSide}-${inSquadPlayer.id}`;
    target.name = inSquadPlayer.name;
    target.shirtNumber = inSquadPlayer.shirtNumber;
    target.stamina = Math.min(100, inSquadPlayer.stamina + 6);
    target.ca = inSquadPlayer.ca;
    target.pace = clamp(inSquadPlayer.ca + 3, 50, 96);
    target.shooting = clamp(inSquadPlayer.ca + 1, 45, 96);
    target.passing = clamp(inSquadPlayer.ca + 2, 50, 96);
    target.dribbling = clamp(inSquadPlayer.ca + 2, 50, 96);
    target.defending = clamp(inSquadPlayer.ca, 45, 96);

    const rig = this.playerRigs.get(`${this.userSide}-${outPlayerId}`);
    if (rig) {
      this.playerRigs.delete(`${this.userSide}-${outPlayerId}`);
      this.playerRigs.set(target.id, rig);
    }
    if (this.controlledId === `${this.userSide}-${outPlayerId}`) {
      this.controlledId = target.id;
    }

    this.subsUsed++;
    this.addEvent(this.userSide, 'tactic', inSquadPlayer.name, `تبديل تكتيكي: دخول ${inSquadPlayer.name} وخروج ${oldName}.`);
    this.showBanner('تبديل رسمي', `دخول ${inSquadPlayer.name} (#${inSquadPlayer.shirtNumber})`, '#38BDF8', 2.2);
    this.emitHud();
    return true;
  }

  public triggerInstantReplay(): void {
    if (this.replayBuffer.length < 15) return;
    this.replayActive = true;
    this.replayCursor = 0;
    this.showBanner('إعادة فورية · SLOW-MO', 'استعراض اللقطة الأخيرة من زاوية سينمائية', '#F59E0B', 2.8);
    this.emitHud();
  }

  public stopReplay(): void {
    this.replayActive = false;
    this.emitHud();
  }

  public finishBySimulation(): void {
    if (this.ended) return;
    const remainingFrac = clamp(1 - this.elapsedSeconds / this.durationSeconds, 0, 1);
    const homeStr = this.opts.homeClub.strength;
    const awayStr = this.opts.awayClub.strength;
    const extraChances = Math.round(remainingFrac * 5);
    for (let i = 0; i < extraChances; i++) {
      const r = this.nextRand();
      if (r < 0.14 + (homeStr - awayStr) * 0.004) {
        this.homeGoals++;
        this.homeShots += 2;
        this.homeShotsOnTarget += 1;
        this.homeXG += 0.42;
      } else if (r > 0.87 - (awayStr - homeStr) * 0.004) {
        this.awayGoals++;
        this.awayShots += 2;
        this.awayShotsOnTarget += 1;
        this.awayXG += 0.38;
      }
    }
    this.elapsedSeconds = this.durationSeconds;
    this.completeMatch();
  }

  // ============================================================================
  // INPUT & GAMEPAD
  // ============================================================================

  private handleKeyDown(e: KeyboardEvent): void {
    const target = e.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
      return;
    }
    const code = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(code)) {
      e.preventDefault();
    }
    this.keys.add(code);

    if (this.paused || this.ended || this.replayActive || this.mode !== 'play') return;

    if (code === 'KeyQ' || code === 'Tab') {
      this.switchControlledPlayer();
    } else if (code === 'KeyX' || code === 'KeyJ') {
      this.performUserPass('short');
    } else if (code === 'KeyW' && e.shiftKey) {
      this.performUserPass('through');
    } else if (code === 'KeyI') {
      this.performUserPass('through');
    } else if (code === 'KeyC' || code === 'KeyL') {
      this.performUserPass('lob');
    } else if (code === 'Space' || code === 'KeyK') {
      if (!this.shotCharging && this.ball.ownerId === this.controlledId) {
        this.shotCharging = true;
        this.shotPower = 0.25;
        this.shotType = e.altKey ? 'chip' : e.shiftKey ? 'finesse' : 'normal';
      } else if (this.ball.ownerId !== this.controlledId) {
        this.performUserTackle();
      }
    } else if (code === 'KeyE') {
      this.performUserTackle();
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    const code = e.code;
    this.keys.delete(code);
    if ((code === 'Space' || code === 'KeyK') && this.shotCharging) {
      this.releaseUserShot();
    }
  }

  private readMovementInput(): { ix: number; iz: number; sprint: boolean } {
    let ix = 0;
    let iz = 0;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iz += 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iz -= 1;
    let sprint = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');

    // Optional Xbox/PlayStation Gamepad API support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (pad) {
      if (Math.abs(pad.axes[0] ?? 0) > 0.2) ix = pad.axes[0];
      if (Math.abs(pad.axes[1] ?? 0) > 0.2) iz = pad.axes[1];
      if (pad.buttons[7]?.pressed) sprint = true;
      if (pad.buttons[0]?.pressed && this.ball.ownerId === this.controlledId) this.performUserPass('short');
      if (pad.buttons[1]?.pressed && this.ball.ownerId === this.controlledId) {
        this.shotPower = 0.72;
        this.releaseUserShot();
      }
    }

    const mag = Math.hypot(ix, iz);
    if (mag > 1) {
      ix /= mag;
      iz /= mag;
    }
    return { ix, iz, sprint };
  }

  private switchControlledPlayer(): void {
    const candidates = this.players
      .filter((p) => p.team === this.userSide && p.role !== 'GK' && !p.redCard && p.id !== this.controlledId)
      .sort((a, b) => Math.hypot(a.x - this.ball.x, a.z - this.ball.z) - Math.hypot(b.x - this.ball.x, b.z - this.ball.z));
    if (candidates[0]) {
      this.controlledId = candidates[0].id;
    }
  }

  private performUserPass(kind: 'short' | 'through' | 'lob'): void {
    const holder = this.players.find((p) => p.id === this.controlledId);
    if (!holder || this.ball.ownerId !== holder.id) return;

    const teammates = this.players.filter((p) => p.team === holder.team && p.id !== holder.id && !p.redCard);
    if (teammates.length === 0) return;

    const dirX = Math.cos(holder.facing);
    const dirZ = Math.sin(holder.facing);

    // Pick best aligned teammate in facing direction
    let best = teammates[0];
    let bestScore = -999;
    teammates.forEach((tm) => {
      const dx = tm.x - holder.x;
      const dz = tm.z - holder.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 2.5 || dist > (kind === 'lob' ? 45 : 30)) return;
      const align = (dx * dirX + dz * dirZ) / Math.max(0.1, dist);
      const forwardBonus = (this.userSide === 'home' ? dx : -dx) * 0.04;
      const score = align * 3.2 - dist * 0.045 + forwardBonus;
      if (score > bestScore) {
        bestScore = score;
        best = tm;
      }
    });

    // Check IFAB offside at pass release
    const opps = this.players.filter((p) => p.team !== holder.team);
    const offside = isPlayerOffside(best, this.ball.x, opps);

    const lead = kind === 'through' ? 5.5 : kind === 'lob' ? 3.5 : 1.4;
    const attackDir = holder.team === 'home' ? 1 : -1;
    const tx = clamp(best.x + attackDir * lead, -(PITCH_HALF_LENGTH - 2), PITCH_HALF_LENGTH - 2);
    const tz = clamp(best.z + best.vz * 0.35, -(PITCH_HALF_WIDTH - 2), PITCH_HALF_WIDTH - 2);
    const dx = tx - holder.x;
    const dz = tz - holder.z;
    const dist = Math.max(1, Math.hypot(dx, dz));
    const speed = kind === 'lob' ? clamp(dist * 0.65, 13, 22) : kind === 'through' ? clamp(dist * 0.9, 15, 25) : clamp(dist * 0.85, 12, 21);

    this.releaseBall(
      holder,
      (dx / dist) * speed,
      kind === 'lob' ? 6.8 : kind === 'through' ? 1.1 : 0.4,
      (dz / dist) * speed,
      0,
      kind === 'lob' ? 2.5 : 0
    );

    if (offside) {
      this.handleOffside(holder.team, best.name);
      return;
    }

    // Auto-switch to receiver
    if (this.opts.settings.showAutoSwitch) {
      this.controlledId = best.id;
    }
  }

  private releaseUserShot(): void {
    this.shotCharging = false;
    const holder = this.players.find((p) => p.id === this.controlledId);
    if (!holder || this.ball.ownerId !== holder.id) {
      this.shotPower = 0;
      return;
    }
    const targetX = holder.team === 'home' ? PITCH_HALF_LENGTH : -PITCH_HALF_LENGTH;
    const aimOffset = clamp(Math.sin(holder.facing) * 3.1, -GOAL_HALF_WIDTH + 0.45, GOAL_HALF_WIDTH - 0.45);
    const launch = computeShotLaunch3D(holder, targetX, aimOffset, this.shotPower, this.shotType, this.nextRand());
    this.releaseBall(holder, launch.vx, launch.vy, launch.vz, launch.spinX, launch.spinY);
    this.recordShotStats(holder, targetX);
    this.shotPower = 0;
  }

  private performUserTackle(): void {
    const p = this.players.find((pl) => pl.id === this.controlledId);
    if (!p || p.tackleCooldown > 0) return;
    p.tackleCooldown = 0.75;
    p.kickTimer = 0.25;

    const owner = this.ball.ownerId ? this.players.find((pl) => pl.id === this.ball.ownerId) : null;
    if (owner && owner.team !== p.team && Math.hypot(owner.x - p.x, owner.z - p.z) < 2.6) {
      const successChance = clamp(0.45 + (p.defending - owner.dribbling) * 0.012, 0.28, 0.85);
      if (this.nextRand() < successChance) {
        this.ball.ownerId = p.id;
        this.ball.lastTouchTeam = p.team;
        this.ball.lastTouchPlayerId = p.id;
        this.ball.lastTouchPlayerName = p.name;
        owner.stunTimer = 0.7;
        sound.playPass();
      } else if (this.nextRand() < 0.22) {
        // Foul & possible yellow card!
        p.yellowCards++;
        this.addEvent(p.team, 'yellow', p.name, `تدخل قوي من ${p.name} وبطاقة صفراء من حكم اللقاء!`);
        this.showBanner('بطاقة صفراء', `إنذار ضد ${p.name}`, '#F59E0B', 1.8);
      }
    }
  }

  private releaseBall(
    player: Player3DState,
    vx: number,
    vy: number,
    vz: number,
    spinX: number,
    spinY: number
  ): void {
    this.ball.ownerId = null;
    this.ball.lastPasserId = player.id;
    this.ball.lastPasserName = player.name;
    this.ball.lastPassTeam = player.team;
    this.ball.lastTouchTeam = player.team;
    this.ball.lastTouchPlayerId = player.id;
    this.ball.lastTouchPlayerName = player.name;
    this.ball.vx = vx;
    this.ball.vy = vy;
    this.ball.vz = vz;
    this.ball.spinX = spinX;
    this.ball.spinY = spinY;
    this.ball.x = player.x + Math.cos(player.facing) * 0.75;
    this.ball.z = player.z + Math.sin(player.facing) * 0.75;
    this.ball.y = Math.max(BALL_RADIUS, 0.28);
    player.kickTimer = 0.28;
    sound.playPass();
  }

  private recordShotStats(shooter: Player3DState, targetGoalX: number): void {
    const dist = Math.hypot(targetGoalX - shooter.x, shooter.z);
    const xg = clamp(0.58 - dist * 0.015, 0.04, 0.55);
    if (shooter.team === 'home') {
      this.homeShots++;
      this.homeShotsOnTarget++;
      this.homeXG += xg;
    } else {
      this.awayShots++;
      this.awayShotsOnTarget++;
      this.awayXG += xg;
    }
    this.addEvent(shooter.team, 'chance', shooter.name, `تسديدة خطيرة من ${shooter.name} نحو المرمى!`);
  }

  private handleOffside(team: TeamSide, playerName: string): void {
    const awardedTo: TeamSide = team === 'home' ? 'away' : 'home';
    this.showBanner('تسلل! (Offside)', `رفع الراية ضد ${playerName}`, '#F59E0B', 1.8);
    this.addEvent(team, 'tactic', playerName, `مصيدة التسلل تنجح في إيقاف ${playerName}.`);
    this.awardRestart(awardedTo, clamp(this.ball.x, -38, 38), clamp(this.ball.z, -24, 24));
  }

  // ============================================================================
  // MAIN SIMULATION LOOP (GPU RAF vs SOFTWARE-GL afterDraw PACING)
  // ============================================================================

  private scheduleNextFrame(): void {
    if (this.destroyed) return;
    if (this.isSoftwareGl) {
      const gl = this.renderer.getContext() as WebGL2RenderingContext;
      const done = () => {
        if (!this.destroyed) {
          this.softwareTimerId = window.setTimeout(() => this.tick(), 42);
        }
      };
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        if (sync) {
          gl.flush();
          const poll = (startMs: number) => {
            if (this.destroyed) {
              gl.deleteSync(sync);
              return;
            }
            const status = gl.clientWaitSync(sync, 0, 0);
            if (status === gl.ALREADY_SIGNALED || status === gl.CONDITION_SATISFIED || performance.now() - startMs > 80) {
              gl.deleteSync(sync);
              done();
            } else {
              this.softwareTimerId = window.setTimeout(() => poll(startMs), 10);
            }
          };
          poll(performance.now());
          return;
        }
      }
      done();
    } else {
      this.rafId = requestAnimationFrame(() => this.tick());
    }
  }

  private tick(): void {
    if (this.destroyed) return;

    const now = performance.now();
    const rawDt = Math.min(0.05, Math.max(0.008, (now - this.lastTimeMs) / 1000));
    this.lastTimeMs = now;

    if (!this.paused && !this.ended) {
      if (this.replayActive) {
        this.stepReplay(rawDt);
      } else {
        const speedMult = this.computeTimeScale();
        const dt = Math.min(0.055, rawDt * speedMult);
        this.stepSimulation(dt);
      }
    }

    this.updateCamera(rawDt);
    this.updateVisuals(rawDt);
    this.renderer.render(this.scene, this.camera);

    this.hudEmitAccum += rawDt;
    if (this.hudEmitAccum >= 0.12) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }

    this.scheduleNextFrame();
  }

  private computeTimeScale(): number {
    if (this.mode === 'sim') return 2.8;
    if (this.mode === 'commentary') return 1.85;
    if (this.mode === 'highlights') {
      const nearBox = Math.abs(this.ball.x) > 26;
      return nearBox ? 1.0 : 2.3;
    }
    return 1.0;
  }

  private stepReplay(dt: number): void {
    this.replayCursor += dt * 11; // Slow-motion (~0.55x)
    const idx = Math.floor(this.replayCursor);
    if (idx >= this.replayBuffer.length) {
      this.replayActive = false;
      this.emitHud();
      return;
    }
    const frame = this.replayBuffer[idx];
    this.ball.x = frame.bx;
    this.ball.y = frame.by;
    this.ball.z = frame.bz;
    frame.players.forEach((fp, i) => {
      const p = this.players[i];
      if (!p) return;
      p.x = fp.x;
      p.z = fp.z;
      p.facing = fp.facing;
      p.animPhase = fp.anim;
    });
  }

  private stepSimulation(dt: number): void {
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      if (this.bannerTimer === 0) {
        this.bannerText = null;
        this.bannerSubtext = null;
      }
    }
    if (this.shoutBoostTimer > 0) {
      this.shoutBoostTimer = Math.max(0, this.shoutBoostTimer - dt);
      if (this.shoutBoostTimer === 0) this.shoutBoostType = null;
    }
    if (this.crowdCheerTimer > 0) {
      this.crowdCheerTimer = Math.max(0, this.crowdCheerTimer - dt);
    }

    // Match clock progression
    this.elapsedSeconds += dt;
    const matchMinute = (this.elapsedSeconds / this.durationSeconds) * 90;

    if (!this.halftimeHandled && matchMinute >= 45) {
      this.halftimeHandled = true;
      this.half = 2;
      this.addEvent('home', 'tactic', 'نهاية الشوط الأول', `انتهى الشوط الأول بنتيجة ${this.homeGoals} - ${this.awayGoals}.`);
      this.showBanner('نهاية الشوط الأول', `${this.opts.homeClub.shortName} ${this.homeGoals} - ${this.awayGoals} ${this.opts.awayClub.shortName}`, '#38BDF8', 2.4);
      this.resetKickoff('away', false);
      return;
    }

    if (this.elapsedSeconds >= this.durationSeconds) {
      this.completeMatch();
      return;
    }

    if (this.kickoffFreezeTimer > 0) {
      this.kickoffFreezeTimer = Math.max(0, this.kickoffFreezeTimer - dt);
      return;
    }

    // Charge shot power bar
    if (this.shotCharging) {
      this.shotPower = clamp(this.shotPower + dt * 1.15, 0.2, 1.0);
    }

    // Possession accounting
    if (this.ball.lastTouchTeam === 'home') this.homePossTime += dt;
    else if (this.ball.lastTouchTeam === 'away') this.awayPossTime += dt;

    // Update all 22 players (1 user-controlled in 'play' mode + 21 tactical AI)
    const diffProfile = DIFFICULTY_PROFILES[this.difficulty];
    const possTeam: TeamSide | null = this.ball.ownerId
      ? this.players.find((p) => p.id === this.ball.ownerId)?.team ?? null
      : this.ball.lastTouchTeam;

    // Identify nearest chaser per team for crisp pressing
    const nearestByTeam = {
      home: this.findNearestOutfield('home'),
      away: this.findNearestOutfield('away'),
    };

    for (const p of this.players) {
      if (p.tackleCooldown > 0) p.tackleCooldown = Math.max(0, p.tackleCooldown - dt);
      if (p.stunTimer > 0) p.stunTimer = Math.max(0, p.stunTimer - dt);
      if (p.diveTimer > 0) p.diveTimer = Math.max(0, p.diveTimer - dt);
      if (p.kickTimer > 0) p.kickTimer = Math.max(0, p.kickTimer - dt);

      if (p.id === this.controlledId && this.mode === 'play') {
        this.stepUserPlayer(p, dt);
      } else if (p.role === 'GK') {
        this.stepGoalkeeperAI(p, dt, diffProfile.gkReflexBonus);
      } else {
        const isChaser = nearestByTeam[p.team]?.id === p.id;
        this.stepOutfieldAI(p, dt, possTeam, isChaser, diffProfile);
      }
    }

    // Carry ball if owned
    if (this.ball.ownerId) {
      const owner = this.players.find((p) => p.id === this.ball.ownerId);
      if (owner) {
        this.ball.x = owner.x + Math.cos(owner.facing) * 0.62;
        this.ball.z = owner.z + Math.sin(owner.facing) * 0.62;
        this.ball.y = BALL_RADIUS;
        this.ball.vx = owner.vx;
        this.ball.vz = owner.vz;
        this.ball.vy = 0;

        // Auto-switch user control to user's ball carrier
        if (owner.team === this.userSide && owner.role !== 'GK' && this.mode === 'play') {
          this.controlledId = owner.id;
        }
      } else {
        this.ball.ownerId = null;
      }
    } else {
      // Step true 3D ball physics & handle goal/corner/throw-in/goal-kick
      const boundary = stepBall3D(this.ball, dt, this.weather);
      if (boundary.hitPost) {
        sound.playPostClang();
        this.showBanner('في العارضة!', 'تسديدة قوية ترتطم بإطار المرمى!', '#F59E0B', 1.6);
      }
      if (boundary.type === 'goal_home' || boundary.type === 'goal_away') {
        this.handleGoalScored(boundary.type === 'goal_home' ? 'home' : 'away');
        return;
      }
      if (boundary.type === 'corner' && boundary.awardedTo) {
        if (boundary.awardedTo === 'home') this.homeCorners++;
        else this.awayCorners++;
        this.addEvent(boundary.awardedTo, 'chance', 'ركلة ركنية', 'ركلة ركنية خطيرة قد تصنع الفارق!');
        this.awardRestart(boundary.awardedTo, boundary.restartX ?? 48, boundary.restartZ ?? 30);
      } else if ((boundary.type === 'goal_kick' || boundary.type === 'throw_in') && boundary.awardedTo) {
        this.awardRestart(boundary.awardedTo, boundary.restartX ?? 0, boundary.restartZ ?? 0);
      }

      // Check ball pickup / interception by players
      this.checkLooseBallControl();
    }

    // Record circular replay buffer at ~20Hz (80 frames = 4 seconds)
    this.replayRecordAccum += dt;
    if (this.replayRecordAccum >= 0.05) {
      this.replayRecordAccum = 0;
      this.replayBuffer.push({
        bx: this.ball.x,
        by: this.ball.y,
        bz: this.ball.z,
        players: this.players.map((pl) => ({ x: pl.x, z: pl.z, facing: pl.facing, anim: pl.animPhase })),
      });
      if (this.replayBuffer.length > 85) this.replayBuffer.shift();
    }
  }

  private stepUserPlayer(p: Player3DState, dt: number): void {
    const { ix, iz, sprint } = this.readMovementInput();
    if (p.stunTimer > 0) {
      p.vx *= 0.85;
      p.vz *= 0.85;
      return;
    }

    const hasInput = Math.hypot(ix, iz) > 0.08;
    if (hasInput) {
      const speed = computePlayerMaxSpeed(p, sprint);
      p.vx = ix * speed;
      p.vz = iz * speed;
      p.facing = Math.atan2(iz, ix);
      p.x = clamp(p.x + p.vx * dt, -(PITCH_HALF_LENGTH - 0.8), PITCH_HALF_LENGTH - 0.8);
      p.z = clamp(p.z + p.vz * dt, -(PITCH_HALF_WIDTH - 0.8), PITCH_HALF_WIDTH - 0.8);
      p.animPhase += dt * speed * 1.9;
      if (sprint) p.stamina = Math.max(10, p.stamina - dt * 3.8);
    } else {
      // Gentle assist jog toward loose ball when no keys held so game survives hands-free
      p.vx *= 0.78;
      p.vz *= 0.78;
      p.stamina = Math.min(100, p.stamina + dt * 1.6);
    }
  }

  private stepGoalkeeperAI(gk: Player3DState, dt: number, reflexBonus: number): void {
    const goalX = gk.team === 'home' ? -(PITCH_HALF_LENGTH - 1.8) : PITCH_HALF_LENGTH - 1.8;
    const isSweeper = gk.team === this.userSide && this.userAdvancedTactics?.slots[0]?.roleId === 'sweeper_keeper';
    const sweepOffset = isSweeper ? (gk.team === 'home' ? 5.5 : -5.5) : 0;

    // Position between ball and goal center
    const ballNear = Math.abs(this.ball.x - goalX) < 28;
    const targetX = ballNear
      ? clamp(goalX + (gk.team === 'home' ? 1.8 : -1.8) + sweepOffset * 0.4, -(PITCH_HALF_LENGTH - 1.2), PITCH_HALF_LENGTH - 1.2)
      : goalX + sweepOffset;
    const targetZ = clamp(this.ball.z * 0.42, -(GOAL_HALF_WIDTH - 0.5), GOAL_HALF_WIDTH - 0.5);

    const dx = targetX - gk.x;
    const dz = targetZ - gk.z;
    const dist = Math.hypot(dx, dz);
    const speed = (5.4 + (gk.ca - 65) * 0.04) * reflexBonus;

    if (dist > 0.25) {
      gk.vx = (dx / dist) * Math.min(speed, dist * 4);
      gk.vz = (dz / dist) * Math.min(speed, dist * 4);
      gk.x += gk.vx * dt;
      gk.z += gk.vz * dt;
      gk.animPhase += dt * 6;
    } else {
      gk.vx = 0;
      gk.vz = 0;
    }
    gk.facing = Math.atan2(this.ball.z - gk.z, this.ball.x - gk.x);

    // Diving save interception when fast shot enters penalty box
    if (this.ball.ownerId === null && this.ball.lastTouchTeam !== gk.team) {
      const distBall = Math.hypot(this.ball.x - gk.x, this.ball.z - gk.z);
      const ballMovingTowardGoal = gk.team === 'home' ? this.ball.vx < -4 : this.ball.vx > 4;
      if (distBall < 2.25 * reflexBonus && this.ball.y < GOAL_HEIGHT + 0.3 && ballMovingTowardGoal) {
        const saveProb = clamp(0.46 + (gk.ca - 70) * 0.014, 0.32, 0.84) * reflexBonus;
        if (this.nextRand() < saveProb) {
          gk.diveTimer = 0.65;
          gk.diveDirZ = Math.sign(this.ball.z - gk.z) || 1;
          this.ball.ownerId = gk.id;
          this.ball.lastTouchTeam = gk.team;
          this.ball.lastTouchPlayerId = gk.id;
          this.ball.lastTouchPlayerName = gk.name;
          sound.playTackle();
          this.addEvent(gk.team, 'save', gk.name, `تصدٍّ بارع من الحارس ${gk.name} يحرم الخصم من هدف محقق!`);
        }
      }
    }

    // GK distribution shortly after catching
    if (this.ball.ownerId === gk.id && gk.kickTimer <= 0) {
      const tm = this.players.find((pl) => pl.team === gk.team && pl.role === 'MID') ?? this.players.find((pl) => pl.team === gk.team && pl.id !== gk.id);
      if (tm) {
        const tx = tm.x - gk.x;
        const tz = tm.z - gk.z;
        const d = Math.max(1, Math.hypot(tx, tz));
        this.releaseBall(gk, (tx / d) * 18, 4.2, (tz / d) * 18, 0, 0);
      }
    }
  }

  private stepOutfieldAI(
    p: Player3DState,
    dt: number,
    possTeam: TeamSide | null,
    isChaser: boolean,
    diff: { aiReactionSpeed: number; aiPassAccuracy: number; aiPressDistance: number; aiShotPrecision: number }
  ): void {
    if (p.stunTimer > 0) return;

    const inPossession = possTeam === p.team;
    const attackDir = p.team === 'home' ? 1 : -1;
    const isUserTeam = p.team === this.userSide;

    // Ball-carrier AI decision making (dribble / pass / shoot)
    if (this.ball.ownerId === p.id) {
      const oppGoalX = p.team === 'home' ? PITCH_HALF_LENGTH : -PITCH_HALF_LENGTH;
      const distGoal = Math.hypot(oppGoalX - p.x, p.z);

      // Shoot when within realistic striking range
      if (distGoal < 23 && this.nextRand() < dt * (distGoal < 15 ? 2.8 : 1.15) * diff.aiShotPrecision) {
        const aimZ = (this.nextRand() - 0.5) * (GOAL_HALF_WIDTH * 1.65);
        const launch = computeShotLaunch3D(p, oppGoalX, aimZ, 0.65 + this.nextRand() * 0.3, this.nextRand() > 0.65 ? 'finesse' : 'normal', this.nextRand());
        this.releaseBall(p, launch.vx, launch.vy, launch.vz, launch.spinX, launch.spinY);
        this.recordShotStats(p, oppGoalX);
        return;
      }

      // Pass when pressured or forward runner open
      const nearestOpp = this.players
        .filter((o) => o.team !== p.team)
        .reduce((bestD, o) => Math.min(bestD, Math.hypot(o.x - p.x, o.z - p.z)), 99);

      if ((nearestOpp < 4.2 && this.nextRand() < dt * 3.5) || this.nextRand() < dt * 1.15) {
        const teammates = this.players.filter(
          (tm) => tm.team === p.team && tm.id !== p.id && tm.role !== 'GK' && (tm.x - p.x) * attackDir > -4
        );
        if (teammates.length > 0) {
          const target = teammates[Math.floor(this.nextRand() * teammates.length)];
          const tx = target.x + attackDir * 2.5 - p.x;
          const tz = target.z - p.z;
          const d = Math.max(1, Math.hypot(tx, tz));
          const spd = clamp(d * 0.88, 12, 22);
          this.releaseBall(p, (tx / d) * spd, d > 22 ? 4.8 : 0.4, (tz / d) * spd, 0, 0);
          return;
        }
      }

      // Dribble smoothly toward goal / open lane
      const dx = oppGoalX - p.x;
      const dz = -p.z * 0.35;
      const d = Math.max(1, Math.hypot(dx, dz));
      const spd = computePlayerMaxSpeed(p, false) * 0.92;
      p.vx = (dx / d) * spd;
      p.vz = (dz / d) * spd;
      p.facing = Math.atan2(p.vz, p.vx);
      p.x = clamp(p.x + p.vx * dt, -(PITCH_HALF_LENGTH - 1), PITCH_HALF_LENGTH - 1);
      p.z = clamp(p.z + p.vz * dt, -(PITCH_HALF_WIDTH - 1), PITCH_HALF_WIDTH - 1);
      p.animPhase += dt * spd * 1.85;
      p.stamina = Math.max(15, p.stamina - dt * 1.4);
      return;
    }

    // Off-ball movement: tactical formation anchor shifted dynamically by ball position & team tactics
    const pressBonus =
      isUserTeam && (this.userTactics.pressing === 'high' || this.shoutBoostType === 'press')
        ? 5.5
        : 0;
    const attackPush =
      isUserTeam && (this.userTactics.mentality === 'attacking' || this.shoutBoostType === 'attack')
        ? 6.0
        : isUserTeam && this.userTactics.mentality === 'defensive'
          ? -5.5
          : 0;

    let targetX = p.homeX + this.ball.x * 0.36 + (inPossession ? 7.5 : -4.5) * attackDir + attackPush * attackDir;
    let targetZ = p.homeZ + this.ball.z * 0.25;

    if (isChaser && !inPossession && Math.hypot(this.ball.x - p.x, this.ball.z - p.z) < diff.aiPressDistance + pressBonus) {
      targetX = this.ball.x;
      targetZ = this.ball.z;
    } else if (this.ball.ownerId === null && isChaser) {
      targetX = this.ball.x;
      targetZ = this.ball.z;
    }

    targetX = clamp(targetX, -(PITCH_HALF_LENGTH - 2), PITCH_HALF_LENGTH - 2);
    targetZ = clamp(targetZ, -(PITCH_HALF_WIDTH - 2), PITCH_HALF_WIDTH - 2);

    const dx = targetX - p.x;
    const dz = targetZ - p.z;
    const dist = Math.hypot(dx, dz);
    const shouldSprint = isChaser && dist > 3.5;
    const maxSpd = computePlayerMaxSpeed(p, shouldSprint) * (isUserTeam ? 1.0 : diff.aiReactionSpeed);

    if (dist > 0.6) {
      const spd = Math.min(maxSpd, dist * 2.4);
      p.vx = (dx / dist) * spd;
      p.vz = (dz / dist) * spd;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      p.facing = Math.atan2(p.vz, p.vx);
      p.animPhase += dt * spd * 1.8;
      if (shouldSprint) p.stamina = Math.max(15, p.stamina - dt * 1.9);
    } else {
      p.vx *= 0.8;
      p.vz *= 0.8;
      p.facing = Math.atan2(this.ball.z - p.z, this.ball.x - p.x);
      p.stamina = Math.min(100, p.stamina + dt * 0.9);
    }

    // AI standing tackle attempt when closing down opponent carrier
    if (!inPossession && this.ball.ownerId && p.tackleCooldown <= 0) {
      const owner = this.players.find((pl) => pl.id === this.ball.ownerId);
      if (owner && owner.team !== p.team && Math.hypot(owner.x - p.x, owner.z - p.z) < 1.65) {
        p.tackleCooldown = 1.25;
        const stealProb = clamp(0.32 + (p.defending - owner.dribbling) * 0.01, 0.18, 0.65);
        if (this.nextRand() < stealProb) {
          this.ball.ownerId = p.id;
          this.ball.lastTouchTeam = p.team;
          this.ball.lastTouchPlayerId = p.id;
          this.ball.lastTouchPlayerName = p.name;
          owner.stunTimer = 0.6;
          sound.playPass();
        }
      }
    }
  }

  private findNearestOutfield(team: TeamSide): Player3DState | null {
    let best: Player3DState | null = null;
    let bestD = Infinity;
    for (const p of this.players) {
      if (p.team !== team || p.role === 'GK' || p.redCard) continue;
      const d = Math.hypot(p.x - this.ball.x, p.z - this.ball.z);
      if (d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  private checkLooseBallControl(): void {
    if (this.ball.y > 1.75) return;
    for (const p of this.players) {
      if (p.stunTimer > 0 || p.kickTimer > 0) continue;
      const dist = Math.hypot(p.x - this.ball.x, p.z - this.ball.z);
      if (dist < 1.05) {
        this.ball.ownerId = p.id;
        this.ball.lastTouchTeam = p.team;
        this.ball.lastTouchPlayerId = p.id;
        this.ball.lastTouchPlayerName = p.name;
        this.ball.vx = 0;
        this.ball.vy = 0;
        this.ball.vz = 0;
        if (p.team === this.userSide && p.role !== 'GK' && this.mode === 'play') {
          this.controlledId = p.id;
        }
        return;
      }
    }
  }

  private handleGoalScored(scoringTeam: TeamSide): void {
    if (scoringTeam === 'home') this.homeGoals++;
    else this.awayGoals++;

    const minute = clamp(Math.round((this.elapsedSeconds / this.durationSeconds) * 90), 1, 90);
    const scorerName = this.ball.lastTouchPlayerName ?? (scoringTeam === 'home' ? this.opts.homeClub.shortName : this.opts.awayClub.shortName);
    const club = scoringTeam === 'home' ? this.opts.homeClub : this.opts.awayClub;

    this.scorersSummaryAr.push(`${scorerName} (${minute}')`);
    if (scoringTeam === this.userSide && this.ball.lastTouchPlayerId) {
      const rawId = this.ball.lastTouchPlayerId.replace(/^(home|away)-/, '');
      this.userScorers.push({ playerId: rawId, playerName: scorerName });
      if (this.ball.lastPasserId && this.ball.lastPasserId !== this.ball.lastTouchPlayerId && this.ball.lastPassTeam === this.userSide) {
        const rawAssistId = this.ball.lastPasserId.replace(/^(home|away)-/, '');
        this.userScorers.push({
          playerId: rawAssistId,
          playerName: this.ball.lastPasserName ?? 'صانع هدف',
          isAssist: true,
        });
      }
    }

    this.addEvent(scoringTeam, 'goal', scorerName, `جووول رائع لـ ${club.name} بتوقيع ${scorerName} في الدقيقة ${minute}!`);
    this.showBanner(`هدف! ${club.shortName}`, `${scorerName} (${minute}')`, club.primaryColor, 3.0);
    this.crowdCheerTimer = 4.5;
    sound.playGoalRoar();

    this.resetKickoff(scoringTeam === 'home' ? 'away' : 'home', false);
    this.emitHud();
  }

  private awardRestart(team: TeamSide, x: number, z: number): void {
    const taker = this.players
      .filter((p) => p.team === team && p.role !== 'GK')
      .sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
    this.ball.x = x;
    this.ball.y = BALL_RADIUS;
    this.ball.z = z;
    this.ball.vx = 0;
    this.ball.vy = 0;
    this.ball.vz = 0;
    if (taker) {
      taker.x = x;
      taker.z = z;
      this.ball.ownerId = taker.id;
      this.ball.lastTouchTeam = team;
      this.ball.lastTouchPlayerId = taker.id;
      this.ball.lastTouchPlayerName = taker.name;
    }
    this.kickoffFreezeTimer = 0.35;
  }

  private resetKickoff(kickoffTeam: TeamSide, silent: boolean): void {
    this.ball.x = 0;
    this.ball.y = BALL_RADIUS;
    this.ball.z = 0;
    this.ball.vx = 0;
    this.ball.vy = 0;
    this.ball.vz = 0;
    this.ball.spinX = 0;
    this.ball.spinY = 0;

    this.players.forEach((p) => {
      p.x = p.team === 'home' ? Math.min(-2.5, p.homeX) : Math.max(2.5, p.homeX);
      p.z = p.homeZ;
      p.vx = 0;
      p.vz = 0;
    });

    const kicker = this.players.filter((p) => p.team === kickoffTeam && p.role === 'FWD')[0]
      ?? this.players.find((p) => p.team === kickoffTeam && p.role !== 'GK');
    if (kicker) {
      kicker.x = kickoffTeam === 'home' ? -0.8 : 0.8;
      kicker.z = 0;
      this.ball.ownerId = kicker.id;
      this.ball.lastTouchTeam = kickoffTeam;
      this.ball.lastTouchPlayerId = kicker.id;
      this.ball.lastTouchPlayerName = kicker.name;
      if (kickoffTeam === this.userSide && this.mode === 'play') {
        this.controlledId = kicker.id;
      }
    }
    this.kickoffFreezeTimer = silent ? 0.45 : 1.05;
  }

  private addEvent(team: TeamSide, type: MatchEvent['type'], playerName: string, detailAr: string): void {
    const minute = clamp(Math.round((this.elapsedSeconds / this.durationSeconds) * 90), 1, 90);
    this.events.push({ minute, team, type, playerName, detailAr });
    if (this.events.length > 40) this.events.shift();
  }

  private showBanner(text: string, subtext: string, color: string, durationSec: number): void {
    this.bannerText = text;
    this.bannerSubtext = subtext;
    this.bannerColor = color;
    this.bannerTimer = durationSec;
  }

  private completeMatch(): void {
    if (this.ended) return;
    this.ended = true;
    sound.playWhistle();

    const totalPoss = Math.max(1, this.homePossTime + this.awayPossTime);
    const homePossession = clamp(Math.round((this.homePossTime / totalPoss) * 100), 28, 72);
    const awayPossession = 100 - homePossession;

    const myG = this.userSide === 'home' ? this.homeGoals : this.awayGoals;
    const oppG = this.userSide === 'home' ? this.awayGoals : this.homeGoals;
    const managerRating = Number(clamp(6.8 + (myG - oppG) * 0.85, 4.5, 9.9).toFixed(1));

    this.opts.onMatchEnd({
      homeGoals: this.homeGoals,
      awayGoals: this.awayGoals,
      stats: {
        homePossession,
        awayPossession,
        homeShots: Math.max(this.homeGoals, this.homeShots),
        awayShots: Math.max(this.awayGoals, this.awayShots),
        homeShotsOnTarget: Math.max(this.homeGoals, this.homeShotsOnTarget),
        awayShotsOnTarget: Math.max(this.awayGoals, this.awayShotsOnTarget),
        homeBigChances: Math.max(this.homeGoals, Math.round(this.homeXG * 1.4)),
        awayBigChances: Math.max(this.awayGoals, Math.round(this.awayXG * 1.4)),
        homePassAccuracy: clamp(76 + Math.round((homePossession - 45) * 0.35), 68, 94),
        awayPassAccuracy: clamp(76 + Math.round((awayPossession - 45) * 0.35), 68, 94),
        homeXG: Number(Math.max(this.homeGoals * 0.45, this.homeXG).toFixed(2)),
        awayXG: Number(Math.max(this.awayGoals * 0.45, this.awayXG).toFixed(2)),
        homeCorners: this.homeCorners,
        awayCorners: this.awayCorners,
      },
      events: this.events,
      userScorers: this.userScorers,
      scorersSummaryAr: this.scorersSummaryAr,
      managerRating,
    });
  }

  // ============================================================================
  // SMOOTH 8-CAMERA SYSTEM & VISUAL ANIMATION SYNC
  // ============================================================================

  private updateCamera(dt: number): void {
    const bx = clamp(this.ball.x, -42, 42);
    const bz = clamp(this.ball.z, -24, 24);
    const ctrl = this.players.find((p) => p.id === this.controlledId) ?? this.players[0];

    switch (this.cameraId) {
      case 'tele':
        this.desiredCamPos.set(bx * 0.85, 31, bz * 0.45 + 48);
        this.desiredCamTarget.set(bx * 0.9, 0.5, bz * 0.55);
        break;
      case 'wide':
        this.desiredCamPos.set(bx * 0.65, 36, 58);
        this.desiredCamTarget.set(bx * 0.65, 0, 0);
        break;
      case 'tactical':
        this.desiredCamPos.set(bx * 0.45, 56, 36);
        this.desiredCamTarget.set(bx * 0.45, 0, 0);
        break;
      case 'top_down':
        this.desiredCamPos.set(bx * 0.55, 68, 6);
        this.desiredCamTarget.set(bx * 0.55, 0, 0);
        break;
      case 'behind_player': {
        const backX = ctrl.team === 'home' ? -13 : 13;
        this.desiredCamPos.set(ctrl.x + backX, 6.2, ctrl.z * 0.9);
        this.desiredCamTarget.set(ctrl.x - backX * 1.4, 1.2, this.ball.z * 0.8);
        break;
      }
      case 'coach_sideline':
        this.desiredCamPos.set(bx * 0.4, 4.4, PITCH_HALF_WIDTH + 6.5);
        this.desiredCamTarget.set(bx * 0.85, 1.4, bz * 0.55);
        break;
      case 'dynamic':
        this.desiredCamPos.set(bx * 0.92, 16.5, bz * 0.65 + 28);
        this.desiredCamTarget.set(bx, 1.0, bz * 0.75);
        break;
      case 'broadcast':
      default:
        this.desiredCamPos.set(bx * 0.78, 24.5, bz * 0.4 + 41);
        this.desiredCamTarget.set(bx * 0.88, 0.8, bz * 0.52);
        break;
    }

    const damp = 1 - Math.exp(-5.2 * dt);
    this.camPos.lerp(this.desiredCamPos, damp);
    this.camTarget.lerp(this.desiredCamTarget, damp);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camTarget);
  }

  private updateVisuals(dt: number): void {
    // Ball position, rotation & dynamic shadow scale
    this.ballMesh.position.set(this.ball.x, this.ball.y, this.ball.z);
    this.ballMesh.rotation.z -= this.ball.vx * dt * 2.2;
    this.ballMesh.rotation.x += this.ball.vz * dt * 2.2;
    this.ballShadow.position.set(this.ball.x, 0.02, this.ball.z);
    const heightScale = clamp(1 - (this.ball.y - BALL_RADIUS) * 0.12, 0.4, 1.0);
    this.ballShadow.scale.set(heightScale, heightScale, 1);

    // Sync 22 composite 3D player rigs with stride, kick & GK dive animations
    for (const p of this.players) {
      const rig = this.playerRigs.get(p.id);
      if (!rig) continue;
      rig.group.position.set(p.x, 0, p.z);
      rig.group.rotation.y = -p.facing + Math.PI / 2;
      rig.ring.visible = p.id === this.controlledId && this.mode === 'play';

      const speed = Math.hypot(p.vx, p.vz);
      const stride = speed > 0.3 ? Math.sin(p.animPhase) * 0.55 : 0;
      rig.leftLeg.rotation.x = stride;
      rig.rightLeg.rotation.x = p.kickTimer > 0 ? -0.95 : -stride;
      rig.leftArm.rotation.x = -stride * 0.7;
      rig.rightArm.rotation.x = stride * 0.7;

      // GK diving tilt
      if (p.diveTimer > 0) {
        rig.group.rotation.z = p.diveDirZ * 1.15;
        rig.group.position.y = 0.55;
      } else {
        rig.group.rotation.z = 0;
        rig.group.position.y = 0;
      }
    }

    // Crowd celebration bounce on goals!
    if (this.crowdCheerTimer > 0) {
      const wave = Math.abs(Math.sin(performance.now() * 0.012)) * 0.42;
      for (let i = 0; i < this.crowdBaseMatrices.length; i++) {
        this.crowdBaseMatrices[i].decompose(this.scratchPos, this.scratchQuat, this.scratchScale);
        this.scratchPos.y += wave * (i % 3 === 0 ? 1 : 0.6);
        this.scratchMat.compose(this.scratchPos, this.scratchQuat, this.scratchScale);
        this.crowdMesh.setMatrixAt(i, this.scratchMat);
      }
      this.crowdMesh.instanceMatrix.needsUpdate = true;
    }

    // Falling rain particles
    if (this.rainPoints) {
      const posAttr = this.rainPoints.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        let y = posAttr.getY(i) - dt * 26;
        if (y < 0) y = 36;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }
  }

  private emitHud(): void {
    const ctrl = this.players.find((p) => p.id === this.controlledId) ?? this.players[0];
    const totalPoss = Math.max(1, this.homePossTime + this.awayPossTime);
    const clockMinute = clamp(Math.floor((this.elapsedSeconds / this.durationSeconds) * 90), 0, 90);

    this.opts.onHudUpdate({
      homeGoals: this.homeGoals,
      awayGoals: this.awayGoals,
      clockMinute,
      stoppageMinutes: this.stoppageMinutes,
      half: this.half,
      possessionHomePct: clamp(Math.round((this.homePossTime / totalPoss) * 100), 25, 75),
      homeShots: this.homeShots,
      awayShots: this.awayShots,
      homeShotsOnTarget: this.homeShotsOnTarget,
      awayShotsOnTarget: this.awayShotsOnTarget,
      homeXG: Number(this.homeXG.toFixed(2)),
      awayXG: Number(this.awayXG.toFixed(2)),
      homeCorners: this.homeCorners,
      awayCorners: this.awayCorners,
      controlledPlayerName: ctrl?.name ?? 'لاعب',
      controlledPlayerNumber: ctrl?.shirtNumber ?? 10,
      controlledPlayerStamina: Math.round(ctrl?.stamina ?? 90),
      shotPower: this.shotPower,
      mode: this.mode,
      camera: this.cameraId,
      weather: this.weather,
      replayActive: this.replayActive,
      bannerText: this.bannerText,
      bannerSubtext: this.bannerSubtext,
      bannerColor: this.bannerColor,
      commentaryFeed: [...this.events].slice(-5).reverse(),
      radarPlayers: this.players.map((p) => ({
        x: p.x,
        z: p.z,
        team: p.team,
        controlled: p.id === this.controlledId,
      })),
      radarBall: { x: this.ball.x, z: this.ball.z },
      subsUsed: this.subsUsed,
      maxSubs: this.maxSubs,
      activePlayerIds: this.players
        .filter((p) => p.team === this.userSide)
        .map((p) => p.id.replace(/^(home|away)-/, '')),
    });
  }

  private handleResize(): void {
    if (this.destroyed) return;
    const width = Math.max(320, this.container.clientWidth || window.innerWidth);
    const height = Math.max(240, this.container.clientHeight || window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  public dispose(): void {
    this.destroyed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    if (this.softwareTimerId !== null) clearTimeout(this.softwareTimerId);

    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    window.removeEventListener('resize', this.onResizeBound);

    const canvas = this.renderer?.domElement;
    if (canvas) {
      canvas.removeEventListener('webglcontextlost', this.onContextLostBound);
      canvas.removeEventListener('webglcontextrestored', this.onContextRestoredBound);
    }

    this.scene?.traverse((obj) => {
      if ((obj as THREE.Mesh).geometry) (obj as THREE.Mesh).geometry.dispose();
      const mat = (obj as THREE.Mesh).material;
      if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
      else if (mat) mat.dispose();
    });

    this.envRT?.dispose();
    this.pmrem?.dispose();
    this.renderer?.dispose();
    this.container.innerHTML = '';
  }
}
