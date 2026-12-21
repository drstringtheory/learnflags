# USA vs Japan: What If Every Car Suddenly Disappeared?

84.0 s, 1080x1920, 30 fps. Hypothetical scenario: the outcome is an estimate, not a measured result.

## Rules of the experiment
All passenger cars, SUVs and private pickups vanish at the same moment. Trains, metros, buses, bicycles, trucks, commercial vans, ships, planes and infrastructure remain. Nobody crashes.

## Claims
The narration contains no statistics, percentages or scores. The comparison is qualitative: many US suburbs are spread out, many Japanese urban areas combine rail with compact neighborhoods, and rural Japan is also vulnerable. The "DISTANCE MATTERS" model is illustrative and not to scale.

## Fictional names
Hinode station (ひので駅), its neighboring stops, shop names and logos are invented; no real brands are shown.

## Rebuild
`src/`: `node server.js`, then `node render.js video 0 2520 out.mp4`. Needs three 0.170, n8ao, world-atlas and Playwright.
Checks: `render.js check a b step` (collisions), `flick.py file f0 f1` (flicker). Audio: `lay.py`, `mix.py`, `master.py` in `src/audio`.
Voice, music and sound effects were generated with ElevenLabs.
