# Brazil vs Indonesia: What If Animals Were Ten Times Bigger?

78.0 s, 1080x1920, 30 fps. Hypothetical scenario: the outcome is a playful estimate, not a measured result.

## Rules of the experiment
Every animal becomes ten times longer and taller, and keeps its normal character. Nobody gets hurt in the story, and the physics of very large bodies is ignored on purpose.

## Facts behind the claims
- **"More cows than people":** 238.2 million cattle in 2024 (IBGE news agency) against about 212 million people.
- **"Three meters long":** adult male Komodo dragons reach up to about three meters, and they swim between islands (general zoological knowledge).
- **"Java is one of the most crowded islands on Earth":** more than 150 million people live there.
- **Indonesia has thousands of islands**, Brazil far more open land per person.
- **Signs:** ÁGUA DE COCO = coconut water, CENTRO = center.

## Fictional names
All shops, stations and products are invented. The map is Natural Earth data (world-atlas).

## Fictional names
All shops, stations and products are invented. The map is Natural Earth data (world-atlas).

## Rebuild
`src/`: `npm install`, `node server.js`, then `V=giants node render.js video 0 2340 out.mp4` (scenes in `web/s_giants.js`, shared helpers in `web/kit.js` and `web/fx.js`).
Checks: `V=giants node render.js check a b step` (collisions), `flick.py file f0 f1` (flicker), `jump.py file` (sudden colour jumps).
Audio (from `src/audio`): `mix.py giants` and `master.py giants`, with the cue list in `cues/giants.py`.
Voice, music and sound effects were generated with ElevenLabs.
