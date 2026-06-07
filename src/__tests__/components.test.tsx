import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { makeState } from "./helpers";
import type { GameContextValue } from "@/context/GameContext";

// ── Audio-Engine mocken (Web Audio API nicht in jsdom verfügbar) ──────────────
jest.mock("@/game/audio", () => ({
  audioEngine: { play: jest.fn(), setMuted: jest.fn(), startMusic: jest.fn(), stopMusic: jest.fn() },
}));

// ── useControls mocken (Keyboard-Listener nicht nötig für Komponenten-Tests) ──
jest.mock("@/hooks/useControls", () => ({ useControls: jest.fn() }));

// ── GameContext mocken ─────────────────────────────────────────────────────────
const mockCtx: GameContextValue = {
  state: makeState({ status: "menu", score: 0, highScore: 42, frogsDelivered: 0 }),
  start: jest.fn(),
  move: jest.fn(),
  pause: jest.fn(),
  restart: jest.fn(),
  mute: jest.fn(),
  toMenu: jest.fn(),
};

jest.mock("@/context/GameContext", () => ({
  useGame: () => mockCtx,
  GameProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

// ── Imports nach den Mocks ─────────────────────────────────────────────────────
import { MainMenu } from "@/components/MainMenu";
import { GameOver } from "@/components/GameOver";
import { Hud } from "@/components/Hud";
import { TouchControls } from "@/components/TouchControls";
import { Game } from "@/components/Game";

// ══ MainMenu ══════════════════════════════════════════════════════════════════
describe("MainMenu", () => {
  beforeEach(() => jest.clearAllMocks());

  it("zeigt den Titel", () => {
    render(<MainMenu />);
    expect(screen.getByText("Frogger")).toBeInTheDocument();
    expect(screen.getByText("Traffic")).toBeInTheDocument();
    expect(screen.getByText("Rush")).toBeInTheDocument();
  });

  it("zeigt den High-Score", () => {
    render(<MainMenu />);
    expect(screen.getByText("42")).toBeInTheDocument();
  });

  it("ruft start() auf Klick auf", () => {
    render(<MainMenu />);
    fireEvent.click(screen.getByRole("button", { name: /spiel starten/i }));
    expect(mockCtx.start).toHaveBeenCalledTimes(1);
  });

  it("zeigt die Steuerungs-Hinweise", () => {
    render(<MainMenu />);
    expect(screen.getByText(/WASD/i)).toBeInTheDocument();
    expect(screen.getByText(/Pause/i)).toBeInTheDocument();
  });
});

// ══ GameOver ══════════════════════════════════════════════════════════════════
describe("GameOver", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCtx.state = makeState({ status: "gameover", score: 300, highScore: 300, frogsDelivered: 3 });
  });

  it("zeigt Game Over Überschrift", () => {
    render(<GameOver />);
    expect(screen.getByRole("heading", { name: /game over/i })).toBeInTheDocument();
  });

  it("zeigt Score, Frösche und High-Score", () => {
    render(<GameOver />);
    // "300" kommt als Score UND High-Score vor → getAllByText
    expect(screen.getAllByText("300")).toHaveLength(2);
    expect(screen.getByText("3")).toBeInTheDocument();
  });

  it("zeigt Neuer High-Score Banner wenn score >= highScore", () => {
    render(<GameOver />);
    expect(screen.getByText(/neuer high-score/i)).toBeInTheDocument();
  });

  it("ruft restart() auf Klick auf 'Nochmal'", () => {
    render(<GameOver />);
    fireEvent.click(screen.getByRole("button", { name: /nochmal/i }));
    expect(mockCtx.restart).toHaveBeenCalledTimes(1);
  });

  it("ruft toMenu() auf Klick auf 'Hauptmenü'", () => {
    render(<GameOver />);
    fireEvent.click(screen.getByRole("button", { name: /hauptmen/i }));
    expect(mockCtx.toMenu).toHaveBeenCalledTimes(1);
  });
});

// ══ Hud ═══════════════════════════════════════════════════════════════════════
describe("Hud", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCtx.state = makeState({ score: 150, multiplier: 3, timeLeft: 90 });
  });

  it("zeigt Score, Multiplikator und Zeit", () => {
    render(<Hud />);
    expect(screen.getByText("150")).toBeInTheDocument();
    expect(screen.getByText("×3")).toBeInTheDocument();
    expect(screen.getByText("1:30")).toBeInTheDocument();
  });

  it("ruft mute() auf Klick auf Ton-Button", () => {
    render(<Hud />);
    fireEvent.click(screen.getByRole("button", { name: /ton/i }));
    expect(mockCtx.mute).toHaveBeenCalledTimes(1);
  });

  it("ruft pause() auf Klick auf Pause-Button", () => {
    render(<Hud />);
    fireEvent.click(screen.getByRole("button", { name: /pause/i }));
    expect(mockCtx.pause).toHaveBeenCalledTimes(1);
  });
});

// ══ TouchControls ═════════════════════════════════════════════════════════════
describe("TouchControls", () => {
  beforeEach(() => jest.clearAllMocks());

  it("rendert vier Richtungs-Buttons", () => {
    render(<TouchControls />);
    ["up", "down", "left", "right"].forEach((dir) => {
      expect(screen.getByRole("button", { name: new RegExp(dir, "i") })).toBeInTheDocument();
    });
  });

  it("ruft move('up') auf pointerDown auf", () => {
    render(<TouchControls />);
    fireEvent.pointerDown(screen.getByRole("button", { name: /bewege up/i }));
    expect(mockCtx.move).toHaveBeenCalledWith("up");
  });

  it("ruft move('left') auf pointerDown auf", () => {
    render(<TouchControls />);
    fireEvent.pointerDown(screen.getByRole("button", { name: /bewege left/i }));
    expect(mockCtx.move).toHaveBeenCalledWith("left");
  });
});

// ══ Game Orchestrator ══════════════════════════════════════════════════════════
describe("Game (Orchestrator)", () => {
  it("zeigt MainMenu bei status=menu", () => {
    mockCtx.state = makeState({ status: "menu" });
    render(<Game />);
    expect(screen.getByText("Frogger")).toBeInTheDocument();
  });

  it("zeigt GameOver bei status=gameover", () => {
    mockCtx.state = makeState({ status: "gameover", score: 0, highScore: 0 });
    render(<Game />);
    expect(screen.getByRole("heading", { name: /game over/i })).toBeInTheDocument();
  });

  it("zeigt Hud + Spielfeld bei status=playing", () => {
    mockCtx.state = makeState({ status: "playing", score: 50, timeLeft: 60 });
    render(<Game />);
    expect(screen.getByText("50")).toBeInTheDocument();
  });

  it("zeigt Pause-Overlay bei status=paused", () => {
    mockCtx.state = makeState({ status: "paused", score: 0, timeLeft: 60 });
    render(<Game />);
    expect(screen.getByRole("heading", { name: /pause/i })).toBeInTheDocument();
  });
});
