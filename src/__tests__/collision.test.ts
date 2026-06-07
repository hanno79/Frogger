import { START_COL, START_ROW } from "@/game/constants";
import { tick } from "@/game/engine";
import { carHittingFrog, logUnderFrog } from "@/game/logic";
import { makeCar, makeLog, makeState } from "./helpers";

describe("Auto-Kollision", () => {
  it("erkennt eine Überlappung in derselben Lane", () => {
    const frog = { x: 5, row: 1, hp: 3, speedBoost: false, shield: false };
    expect(carHittingFrog(frog, [makeCar({ row: 1, x: 5 })])).not.toBeNull();
  });

  it("ignoriert Autos in anderen Lanes", () => {
    const frog = { x: 5, row: 1, hp: 3, speedBoost: false, shield: false };
    expect(carHittingFrog(frog, [makeCar({ row: 2, x: 5 })])).toBeNull();
  });

  it("zieht bei Treffer ein Leben ab und setzt den Frosch zurück", () => {
    const s = makeState({
      frog: { x: 5, row: 1, hp: 3, speedBoost: false, shield: false },
      cars: [makeCar({ row: 1, x: 5, velocity: 0 })],
    });
    const next = tick(s, 0.016);
    expect(next.frog.hp).toBe(2);
    expect(next.frog.row).toBe(START_ROW);
    expect(next.frog.x).toBe(START_COL);
    expect(next.multiplier).toBe(1);
    expect(next.lastEvent).toBe("carHit");
  });

  it("ein Schild absorbiert den Treffer ohne Lebensverlust", () => {
    const s = makeState({
      frog: { x: 5, row: 1, hp: 3, speedBoost: false, shield: true },
      cars: [makeCar({ row: 1, x: 5, velocity: 0 })],
    });
    const next = tick(s, 0.016);
    expect(next.frog.hp).toBe(3);
    expect(next.frog.shield).toBe(false);
  });

  it("Game Over bei 0 HP", () => {
    const s = makeState({
      frog: { x: 5, row: 1, hp: 1, speedBoost: false, shield: false },
      cars: [makeCar({ row: 1, x: 5, velocity: 0 })],
      score: 250,
    });
    const next = tick(s, 0.016);
    expect(next.status).toBe("gameover");
    expect(next.highScore).toBe(250);
  });
});

describe("Wasser-Kollision", () => {
  it("erkennt den Baumstamm unter dem Frosch", () => {
    const frog = { x: 3, row: 4, hp: 3, speedBoost: false, shield: false };
    expect(logUnderFrog(frog, [makeLog({ row: 4, x: 2, length: 3 })])).not.toBeNull();
  });

  it("ertrinkt ohne Baumstamm im Wasser", () => {
    const s = makeState({
      frog: { x: 5, row: 4, hp: 3, speedBoost: false, shield: false },
      logs: [],
    });
    const next = tick(s, 0.016);
    expect(next.frog.hp).toBe(2);
    expect(next.lastEvent).toBe("splash");
    expect(next.frog.row).toBe(START_ROW);
  });

  it("der Frosch treibt mit dem Baumstamm", () => {
    const s = makeState({
      frog: { x: 5, row: 4, hp: 3, speedBoost: false, shield: false },
      logs: [makeLog({ row: 4, x: 4, length: 3, velocity: 2 })],
      frogsDelivered: 0,
    });
    const next = tick(s, 0.1);
    expect(next.frog.x).toBeGreaterThan(5);
    expect(next.frog.hp).toBe(3);
  });
});
