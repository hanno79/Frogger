// Frogger Traffic Rush - Core game logic (pure, framework-agnostic)
import {
  DIFFICULTY_STEP,
  FREEZE_DURATION,
  MAX_DIFFICULTY_MULTIPLIER,
  POWERUP_POINTS,
  POWERUP_SPAWN_INTERVAL,
  SPEED_BOOST_DURATION,
  START_COL,
  START_HP,
  START_ROW,
  TIME_BONUS_SECONDS,
  TIME_LIMIT,
} from "./constants";
import { populateLanes, type Rng } from "./spawn";
import type { Car, GameState, Log, PowerUpType } from "./types";

export function difficultyMultiplier(frogsDelivered: number): number {
  return Math.min(
    MAX_DIFFICULTY_MULTIPLIER,
    1 + frogsDelivered * DIFFICULTY_STEP,
  );
}

export function createInitialState(highScore = 0, muted = false): GameState {
  return {
    status: "menu",
    frog: { x: START_COL, row: START_ROW, hp: START_HP, speedBoost: false, shield: false },
    cars: [],
    logs: [],
    powerUps: [],
    score: 0,
    multiplier: 1,
    frogsDelivered: 0,
    timeLeft: TIME_LIMIT,
    jumpCooldown: 0,
    speedBoostTimer: 0,
    freezeTimer: 0,
    powerUpTimer: POWERUP_SPAWN_INTERVAL,
    highScore,
    muted,
    lastEvent: null,
  };
}

export function startGame(state: GameState, rng: Rng = Math.random): GameState {
  const { cars, logs } = populateLanes(rng);
  return {
    ...createInitialState(state.highScore, state.muted),
    status: "playing",
    cars,
    logs,
  };
}

/** Returns the log the frog is currently standing on, or null. */
export function logUnderFrog(frog: GameState["frog"], logs: Log[]): Log | null {
  const center = frog.x + 0.5;
  for (const log of logs) {
    if (log.row !== frog.row) continue;
    if (center >= log.x && center <= log.x + log.length) return log;
  }
  return null;
}

/** Returns a car colliding with the frog, or null. */
export function carHittingFrog(frog: GameState["frog"], cars: Car[]): Car | null {
  for (const car of cars) {
    if (car.row !== frog.row) continue;
    if (frog.x < car.x + car.length && frog.x + 1 > car.x) return car;
  }
  return null;
}

/** Pause / resume toggle. Only valid while playing or paused. */
export function togglePause(state: GameState): GameState {
  if (state.status === "playing") return { ...state, status: "paused" };
  if (state.status === "paused") return { ...state, status: "playing" };
  return state;
}

/** Restart a fresh run, keeping the persisted high score and mute setting. */
export function restart(state: GameState, rng: Rng = Math.random): GameState {
  return startGame(state, rng);
}

export function toggleMute(state: GameState): GameState {
  return { ...state, muted: !state.muted };
}

export function returnToMenu(state: GameState): GameState {
  return createInitialState(state.highScore, state.muted);
}

export function applyPowerUp(state: GameState, type: PowerUpType): void {
  switch (type) {
    case "speed":
      state.frog.speedBoost = true;
      state.speedBoostTimer = SPEED_BOOST_DURATION;
      break;
    case "shield":
      state.frog.shield = true;
      break;
    case "freeze":
      state.freezeTimer = FREEZE_DURATION;
      break;
    case "time":
      state.timeLeft += TIME_BONUS_SECONDS;
      break;
  }
  state.score += POWERUP_POINTS;
  state.lastEvent = "powerup";
}
