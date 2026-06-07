// Frogger Traffic Rush - Frame update & input application (pure)
import {
  GOAL_BASE_POINTS,
  GOAL_ROW,
  GRID_COLS,
  JUMP_COOLDOWN,
  MAX_POWERUPS,
  POWERUP_SPAWN_INTERVAL,
  RIVER_ROWS,
  ROAD_ROWS,
  SPEED_BOOST_FACTOR,
  START_COL,
  START_ROW,
} from "./constants";
import {
  applyPowerUp,
  carHittingFrog,
  difficultyMultiplier,
  logUnderFrog,
} from "./logic";
import { spawnPowerUp, type Rng } from "./spawn";
import type { Direction, GameState } from "./types";

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

const GOAL_BASE = GOAL_BASE_POINTS;

function deliverFrog(state: GameState): void {
  state.score += GOAL_BASE * state.multiplier;
  state.frogsDelivered += 1;
  state.multiplier += 1;
  state.frog.x = START_COL;
  state.frog.row = START_ROW;
  state.lastEvent = "goal";
}

/** Applies a directional jump. Returns a new state. */
export function jump(state: GameState, dir: Direction): GameState {
  if (state.status !== "playing" || state.jumpCooldown > 0) return state;
  const s = cloneForFrame(state);
  const base = Math.round(s.frog.x);
  let newRow = s.frog.row;
  let newX = base;
  if (dir === "up") newRow = s.frog.row + 1;
  else if (dir === "down") newRow = s.frog.row - 1;
  else if (dir === "left") newX = base - 1;
  else if (dir === "right") newX = base + 1;

  newRow = clamp(newRow, START_ROW, GOAL_ROW);
  newX = clamp(newX, 0, GRID_COLS - 1);
  s.frog.row = newRow;
  s.frog.x = newX;
  s.lastEvent = "jump";
  s.jumpCooldown = JUMP_COOLDOWN * (s.frog.speedBoost ? SPEED_BOOST_FACTOR : 1);

  if (newRow === GOAL_ROW) deliverFrog(s);
  return s;
}

function cloneForFrame(state: GameState): GameState {
  return {
    ...state,
    frog: { ...state.frog },
    cars: state.cars,
    logs: state.logs,
    powerUps: state.powerUps,
    lastEvent: null,
  };
}

function moveEntities(state: GameState, dt: number, factor: number): void {
  state.cars = state.cars.map((c) => {
    let x = c.x + c.velocity * factor * dt;
    if (c.velocity > 0 && x > GRID_COLS) x = -c.length;
    else if (c.velocity < 0 && x + c.length < 0) x = GRID_COLS;
    return { ...c, x };
  });
  state.logs = state.logs.map((l) => {
    let x = l.x + l.velocity * factor * dt;
    if (l.velocity > 0 && x > GRID_COLS) x = -l.length;
    else if (l.velocity < 0 && x + l.length < 0) x = GRID_COLS;
    return { ...l, x };
  });
}

function handleFrogEnvironment(state: GameState, dt: number, factor: number): void {
  const { frog } = state;
  if (ROAD_ROWS.includes(frog.row)) {
    if (carHittingFrog(frog, state.cars)) hit(state, "carHit");
    return;
  }
  if (RIVER_ROWS.includes(frog.row)) {
    const log = logUnderFrog(frog, state.logs);
    if (!log) {
      hit(state, "splash");
      return;
    }
    if (state.freezeTimer <= 0) frog.x += log.velocity * factor * dt;
    if (frog.x < 0 || frog.x + 1 > GRID_COLS) hit(state, "splash");
  }
}

function hit(state: GameState, event: GameState["lastEvent"]): void {
  if (state.frog.shield) {
    state.frog.shield = false;
  } else {
    state.frog.hp -= 1;
    state.multiplier = 1;
    state.lastEvent = event;
  }
  state.frog.x = START_COL;
  state.frog.row = START_ROW;
  if (state.frog.hp <= 0) {
    state.status = "gameover";
    state.lastEvent = "gameover";
    if (state.score > state.highScore) state.highScore = state.score;
  }
}

function handlePowerUps(state: GameState, dt: number, rng: Rng): void {
  const px = Math.round(state.frog.x);
  const remaining = state.powerUps.filter((p) => {
    if (p.row === state.frog.row && p.x === px) {
      applyPowerUp(state, p.type);
      return false;
    }
    return true;
  });
  state.powerUps = remaining;
  state.powerUpTimer -= dt;
  if (state.powerUpTimer <= 0) {
    state.powerUpTimer = POWERUP_SPAWN_INTERVAL;
    if (state.powerUps.length < MAX_POWERUPS) {
      state.powerUps = [...state.powerUps, spawnPowerUp(rng)];
    }
  }
}

/** Advances the simulation by dt seconds. Returns a new state. */
export function tick(state: GameState, dt: number, rng: Rng = Math.random): GameState {
  if (state.status !== "playing") return state;
  const s = cloneForFrame(state);
  s.jumpCooldown = Math.max(0, s.jumpCooldown - dt);
  s.speedBoostTimer = Math.max(0, s.speedBoostTimer - dt);
  if (s.speedBoostTimer === 0) s.frog.speedBoost = false;
  s.freezeTimer = Math.max(0, s.freezeTimer - dt);
  s.timeLeft -= dt;
  if (s.timeLeft <= 0) {
    s.timeLeft = 0;
    s.status = "gameover";
    s.lastEvent = "gameover";
    if (s.score > s.highScore) s.highScore = s.score;
    return s;
  }
  const factor = difficultyMultiplier(s.frogsDelivered);
  if (s.freezeTimer <= 0) moveEntities(s, dt, factor);
  handleFrogEnvironment(s, dt, factor);
  if (s.status === "playing") handlePowerUps(s, dt, rng);
  return s;
}
