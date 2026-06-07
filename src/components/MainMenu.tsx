"use client";

import { TIME_LIMIT } from "@/game/constants";
import { useGame } from "@/context/GameContext";

export function MainMenu() {
  const { state, start } = useGame();

  return (
    <div className="flex w-full flex-col items-center gap-6 rounded-xl border-4 border-slate-700 bg-slate-900 p-8 text-center shadow-2xl">
      <div className="text-6xl">🐸</div>
      <h1 className="text-3xl font-extrabold sm:text-4xl">
        <span className="text-frog-green">Frogger</span>{" "}
        <span className="text-car-red">Traffic</span>{" "}
        <span className="text-powerup-yellow">Rush</span>
      </h1>
      <p className="max-w-sm text-sm text-slate-300">
        Überquere Straßen und Flüsse! Wie viele Frösche schaffst du in{" "}
        {TIME_LIMIT / 60} Minuten? Weiche Autos aus, springe auf Baumstämmen und
        jage den High-Score!
      </p>

      <div className="rounded-lg bg-slate-800 px-4 py-2 text-sm">
        <span className="text-slate-400">High-Score: </span>
        <span className="font-bold text-powerup-yellow">{state.highScore}</span>
      </div>

      <button
        onClick={start}
        className="rounded-lg bg-frog-green px-8 py-3 text-lg font-bold text-emerald-950 transition hover:scale-105 hover:bg-emerald-400"
      >
        Spiel starten
      </button>

      <div className="grid grid-cols-1 gap-1 text-xs text-slate-400 sm:grid-cols-2">
        <span>⌨️ WASD / Pfeiltasten: Bewegen</span>
        <span>📱 Swipe: Bewegen</span>
        <span>⏸ P: Pause</span>
        <span>🔄 R: Neustart</span>
      </div>
    </div>
  );
}
