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
- **Opening shot: fly in over a map.** Show the countries on a 3D map, then zoom in/dive so that you **suddenly stand in one of its cities**.
- **New scene or camera angle every 2–4 seconds.**
- **Build tension continuously** (rounds + live scoreboard, stakes rising) and **reveal the probable winner only at the very end**.
- End with a comment-bait question (CTA).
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

## 5. Audio
- **Narration: ElevenLabs**, natural **American male voice**: warm, clear, curious, pleasant to listen to, like a professional documentary narrator. Default voice: **Brian** (`nPczCjzI2devNBz1zQrb`), model `eleven_multilingual_v2`, stability ~0.45, similarity 0.8, style 0.25, speed ~1.1. Use the `/with-timestamps` endpoint for word timings.
- **Exciting background music** (ElevenLabs Music, instrumental), ducked under the voice with sidechain compression.
- **Matching sound effects** (ElevenLabs sound generation) on every cut, title, point, stamp and key action.
- Master loudness **−14 LUFS**, true peak −1.5 dB.
- ElevenLabs is connected in the session via the proxy: no API key is needed. Never ask for keys in chat.

## 6. Country detail library (minimum per country, extend as needed)
- **USA**: yellow cabs, yellow school bus, red fire hydrants, green street-name signs, octagonal STOP signs, blue mailboxes, steaming manholes, brownstones with stoops, fire escapes, skyscraper skyline (Empire-State style), US flags, hot-dog cart, yellow traffic lights. Drive on the **right**.
- **UK**: red double-decker buses, black cabs, red phone boxes, red pillar post boxes, zebra crossings with flashing **Belisha beacons**, "LOOK RIGHT" road marking, terraced houses with chimney pots, black lamp posts, clock tower & Parliament silhouette, big wheel, Union Jack bunting, grey/cloudy sky. Drive on the **left**.
- **Japan**: train platforms with yellow tactile strips, vending machines, Tokyo-Tower-style lattice tower, Mount Fuji, scramble crossing, kids with yellow safety hats, konbini, overhead wires, lanterns.

## 7. Production pipeline & QA checklist
Engine: Three.js (toon shading + inverted-hull outlines), rendered frame by frame in headless Chromium (Playwright), 2D overlay canvas for captions and HUD, ffmpeg for encoding and mixing. Source per video lives in `video/<slug>/src/`.

Before delivering, tick off all of these:
1. [ ] Script 75–90 s; hook in the first sentence; reveal in the last ~10 s.
2. [ ] Facts checked, with a source list in the video folder.
3. [ ] Map fly-in opener that dives into a city.
4. [ ] Shot changes every 2–4 s; every shot has smooth camera motion.
5. [ ] Every street has moving life (traffic on the correct side, pedestrians, flags, birds, signs).
6. [ ] Country detail library present and recognisable.
7. [ ] **Collision check run**: zero overlaps between characters, vehicles and solid props.
8. [ ] **Flicker check**: no z-fighting on markings or decals; inspect zoomed frames of moving shots.
9. [ ] Contact sheet of ~25 frames reviewed: framing, faces visible, nothing cut off, captions readable and not overlapping the HUD.
10. [ ] Dynamic word-by-word captions in sync; scoreboard correct.
11. [ ] Audio: voice clear, music ducked, SFX on cuts/points/reveal, −14 LUFS.
12. [ ] Final file 1080×1920, 30 fps, 75–90 s.

## 8. Video log
| # | Title | Folder | Status |
|---|-------|--------|--------|
| 1 | USA vs Japan — What if all adults disappeared? | `video/usa-vs-japan/` | delivered |
| 2 | USA vs UK — What if everyone over 30 disappeared? | `video/usa-vs-uk/` | delivered 2026-12-20 (79.6 s; collision check clean; sources in SOURCES.md) |
