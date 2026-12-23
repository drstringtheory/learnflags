# USA vs Japan: What If It Never Stopped Snowing?

76.0 s, 1080x1920, 30 fps. Hypothetical scenario: the outcome is a playful estimate, not a measured result.

## Facts behind the claims
- **"About half of the country is officially heavy snow country":** legally designated heavy snowfall zones cover about 51% of Japan's land, home to about 15% of the population (Government of Japan, Highlighting Japan, January 2022, gov-online.go.jp).
- **"Aomori gets around twenty feet in a normal winter":** seasonal snowfall in Aomori City averages about 669 cm / 263 in (1981-2010 normals), about 22 ft; newer averages are a little lower.
- **"Sprinklers in the road, that melt the snow with groundwater":** shosetsu pipes, first used in Nagaoka, Niigata in the early 1960s (Highlighting Japan, January 2022).
- **"Many towns in the warm South hardly own a snowplow"** and **"a few inches can slow Tokyo down"** are deliberate generalisations.
- The US has very snowy places too (Syracuse about 125 in, Buffalo about 95 in a year), so the verdict is an opinion.

## Fictional names
All shops, stations and products are invented. The map is Natural Earth data (world-atlas).

## Rebuild
`src/`: `npm install`, `node server.js`, then `V=snow node render.js video 0 2280 out.mp4` (scenes in `web/s_snow.js`, shared helpers in `web/kit.js` and `web/fx.js`).
Checks: `V=snow node render.js check a b step` (collisions), `flick.py file f0 f1` (flicker), `jump.py file` (sudden colour jumps).
Audio (from `src/audio`): `mix.py snow` and `master.py snow`, with the cue list in `cues/snow.py`.
Voice, music and sound effects were generated with ElevenLabs.
