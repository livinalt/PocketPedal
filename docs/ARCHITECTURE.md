# Architecture

## Runtime boundaries

```text
Browser
├── Next.js UI (menus, HUD, settings)
├── React Three Fiber
│   ├── Three.js scene, lighting, camera, props
│   └── Rapier physics (bike body, ramps, collisions)
├── Local game state
│   ├── input sampling
│   ├── run timer / distance / collectibles
│   └── practice score (untrusted)
└── Shadow Duel client (future)
    ├── wallet connection
    ├── encrypt private boost-window selection
    └── submit verifier attestation + encrypted input
        │
        ▼
Game verifier (future, trusted MVP component)
├── validates run evidence against course/version rules
├── derives bounded base + sector scores
└── signs match/player/course ID/version/seed/score/nonce/expiry-bound attestation
        │
        ▼
Zama FHEVM duel contract (Build 05 implementation)
├── verifies EIP-712 verifier signature and per-player/per-match run nonce
├── validates encrypted strategy input with Zama FHEVM
├── computes encrypted scores and comparison
└── reveals only outcome after KMS proof validation
```

## Build 04–05 design decisions

- Solo Ride remains playable without a wallet; its score is practice-only.
- Shadow Duel adds one pre-run private choice: use the single boost in Launch, Flow or Finish.
- The boost choice is encrypted. The verifier-attested base and sector scores are public inputs.
- The verifier signs a base score and three sector scores for each player. The FHE computation selects the sector using the encrypted strategy, calculates `floor(sectorScore * 15 / 100)`, adds it to the base score, compares encrypted totals and reveals only the outcome.
- A trusted game verifier validates run evidence and signs the score attestation. This is a disclosed central trust assumption for the MVP, not a trustless proof of gameplay.
- The verifier signature is domain-separated by chain ID and contract address and binds match/player/course/version/seed/nonce/scores/expiry.
- The contract enforces one submission per player, EIP-712 domain separation, per-match run-nonce replay protection, attestation/submission deadlines, encrypted-input proof validation, deadline-based cancellation/forfeit and one-time proof-verified result finalisation.
- No wagers, prize escrow or prize-bearing leaderboard in the MVP.

## Data boundaries

See [`DATA_CLASSIFICATION.md`](./DATA_CLASSIFICATION.md) for the complete data matrix. In short: boost-window selection and intermediate scores remain encrypted; the final outcome is the only intended plaintext FHE reveal. Never put plaintext strategy in events, logs, analytics or URLs.

## Rules

- Never send per-frame position updates to a smart contract.
- Never treat a browser-computed score as trustworthy for rewards or competition.
- Do not expose private strategy values in public events, logs or analytics.
- Keep Solo Ride playable without a wallet.
- Keep FHE SDK-specific code isolated under `src/features/confidential-duel/`.
- Keep the Solidity workspace independent from the Next.js app.
- FHE protects selected inputs and computation; it does not make the verifier honest or validate game physics.


## Build 05 implementation boundary

The contract implementation lives in `contracts/contracts/PocketPedalDuel.sol`. It uses the Zama Solidity library and a configured trusted verifier address. The Next.js frontend does not yet generate encrypted inputs or call the contract; isolate that work in a future `src/features/confidential-duel/` module. The race verifier service is also not implemented.


## Build 06 — Duel integration boundary

The web app now connects an injected wallet on Sepolia and can call `createMatch` on the configured duel contract. A server-only API route can sign EIP-712 run attestations for an authenticated verifier service. This route is not itself a game verifier: the upstream service must validate run evidence, check the on-chain match parameters/status and derive bounded scores before requesting a signature. Browser clients must never receive the verifier service token or signing key.

The custom FHEVM strategy encryption and public-decryption client remains isolated as a future integration task. The deprecated Relayer SDK and archived React template are not added as dependencies.
