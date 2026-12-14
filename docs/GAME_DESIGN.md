# Game Design — POCKET PEDAL

## High concept

A miniature BMX rider explores oversized everyday environments. The player uses simple arcade controls to build momentum, clear obstacles, jump ramps, perform tricks and collect parts.

## Design pillars

1. **Instant readability:** a new player understands accelerate, steer and jump in seconds.
2. **Satisfying movement:** momentum, airtime and landings feel responsive rather than simulation-heavy.
3. **Scale fantasy:** familiar objects become exciting terrain because the rider is tiny.
4. **Short replayable runs:** a course can be completed or retried in a few minutes.
5. **Fair competition:** competitive outcomes have documented trust assumptions and meaningful confidentiality.

## Camera and feel

Third-person follow camera behind and slightly above the rider. Smoothly interpolate camera position; avoid abrupt snaps. Keep the bike and the next obstacle visible. Use a forgiving arcade physics model first; tune it from playtests.

## MVP course: The Bedroom

- Start: desk-edge launch platform.
- Early tutorial: accelerate along a clear surface.
- First obstacle: book stack / shallow ramp.
- Second obstacle: oversized pencil across the route.
- Skill section: small gap and landing platform.
- Reward: collectible gear.
- Finish: desk toy / finish marker.

## Controls

Desktop: W/Up accelerate, S/Down brake, A/D steer, Space jump, R restart.
Mobile: left thumb steering area plus large accelerate, brake and jump buttons. Mobile controls must be implemented and tested before calling the game mobile-ready.

## Modes

### Solo Ride
A short arcade run. Local score is for practice and is not a secure competitive result.

### Shadow Duel (planned)
Two players compete using private bike-tuning choices. The contract evaluates the agreed confidential competition rule using Zama FHE. The race-result integrity model must be explicit; FHE does not automatically prove that a client-reported race score is honest.

## Out of scope for the first playable slice

- Open world
- Multiple riders and bike classes
- Four environments
- Online ghost replay
- Real-money wagering
- Token economy / NFTs
- Public leaderboard with unverified client scores
