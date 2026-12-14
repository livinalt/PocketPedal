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

## Build 04 — Competition integrity (design specification complete)
- [x] Choose the MVP race-result trust model: trusted game verifier signs validated run data; disclose this central trust assumption.
- [x] Define the private strategy: one encrypted boost-window choice (Launch / Flow / Finish).
- [x] Define deterministic score formula, fixed 15% selected-sector bonus, bounds and draw rule.
- [x] Define match lifecycle, one-time submissions, replay protection, expiry, cancellation and forfeit behavior.
- [x] Classify public, encrypted, private and revealed data; reveal only win / loss / draw.
- [x] Threat-model modified clients, forged scores, verifier compromise, replay, strategy leakage and invalid proofs.
- [x] Specify verifier signature domain separation and fields bound to the attestation.
- [ ] Implement and review the game verifier; no prize-bearing mode until this exists.
- [ ] Review the rules against current official Zama FHEVM capabilities before committing to implementation details.

## Build 05 — Zama confidential duel (contract implementation added; verification pending)
- [x] Read current official Zama FHEVM docs and maintained template/examples.
- [x] Pin compatible Solidity library, Hardhat plugin and Solidity compiler versions.
- [x] Implement encrypted strategy submission with `FHE.fromExternal` input-proof validation.
- [x] Implement EIP-712 verifier attestations, domain separation, immutable course metadata, deadlines and per-player/per-match run-nonce replay protection.
- [x] Implement encrypted score evaluation, encrypted comparison and FHE access permissions.
- [x] Implement public outcome reveal using `FHE.makePubliclyDecryptable` and `FHE.checkSignatures`.
- [x] Add Hardhat mock-runtime tests for invited players, course-bound verifier signatures, score bounds, draw/invalid strategy outcomes, result reveal and deadline cancellation/forfeit.
- [ ] Install dependencies and run contract compile/tests; npm install timed out in the build environment.
- [ ] Confirm the supported generic custom-contract browser SDK flow; implement wallet connection, encrypted-input generation and transaction lifecycle (the new SDK quick start is currently token-focused).
- [ ] Implement the trusted race-verifier backend and key management.
- [ ] Test with two independent wallets on real Zama-enabled Sepolia.

## Build 06 — Shadow Duel integration foundation (implemented; runtime verification pending)
- [x] Add injected-wallet connection and Ethereum Sepolia network enforcement.
- [x] Add on-chain `createMatch` flow and match ID extraction from the `MatchCreated` event.
- [x] Add a public endpoint for contract/verifier deployment configuration.
- [x] Add an authenticated server-only EIP-712 attestation signing endpoint with field/range/expiry validation.
- [x] Keep verifier private key and service token out of browser bundles and document the trust boundary.
- [x] Add a Shadow Duel console with explicit pending capability indicators and testnet-only disclaimer.
- [ ] Install dependencies and run frontend typecheck, lint and production build.
- [ ] Deploy contract to Sepolia and configure the frontend.
- [ ] Implement a real authoritative run-evidence validator; do not sign client-supplied scores.
- [ ] Implement encrypted strategy input and public-decryption proof handling using a currently maintained, supported Zama custom-contract client path.
- [ ] Complete a two-wallet Sepolia end-to-end test.

## Build 07 — End-to-end confidential duel
- [ ] Integrate the supported Zama FHEVM browser encryption/decryption client.
- [ ] Connect encrypted strategy submission to `submitStrategy`.
- [ ] Retrieve the encrypted outcome, request public decryption and submit the proof to `finalizeResult`.
- [ ] Implement the authoritative race replay/verification service and secure signer operations.
- [ ] Run adversarial tests and a full two-wallet Sepolia duel.
- [ ] Prepare release evidence, gameplay video and contributor documentation.

## Definition of done for the first playable slice
- A visitor can start a ride without connecting a wallet.
- The BMX can accelerate, steer, jump, collide and restart.
- The first course has a clear beginning and end.
- Mobile controls are usable on a touch device.
- The README explains current implementation status and limitations.
