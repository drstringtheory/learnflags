# USA vs Japan: What If Everyone Shrank to 2 Inches?

76.0 s, 1080x1920, 30 fps. Hypothetical scenario: the outcome is a playful estimate, not a measured result.

## Rules of the experiment
Everyone in both countries shrinks to about 2 inches (5 cm), clothes included. Buildings, food, animals, plants and machines keep their size.

## Arithmetic behind the claims
- **Scale:** an average adult of about 68 in divided by 2 in = 34. A mile therefore feels like 34 miles.
- **Vending machine:** 72 in x 34 = about 204 ft, roughly twenty stories of 10 ft.
- **Rain:** a large 5 mm drop weighs about 0.065 g. A 70 kg person scaled by 34^3 weighs about 1.8 g, so the drop compares to roughly 2.6 kg hitting a full-size person: a large water balloon.
- **Apple:** about 95 kcal. Resting-type energy need scales with mass^0.75 (Kleiber): 2000 kcal / 34^2.25 = about 0.7 kcal a day, so one apple is a day of food for about 130 people ("about a hundred").
- **Rice ball:** about 180 kcal, a day of food for about 250 people ("the whole block").
- **Pantry:** 100,000 kcal is about 140,000 person-days, almost four years for a town of 100.
- "Often smaller", "less in the cupboard" and "the corner store may be just down the street" are deliberate generalisations, not statistics. Spoilage, temperature and breathing at that size are ignored.

## Fictional names
All food brands, shops and the station are invented.

## Rebuild
`src/`: `node server.js`, then `node render.js video 0 2280 out.mp4`. Needs three 0.170, n8ao, world-atlas and Playwright.
Sets are scaled x34 (`web/macro.js`, `mac()`), so people keep their normal size in the scene.
Checks: `render.js check a b step` (collisions), `flick.py file f0 f1` (flicker). Audio: `lay.py`, `mix.py`, `master.py` in `src/audio`.
Voice, music and sound effects were generated with ElevenLabs.
