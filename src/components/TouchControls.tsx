"use client";

import { useGame } from "@/context/GameContext";
import type { Direction } from "@/game/types";

function DirButton({
  dir,
  label,
  className,
}: {
  dir: Direction;
  label: string;
  className?: string;
}) {
  const { move } = useGame();
  const handle = (e: React.PointerEvent) => {
    e.preventDefault();
    move(dir);
  };
  return (
    <button
      onPointerDown={handle}
      aria-label={`Bewege ${dir}`}
      className={`flex h-14 w-14 items-center justify-center rounded-lg bg-slate-700/90 text-2xl text-white active:bg-frog-green active:text-emerald-950 ${className ?? ""}`}
    >
      {label}
    </button>
  );
}

/** On-screen D-pad shown on touch devices. */
export function TouchControls() {
  return (
    <div className="mt-4 grid grid-cols-3 grid-rows-3 gap-2 sm:hidden">
      <span />
      <DirButton dir="up" label="▲" />
      <span />
      <DirButton dir="left" label="◀" />
      <span />
      <DirButton dir="right" label="▶" />
      <span />
      <DirButton dir="down" label="▼" />
      <span />
    </div>
  );
}
