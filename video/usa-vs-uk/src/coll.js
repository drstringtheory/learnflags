const { chromium } = require('playwright');
(async () => { const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
 const pg = await br.newPage({ viewport: { width: 400, height: 600 } }); pg.on('pageerror', e => console.log('ERR', e.message));
 await pg.goto('http://localhost:8765/index.html'); await pg.waitForFunction('window.READY === true', null, { timeout: 120000 });
 const agg = {};
 for (let t = 0; t < 79.6; t += 0.25) { const r = await pg.evaluate(t => window.checkCollisions(t), t); r.res.forEach(x => { const k = r.shot + ' | ' + x.replace(/@[-0-9.,]+/g, m => m); (agg[r.shot + ' ' + x.split(' x ')[0].split('@')[0] + ' x ' + x.split(' x ')[1].split('@')[0]] ||= []).push(t.toFixed(2) + ' ' + x); }); }
 for (const [k, v] of Object.entries(agg)) console.log(v.length, k, '\n   e.g.', v[0], '\n   ', v[v.length - 1]);
 await br.close(); })();
