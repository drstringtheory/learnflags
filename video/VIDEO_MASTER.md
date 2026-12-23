# VIDEO MASTER — standing instructions for every video

Follow this document for **every** video in this series. If a new request conflicts with it, the new request wins for that video. New standing instructions get added here.

---

## 1. Format & length
- Language of the video: **English**.
- **Vertical 9:16**, 1080×1920, 30 fps, H.264 + AAC, `+faststart`.
- Length **75–90 seconds**.
- High-quality, **cinematic, colourful 3D animation** with humour and **exaggerated facial expressions** (countryball style: balls with the flag as body, white eyes, black outline).

## 2. Structure & retention
- **Start immediately with a strong hook question** in the first 1–3 seconds. No long intro, no logo, no static frames.
- **The hook sentence must sound natural and name both countries early and fluently**: the countries are what grabs attention. Good: *"What if everyone over thirty in the US and the UK vanished overnight?"* Bad: *"What if everyone over thirty vanished overnight, in America and the UK?"* (countries tacked on at the end, clumsy word order). Read the hook aloud before generating the voice.
- **Opening shot: fly in over a map.** Show the countries on a 3D map, then zoom in/dive so that you **suddenly stand in one of its cities**.
- **New scene or camera angle every 2–4 seconds.**
- **Build tension continuously** (rounds + live scoreboard, stakes rising) and **reveal the probable winner only at the very end**.
- **End with a like/comment CTA**, spoken and shown on screen, e.g. *"Agree? Leave a like. Don't agree? Tell us in the comments."* Show it with a clear 👍 LIKE / 💬 COMMENT visual, animated in (not a static card).
- No superfluous explanation; every sentence must earn its place. Maximise curiosity and viewer retention.

## 3. Content & facts
- Base the hypothetical scenario on **real, verifiable differences** between the countries (numbers, laws, geography, systems).
- **No stereotypes** (no war flags, weapons, ethnic caricatures, mocking accents). The loser is shown as a good sport, never ridiculed.
- Round numbers honestly ("about", "almost", "over") and keep a fact list with sources per video in its folder.

## 4. Visual quality bar
- **Super lively**: every street has life. Traffic driving (on the correct side of the road for that country), pedestrians walking, flags waving, birds, clouds drifting, blinking signs and traffic lights, steam, trees swaying. Characters react to each other; nobody just stands still.
- **Smooth camera**: always moving, eased curves (spline paths, ease-in-out), no jerks or sudden speed changes within a shot. Use dolly, crane, orbit, fly-through and push-in moves. Cuts get a short punch-in or whip, never a hard jolt.
- **Lots of country-specific street detail** that makes each country instantly recognisable (see section 6).
- **No clipping**: objects and characters must never pass through each other (balls through balls, cars, walls, furniture). Run the automated collision check (section 7) and fix every hit before the final render.
- **No flicker / z-fighting**: coplanar surfaces (zebra crossings, road markings, decals, posters) must never share a height. Keep clear height gaps and/or `polygonOffset`. Check moving shots for shimmering.
- Characters must stay fully in frame when they matter (vertical framing: keep important things inside the central ~75% of the width).
- **No ugly "stamp" boxes**: don't use flat red rotated boxes/stamps like "OVER 30: GONE". Show such moments with an animation in the 3D scene itself (e.g. characters poofing away with a count-up of who's left, a clean title that animates in), placed deliberately and centred.
- **Text on cards must be neatly aligned**: titles, numbers, units and flags line up on a clear grid, with consistent margins, nothing squeezed, overlapping or crooked. Check every card at full size.
- **Text on 3D signs/placards must fit inside the sign** with a margin (scale the font to the sign; e.g. the "VOTE ME" placard text nearly fell off).
- **Map labels and highlighted regions must be fully visible** and readable (e.g. "OREGON" and its shape were half off-screen or hidden). No half-disappearing objects.
- **Sets must be complete from every camera angle**: no missing pieces or open backs on buildings/furniture (e.g. the Senate rostrum was partly missing in the "NOBODY QUALIFIES" shot). Check every shot's angle against its set.
- **Long roads and moving shots must not flicker**: also check distant road surfaces and markings in fast tracking shots (the "2,800 MI COAST TO COAST" highway flickered). Use the logarithmic depth buffer, sufficient height gaps and a sensible camera near/far range.

## 5. Audio
- **Narration: ElevenLabs**, natural **American male voice**: warm, clear, curious, pleasant to listen to, like a professional documentary narrator. Default voice: **Brian** (`nPczCjzI2devNBz1zQrb`), model `eleven_multilingual_v2`, stability ~0.45, similarity 0.8, style 0.25, speed ~1.1. Use the `/with-timestamps` endpoint for word timings.
- **Exciting background music** (ElevenLabs Music, instrumental), ducked under the voice with sidechain compression.
- **Matching sound effects** (ElevenLabs sound generation) on every cut, title, point and key action, **always clearly quieter than the voice**: the voice must never be masked. Keep SFX low while words are spoken (duck SFX under the voice too, or place them in pauses), and check by listening to the whole mix.
- **No piercing or shrill sounds**: no loud beeps, alarms or high-pitched tones (e.g. the heart-monitor beep in the doctors part had to go). When in doubt, leave a sound out.
- Master loudness **−14 LUFS**, true peak −1.5 dB.
- ElevenLabs is connected in the session via the proxy: no API key is needed. Never ask for keys in chat.

