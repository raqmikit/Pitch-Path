import { Club, FormationId, MatchEvent, DetailedMatchStats, SquadPlayer, TacticalSetup, AdvancedTacticsState, TacticalSlotAssignment } from '../../types/career';

/**
 * Official FIFA regulation pitch dimensions in meters.
 * Coordinate system:
 *  - X: length along touchlines (-52.5 = home goal line, +52.5 = away goal line)
 *  - Y: vertical height above pitch (0 = turf surface)
 *  - Z: width across pitch (-34 = north touchline, +34 = south touchline)
 */
export const PITCH_3D = {
  length: 105,
  width: 68,
  halfLength: 52.5,
  halfWidth: 34,
  goalWidth: 7.32,
  halfGoalWidth: 3.66,
  goalHeight: 2.44,
  goalDepth: 2.5,
  postRadius: 0.08,
  penaltyAreaLength: 16.5,
  penaltyAreaHalfWidth: 20.16,
  sixYardLength: 5.5,
  sixYardHalfWidth: 9.16,
  centerCircleRadius: 9.15,
  penaltySpotDist: 11.0,
  ballRadius: 0.22,
} as const;

export type TeamSide = 'home' | 'away';
export type PlayerSlotRole = 'GK' | 'DEF' | 'MID' | 'FWD';
export type MatchViewMode = '3d_play' | '3d_coach' | '2d_tactical';
export type ControlAssistMode = 'assisted' | 'semi' | 'manual';

export type WeatherPreset = 'daylight' | 'sunset' | 'night' | 'rain' | 'snow' | 'fog';

export type QualityPreset = 'ultra_low' | 'low' | 'medium' | 'high' | 'ultra';

export type CameraPreset =
  | 'broadcast'
  | 'dynamic'
  | 'tele'
  | 'wide'
  | 'tactical'
  | 'top_down'
  | 'behind_player'
  | 'coach'
  | 'goalkeeper'
  | 'cinematic';

export type PlayerAnimState =
  | 'idle'
  | 'walk'
  | 'jog'
  | 'sprint'
  | 'dribble'
  | 'pass'
  | 'shoot'
  | 'tackle'
  | 'dive'
  | 'celebrate'
  | 'stunned';

export type TouchlineShoutId =
  | 'encourage'
  | 'press_high'
  | 'drop_deep'
  | 'attack_all_out'
  | 'calm_down';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface SimPlayer3D {
  id: string;
  squadId?: string;
  tacticalAssignment?: TacticalSlotAssignment;
  team: TeamSide;
  role: PlayerSlotRole;
  slotIndex: number; // 0..10
  name: string;
  shirtNumber: number;
  isCaptain: boolean;
  isControlled: boolean;
  // Physical build & appearance (deterministic per player)
  heightM: number; // 1.70..1.98
  buildScale: number; // 0.90..1.12
  skinTone: string;
  hairColor: string;
  bootColor: string;
  preferredFoot: 'right' | 'left';
  // Position & locomotion (meters, m/s)
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  facingAngle: number; // radians in XZ plane (0 = +X, PI/2 = +Z)
  angularVel: number;
  homeAnchorX: number;
  homeAnchorZ: number;
  // Attributes (40..99)
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
  goalkeeping: number;
  // Live condition & discipline
  stamina: number; // 0..1
  moraleBoost: number; // -0.1..0.15 from shouts
  yellowCards: number;
  goals: number;
  assists: number;
  // Animation & action timers
  animState: PlayerAnimState;
  stridePhase: number;
  actionTimer: number;
  kickCooldown: number;
  tackleCooldown: number;
  skillCooldown?: number;
  tackleTimer: number;
  tackleDirX: number;
  tackleDirZ: number;
  diveDirZ: number;
  stunTimer: number;
  aiDecisionTimer: number;
  aiTargetX: number;
  aiTargetZ: number;
  aiIntent: string;
}

