import { GRID_COLS, START_HP, TIME_LIMIT } from "@/game/constants";
import { tick } from "@/game/engine";
import {
  createInitialState,
  returnToMenu,
  startGame,
  toggleMute,
  togglePause,
} from "@/game/logic";
import { populateLanes } from "@/game/spawn";
import { fixedRng, makeState } from "./helpers";

describe("State-Transitions", () => {
  it("startet im Menü mit vollen Werten", () => {
    const s = createInitialState(500);
    expect(s.status).toBe("menu");
    expect(s.frog.hp).toBe(START_HP);
    expect(s.timeLeft).toBe(TIME_LIMIT);
    expect(s.highScore).toBe(500);
  });

  it("startGame befüllt Lanes und setzt status=playing", () => {
    const s = startGame(createInitialState(), Math.random);
    expect(s.status).toBe("playing");
    expect(s.cars.length).toBeGreaterThan(0);
    expect(s.logs.length).toBeGreaterThan(0);
  });

  it("togglePause wechselt zwischen playing und paused", () => {
    const playing = makeState();
    const paused = togglePause(playing);
    expect(paused.status).toBe("paused");
    expect(togglePause(paused).status).toBe("playing");
  });

  it("toggleMute schaltet stumm", () => {
    expect(toggleMute(makeState()).muted).toBe(true);
  });

  it("returnToMenu behält den High-Score", () => {
    const s = returnToMenu(makeState({ highScore: 999, score: 100 }));
    expect(s.status).toBe("menu");
    expect(s.highScore).toBe(999);
    expect(s.score).toBe(0);
  });
});

describe("Tick / Zeit", () => {
  it("zählt die Zeit herunter", () => {
    const next = tick(makeState({ timeLeft: 10 }), 1);
    expect(next.timeLeft).toBeCloseTo(9);
  });

  it("beendet das Spiel, wenn die Zeit abläuft", () => {
    const next = tick(makeState({ timeLeft: 0.5, score: 120 }), 1);
    expect(next.status).toBe("gameover");
    expect(next.highScore).toBe(120);
  });

  it("friert Entities während Freeze ein", () => {
    const s = makeState({
      frog: { x: 5, row: 0, hp: 3, speedBoost: false, shield: false },
      cars: [{ id: "c", row: 1, x: 3, length: 1, velocity: 5, type: "standard", damage: 1 }],
      freezeTimer: 2,
    });
    const next = tick(s, 0.1);
    expect(next.cars[0].x).toBe(3);
  });

  it("tick ist ein No-Op außerhalb von playing", () => {
    const menu = createInitialState();
    expect(tick(menu, 1)).toBe(menu);
  });
});

describe("Spawn", () => {
  it("populateLanes ist mit fixem RNG deterministisch", () => {
    const a = populateLanes(fixedRng(0.5));
    const b = populateLanes(fixedRng(0.5));
    expect(a.cars.length).toBe(b.cars.length);
    expect(a.logs.length).toBe(b.logs.length);
  });

  it("Autos bewegen sich und wrappen am Rand", () => {
    const s = makeState({
      cars: [{ id: "c", row: 1, x: GRID_COLS - 0.1, length: 1, velocity: 5, type: "standard", damage: 1 }],
    });
    const next = tick(s, 0.5);
    expect(next.cars[0].x).toBeLessThan(0);
  });
});
