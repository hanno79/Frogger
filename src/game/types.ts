// Frogger Traffic Rush - Domain Types

export type Direction = "up" | "down" | "left" | "right";

export type LaneType = "grass" | "road" | "river" | "goal";

export interface Lane {
  /** Row index (0 = bottom start zone, increasing upwards). */
  row: number;
  type: LaneType;
  /** Grid units per second (absolute). 0 for safe lanes. */
  speed: number;
  /** +1 = moves right, -1 = moves left. */
  direction: 1 | -1;
}

export type CarType = "standard" | "truck" | "sportscar";

export interface Car {
  id: string;
  row: number;
  /** Left edge position in grid columns (float). */
  x: number;
  /** Length in grid units. */
  length: number;
  /** Signed velocity in grid units per second. */
  velocity: number;
  type: CarType;
  /** Hit points removed from the frog on collision. */
  damage: number;
}

export type LogType = "standard" | "short" | "long";

export interface Log {
  id: string;
  row: number;
  /** Left edge position in grid columns (float). */
  x: number;
  length: number;
  velocity: number;
  type: LogType;
}

export type PowerUpType = "speed" | "shield" | "freeze" | "time";

export interface PowerUp {
  id: string;
  row: number;
  /** Column position in grid units (integer). */
  x: number;
  type: PowerUpType;
}

export interface Frog {
  /** Column position in grid units (float while riding a log). */
  x: number;
  /** Row index. */
  row: number;
  /** Remaining hit points. */
  hp: number;
  /** True while the speed boost power-up is active. */
  speedBoost: boolean;
  /** True while a shield is held. */
  shield: boolean;
}

export type GameStatus = "menu" | "playing" | "paused" | "gameover";

export interface GameState {
  status: GameStatus;
  frog: Frog;
  cars: Car[];
  logs: Log[];
  powerUps: PowerUp[];
  /** Score points accumulated this run. */
  score: number;
  /** Current score multiplier (resets to 1 on death). */
  multiplier: number;
  /** Number of frogs delivered to the goal this run. */
  frogsDelivered: number;
  /** Seconds remaining (counts down from TIME_LIMIT). */
  timeLeft: number;
  /** Remaining jump cooldown in seconds. */
  jumpCooldown: number;
  /** Remaining speed-boost duration in seconds. */
  speedBoostTimer: number;
  /** Remaining freeze duration in seconds (entities frozen while > 0). */
  freezeTimer: number;
  /** Seconds until the next power-up spawn attempt. */
  powerUpTimer: number;
  /** Persisted best score across runs. */
  highScore: number;
  /** Whether audio is muted. */
  muted: boolean;
  /** Transient flag set when a fatal hit just happened (for SFX/animation). */
  lastEvent: GameEvent | null;
}

export type GameEvent =
  | "jump"
  | "carHit"
  | "splash"
  | "powerup"
  | "goal"
  | "gameover";
