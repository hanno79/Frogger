// Frogger Traffic Rush - Entity spawning helpers (pure, RNG-injectable)
import {
  CAR_SPECS,
  GRID_COLS,
  LANES,
  LOG_SPECS,
  POWERUP_TYPES,
} from "./constants";
import type { Car, CarType, Log, LogType, PowerUp, PowerUpType } from "./types";

export type Rng = () => number;

let idCounter = 0;
export function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

function pick<T>(items: T[], rng: Rng): T {
  return items[Math.floor(rng() * items.length)];
}

const CAR_TYPES: CarType[] = ["standard", "standard", "truck", "sportscar"];
const LOG_TYPES: LogType[] = ["standard", "standard", "short", "long"];

/** Fills a single road row with cars spaced across the grid. */
export function spawnCarsForRow(
  row: number,
  baseSpeed: number,
  direction: 1 | -1,
  rng: Rng,
): Car[] {
  const cars: Car[] = [];
  const gap = 4 + Math.floor(rng() * 3); // 4..6 columns between cars
  let x = -Math.floor(rng() * gap);
  while (x < GRID_COLS + gap) {
    const type = pick(CAR_TYPES, rng);
    const spec = CAR_SPECS[type];
    const speed = spec.speedOverride ?? baseSpeed;
    cars.push({
      id: nextId("car"),
      row,
      x,
      length: spec.length,
      velocity: speed * direction,
      type,
      damage: spec.damage,
    });
    x += spec.length + gap;
  }
  return cars;
}

/** Fills a single river row with logs spaced across the grid. */
export function spawnLogsForRow(
  row: number,
  baseSpeed: number,
  direction: 1 | -1,
  rng: Rng,
): Log[] {
  const logs: Log[] = [];
  const gap = 2 + Math.floor(rng() * 2); // 2..3 columns between logs
  let x = -Math.floor(rng() * gap);
  while (x < GRID_COLS + gap) {
    const type = pick(LOG_TYPES, rng);
    const spec = LOG_SPECS[type];
    logs.push({
      id: nextId("log"),
      row,
      x,
      length: spec.length,
      velocity: baseSpeed * spec.speedFactor * direction,
      type,
    });
    x += spec.length + gap;
  }
  return logs;
}

/** Populates all road and river lanes. */
export function populateLanes(rng: Rng = Math.random): {
  cars: Car[];
  logs: Log[];
} {
  const cars: Car[] = [];
  const logs: Log[] = [];
  for (const lane of LANES) {
    if (lane.type === "road") {
      cars.push(...spawnCarsForRow(lane.row, lane.speed, lane.direction, rng));
    } else if (lane.type === "river") {
      logs.push(...spawnLogsForRow(lane.row, lane.speed, lane.direction, rng));
    }
  }
  return { cars, logs };
}

/** Creates a single power-up at a random position on a road/river/grass lane. */
export function spawnPowerUp(rng: Rng = Math.random): PowerUp {
  const candidateRows = LANES.filter(
    (l) => l.type === "road" || l.type === "river" || l.row === 0,
  ).map((l) => l.row);
  const row = pick(candidateRows, rng);
  const x = Math.floor(rng() * GRID_COLS);
  const type: PowerUpType = pick(POWERUP_TYPES, rng);
  return { id: nextId("pu"), row, x, type };
}
