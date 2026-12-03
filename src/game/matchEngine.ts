import { Club, PlayerProfile, Position } from '../types/career';
import {
  AIRole,
  BallState,
  PITCH,
  PLAYFIELD,
  clampVal,
  computeKickVelocity,
  computeLiveMatchRating,
  computePlayerMaxSpeed,
  decideAIAction,
  dist,
  normalize,
  stepBallPhysics,
} from './matchPhysics';
import { sound } from './sound';

export interface MatchHudSnapshot {
  homeGoals: number;
  awayGoals: number;
  clockMinute: number; // 0..90
  playerGoals: number;
  playerAssists: number;
  matchRating: number;
  possessionTeam: 'home' | 'away' | null;
  bannerText: string | null;
  bannerSubtext: string | null;
  bannerTeamColor: string | null;
}

export interface MatchCompletionPayload {
  homeGoals: number;
  awayGoals: number;
  playerGoals: number;
  playerAssists: number;
  playerShotsOnTarget: number;
  playerPassesCompleted: number;
  playerTacklesWon: number;
  matchRating: number;
}

export interface MatchEngineConfig {
  mode: 'attract' | 'playable';
  homeClub: Club;
  awayClub: Club;
  playerClubId: string;
  playerProfile: PlayerProfile;
  matchDurationSeconds?: number;
  onHudUpdate?: (snapshot: MatchHudSnapshot) => void;
  onStaminaChange?: (staminaRatio: number, ghostRatio: number, chargeRatio: number) => void;
  onMatchEnd?: (payload: MatchCompletionPayload) => void;
}

interface Actor {
  id: string;
  team: 'home' | 'away';
  role: AIRole;
  isUser: boolean;
  shirtNumber: number;
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facingX: number;
  facingY: number;
  homeAnchorX: number;
  homeAnchorY: number;
  radius: number;
  maxSpeed: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  stridePhase: number;
  scaleX: number;
  scaleY: number;
  hitFlash: number;
  kickCooldown: number;
  tackleCooldown: number;
  tackleTimer: number;
  tackleWindup: number;
  tackleDirX: number;
  tackleDirY: number;
  shootWindup: number;
  stunTimer: number;
  aiActionCooldown: number;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'dot' | 'ring' | 'confetti';
}

const PARTICLE_POOL_SIZE = 180;
const DEFAULT_MATCH_SECONDS = 60;

