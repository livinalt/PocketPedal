# Build 07 — public match status and release preparation

## Delivered in this source package

- Added the public `getPublicMatch` ABI to the frontend contract interface.
- Added a match-ID lookup in the Shadow Duel console.
- Displays contract status, Player One/Two submission flags, and the finalized outcome/winner when available.
- Lookup uses a read-only provider call and does not prompt a wallet transaction.
- Clarified the UI disclaimer so it does not imply that encrypted submissions, race validation or proof-backed reveal are available.
- Corrected the `.env.example` line endings for server-only verifier secrets.
- Added deployment and release-gate instructions to the README.

## Verification performed

- Source archive extracted successfully.
- Static source review completed for the Solidity contract, deployment script, API routes and duel UI.
- TypeScript check was attempted, but the workspace has no installed dependencies. It therefore failed with missing-module/type errors, not a verified application typecheck.
- `npm install` was attempted twice (normal and offline); normal install timed out and offline install failed because the required packages are not cached.
- No Next.js production build, browser test, Hardhat compile, mock test, Sepolia deployment or two-wallet FHE test could be run in this environment.

## Still blocking a complete submission claim

1. Browser-side Zama encrypted strategy input generation.
2. A trusted race-evidence validator (the existing signing endpoint alone is not a validator).
3. `submitStrategy` transaction wiring.
4. Public outcome decryption and `finalizeResult` proof submission.
5. Successful Hardhat compile/tests and a real Sepolia two-wallet end-to-end test.

Do not claim these items are complete. The Solo Ride is the current playable product path; Shadow Duel remains a partially wired testnet foundation.
