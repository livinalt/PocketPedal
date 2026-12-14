# Build 06 — Competition integration foundation

## Delivered

- Sepolia wallet connection through an injected EIP-1193 wallet and ethers v6.
- Network enforcement for Ethereum Sepolia (chain ID `11155111`).
- On-chain `createMatch` transaction using the existing `PocketPedalDuel` ABI.
- Public configuration endpoint for the deployed contract and verifier address.
- Server-only EIP-712 attestation signing endpoint requiring a verifier-service bearer token and a server-held signing key.
- Input validation and a ten-minute attestation expiry window.
- UI status indicators that distinguish completed from pending capabilities.

## Important security boundary

The `/api/duel/attestation` route is a signing primitive, not a race validator. It must only be called by a separately authenticated verifier service after that service validates authoritative run evidence. Do not expose `VERIFIER_SERVICE_TOKEN` or `RACE_VERIFIER_PRIVATE_KEY` to browser code. Do not proxy arbitrary player-submitted scores directly into this endpoint.

The current browser game does not produce tamper-resistant run evidence. A client-side score is not proof of a valid run. Until a server-side replay/simulation validator or another trustworthy evidence mechanism exists, do not issue attestations for public competitive play.

## Zama SDK status

The old `@zama-fhe/relayer-sdk` is deprecated and no longer maintained after 6 November 2026. Zama's React FHEVM template was archived on 11 December 2026. Zama points developers to maintained SDK examples. The new SDK is preferred, but do not assume the confidential-token API is a drop-in replacement for the custom `externalEuint8` FHEVM input and public-decryption flow.

This build intentionally does not fake encryption, submit plaintext strategy, or claim a complete confidential duel. Encrypted strategy submission and proof-backed public result decryption remain release blockers.

## Environment

Set these values in the server environment after deploying the contract:

```bash
NEXT_PUBLIC_GAME_CONTRACT_ADDRESS=0x...
RACE_VERIFIER_ADDRESS=0x...
RACE_VERIFIER_PRIVATE_KEY=0x...
VERIFIER_SERVICE_TOKEN=a-long-random-server-only-token
NEXT_PUBLIC_CHAIN_ID=11155111
```

Never prefix private keys or verifier tokens with `NEXT_PUBLIC_`. Never commit them to Git.

## Run

```bash
npm install
npm run typecheck
npm run build
npm run dev
```

Open the app, connect MetaMask on Sepolia, enter an opponent address and create a duel. The wallet must have Sepolia ETH for gas.

## Manual test checklist

- [ ] No-wallet state gives a useful message.
- [ ] Connect wallet requests accounts.
- [ ] Wrong network prompts a Sepolia switch.
- [ ] Invalid opponent address is rejected.
- [ ] Self-challenge is rejected.
- [ ] Create duel opens a wallet confirmation.
- [ ] Confirmed transaction returns the new match ID.
- [ ] Etherscan link opens the exact transaction.
- [ ] Missing contract configuration disables match creation.
- [ ] Attestation endpoint rejects unauthenticated calls.
- [ ] Attestation endpoint rejects invalid scores, addresses and expired timestamps.
- [ ] Signing key address must match `RACE_VERIFIER_ADDRESS`.

## Not delivered / not claimed

- No Zama encrypted input generation in the browser.
- No `submitStrategy` UI call.
- No public decryption request/proof finalization client.
- No deployed Sepolia contract or live verifier.
- No server-side authoritative replay validator.
- No real-money wager or prize escrow.

Build 06 is the wallet + match-creation + verifier-signing foundation, not an end-to-end confidential duel.
