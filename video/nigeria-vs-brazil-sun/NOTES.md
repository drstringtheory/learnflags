# Nigeria vs Brazil: What If the Sun Never Set?

77.0 s, 1080x1920, 30 fps. Hypothetical scenario: the outcome is a playful estimate, not a measured result.

## Rules of the experiment
The Sun stops in the sky over both countries and stays there. What that would do to the rest of the planet is left out on purpose.

## Facts behind the claims
- **"More than half of its electricity comes from rivers and dams":** hydropower about 55% of Brazil's electricity in 2024 (industrialinfo.com, climateanalytics.org).
- **"Its power grid often fails", "more and more people have their own solar panels":** repeated collapses of the national grid and fast-growing solar imports in Nigeria (e360.yale.edu, climatechangenews.com, legit.ng).
- **"The greatest rainforest on Earth":** the largest part of the Amazon lies in Brazil.
- The match score 214 : 213 is a joke, not a record.

## Fictional names
All shops, stations and products are invented. The map is Natural Earth data (world-atlas).

## Fictional names
All shops, stations and products are invented. The map is Natural Earth data (world-atlas).

## Rebuild
`src/`: `npm install`, `node server.js`, then `V=sun node render.js video 0 2310 out.mp4` (scenes in `web/s_sun.js`, shared helpers in `web/kit.js` and `web/fx.js`).
Checks: `V=sun node render.js check a b step` (collisions), `flick.py file f0 f1` (flicker), `jump.py file` (sudden colour jumps).
Audio (from `src/audio`): `mix.py sun` and `master.py sun`, with the cue list in `cues/sun.py`.
Voice, music and sound effects were generated with ElevenLabs.
