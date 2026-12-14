"use client";

import type { GameSnapshot, GameInput } from "@/types/game";

type Action = keyof GameInput;
type Quality = "balanced" | "high";

function TouchButton({ label, action, onAction, className = "" }: {
  label: string; action: Action; onAction: (action: Action, pressed: boolean) => void; className?: string;
}) {
  return (
    <button
      className={`touch-button ${className}`}
      type="button"
      aria-label={label}
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        onAction(action, true);
      }}
      onPointerUp={() => onAction(action, false)}
      onPointerCancel={() => onAction(action, false)}
      onLostPointerCapture={() => onAction(action, false)}
    >
      {label}
    </button>
  );
}

export default function GameHud({
  snapshot, onAction, onStart, onRestart, onPause, countdown,
  soundEnabled, onToggleSound, quality, onQualityChange
}: {
  snapshot: GameSnapshot;
  onAction: (action: Action, pressed: boolean) => void;
  onStart: () => void;
  onRestart: () => void;
  onPause: () => void;
  countdown: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  quality: Quality;
  onQualityChange: (quality: Quality) => void;
}) {
  const overlayVisible = snapshot.status === "ready" || snapshot.status === "crashed" || snapshot.status === "finished" || snapshot.status === "paused";
  const title = snapshot.status === "ready" ? "Ready to ride?"
    : snapshot.status === "crashed" ? "Wipeout!"
      : snapshot.status === "finished" ? "Course complete!" : "Ride paused";
  const message = snapshot.status === "ready" ? "Pedal through the stationery, hit the ramps and collect all five gears."
    : snapshot.status === "crashed" ? "That landing didn't go to plan. Take another run."
      : snapshot.status === "finished" ? "You made it across the bedroom course. Nice riding."
        : "Your run is paused. Adjust your settings or jump back in.";
  const primaryAction = snapshot.status === "ready" ? onStart : snapshot.status === "paused" ? onPause : onRestart;

  return (
    <>
      <div className="hud">
        <div className="hud-card">
          <div className="hud-label">DISTANCE</div>
          <div className="hud-value">{Math.floor(snapshot.distance)}<small> m</small></div>
        </div>
        <div className="hud-right">
          <div className="hud-card"><div className="hud-label">SPEED</div><div className="hud-value">{Math.floor(snapshot.speed * 3.6)}<small> km/h</small></div></div>
          <div className="hud-card"><div className="hud-label">SCORE</div><div className="hud-value">{snapshot.score}</div></div>
          <div className="hud-card collectible-card"><div className="hud-label">GEARS</div><div className="hud-value">{snapshot.collectibles}<small> / 5</small></div></div>
        </div>
      </div>

      {snapshot.status === "riding" && <button className="pause-button" onClick={onPause} type="button" aria-label="Pause game">Ⅱ</button>}

      {countdown > 0 && (
        <div className="countdown-overlay" aria-live="assertive">
          <span className="countdown-label">GET READY</span>
          <strong key={countdown}>{countdown}</strong>
        </div>
      )}

      {overlayVisible && countdown === 0 && (
        <div className="game-overlay">
          <div className="overlay-panel">
            <p className="overlay-kicker">POCKET PEDAL / THE BEDROOM RUN</p>
            <h2>{title}</h2>
            <p>{message}</p>
            {snapshot.status !== "paused" && (
              <div className="result-stats">
                <span><strong>{Math.floor(snapshot.distance)}m</strong> DISTANCE</span>
                <span><strong>{snapshot.score}</strong> SCORE</span>
                <span><strong>{snapshot.collectibles}/5</strong> GEARS</span>
              </div>
            )}
            {snapshot.status === "paused" && (
              <div className="game-settings">
                <div className="setting-row">
                  <span>SOUND</span>
                  <button type="button" className="setting-button" onClick={onToggleSound}>{soundEnabled ? "ON" : "OFF"}</button>
                </div>
                <div className="setting-row">
                  <span>GRAPHICS</span>
                  <div className="setting-options">
                    <button type="button" className={`setting-button ${quality === "balanced" ? "selected" : ""}`} onClick={() => onQualityChange("balanced")}>BALANCED</button>
                    <button type="button" className={`setting-button ${quality === "high" ? "selected" : ""}`} onClick={() => onQualityChange("high")}>HIGH</button>
                  </div>
                </div>
              </div>
            )}
            <button className="primary-game-button" type="button" onClick={primaryAction}>
              {snapshot.status === "ready" ? "START RIDE" : snapshot.status === "paused" ? "RESUME RIDE" : "RIDE AGAIN"}<span>→</span>
            </button>
          </div>
        </div>
      )}

      <div className="mobile-controls">
        <div className="steering-controls">
          <TouchButton label="◀" action="left" onAction={onAction} />
          <TouchButton label="▶" action="right" onAction={onAction} />
        </div>
        <div className="riding-controls">
          <TouchButton label="BRAKE" action="brake" onAction={onAction} />
          <TouchButton label="JUMP" action="jump" onAction={onAction} className="jump-control" />
          <TouchButton label="PEDAL" action="accelerate" onAction={onAction} className="pedal-control" />
        </div>
      </div>
    </>
  );
}