## 6. Country detail library (minimum per country, extend as needed)
- **USA**: yellow cabs, yellow school bus, red fire hydrants, green street-name signs, octagonal STOP signs, blue mailboxes, steaming manholes, brownstones with stoops, fire escapes, skyscraper skyline (Empire-State style), US flags, hot-dog cart, yellow traffic lights. Drive on the **right**.
- **UK**: red double-decker buses, black cabs, red phone boxes, red pillar post boxes, zebra crossings with flashing **Belisha beacons**, "LOOK RIGHT" road marking, terraced houses with chimney pots, black lamp posts, clock tower & Parliament silhouette, big wheel, Union Jack bunting, grey/cloudy sky. Drive on the **left**.
- **Japan**: train platforms with yellow tactile strips, vending machines, Tokyo-Tower-style lattice tower, Mount Fuji, scramble crossing, kids with yellow safety hats, konbini, overhead wires, lanterns.

## 7. Production pipeline & QA checklist
Engine: Three.js (toon shading + inverted-hull outlines), rendered frame by frame in headless Chromium (Playwright), 2D overlay canvas for captions and HUD, ffmpeg for encoding and mixing. Source per video lives in `video/<slug>/src/`.

Before delivering, tick off all of these:
1. [ ] Script 75–90 s; hook in the first sentence, natural, with both countries named fluently; reveal in the last ~10 s; ends with the like/comment CTA.
2. [ ] Facts checked, with a source list in the video folder.
3. [ ] Map fly-in opener that dives into a city.
4. [ ] Shot changes every 2–4 s; every shot has smooth camera motion.
5. [ ] Every street has moving life (traffic on the correct side, pedestrians, flags, birds, signs).
6. [ ] Country detail library present and recognisable.
7. [ ] **Collision check run**: zero overlaps between characters, vehicles and solid props.
8. [ ] **Flicker check**: no z-fighting on markings or decals; inspect zoomed frames of moving shots.
9. [ ] Contact sheet of ~25 frames reviewed: framing, faces visible, nothing cut off, captions readable and not overlapping the HUD.
10. [ ] Dynamic word-by-word captions in sync; scoreboard correct; every card and sign has neatly aligned text that fits; no stamp boxes.
11. [ ] Audio: voice clear, music ducked, SFX quieter than the voice and never shrill, −14 LUFS.
12. [ ] Final file 1080×1920, 30 fps, 75–90 s.

## 8. Video log
| # | Title | Folder | Status |
|---|-------|--------|--------|
| 1 | USA vs Japan — What if all adults disappeared? | `video/usa-vs-japan/` | delivered |
| 2 | USA vs UK — What if everyone over 30 disappeared? | `video/usa-vs-uk/` | v2 delivered 2026-12-20 with all feedback applied (80.4 s; collision check clean; sources in SOURCES.md). Feedback received and added to this document: hook wording, the OVER 30 stamp, the area card, Oregon framing, loud SFX, highway flicker, heart-monitor beep, rostrum gap, VOTE ME placard, like/comment CTA |
| 3 | USA vs Japan — What if every car suddenly disappeared? | `video/usa-vs-japan-cars/` | v1 (84.0 s). Published on YouTube WorldWhatIf 2026-12-22: https://www.youtube.com/watch?v=HfGMP--brzU. Produced from a detailed brief that overrides this document where they differ: realistic stylised 3D people instead of countryballs, no scores or statistics, own ending ("Which country wins?") instead of the like/comment CTA |
| 4 | USA vs Japan — What if everyone shrank to 2 inches? | `video/usa-vs-japan-tiny/` | v1 (76.0 s), own concept. https://www.youtube.com/watch?v=jPWLO70yLJ4 (published 2026-12-23) |
| 5 | USA vs Japan — What if it never stopped snowing? | `video/usa-vs-japan-snow/` | v1 (76.0 s), own concept. Scheduled on YouTube WorldWhatIf for 2026-12-24 08:15 UTC |
| 6 | USA vs Japan — What if everyone could fly? | `video/usa-vs-japan-fly/` | v1 (78.0 s), own concept. Scheduled on YouTube WorldWhatIf for 2026-12-24 13:15 UTC |
| 7 | USA vs Japan — What if we had the Moon's gravity? | `video/usa-vs-japan-moon/` | v1 (75.5 s), own concept. Scheduled on YouTube WorldWhatIf for 2026-12-24 18:15 UTC |
| 8 | USA vs Japan — What if plants grew 100x faster? | `video/usa-vs-japan-plants/` | v1 (75.5 s), own concept. Scheduled on YouTube WorldWhatIf for 2026-12-25 08:15 UTC |
| 9 | USA vs Japan — What if the power went out for 30 days? | `video/usa-vs-japan-blackout/` | v1 (76.5 s), own concept. Scheduled on YouTube WorldWhatIf for 2026-12-25 13:15 UTC |
| 10 | India vs China — What if every phone disappeared? | `video/india-vs-china-phones/` | v1 (82.0 s), own concept. Scheduled on YouTube WorldWhatIf for 2026-12-25 18:15 UTC |
| 11 | Brazil vs Indonesia — What if every animal became ten times bigger? | `video/brazil-vs-indonesia-giants/` | v1 (78.0 s), own concept. Scheduled on YouTube WorldWhatIf for 2026-12-26 08:15 UTC |
| 12 | China vs Nigeria — What if everyone suddenly had a twin? | `video/china-vs-nigeria-twins/` | v1 (81.0 s), own concept. Scheduled on YouTube WorldWhatIf for 2026-12-26 13:15 UTC |
| 13 | India vs Mexico — What if all food became 100x spicier? | `video/india-vs-mexico-spicy/` | v1 (79.5 s), own concept. Scheduled on YouTube WorldWhatIf for 2026-12-26 18:15 UTC |
| 14 | Nigeria vs Brazil — What if the Sun never set? | `video/nigeria-vs-brazil-sun/` | v1 (77.0 s), own concept. Scheduled on YouTube WorldWhatIf for 2026-12-27 08:15 UTC |

