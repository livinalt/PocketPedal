# POCKET PEDAL — Shadow Duel Threat Model

**Status:** Build 04 design plus Build 05 contract implementation. The contract is not yet compiled/tested in this environment, audited or safe for prizes.

## Assets to protect

- Each player's encrypted boost-window selection.
- Integrity of the accepted run result and its link to the correct player/match/course.
- Match lifecycle: no duplicate submissions, replayed attestations or unauthorised finalisation.
- Correct confidential score comparison and outcome reveal.

## Actors and trust boundaries

| Actor | Responsibility | Trust assumption |
|---|---|---|
| Player browser | Input, rendering, local run capture and encrypted input creation | Untrusted; may be modified |
| Opponent | Competes in the same duel | Adversarial; must not learn the other strategy |
| Game verifier | Validates submitted run evidence and signs bounded sector scores | Trusted for run validation in MVP; key must be protected |
| Zama FHEVM | Executes supported encrypted operations and proof flow | Relies on the selected network/protocol security and correct integration |
| Duel contract | Enforces match state, signatures, replay protection and result lifecycle | Public deterministic code; must be tested and audited before prizes |
| RPC / frontend hosting | Delivers data and transactions | May censor or serve stale data; must not be trusted with secrets |

## Threats and controls

### Modified client / fabricated score

**Threat:** A player edits JavaScript, changes local score values, teleports or submits a fabricated result.

**Control:** Never accept a browser score as authoritative. Competitive results require a verifier-signed attestation. The verifier must validate the run from captured input/telemetry using the published course version and server-side rules. Client-side validation is UX only.

**Residual risk:** The verifier is a trusted central component in the MVP. A compromised verifier key or dishonest verifier can forge results. Disclose this limitation; do not claim trustless competition.

### Replay and cross-match substitution

**Threat:** Reuse an old valid run or signature, or submit it for another player/course/chain/contract.

**Control:** The implemented EIP-712 domain binds `chainId` and contract address; the signed payload binds match ID, player, course ID, course version, deterministic course seed, base score, all three sector scores, run nonce and attestation expiry. The contract also stores the course parameters immutably on the match. A run nonce is consumed once per player per match, and each player slot accepts one submission.

### Strategy disclosure

**Threat:** Opponent, frontend host, RPC provider or public event logs reveal a player's selected boost window.

**Control:** Encrypt the selection using the supported FHEVM input/proof workflow. Do not include plaintext selection in calldata, events, logs, analytics, URLs or public storage. Restrict decryption permissions and reveal only the final outcome.

**Residual risk:** The player necessarily knows their own choice. A compromised client can leak it. FHE cannot protect a secret from the device that creates it.

### Invalid encrypted input / malformed selection

**Threat:** Submit an invalid proof or a value outside the allowed `[0,2]` range.

**Control:** The Build 05 contract uses `FHE.fromExternal` with the supplied input proof and checks the encrypted value against the allowed `[0,2]` range inside FHE computation. Invalid values are mapped to an explicit invalid-strategy result. Never trust a client-side range check.

### Duplicate submission / lifecycle race

**Threat:** Submit multiple strategies, overwrite a previous selection, finalise early or finalise twice.

**Control:** Explicit per-player submission flags and strict state transitions; only transition to evaluation after both slots are accepted; one terminal result only.

### Verifier outage / abandoned match

**Threat:** A verifier or player disappears and a match remains pending forever.

**Control:** The contract enforces a match submission deadline and exposes permissionless expiry. If neither player submits, the match is cancelled; if exactly one submits, that player wins by forfeit. The private strategy is not decrypted during expiry. The trusted verifier service still needs operational availability and monitoring.

### Front-running / transaction observation

**Threat:** An observer watches the mempool and copies a visible strategy or changes the intended opponent.

**Control:** Strategy is encrypted before transaction submission. Match identity, player identity and input proof are bound to the contract call. Use wallet confirmation and chain/contract domain separation.

### FHE result misuse

**Threat:** A caller supplies a fabricated winner or invalid decryption proof.

**Control:** The Build 05 contract marks the encrypted outcome publicly decryptable and calls `FHE.checkSignatures` against the exact stored handle before recording the decoded outcome. Never accept a caller-supplied plaintext winner without proof validation.

## Explicit non-goals for MVP

- No real-money wagers or prize escrow.
- No claim that FHE proves honest gameplay.
- No trustless or decentralised race verification claim.
- No private voice/chat or personal information.
- No public individual score reveal in the first version.

## Release gates before prize-bearing play

1. Verifier implementation and key-management design reviewed.
2. Contract built against a pinned, currently supported Zama FHEVM release.
3. Unit and adversarial tests cover signature domain separation, replay, bounds, permissions and lifecycle.
4. Two-wallet Sepolia test demonstrates that only the outcome is revealed.
5. Independent security review; until then label the mode experimental and non-monetary.
