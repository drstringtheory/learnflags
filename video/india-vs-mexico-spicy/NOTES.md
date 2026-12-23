# India vs Mexico: What If All Food Became 100x Spicier?

79.5 s, 1080x1920, 30 fps. Hypothetical scenario: the outcome is a playful estimate, not a measured result.

## Rules of the experiment
All food becomes a hundred times spicier, drinks that count as food (milk) too, plain water not. The flames are a joke effect: nobody is harmed.

## Facts behind the claims
- **"Water only spreads the burn", "milk really does calm it":** capsaicin does not dissolve in water; the casein in milk binds it (general food chemistry).
- **"No country produces more milk":** India is the largest producer (fao.org, India at a glance).
- **"Farming chilies thousands of years before they reached India":** chili peppers were domesticated in the Mexico region and came to India with Portuguese traders in the 16th century (en.wikipedia.org/wiki/Chili_pepper, daily.jstor.org, alimentarium.org).
- **Chili on fruit and candy** is an everyday snack in Mexico.
- **Signs:** FRUTA CON CHILE = fruit with chili, ELOTES = corn on the cob.

## Fictional names
All shops, stations and products are invented. The map is Natural Earth data (world-atlas).

## Fictional names
All shops, stations and products are invented. The map is Natural Earth data (world-atlas).

## Rebuild
`src/`: `npm install`, `node server.js`, then `V=spicy node render.js video 0 2385 out.mp4` (scenes in `web/s_spicy.js`, shared helpers in `web/kit.js` and `web/fx.js`).
Checks: `V=spicy node render.js check a b step` (collisions), `flick.py file f0 f1` (flicker), `jump.py file` (sudden colour jumps).
Audio (from `src/audio`): `mix.py spicy` and `master.py spicy`, with the cue list in `cues/spicy.py`.
Voice, music and sound effects were generated with ElevenLabs.
