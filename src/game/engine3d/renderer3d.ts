import * as THREE from 'three';
import { TacticalSetup } from '../../types/career';
import { sound } from '../sound';
import {
  CameraPreset,
  ControlAssistMode,
  DebugOverlayOptions,
  HudSnapshot3D,
  Match3DEngineConfig,
  MatchViewMode,
  PITCH_3D,
  QualityPreset,
  ReplayFrame3D,
  TouchlineShoutId,
  UnifiedMatchState,
  UserInputSnapshot,
  WeatherPreset,
} from './types';
import {
  FIXED_DT,
  applyTacticalUpdate3D,
  buildMatchCompletionPayload,
  computeOffsideLineX,
  createRng,
  createUnifiedMatchState,
  performSubstitution3D,
  stepUnifiedMatch,
  switchControlledPlayer,
  triggerTouchlineShout3D,
} from './footballSim';
import { StadiumRig, buildStadiumRig } from './stadiumBuilder';
import {
  BallRig,
  CharacterRig,
  SharedCharacterAssets,
  buildBallRig,
  buildCharacterRig,
  createSharedCharacterAssets,
} from './characterBuilder';
import { WeatherLightingRig, createWeatherAndEffectsRig } from './weatherAndEffects';
import { NavigatorRig3D, buildNavigatorRig3D } from './navigatorRig3d';
import {
  CameraNavigatorState,
  DEFAULT_CAMERA_NAVIGATOR,
  applyCameraNavigatorTransform,
  clampCameraNavigatorState,
  clampPitchPoint,
  computeWaypointSteering,
  findBestPassTarget3D,
  minimapNormToPitch,
  transformScreenInputToPitch,
} from './navigatorMath';

