// Frogger Traffic Rush - Game Constants
import type { CarType, Lane, LogType, PowerUpType } from "./types";

/** Grid dimensions. */
export const GRID_COLS = 13;
export const GRID_ROWS = 8; // rows 0..7

/** Time-Attack: 2 minutes. */
export const TIME_LIMIT = 120;

/** Starting hit points. */
export const START_HP = 3;

/** Base points awarded when a frog reaches the goal. */
export const GOAL_BASE_POINTS = 100;

/** Points awarded for collecting any power-up. */
export const POWERUP_POINTS = 50;

/** Base jump cooldown in seconds (tuned for arcade feel). */
export const JUMP_COOLDOWN = 0.14;
/** Multiplier applied to the cooldown while the speed boost is active. */
export const SPEED_BOOST_FACTOR = 0.5;

/** Power-up effect durations (seconds). */
export const SPEED_BOOST_DURATION = 5;
export const FREEZE_DURATION = 3;
export const TIME_BONUS_SECONDS = 10;

/** Power-up spawning. */
export const POWERUP_SPAWN_INTERVAL = 8;
export const MAX_POWERUPS = 2;

/** Difficulty: each delivered frog speeds up the world by this fraction. */
export const DIFFICULTY_STEP = 0.06;
export const MAX_DIFFICULTY_MULTIPLIER = 2.5;

/** Lane layout from bottom (row 0) to top (row 7). */
export const LANES: Lane[] = [
  { row: 0, type: "grass", speed: 0, direction: 1 }, // start zone
  { row: 1, type: "road", speed: 1, direction: 1 }, // slow
  { row: 2, type: "road", speed: 2, direction: -1 }, // medium
  { row: 3, type: "road", speed: 3, direction: 1 }, // fast
  { row: 4, type: "river", speed: 1, direction: -1 }, // slow, left
  { row: 5, type: "river", speed: 2, direction: 1 }, // medium, right
  { row: 6, type: "river", speed: 3, direction: -1 }, // fast, left
  { row: 7, type: "goal", speed: 0, direction: 1 }, // goal zone
];

export const ROAD_ROWS = LANES.filter((l) => l.type === "road").map((l) => l.row);
export const RIVER_ROWS = LANES.filter((l) => l.type === "river").map(
  (l) => l.row,
);
export const GOAL_ROW = LANES.find((l) => l.type === "goal")!.row;
export const START_ROW = 0;
export const START_COL = Math.floor(GRID_COLS / 2);

/** Car archetype definitions. */
export interface CarSpec {
  length: number;
  damage: number;
  /** Speed override in grid/sec; when undefined the lane speed is used. */
  speedOverride?: number;
}

export const CAR_SPECS: Record<CarType, CarSpec> = {
  standard: { length: 1, damage: 1 },
  truck: { length: 2, damage: 2, speedOverride: 0.5 },
  sportscar: { length: 1, damage: 1, speedOverride: 5 },
};

/** Log archetype definitions. Speed factor multiplies the lane speed. */
export interface LogSpec {
  length: number;
  speedFactor: number;
}

export const LOG_SPECS: Record<LogType, LogSpec> = {
  standard: { length: 3, speedFactor: 1 },
  short: { length: 2, speedFactor: 1.4 },
  long: { length: 5, speedFactor: 0.7 },
};

export const POWERUP_TYPES: PowerUpType[] = [
  "speed",
  "shield",
  "freeze",
  "time",
];

/** Colors mirror the UI/UX spec palette. */
export const COLORS = {
  frog: "#22c55e",
  car: "#ef4444",
  water: "#3b82f6",
  powerup: "#fbbf24",
} as const;
