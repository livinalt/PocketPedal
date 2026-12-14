# POCKET PEDAL

**Small bike. Giant world. Big challenges.**

POCKET PEDAL is a browser-based 3D BMX arcade game concept. Ride a miniature BMX through oversized everyday environments, build momentum, jump obstacles, land cleanly and collect rewards. The project is being designed to include a Zama FHE-powered confidential competitive mode.

> Current status: playable prototype foundation with Build 01–03 gameplay work and a completed Build 04 competition-integrity specification. The verifier service and Zama confidential duel are not yet implemented or audited.

## Product direction

- **Genre:** casual 3D BMX arcade / stunt runner
- **Camera:** third-person follow camera
- **First environment:** oversized bedroom / desktop obstacle course
- **Bike:** BMX
- **Core loop:** accelerate → navigate → jump → land → collect → improve score
- **Modes planned:** Solo Ride and Shadow Duel (confidential competition)

## Tech stack

- Next.js App Router + React + TypeScript
- Three.js through React Three Fiber and Drei
- Rapier physics through `@react-three/rapier`
- Tailwind-free CSS modules/global CSS for a lightweight custom game HUD
- Solidity + Hardhat in the isolated `contracts/` workspace
- Zama FHEVM integration to be added after confirming the current SDK, network and contract APIs from official documentation

## Repository structure

```text
pocket-pedal/
├── contracts/                 # Isolated Solidity / Hardhat workspace
│   ├── contracts/
│   │   └── PocketPedalDuel.sol
│   ├── test/
│   │   └── PocketPedalDuel.test.ts
│   ├── hardhat.config.ts
│   └── package.json
├── docs/
│   ├── GAME_DESIGN.md
│   ├── ARCHITECTURE.md
│   ├── IMPLEMENTATION_PLAN.md
│   └── ZAMA_INTEGRATION.md
├── public/
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── game/
│   │   │   ├── GameCanvas.tsx
│   │   │   ├── GameScene.tsx
│   │   │   ├── Bike.tsx
│   │   │   ├── TrackEnvironment.tsx
│   │   │   └── GameHud.tsx
│   │   └── ui/
│   │       └── ControlHint.tsx
│   ├── hooks/
│   │   └── useGameInput.ts
│   ├── lib/
│   │   ├── game-config.ts
│   │   └── scoring.ts
│   └── types/
│       └── game.ts
└── .env.example
```

## Run locally

Requirements: Node.js 20.9+ and npm.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

## Controls

- **W / Arrow Up:** accelerate
- **S / Arrow Down:** brake
- **A / D or Left / Right:** lean / steer
- **Space:** jump
- **R:** restart run

The current scaffold uses a simple arcade movement model to establish the feel and input loop. It is not final bicycle simulation. Tune handling only after the first playable loop is stable.

## Build 01 update

Build 01 adds start/pause/restart/finish states with simulation gating, keyboard and touch controls, a longer bedroom desk course, ramps, gear collectibles with pickup tracking, and HUD feedback. This is still a prototype: the rider is placeholder geometry and the physics/collision feel needs browser playtesting.

## Contracts workspace

```bash
cd contracts
npm install
npm run compile
npm test
```

The contract is intentionally a domain/API skeleton. It does not claim to perform FHE yet. The next engineering step is to implement it using the current official Zama FHEVM Solidity library and supported Sepolia deployment workflow. See [`docs/ZAMA_INTEGRATION.md`](docs/ZAMA_INTEGRATION.md).

## Implementation status

| Area | Status |
|---|---|
| Next.js app shell | Scaffolded |
| 3D scene foundation | Scaffolded |
| Third-person camera | Scaffolded |
| Basic bike movement and controls | Build 01 foundation |
| Obstacles and ramps | Build 01 starter course |
| Mobile controls | Build 01 pointer controls |
| Proper bike/rider model and animations | Planned |
| Level progression / garage | Planned |
| Shadow Duel matchmaking | Planned |
| Zama FHE contract | Interface/design stage |
| Sepolia deployment | Not yet done |

## Security and fairness notes

Do not treat client-side score calculation as authoritative for a prize-bearing competition. Before enabling public competitive play, define a verifiable race-result mechanism, replay/anti-cheat assumptions, and what data is public versus confidential. Never put private keys in frontend environment variables. Do not emit confidential strategy selections or decrypted private values in public events.

## Contribution workflow

1. Create a branch for one scoped task.
2. Keep gameplay simulation separate from wallet/contract code.
3. Add tests for deterministic scoring and contract state transitions.
4. Run `npm run typecheck` and `npm run build`.
5. Update the relevant docs when game rules or confidentiality assumptions change.

## License

TBD. Choose a license before accepting external contributions.

## Current build status

### Build 02 — BMX feel and character pass

The current rider is an original procedural Three.js model built from simple geometry. It includes a BMX frame, fork, cockpit, saddle, wheels, hubs, spokes and a low-poly rider silhouette. Runtime animation adds wheel spin, rider movement, bike lean and airborne pitch. The controller now uses speed-sensitive steering, reduced air steering, a speed-weighted bunny hop and a small landing score bonus. Touch controls include braking as well as steering, jump and pedal.

This is still a gameplay prototype: it does not yet include a skinned/rigged character, authored animation clips, realistic wheel suspension, audio or a final art-quality bike asset. Those decisions should follow browser playtesting rather than be presented as finished features.


### Build 03 — bedroom course and game loop polish

Build 03 expands the starter desk track into a miniature bedroom desktop course with a desk mat, side rails, oversized stationery landmarks, three ramps, three book obstacles and two eraser obstacles. The course now has a start and finish gate, a short 3-2-1 start countdown, glowing animated gear pickups with a simple synthesized pickup chime, and a pause settings panel with sound and graphics-quality controls. Balanced graphics are the default; High enables stronger shadow quality and a higher device-pixel-ratio ceiling.

The geometry and obstacle placement are still a first-pass level layout. The game has not yet been browser-playtested in this environment, so ramp collision, obstacle difficulty, mobile frame rate and the finish trigger must be checked before treating the course as release-ready. Audio is limited to the collectible pickup cue; there is no music or full soundscape yet.


### Build 04 — competition integrity design

Build 04 defines the Shadow Duel confidentiality and fairness model. Each player privately chooses one boost window (Launch, Flow or Finish). A trusted game verifier validates the run and signs bounded base/sector scores; Zama FHE is intended to evaluate the encrypted choice against those public scores, compare encrypted final scores and reveal only win/loss/draw. The verifier is an explicit trust assumption: FHE does not prove honest gameplay. Full rules, data classification and threat model are in `docs/COMPETITION_RULES.md`, `docs/DATA_CLASSIFICATION.md` and `docs/THREAT_MODEL.md`. No FHE integration, verifier service, wallet flow or prize-bearing competition is implemented yet.
