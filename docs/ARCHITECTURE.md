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
└── signs match/player/course/nonce/expiry-bound attestation
        │
        ▼
Sepolia duel contract (future)
├── verifies verifier signature and replay protection
├── validates encrypted strategy input with Zama FHEVM
├── computes encrypted final scores and comparison
└── reveals only win / loss / draw after proof validation
```

## Build 04 design decisions

- Solo Ride remains playable without a wallet; its score is practice-only.
- Shadow Duel adds one pre-run private choice: use the single boost in Launch, Flow or Finish.
- The boost choice is encrypted. The verifier-attested base and sector scores are public inputs.
- The FHE computation applies a fixed 15% bonus to the selected sector score, adds it to the verified base score, compares both encrypted totals and reveals only the outcome.
- A trusted game verifier validates run evidence and signs the score attestation. This is a disclosed central trust assumption for the MVP, not a trustless proof of gameplay.
- The verifier signature is domain-separated by chain ID and contract address and binds match/player/course/version/seed/nonce/scores/expiry.
- The contract enforces one submission per player, nonce replay protection, deadlines, and one-time result finalisation.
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
