// Genereert geluidseffecten en muziek met de ElevenLabs API.
// Bestaande bestanden worden overgeslagen; gebruik --force om alles opnieuw te maken,
// of geef namen mee: node scripts/gen-sfx.mjs bite yuck
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sfxDir = path.join(root, 'assets', 'sfx');
const KEY = process.env.ELEVENLABS_API_KEY || 'proxy-injected';
const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.filter((a) => !a.startsWith('--'));

const sounds = JSON.parse(fs.readFileSync(path.join(sfxDir, 'sounds.json'), 'utf8'));

async function post(url, body) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'xi-api-key': KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return Buffer.from(await res.arrayBuffer());
}

async function gen(name, file, makeBody, url) {
  if (only.length && !only.includes(name)) return;
  if (fs.existsSync(file) && !force) return console.log(`= ${name} (bestaat al)`);
  try {
    fs.writeFileSync(file, await post(url, makeBody()));
    console.log(`+ ${name}`);
  } catch (e) {
    console.error(`! ${name}: ${e.message}`);
  }
}

// ElevenLabs staat maar een paar verzoeken tegelijk toe: max 4 parallel.
const tasks = Object.entries(sounds)
  .filter(([k]) => !k.startsWith('_'))
  .map(([name, s]) => () =>
    gen(name, path.join(sfxDir, `${name}.mp3`), () => ({
      text: s.prompt,
      duration_seconds: s.duration,
      prompt_influence: 0.6,
    }), 'https://api.elevenlabs.io/v1/sound-generation'));

// Muziek (eigen compositie via ElevenLabs Music)
const music = sounds._music || {
  prompt: 'Upbeat, quirky, playful cartoon cooking-show background music, ukulele, pizzicato strings, glockenspiel and light percussion, bouncy and fun, instrumental, no vocals',
  length_ms: 30000,
};
tasks.push(() => gen('music', path.join(sfxDir, 'music.mp3'), () => ({
  prompt: music.prompt,
  music_length_ms: music.length_ms,
  force_instrumental: true,
}), 'https://api.elevenlabs.io/v1/music'));

const queue = [...tasks];
await Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length) await queue.shift()();
}));
