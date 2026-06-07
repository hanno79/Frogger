"use client";

import { useGame } from "@/context/GameContext";

export function GameOver() {
  const { state, restart, toMenu } = useGame();
  const isNewRecord = state.score > 0 && state.score >= state.highScore;

  return (
    <div className="flex w-full flex-col items-center gap-5 rounded-xl border-4 border-slate-700 bg-slate-900 p-8 text-center shadow-2xl">
      <h2 className="text-3xl font-extrabold text-car-red">Game Over</h2>

      {isNewRecord && (
        <div className="rounded bg-powerup-yellow px-3 py-1 text-sm font-bold text-amber-950">
          🏆 Neuer High-Score!
        </div>
      )}

      <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-left">
        <span className="text-slate-400">Score</span>
        <span className="text-right font-bold text-powerup-yellow">
          {state.score}
        </span>
        <span className="text-slate-400">Frösche</span>
        <span className="text-right font-bold text-frog-green">
          {state.frogsDelivered}
        </span>
        <span className="text-slate-400">High-Score</span>
        <span className="text-right font-bold text-white">
          {state.highScore}
        </span>
      </div>

      <div className="flex gap-3">
        <button
          onClick={restart}
          className="rounded-lg bg-frog-green px-6 py-2 font-bold text-emerald-950 transition hover:scale-105 hover:bg-emerald-400"
        >
          Nochmal
        </button>
        <button
          onClick={toMenu}
          className="rounded-lg bg-slate-700 px-6 py-2 font-bold text-white transition hover:bg-slate-600"
        >
          Hauptmenü
        </button>
      </div>
    </div>
  );
}