export interface SimBall3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  spinX: number; // topspin / backspin rad/s
  spinY: number; // side curl (Magnus) rad/s
  spinZ: number;
  radius: number;
  ownerId: string | null;
  lastTouchTeam: TeamSide | null;
  lastTouchPlayerId: string | null;
  prevTouchPlayerId: string | null;
  prevTouchTeam: TeamSide | null;
  // Offside tracking at exact moment of pass release
  passReleaseTeam: TeamSide | null;
  passReleaseOffsideLineX: number;
  passReleaseEligibleOffsideIds: string[];
}

export interface BenchSubPlayer {
  id: string;
  name: string;
  role: PlayerSlotRole;
  shirtNumber: number;
  ca: number;
  stamina: number;
  used: boolean;
}

export interface MatchStats3D {
  homePossessionTicks: number;
  awayPossessionTicks: number;
  homeShots: number;
  awayShots: number;
  homeShotsOnTarget: number;
  awayShotsOnTarget: number;
  homeBigChances: number;
  awayBigChances: number;
  homePassesAttempted: number;
  homePassesCompleted: number;
  awayPassesAttempted: number;
  awayPassesCompleted: number;
  homeXG: number;
  awayXG: number;
  homeCorners: number;
  awayCorners: number;
  homeFouls: number;
  awayFouls: number;
  homeOffsides: number;
  awayOffsides: number;
  homeSaves: number;
  awaySaves: number;
  homeTacklesWon: number;
  awayTacklesWon: number;
  homeYellowCards: number;
  awayYellowCards: number;
}

export interface ReplayPlayerFrame {
  id: string;
  x: number;
  y: number;
  z: number;
  facingAngle: number;
  animState: PlayerAnimState;
  stridePhase: number;
  diveDirZ: number;
}

export interface ReplayFrame3D {
  clockMinute: number;
  ballX: number;
  ballY: number;
  ballZ: number;
  ballVx: number;
  ballVy: number;
  ballVz: number;
  players: ReplayPlayerFrame[];
}

export type MatchPhase =
  | 'kickoff'
  | 'live'
  | 'goal_celebration'
  | 'set_piece'
  | 'halftime'
  | 'fulltime';

export type SetPieceKind = 'throw_in' | 'corner' | 'goal_kick' | 'free_kick' | 'offside';

export interface SetPieceState {
  kind: SetPieceKind;
  team: TeamSide;
  x: number;
  z: number;
  timer: number;
}

export interface DebugOverlayOptions {
  enabled: boolean;
  showBallTrajectory: boolean;
  showOffsideLines: boolean;
  showTacticalZones: boolean;
  showAIDecisions: boolean;
  showPassingOptions: boolean;
}

export interface UserInputSnapshot {
  moveX: number; // -1..1 in screen-aligned pitch space
  moveZ: number; // -1..1
  sprint: boolean;
  shootCharge: number; // 0..1 while holding
  shootReleased: boolean;
  shootChargeOnRelease: number;
  finesseModifier: boolean;
  shortPassPressed: boolean;
  throughBallPressed: boolean;
  lobCrossPressed: boolean;
  tacklePressed: boolean;
  switchPlayerPressed: boolean;
  skillBurstPressed?: boolean;
  assistMode: ControlAssistMode;
}

export interface SoundEvent3D {
  kind: 'kick' | 'pass' | 'tackle' | 'post' | 'whistle_short' | 'whistle_long' | 'goal_roar' | 'save' | 'crowd_oooh' | 'net';
  x: number; // world X for spatial stereo panning
  intensity: number; // 0..1
}

export interface ParticleEvent3D {
  kind: 'turf' | 'kick_spark' | 'post_spark' | 'confetti' | 'save_burst';
  x: number;
  y: number;
  z: number;
  color: string;
  count: number;
}

