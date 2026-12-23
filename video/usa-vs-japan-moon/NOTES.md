# USA vs Japan: What If We Had the Moon's Gravity?

75.5 s, 1080x1920, 30 fps. Hypothetical scenario: the outcome is a playful estimate, not a measured result.

## Rules of the experiment
Only the weight of things changes to Moon level. The atmosphere, the seas and the buildings are assumed to stay as they are.

## Facts and arithmetic
- **"One sixth":** Moon gravity is 1.62 m/s2 against 9.81 on Earth, a factor of 6.05 (ESA, "Moving on the Moon").
- **"About six times the distance to stop":** braking distance = v^2 / (2 x friction x g), so at the same speed and grip it grows with 1/g, a factor of about six.
- **Trains:** traction and braking of steel wheels are also limited by weight on the wheels.
- **Rain in slow motion:** terminal speed scales with about the square root of g, so drops fall at about 40% of their normal speed, and accelerate far more slowly.
- **"Muscles and bones slowly get weaker":** known from weightlessness, where astronauts lose about 1% bone density a month in weight-bearing bones. The exact effect of one sixth gravity on people is not known.

## Fictional names
All shops, stations and products are invented. The map is Natural Earth data (world-atlas).

## Rebuild
`src/`: `npm install`, `node server.js`, then `V=moon node render.js video 0 2265 out.mp4` (scenes in `web/s_moon.js`, shared helpers in `web/kit.js` and `web/fx.js`).
Checks: `V=moon node render.js check a b step` (collisions), `flick.py file f0 f1` (flicker), `jump.py file` (sudden colour jumps).
Audio (from `src/audio`): `mix.py moon` and `master.py moon`, with the cue list in `cues/moon.py`.
Voice, music and sound effects were generated with ElevenLabs.
