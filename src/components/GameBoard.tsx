"use client";

import { GRID_COLS, GRID_ROWS, LANES } from "@/game/constants";
import type { LaneType } from "@/game/types";
import { useGame } from "@/context/GameContext";
import { CarSprite, FrogSprite, LogSprite, PowerUpSprite } from "./entities";

const LANE_BG: Record<LaneType, string> = {
  grass: "#15803d",
  road: "#334155",
  river: "#1d4ed8",
  goal: "#22c55e",
};

function LaneStrip({ row, type }: { row: number; type: LaneType }) {
  const isGoal = type === "goal";
  return (
    <div
      className="absolute left-0 w-full"
      style={{
        bottom: `${(row / GRID_ROWS) * 100}%`,
        height: `${100 / GRID_ROWS}%`,
        backgroundColor: LANE_BG[type],
        borderTop: type === "road" ? "2px dashed rgba(255,255,255,0.25)" : "none",
      }}
    >
      {isGoal && (
        <div className="flex h-full items-center justify-center text-xs font-bold uppercase tracking-widest text-emerald-950">
          Ziel
        </div>
      )}
    </div>
  );
}

export function GameBoard() {
  const { state } = useGame();
  return (
    <div
      className="relative w-full overflow-hidden rounded-lg border-4 border-slate-700 bg-slate-900 shadow-2xl"
      style={{ aspectRatio: `${GRID_COLS} / ${GRID_ROWS}` }}
    >
      {LANES.map((lane) => (
        <LaneStrip key={lane.row} row={lane.row} type={lane.type} />
      ))}

      {state.logs.map((log) => (
        <LogSprite key={log.id} log={log} />
      ))}
      {state.cars.map((car) => (
        <CarSprite key={car.id} car={car} />
      ))}
      {state.powerUps.map((pu) => (
        <PowerUpSprite key={pu.id} powerUp={pu} />
      ))}

      <FrogSprite frog={state.frog} />
    </div>
  );
}
