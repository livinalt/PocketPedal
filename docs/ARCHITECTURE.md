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
└── Wallet adapter (future)
    └── Zama FHEVM client integration (future)
        └── Sepolia contract
```

## Rules

- Never send per-frame position updates to a smart contract.
- Never treat a browser-computed score as trustworthy for rewards.
- Do not expose secret strategy values in public events, logs or analytics.
- Keep the game playable without a wallet.
- Keep Zama SDK-specific code isolated under a future `src/features/confidential-duel/` module.
- Keep the Solidity workspace independent from the Next.js app.

## Proposed future frontend modules

```text
src/features/confidential-duel/
├── components/
├── hooks/
├── lib/
│   ├── fhe-client.ts
│   ├── duel-contract.ts
│   └── strategy-codec.ts
└── types.ts
```

## Competitive integrity decision required

Before implementing a prize-bearing duel, choose and document one approach:
1. trusted race-result attestation from a controlled game server;
2. deterministic replay verification with a defined anti-cheat model; or
3. a simplified competition whose outcome is fully computed from on-chain/FHE inputs.

Do not claim full trustlessness unless the implementation actually provides it.
