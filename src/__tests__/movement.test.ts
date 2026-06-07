import { GOAL_ROW, GRID_COLS, JUMP_COOLDOWN, START_COL, START_ROW } from "@/game/constants";
import { jump } from "@/game/engine";
import { makeState } from "./helpers";

describe("Frosch Movement", () => {
  it("springt nach oben (row + 1)", () => {
    const s = jump(makeState(), "up");
    expect(s.frog.row).toBe(START_ROW + 1);
    expect(s.frog.x).toBe(START_COL);
    expect(s.lastEvent).toBe("jump");
  });

  it("springt nach unten, links und rechts korrekt", () => {
    const base = makeState({ frog: { x: 5, row: 2, hp: 3, speedBoost: false, shield: false } });
    expect(jump(base, "left").frog.x).toBe(4);
    expect(jump(base, "right").frog.x).toBe(6);
    expect(jump(base, "down").frog.row).toBe(1);
  });

  it("kann das Grid seitlich nicht verlassen", () => {
    const left = makeState({ frog: { x: 0, row: 1, hp: 3, speedBoost: false, shield: false } });
    expect(jump(left, "left").frog.x).toBe(0);
    const right = makeState({ frog: { x: GRID_COLS - 1, row: 1, hp: 3, speedBoost: false, shield: false } });
    expect(jump(right, "right").frog.x).toBe(GRID_COLS - 1);
  });

  it("kann nicht unter die Start-Zeile springen", () => {
    const s = jump(makeState({ frog: { x: 5, row: 0, hp: 3, speedBoost: false, shield: false } }), "down");
    expect(s.frog.row).toBe(0);
  });

  it("respektiert den Sprung-Cooldown", () => {
    const s = jump(makeState(), "up");
    expect(s.jumpCooldown).toBeCloseTo(JUMP_COOLDOWN);
    const blocked = jump(s, "up");
    expect(blocked.frog.row).toBe(s.frog.row);
  });

  it("bewegt sich nicht, wenn das Spiel nicht läuft", () => {
    const s = jump(makeState({ status: "paused" }), "up");
    expect(s.frog.row).toBe(START_ROW);
  });

  it("rundet die Spalte beim vertikalen Sprung von einem Baumstamm", () => {
    const s = makeState({ frog: { x: 4.7, row: 4, hp: 3, speedBoost: false, shield: false } });
    expect(jump(s, "up").frog.x).toBe(5);
  });

  it("erreicht das Ziel und liefert einen Frosch", () => {
    const s = makeState({ frog: { x: 6, row: GOAL_ROW - 1, hp: 3, speedBoost: false, shield: false } });
    const next = jump(s, "up");
    expect(next.frog.row).toBe(START_ROW);
    expect(next.frogsDelivered).toBe(1);
    expect(next.lastEvent).toBe("goal");
  });
});
