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

## Build 03 — Complete the bedroom course (implemented; runtime verification pending)
- [x] Build a coherent oversized desktop course with a desk mat, desk legs, side rails and stationery landmarks.
- [x] Add eight readable course features: three ramps, three book obstacles and two eraser obstacles.
- [x] Add animated glowing gear pickups with light accents and a pickup chime.
- [x] Add a 3-2-1 start countdown, visible start/finish gates and a results state.
- [x] Add a pause settings panel with sound toggle and balanced/high graphics options.
- [x] Add a balanced default graphics profile and a higher-quality shadow / DPR profile.
- [ ] Profile draw calls and GPU frame time on desktop and a mid-range mobile device.
- [ ] Browser-playtest obstacle spacing, ramp collision, gear pickup reach and finish trigger; tune from real gameplay.

## Build 04 — Competition integrity (design specification complete; implementation pending)
- [x] Choose the MVP race-result trust model: trusted game verifier signs validated run data; disclose this central trust assumption.
- [x] Define the private strategy: one encrypted boost-window choice (Launch / Flow / Finish).
- [x] Define deterministic score formula, fixed 15% selected-sector bonus, bounds and draw rule.
- [x] Define match lifecycle, one-time submissions, replay protection, expiry, cancellation and forfeit behavior.
- [x] Classify public, encrypted, private and revealed data; reveal only win / loss / draw.
- [x] Threat-model modified clients, forged scores, verifier compromise, replay, strategy leakage and invalid proofs.
- [x] Specify verifier signature domain separation and fields bound to the attestation.
- [ ] Implement and review the game verifier; no prize-bearing mode until this exists.
- [ ] Review the rules against current official Zama FHEVM capabilities before committing to implementation details.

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