**Publishing rhythm (user, December 2026):** three videos per day go online, at 08:15, 13:15 and 18:15 UTC (09:15, 14:15 and 19:15 Dutch winter time). At the end of every batch, read the live schedule and check that every video is planned exactly once; remove a duplicate and report it. Other profiles on the same account are not ours: leave them alone.

## 9. Realistic 3D style (WorldWhatIf, from video 3)
A video brief from the user overrides the sections above where they conflict. For the realistic "miniature world" style:
- People with natural proportions, one consistent style, real walk cycles without foot sliding, hands that touch what they hold. Recurring characters look identical in every scene.
- No invented statistics, percentages or official-looking scores; label the outcome "Hypothetical scenario".
- Show variety within each country: suburb, highway and town in the US; shopping street, station and countryside in Japan. No real brands, only correct simple Japanese.
- Return to the same location later in the story (day 1 and day 21) so the change is visible.
- Extra checks that caught real mistakes: overhead wires, pillars or signs passing right in front of the lens; vehicles whose door openings are closed below the window; unplaced extras left at the origin; captions covering the object the shot is about; wall text behind a title.
- Coplanar ground planes in scaled sets can flip colour as a whole for several frames, which `flick.py` misses. Also run `jump.py file.mp4` (in `video/usa-vs-japan-tiny/src/`): every reported jump near 1.0 must be a real cut.
- Before rendering, run the lens check: `V=<key> node render.js lens a b step` lists moments when something closer than 1.5 m fills part of the picture (a shop flag and a platform roof were found this way). Plants that grow in the shader give false alarms; look at a still.
- A small fix does not need a full render: `patch.sh key f0 f1` renders only that shot and splices it in on the frame.
- Series are built on shared modules (`web/kit.js`, `web/fx.js`: moods, weather, props). A new video is one scene file, one cue list and one word-timing file. Alternate the winner over the series.
- A fast camera move past regular stripes (window rows of a tower) strobes even without z-fighting: keep the shift per frame well under half a row. A whole-frame score (last column of `flick.py`) near 10 means this; normal shots stay under about 3.
- Other countries than the US and Japan: `web/world.js` (streets, casts and vehicles for India, China, Indonesia, Brazil, Nigeria, Mexico), `web/world2.js` (parks, coast, farm, forest, village, squares, dam, rooftops and animals) and `web/kit2.js` (country-pair globe and finale, props). A pair is `pairKit('br','id')`. Pick countries with large populations.
- Joke effects stay harmless and readable: a flame breath points sideways past the face, never into the lens, so the expression stays visible.
- Three people next to each other need about six metres of camera distance in 9:16; at four metres the outer two are cut off.
- Street options (traffic, passers-by) must be passed when the street is set up for the shot; setting them afterwards does nothing.
- Look at every entry in the jump list that is not a planned cut, frame by frame, before scheduling. That caught four real faults: a light whose strength 0 fell back to the default (use `??`, not `||`), two box tops at exactly the same height that flickered over a whole terrace, a stall post and a palm leaf passing right in front of the lens (the lens check misses thin leaves).
- Runners in long skirts wear leggings in the skirt colour and take short steps, so a lifted knee never shows through.
- To replace a scheduled video: cancel the old job, confirm it is gone from the live schedule, then upload the new file for the same time.
