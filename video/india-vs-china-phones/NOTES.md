# India vs China: What If Every Phone Disappeared?

82.0 s, 1080x1920, 30 fps. Hypothetical scenario: the outcome is a playful estimate, not a measured result.

## Rules of the experiment
All phones vanish in both countries at the same moment. Everything else keeps working: cash, ID cards, trains, notebooks. Emergencies are left out on purpose.

## Facts behind the claims
- **"Up to 200,000 lunches a day", by color codes:** Mumbai's dabbawalas, about 175,000-200,000 lunches a day, sorted by codes on the lid, without phones or apps (en.wikipedia.org/wiki/Dabbawala, atlasobscura.com, npr.org).
- **Few people in Chinese cities carry cash:** payment apps took about 89% of point-of-sale spending in 2025 (caixinglobal.com, 2026-05-20).
- **Cash in India:** the amount in circulation is still growing next to digital payments (businesstoday.in, thenewsminute.com).
- **"An ID card opens the gate":** Chinese high-speed rail uses the national ID card as the ticket.
- **"Almost three billion people":** the combined population of India and China (about 2.8-2.9 billion).
- **Signs:** चाय = tea, किताब = books, किराना = groceries, 包子 = steamed buns, 北京 / 上海 = Beijing / Shanghai.

## Fictional names
All shops, stations and products are invented. The map is Natural Earth data (world-atlas).

## Fictional names
All shops, stations and products are invented. The map is Natural Earth data (world-atlas).

## Rebuild
`src/`: `npm install`, `node server.js`, then `V=phones node render.js video 0 2460 out.mp4` (scenes in `web/s_phones.js`, shared helpers in `web/kit.js` and `web/fx.js`).
Checks: `V=phones node render.js check a b step` (collisions), `flick.py file f0 f1` (flicker), `jump.py file` (sudden colour jumps).
Audio (from `src/audio`): `mix.py phones` and `master.py phones`, with the cue list in `cues/phones.py`.
Voice, music and sound effects were generated with ElevenLabs.
