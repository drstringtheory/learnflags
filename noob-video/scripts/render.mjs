// Rendert een aflevering naar MP4 (1080x1920, 30fps) met geluid.
//   node scripts/render.mjs tosti            -> out/tosti.mp4
//   node scripts/render.mjs tosti --stills   -> alleen een paar losse beelden (snelle check)
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

// Playwright is vooraf geïnstalleerd; via require vinden we ook de globale installatie
const { chromium } = createRequire(import.meta.url)('playwright');

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const ep = process.argv[2] || 'tosti';
const stills = process.argv.includes('--stills');
const FPS = 30;
const outDir = path.join(root, 'out');
fs.mkdirSync(outDir, { recursive: true });

const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const server = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/index.html?ep=${ep}&render=1`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
page.on('pageerror', (e) => console.error('page error:', e.message));
await page.goto(url);
await page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 });
const { duration, cues } = await page.evaluate(() => ({ duration: __engine.duration, cues: __engine.cues }));
console.log(`aflevering "${ep}": ${duration.toFixed(1)}s, ${cues.length} geluidjes`);

const run = (args, input) => new Promise((resolve, reject) => {
  const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: [input ? 'pipe' : 'ignore', 'inherit', 'inherit'] });
  p.on('close', (c) => (c === 0 ? resolve() : reject(new Error('ffmpeg ' + c))));
  if (input) input(p.stdin);
});
const frameBuf = async (t) => Buffer.from((await page.evaluate((t) => __engine.frame(t), t)).split(',')[1], 'base64');

if (stills) {
  const times = process.argv.slice(3).filter((a) => !a.startsWith('--')).map(Number);
  const list = times.length ? times : [0.5, 2.0, 3.5, 5.5, 7.0, 10.5, 12.5, 15.5, 18.0, 19.5, 21.0, 23.5, 26.0];
  for (const t of list) fs.writeFileSync(path.join(outDir, `still-${t.toFixed(1)}.jpg`), await frameBuf(t));
  console.log('stills klaar in out/');
} else {
  const silent = path.join(outDir, `${ep}.silent.mp4`);
  const total = Math.ceil(duration * FPS);
  await run(['-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', silent], async (stdin) => {
    for (let f = 0; f < total; f++) {
      const ok = stdin.write(await frameBuf(f / FPS));
      if (!ok) await new Promise((r) => stdin.once('drain', r));
      if (f % 60 === 0) process.stdout.write(`\rframes ${f}/${total}`);
    }
    stdin.end();
    process.stdout.write(`\rframes ${total}/${total}\n`);
  });

  // Geluid mixen: elk geluidje op zijn eigen moment
  const inputs = ['-i', silent];
  const filters = [];
  const labels = [];
  cues.forEach((c, k) => {
    const file = path.join(root, 'assets', 'sfx', `${c.sfx}.mp3`);
    if (!fs.existsSync(file)) return console.warn('geluid ontbreekt:', c.sfx);
    if (c.loop) inputs.push('-stream_loop', '-1');
    inputs.push('-i', file);
    const idx = inputs.filter((a) => a === '-i').length - 1;
    let f = `[${idx}:a]aformat=sample_rates=44100:channel_layouts=stereo`;
    const off = c.offset || 0;
    if (c.dur || off) f += `,atrim=start=${off.toFixed(3)}${c.dur ? `:end=${(off + c.dur).toFixed(3)}` : ''},asetpts=PTS-STARTPTS`;
    if (c.dur && c.fadeOut) f += `,afade=t=out:st=${Math.max(0, c.dur - c.fadeOut).toFixed(3)}:d=${c.fadeOut}`;
    f += `,volume=${c.vol},adelay=${Math.round(c.t * 1000)}:all=1[a${k}]`;
    filters.push(f);
    labels.push(`[a${k}]`);
  });
  filters.push(`${labels.join('')}amix=inputs=${labels.length}:normalize=0:duration=longest,atrim=0:${duration.toFixed(3)},alimiter=limit=0.95[aout]`);
  const out = path.join(outDir, `${ep}.mp4`);
  await run([...inputs, '-filter_complex', filters.join(';'), '-map', '0:v', '-map', '[aout]',
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  fs.unlinkSync(silent);
  console.log('klaar:', path.relative(process.cwd(), out));
}

await browser.close();
server.close();
