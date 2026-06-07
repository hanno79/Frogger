"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { audioEngine } from "@/game/audio";
import { tick, jump } from "@/game/engine";
import {
  createInitialState,
  returnToMenu,
  startGame,
  togglePause,
  toggleMute,
} from "@/game/logic";
import type { Direction, GameState } from "@/game/types";

const HIGH_SCORE_KEY = "frogger-traffic-rush-highscore";

export interface GameContextValue {
  state: GameState;
  start: () => void;
  move: (dir: Direction) => void;
  pause: () => void;
  restart: () => void;
  mute: () => void;
  toMenu: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<GameState>(() => createInitialState());
  const stateRef = useRef(state);
  stateRef.current = state;

  const commit = useCallback((next: GameState) => {
    if (next.lastEvent) audioEngine.play(next.lastEvent);
    stateRef.current = next;
    setState(next);
  }, []);

  // Load persisted high score on mount.
  useEffect(() => {
    const stored = Number(window.localStorage.getItem(HIGH_SCORE_KEY) ?? "0");
    if (stored > 0) {
      setState((s) => ({ ...s, highScore: stored }));
    }
  }, []);

  // Persist high score whenever it changes.
  useEffect(() => {
    window.localStorage.setItem(HIGH_SCORE_KEY, String(state.highScore));
  }, [state.highScore]);

  // Keep the audio engine mute flag in sync.
  useEffect(() => {
    audioEngine.setMuted(state.muted);
  }, [state.muted]);

  // Background music follows the play state.
  useEffect(() => {
    if (state.status === "playing") audioEngine.startMusic();
    else audioEngine.stopMusic();
  }, [state.status]);

  // requestAnimationFrame game loop.
  useEffect(() => {
    if (state.status !== "playing") return;
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      commit(tick(stateRef.current, dt));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [state.status, commit]);

  const start = useCallback(
    () => commit(startGame(stateRef.current)),
    [commit],
  );
  const move = useCallback(
    (dir: Direction) => commit(jump(stateRef.current, dir)),
    [commit],
  );
  const pause = useCallback(
    () => commit(togglePause(stateRef.current)),
    [commit],
  );
  const restart = useCallback(
    () => commit(startGame(stateRef.current)),
    [commit],
  );
  const mute = useCallback(
    () => commit(toggleMute(stateRef.current)),
    [commit],
  );
  const toMenu = useCallback(
    () => commit(returnToMenu(stateRef.current)),
    [commit],
  );

  const value = useMemo<GameContextValue>(
    () => ({ state, start, move, pause, restart, mute, toMenu }),
    [state, start, move, pause, restart, mute, toMenu],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within a GameProvider");
  return ctx;
}