const _camDesired = new THREE.Vector3();
const _camTargetDesired = new THREE.Vector3();
const _camLookCurrent = new THREE.Vector3(0, 0, 0);
const _camForward = new THREE.Vector3(0, 0, -1);
const _raycaster = new THREE.Raycaster();
const _rayPointer = new THREE.Vector2();
const _rayHit = new THREE.Vector3();
const _pitchPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class FootballEngine3D {
  private container: HTMLElement;
  private config: Match3DEngineConfig;
  private isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private stadium: StadiumRig;
  private weatherRig: WeatherLightingRig;
  private sharedAssets: SharedCharacterAssets;
  private characterRigs = new Map<string, CharacterRig>();
  private ballRig: BallRig;
  private navigatorRig: NavigatorRig3D;

  // Optional 2D tactical overlay canvas & minimap canvas
  private tactical2DCanvas: HTMLCanvasElement;
  private tactical2DCtx: CanvasRenderingContext2D | null = null;
  private minimapCanvas: HTMLCanvasElement | null = null;

  // Debug 3D lines group
  private debugGroup: THREE.Group;
  private offsideHomeLine: THREE.Line;
  private offsideAwayLine: THREE.Line;
  private ballTrajLine: THREE.Line;
  private aiLines: THREE.LineSegments;

  // Unified simulation state
  public state: UnifiedMatchState;
  private rng: () => number;
  private simAccum = 0;

  // Engine runtime settings
  private viewMode: MatchViewMode;
  private cameraPreset: CameraPreset;
  private quality: QualityPreset;
  private assistMode: ControlAssistMode = 'assisted';
  private debugOpts: DebugOverlayOptions = {
    enabled: false,
    showBallTrajectory: true,
    showOffsideLines: true,
    showTacticalZones: false,
    showAIDecisions: true,
    showPassingOptions: false,
  };

  // Replay playback state
  private replayActive = false;
  private replayFrames: ReplayFrame3D[] = [];
  private replayCursor = 0;
  private replaySpeed = 0.45;

  // Lifecycle & pacing
  private paused = false;
  private destroyed = false;
  private ended = false;
  private frameId = 0;
  private isTimeoutFrame = false;
  private lastNow = 0;
  private elapsedReal = 0;
  private hudEmitAccum = 0;
  private lastHudSignature = '';
  private fpsSamples = 60;
  private frameTimeMs = 16.6;
  private staminaGhost = 1;

  // Input state (edge-triggered + held)
  private keysHeld = new Set<string>();
  private shootCharging = false;
  private shootChargeTime = 0;
  private pendingShootRelease = false;
  private pendingShootCharge = 0;
  private pendingShortPass = false;
  private pendingThroughBall = false;
  private pendingLobCross = false;
  private pendingTackle = false;
  private pendingSwitch = false;
  private pendingSkillBurst = false;

  // On-screen virtual joystick & buttons state
  private virtualMoveX = 0;
  private virtualMoveZ = 0;
  private virtualSprint = false;

  // 3D Navigator state (live aim, pass lock, click-to-move waypoint, camera orbit/zoom/pan)
  private lastAimX = 1;
  private lastAimZ = 0;
  private activePassTargetId: string | null = null;
  private pitchWaypoint: { x: number; z: number } | null = null;
  private cameraNavTarget: CameraNavigatorState = { ...DEFAULT_CAMERA_NAVIGATOR };
  private cameraNavCurrent: CameraNavigatorState = { ...DEFAULT_CAMERA_NAVIGATOR };
  private pointerDownPos = { x: 0, y: 0, button: 0 };
  private isOrbitDragging = false;
  private lastDragX = 0;

  // Cleanup handles
  private resizeObserver: ResizeObserver | null = null;
  private cleanupListeners: () => void = () => {};

  constructor(container: HTMLElement, config: Match3DEngineConfig) {
    this.container = container;
    this.config = config;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.quality = this.isSoftwareGl ? 'medium' : 'high';
    this.viewMode = config.initialViewMode ?? '3d_play';
    this.cameraPreset =
      config.mode === 'attract'
        ? 'cinematic'
        : this.viewMode === '3d_coach'
          ? 'coach'
          : 'broadcast';

    // 1. Initialize unified headless simulation state
    const seed = config.seed ?? Date.now();
    this.rng = createRng(seed);
    this.state = createUnifiedMatchState({
      homeClub: config.homeClub,
      awayClub: config.awayClub,
      userClubId: config.playerClubId,
      userSquad: config.userSquad,
      userTactics: config.userTactics,
      userAdvancedTactics: config.userAdvancedTactics,
      weather: config.weather ?? 'night',
      matchDurationSeconds: config.matchDurationSeconds ?? 120,
      seed,
    });

    // 2. Setup Three.js WebGLRenderer with ACESFilmicToneMapping & Software-WebGL guard
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: this.isSoftwareGl,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 240);
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.setAttribute('data-testid', 'pitch-canvas');
    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    // Secondary 2D tactical canvas overlay (hidden unless viewMode === '2d_tactical')
    this.tactical2DCanvas = document.createElement('canvas');
    this.tactical2DCanvas.style.position = 'absolute';
    this.tactical2DCanvas.style.inset = '0';
    this.tactical2DCanvas.style.width = '100%';
    this.tactical2DCanvas.style.height = '100%';
    this.tactical2DCanvas.style.display = 'none';
    this.tactical2DCanvas.setAttribute('data-testid', 'tactical-2d-canvas');
    container.appendChild(this.tactical2DCanvas);
    this.tactical2DCtx = this.tactical2DCanvas.getContext('2d');

    // 3. Scene & Camera
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 420);
    this.camera.position.set(0, 32, 48);
    this.camera.lookAt(0, 0, 0);

    // 4. Weather, RoomEnvironment IBL, Lighting & VFX
    this.weatherRig = createWeatherAndEffectsRig(this.scene, this.renderer, this.isSoftwareGl);

    // 5. Modular Stadium & Instanced Crowd
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.stadium = buildStadiumRig(config.homeClub, config.awayClub, maxAniso, this.quality);
    this.scene.add(this.stadium.root);
    this.weatherRig.applyWeather(this.state.weather, this.stadium.pitchMaterial);

    // 6. Articulated 3D Footballers (22 players) & Match Ball
    this.sharedAssets = createSharedCharacterAssets(maxAniso);
    const castShadows = !this.isSoftwareGl;
    for (const p of this.state.players) {
      const club = p.team === 'home' ? config.homeClub : config.awayClub;
      const rig = buildCharacterRig(p, club, this.sharedAssets, castShadows);
      this.characterRigs.set(p.id, rig);
      this.scene.add(rig.root);
    }

    this.ballRig = buildBallRig(this.sharedAssets, castShadows);
    this.scene.add(this.ballRig.mesh, this.ballRig.shadow);

    // 6b. In-World 3D Pitch Navigator Rig (aim chevron, ball/goal compass, pass target ring, waypoint beacon)
    this.navigatorRig = buildNavigatorRig3D();
    this.scene.add(this.navigatorRig.root);

    // 7. Debug 3D Visualizers (Offside lines, ball trajectory, AI target lines)
    this.debugGroup = new THREE.Group();
    this.debugGroup.visible = false;

    const mkLine = (hex: number, ptsCount: number) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ptsCount * 3), 3));
      const mat = new THREE.LineBasicMaterial({ color: hex });
      return new THREE.Line(geo, mat);
    };
    this.offsideHomeLine = mkLine(0x38bdf8, 2);
    this.offsideAwayLine = mkLine(0xf43f5e, 2);
    this.ballTrajLine = mkLine(0xfacc15, 18);

    const aiGeo = new THREE.BufferGeometry();
    aiGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(22 * 2 * 3), 3));
    this.aiLines = new THREE.LineSegments(
      aiGeo,
      new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.7 })
    );

    this.debugGroup.add(this.offsideHomeLine, this.offsideAwayLine, this.ballTrajLine, this.aiLines);
    this.scene.add(this.debugGroup);

    // Pre-warm shaders on GPU (skip on software WebGL per threejs skill)
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.syncVisualsFromState(0.016);
    this.setupResizeAndListeners();
    this.emitHud(true);
  }

  public attachMinimapCanvas(canvas: HTMLCanvasElement | null): void {
    this.minimapCanvas = canvas;
    if (canvas) {
      this.renderMinimap();
    }
  }

  private setupResizeAndListeners(): void {
    const onResize = () => {
      if (this.destroyed) return;
      const w = Math.max(this.container.clientWidth, 320);
      const h = Math.max(this.container.clientHeight, 240);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.tactical2DCanvas.width = w;
      this.tactical2DCanvas.height = h;
      this.renderFrame();
    };

    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(onResize);
      this.resizeObserver.observe(this.container);
    }
    window.addEventListener('resize', onResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if (this.config.mode !== 'playable' || this.paused || this.ended) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      const code = e.code;
      if (
        code === 'Space' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'Tab'
      ) {
        e.preventDefault();
      }
      if (!this.keysHeld.has(code)) {
        if (code === 'Space' || code === 'KeyJ') {
          this.shootCharging = true;
          this.shootChargeTime = 0;
        }
        if (code === 'KeyE' || code === 'KeyK') {
          this.pendingShortPass = true;
        }
        if (code === 'KeyR' || code === 'KeyI') {
          this.pendingThroughBall = true;
        }
        if (code === 'KeyC' || code === 'KeyL') {
          this.pendingLobCross = true;
        }
        if (code === 'KeyX') {
          this.pendingTackle = true;
        }
        if (code === 'KeyQ' || code === 'Tab') {
          this.pendingSwitch = true;
        }
        if (code === 'KeyV') {
          this.pendingSkillBurst = true;
        }
        if (code === 'BracketLeft') {
          this.nudgeCameraNavigator(-12, 0);
        }
        if (code === 'BracketRight') {
          this.nudgeCameraNavigator(12, 0);
        }
        if (code === 'Minus') {
          this.nudgeCameraNavigator(0, 0.1);
        }
        if (code === 'Equal') {
          this.nudgeCameraNavigator(0, -0.1);
        }
        if (code === 'Home') {
          this.resetCameraNavigator();
        }
      }
      this.keysHeld.add(code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      this.keysHeld.delete(code);
      if ((code === 'Space' || code === 'KeyJ') && this.shootCharging) {
        this.shootCharging = false;
        this.pendingShootRelease = true;
        this.pendingShootCharge = Math.min(1, Math.max(0.18, this.shootChargeTime / 0.65));
        this.shootChargeTime = 0;
      }
    };

    const onCanvasPointerDown = (e: PointerEvent) => {
      if (this.config.mode !== 'playable' || this.paused || this.ended || this.viewMode === '2d_tactical') return;
      this.pointerDownPos = { x: e.clientX, y: e.clientY, button: e.button };
      if (e.button === 2 || e.button === 1 || (e.button === 0 && e.shiftKey)) {
        this.isOrbitDragging = true;
        this.lastDragX = e.clientX;
      }
    };

    const onCanvasPointerMove = (e: PointerEvent) => {
      if (!this.isOrbitDragging) return;
      const dx = e.clientX - this.lastDragX;
      this.lastDragX = e.clientX;
      if (Math.abs(dx) > 0.2) {
        this.nudgeCameraNavigator(dx * 0.28, 0);
      }
    };

    const onCanvasPointerUp = (e: PointerEvent) => {
      const wasOrbiting = this.isOrbitDragging;
      this.isOrbitDragging = false;
      if (wasOrbiting || e.button !== 0) return;
      if (this.config.mode !== 'playable' || this.paused || this.ended || this.viewMode === '2d_tactical') return;

      const moved = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
      if (moved > 9) return;

      const rect = this.renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      _rayPointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _rayPointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_rayPointer, this.camera);
      if (_raycaster.ray.intersectPlane(_pitchPlane, _rayHit)) {
        const clamped = clampPitchPoint(_rayHit.x, _rayHit.z, 1.2);
        if (this.viewMode === '3d_coach') {
          this.cameraNavTarget = clampCameraNavigatorState(
            { panX: clamped.x * 0.35, panZ: clamped.z * 0.35 },
            this.cameraNavTarget
          );
          this.emitHud(true);
        } else {
          this.setPitchWaypoint(clamped.x, clamped.z);
        }
      }
    };

    const onCanvasWheel = (e: WheelEvent) => {
      if (this.config.mode !== 'playable' || this.paused || this.ended || this.viewMode === '2d_tactical') return;
      e.preventDefault();
      this.nudgeCameraNavigator(0, e.deltaY > 0 ? 0.06 : -0.06);
    };

    const onContextMenu = (e: MouseEvent) => {
      if (this.config.mode === 'playable') e.preventDefault();
    };

    const onBlur = () => this.clearInputs();
    const onVis = () => {
      if (document.hidden) this.clearInputs();
    };

    const onContextLost = (ev: Event) => {
      ev.preventDefault();
      this.setViewMode('2d_tactical');
    };
    const onContextRestored = () => {
      if (!this.destroyed) {
        this.setViewMode('3d_play');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVis);
    this.renderer.domElement.addEventListener('pointerdown', onCanvasPointerDown);
    window.addEventListener('pointermove', onCanvasPointerMove);
    window.addEventListener('pointerup', onCanvasPointerUp);
    this.renderer.domElement.addEventListener('wheel', onCanvasWheel, { passive: false });
    this.renderer.domElement.addEventListener('contextmenu', onContextMenu);
    this.renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    this.cleanupListeners = () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVis);
      this.renderer.domElement.removeEventListener('pointerdown', onCanvasPointerDown);
      window.removeEventListener('pointermove', onCanvasPointerMove);
      window.removeEventListener('pointerup', onCanvasPointerUp);
      this.renderer.domElement.removeEventListener('wheel', onCanvasWheel);
      this.renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      this.renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      this.renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      this.resizeObserver?.disconnect();
    };
  }

  public clearInputs(): void {
    this.keysHeld.clear();
    this.virtualMoveX = 0;
    this.virtualMoveZ = 0;
    this.virtualSprint = false;
    this.shootCharging = false;
    this.shootChargeTime = 0;
    this.pendingShootRelease = false;
    this.pendingShortPass = false;
    this.pendingThroughBall = false;
    this.pendingLobCross = false;
    this.pendingTackle = false;
    this.pendingSwitch = false;
    this.pendingSkillBurst = false;
    this.isOrbitDragging = false;
  }

  // ===== Public Control APIs for Match HUD & Coach Mode =====

  public setViewMode(mode: MatchViewMode): void {
    this.viewMode = mode;
    if (mode === '2d_tactical') {
      this.tactical2DCanvas.style.display = 'block';
      const w = Math.max(this.container.clientWidth, 320);
      const h = Math.max(this.container.clientHeight, 240);
      this.tactical2DCanvas.width = w;
      this.tactical2DCanvas.height = h;
    } else {
      this.tactical2DCanvas.style.display = 'none';
      if (mode === '3d_coach') {
        this.cameraPreset = 'coach';
      } else if (this.cameraPreset === 'coach') {
        this.cameraPreset = 'broadcast';
      }
    }
    this.emitHud(true);
  }

  public setCameraPreset(preset: CameraPreset): void {
    this.cameraPreset = preset;
    if (this.viewMode === '2d_tactical') {
      this.setViewMode('3d_play');
    }
    this.emitHud(true);
  }

  public setWeather(weather: WeatherPreset): void {
    this.state.weather = weather;
    this.weatherRig.applyWeather(weather, this.stadium.pitchMaterial);
    this.emitHud(true);
  }

  public setQuality(quality: QualityPreset): void {
    this.quality = quality;
    const dpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const scaleMap: Record<QualityPreset, number> = {
      ultra_low: 0.65,
      low: 0.8,
      medium: 1.0,
      high: Math.min(dpr, 1.5),
      ultra: dpr,
    };
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : scaleMap[quality]);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && quality !== 'ultra_low' && quality !== 'low';
    this.weatherRig.keyLight.castShadow = this.renderer.shadowMap.enabled;

    const crowdMap: Record<QualityPreset, number> = {
      ultra_low: 0.25,
      low: 0.45,
      medium: 0.7,
      high: 0.9,
      ultra: 1.0,
    };
    this.stadium.setCrowdVisibilityRatio(crowdMap[quality]);
    this.weatherRig.setEffectsEnabled(quality !== 'ultra_low');
    this.emitHud(true);
  }

  public setAssistMode(mode: ControlAssistMode): void {
    this.assistMode = mode;
    this.emitHud(true);
  }

  public setDebugOptions(patch: Partial<DebugOverlayOptions>): void {
    this.debugOpts = { ...this.debugOpts, ...patch };
    this.debugGroup.visible = this.debugOpts.enabled;
    this.emitHud(true);
  }

  public updateUserTactics(patch: Partial<TacticalSetup>): void {
    applyTacticalUpdate3D(this.state, this.state.userTeam, patch);
    this.emitHud(true);
  }

  public triggerShout(shout: TouchlineShoutId): void {
    triggerTouchlineShout3D(this.state, shout);
    this.emitHud(true);
  }

  public makeSubstitution(outPlayerId: string, benchSubId: string): boolean {
    const ok = performSubstitution3D(this.state, outPlayerId, benchSubId);
    if (ok) this.emitHud(true);
    return ok;
  }

  public switchPlayerNow(): void {
    switchControlledPlayer(this.state, this.lastAimX, this.lastAimZ);
    this.emitHud(true);
  }

  // ===== Virtual Controller & 3D Navigator Public APIs =====

  public setVirtualMove(x: number, z: number): void {
    this.virtualMoveX = Math.max(-1, Math.min(1, x));
    this.virtualMoveZ = Math.max(-1, Math.min(1, z));
    if (Math.hypot(this.virtualMoveX, this.virtualMoveZ) > 0.14 && this.pitchWaypoint) {
      this.pitchWaypoint = null;
      this.emitHud(true);
    }
  }

  public setVirtualSprint(active: boolean): void {
    this.virtualSprint = active;
  }

  public startVirtualShoot(): void {
    if (this.config.mode !== 'playable' || this.paused || this.ended) return;
    this.shootCharging = true;
    this.shootChargeTime = 0;
  }

  public releaseVirtualShoot(): void {
    if (!this.shootCharging) return;
    this.shootCharging = false;
    this.pendingShootRelease = true;
    this.pendingShootCharge = Math.min(1, Math.max(0.24, this.shootChargeTime / 0.65));
    this.shootChargeTime = 0;
  }

  public triggerVirtualAction(
    action: 'pass' | 'through' | 'cross' | 'tackle' | 'switch' | 'skill'
  ): void {
    if (this.config.mode !== 'playable' || this.paused || this.ended) return;
    if (action === 'pass') this.pendingShortPass = true;
    else if (action === 'through') this.pendingThroughBall = true;
    else if (action === 'cross') this.pendingLobCross = true;
    else if (action === 'tackle') this.pendingTackle = true;
    else if (action === 'switch') this.pendingSwitch = true;
    else if (action === 'skill') this.pendingSkillBurst = true;
  }

  public setPitchWaypoint(x: number, z: number): void {
    this.pitchWaypoint = clampPitchPoint(x, z, 1.2);
    this.emitHud(true);
  }

  public clearPitchWaypoint(): void {
    if (!this.pitchWaypoint) return;
    this.pitchWaypoint = null;
    this.emitHud(true);
  }

  public nudgeCameraNavigator(orbitDeltaDeg: number, zoomDelta: number): void {
    this.cameraNavTarget = clampCameraNavigatorState(
      {
        orbitDeg: this.cameraNavTarget.orbitDeg + orbitDeltaDeg,
        zoom: this.cameraNavTarget.zoom + zoomDelta,
      },
      this.cameraNavTarget
    );
    this.emitHud(true);
  }

  public panCameraNavigator(panDeltaX: number, panDeltaZ: number): void {
    this.cameraNavTarget = clampCameraNavigatorState(
      {
        panX: this.cameraNavTarget.panX + panDeltaX,
        panZ: this.cameraNavTarget.panZ + panDeltaZ,
      },
      this.cameraNavTarget
    );
    this.emitHud(true);
  }

  public resetCameraNavigator(): void {
    this.cameraNavTarget = { ...DEFAULT_CAMERA_NAVIGATOR };
    this.pitchWaypoint = null;
    this.emitHud(true);
  }

  public handleMinimapClick(normX: number, normZ: number): void {
    if (this.config.mode !== 'playable' || this.paused || this.ended) return;
    const worldPt = minimapNormToPitch(normX, normZ);
    if (this.viewMode === '3d_coach') {
      this.cameraNavTarget = clampCameraNavigatorState(
        { panX: worldPt.x * 0.4, panZ: worldPt.z * 0.4 },
        this.cameraNavTarget
      );
      this.emitHud(true);
    } else {
      this.setPitchWaypoint(worldPt.x, worldPt.z);
    }
  }

  public startInstantReplay(useLastGoal = false): void {
    const source =
      useLastGoal && this.state.lastGoalReplay && this.state.lastGoalReplay.length > 5
        ? this.state.lastGoalReplay
        : this.state.replayBuffer;
    if (source.length < 4) return;
    this.replayFrames = source.map((f) => ({
      ...f,
      players: f.players.map((pl) => ({ ...pl })),
    }));
    this.replayCursor = 0;
    this.replayActive = true;
    this.emitHud(true);
  }

  public stopReplay(): void {
    this.replayActive = false;
    this.emitHud(true);
  }

  public setReplaySpeed(speed: number): void {
    this.replaySpeed = speed;
    this.emitHud(true);
  }

  public stepSingleFrame(): void {
    if (!this.paused || this.ended) return;
    stepUnifiedMatch(this.state, null, FIXED_DT, this.rng, this.viewMode === '3d_coach');
    this.syncVisualsFromState(FIXED_DT);
    this.renderFrame();
    this.emitHud(true);
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.clearInputs();
      this.cancelScheduledFrame();
      this.renderFrame();
    } else if (!this.ended && !this.destroyed) {
      this.lastNow = performance.now();
      this.scheduleNextFrame();
    }
  }

  public finishImmediately(): void {
    if (this.ended) return;
    this.replayActive = false;
    // Fast-forward remaining simulation deterministically so stats are 100% genuine
    let guard = 0;
    while (this.state.phase !== 'fulltime' && guard < 3600) {
      stepUnifiedMatch(this.state, null, 1 / 25, this.rng, true);
      this.state.soundQueue.length = 0;
      this.state.particleQueue.length = 0;
      guard++;
    }
    this.completeMatch();
  }

  public start(): void {
    if (this.destroyed || this.ended) return;
    this.lastNow = performance.now();
    this.scheduleNextFrame();
  }

  private cancelScheduledFrame(): void {
    if (this.frameId) {
      if (this.isTimeoutFrame) {
        window.clearTimeout(this.frameId);
      } else {
        cancelAnimationFrame(this.frameId);
      }
      this.frameId = 0;
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.destroyed || this.paused || this.ended) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          this.isTimeoutFrame = true;
          this.frameId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          this.isTimeoutFrame = true;
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.isTimeoutFrame = true;
      this.frameId = window.setTimeout(poll, 6);
    } else {
      this.isTimeoutFrame = true;
      this.frameId = window.setTimeout(cb, 90);
    }
  }

  private scheduleNextFrame(): void {
    if (this.destroyed || this.paused || this.ended) return;
    if (this.isSoftwareGl && this.viewMode !== '2d_tactical') {
      this.afterDraw(() => this.tickLoop(performance.now()));
    } else {
      this.isTimeoutFrame = false;
      this.frameId = requestAnimationFrame((now) => this.tickLoop(now));
    }
  }

  private pollUserInput(): UserInputSnapshot {
    let rawScreenX = 0;
    let rawScreenZ = 0;
    if (this.keysHeld.has('ArrowUp') || this.keysHeld.has('KeyW') || this.keysHeld.has('KeyZ')) rawScreenZ -= 1;
    if (this.keysHeld.has('ArrowDown') || this.keysHeld.has('KeyS')) rawScreenZ += 1;
    if (this.keysHeld.has('ArrowLeft') || this.keysHeld.has('KeyA')) rawScreenX -= 1;
    if (this.keysHeld.has('ArrowRight') || this.keysHeld.has('KeyD')) rawScreenX += 1;

    // Combine with on-screen virtual joystick analog input
    if (Math.hypot(this.virtualMoveX, this.virtualMoveZ) > 0.08) {
      rawScreenX = this.virtualMoveX;
      rawScreenZ = this.virtualMoveZ;
    }

    // Poll Gamepad if connected
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    const gp = pads[0];
    let gpSprint = false;
    if (gp) {
      if (Math.abs(gp.axes[0]) > 0.18 || Math.abs(gp.axes[1]) > 0.18) {
        rawScreenX = gp.axes[0];
        rawScreenZ = gp.axes[1];
      }
      if (gp.buttons[0]?.pressed) this.pendingShortPass = true;
      if (gp.buttons[1]?.pressed) {
        this.pendingShootRelease = true;
        this.pendingShootCharge = 0.72;
      }
      if (gp.buttons[2]?.pressed) this.pendingLobCross = true;
      if (gp.buttons[3]?.pressed) this.pendingThroughBall = true;
      if (gp.buttons[5]?.pressed || gp.buttons[7]?.pressed) gpSprint = true;
    }

    // Project screen movement vector relative to the live 3D camera forward direction!
    let camFx = 0;
    let camFz = -1;
    if (this.viewMode !== '2d_tactical') {
      this.camera.getWorldDirection(_camForward);
      if (Math.hypot(_camForward.x, _camForward.z) > 0.05) {
        camFx = _camForward.x;
        camFz = _camForward.z;
      }
    }

    const pitchVec = transformScreenInputToPitch(rawScreenX, rawScreenZ, camFx, camFz);
    let moveX = pitchVec.x;
    let moveZ = pitchVec.z;
    let sprint =
      this.keysHeld.has('ShiftLeft') ||
      this.keysHeld.has('ShiftRight') ||
      this.virtualSprint ||
      gpSprint;

    if (pitchVec.magnitude > 0.12) {
      // Manual movement immediately overrides any click-to-move 3D waypoint
      if (this.pitchWaypoint) {
        this.pitchWaypoint = null;
      }
      this.lastAimX = moveX / pitchVec.magnitude;
      this.lastAimZ = moveZ / pitchVec.magnitude;
    } else if (this.pitchWaypoint) {
      const ctrl = this.state.players.find((p) => p.team === this.state.userTeam && p.isControlled);
      if (ctrl) {
        const steer = computeWaypointSteering(
          ctrl.x,
          ctrl.z,
          this.pitchWaypoint.x,
          this.pitchWaypoint.z
        );
        if (steer.arrived) {
          this.pitchWaypoint = null;
        } else {
          moveX = steer.moveX;
          moveZ = steer.moveZ;
          sprint = sprint || steer.sprint;
          const mLen = Math.hypot(moveX, moveZ) || 1;
          this.lastAimX = moveX / mLen;
          this.lastAimZ = moveZ / mLen;
        }
      }
    }

    const snap: UserInputSnapshot = {
      moveX,
      moveZ,
      sprint,
      shootCharge: this.shootCharging ? Math.min(1, this.shootChargeTime / 0.65) : 0,
      shootReleased: this.pendingShootRelease,
      shootChargeOnRelease: this.pendingShootCharge,
      finesseModifier: this.keysHeld.has('KeyF'),
      shortPassPressed: this.pendingShortPass,
      throughBallPressed: this.pendingThroughBall,
      lobCrossPressed: this.pendingLobCross,
      tacklePressed: this.pendingTackle,
      switchPlayerPressed: this.pendingSwitch,
      skillBurstPressed: this.pendingSkillBurst,
      assistMode: this.assistMode,
    };

    // Consume single-frame edge triggers
    this.pendingShootRelease = false;
    this.pendingShortPass = false;
    this.pendingThroughBall = false;
    this.pendingLobCross = false;
    this.pendingTackle = false;
    this.pendingSwitch = false;
    this.pendingSkillBurst = false;
    return snap;
  }

  private tickLoop(now: number): void {
    if (this.destroyed || this.paused || this.ended) return;

    const rawDt = (now - this.lastNow) / 1000;
    this.lastNow = now;
    const dt = Math.min(Math.max(rawDt, 0.004), 0.05);
    this.elapsedReal += dt;

    // Smooth FPS / frame time telemetry
    this.frameTimeMs = this.frameTimeMs * 0.88 + rawDt * 1000 * 0.12;
    this.fpsSamples = this.fpsSamples * 0.88 + (1 / Math.max(0.001, rawDt)) * 0.12;

    if (this.shootCharging) {
      this.shootChargeTime = Math.min(0.7, this.shootChargeTime + dt);
    }

    if (this.replayActive && this.replayFrames.length > 0) {
      // Advance slow-mo replay playback
      this.replayCursor += dt * 15 * this.replaySpeed;
      if (this.replayCursor >= this.replayFrames.length - 1) {
        this.replayCursor = 0; // loop cleanly until user exits
      }
      this.syncVisualsFromReplay(this.replayFrames[Math.floor(this.replayCursor)], dt);
    } else {
      // Fixed-timestep physics accumulator (60Hz)
      const isAttract = this.config.mode === 'attract';
      const aiControls = isAttract || this.viewMode === '3d_coach';
      const input = !aiControls ? this.pollUserInput() : null;

      this.simAccum = Math.min(this.simAccum + dt, FIXED_DT * 4);
      while (this.simAccum >= FIXED_DT) {
        stepUnifiedMatch(this.state, input, FIXED_DT, this.rng, aiControls);
        this.simAccum -= FIXED_DT;
        // Attract mode loops seamlessly without ending
        if (isAttract && this.state.phase === 'fulltime') {
          this.state.elapsedSeconds = 0;
          this.state.half = 1;
          this.state.phase = 'live';
        }
      }

      // Drain audio & VFX queues
      this.drainAudioAndParticles(isAttract);

      if (!isAttract && this.state.phase === 'fulltime') {
        this.completeMatch();
        return;
      }

      this.syncVisualsFromState(dt);
    }

    // Render either 3D WebGL scene or 2D tactical radar
    this.renderFrame();

    // Update Minimap canvas & stamina bar directly (no 60Hz React state updates!)
    this.renderMinimap();
    this.emitStaminaDirect(dt);

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.14) {
      this.hudEmitAccum = 0;
      this.emitHud(false);
    }

    this.scheduleNextFrame();
  }

  private drainAudioAndParticles(isAttract: boolean): void {
    while (this.state.soundQueue.length > 0) {
      const ev = this.state.soundQueue.shift()!;
      if (isAttract) continue;
      const pan = Math.max(-0.85, Math.min(0.85, (ev.x - this.camera.position.x) / 48));
      if (ev.kind === 'kick') sound.playKick(ev.intensity, pan);
      else if (ev.kind === 'pass') sound.playPass(pan);
      else if (ev.kind === 'tackle') sound.playTackle(pan);
      else if (ev.kind === 'post') sound.playPostClang(pan);
      else if (ev.kind === 'whistle_short') sound.playWhistle(false);
      else if (ev.kind === 'whistle_long') sound.playWhistle(true);
      else if (ev.kind === 'goal_roar') sound.playGoalRoar();
      else if (ev.kind === 'net') sound.playNetSwish(pan);
      else if (ev.kind === 'crowd_oooh') sound.playCrowdOooh(pan);
      else if (ev.kind === 'save') sound.playKick(0.55, pan);
    }

    while (this.state.particleQueue.length > 0) {
      const pEv = this.state.particleQueue.shift()!;
      this.weatherRig.spawnParticles(pEv);
    }
  }

  private syncVisualsFromState(dt: number): void {
    const active=new Set(this.state.players.map(p=>p.id));
    for(const [id,rig] of this.characterRigs)rig.root.visible=active.has(id);
    const charge = this.shootCharging ? Math.min(1, this.shootChargeTime / 0.65) : 0;
    for (const p of this.state.players) {
      const rig = this.characterRigs.get(p.id);
      if (!rig) continue;
      rig.applyState(
        p.x,
        p.y,
        p.z,
        p.facingAngle,
        p.animState,
        p.stridePhase,
        p.diveDirZ,
        this.config.mode === 'playable' && this.viewMode === '3d_play' && p.isControlled,
        p.isControlled ? charge : 0,
        this.elapsedReal
      );
    }

    this.ballRig.update(
      this.state.ball.x,
      this.state.ball.y,
      this.state.ball.z,
      this.state.ball.vx,
      this.state.ball.vz,
      dt
    );

    const ctrl = this.state.players.find((p) => p.team === this.state.userTeam && p.isControlled) ?? null;
    const isPlayable3D = this.config.mode === 'playable' && this.viewMode === '3d_play';
    const isCarrier = Boolean(ctrl && this.state.ball.ownerId === ctrl.id);
    const ballOwner = this.state.players.find((p) => p.id === this.state.ball.ownerId) ?? null;
    const teamHasPossession = ballOwner?.team === this.state.userTeam;

    const passTarget =
      isPlayable3D && ctrl && isCarrier
        ? findBestPassTarget3D(
            this.state.players,
            ctrl,
            this.lastAimX,
            this.lastAimZ,
            this.assistMode,
            false
          )
        : null;
    this.activePassTargetId = passTarget?.id ?? null;

    this.navigatorRig.update({
      visible: isPlayable3D && !this.replayActive,
      controlled: ctrl,
      ballX: this.state.ball.x,
      ballZ: this.state.ball.z,
      aimX: this.lastAimX,
      aimZ: this.lastAimZ,
      isCarrier,
      teamHasPossession,
      isSprinting: Boolean(ctrl && ctrl.animState === 'sprint'),
      chargeRatio: charge,
      passTarget,
      waypoint: this.pitchWaypoint,
      elapsed: this.elapsedReal,
    });

    const isNight = this.state.weather === 'night' || this.state.weather === 'sunset';
    this.stadium.update(
      dt,
      this.elapsedReal,
      this.state.crowdExcitement,
      this.state.netRippleSide,
      this.state.netRippleTimer,
      isNight
    );
    this.weatherRig.update(dt, this.camera.position);
    this.updateCameraRig(dt, this.state.ball.x, this.state.ball.y, this.state.ball.z, this.state.ball.vx, this.state.ball.vz);

    if (this.debugOpts.enabled) {
      this.updateDebugVisuals();
    }
  }

  private syncVisualsFromReplay(frame: ReplayFrame3D, dt: number): void {
    const active=new Set(frame.players.map(p=>p.id));
    for(const [id,rig] of this.characterRigs)rig.root.visible=active.has(id);
    for (const fp of frame.players) {
      const rig = this.characterRigs.get(fp.id);
      if (!rig) continue;
      rig.applyState(
        fp.x,
        fp.y,
        fp.z,
        fp.facingAngle,
        fp.animState,
        fp.stridePhase,
        fp.diveDirZ,
        false,
        0,
        this.elapsedReal
      );
    }
    this.ballRig.update(frame.ballX, frame.ballY, frame.ballZ, frame.ballVx, frame.ballVz, dt);
    this.weatherRig.update(dt, this.camera.position);
    this.updateCameraRig(dt, frame.ballX, frame.ballY, frame.ballZ, frame.ballVx, frame.ballVz);
  }

  private updateCameraRig(
    dt: number,
    bx: number,
    by: number,
    bz: number,
    bvx: number,
    bvz: number
  ): void {
    // Attract Mode: sweeping cinematic stadium flyover showing the full PBR arena & floodlights
    if (this.config.mode === 'attract') {
      const t = this.elapsedReal * 0.16;
      const radiusX = 56;
      const radiusZ = 42;
      _camDesired.set(Math.cos(t) * radiusX, 24 + Math.sin(t * 0.7) * 5, Math.sin(t) * radiusZ);
      _camTargetDesired.set(bx * 0.35, 1.5, bz * 0.35);
      const dFactor = 1 - Math.exp(-3.2 * dt);
      this.camera.position.lerp(_camDesired, dFactor);
      _camLookCurrent.lerp(_camTargetDesired, dFactor);
      this.camera.lookAt(_camLookCurrent);
      return;
    }

    const leadX = bx + Math.max(-9, Math.min(9, bvx * 0.32));
    const leadZ = bz + Math.max(-5, Math.min(5, bvz * 0.25));
    const ctrl = this.state.players.find((p) => p.team === this.state.userTeam && p.isControlled);

    switch (this.cameraPreset) {
      case 'broadcast':
        _camDesired.set(leadX * 0.72, 24.5, 42 + leadZ * 0.36);
        _camTargetDesired.set(leadX * 0.85, 0.8, leadZ * 0.65);
        break;
      case 'dynamic':
        _camDesired.set(leadX * 0.86, 15.5, 29 + leadZ * 0.45);
        _camTargetDesired.set(leadX, 1.0, leadZ * 0.85);
        break;
      case 'tele':
        _camDesired.set(leadX * 0.68, 30, 50 + leadZ * 0.28);
        _camTargetDesired.set(leadX * 0.82, 0.5, leadZ * 0.6);
        break;
      case 'wide':
        _camDesired.set(leadX * 0.45, 36, 56);
        _camTargetDesired.set(leadX * 0.55, 0, 0);
        break;
      case 'tactical':
        _camDesired.set(leadX * 0.25, 62, 34);
        _camTargetDesired.set(leadX * 0.3, 0, 0);
        break;
      case 'top_down':
        _camDesired.set(leadX * 0.2, 78, 3);
        _camTargetDesired.set(leadX * 0.2, 0, 0);
        break;
      case 'behind_player': {
        const px = ctrl ? ctrl.x : bx;
        const pz = ctrl ? ctrl.z : bz;
        const dir = this.state.userTeam === 'home' ? 1 : -1;
        _camDesired.set(px - dir * 13.5, 7.2, pz * 0.88 + 4.5);
        _camTargetDesired.set(px + dir * 12, 1.2, pz * 0.75);
        break;
      }
      case 'coach':
        // Authentic Technical Area / Touchline Dugout View!
        _camDesired.set(-10 + leadX * 0.14, 3.6, PITCH_3D.halfWidth + 2.8);
        _camTargetDesired.set(leadX * 0.82, 1.3, leadZ * 0.65);
        break;
      case 'goalkeeper': {
        const gk = this.state.players.find((p) => p.team === this.state.userTeam && p.role === 'GK');
        const dir = this.state.userTeam === 'home' ? 1 : -1;
        _camDesired.set((gk?.x ?? -dir * 49) - dir * 7, 5.5, (gk?.z ?? 0) * 0.7);
        _camTargetDesired.set(bx, 1.1, bz);
        break;
      }
      case 'cinematic': {
        const angle = this.elapsedReal * 0.45;
        _camDesired.set(bx + Math.cos(angle) * 20, 10 + Math.sin(angle * 0.7) * 2, bz + Math.sin(angle) * 20);
        _camTargetDesired.set(bx, Math.max(1.0, by), bz);
        break;
      }
    }

    // Smoothly damp 3D Camera Navigator orbit / zoom / pan offsets
    const navDamp = 1 - Math.exp(-8.0 * dt);
    this.cameraNavCurrent.orbitDeg += (this.cameraNavTarget.orbitDeg - this.cameraNavCurrent.orbitDeg) * navDamp;
    this.cameraNavCurrent.zoom += (this.cameraNavTarget.zoom - this.cameraNavCurrent.zoom) * navDamp;
    this.cameraNavCurrent.panX += (this.cameraNavTarget.panX - this.cameraNavCurrent.panX) * navDamp;
    this.cameraNavCurrent.panZ += (this.cameraNavTarget.panZ - this.cameraNavCurrent.panZ) * navDamp;

    const navTransformed = applyCameraNavigatorTransform(
      _camDesired.x,
      _camDesired.y,
      _camDesired.z,
      _camTargetDesired.x,
      _camTargetDesired.y,
      _camTargetDesired.z,
      this.cameraNavCurrent
    );
    _camDesired.set(navTransformed.camX, navTransformed.camY, navTransformed.camZ);
    _camTargetDesired.set(navTransformed.targetX, navTransformed.targetY, navTransformed.targetZ);

    const dampK = 1 - Math.exp(-5.4 * dt);
    this.camera.position.lerp(_camDesired, dampK);
    _camLookCurrent.lerp(_camTargetDesired, dampK);

    // Subtle trauma camera shake on shots/posts/goals
    const shake = this.state.trauma * this.state.trauma * 0.65;
    if (shake > 0.01) {
      this.camera.position.x += (Math.random() - 0.5) * shake;
      this.camera.position.y += (Math.random() - 0.5) * shake;
    }
    this.camera.lookAt(_camLookCurrent);
  }

  private updateDebugVisuals(): void {
    // 1. Offside lines
    this.offsideHomeLine.visible = this.debugOpts.showOffsideLines;
    this.offsideAwayLine.visible = this.debugOpts.showOffsideLines;
    if (this.debugOpts.showOffsideLines) {
      const hx = computeOffsideLineX(this.state, 'home');
      const hPos = this.offsideHomeLine.geometry.attributes.position as THREE.BufferAttribute;
      hPos.setXYZ(0, hx, 0.09, -PITCH_3D.halfWidth);
      hPos.setXYZ(1, hx, 0.09, PITCH_3D.halfWidth);
      hPos.needsUpdate = true;

      const ax = computeOffsideLineX(this.state, 'away');
      const aPos = this.offsideAwayLine.geometry.attributes.position as THREE.BufferAttribute;
      aPos.setXYZ(0, ax, 0.09, -PITCH_3D.halfWidth);
      aPos.setXYZ(1, ax, 0.09, PITCH_3D.halfWidth);
      aPos.needsUpdate = true;
    }

    // 2. Ball Trajectory Arc prediction (1.5s ahead)
    this.ballTrajLine.visible = this.debugOpts.showBallTrajectory;
    if (this.debugOpts.showBallTrajectory) {
      const bPos = this.ballTrajLine.geometry.attributes.position as THREE.BufferAttribute;
      let px = this.state.ball.x;
      let py = this.state.ball.y;
      let pz = this.state.ball.z;
      let vx = this.state.ball.vx;
      let vy = this.state.ball.vy;
      let vz = this.state.ball.vz;
      for (let i = 0; i < 18; i++) {
        bPos.setXYZ(i, px, Math.max(0.12, py), pz);
        const step = 0.08;
        px += vx * step;
        pz += vz * step;
        vy -= 9.81 * step;
        py += vy * step;
        if (py < 0.22) {
          py = 0.22;
          vy = -vy * 0.55;
        }
      }
      bPos.needsUpdate = true;
    }

    // 3. AI Target decision vectors
    this.aiLines.visible = this.debugOpts.showAIDecisions;
    if (this.debugOpts.showAIDecisions) {
      const pos = this.aiLines.geometry.attributes.position as THREE.BufferAttribute;
      this.state.players.forEach((p, idx) => {
        pos.setXYZ(idx * 2, p.x, 0.2, p.z);
        pos.setXYZ(idx * 2 + 1, p.aiTargetX, 0.2, p.aiTargetZ);
      });
      pos.needsUpdate = true;
    }
  }

  private renderFrame(): void {
    if (this.viewMode === '2d_tactical') {
      this.renderTactical2D();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  private renderTactical2D(): void {
    const ctx = this.tactical2DCtx;
    if (!ctx) return;
    const w = this.tactical2DCanvas.width;
    const h = this.tactical2DCanvas.height;

    ctx.fillStyle = '#07130D';
    ctx.fillRect(0, 0, w, h);

    const padX = Math.max(48, w * 0.08);
    const padY = Math.max(88, h * 0.14);
    const pitchW = w - padX * 2;
    const pitchH = Math.min(h - padY * 2, pitchW * (PITCH_3D.width / PITCH_3D.length));
    const left = (w - pitchW) / 2;
    const top = (h - pitchH) / 2;

    // Mowed 2D turf stripes
    const stripes = 14;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#1A5E31' : '#1F6D39';
      ctx.fillRect(left + (i * pitchW) / stripes, top, pitchW / stripes + 1, pitchH);
    }

    // Pitch chalk lines
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.strokeRect(left, top, pitchW, pitchH);
    ctx.beginPath();
    ctx.moveTo(left + pitchW / 2, top);
    ctx.lineTo(left + pitchW / 2, top + pitchH);
    ctx.stroke();

    const toScreenX = (mx: number) => left + ((mx + PITCH_3D.halfLength) / PITCH_3D.length) * pitchW;
    const toScreenY = (mz: number) => top + ((mz + PITCH_3D.halfWidth) / PITCH_3D.width) * pitchH;

    // Center circle
    ctx.beginPath();
    ctx.arc(left + pitchW / 2, top + pitchH / 2, (9.15 / PITCH_3D.length) * pitchW, 0, Math.PI * 2);
    ctx.stroke();

    // Penalty boxes
    const penW = (16.5 / PITCH_3D.length) * pitchW;
    const penH = (40.32 / PITCH_3D.width) * pitchH;
    ctx.strokeRect(left, top + (pitchH - penH) / 2, penW, penH);
    ctx.strokeRect(left + pitchW - penW, top + (pitchH - penH) / 2, penW, penH);

    // Offside debug lines in 2D if debug enabled
    if (this.debugOpts.enabled && this.debugOpts.showOffsideLines) {
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = '#38BDF8';
      const hx = toScreenX(computeOffsideLineX(this.state, 'home'));
      ctx.beginPath();
      ctx.moveTo(hx, top);
      ctx.lineTo(hx, top + pitchH);
      ctx.stroke();
      ctx.restore();
    }

    // Players
    for (const p of this.state.players) {
      const px = toScreenX(p.x);
      const py = toScreenY(p.z);
      const club = p.team === 'home' ? this.state.homeClub : this.state.awayClub;

      if (this.debugOpts.enabled && this.debugOpts.showAIDecisions) {
        ctx.strokeStyle = 'rgba(52,211,153,0.35)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(toScreenX(p.aiTargetX), toScreenY(p.aiTargetZ));
        ctx.stroke();
      }

      if (p.isControlled) {
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = p.role === 'GK' ? '#FACC15' : club.primaryColor;
      ctx.beginPath();
      ctx.arc(px, py, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 9px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(p.shirtNumber), px, py + 0.5);
    }

    // Ball
    const bx = toScreenX(this.state.ball.x);
    const by = toScreenY(this.state.ball.z);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(bx, by, 5 + this.state.ball.y * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  private renderMinimap(): void {
    const canvas = this.minimapCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(12, 32, 21, 0.9)';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(2, 2, w - 4, h - 4);
    ctx.beginPath();
    ctx.moveTo(w / 2, 2);
    ctx.lineTo(w / 2, h - 2);
    ctx.stroke();

    const sx = (mx: number) => 3 + ((mx + PITCH_3D.halfLength) / PITCH_3D.length) * (w - 6);
    const sy = (mz: number) => 3 + ((mz + PITCH_3D.halfWidth) / PITCH_3D.width) * (h - 6);

    // Draw subtle 3D Camera look-cone / focus reticle on the radar
    if (this.viewMode !== '2d_tactical') {
      const lookX = sx(_camLookCurrent.x);
      const lookY = sy(_camLookCurrent.z);
      const camX = sx(this.camera.position.x);
      const camY = sy(this.camera.position.z);
      const ang = Math.atan2(lookY - camY, lookX - camX);
      ctx.save();
      ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.beginPath();
      ctx.moveTo(lookX, lookY);
      ctx.arc(lookX, lookY, 22, ang - 0.55 + Math.PI, ang + 0.55 + Math.PI);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(lookX, lookY, 4.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw active 3D Waypoint marker on radar
    if (this.pitchWaypoint) {
      const wx = sx(this.pitchWaypoint.x);
      const wy = sy(this.pitchWaypoint.z);
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(wx, wy, 4.5, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Draw locked pass lane between controlled player and pass target
    const ctrl = this.state.players.find((p) => p.team === this.state.userTeam && p.isControlled);
    const passTarget = this.activePassTargetId
      ? this.state.players.find((p) => p.id === this.activePassTargetId)
      : null;
    if (ctrl && passTarget) {
      ctx.save();
      ctx.setLineDash([3, 2]);
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(sx(ctrl.x), sy(ctrl.z));
      ctx.lineTo(sx(passTarget.x), sy(passTarget.z));
      ctx.stroke();
      ctx.restore();
    }

    for (const p of this.state.players) {
      const club = p.team === 'home' ? this.state.homeClub : this.state.awayClub;
      const px = sx(p.x);
      const py = sy(p.z);
      if (p.isControlled) {
        // Draw crisp facing/aim indicator arrow
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + Math.cos(p.facingAngle) * 8, py + Math.sin(p.facingAngle) * 8);
        ctx.stroke();
      }
      ctx.fillStyle = p.isControlled ? '#10B981' : p.id === this.activePassTargetId ? '#38BDF8' : club.primaryColor;
      ctx.beginPath();
      ctx.arc(px, py, p.isControlled ? 3.8 : p.id === this.activePassTargetId ? 3.2 : 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(sx(this.state.ball.x), sy(this.state.ball.z), 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  private emitStaminaDirect(dt: number): void {
    if (!this.config.onStaminaChange) return;
    const ctrl = this.state.players.find((p) => p.team === this.state.userTeam && p.isControlled);
    const stam = ctrl ? ctrl.stamina : 1;
    this.staminaGhost += (stam - this.staminaGhost) * Math.min(1, dt * 4);
    if (stam > this.staminaGhost) this.staminaGhost = stam;
    const charge = this.shootCharging ? Math.min(1, this.shootChargeTime / 0.65) : 0;
    this.config.onStaminaChange(stam, this.staminaGhost, charge);
  }

  private emitHud(force: boolean): void {
    if (!this.config.onHudUpdate) return;
    const ctrl =
      this.state.players.find((p) => p.team === this.state.userTeam && p.isControlled) ??
      this.state.players[0];
    const totalPoss = Math.max(
      1,
      this.state.stats.homePossessionTicks + this.state.stats.awayPossessionTicks
    );
    const homePossPct = Math.round((this.state.stats.homePossessionTicks / totalPoss) * 100);
    const lastEv = this.state.events.length > 0 ? this.state.events[this.state.events.length - 1].detailAr : null;

    const myGoals = this.state.userTeam === 'home' ? this.state.homeGoals : this.state.awayGoals;
    const oppGoals = this.state.userTeam === 'home' ? this.state.awayGoals : this.state.homeGoals;
    const liveRating = Math.max(
      4.5,
      Math.min(10, Number((6.5 + (myGoals - oppGoals) * 0.65).toFixed(1)))
    );

    const ballOwner = this.state.players.find((p) => p.id === this.state.ball.ownerId) ?? null;
    const userHasPossession = ballOwner?.team === this.state.userTeam;
    const controlledIsCarrier = this.state.ball.ownerId === ctrl.id;
    const passTarget = this.activePassTargetId
      ? this.state.players.find((p) => p.id === this.activePassTargetId) ?? null
      : null;
    const orbitRounded = Math.round(this.cameraNavTarget.orbitDeg);
    const zoomRounded = Number(this.cameraNavTarget.zoom.toFixed(2));
    const hasWaypoint = this.pitchWaypoint !== null;

    const snap: HudSnapshot3D = {
      homeGoals: this.state.homeGoals,
      awayGoals: this.state.awayGoals,
      clockMinute: Math.min(90 + this.state.stoppageMinutes, Math.floor(this.state.clockMinute)),
      stoppageMinutes: this.state.stoppageMinutes,
      half: this.state.half,
      phase: this.state.phase,
      homeActivePlayers:this.state.players.filter(p=>p.team==='home').length,
      awayActivePlayers:this.state.players.filter(p=>p.team==='away').length,
      userLineup: this.state.players.filter(p=>p.team===this.state.userTeam).map(p=>({slotIndex:p.slotIndex,playerId:p.squadId,role:p.role,assignment:p.tacticalAssignment})),
      controlledPlayerName: ctrl.name,
      controlledPlayerNumber: ctrl.shirtNumber,
      controlledPlayerRole: ctrl.role,
      controlledPlayerStamina: ctrl.stamina,
      userHasPossession,
      controlledIsCarrier,
      passTargetName: passTarget ? passTarget.name : null,
      passTargetNumber: passTarget ? passTarget.shirtNumber : null,
      cameraOrbitDeg: orbitRounded,
      cameraZoom: zoomRounded,
      hasWaypoint,
      matchRating: liveRating,
      possessionHomePct: homePossPct,
      shotsHome: this.state.stats.homeShots,
      shotsAway: this.state.stats.awayShots,
      xgHome: this.state.stats.homeXG,
      xgAway: this.state.stats.awayXG,
      bannerText: this.state.bannerText,
      bannerSubtext: this.state.bannerSubtext,
      bannerTeamColor: this.state.bannerTeamColor,
      activeShoutAr: this.state.activeShoutAr,
      viewMode: this.viewMode,
      cameraPreset: this.cameraPreset,
      weather: this.state.weather,
      quality: this.quality,
      assistMode: this.assistMode,
      isReplayActive: this.replayActive,
      replayProgress:
        this.replayFrames.length > 1 ? this.replayCursor / (this.replayFrames.length - 1) : 0,
      replaySpeed: this.replaySpeed,
      hasReplayAvailable: this.state.replayBuffer.length > 8,
      subsUsed: this.state.subsUsed,
      maxSubs: this.state.maxSubs,
      userTactics: { ...(this.state.userTeam === 'home' ? this.state.homeTactics : this.state.awayTactics) },
      fps: Math.round(this.fpsSamples),
      frameTimeMs: Number(this.frameTimeMs.toFixed(1)),
      drawCalls: this.renderer.info.render.calls,
      lastEventAr: lastEv,
    };

    const sig = `${snap.homeGoals}-${snap.awayGoals}-${snap.clockMinute}-${snap.controlledPlayerNumber}-${snap.userHasPossession}-${snap.controlledIsCarrier}-${snap.passTargetNumber}-${snap.cameraOrbitDeg}-${snap.cameraZoom}-${snap.hasWaypoint}-${snap.bannerText}-${snap.activeShoutAr}-${snap.viewMode}-${snap.cameraPreset}-${snap.weather}-${snap.quality}-${snap.isReplayActive}-${snap.subsUsed}-${this.debugOpts.enabled ? snap.fps : 0}`;
    if (!force && sig === this.lastHudSignature) return;
    this.lastHudSignature = sig;
    this.config.onHudUpdate(snap);
  }

  private completeMatch(): void {
    if (this.ended) return;
    this.ended = true;
    this.cancelScheduledFrame();
    this.clearInputs();
    this.emitHud(true);
    if (this.config.onMatchEnd) {
      this.config.onMatchEnd(buildMatchCompletionPayload(this.state));
    }
  }

  public destroy(): void {
    this.destroyed = true;
    this.cancelScheduledFrame();
    this.cleanupListeners();
    this.stadium.dispose();
    this.weatherRig.dispose();
    this.sharedAssets.dispose();
    this.ballRig.dispose();
    this.navigatorRig.dispose();
    this.offsideHomeLine.geometry.dispose();
    this.offsideAwayLine.geometry.dispose();
    this.ballTrajLine.geometry.dispose();
    this.aiLines.geometry.dispose();
    this.renderer.dispose();
    this.container.innerHTML = '';
  }
}
