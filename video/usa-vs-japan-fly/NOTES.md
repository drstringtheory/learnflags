# USA vs Japan: What If Everyone Could Fly?

78.0 s, 1080x1920, 30 fps. Hypothetical scenario: the outcome is a playful estimate, not a measured result.

## Rules of the experiment
Everyone can fly from one morning on, without wings or machines, at roughly cycling to car speed. Aviation law, weather and energy use are ignored.

## Facts behind the claims
- **"About thirty-six million utility poles":** figure of Japan's Ministry of Land, Infrastructure, Transport and Tourism, as reported by the Japan Times and SoraNews24.
- **"About nine times more people per square mile":** Japan about 330 people per km2 (OECD, 2023), United States about 36-37 per km2 of land.
- **"Moves millions of people a day in neat lines"** refers to Tokyo's rail network.

## Fictional names
All shops, stations and products are invented. The map is Natural Earth data (world-atlas).

## Rebuild
`src/`: `npm install`, `node server.js`, then `V=fly node render.js video 0 2340 out.mp4` (scenes in `web/s_fly.js`, shared helpers in `web/kit.js` and `web/fx.js`).
Checks: `V=fly node render.js check a b step` (collisions), `flick.py file f0 f1` (flicker), `jump.py file` (sudden colour jumps).
Audio (from `src/audio`): `mix.py fly` and `master.py fly`, with the cue list in `cues/fly.py`.
Voice, music and sound effects were generated with ElevenLabs.
