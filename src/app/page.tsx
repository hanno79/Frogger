import { GameProvider } from "@/context/GameContext";
import { Game } from "@/components/Game";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center p-2 sm:p-4">
      <GameProvider>
        <Game />
      </GameProvider>
    </main>
  );
}
