"use client";

import { useGame } from "@/context/GameContext";
import { useControls } from "@/hooks/useControls";
import { GameBoard } from "./GameBoard";
import { GameOver } from "./GameOver";
import { Hud } from "./Hud";
import { MainMenu } from "./MainMenu";
import { TouchControls } from "./TouchControls";

function PauseOverlay() {
  const { pause } = useGame();
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 rounded-lg bg-slate-950/80 backdrop-blur-sm">
      <h2 className="text-3xl font-extrabold text-white">Pause</h2>
      <button
        onClick={pause}
        className="rounded-lg bg-frog-green px-6 py-2 font-bold text-emerald-950 hover:bg-emerald-400"
      >
        Weiter
      </button>
      <p className="text-xs text-slate-400">Drücke P zum Fortsetzen</p>
    </div>
  );
}

export function Game() {
  const { state } = useGame();
  useControls();

  if (state.status === "menu") {
    return (
      <div className="w-full max-w-md">
        <MainMenu />
      </div>
    );
  }

  if (state.status === "gameover") {
    return (
      <div className="w-full max-w-md">
        <GameOver />
      </div>
    );
  }

  return (
    <div className="flex w-full max-w-xl flex-col items-center">
      <Hud />
      <div className="relative w-full">
        <GameBoard />
        {state.status === "paused" && <PauseOverlay />}
      </div>
      <TouchControls />
    </div>
  );
}
