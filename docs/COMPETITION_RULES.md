# Shadow Duel — Competition Rules

## Match

A duel is created by Player One for a specific Player Two. Only those two addresses may submit one strategy each. The current MVP uses the same fixed course/ruleset and a trusted verifier to attest the public score inputs for each run.

## Private strategy

Each player selects one boost window:

- `0 — Launch`
- `1 — Flow`
- `2 — Finish`

The selection is encrypted client-side and validated on-chain with its Zama input proof. The opponent cannot read the selected window from contract storage or events.

## Scoring

The trusted verifier signs a base score and three sector scores for each player. The contract selects the sector using the encrypted strategy, then computes:

```text
finalScore = baseScore + floor(selectedSectorScore * 15 / 100)
```

The base score and sector scores are public attested inputs. The selected bonus and final score remain encrypted. The highest encrypted final score wins. Equal scores produce a draw.

A strategy value outside 0–2 is detected as invalid inside FHE computation and resolves to the invalid-strategy outcome rather than being treated as a valid play.

## Result

Only the encrypted outcome is made publicly decryptable. A client obtains the KMS decryption proof and submits the ABI-encoded outcome. The contract verifies the proof with `FHE.checkSignatures` before publishing the winner. If the submission deadline passes while the match is still open, anyone may expire it: no submissions means Cancelled; exactly one submission means the submitting player wins by Forfeit. These expiry outcomes do not reveal any private strategy or score.

## Trust assumption

The FHE contract protects strategy confidentiality and result computation. It does not independently prove that a player rode the course honestly. The MVP trusts the configured race verifier to attest legitimate score inputs. This assumption must be disclosed in the demo and submission.
