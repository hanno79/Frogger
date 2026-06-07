import { START_COL, START_HP, START_ROW, TIME_LIMIT } from "@/game/constants";
import type { Car, GameState, Log } from "@/game/types";

/** Builds a deterministic "playing" state with no entities for unit tests. */
export function makeState(overrides: Partial<GameState> = {}): GameState {
  return {
    status: "playing",
    frog: {
      x: START_COL,
      row: START_ROW,
      hp: START_HP,
      speedBoost: false,
      shield: false,
    },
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
    powerUpTimer: 999,
    highScore: 0,
    muted: false,
    lastEvent: null,
    ...overrides,
  };
}

export function makeCar(over: Partial<Car> = {}): Car {
  return {
    id: "car-test",
    row: 1,
    x: 0,
    length: 1,
    velocity: 1,
    type: "standard",
    damage: 1,
    ...over,
  };
}

export function makeLog(over: Partial<Log> = {}): Log {
  return {
    id: "log-test",
    row: 4,
    x: 0,
    length: 3,
    velocity: 1,
    type: "standard",
    ...over,
  };
}

/** Deterministic RNG returning a fixed value (default 0). */
export const fixedRng = (value = 0) => () => value;