export class MatchEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: MatchEngineConfig;

  private rafId: number | null = null;
  private lastTime = 0;
  private paused = false;
  private ended = false;
  private destroyed = false;

  // Timing & camera
  private elapsedSeconds = 0;
  private matchDuration: number;
  private hitstopTimer = 0;
  private goalResetTimer = 0;
  private goalBannerTimer = 0;
  private bannerText: string | null = null;
  private bannerSubtext: string | null = null;
  private bannerTeamColor: string | null = null;
  private trauma = 0;
  private cameraX = PLAYFIELD.centerX;
  private cameraY = PLAYFIELD.centerY;
  private attractTime = 0;
  private netRippleSide: 'left' | 'right' | null = null;
  private netRippleTimer = 0;

  // Entities
  private actors: Actor[] = [];
  private ball: BallState;
  private particles: Particle[] = [];
  private particleCursor = 0;

  // Match stats
  private homeGoals = 0;
  private awayGoals = 0;
  private playerGoals = 0;
  private playerAssists = 0;
  private playerShotsOnTarget = 0;
  private playerPassesCompleted = 0;
  private playerTacklesWon = 0;
  private playerDispossessed = 0;
  private userStamina = 1;
  private userStaminaGhost = 1;
  private passCallRingTimer = 0;

  // Input state
  private keysHeld = new Set<string>();
  private chargeActive = false;
  private chargeTime = 0;
  private passJustPressed = false;
  private pointerAimActive = false;
  private pointerWorldX = PLAYFIELD.centerX;
  private pointerWorldY = PLAYFIELD.centerY;

  // Throttling HUD updates
  private lastHudSignature = '';
  private hudTickAccum = 0;
  private canvasWidth = 1280;
  private canvasHeight = 720;
  private dpr = 1;
  private resizeObserver: ResizeObserver | null = null;
  private pitchCache: HTMLCanvasElement | null = null;

  constructor(canvas: HTMLCanvasElement, config: MatchEngineConfig) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Canvas 2D context unavailable');
    }
    this.ctx = context;
    this.config = config;
    this.matchDuration = config.matchDurationSeconds ?? DEFAULT_MATCH_SECONDS;

    // Pre-allocate zero-GC particle pool
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 3,
        life: 0,
        maxLife: 1,
        color: '#ffffff',
        kind: 'dot',
      });
    }

    this.ball = this.createCenterBall();
    this.buildPitchCache();
    this.initActors();
    this.setupResize();
    this.bindEvents();
    this.emitHud(true);
  }

  private createCenterBall(): BallState {
    return {
      x: PLAYFIELD.centerX,
      y: PLAYFIELD.centerY,
      vx: 0,
      vy: 0,
      z: 0,
      vz: 0,
      spin: 0,
      radius: 8,
      ownerId: null,
      lastTouchTeam: null,
      lastTouchActorId: null,
      previousTouchActorId: null,
      previousTouchTeam: null,
    };
  }

  private positionToRole(pos: Position): AIRole {
    if (pos === 'DEF') return 'DEF';
    if (pos === 'MIL') return 'MID';
    return 'FWD';
  }

  private initActors(): void {
    const { homeClub, awayClub, playerClubId, playerProfile, mode } = this.config;
    const userTeam: 'home' | 'away' =
      mode === 'playable'
        ? playerClubId === homeClub.id
          ? 'home'
          : 'away'
        : 'home';
    const userRole = this.positionToRole(playerProfile.position);

    const buildTeam = (team: 'home' | 'away', club: Club): Actor[] => {
      const dir = team === 'home' ? 1 : -1;
      const baseSpeed = 166 + (club.strength - 58) * 1.15;
      const slots: Array<{ role: AIRole; dx: number; dy: number; num: number; name: string }> = [
        { role: 'GK', dx: -495, dy: 0, num: 1, name: 'G' },
        { role: 'DEF', dx: -320, dy: -115, num: 4, name: 'D1' },
        { role: 'DEF', dx: -320, dy: 115, num: 5, name: 'D2' },
        { role: 'MID', dx: -155, dy: 0, num: 8, name: 'M' },
        { role: 'FWD', dx: -42, dy: -90, num: 9, name: 'A1' },
        { role: 'FWD', dx: -42, dy: 90, num: 10, name: 'A2' },
      ];

      let assignedUser = false;
      return slots.map((slot, idx) => {
        const shouldBeUser =
          mode === 'playable' &&
          team === userTeam &&
          !assignedUser &&
          ((userRole === 'FWD' && idx === 5) ||
            (userRole === 'MID' && slot.role === 'MID') ||
            (userRole === 'DEF' && idx === 1));

        if (shouldBeUser) assignedUser = true;

        const anchorX = PLAYFIELD.centerX + slot.dx * dir;
        const anchorY = PLAYFIELD.centerY + slot.dy;

        const maxSpeed = shouldBeUser
          ? computePlayerMaxSpeed(playerProfile.attributes, playerProfile.energy)
          : slot.role === 'GK'
            ? baseSpeed * 0.92
            : slot.role === 'FWD'
              ? baseSpeed * 1.05
              : baseSpeed;

        return {
          id: `${team}-${idx}`,
          team,
          role: slot.role,
          isUser: shouldBeUser,
          shirtNumber: shouldBeUser ? playerProfile.shirtNumber : slot.num,
          label: shouldBeUser ? playerProfile.lastName.slice(0, 10) : slot.name,
          x: anchorX,
          y: anchorY,
          vx: 0,
          vy: 0,
          facingX: dir,
          facingY: 0,
          homeAnchorX: anchorX,
          homeAnchorY: anchorY,
          radius: 15,
          maxSpeed,
          shooting: shouldBeUser ? playerProfile.attributes.shooting : club.strength,
          passing: shouldBeUser ? playerProfile.attributes.passing : club.strength,
          dribbling: shouldBeUser ? playerProfile.attributes.dribbling : club.strength,
          defending: shouldBeUser ? playerProfile.attributes.defending : club.strength,
          stridePhase: idx * 1.1,
          scaleX: 1,
          scaleY: 1,
          hitFlash: 0,
          kickCooldown: 0,
          tackleCooldown: 0,
          tackleTimer: 0,
          tackleWindup: 0,
          tackleDirX: dir,
          tackleDirY: 0,
          shootWindup: 0,
          stunTimer: 0,
          aiActionCooldown: 0.25 + idx * 0.08,
        };
      });
    };

    this.actors = [...buildTeam('home', homeClub), ...buildTeam('away', awayClub)];
    this.resetPositionsForKickoff('home');
  }

  private resetPositionsForKickoff(kickoffTeam: 'home' | 'away'): void {
    this.ball = this.createCenterBall();
    for (const actor of this.actors) {
      actor.x = actor.homeAnchorX;
      actor.y = actor.homeAnchorY;
      actor.vx = 0;
      actor.vy = 0;
      actor.facingX = actor.team === 'home' ? 1 : -1;
      actor.facingY = 0;
      actor.tackleTimer = 0;
      actor.tackleWindup = 0;
      actor.shootWindup = 0;
      actor.stunTimer = 0;
      actor.kickCooldown = 0.2;
    }

    // Place kickoff striker near center ball on an open path
    const kicker =
      this.actors.find((a) => a.team === kickoffTeam && a.isUser) ??
      this.actors.find((a) => a.team === kickoffTeam && a.role === 'FWD');
    if (kicker) {
      const dir = kickoffTeam === 'home' ? 1 : -1;
      kicker.x = PLAYFIELD.centerX - dir * 32;
      kicker.y = PLAYFIELD.centerY;
      kicker.facingX = dir;
      kicker.facingY = 0;
    }
  }

  private setupResize(): void {
    const updateSize = () => {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvasWidth = rect.width;
      this.canvasHeight = rect.height;
      this.canvas.width = Math.round(rect.width * this.dpr);
      this.canvas.height = Math.round(rect.height * this.dpr);
    };
    updateSize();
    if (typeof ResizeObserver !== 'undefined') {
      this.resizeObserver = new ResizeObserver(updateSize);
      this.resizeObserver.observe(this.canvas);
    }
    window.addEventListener('resize', updateSize);
    this.cleanupResize = () => {
      window.removeEventListener('resize', updateSize);
      this.resizeObserver?.disconnect();
    };
  }

  private cleanupResize: () => void = () => {};
  private cleanupEvents: () => void = () => {};

  private getViewportTransform(): { scale: number; offsetX: number; offsetY: number } {
    const scaleX = this.canvasWidth / PITCH.width;
    const scaleY = this.canvasHeight / PITCH.height;
    const scale =
      this.config.mode === 'attract'
        ? Math.max(scaleX, scaleY) * 1.08
        : Math.min(scaleX, scaleY) * 1.02;

    const shakeMag = this.trauma * this.trauma * 13;
    const shakeX = shakeMag > 0.1 ? (Math.random() * 2 - 1) * shakeMag : 0;
    const shakeY = shakeMag > 0.1 ? (Math.random() * 2 - 1) * shakeMag : 0;

    const offsetX = this.canvasWidth / 2 - this.cameraX * scale + shakeX;
    const offsetY = this.canvasHeight / 2 - this.cameraY * scale + shakeY;
    return { scale, offsetX, offsetY };
  }

  private screenToWorld(clientX: number, clientY: number): { x: number; y: number } {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const { scale, offsetX, offsetY } = this.getViewportTransform();
    return {
      x: (sx - offsetX) / scale,
      y: (sy - offsetY) / scale,
    };
  }

  private bindEvents(): void {
    const onKeyDown = (e: KeyboardEvent) => {
      if (this.config.mode !== 'playable' || this.paused || this.ended) return;
      const code = e.code;
      if (
        code === 'Space' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight'
      ) {
        e.preventDefault();
      }
      if (!this.keysHeld.has(code)) {
        if (code === 'Space' || code === 'KeyJ') {
          this.chargeActive = true;
          this.chargeTime = 0;
        }
        if (code === 'KeyE' || code === 'KeyK') {
          this.passJustPressed = true;
        }
      }
      this.keysHeld.add(code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      this.keysHeld.delete(code);
      if ((code === 'Space' || code === 'KeyJ') && this.chargeActive) {
        this.releaseShot();
      }
    };

    const onBlur = () => {
      this.clearInputs();
    };

    const onVisibility = () => {
      if (document.hidden) this.clearInputs();
    };

    const onMouseMove = (e: MouseEvent) => {
      if (this.config.mode !== 'playable') return;
      const world = this.screenToWorld(e.clientX, e.clientY);
      this.pointerWorldX = world.x;
      this.pointerWorldY = world.y;
    };

    const onMouseDown = (e: MouseEvent) => {
      if (this.config.mode !== 'playable' || this.paused || this.ended) return;
      const world = this.screenToWorld(e.clientX, e.clientY);
      this.pointerWorldX = world.x;
      this.pointerWorldY = world.y;
      if (e.button === 0) {
        this.pointerAimActive = true;
        this.chargeActive = true;
        this.chargeTime = 0;
      } else if (e.button === 2) {
        this.pointerAimActive = true;
        this.passJustPressed = true;
      }
    };

    const onMouseUp = (e: MouseEvent) => {
      if (e.button === 0 && this.chargeActive) {
        this.releaseShot();
        this.pointerAimActive = false;
      }
    };

    const onContextMenu = (e: MouseEvent) => {
      if (this.config.mode === 'playable') e.preventDefault();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    this.canvas.addEventListener('mousemove', onMouseMove);
    this.canvas.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mouseup', onMouseUp);
    this.canvas.addEventListener('contextmenu', onContextMenu);

    this.cleanupEvents = () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
      this.canvas.removeEventListener('mousemove', onMouseMove);
      this.canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      this.canvas.removeEventListener('contextmenu', onContextMenu);
    };
  }

  public clearInputs(): void {
    this.keysHeld.clear();
    this.chargeActive = false;
    this.chargeTime = 0;
    this.passJustPressed = false;
    this.pointerAimActive = false;
  }

  public start(): void {
    if (this.rafId !== null || this.destroyed || this.ended) return;
    if (this.config.mode === 'playable' && this.elapsedSeconds === 0) {
      sound.playWhistle(false);
    }
    this.lastTime = performance.now();
    const loop = (now: number) => {
      if (this.destroyed || this.paused || this.ended) {
        this.rafId = null;
        return;
      }
      const rawDt = (now - this.lastTime) / 1000;
      this.lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      this.tick(dt);
      this.render();
      if (!this.destroyed && !this.paused && !this.ended) {
        this.rafId = requestAnimationFrame(loop);
      } else {
        this.rafId = null;
      }
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public setPaused(paused: boolean): void {
    this.paused = paused;
    if (paused) {
      this.clearInputs();
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.render();
    } else if (!this.ended && !this.destroyed) {
      this.start();
    }
  }

  public finishImmediately(): void {
    if (this.ended) return;
    const remainingRatio = Math.max(0, 1 - this.elapsedSeconds / this.matchDuration);
    if (remainingRatio > 0.15) {
      const homeClub = this.config.homeClub;
      const awayClub = this.config.awayClub;
      const bonusHome = Math.random() < remainingRatio * (0.45 + (homeClub.strength - awayClub.strength) * 0.015) ? 1 : 0;
      const bonusAway = Math.random() < remainingRatio * (0.42 + (awayClub.strength - homeClub.strength) * 0.015) ? 1 : 0;
      this.homeGoals += bonusHome;
      this.awayGoals += bonusAway;
    }
    this.elapsedSeconds = this.matchDuration;
    this.completeMatch();
  }

  public destroy(): void {
    this.destroyed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.cleanupEvents();
    this.cleanupResize();
  }

  private getUserActor(): Actor | undefined {
    return this.actors.find((a) => a.isUser);
  }

  private spawnParticles(
    x: number,
    y: number,
    count: number,
    color: string,
    speedMin: number,
    speedMax: number,
    sizeMin: number,
    sizeMax: number,
    kind: Particle['kind'] = 'dot'
  ): void {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
      const angle = Math.random() * Math.PI * 2;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed;
      p.size = sizeMin + Math.random() * (sizeMax - sizeMin);
      p.maxLife = kind === 'confetti' ? 0.9 + Math.random() * 0.5 : 0.25 + Math.random() * 0.25;
      p.life = p.maxLife;
      p.color = color;
      p.kind = kind;
    }
  }

  private releaseShot(): void {
    this.chargeActive = false;
    const chargeRatio = clampVal(this.chargeTime / 0.72, 0.15, 1);
    this.chargeTime = 0;

    const user = this.getUserActor();
    if (!user || this.goalResetTimer > 0) return;

    if (this.ball.ownerId === user.id) {
      let aimX = user.facingX;
      let aimY = user.facingY;

      if (this.pointerAimActive) {
        const d = normalize(this.pointerWorldX - user.x, this.pointerWorldY - user.y);
        aimX = d.x;
        aimY = d.y;
      } else {
        // Smart goal assist blend when shooting toward opponent goal
        const oppGoalX = user.team === 'home' ? PLAYFIELD.right : PLAYFIELD.left;
        const goalDir = normalize(oppGoalX - user.x, PLAYFIELD.centerY - user.y);
        const alignedWithGoal = aimX * goalDir.x + aimY * goalDir.y > 0.35;
        if (alignedWithGoal) {
          aimX = aimX * 0.65 + goalDir.x * 0.35;
          aimY = aimY * 0.65 + goalDir.y * 0.35;
        }
      }

      this.kickBall(user, aimX, aimY, chargeRatio, false);
    } else {
      // Off-ball tap of Space performs quick sprint burst or call if teammate has ball
      this.handleUserPassOrTackle(user);
    }
  }

  private handleUserPassOrTackle(user: Actor): void {
    if (this.goalResetTimer > 0 || user.stunTimer > 0) return;

    // 1. User has the ball -> Smart pass to best open teammate
    if (this.ball.ownerId === user.id) {
      let aimX = user.facingX;
      let aimY = user.facingY;

      if (this.pointerAimActive) {
        const d = normalize(this.pointerWorldX - user.x, this.pointerWorldY - user.y);
        aimX = d.x;
        aimY = d.y;
      } else {
        // Find teammate closest to aim cone
        let bestMate: Actor | null = null;
        let bestScore = -Infinity;
        for (const mate of this.actors) {
          if (mate.team !== user.team || mate.id === user.id || mate.role === 'GK') continue;
          const dx = mate.x - user.x;
          const dy = mate.y - user.y;
          const d = Math.hypot(dx, dy);
          if (d < 40 || d > 540) continue;
          const dot = (dx / d) * user.facingX + (dy / d) * user.facingY;
          const score = dot * 2.2 - d / 500;
          if (score > bestScore && dot > -0.15) {
            bestScore = score;
            bestMate = mate;
          }
        }
        if (bestMate) {
          const leadX = bestMate.x + bestMate.vx * 0.22 - user.x;
          const leadY = bestMate.y + bestMate.vy * 0.22 - user.y;
          const n = normalize(leadX, leadY);
          aimX = n.x;
          aimY = n.y;
        }
      }

      this.kickBall(user, aimX, aimY, 0.45, true);
      this.playerPassesCompleted++;
      return;
    }

    // 2. Teammate has the ball -> Call for pass!
    const owner = this.actors.find((a) => a.id === this.ball.ownerId);
    if (owner && owner.team === user.team) {
      this.passCallRingTimer = 0.45;
      const leadX = user.x + user.vx * 0.25 - owner.x;
      const leadY = user.y + user.vy * 0.25 - owner.y;
      const dir = normalize(leadX, leadY);
      this.kickBall(owner, dir.x, dir.y, 0.52, true);
      return;
    }

    // 3. Defending -> Slide tackle lunge
    if (user.tackleCooldown <= 0) {
      user.tackleTimer = 0.24;
      user.tackleCooldown = 0.85;
      user.tackleDirX = user.facingX;
      user.tackleDirY = user.facingY;
      user.scaleX = 1.24;
      user.scaleY = 0.8;
      sound.playTackle();
      this.spawnParticles(user.x, user.y, 7, '#65A30D', 35, 110, 2, 4.5, 'dot');
    }
  }

  private kickBall(
    actor: Actor,
    aimX: number,
    aimY: number,
    chargeRatio: number,
    isPass: boolean
  ): void {
    const vel = computeKickVelocity(
      aimX,
      aimY,
      chargeRatio,
      isPass ? actor.passing : actor.shooting,
      isPass
    );
    const dir = normalize(aimX, aimY);

    this.ball.ownerId = null;
    this.ball.x = actor.x + dir.x * (actor.radius + this.ball.radius + 3);
    this.ball.y = actor.y + dir.y * (actor.radius + this.ball.radius + 3);
    this.ball.vx = vel.vx;
    this.ball.vy = vel.vy;
    this.ball.vz = vel.vz;
    this.ball.spin = vel.spin;

    if (this.ball.lastTouchActorId !== actor.id) {
      this.ball.previousTouchActorId = this.ball.lastTouchActorId;
      this.ball.previousTouchTeam = this.ball.lastTouchTeam;
    }
    this.ball.lastTouchActorId = actor.id;
    this.ball.lastTouchTeam = actor.team;

    actor.kickCooldown = 0.22;
    actor.scaleX = isPass ? 1.12 : 1.24;
    actor.scaleY = isPass ? 0.9 : 0.82;

    if (actor.isUser && !isPass) {
      // Count shot on target if aimed towards opponent goal mouth
      const oppGoalX = actor.team === 'home' ? PLAYFIELD.right : PLAYFIELD.left;
      const tToGoal = (oppGoalX - this.ball.x) / (vel.vx || 0.001);
      if (tToGoal > 0 && tToGoal < 1.8) {
        const projectedY = this.ball.y + vel.vy * tToGoal;
        if (projectedY >= PLAYFIELD.goalTop - 25 && projectedY <= PLAYFIELD.goalBottom + 25) {
          this.playerShotsOnTarget++;
        }
      }
    }

    if (this.config.mode === 'playable') {
      if (isPass) {
        sound.playPass();
        this.spawnParticles(this.ball.x, this.ball.y, 4, '#E2E8F0', 30, 80, 2, 3.5, 'dot');
      } else {
        sound.playKick(chargeRatio);
        this.trauma = Math.min(1, this.trauma + 0.14 + chargeRatio * 0.22);
        this.spawnParticles(
          this.ball.x,
          this.ball.y,
          Math.round(6 + chargeRatio * 10),
          chargeRatio > 0.7 ? '#FACC15' : '#FFFFFF',
          60,
          190,
          2.5,
          5,
          'dot'
        );
      }
    }
  }

  private tick(dt: number): void {
    // Visual timers always tick in real dt
    this.trauma = Math.max(0, this.trauma - 1.85 * dt);
    this.netRippleTimer = Math.max(0, this.netRippleTimer - dt);
    this.passCallRingTimer = Math.max(0, this.passCallRingTimer - dt);
    if (this.goalBannerTimer > 0) {
      this.goalBannerTimer = Math.max(0, this.goalBannerTimer - dt);
      if (this.goalBannerTimer === 0) {
        this.bannerText = null;
        this.bannerSubtext = null;
        this.bannerTeamColor = null;
      }
    }

    // Update particles in real dt
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-3.4 * dt);
      p.vy *= Math.exp(-3.4 * dt);
    }

    // Hitstop pauses physics while keeping camera shake & flashes alive
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      return;
    }

    // Match clock progression
    if (this.config.mode === 'playable' && !this.ended && this.goalResetTimer <= 0) {
      this.elapsedSeconds += dt;
      if (this.elapsedSeconds >= this.matchDuration) {
        this.completeMatch();
        return;
      }
    }

    // Post-goal celebration pause before kickoff reset
    if (this.goalResetTimer > 0) {
      this.goalResetTimer -= dt;
      // Gently let ball settle in net
      stepBallPhysics(this.ball, dt * 0.45);
      if (this.goalResetTimer <= 0) {
        const concedingTeam: 'home' | 'away' =
          this.ball.x > PLAYFIELD.centerX ? 'away' : 'home';
        this.resetPositionsForKickoff(concedingTeam);
        if (this.config.mode === 'playable') {
          sound.playWhistle(false);
        }
      }
      this.updateCamera(dt);
      this.emitHud(false);
      return;
    }

    // Charge timer for user shot
    if (this.chargeActive) {
      this.chargeTime = Math.min(0.78, this.chargeTime + dt);
    }

    // Determine closest non-GK chaser per team for fair pressure (max 1 chaser per side)
    const closestByTeam: Record<'home' | 'away', string | null> = { home: null, away: null };
    for (const team of ['home', 'away'] as const) {
      let bestId: string | null = null;
      let bestDist = Infinity;
      for (const a of this.actors) {
        if (a.team !== team || a.role === 'GK' || a.isUser) continue;
        const d = dist(a.x, a.y, this.ball.x, this.ball.y);
        if (d < bestDist) {
          bestDist = d;
          bestId = a.id;
        }
      }
      closestByTeam[team] = bestId;
    }

    const ballOwner = this.actors.find((a) => a.id === this.ball.ownerId) ?? null;

    // Update all actors
    for (const actor of this.actors) {
      actor.kickCooldown = Math.max(0, actor.kickCooldown - dt);
      actor.tackleCooldown = Math.max(0, actor.tackleCooldown - dt);
      actor.stunTimer = Math.max(0, actor.stunTimer - dt);
      actor.hitFlash = Math.max(0, actor.hitFlash - dt);
      actor.aiActionCooldown = Math.max(0, actor.aiActionCooldown - dt);

      // Exponentially damp squash-and-stretch back to 1
      actor.scaleX += (1 - actor.scaleX) * Math.min(1, dt * 12);
      actor.scaleY += (1 - actor.scaleY) * Math.min(1, dt * 12);

      if (actor.isUser && this.config.mode === 'playable') {
        this.updateUserActor(actor, dt);
      } else {
        this.updateAIActor(
          actor,
          dt,
          ballOwner ? ballOwner.team : null,
          closestByTeam[actor.team] === actor.id
        );
      }

      // Clamp actors inside pitch bounds
      const pad = actor.role === 'GK' ? 8 : 16;
      actor.x = clampVal(actor.x, PLAYFIELD.left + pad, PLAYFIELD.right - pad);
      actor.y = clampVal(actor.y, PLAYFIELD.top + pad, PLAYFIELD.bottom - pad);

      // Sync stride animation strictly to distance traveled
      const speed = Math.hypot(actor.vx, actor.vy);
      if (speed > 10) {
        actor.stridePhase += speed * dt * 0.055;
      }
    }

    // Soft actor-to-actor separation
    for (let i = 0; i < this.actors.length; i++) {
      for (let j = i + 1; j < this.actors.length; j++) {
        const a = this.actors[i];
        const b = this.actors[j];
        const d = dist(a.x, a.y, b.x, b.y);
        const minD = a.radius + b.radius - 2;
        if (d < minD && d > 0.001) {
          const push = (minD - d) * 0.5;
          const nx = (b.x - a.x) / d;
          const ny = (b.y - a.y) / d;
          a.x -= nx * push;
          a.y -= ny * push;
          b.x += nx * push;
          b.y += ny * push;
        }
      }
    }

    // Update ball
    this.updateBallAndPossession(dt);

    // Update camera
    this.updateCamera(dt);

    // Emit stamina bar directly via ref callback (no React re-render)
    if (this.config.onStaminaChange) {
      this.userStaminaGhost +=
        (this.userStamina - this.userStaminaGhost) * Math.min(1, dt * 4.2);
      if (this.userStamina > this.userStaminaGhost) {
        this.userStaminaGhost = this.userStamina;
      }
      const chargeRatio = this.chargeActive ? clampVal(this.chargeTime / 0.72, 0, 1) : 0;
      this.config.onStaminaChange(this.userStamina, this.userStaminaGhost, chargeRatio);
    }

    // Throttled HUD updates
    this.hudTickAccum += dt;
    if (this.hudTickAccum >= 0.15) {
      this.hudTickAccum = 0;
      this.emitHud(false);
    }
  }

  private updateUserActor(actor: Actor, dt: number): void {
    if (this.passJustPressed) {
      this.passJustPressed = false;
      this.handleUserPassOrTackle(actor);
    }

    if (actor.stunTimer > 0) {
      actor.vx *= Math.exp(-8 * dt);
      actor.vy *= Math.exp(-8 * dt);
      actor.x += actor.vx * dt;
      actor.y += actor.vy * dt;
      return;
    }

    if (actor.tackleTimer > 0) {
      actor.tackleTimer = Math.max(0, actor.tackleTimer - dt);
      const slideSpeed = actor.maxSpeed * 1.65;
      actor.vx = actor.tackleDirX * slideSpeed;
      actor.vy = actor.tackleDirY * slideSpeed;
      actor.x += actor.vx * dt;
      actor.y += actor.vy * dt;
      return;
    }

    // Support both AZERTY (ZQSD), QWERTY (WASD), and Arrow keys!
    let mx = 0;
    let my = 0;
    if (this.keysHeld.has('ArrowUp') || this.keysHeld.has('KeyW') || this.keysHeld.has('KeyZ')) my -= 1;
    if (this.keysHeld.has('ArrowDown') || this.keysHeld.has('KeyS')) my += 1;
    if (this.keysHeld.has('ArrowLeft') || this.keysHeld.has('KeyA') || this.keysHeld.has('KeyQ')) mx -= 1;
    if (this.keysHeld.has('ArrowRight') || this.keysHeld.has('KeyD')) mx += 1;

    const moving = mx !== 0 || my !== 0;
    const wantsSprint =
      (this.keysHeld.has('ShiftLeft') || this.keysHeld.has('ShiftRight')) &&
      moving &&
      this.userStamina > 0.06;

    const staminaDrainRate = 0.34 - (this.config.playerProfile.attributes.stamina - 40) * 0.0022;
    if (wantsSprint) {
      this.userStamina = Math.max(0, this.userStamina - staminaDrainRate * dt);
      if (Math.random() < dt * 11) {
        this.spawnParticles(actor.x, actor.y + 8, 1, '#4ADE80', 12, 42, 1.8, 3.2, 'dot');
      }
    } else {
      const regen = moving ? 0.14 : 0.28;
      this.userStamina = Math.min(1, this.userStamina + regen * dt);
    }

    if (moving) {
      const dir = normalize(mx, my);
      const speedMul =
        (wantsSprint ? 1.32 : 1.0) * (this.ball.ownerId === actor.id ? 0.94 : 1.0);
      const targetVx = dir.x * actor.maxSpeed * speedMul;
      const targetVy = dir.y * actor.maxSpeed * speedMul;
      actor.vx += (targetVx - actor.vx) * Math.min(1, dt * 15);
      actor.vy += (targetVy - actor.vy) * Math.min(1, dt * 15);
      actor.facingX = dir.x;
      actor.facingY = dir.y;
    } else {
      actor.vx *= Math.exp(-11 * dt);
      actor.vy *= Math.exp(-11 * dt);
    }

    actor.x += actor.vx * dt;
    actor.y += actor.vy * dt;
  }

  private updateAIActor(
    actor: Actor,
    dt: number,
    ballOwnerTeam: 'home' | 'away' | null,
    isClosestChaser: boolean
  ): void {
    if (actor.stunTimer > 0) {
      actor.vx *= Math.exp(-8 * dt);
      actor.vy *= Math.exp(-8 * dt);
      actor.x += actor.vx * dt;
      actor.y += actor.vy * dt;
      return;
    }

    // Active slide tackle execution
    if (actor.tackleTimer > 0) {
      actor.tackleTimer = Math.max(0, actor.tackleTimer - dt);
      const slideSpeed = actor.maxSpeed * 1.48;
      actor.vx = actor.tackleDirX * slideSpeed;
      actor.vy = actor.tackleDirY * slideSpeed;
      actor.x += actor.vx * dt;
      actor.y += actor.vy * dt;
      return;
    }

    // Visible tackle windup telegraph (0.34s warning ring before lunge)
    if (actor.tackleWindup > 0) {
      actor.tackleWindup -= dt;
      actor.vx *= Math.exp(-9 * dt);
      actor.vy *= Math.exp(-9 * dt);
      if (actor.tackleWindup <= 0) {
        actor.tackleTimer = 0.22;
        actor.tackleCooldown = 2.4;
        actor.scaleX = 1.2;
        actor.scaleY = 0.84;
        if (this.config.mode === 'playable') sound.playTackle();
        this.spawnParticles(actor.x, actor.y, 5, '#65A30D', 30, 95, 2, 4, 'dot');
      }
      return;
    }

    // Visible striker shot windup telegraph (0.30s charge arc before shooting)
    if (actor.shootWindup > 0) {
      actor.shootWindup -= dt;
      actor.vx *= Math.exp(-7 * dt);
      actor.vy *= Math.exp(-7 * dt);
      if (actor.shootWindup <= 0 && this.ball.ownerId === actor.id) {
        const oppGoalX = actor.team === 'home' ? PLAYFIELD.right : PLAYFIELD.left;
        const cornerOffset = (Math.random() - 0.5) * (PITCH.goalWidth * 0.68);
        const dir = normalize(oppGoalX - actor.x, PLAYFIELD.centerY + cornerOffset - actor.y);
        this.kickBall(actor, dir.x, dir.y, 0.72 + Math.random() * 0.25, false);
        actor.aiActionCooldown = 0.6;
      }
      return;
    }

    const decision = decideAIAction({
      role: actor.role,
      team: actor.team,
      x: actor.x,
      y: actor.y,
      homeAnchorX: actor.homeAnchorX,
      homeAnchorY: actor.homeAnchorY,
      ballX: this.ball.x,
      ballY: this.ball.y,
      ballOwnerTeam,
      isBallCarrier: this.ball.ownerId === actor.id,
      isClosestChaser,
    });

    // Execute AI ball-carrier actions
    if (this.ball.ownerId === actor.id && actor.aiActionCooldown <= 0) {
      if (decision.wantsShoot) {
        actor.shootWindup = 0.30;
        const oppGoalX = actor.team === 'home' ? PLAYFIELD.right : PLAYFIELD.left;
        const dir = normalize(oppGoalX - actor.x, PLAYFIELD.centerY - actor.y);
        actor.facingX = dir.x;
        actor.facingY = dir.y;
        return;
      }

      if (decision.wantsPass) {
        // Prefer passing to the user if on same team and open!
        const mates = this.actors.filter(
          (m) => m.team === actor.team && m.id !== actor.id && m.role !== 'GK'
        );
        const attackDir = actor.team === 'home' ? 1 : -1;
        const forwardMates = mates
          .map((m) => ({
            mate: m,
            score:
              (m.x - actor.x) * attackDir +
              (m.isUser ? 140 : 0) -
              dist(actor.x, actor.y, m.x, m.y) * 0.2,
          }))
          .sort((a, b) => b.score - a.score);

        if (forwardMates.length > 0 && (forwardMates[0].score > -30 || actor.role === 'GK')) {
          const target = forwardMates[0].mate;
          const dir = normalize(target.x + target.vx * 0.2 - actor.x, target.y + target.vy * 0.2 - actor.y);
          this.kickBall(actor, dir.x, dir.y, 0.5, true);
          actor.aiActionCooldown = 0.65;
          return;
        }
      }
    }

    // Trigger defender/midfielder tackle telegraph
    if (decision.wantsTackle && actor.tackleCooldown <= 0 && actor.aiActionCooldown <= 0) {
      const dir = normalize(this.ball.x - actor.x, this.ball.y - actor.y);
      actor.tackleDirX = dir.x;
      actor.tackleDirY = dir.y;
      actor.facingX = dir.x;
      actor.facingY = dir.y;
      actor.tackleWindup = 0.34;
      actor.aiActionCooldown = 1.1;
      return;
    }

    // Move toward tactical target
    const dx = decision.targetX - actor.x;
    const dy = decision.targetY - actor.y;
    const d = Math.hypot(dx, dy);
    if (d > 8) {
      const dir = normalize(dx, dy);
      const speedFactor =
        decision.intent === 'press_ball'
          ? 0.96
          : decision.intent === 'drive_goal'
            ? 0.88
            : actor.role === 'GK'
              ? 1.05
              : 0.82;
      const targetVx = dir.x * actor.maxSpeed * speedFactor;
      const targetVy = dir.y * actor.maxSpeed * speedFactor;
      actor.vx += (targetVx - actor.vx) * Math.min(1, dt * 10);
      actor.vy += (targetVy - actor.vy) * Math.min(1, dt * 10);
      actor.facingX = dir.x;
      actor.facingY = dir.y;
    } else {
      actor.vx *= Math.exp(-9 * dt);
      actor.vy *= Math.exp(-9 * dt);
    }

    actor.x += actor.vx * dt;
    actor.y += actor.vy * dt;
  }

  private updateBallAndPossession(dt: number): void {
    const owner = this.actors.find((a) => a.id === this.ball.ownerId) ?? null;

    if (owner) {
      // Dribble ball smoothly at carrier's feet
      const lead = owner.radius + this.ball.radius + 2;
      const targetX = owner.x + owner.facingX * lead;
      const targetY = owner.y + owner.facingY * lead;
      this.ball.x += (targetX - this.ball.x) * Math.min(1, dt * 24);
      this.ball.y += (targetY - this.ball.y) * Math.min(1, dt * 24);
      this.ball.vx = owner.vx;
      this.ball.vy = owner.vy;
      this.ball.z = 0;
      this.ball.vz = 0;

      // Check tackles & steals from opponents
      for (const opp of this.actors) {
        if (opp.team === owner.team || opp.stunTimer > 0 || opp.kickCooldown > 0) continue;
        const d = dist(opp.x, opp.y, this.ball.x, this.ball.y);
        const stealRadius = opp.tackleTimer > 0 ? opp.radius + 17 : opp.radius + 9;
        if (d < stealRadius) {
          const isTackle = opp.tackleTimer > 0;
          const success = isTackle || opp.role === 'GK' || Math.random() < 0.08 + (opp.defending - owner.dribbling) * 0.004;
          if (success) {
            if (owner.isUser) {
              this.playerDispossessed++;
            }
            if (opp.isUser) {
              this.playerTacklesWon++;
            }
            owner.stunTimer = isTackle ? 0.55 : 0.25;
            owner.hitFlash = 0.07;
            this.ball.ownerId = opp.id;
            this.ball.previousTouchActorId = this.ball.lastTouchActorId;
            this.ball.previousTouchTeam = this.ball.lastTouchTeam;
            this.ball.lastTouchActorId = opp.id;
            this.ball.lastTouchTeam = opp.team;
            opp.aiActionCooldown = 0.3;

            if (isTackle && this.config.mode === 'playable') {
              this.hitstopTimer = 0.04;
              this.trauma = Math.min(1, this.trauma + 0.26);
              this.spawnParticles(this.ball.x, this.ball.y, 12, '#A3E635', 50, 170, 2, 4.5, 'dot');
            }
            break;
          }
        }
      }
      return;
    }

    // Free ball physics
    const ballSpeed = Math.hypot(this.ball.vx, this.ball.vy);
    if (ballSpeed > 440 && Math.random() < dt * 36) {
      this.spawnParticles(this.ball.x, this.ball.y, 1, 'rgba(255,255,255,0.85)', 5, 25, 2.5, 4.2, 'dot');
    }

    const { hitPost, goalScored } = stepBallPhysics(this.ball, dt);
    if (hitPost && this.config.mode === 'playable') {
      sound.playPostClang();
      this.hitstopTimer = 0.045;
      this.trauma = Math.min(1, this.trauma + 0.42);
      this.spawnParticles(this.ball.x, this.ball.y, 14, '#FDE047', 65, 220, 2, 4.5, 'dot');
    }

    if (goalScored) {
      this.handleGoal(goalScored);
      return;
    }

    // Check ball pickup or GK deflection
    for (const actor of this.actors) {
      if (actor.kickCooldown > 0 || actor.stunTimer > 0) continue;
      if (this.ball.z > 42 && actor.role !== 'GK') continue;

      const pickupDist = actor.role === 'GK' ? actor.radius + 17 : actor.radius + this.ball.radius + 3;
      const d = dist(actor.x, actor.y, this.ball.x, this.ball.y);
      if (d <= pickupDist) {
        // Fast shot against GK: either catch or parry
        if (actor.role === 'GK' && ballSpeed > 460) {
          const saveChance = clampVal(0.42 + (actor.defending - 60) * 0.01, 0.25, 0.72);
          if (Math.random() < saveChance) {
            // Parry away from goal
            const clearDirX = actor.team === 'home' ? 1 : -1;
            const clearDirY = this.ball.y < PLAYFIELD.centerY ? -0.55 : 0.55;
            const n = normalize(clearDirX, clearDirY);
            this.ball.vx = n.x * 340;
            this.ball.vy = n.y * 340;
            this.ball.vz = 95;
            actor.kickCooldown = 0.35;
            actor.hitFlash = 0.08;
            if (this.config.mode === 'playable') {
              sound.playKick(0.5);
              this.trauma = Math.min(1, this.trauma + 0.25);
              this.spawnParticles(this.ball.x, this.ball.y, 10, '#38BDF8', 45, 160, 2, 4.5, 'dot');
            }
            return;
          }
          // Shot beat the keeper!
          actor.kickCooldown = 0.28;
          continue;
        }

        // Control the ball
        this.ball.ownerId = actor.id;
        if (this.ball.lastTouchActorId !== actor.id) {
          this.ball.previousTouchActorId = this.ball.lastTouchActorId;
          this.ball.previousTouchTeam = this.ball.lastTouchTeam;
        }
        this.ball.lastTouchActorId = actor.id;
        this.ball.lastTouchTeam = actor.team;
        actor.aiActionCooldown = actor.role === 'GK' ? 0.55 : 0.28;
        break;
      }
    }
  }

  private handleGoal(scoringTeam: 'home' | 'away'): void {
    if (scoringTeam === 'home') {
      this.homeGoals++;
      this.netRippleSide = 'right';
    } else {
      this.awayGoals++;
      this.netRippleSide = 'left';
    }

    this.netRippleTimer = 1.4;
    this.goalResetTimer = 2.1;
    this.goalBannerTimer = 2.0;

    const scoringClub = scoringTeam === 'home' ? this.config.homeClub : this.config.awayClub;
    const scorer = this.actors.find((a) => a.id === this.ball.lastTouchActorId);
    const assister = this.actors.find((a) => a.id === this.ball.previousTouchActorId);

    if (scorer?.isUser && scorer.team === scoringTeam) {
      this.playerGoals++;
    } else if (
      assister?.isUser &&
      assister.team === scoringTeam &&
      scorer?.id !== assister.id
    ) {
      this.playerAssists++;
    }

    const scorerLabel =
      scorer && scorer.team === scoringTeam
        ? scorer.isUser
          ? `${this.config.playerProfile.firstName} ${this.config.playerProfile.lastName} (#${scorer.shirtNumber})`
          : `${scoringClub.shortName} #${scorer.shirtNumber}`
        : scoringClub.name;

    this.bannerText = 'BUT !';
    this.bannerSubtext = `${scorerLabel} · ${this.homeGoals} - ${this.awayGoals}`;
    this.bannerTeamColor = scoringClub.primaryColor;

    if (this.config.mode === 'playable') {
      sound.playGoalRoar();
      this.hitstopTimer = 0.065;
      this.trauma = 0.82;
    }

    const confettiColors = [scoringClub.primaryColor, scoringClub.secondaryColor, '#FACC15', '#FFFFFF'];
    for (let i = 0; i < 42; i++) {
      this.spawnParticles(
        this.ball.x,
        this.ball.y,
        1,
        confettiColors[i % confettiColors.length],
        80,
        340,
        3,
        6.5,
        'confetti'
      );
    }

    this.emitHud(true);
  }

  private updateCamera(dt: number): void {
    if (this.config.mode === 'attract') {
      this.attractTime += dt;
      const targetX = PLAYFIELD.centerX + Math.sin(this.attractTime * 0.24) * 145;
      const targetY = PLAYFIELD.centerY + Math.cos(this.attractTime * 0.19) * 65;
      this.cameraX += (targetX - this.cameraX) * Math.min(1, dt * 1.8);
      this.cameraY += (targetY - this.cameraY) * Math.min(1, dt * 1.8);
      return;
    }

    const user = this.getUserActor();
    const focusX = user ? this.ball.x * 0.58 + user.x * 0.42 : this.ball.x;
    const focusY = user ? this.ball.y * 0.58 + user.y * 0.42 : this.ball.y;

    // Gentle framing toward pitch center so pitch margins stay clean
    const targetX = PLAYFIELD.centerX + (focusX - PLAYFIELD.centerX) * 0.16;
    const targetY = PLAYFIELD.centerY + (focusY - PLAYFIELD.centerY) * 0.12;
    this.cameraX += (targetX - this.cameraX) * Math.min(1, dt * 4.5);
    this.cameraY += (targetY - this.cameraY) * Math.min(1, dt * 4.5);
  }

  private computeCurrentRating(): number {
    const user = this.getUserActor();
    const teamGoalDiff =
      user?.team === 'away'
        ? this.awayGoals - this.homeGoals
        : this.homeGoals - this.awayGoals;

    return computeLiveMatchRating({
      goals: this.playerGoals,
      assists: this.playerAssists,
      shotsOnTarget: this.playerShotsOnTarget,
      passesCompleted: this.playerPassesCompleted,
      tacklesWon: this.playerTacklesWon,
      dispossessed: this.playerDispossessed,
      teamGoalDiff,
    });
  }

  private emitHud(force: boolean): void {
    if (!this.config.onHudUpdate) return;
    const clockMinute = Math.min(90, Math.floor((this.elapsedSeconds / this.matchDuration) * 90));
    const rating = this.computeCurrentRating();
    const owner = this.actors.find((a) => a.id === this.ball.ownerId);
    const possessionTeam = owner ? owner.team : this.ball.lastTouchTeam;
    const sig = `${this.homeGoals}-${this.awayGoals}-${clockMinute}-${this.playerGoals}-${this.playerAssists}-${rating.toFixed(1)}-${this.bannerText ?? ''}-${possessionTeam ?? ''}`;
    if (!force && sig === this.lastHudSignature) return;
    this.lastHudSignature = sig;

    this.config.onHudUpdate({
      homeGoals: this.homeGoals,
      awayGoals: this.awayGoals,
      clockMinute,
      playerGoals: this.playerGoals,
      playerAssists: this.playerAssists,
      matchRating: rating,
      possessionTeam,
      bannerText: this.bannerText,
      bannerSubtext: this.bannerSubtext,
      bannerTeamColor: this.bannerTeamColor,
    });
  }

  private completeMatch(): void {
    if (this.ended) return;
    this.ended = true;
    this.paused = true;
    this.bannerText = null;
    this.bannerSubtext = null;
    this.bannerTeamColor = null;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.clearInputs();
    sound.playWhistle(true);
    this.render();
    this.emitHud(true);

    if (this.config.onMatchEnd) {
      this.config.onMatchEnd({
        homeGoals: this.homeGoals,
        awayGoals: this.awayGoals,
        playerGoals: this.playerGoals,
        playerAssists: this.playerAssists,
        playerShotsOnTarget: this.playerShotsOnTarget,
        playerPassesCompleted: this.playerPassesCompleted,
        playerTacklesWon: this.playerTacklesWon,
        matchRating: this.computeCurrentRating(),
      });
    }
  }

  private buildPitchCache(): void {
    if (typeof document === 'undefined') return;
    const offscreen = document.createElement('canvas');
    offscreen.width = PITCH.width;
    offscreen.height = PITCH.height;
    const octx = offscreen.getContext('2d');
    if (!octx) return;

    this.drawStaticPitchToContext(octx);
    this.drawFloodlightAtmosphere(octx);
    this.pitchCache = offscreen;
  }

  private render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // Deep night stadium surround
    ctx.fillStyle = '#09110D';
    ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);

    const { scale, offsetX, offsetY } = this.getViewportTransform();
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    if (this.pitchCache) {
      ctx.drawImage(this.pitchCache, 0, 0);
    } else {
      this.drawStaticPitchToContext(ctx);
    }

    // Dynamic goal nets (ripple on goal)
    this.drawGoalNet(ctx, 'left');
    this.drawGoalNet(ctx, 'right');

    this.drawParticles(ctx);

    // Draw actors sorted by Y for natural depth overlap
    const sortedActors = [...this.actors].sort((a, b) => a.y - b.y);
    for (const actor of sortedActors) {
      this.drawActor(ctx, actor);
    }

    this.drawBall(ctx);
    this.drawGoalFramesForeground(ctx);

    ctx.restore();
  }

  private drawStaticPitchToContext(ctx: CanvasRenderingContext2D): void {
    // Outer track / pitch apron
    ctx.fillStyle = '#112219';
    ctx.fillRect(0, 0, PITCH.width, PITCH.height);

    // Subtle stadium stand rows around perimeter
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 4;
    for (let i = 1; i <= 3; i++) {
      ctx.strokeRect(12 * i, 10 * i, PITCH.width - 24 * i, PITCH.height - 20 * i);
    }

    // Pitch turf base
    const fieldW = PLAYFIELD.right - PLAYFIELD.left;
    const fieldH = PLAYFIELD.bottom - PLAYFIELD.top;
    const stripeCount = 12;
    const stripeW = fieldW / stripeCount;

    for (let i = 0; i < stripeCount; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#1C6437' : '#17572F';
      ctx.fillRect(PLAYFIELD.left + i * stripeW, PLAYFIELD.top, stripeW + 0.5, fieldH);
    }

    // Subtle grass grain sheen
    const pitchGrad = ctx.createRadialGradient(
      PLAYFIELD.centerX,
      PLAYFIELD.centerY,
      80,
      PLAYFIELD.centerX,
      PLAYFIELD.centerY,
      640
    );
    pitchGrad.addColorStop(0, 'rgba(255,255,255,0.04)');
    pitchGrad.addColorStop(1, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = pitchGrad;
    ctx.fillRect(PLAYFIELD.left, PLAYFIELD.top, fieldW, fieldH);

    // Crisp white chalk lines
    ctx.strokeStyle = 'rgba(241, 245, 242, 0.85)';
    ctx.lineWidth = 2.6;
    ctx.strokeRect(PLAYFIELD.left, PLAYFIELD.top, fieldW, fieldH);

    // Halfway line
    ctx.beginPath();
    ctx.moveTo(PLAYFIELD.centerX, PLAYFIELD.top);
    ctx.lineTo(PLAYFIELD.centerX, PLAYFIELD.bottom);
    ctx.stroke();

    // Center circle & spot
    ctx.beginPath();
    ctx.arc(PLAYFIELD.centerX, PLAYFIELD.centerY, PITCH.centerCircleRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = 'rgba(241, 245, 242, 0.9)';
    ctx.beginPath();
    ctx.arc(PLAYFIELD.centerX, PLAYFIELD.centerY, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Left & right penalty boxes
    const penTop = PLAYFIELD.centerY - PITCH.penaltyAreaHeight / 2;
    ctx.strokeRect(PLAYFIELD.left, penTop, PITCH.penaltyAreaWidth, PITCH.penaltyAreaHeight);
    ctx.strokeRect(
      PLAYFIELD.right - PITCH.penaltyAreaWidth,
      penTop,
      PITCH.penaltyAreaWidth,
      PITCH.penaltyAreaHeight
    );

    // 6-yard boxes
    const sixW = 56;
    const sixH = 196;
    ctx.strokeRect(PLAYFIELD.left, PLAYFIELD.centerY - sixH / 2, sixW, sixH);
    ctx.strokeRect(PLAYFIELD.right - sixW, PLAYFIELD.centerY - sixH / 2, sixW, sixH);

    // Penalty spots
    ctx.beginPath();
    ctx.arc(PLAYFIELD.left + 106, PLAYFIELD.centerY, 3.5, 0, Math.PI * 2);
    ctx.arc(PLAYFIELD.right - 106, PLAYFIELD.centerY, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Penalty arcs
    ctx.beginPath();
    ctx.arc(PLAYFIELD.left + 106, PLAYFIELD.centerY, 72, -0.68, 0.68);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(PLAYFIELD.right - 106, PLAYFIELD.centerY, 72, Math.PI - 0.68, Math.PI + 0.68);
    ctx.stroke();

    // Corner arcs
    const cr = 18;
    ctx.beginPath();
    ctx.arc(PLAYFIELD.left, PLAYFIELD.top, cr, 0, Math.PI / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(PLAYFIELD.right, PLAYFIELD.top, cr, Math.PI / 2, Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(PLAYFIELD.left, PLAYFIELD.bottom, cr, -Math.PI / 2, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(PLAYFIELD.right, PLAYFIELD.bottom, cr, Math.PI, Math.PI * 1.5);
    ctx.stroke();
  }

  private drawGoalNet(ctx: CanvasRenderingContext2D, side: 'left' | 'right'): void {
    const x = side === 'left' ? PLAYFIELD.left - PITCH.goalDepth : PLAYFIELD.right;
    const y = PLAYFIELD.goalTop;
    const w = PITCH.goalDepth;
    const h = PITCH.goalWidth;

    const ripple =
      this.netRippleSide === side && this.netRippleTimer > 0
        ? Math.sin(this.netRippleTimer * 26) * 3.5 * this.netRippleTimer
        : 0;

    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x + (side === 'left' ? -ripple : 0), y, w + Math.abs(ripple), h);

    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = x; gx <= x + w; gx += 9) {
      ctx.moveTo(gx, y);
      ctx.lineTo(gx + ripple * 0.5, y + h);
    }
    for (let gy = y; gy <= y + h; gy += 11) {
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
    }
    ctx.stroke();
    ctx.restore();
  }

  private drawGoalFramesForeground(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 4;

    // Left frame
    ctx.beginPath();
    ctx.moveTo(PLAYFIELD.left, PLAYFIELD.goalTop);
    ctx.lineTo(PLAYFIELD.left - PITCH.goalDepth, PLAYFIELD.goalTop);
    ctx.lineTo(PLAYFIELD.left - PITCH.goalDepth, PLAYFIELD.goalBottom);
    ctx.lineTo(PLAYFIELD.left, PLAYFIELD.goalBottom);
    ctx.stroke();

    // Right frame
    ctx.beginPath();
    ctx.moveTo(PLAYFIELD.right, PLAYFIELD.goalTop);
    ctx.lineTo(PLAYFIELD.right + PITCH.goalDepth, PLAYFIELD.goalTop);
    ctx.lineTo(PLAYFIELD.right + PITCH.goalDepth, PLAYFIELD.goalBottom);
    ctx.lineTo(PLAYFIELD.right, PLAYFIELD.goalBottom);
    ctx.stroke();

    // Goalposts
    const posts = [
      [PLAYFIELD.left, PLAYFIELD.goalTop],
      [PLAYFIELD.left, PLAYFIELD.goalBottom],
      [PLAYFIELD.right, PLAYFIELD.goalTop],
      [PLAYFIELD.right, PLAYFIELD.goalBottom],
    ];
    ctx.fillStyle = '#FFFFFF';
    for (const [px, py] of posts) {
      ctx.beginPath();
      ctx.arc(px, py, 5.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawActor(ctx: CanvasRenderingContext2D, actor: Actor): void {
    const club = actor.team === 'home' ? this.config.homeClub : this.config.awayClub;
    const isGK = actor.role === 'GK';
    const primary = isGK
      ? actor.team === 'home'
        ? '#FACC15'
        : '#38BDF8'
      : club.primaryColor;
    const secondary = isGK ? '#0F172A' : club.secondaryColor;

    ctx.save();
    ctx.translate(actor.x, actor.y);

    // User highlight ring + call-for-pass wave + charge arc
    if (actor.isUser && this.config.mode === 'playable') {
      // Subtle emerald ground ring
      ctx.strokeStyle = '#34D399';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, actor.radius + 7, 0, Math.PI * 2);
      ctx.stroke();

      // Facing direction chevron
      const angle = Math.atan2(actor.facingY, actor.facingX);
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = '#34D399';
      ctx.beginPath();
      ctx.moveTo(actor.radius + 15, 0);
      ctx.lineTo(actor.radius + 9, -4.5);
      ctx.lineTo(actor.radius + 9, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Call for pass pulse ring
      if (this.passCallRingTimer > 0) {
        const progress = 1 - this.passCallRingTimer / 0.45;
        ctx.strokeStyle = `rgba(255,255,255,${1 - progress})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, actor.radius + 10 + progress * 24, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Shot power gauge arc right under boots when charging
      if (this.chargeActive && this.ball.ownerId === actor.id) {
        const ratio = clampVal(this.chargeTime / 0.72, 0, 1);
        ctx.strokeStyle = 'rgba(0,0,0,0.55)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(0, 0, actor.radius + 13, Math.PI * 0.7, Math.PI * 2.3);
        ctx.stroke();

        ctx.strokeStyle = ratio > 0.75 ? '#F59E0B' : '#10B981';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(
          0,
          0,
          actor.radius + 13,
          Math.PI * 0.7,
          Math.PI * 0.7 + Math.PI * 1.6 * ratio
        );
        ctx.stroke();
      }
    }

    // Enemy/AI tackle windup telegraph ring (clear 0.34s warning before slide!)
    if (actor.tackleWindup > 0) {
      const ang = Math.atan2(actor.tackleDirY, actor.tackleDirX);
      ctx.save();
      ctx.rotate(ang);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.9)';
      ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, actor.radius + 26, -0.45, 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // AI striker shot windup telegraph
    if (actor.shootWindup > 0) {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, actor.radius + 10, 0, Math.PI * 2 * (1 - actor.shootWindup / 0.3));
      ctx.stroke();
    }

    // Ground contact shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.beginPath();
    ctx.ellipse(0, 9, actor.radius * 0.95, actor.radius * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();

    // Distance-synced animated boots
    const stride = Math.sin(actor.stridePhase) * 6;
    const faceAngle = Math.atan2(actor.facingY, actor.facingX);
    ctx.save();
    ctx.rotate(faceAngle);
    ctx.scale(actor.scaleX, actor.scaleY);

    // Boots
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.ellipse(stride, -6.5, 5.2, 3, 0, 0, Math.PI * 2);
    ctx.ellipse(-stride, 6.5, 5.2, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Jersey shoulders / torso silhouette
    ctx.fillStyle = actor.hitFlash > 0 ? '#FFFFFF' : primary;
    ctx.strokeStyle = '#09110D';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, actor.radius * 0.88, actor.radius * 1.02, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Secondary kit stripe across torso
    if (actor.hitFlash <= 0) {
      ctx.fillStyle = secondary;
      ctx.beginPath();
      ctx.rect(-3.5, -actor.radius * 0.92, 7, actor.radius * 1.84);
      ctx.fill();
    }

    // Head + hair cap
    ctx.fillStyle = '#F3C9A5';
    ctx.strokeStyle = '#09110D';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(2.5, 0, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = actor.isUser ? '#1E293B' : '#292524';
    ctx.beginPath();
    ctx.arc(0.5, 0, 5.4, Math.PI * 0.55, Math.PI * 1.45);
    ctx.fill();

    ctx.restore();

    // Crisp shirt number badge above user or subtle label
    if (actor.isUser && this.config.mode === 'playable') {
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(10, 17, 14, 0.8)';
      const nameText = `${actor.shirtNumber} ${actor.label}`;
      const textW = ctx.measureText(nameText).width + 10;
      ctx.fillRect(-textW / 2, -actor.radius - 23, textW, 15);
      ctx.fillStyle = '#ECFDF5';
      ctx.fillText(nameText, 0, -actor.radius - 12);
    }

    ctx.restore();
  }

  private drawBall(ctx: CanvasRenderingContext2D): void {
    const b = this.ball;
    const heightScale = 1 + b.z / 210;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.ellipse(
      b.x + 2,
      b.y + 5,
      b.radius * (1.05 - Math.min(0.4, b.z / 300)),
      b.radius * 0.65,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();

    // Ball body elevated by z
    const drawY = b.y - b.z * 0.42;
    const r = b.radius * heightScale;
    ctx.save();
    ctx.translate(b.x, drawY);

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Classic pentagon panel detail
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      const alpha = clampVal(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.kind === 'confetti') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 8);
        ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha + 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawFloodlightAtmosphere(ctx: CanvasRenderingContext2D): void {
    // Subtle corner floodlight beams for authentic night-match stadium ambiance
    const corners = [
      [0, 0],
      [PITCH.width, 0],
      [0, PITCH.height],
      [PITCH.width, PITCH.height],
    ];
    for (const [cx, cy] of corners) {
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 340);
      g.addColorStop(0, 'rgba(236, 253, 245, 0.12)');
      g.addColorStop(1, 'rgba(236, 253, 245, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, PITCH.width, PITCH.height);
    }
  }
}
