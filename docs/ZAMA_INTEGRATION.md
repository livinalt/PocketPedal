# Zama FHEVM Integration

**Build 05 status:** the custom FHEVM Solidity contract and mock-test suite are implemented. Browser-side encryption/decryption, trusted verifier service, Sepolia deployment and two-wallet end-to-end testing remain outstanding. This is not yet a deployed end-to-end confidential game.

## Confidential mechanic

Shadow Duel uses one private tactical choice per player: the boost window (`0 = Launch`, `1 = Flow`, `2 = Finish`). The choice is encrypted before submission. The verifier attests a public base score and three bounded sector scores. The contract evaluates:

```text
selectedSector = launchScore if choice == 0
                 flowScore if choice == 1
                 finishScore if choice == 2
boostBonus = floor(selectedSector * 15 / 100)
finalScore = baseScore + boostBonus
```

The contract compares the two encrypted final scores and makes only the outcome publicly decryptable. Strategies and intermediate scores are never made publicly decryptable.

## Implemented contract boundary

`contracts/contracts/PocketPedalDuel.sol` currently:

- Creates a duel with an opponent, course ID, course version, deterministic course seed and submission deadline.
- Accepts only the two invited player addresses.
- Verifies EIP-712 verifier attestations bound to match, player, course, version, seed, score fields, run nonce and expiry. The EIP-712 domain also binds chain ID and contract address.
- Consumes a run nonce once per player per match and accepts one submission per player.
- Validates the external encrypted `uint8` strategy through `FHE.fromExternal` and its input proof.
- Computes the selected 15% sector bonus and final score under FHE.
- Compares encrypted scores and encrypts the final outcome.
- Makes only the outcome publicly decryptable and verifies the Zama decryption proof before finalization.

The contract does not disclose the encrypted strategy or score handles in events. Public match metadata includes players, course parameters, submission state and final outcome.

## Trust boundary

The MVP uses a trusted game verifier. It must validate the player's run against the exact course version and seed, reject impossible or replayed evidence, derive the bounded scores, and sign the typed attestation. The verifier private key must stay on a backend and must never be exposed in browser code. FHE protects the strategy and computation; it does not prove that the verifier is honest or that the game client cannot be manipulated.

## SDK compatibility decision

Zama's current documentation marks `@zama-fhe/relayer-sdk` as deprecated and recommends the newer `@zama-fhe/sdk` for Zama Protocol applications. However, the current new SDK quick start is documented around confidential-token operations and does not present a drop-in generic adapter for this custom `externalEuint8` FHEVM contract. The maintained FHEVM Hardhat template still documents the FHEVM Solidity + Hardhat plugin path and its compatible package line.

Therefore this build deliberately does not add an unverified browser SDK abstraction or claim a working frontend encryption flow. Before the next integration step, confirm Zama's supported generic custom-contract client path and implement it behind `src/features/confidential-duel/` (or an equivalent isolated module). Do not put private keys or verifier signing credentials in the browser.

## Test coverage in this build

The FHEVM mock test suite covers:

- Course metadata persistence.
- Invited-player access control.
- Encrypted 15% boost calculation and winner-only outcome reveal.
- Draw resolution.
- Invalid encrypted strategy handling.
- Course-seed attestation binding.
- Invalid verifier signatures.
- Sector-score bounds.
- Duplicate player submissions/run nonce handling.
- Refusal to finalize before both submissions.

Mock tests are not equivalent to live Sepolia cryptographic infrastructure. A Sepolia two-wallet test remains a release gate.

## Required next steps

1. Install dependencies and run `npm run compile` and `npm test` inside `contracts/`.
2. Resolve any compiler or mock-runtime differences before integrating the frontend.
3. Implement a backend-only verifier service and typed-data signer.
4. Implement the browser encrypted-input and public-decryption adapter using the currently supported generic Zama dApp path.
5. Connect wallet and Shadow Duel UI to the contract.
6. Deploy to Sepolia and complete a two-wallet end-to-end test.
7. Verify the deployed contract and publish the address, ABI, verifier trust model and demo evidence.

## Official references

- [Zama FHEVM Hardhat template](https://github.com/zama-ai/fhevm-hardhat-template)
- [Zama Solidity guides](https://docs.zama.org/protocol/solidity-guides)
- [Zama encrypted inputs](https://docs.zama.org/protocol/solidity-guides/smart-contract/inputs)
- [Zama encrypted operations](https://docs.zama.org/protocol/solidity-guides/smart-contract/operations)
- [Zama SDK quick start](https://github.com/zama-ai/sdk/blob/main/docs/gitbook/src/tutorials/quick-start.md)
- [Legacy Relayer SDK deprecation notice](https://github.com/zama-ai/relayer-sdk)
