"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import GameScene from "./GameScene";
import GameHud from "./GameHud";
import { useGameInput } from "@/hooks/useGameInput";
import type { GameSnapshot } from "@/types/game";

const initial: GameSnapshot = { distance: 0, speed: 0, score: 0, collectibles: 0, status: "ready", airtime: 0 };
type Quality = "balanced" | "high";

export default function GameCanvas() {
  const [snapshot, setSnapshot] = useState<GameSnapshot>(initial);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [quality, setQuality] = useState<Quality>("balanced");
  const resetGame = useRef<(() => void) | null>(null);
  const audioContext = useRef<AudioContext | null>(null);
  const { input, setAction, clear } = useGameInput();

  const handleResetReady = useCallback((reset: () => void) => { resetGame.current = reset; }, []);

  const ensureAudio = useCallback(() => {
    if (typeof window === "undefined" || !soundEnabled) return;
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) return;
    if (!audioContext.current) audioContext.current = new AudioContextConstructor();
    if (audioContext.current.state === "suspended") void audioContext.current.resume();
  }, [soundEnabled]);

  const playPickup = useCallback(() => {
    const context = audioContext.current;
    if (!soundEnabled || !context || context.state !== "running") return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(660, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(990, context.currentTime + 0.11);
    gain.gain.setValueAtTime(0.0001, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.19);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.2);
  }, [soundEnabled]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setTimeout(() => {
      if (countdown === 1) {
        setCountdown(0);
        setStarted(true);
        setSnapshot((current) => ({ ...current, status: "riding" }));
      } else setCountdown((current) => current - 1);
    }, 850);
    return () => window.clearTimeout(timer);
  }, [countdown]);

  const restart = useCallback(() => {
    clear();
    setCountdown(0);
    setStarted(false);
    setPaused(false);
    resetGame.current?.();
  }, [clear]);

  const start = useCallback(() => {
    ensureAudio();
    setCountdown(3);
    setPaused(false);
  }, [ensureAudio]);

  const togglePause = useCallback(() => setPaused((current) => !current), []);
  const toggleSound = useCallback(() => setSoundEnabled((current) => !current), []);

  return (
    <div className="game-canvas">
      <Canvas
        shadows={quality === "high"}
        camera={{ position: [0, 4.5, 9], fov: 48 }}
        dpr={quality === "high" ? [1, 1.75] : [1, 1.25]}
        gl={{ antialias: quality === "high", powerPreference: "high-performance" }}
      >
        <Suspense fallback={null}>
          <GameScene
            input={input}
            started={started}
            paused={paused}
            quality={quality}
            onPickupSound={playPickup}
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
        countdown={countdown}
        soundEnabled={soundEnabled}
        onToggleSound={toggleSound}
        quality={quality}
        onQualityChange={setQuality}
      />
    </div>
  );
}
