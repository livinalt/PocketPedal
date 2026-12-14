# POCKET PEDAL — Competition Data Classification

| Data | Source | On-chain visibility | Confidentiality / handling |
|---|---|---|---|
| Match ID, players, course/version, deadlines | Contract | Public | Public match metadata |
| Run nonce and attestation expiry | Verifier | Public or committed in attestation | Must be unique and replay-protected |
| Verifier-attested base score and three sector scores | Verifier attestation | Public in MVP implementation | Not treated as a secret; used as public inputs to encrypted evaluation |
| Boost-window selection (`0`, `1`, `2`) | Player | Encrypted input only | Private to submitting player; no plaintext event or getter |
| Encrypted intermediate/final scores | FHE computation | Encrypted handles only | Access permissions limited to contract and required protocol actors |
| Final outcome (`P1`, `P2`, `Draw`, `Invalid strategy`, `Forfeit`, `Cancelled`) | FHE comparison or deadline rule | Revealed after proof validation, or by public expiry rule | Sole plaintext result revealed in MVP; expiry outcomes do not decrypt private strategy |
| Wallet address / participation | Wallet and contract | Public | Pseudonymous, not private personal data |
| Raw input trace / telemetry | Game client and verifier | Off-chain | Retention minimised; access-controlled; never publish raw traces by default |
| Verifier signing key | Operator | Never | Secret; store outside source control and frontend |
| Player wallet private key | Wallet | Never | Managed by wallet; never requested by game or stored by app |

## Rules

- Do not place secrets in `NEXT_PUBLIC_*` environment variables.
- Never write plaintext boost choices to browser analytics, console logs, URLs, error reports or public events.
- Public base and sector scores are accepted only with a valid verifier signature and bounds checks.
- Encrypted values and proof bytes should not be copied into application logs unless the official integration requires a specific public transaction field.
- The only planned plaintext FHE output is the final duel outcome.
