# Zama FHEVM Integration Plan

## Important status

The current repository contains a Solidity domain skeleton, not a functioning FHE contract. Do not deploy it as a confidential game. Do not replace the TODOs with guessed API calls.

## Proposed confidential game mechanic

In Shadow Duel, each player commits a private riding-tuning profile. The profile could encode a small set of bounded modifiers such as acceleration, stability and aerial control. The match contract evaluates a documented rule using encrypted values and reveals only the agreed outcome.

This mechanic is a starting proposal. It must be checked against the bounty's requirement that FHE be central and meaningful, not a decorative feature.

## Required design decisions

- What exact values are encrypted?
- Who is allowed to decrypt each value?
- Is the winner computed entirely by the contract, or does a trusted verifier attest to the race?
- What is the tie rule?
- How are duplicate submissions prevented?
- What is the deadline / match expiry rule?
- What is publicly emitted?
- What proof is checked before finalising the result?

## Implementation procedure

1. Start from the currently maintained official Zama FHEVM Hardhat template and current official docs.
2. Pin compatible versions of the Solidity library and Hardhat tooling.
3. Use the current external encrypted-input and proof-validation flow from the official example.
4. Apply contract access permissions deliberately; test who can decrypt each result.
5. Use the official supported decryption / proof verification flow for the selected FHEVM version.
6. Test local FHEVM behavior and then deploy to Sepolia.
7. Keep all plaintext secrets out of events, revert strings and public getters.
8. Document any trusted component and its security assumptions.

## Acceptance tests

- A player cannot submit a strategy for another player's slot.
- A match cannot accept a second strategy from the same player.
- A result cannot be finalised before both players submit.
- An invalid or mismatched decryption proof is rejected.
- A player cannot access the opponent's private strategy.
- Only the permitted result is revealed.
- Expired / abandoned matches have a defined outcome.
- Two-wallet Sepolia end-to-end test passes.

## References

- Zama FHEVM documentation: https://docs.zama.org/protocol
- Official FHEVM Hardhat template: https://github.com/zama-ai/fhevm-hardhat-template

Verify current package names and API signatures from these sources before implementation; SDKs and templates can change.
