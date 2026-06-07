"use client";

import { START_HP } from "@/game/constants";
import { useGame } from "@/context/GameContext";

function formatTime(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

export function Hud() {
  const { state, pause, mute } = useGame();
  const lowTime = state.timeLeft <= 15;

  return (
    <div className="mb-2 flex w-full items-center justify-between gap-2 text-sm sm:text-base">
      <div className="flex flex-col">
        <span className="text-slate-400">Score</span>
        <span className="font-bold text-powerup-yellow">{state.score}</span>
      </div>

      <div className="flex flex-col items-center">
        <span className="text-slate-400">Multiplikator</span>
        <span className="font-bold text-frog-green">×{state.multiplier}</span>
      </div>

      <div className="flex flex-col items-center">
        <span className="text-slate-400">Zeit</span>
        <span
          className={`font-bold ${lowTime ? "animate-pulse text-car-red" : "text-white"}`}
        >
          {formatTime(state.timeLeft)}
        </span>
      </div>

      <div className="flex flex-col items-center">
        <span className="text-slate-400">Leben</span>
        <span className="font-bold text-car-red">
          {"❤️".repeat(Math.max(0, state.frog.hp))}
          <span className="text-slate-600">
            {"♡".repeat(Math.max(0, START_HP - state.frog.hp))}
          </span>
        </span>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={mute}
          className="rounded bg-slate-700 px-2 py-1 text-xs hover:bg-slate-600"
          aria-label={state.muted ? "Ton an" : "Ton aus"}
        >
          {state.muted ? "🔇" : "🔊"}
        </button>
        <button
          onClick={pause}
          className="rounded bg-slate-700 px-2 py-1 text-xs hover:bg-slate-600"
          aria-label="Pause"
        >
          ⏸
        </button>
      </div>
    </div>
  );
}
