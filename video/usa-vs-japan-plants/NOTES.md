# USA vs Japan: What If Plants Grew 100x Faster?

75.5 s, 1080x1920, 30 fps. Hypothetical scenario: the outcome is a playful estimate, not a measured result.

## Rules of the experiment
Every plant grows a hundred times faster. Water, light and nutrients are assumed to keep up.

## Facts and arithmetic
- **Kudzu "grows a whole foot" on a good day:** up to about 1 ft a day in summer (The Nature Conservancy; Oregon Department of Agriculture).
- **"Originally came from Japan":** kudzu is native to East Asia, including Japan, and was shown by Japan at the 1876 Philadelphia Centennial Exposition.
- **"Almost three feet in a day":** the fastest bamboo species up to 91 cm / 35 in a day (Guinness World Records).
- **"As tall as a thirty-story building":** 35 in x 100 = about 290 ft, at roughly 10 ft a story.
- **"About two thirds of Japan is forest":** 68% (OECD, Environmental Performance Review 2025).
- **Corn and rice "in a day or two":** about 100-150 days divided by 100.
- **Small and enormous fields:** average farm about 2.2 ha in Japan outside Hokkaido, about 446 acres (180 ha) in the US (MAFF, OECD, USDA).

## Fictional names
All shops, stations and products are invented. The map is Natural Earth data (world-atlas).

## Rebuild
`src/`: `npm install`, `node server.js`, then `V=plants node render.js video 0 2265 out.mp4` (scenes in `web/s_plants.js`, shared helpers in `web/kit.js` and `web/fx.js`).
Checks: `V=plants node render.js check a b step` (collisions), `flick.py file f0 f1` (flicker), `jump.py file` (sudden colour jumps).
Audio (from `src/audio`): `mix.py plants` and `master.py plants`, with the cue list in `cues/plants.py`.
Voice, music and sound effects were generated with ElevenLabs.
