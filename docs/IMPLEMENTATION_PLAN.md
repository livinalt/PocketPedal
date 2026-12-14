# Implementation Plan

## Build 01 — Playable BMX core (scaffolded; runtime verification still required)
- [x] Add start, pause, restart and finish UI states with explicit simulation gating.
- [x] Add keyboard acceleration, braking, steering and jump input.
- [x] Add pointer-based mobile action buttons with press/release handling.
- [x] Add third-person follow camera interpolation.
- [x] Add a longer bedroom desk course with books, pencils and ramps.
- [x] Add collectible gear rings, pickup tracking and HUD counters.
- [ ] Install dependencies and run typecheck / lint / production build.
- [ ] Playtest physics, collision and course traversal in a browser.
- [ ] Tune bike dimensions, camera and ramp collision based on playtest.

## Build 02 — Bike feel and character quality (implemented; runtime verification pending)
- [x] Replace the blocky placeholder with an original procedural BMX frame, fork, cockpit, wheels, hubs, spokes, saddle and rider silhouette.
- [x] Add procedural wheel spin, rider movement, bike lean and airborne pitch.
- [x] Improve speed-sensitive steering, traction damping, bunny-hop response and reduced air steering.
- [x] Add a small score reward for controlled landings and mobile braking.
- [x] Adjust the follow camera based on riding speed.
- [ ] Replace the procedural rider with a properly rigged original or licensed GLB and authored animation clips.
- [ ] Add wheel suspension / contact tuning, a stronger crash response and obstacle-aware camera positioning after browser playtesting.
- [ ] Install dependencies and run typecheck, lint, production build and browser playtest.

## Build 03 — Complete the bedroom course
- [ ] Build a coherent desk / bedroom set with convincing miniature scale.
- [ ] Add 5–8 readable obstacles and 2–3 varied ramps.
- [ ] Add collectible pickup effects and sound.
- [ ] Add start countdown, finish gate and results panel.
- [ ] Add pause menu, audio settings and graphics quality options.
- [ ] Profile and optimise draw calls, shadows and texture sizes.

## Build 04 — Define competition integrity
- [ ] Decide how race results are validated.
- [ ] Threat-model modified clients, replay manipulation and repeated submissions.
- [ ] Define public, encrypted, privately decryptable and revealed data.
- [ ] Specify confidential strategy inputs and deterministic scoring rule.
- [ ] Do not use client-reported scores as authoritative without validation.

## Build 05 — Zama confidential duel
- [ ] Read the current official Zama FHEVM docs and maintained examples.
- [ ] Pin compatible Solidity library, Hardhat plugin, SDK and Sepolia network versions.
- [ ] Implement encrypted strategy submission and proof validation.
- [ ] Implement FHE evaluation and access permissions.
- [ ] Implement verified result reveal / decryption proof flow.
- [ ] Add tests for invalid proofs, access control, duplicate submissions, wrong phase, ties and result finalisation.
- [ ] Add frontend wallet connection and transaction lifecycle.
- [ ] Test with two independent wallets on Sepolia.

## Build 06 — Release readiness
- [ ] Deploy contract to Sepolia and verify source where supported.
- [ ] Deploy frontend to Vercel.
- [ ] Publish contract address, chain ID and demo URL.
- [ ] Record a real gameplay demo and explain the FHE design.
- [ ] Document known limitations and security assumptions.
- [ ] Add contributor-friendly issues and labels.

## Definition of done for the first playable slice
- A visitor can start a ride without connecting a wallet.
- The BMX can accelerate, steer, jump, collide and restart.
- The first course has a clear beginning and end.
- Mobile controls are usable on a touch device.
- The README explains current implementation status and limitations.
