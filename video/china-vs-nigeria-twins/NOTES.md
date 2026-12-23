# China vs Nigeria: What If Everyone Suddenly Had a Twin?

81.0 s, 1080x1920, 30 fps. Hypothetical scenario: the outcome is a playful estimate, not a measured result.

## Rules of the experiment
Everyone gets an identical twin with the same clothes and habits, in one second. Food and buildings are not doubled.

## Facts behind the claims
- **1.4 to 2.8 billion, and Nigeria past 450 million:** twice the current population estimates.
- **Igbo-Ora, "twin capital of the world", with its own festival:** aljazeera.com/gallery/2024/10/17, trtafrika.com; roughly 45-50 sets of twins per 1,000 births.
- **"Experts estimate tens of millions of empty homes" in China:** estimates run from about 50 to 80 million (caixinglobal.com 2018-11-09, fortune.com 2023-09-25). Estimates differ, so the video gives no exact number.
- **High-speed rail:** more than 50,000 km (scmp.com, dawn.com).

## Fictional names
All shops, stations and products are invented. The map is Natural Earth data (world-atlas).

## Fictional names
All shops, stations and products are invented. The map is Natural Earth data (world-atlas).

## Rebuild
`src/`: `npm install`, `node server.js`, then `V=twins node render.js video 0 2430 out.mp4` (scenes in `web/s_twins.js`, shared helpers in `web/kit.js` and `web/fx.js`).
Checks: `V=twins node render.js check a b step` (collisions), `flick.py file f0 f1` (flicker), `jump.py file` (sudden colour jumps).
Audio (from `src/audio`): `mix.py twins` and `master.py twins`, with the cue list in `cues/twins.py`.
Voice, music and sound effects were generated with ElevenLabs.
