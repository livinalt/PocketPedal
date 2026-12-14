# Build 08 — BMX wheel and tyre rework

## What changed

- Rebuilt both wheel assemblies in the correct bicycle coordinate system: wheel plane is Y/Z and the axle is X.
- Corrected wheel spin to rotate around the axle (X), rather than rotating the wheel around the bike's travel axis.
- Replaced the thin tyre profile with a wider rounded rubber tyre and added subtle sidewall beads.
- Added raised tread blocks around the tyre crown.
- Rebuilt the rim, hub, axle caps, and paired spoke sets so they sit in the wheel plane.
- Kept the BMX frame, rider, controls, physics, and game flow intact.

## Visual intent

The reference game has chunky arcade tyres, but POCKET PEDAL remains a BMX: one front wheel and one rear wheel in-line with the frame, not two side-by-side kart wheels. The thicker rubber should remain legible at the chase-camera distance while retaining a bicycle silhouette.

## Verification status

This is a source-level geometry correction. A full Next.js production build, live browser playtest, and mobile device check have not been run in this environment. Please verify the bike from rear chase view and side view after installing dependencies.
