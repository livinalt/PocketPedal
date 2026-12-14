# POCKET PEDAL — FHEVM contracts

This workspace contains the Shadow Duel contract and its FHEVM mock tests.

## Stack

- Solidity `0.8.27`
- `@fhevm/solidity` `0.11.1`
- `@fhevm/hardhat-plugin` `0.4.2`
- Hardhat `2.28.6`
- OpenZeppelin Contracts `5.4.0`

The Solidity and Hardhat versions follow the maintained Zama FHEVM Hardhat template's compatible dependency line. Review the official template and migration notes before changing these versions.

## Install and test

```bash
cd contracts
npm install
npm run compile
npm test
```

Tests use the FHEVM Hardhat plugin's mock environment. They exercise encrypted input handling, encrypted arithmetic/comparison, and public decryption proof verification. Mock tests are not a substitute for a Sepolia end-to-end test.

## Sepolia deployment

Set these environment variables in your shell or CI secret store:

```bash
export SEPOLIA_RPC_URL="https://sepolia.infura.io/v3/YOUR_KEY"
export DEPLOYER_PRIVATE_KEY="0x..."
export RACE_VERIFIER_ADDRESS="0x..."
```

Then:

```bash
npm run deploy:sepolia
```

Never commit a private key, mnemonic, RPC credential, or verifier signing key. The verifier key must be held by a backend/service, not by the browser.

## Contract flow

1. Player One calls `createMatch` with the opponent, course ID/version, deterministic course seed and submission deadline.
2. Both players complete a run. A trusted verifier validates the run and signs the exact typed `RunAttestation` fields.
3. Each player encrypts a strategy value (`0 = Launch`, `1 = Flow`, `2 = Finish`) for this contract and their wallet, then submits the ciphertext handle, input proof and verifier attestation.
4. The contract validates the attestation and external encrypted input, computes `baseScore + floor(selectedSectorScore * 15 / 100)` under FHE, and stores the encrypted score.
5. Once both players submit, the contract compares the encrypted scores and makes only the encrypted outcome publicly decryptable.
6. A caller submits the Zama public-decryption proof to `finalizeResult`. The contract verifies the proof before storing the public winner/draw outcome.

## Important limitations

- The configured verifier is trusted to validate game evidence honestly. FHE does not prove that a player completed a legitimate run.
- The MVP has no wager, prize escrow, token reward or trustless anti-cheat mechanism.
- The browser encryption/decryption adapter and the game-verifier service still need end-to-end integration and Sepolia validation. Do not claim a deployed or production-ready duel until those steps pass.
- The legacy low-level `@zama-fhe/relayer-sdk` is deprecated. The current `@zama-fhe/sdk` is the preferred SDK for Zama Protocol confidential-token operations, but its documented quick start is not a drop-in arbitrary FHEVM contract adapter. Do not blindly replace the FHEVM custom-contract input/decryption flow with token-specific APIs. Reconfirm the supported generic dApp path against current Zama guidance before implementing the browser adapter.
