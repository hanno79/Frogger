"use client";

import { memo } from "react";
import { GRID_COLS, GRID_ROWS } from "@/game/constants";
import type { Car, Frog as FrogModel, Log, PowerUp } from "@/game/types";

const colPct = (x: number) => (x / GRID_COLS) * 100;
const rowPct = (row: number) => (row / GRID_ROWS) * 100;
const cellW = 100 / GRID_COLS;
const cellH = 100 / GRID_ROWS;

const CAR_COLORS: Record<Car["type"], string> = {
  standard: "#ef4444",
  truck: "#3b82f6",
  sportscar: "#fbbf24",
};

const LOG_COLORS: Record<Log["type"], string> = {
  standard: "#8b5a2b",
  short: "#5c3a1e",
  long: "#b07a45",
};

const POWERUP_ICON: Record<PowerUp["type"], string> = {
  speed: "⚡",
  shield: "🛡️",
  freeze: "❄️",
  time: "⏱️",
};

export const CarSprite = memo(function CarSprite({ car }: { car: Car }) {
  return (
    <div
      className="absolute rounded-md border border-black/30 shadow-md"
      style={{
        left: `${colPct(car.x)}%`,
        bottom: `${rowPct(car.row)}%`,
        width: `${cellW * car.length}%`,
        height: `${cellH}%`,
        backgroundColor: CAR_COLORS[car.type],
        padding: "2px",
      }}
      aria-hidden
    />
  );
});

export const LogSprite = memo(function LogSprite({ log }: { log: Log }) {
  return (
    <div
      className="absolute rounded-lg border border-black/20"
      style={{
        left: `${colPct(log.x)}%`,
        bottom: `${rowPct(log.row)}%`,
        width: `${cellW * log.length}%`,
        height: `${cellH}%`,
        backgroundColor: LOG_COLORS[log.type],
        backgroundImage:
          "repeating-linear-gradient(90deg, rgba(0,0,0,0.12) 0 6px, transparent 6px 14px)",
      }}
      aria-hidden
    />
  );
});

export const PowerUpSprite = memo(function PowerUpSprite({
  powerUp,
}: {
  powerUp: PowerUp;
}) {
  return (
    <div
      className="powerup-glow absolute flex items-center justify-center rounded-full bg-powerup-yellow text-[2.4vmin]"
      style={{
        left: `${colPct(powerUp.x)}%`,
        bottom: `${rowPct(powerUp.row)}%`,
        width: `${cellW}%`,
        height: `${cellH}%`,
      }}
      title={powerUp.type}
    >
      <span>{POWERUP_ICON[powerUp.type]}</span>
    </div>
  );
});

export function FrogSprite({ frog }: { frog: FrogModel }) {
  return (
    <div
      key={`${frog.row}-${Math.round(frog.x)}`}
      className="frog-hop absolute z-10 flex items-center justify-center"
      style={{
        left: `${colPct(frog.x)}%`,
        bottom: `${rowPct(frog.row)}%`,
        width: `${cellW}%`,
        height: `${cellH}%`,
      }}
    >
      <div
        className="flex h-[88%] w-[88%] items-center justify-center rounded-full text-[2.4vmin]"
        style={{
          backgroundColor: "#22c55e",
          boxShadow: frog.shield
            ? "0 0 0 3px rgba(34,197,94,0.9), 0 0 10px 3px rgba(34,197,94,0.7)"
            : "0 2px 4px rgba(0,0,0,0.4)",
          outline: frog.speedBoost ? "2px dashed #fbbf24" : "none",
        }}
        role="img"
        aria-label="Frosch"
      >
        🐸
      </div>
    </div>
  );
}
