import {
  GOAL_BASE_POINTS,
  GOAL_ROW,
  POWERUP_POINTS,
  SPEED_BOOST_DURATION,
  TIME_BONUS_SECONDS,
} from "@/game/constants";
import { jump, tick } from "@/game/engine";
import { applyPowerUp, difficultyMultiplier } from "@/game/logic";
import { makeState } from "./helpers";

function deliver(state = makeState()) {
  return jump(
    { ...state, jumpCooldown: 0, frog: { ...state.frog, row: GOAL_ROW - 1 } },
    "up",
  );
}

describe("Score System", () => {
  it("vergibt 100 Punkte × Multiplikator pro Frosch", () => {
    const s1 = deliver();
    expect(s1.score).toBe(GOAL_BASE_POINTS * 1);
    expect(s1.multiplier).toBe(2);
    const s2 = deliver(s1);
    expect(s2.score).toBe(GOAL_BASE_POINTS * 1 + GOAL_BASE_POINTS * 2);
    expect(s2.multiplier).toBe(3);
  });

  it("setzt den Multiplikator beim Tod zurück", () => {
    const s = makeState({ multiplier: 4, frog: { x: 5, row: 1, hp: 3, speedBoost: false, shield: false }, cars: [{ id: "c", row: 1, x: 5, length: 1, velocity: 0, type: "standard", damage: 1 }] });
    const next = tick(s, 0.016);
    expect(next.multiplier).toBe(1);
  });
});

describe("Power-ups", () => {
  it("Speed Boost aktiviert Boost und vergibt Punkte", () => {
    const s = makeState();
    applyPowerUp(s, "speed");
    expect(s.frog.speedBoost).toBe(true);
    expect(s.speedBoostTimer).toBe(SPEED_BOOST_DURATION);
    expect(s.score).toBe(POWERUP_POINTS);
  });

  it("Shield setzt Schild", () => {
    const s = makeState();
    applyPowerUp(s, "shield");
    expect(s.frog.shield).toBe(true);
  });

  it("Freeze setzt Freeze-Timer", () => {
    const s = makeState();
    applyPowerUp(s, "freeze");
    expect(s.freezeTimer).toBeGreaterThan(0);
  });

  it("Time Bonus verlängert die Zeit", () => {
    const s = makeState({ timeLeft: 50 });
    applyPowerUp(s, "time");
    expect(s.timeLeft).toBe(50 + TIME_BONUS_SECONDS);
  });

  it("wird beim Überlaufen eingesammelt", () => {
    const s = makeState({
      frog: { x: 5, row: 1, hp: 3, speedBoost: false, shield: false },
      powerUps: [{ id: "p", row: 1, x: 5, type: "time" }],
      powerUpTimer: 999,
    });
    const next = tick(s, 0.016);
    expect(next.powerUps).toHaveLength(0);
    expect(next.score).toBe(POWERUP_POINTS);
  });
});

describe("Difficulty Scaling", () => {
  it("erhöht den Faktor mit gelieferten Fröschen", () => {
    expect(difficultyMultiplier(0)).toBe(1);
    expect(difficultyMultiplier(10)).toBeGreaterThan(1);
  });

  it("wird gedeckelt", () => {
    expect(difficultyMultiplier(1000)).toBeLessThanOrEqual(2.5);
  });
});
