# POCKET PEDAL — Shadow Duel Competition Rules

**Status:** Build 04 design decision. This is a specification for Build 05, not a deployed or audited implementation.

## 1. Player experience

Shadow Duel keeps the riding controls and course unchanged. Before a duel, each player makes one private tactical choice: **when to use their single boost**.

The course is divided into three fixed scoring sectors:

1. **Launch** — opening section.
2. **Flow** — middle obstacle section.
3. **Finish** — final approach.

Each player chooses one boost window (Launch, Flow, or Finish). The opponent must not learn that choice during the duel. The selection is encrypted before submission. There is no public display of either selection after the result unless a future product decision explicitly changes this rule.

The choice is deliberately small: one decision before riding, not a new control scheme or a complex loadout system.

## 2. What is actually scored

The browser's practice score is not a competitive result. For a competitive duel, an authoritative game verifier validates the run and signs a compact result attestation for each player. The attestation contains:

- match ID and player address;
- course ID, course version and deterministic course seed;
- unique run nonce and expiry;
- validated base score;
- three bounded sector-performance values: `launchScore`, `flowScore`, `finishScore`.

The verifier must reject malformed, impossible, out-of-bounds or replayed runs. The same course version and scoring rules apply to both players. A signed attestation is evidence that the configured verifier accepted the run; it is not proof that a fully decentralised verifier exists.

### Deterministic scoring rule

Let `b` be the private boost-window selection (`0 = Launch`, `1 = Flow`, `2 = Finish`). Let `B` be the attested base score, and let `S0`, `S1`, `S2` be the attested sector scores.

```text
selectedSector = S0 if b == 0
                 S1 if b == 1
                 S2 if b == 2

boostBonus = floor(selectedSector * 15 / 100)
finalScore = B + boostBonus
```

The boost window is the only encrypted strategy input in the first release. It is range-checked to 0–2 inside the confidential computation. The 15% multiplier and all integer rounding rules are fixed for a course version and cannot be changed mid-match.

The FHE computation evaluates the selected sector and final score without revealing `b`. It then compares the two encrypted final scores. Only the match outcome (Player One wins, Player Two wins, or Draw) is revealed. Individual encrypted strategies and intermediate encrypted scores remain private.

## 3. Match lifecycle

1. **Create:** Player One creates a duel for a named opponent and fixed course version.
2. **Join:** Player Two accepts before the join deadline.
3. **Run:** both players complete one valid run. Their run nonces are unique within the match.
4. **Attest:** the verifier signs each validated run result.
5. **Commit:** each player submits their encrypted boost-window input and the proof required by the selected Zama FHEVM version, together with the verifier attestation.
6. **Evaluate:** once both submissions are accepted, the contract evaluates the two scores and their comparison under FHE.
7. **Reveal:** the supported Zama decryption-proof flow finalises and reveals only the outcome.

A player may submit once. A submission cannot be replaced. A match cannot be evaluated until both valid submissions exist. A result cannot be finalised twice.

## 4. Tie and expiry rules

- Equal final scores produce `Draw`; there is no hidden tie-breaker.
- A match that is not joined before its join deadline expires and is cancelled.
- If one player fails to submit a valid run/strategy before the submission deadline, the match is marked `Forfeit` according to the public lifecycle rule. The private strategy of the other player is not revealed.
- If both players fail to submit, the match is cancelled with no winner.
- The exact deadline durations are contract constants selected before deployment and emitted as public match metadata.
- No entry fees, wagers or prize escrow are part of this MVP.

## 5. Public result

Publicly visible: match ID, players, course/version, lifecycle timestamps and status, verifier identity, whether each slot has submitted, and final outcome.

Never publicly emitted: boost-window choice, plaintext strategy, decrypted individual score, intermediate FHE values, or private input bytes.

The public outcome is the only value requested for decryption in the first release. If the selected FHEVM release cannot support this exact reveal model safely, revise the design against official documentation before implementing it; do not silently reveal extra data.

## 6. Fixed rules / bounds

- One boost selection per player, encoded as an integer in `[0, 2]`.
- One attested run per player per match.
- Score fields have explicit upper bounds chosen to fit the selected FHE integer types without overflow.
- Course ID, course version, seed, scoring-rule version and deadline are fixed when the match is created.
- The verifier signature is domain-separated by chain ID and contract address and binds the match, player, course/version, nonce, score fields and expiry.
- A verifier nonce is consumed once; an attestation for another player, match, chain, contract or course is invalid.

## 7. Why FHE is meaningful here

The encrypted selection changes the competitive result: it determines which sector's performance receives the boost. The contract evaluates that choice against validated race data and compares the resulting scores without exposing the players' tactical selections. If the choices were plaintext, opponents could copy or counter-pick the strategy. If the computation were done only in the browser, neither the privacy nor the outcome would be contract-enforced.

FHE does **not** validate the bike physics, prove that a player physically completed a course, or make a dishonest game verifier trustworthy. Those are separate integrity responsibilities.

## 8. Verifier attestation payload (implementation target)

The first contract implementation should use a typed-data signature with the following logical fields. Exact Solidity widths and encoding must be kept identical between verifier, frontend and contract tests.

```solidity
struct RunAttestation {
    uint256 matchId;
    address player;
    bytes32 courseId;
    uint32 courseVersion;
    uint64 courseSeed;
    uint64 runNonce;
    uint32 baseScore;
    uint16 launchScore;
    uint16 flowScore;
    uint16 finishScore;
    uint64 validUntil;
}
```

Initial bounds for the first course version:

- `baseScore <= 1_000_000`;
- each sector score `<= 10_000`;
- boost multiplier is exactly 15/100;
- maximum boost bonus is 1,500, so the final score fits safely in `uint32`.

The typed-data domain must include the contract name, contract version, chain ID and verifying contract address. The signed struct hash must bind every field above. The verifier signer address is configured on-chain and can only be changed through an explicitly documented owner/governance action. A production key-rotation process is required before prize-bearing play.

The verifier should issue an attestation only after validating the run against the exact course version and seed. `validUntil` must be checked at submission time. `runNonce` must be consumed once per player and match. These bounds are design constants for the first course and must be revisited if the scoring system changes.
