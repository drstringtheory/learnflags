# Noob proeft – video-generator

Maakt korte staande video's (1080×1920, ~28 sec) waarin Noob eten test, helemaal met code:
geen filmen, geen voiceover en taalloos: behalve de tijden en klanken als BLEHHH!/MMMM! staat er geen tekst in beeld. Plaatjes + animatie + geluidseffecten + muziek → MP4.

## Video maken

```bash
cd noob-video
node scripts/render.mjs tosti            # -> out/tosti.mp4  (~1 minuut)
node scripts/render.mjs tosti --stills   # snel een paar losse beelden checken
```

Bekijken in de browser (met geluid, met tijdbalk): start een webservertje in deze map,
bijvoorbeeld `npx serve .`, en open `index.html?ep=tosti`.

## Nieuwe aflevering

Kopieer `episodes/tosti.json` naar bijvoorbeeld `episodes/kaas.json` en pas aan:

| veld | betekenis |
|---|---|
| `scene` | (optioneel) achtergrond: standaard grasveld, `"beach"` (strand met strandbar) of `"kitchen"` (keuken) |
| `heat` | (optioneel) `"microwave"` = magnetron op het aanrecht in plaats van kampvuur |
| `biteSfx` | (optioneel) ander hapgeluid, bijv. `"eggbite"` |
| `food` | (optioneel) ander eten: `image`, `splitY` (waar het smeltende deel ophoudt), `dripColor` |
| `hook` | (optioneel) `"loop"` = stop kort na de laatste reactie (`endAfter` seconden na de klank, standaard 1,5) en spoel naadloos terug naar het begin, zodat de video loopt. `false` = geen teaser aan het begin. Standaard start de video met de climax (1,3 s) en spoelt dan terug, zodat kijkers niet wegswipen |
| `rounds[].label`, `count` | wat er in het blokje staat en tot hoeveel de teller loopt |
| `rounds[].look` | hoe het eten eruit ziet na het vuur: `toast` (0–1, bruiner), `glow` (gloeit rood), `steam`, `grill` (grillstrepen), `melt` (gesmolten kaas), `drip` en `sag` (0–1, druipen en inzakken) |
| `rounds[].transform` | `true` = *poef*-verandering aan het eind; met `transformTo` (bijv. `{ "image": "burger" }`) wordt het iets anders |
| `rounds[].explode` | `true` = het eten ontploft aan het eind (geen hap, reactie `boom`) |
| `rounds[].wobble` | (magnetron) hoe hard het eten trilt, 0–1 |
| `rounds[].bites` | aantal happen (bij meer dan 1 is het eten na de laatste hap op) |
| `rounds[].result` | `cold` (brain freeze), `boom` (ontploft, roetgezicht), `yuck` (vies), `hot` (te heet) of `yum` (lekker) – bepaalt gezicht, effecten en geluid |
| `rounds[].sound` | (optioneel) eigen klank bij de reactie, bijv. `"BWEEK!"` (standaard BLEHHH!, AAAH!!, MMMM!) |
| `rounds[].cookTime` | (optioneel) hoe lang die ronde in beeld duurt, in seconden |

Render daarna met `node scripts/render.mjs kaas`.

## Geluiden

Alle geluidjes en de muziek staan in `assets/sfx/` en zijn gemaakt met ElevenLabs.
De prompts staan in `assets/sfx/sounds.json`. Opnieuw maken:

```bash
NODE_USE_ENV_PROXY=1 node scripts/gen-sfx.mjs              # alleen ontbrekende
NODE_USE_ENV_PROXY=1 node scripts/gen-sfx.mjs bite --force # één geluid opnieuw
```

## Opbouw

- `src/timeline.js` – zet een aflevering om in scènes + geluidsmomenten
- `src/engine.js` – tekent elk frame (2D-achtergrond, eten met happen, vuur, effecten)
- `src/noob3d.js` – Noob als echt 3D-model (three.js), over de 2D-achtergrond
- `src/faces.js` – Noobs gezichtsuitdrukkingen (blij, nieuwsgierig, wow, happen, kauwen, vies, heet, verliefd op eten)
- `scripts/render.mjs` – rendert frames met Chromium en mixt geluid met ffmpeg

## Bronnen

- Plaatjes: [Microsoft Fluent Emoji 3D](https://github.com/microsoft/fluentui-emoji) (MIT-licentie)
- Lettertype: Lilita One (SIL Open Font License)
- Geluid en muziek: gegenereerd met ElevenLabs
- Noob is een 3D-model gebouwd met three.js (MIT-licentie)
