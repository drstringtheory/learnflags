// usage: node render.js <start> <end> <fps> <outfile|dir for stills> [stills]
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs');
const [,, a, b, fpsS, out, mode] = process.argv; const fps = +fpsS;
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await br.newPage({ viewport: { width: 400, height: 600 } });
  pg.on('console', m => console.log('PAGE', m.text())); pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('http://localhost:8765/index.html'); await pg.waitForFunction('window.READY === true', null, { timeout: 120000 });
  if (mode === 'stills') {
    const times = a.split(',').map(Number);
    for (const t of times) { const d = await pg.evaluate(t => window.renderFrame(t, 0.85), t); fs.writeFileSync(`${out}/f_${t.toFixed(2)}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
    await br.close(); return;
  }
  const f0 = Math.round(+a * fps), f1 = Math.round(+b * fps);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let f = f0; f < f1; f++) {
    const d = await pg.evaluate(t => window.renderFrame(t, 0.93), f / fps);
    if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if ((f - f0) % 60 === 0) console.log(out, f - f0, '/', f1 - f0, ((Date.now() - t0) / (f - f0 + 1)).toFixed(0) + 'ms/f');
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await br.close();
})();
