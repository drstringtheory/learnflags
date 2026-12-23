# USA vs Japan: What If the Power Went Out for 30 Days?

76.5 s, 1080x1920, 30 fps. Hypothetical scenario: the outcome is a playful estimate, not a measured result.

## Rules of the experiment
The grid goes down in both countries for thirty days. Fuel-driven engines, generators and gas stoves still work. Medical and safety emergencies are left out on purpose.

## Facts behind the claims
- **"A closed fridge stays cold for about four hours":** USDA FSIS and foodsafety.gov (a full freezer about 48 hours).
- **"Millions of American homes have their own well":** more than 23 million households use private wells (US EPA); most need an electric pump.
- **"Every September, there are disaster drills all over the country":** Disaster Prevention Day, September 1 (nippon.com, Prime Minister's Office of Japan).
- **Signs:** 防災訓練 = disaster drill, 停電 = power outage, エレベーター停止 = elevator stopped, 炊き出し = communal cooking, 給水所 = water point, 掲示板 = notice board; notes: water, meals, batteries, map, family, time, blankets.

## Fictional names
All shops, stations and products are invented. The map is Natural Earth data (world-atlas).

## Rebuild
`src/`: `npm install`, `node server.js`, then `V=blackout node render.js video 0 2295 out.mp4` (scenes in `web/s_blackout.js`, shared helpers in `web/kit.js` and `web/fx.js`).
Checks: `V=blackout node render.js check a b step` (collisions), `flick.py file f0 f1` (flicker), `jump.py file` (sudden colour jumps).
Audio (from `src/audio`): `mix.py blackout` and `master.py blackout`, with the cue list in `cues/blackout.py`.
Voice, music and sound effects were generated with ElevenLabs.
