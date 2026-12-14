import GameCanvas from "@/components/game/GameCanvas";
import DuelConsole from "@/components/duel/DuelConsole";
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="app-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Pocket Pedal home">
          <span className="brand-mark">P</span>
          <span>POCKET<span className="brand-light">PEDAL</span></span>
        </Link>
        <div className="topbar-meta">
          <span className="status-dot" /> PLAYABLE PROTOTYPE
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">A MINIATURE BMX ADVENTURE</p>
          <h1>Small bike.<br /><span>Giant world.</span></h1>
          <p className="hero-description">
            Find your flow, clear the obstacles and keep the wheels turning.
            This is your first ride through a miniature backyard garden course.
          </p>
          <div className="hero-tags">
            <span>01 / THE GARDEN</span>
            <span>ARCADE BMX</span>
            <span>SOLO RIDE</span>
          </div>
        </div>
        <div className="game-frame">
          <div className="game-frame-top">
            <span><i className="live-dot" /> LIVE COURSE</span>
            <span>PROTOTYPE BUILD 0.3</span>
          </div>
          <GameCanvas />
          <div className="game-frame-bottom">
            <span>WASD / ARROWS TO RIDE</span>
            <span>SPACE TO JUMP</span>
            <span>R TO RESTART</span>
          </div>
        </div>
      </section>

      <DuelConsole />

      <footer className="footer">
        <span>POCKET PEDAL © 2026</span>
        <span>BUILT FOR THE RIDE</span>
      </footer>
    </main>
  );
}
