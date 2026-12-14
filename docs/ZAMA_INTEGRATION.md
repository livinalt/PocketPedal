# Zama FHEVM Integration Plan

**Status:** Build 04 design locked; no FHE code has been implemented. This document is an integration specification, not a claim of a working confidential contract.

## Confidential mechanic

Shadow Duel uses one private tactical choice per player: the boost window (`0 = Launch`, `1 = Flow`, `2 = Finish`). Each player submits this choice as an encrypted input with the proof required by the exact supported Zama FHEVM version.

The verifier supplies signed, bounded public race data: base score and three sector scores. The contract evaluates:

```text
boostBonus = floor(selectedSectorScore * 15 / 100)
finalScore = verifiedBaseScore + boostBonus
```

The contract compares both encrypted final scores and reveals only `PlayerOneWins`, `PlayerTwoWins` or `Draw`. The boost selection and individual/intermediate scores remain encrypted. Full rules and bounds are in [`COMPETITION_RULES.md`](./COMPETITION_RULES.md).

## Trust boundary

FHE protects the boost selection and confidential score computation. It does not prove that the client played honestly or that reported race telemetry is true. The MVP uses a trusted game verifier that validates the run and signs the three sector scores. This is a deliberate semi-trusted design. The verifier key, validation algorithm and residual risk must be documented. See [`THREAT_MODEL.md`](./THREAT_MODEL.md).

## Contract responsibilities

- Create a match bound to opponent, course/version, seed and deadlines.
- Verify verifier attestations with domain separation over chain ID and contract address.
- Consume unique run nonces and accept one submission per player.
- Validate encrypted input proofs using the current official FHEVM flow.
- Range-check the encrypted boost-window selection within the confidential computation.
- Evaluate both final scores and compare them under FHE.
- Enforce permissions and only reveal the final comparison result after a valid supported decryption proof.
- Enforce join/submission deadlines, cancellation/forfeit rules and one-time finalisation.

## Required implementation research (do not guess APIs)

Before coding, inspect the currently maintained official Zama FHEVM Solidity library, Hardhat template, Sepolia deployment instructions and frontend SDK documentation. Pin mutually compatible versions and copy the external encrypted-input, proof-validation, access-control and decryption-proof patterns from the maintained example. Do not use archived/deprecated templates or assume older SDK package names remain supported.

Official starting points:

- https://docs.zama.org/protocol
- https://github.com/zama-ai/fhevm-hardhat-template

## Test matrix

- Only the invited opponent can join.
- Only the correct player can submit their slot.
- Invalid verifier signatures and mismatched chain/contract/match/player/course domains are rejected.
- Expired and reused nonces are rejected.
- Invalid encrypted-input proofs and out-of-range selections cannot produce a valid result.
- Duplicate strategy submissions are rejected.
- The contract does not evaluate before both submissions.
- Opponent strategy and individual scores are not decryptable by the other player.
- Invalid decryption proofs are rejected.
- Valid proofs reveal only win/loss/draw.
- Equal final scores produce a draw.
- Expiry, cancellation and forfeit transitions are deterministic.
- Two independent wallets complete a Sepolia end-to-end duel.

## Non-goals

No wager, prize escrow, token, NFT or leaderboard based on unverified client scores. No claim of trustless race verification. The current `PocketPedalDuel.sol` remains a non-FHE domain skeleton until Build 05.