export interface UnifiedMatchState {
  seed: number;
  elapsedSeconds: number;
  matchDurationSeconds: number;
  clockMinute: number;
  stoppageMinutes: number;
  half: 1 | 2;
  phase: MatchPhase;
  phaseTimer: number;
  setPiece: SetPieceState | null;
  homeClub: Club;
  awayClub: Club;
  userTeam: TeamSide;
  homeTactics: TacticalSetup;
  awayTactics: TacticalSetup;
  weather: WeatherPreset;
  homeGoals: number;
  awayGoals: number;
  players: SimPlayer3D[];
  departedPlayers?: SimPlayer3D[];
  userBench: BenchSubPlayer[];
  subsUsed: number;
  maxSubs: number;
  ball: SimBall3D;
  stats: MatchStats3D;
  events: MatchEvent[];
  scorersSummaryAr: string[];
  bannerText: string | null;
  bannerSubtext: string | null;
  bannerTeamColor: string | null;
  bannerTimer: number;
  netRippleSide: TeamSide | null;
  netRippleTimer: number;
  hitstopTimer: number;
  trauma: number;
  crowdExcitement: number; // 0..1 drives stadium crowd animation
  activeShoutAr: string | null;
  activeShoutTimer: number;
  lastPassTargetId: string | null;
  // Queues drained each render tick
  soundQueue: SoundEvent3D[];
  particleQueue: ParticleEvent3D[];
  // Replay circular buffer (max 90 frames @ 15Hz = 6 seconds)
  replayBuffer: ReplayFrame3D[];
  replayRecordAccum: number;
  lastGoalReplay: ReplayFrame3D[] | null;
}

export interface HudSnapshot3D {
  homeActivePlayers?: number;
  awayActivePlayers?: number;
  userLineup?: {slotIndex:number;playerId?:string;role:PlayerSlotRole;assignment?:TacticalSlotAssignment}[];
  homeGoals: number;
  awayGoals: number;
  clockMinute: number;
  stoppageMinutes: number;
  half: 1 | 2;
  phase: MatchPhase;
  controlledPlayerName: string;
  controlledPlayerNumber: number;
  controlledPlayerRole: PlayerSlotRole;
  controlledPlayerStamina: number;
  userHasPossession?: boolean;
  controlledIsCarrier?: boolean;
  passTargetName?: string | null;
  passTargetNumber?: number | null;
  cameraOrbitDeg?: number;
  cameraZoom?: number;
  hasWaypoint?: boolean;
  matchRating: number;
  possessionHomePct: number;
  shotsHome: number;
  shotsAway: number;
  xgHome: number;
  xgAway: number;
  bannerText: string | null;
  bannerSubtext: string | null;
  bannerTeamColor: string | null;
  activeShoutAr: string | null;
  viewMode: MatchViewMode;
  cameraPreset: CameraPreset;
  weather: WeatherPreset;
  quality: QualityPreset;
  assistMode: ControlAssistMode;
  isReplayActive: boolean;
  replayProgress: number;
  replaySpeed: number;
  hasReplayAvailable: boolean;
  subsUsed: number;
  maxSubs: number;
  userTactics: TacticalSetup;
  fps: number;
  frameTimeMs: number;
  drawCalls: number;
  lastEventAr: string | null;
}

export interface Match3DCompletionPayload {
  homeGoals: number;
  awayGoals: number;
  matchRating: number;
  stats: DetailedMatchStats;
  events: MatchEvent[];
  scorersSummaryAr: string[];
  userScorers: Array<{ playerId: string; playerName: string; isAssist?: boolean }>;
}

export interface Match3DEngineConfig {
  mode: 'attract' | 'playable';
  homeClub: Club;
  awayClub: Club;
  playerClubId: string;
  userSquad?: SquadPlayer[];
  userTactics?: TacticalSetup;
  userAdvancedTactics?: AdvancedTacticsState;
  weather?: WeatherPreset;
  initialViewMode?: MatchViewMode;
  matchDurationSeconds?: number;
  seed?: number;
  onHudUpdate?: (snapshot: HudSnapshot3D) => void;
  onStaminaChange?: (staminaRatio: number, ghostRatio: number, chargeRatio: number) => void;
  onMatchEnd?: (payload: Match3DCompletionPayload) => void;
}
