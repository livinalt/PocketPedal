"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useCallback, useRef, useState } from "react";
import GameScene from "./GameScene";
import GameHud from "./GameHud";
import { useGameInput } from "@/hooks/useGameInput";
import type { GameSnapshot } from "@/types/game";

const initial: GameSnapshot = {
  distance: 0,
  speed: 0,
  score: 0,
  collectibles: 0,
  status: "ready",
  airtime: 0
};

export default function GameCanvas() {
  const [snapshot, setSnapshot] = useState<GameSnapshot>(initial);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const resetGame = useRef<(() => void) | null>(null);
  const { input, setAction, clear } = useGameInput();

  const handleResetReady = useCallback((reset: () => void) => {
    resetGame.current = reset;
  }, []);

  const restart = useCallback(() => {
    clear();
    setStarted(false);
    setPaused(false);
    resetGame.current?.();
  }, [clear]);

  const start = useCallback(() => {
    setStarted(true);
    setPaused(false);
    setSnapshot((current) => ({ ...current, status: "riding" }));
  }, []);

  const togglePause = useCallback(() => {
    setPaused((current) => !current);
  }, []);

  return (
    <div className="game-canvas">
      <Canvas
        shadows
        camera={{ position: [0, 4.5, 9], fov: 48 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <GameScene
            input={input}
            started={started}
            paused={paused}
            onSnapshot={setSnapshot}
            onResetReady={handleResetReady}
          />
        </Suspense>
      </Canvas>
      <GameHud
        snapshot={snapshot}
        onAction={setAction}
        onStart={start}
        onRestart={restart}
        onPause={togglePause}
      />
    </div>
  );
}
