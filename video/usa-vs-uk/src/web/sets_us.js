import { THREE, M, box, cyl, sph, addOutline, makeBall, makePoof, gradientBG, rng, canvas, tex, blob, v3, GRAD, decalMat, wavingFlag, labelTex, windowTex } from './lib.js';
import { car, schoolBus, traffic, peds, birds, clouds, blinker, steam } from './life.js';

const plane = (w, d, mat, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat); m.position.set(x, y, z); parent.add(m); return m; };

function brownstoneTex(base, seed) {
  const c = canvas(256, 512), x = c.getContext('2d'); const R = rng(seed);
  x.fillStyle = base; x.fillRect(0, 0, 256, 512);
  for (let f = 0; f < 5; f++) for (let q = 0; q < 3; q++) { const wx = 22 + q * 78, wy = 30 + f * 96; x.fillStyle = '#e8dcc8'; x.fillRect(wx - 6, wy - 10, 62, 82); x.fillStyle = R() < 0.3 ? '#ffd98a' : '#33465a'; x.fillRect(wx, wy, 50, 66); x.fillStyle = '#e8dcc8'; x.fillRect(wx + 23, wy, 4, 66); }
  // fire escape zigzag
  x.strokeStyle = '#1b1b1b'; x.lineWidth = 5; for (let f = 1; f < 5; f++) { const y = 20 + f * 96; x.strokeRect(80, y + 70, 100, 6); x.beginPath(); x.moveTo(90, y + 74); x.lineTo(170, y - 22); x.stroke(); for (let k = 0; k < 10; k++) { x.beginPath(); x.moveTo(82 + k * 10, y + 70); x.lineTo(82 + k * 10, y + 52); x.stroke(); } }
  return tex(c);
}

// ================= NEW YORK STREET =================
export function nyc() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#5fb3ff', '#dff2ff'), life: [], actors: [], solids: [] };
  plane(600, 600, M('#8a8f98'), 0, -0.05, 0, g);
  plane(14, 280, M('#34373f'), 0, 0, -80, g);
  [-1, 1].forEach(s => { box(5.2, 0.2, 280, '#b9bcc4', s * 9.6, 0, -80, g, false); box(0.3, 0.22, 280, '#d8d8dc', s * 7.1, 0, -80, g, false); });
  const yel = decalMat('#f2c200'), white = decalMat('#f4f4f4');
  plane(0.14, 270, yel, -0.12, 0.012, -80, g); plane(0.14, 270, yel, 0.12, 0.012, -80, g); // double yellow centre (US)
  for (let z = 50; z > -200; z -= 7) [-1, 1].forEach(s => plane(0.14, 3, white, s * 3.5, 0.014, z, g));
  // crosswalk (US "ladder") at z = -26
  for (let k = -6; k <= 6; k++) plane(0.8, 4, decalMat('#f4f4f4', null, -6), k * 1.1, 0.02, -26, g);
  // buildings: brownstones near, skyscrapers behind
  const bases = ['#7a4a3a', '#8b5a44', '#6e4a3c', '#9a6a52', '#a0775c'];
  let i = 0;
  [-1, 1].forEach(s => {
    for (let z = 24; z > -170; z -= 7) {
      if (z < -22 && z > -31) { i++; continue; } // cross street gap
      const h = 15 + (i % 3) * 2; const base = bases[i % 5];
      const face = new THREE.MeshToonMaterial({ map: brownstoneTex(base, 200 + i), gradientMap: GRAD });
      const mats = [M(base), M(base), M(base), M(base), M(base), M(base)]; if (s < 0) mats[0] = face; else mats[1] = face;
      const b = box(9, h, 7, mats, s * 17.7, 0, z, g); o.solids.push(b);
      box(9.3, 0.6, 7.3, '#5a3a2e', s * 17.7, h, z, g, true); // cornice
      // stoop: steps toward street
      const st = new THREE.Group(); st.position.set(s * 12.6, 0.2, z + 1.5); g.add(st); for (let k = 0; k < 5; k++) box(1.0, 0.32 * (k + 1), 1.8, '#6b4a3a', s * (0.7 - k * 0.24) * -1 + 0, 0, 0, st, k === 4); o.solids.push(st);
      i++;
    }
    for (let z = 0; z > -260; z -= 18) { const h = 45 + ((z * 7 + s * 13) % 40 + 40) % 40; const t = windowTex(['#c6cfda', '#9aa7b8', '#d8c3a5'][Math.abs(z / 18) % 3 | 0], '#bfe3ff', 0.7, Math.abs(z) + s, 4, 12); t.repeat.set(3, 5); const m = new THREE.MeshToonMaterial({ map: t, gradientMap: GRAD }); box(14, h, 14, m, s * 33, 0, z - 10, g); }
  });
  const es = new THREE.Group(); es.position.set(0, 0, -260); g.add(es);
  box(30, 60, 22, '#cfc3ad', 0, 0, 0, es); box(22, 35, 16, '#d7cbb5', 0, 60, 0, es); box(14, 28, 10, '#ddd2bc', 0, 95, 0, es); box(7, 12, 6, '#e3d9c4', 0, 123, 0, es); cyl(0.8, 1.8, 18, '#e8e1d2', 0, 135, 0, es); cyl(0.05, 0.4, 10, '#d0d0d0', 0, 153, 0, es);
  // street furniture: traffic lights (yellow), street-name signs, hydrants, mailbox, hot-dog cart, STOP sign
  o.lights = [];
  [[-7.3, -23], [7.3, -29]].forEach(([x, z], k) => {
    const tl = new THREE.Group(); tl.position.set(x, 0.2, z); g.add(tl); const tlPole = cyl(0.12, 0.14, 6.2, '#3a3d42', 0, 0, 0, tl, 8);
    const arm = box(6, 0.15, 0.15, '#3a3d42', -Math.sign(x) * 3, 6.0, 0, tl, false);
    const head = new THREE.Group(); head.position.set(-Math.sign(x) * 5.2, 5.0, 0); tl.add(head); box(0.6, 1.7, 0.5, '#f2c200', 0, 0, 0, head);
    const lamps = ['#ff3b30', '#ffcc00', '#34c759'].map((c, j) => { const l = sph(0.18, new THREE.MeshBasicMaterial({ color: '#333' }), 0, 1.4 - j * 0.5, 0.27 * (z < -25 ? -1 : 1), head, false); l.userData.on = c; return l; });
    o.lights.push(lamps);
    // green street-name sign
    const sn = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.5), new THREE.MeshBasicMaterial({ map: labelTex(k ? 'W 34 ST' : '5 AV', { w: 256, h: 56, bg: '#0d6b3a', font: '900 40px Inter' }), side: THREE.DoubleSide })); sn.position.set(0, 4.3, 0); sn.rotation.y = Math.PI / 2; tl.add(sn);
    o.solids.push(tlPole);
  });
  o.life.push(t => o.lights.forEach((ls, k) => { const ph = ((t + k * 4) % 8); const on = ph < 4 ? 2 : ph < 5 ? 1 : 0; ls.forEach((l, j) => l.material.color.set(j === on ? l.userData.on : '#333')); }));
  [[-6.95, -10], [6.95, -40], [-6.95, -56]].forEach(([x, z]) => { const h = new THREE.Group(); h.position.set(x, 0.2, z); g.add(h); cyl(0.2, 0.22, 0.7, '#d62828', 0, 0, 0, h, 12); const cap = sph(0.2, '#d62828', 0, 0.75, 0, h); [-1, 1].forEach(sd => { const n = cyl(0.08, 0.08, 0.24, '#d62828', sd * 0.25, 0.4, 0, h, 8, false); n.rotation.z = Math.PI / 2; n.position.set(sd * 0.24, 0.45, 0); }); o.solids.push(h); });
  const mb = new THREE.Group(); mb.position.set(11.3, 0.2, -6); g.add(mb); box(0.9, 1.0, 0.9, '#1f4ea3', 0, 0.3, 0, mb); const md = cyl(0.45, 0.45, 0.9, '#1f4ea3', 0, 1.3, 0, mb, 16); md.rotation.x = Math.PI / 2; md.position.set(0, 1.3, 0); [[-0.35, -0.35], [0.35, -0.35], [-0.35, 0.35], [0.35, 0.35]].forEach(([a, b]) => cyl(0.05, 0.05, 0.3, '#1f4ea3', a, 0, b, mb, 6, false)); o.solids.push(mb);
  const hd = new THREE.Group(); hd.position.set(-11.7, 0.2, -14); g.add(hd); box(1.4, 1.1, 2.6, '#d9d9d9', 0, 0.5, 0, hd); [[-0.7, -1], [0.7, -1]].forEach(([x, z]) => { const w = cyl(0.35, 0.35, 0.1, '#222', x, 0.35, z, hd, 12, false); w.rotation.z = Math.PI / 2; w.position.set(x, 0.35, z); }); cyl(0.04, 0.04, 2.2, '#888', 0, 1.6, 0, hd, 6, false); const um = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.5, 8, 1, true), new THREE.MeshToonMaterial({ color: '#2f6fd8', side: THREE.DoubleSide, gradientMap: GRAD })); um.position.set(0, 3.9, 0); hd.add(um); const hs = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.35), new THREE.MeshBasicMaterial({ map: labelTex('HOT DOGS', { w: 256, h: 64, bg: '#ffd23f', fg: '#c1121f', font: '900 44px Inter' }) })); hs.position.set(0.71, 1.25, 0); hs.rotation.y = Math.PI / 2; hd.add(hs); o.solids.push(hd);
  // STOP sign on the cross street corner
  const ss = new THREE.Group(); ss.position.set(-11.5, 0.2, -31.5); g.add(ss); cyl(0.05, 0.05, 2.6, '#999', 0, 0, 0, ss, 6, false); const oc = new THREE.Mesh(new THREE.CircleGeometry(0.55, 8), new THREE.MeshBasicMaterial({ map: labelTex('STOP', { w: 128, h: 128, bg: '#c1121f', font: '900 44px Inter' }), side: THREE.DoubleSide })); oc.rotation.z = Math.PI / 8; oc.position.set(0, 2.8, 0.05); ss.add(oc); o.solids.push(ss);
  // US flags waving from facades
  o.flags = [];
  [[-13.2, -4], [13.2, -18], [-13.2, -46], [13.2, -60]].forEach(([x, z]) => { const f = wavingFlag('us', 2.4, 1.3); f.position.set(x + (x < 0 ? 0.1 : -0.1), 7.5, z); f.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2; g.add(f); o.flags.push(f); });
  o.life.push(t => o.flags.forEach(f => f.userData.wave(t)));
  // manhole steam
  o.life.push(steam(g, 0, -12, 3)); o.life.push(steam(g, 0, -48, 4));
  // traffic: drive on the RIGHT. heading -z at x>0, heading +z at x<0
  const cab = () => car('#F7C600', { taxi: true });
  const lanes = [
    { x: 2.0, dir: -1, speed: 8, z0: -190, z1: 40, vehicles: [cab(), car('#2b2d42'), cab(), schoolBus(), cab(), car('#e63946')] },
    { x: 5.2, dir: -1, speed: 6.5, z0: -190, z1: 40, off: 18, vehicles: [cab(), cab(), car('#f1faee'), cab(), car('#457b9d')] },
    { x: -2.0, dir: 1, speed: 7.5, z0: -190, z1: 40, off: 7, vehicles: [cab(), car('#adb5bd'), cab(), cab(), schoolBus(), car('#1d3557')] },
    { x: -5.2, dir: 1, speed: 6, z0: -190, z1: 40, off: 29, vehicles: [cab(), car('#6a994e'), cab(), car('#bc4749')] },
  ];
  o.trafficFn = traffic(g, lanes, o.actors); o.life.push(t => o.trafficFn(t));
  const yUS = ['cap', 'headphones', 'none', 'cap'];
  o.pedPaths = [
    { kind: 'us', y: 0.2, x: -8.2, dir: 1, speed: 1.5, z0: -70, z1: 20, n: 10, accs: yUS },
    { kind: 'us', y: 0.2, x: -9.6, dir: -1, speed: 1.3, z0: -70, z1: 20, n: 9, accs: yUS, off: 4 },
    { kind: 'us', y: 0.2, x: 8.2, dir: -1, speed: 1.6, z0: -70, z1: 20, n: 10, accs: yUS },
    { kind: 'us', y: 0.2, x: 9.6, dir: 1, speed: 1.2, z0: -70, z1: 20, n: 9, accs: yUS, off: 6 },
  ];
  o.pedFn = peds(g, o.pedPaths, o.actors, 71); o.life.push(t => o.pedFn(t));
  o.old = []; o.poofs = [];
  [[-11.2, 6], [11.2, 2], [11.2, -12], [-11.2, -6]].forEach(([x, z], k) => { const b = makeBall('us', { r: 0.75, acc: 'adult', expr: 'calm' }); b.position.set(x, 0.2, z); b.rotation.y = x < 0 ? 0.7 : -0.7; g.add(b); o.old.push(b); o.actors.push(b); const pf = makePoof(g, 14, '#ffffff', 700 + k); pf.position.set(x, 1, z); o.poofs.push(pf); });
  o.hero = makeBall('us', { r: 0.8, acc: 'cap', expr: 'surprised' }); o.hero.position.set(11.2, 0.2, 9); g.add(o.hero); o.actors.push(o.hero);
  o.life.push(birds(g, 8, v3(0, 0, -40), 16, 22, 21));
  return o;
}

// ================= TIMES-SQUARE-STYLE PLAZA CROWD =================
export function plaza() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#4aa3ff', '#d9efff'), life: [], actors: [], solids: [] };
  plane(400, 400, M('#7d828b'), 0, 0, 0, g);
  plane(40, 70, M('#c44d4d'), 0, 0.01, -15, g); // red plaza paving
  const R = rng(81); o.screens = [];
  [-1, 1].forEach(s => { for (let k = 0; k < 5; k++) { const z = 10 - k * 16, h = 50 + R() * 40; box(16, h, 14, ['#2b2d42', '#3d405b', '#22223b'][k % 3], s * 30, 0, z, g);
    for (let j = 0; j < 3; j++) { const sc = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), new THREE.MeshBasicMaterial({ color: '#ff3d6e' })); sc.position.set(s * 21.9, 10 + j * 9, z); sc.rotation.y = s < 0 ? Math.PI / 2 : -Math.PI / 2; g.add(sc); sc.userData.ph = R() * 6; o.screens.push(sc); } } });
  const pal = ['#ff3d6e', '#3dd6ff', '#ffd23f', '#7bff8a', '#b06cff', '#ff9f1c'];
  o.life.push(t => o.screens.forEach((s, k) => s.material.color.set(pal[Math.floor(t * 1.5 + s.userData.ph) % 6])));
  // crowd on a jittered grid -> spacing >= 1.75 so no overlaps
  o.balls = [];
  for (let gx = -9; gx <= 9; gx++) for (let gz = 0; gz < 14; gz++) { const r = 0.62; const b = makeBall('us', { r, acc: ['cap', 'headphones', 'none'][(gx + gz + 30) % 3], expr: ['smile', 'happy', 'surprised', 'neutral'][(gx * 3 + gz) & 3] }); b.position.set(gx * 1.75 + (R() - 0.5) * 0.3, 0, 4 - gz * 1.9 + (R() - 0.5) * 0.3); b.rotation.y = (R() - 0.5) * 0.9; b.userData.ph = R(); g.add(b); o.balls.push(b); o.actors.push(b); }
  const f = wavingFlag('us', 6, 3.2); f.position.set(-3, 22, -40); g.add(f); cyl(0.12, 0.12, 24, '#ddd', -3, 0, -40, g, 8, false); o.life.push(t => f.userData.wave(t));
  o.life.push(birds(g, 10, v3(0, 0, -20), 18, 30, 23));
  return o;
}

// ================= DESERT HIGHWAY =================
export function desert() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#59a9ff', '#ffe8c4', '#bfe0ff'), life: [], actors: [], solids: [] };
  plane(4000, 4000, M('#d9a066'), 0, -0.15, 0, g);
  plane(9, 1300, M('#3b3d44'), 0, 0, -560, g);
  for (let z = 80; z > -1100; z -= 10) plane(0.32, 4, decalMat('#f2c200'), 0, 0.04, z, g);
  [-1, 1].forEach(s => plane(0.3, 1300, decalMat('#f4f4f4'), s * 4.05, 0.04, -560, g));
  const R = rng(91);
  for (let k = 0; k < 18; k++) { const x = (k % 2 ? 1 : -1) * (40 + R() * 200), z = -100 - R() * 1600; const w = 20 + R() * 40, h = 25 + R() * 45; const m = box(w, h, w * 0.7, ['#b5532d', '#c4643a', '#a8492a'][k % 3], x, 0, z, g); box(w * 0.9, 3, w * 0.6, '#d07a4a', x, h, z, g, false); }
  for (let k = 0; k < 40; k++) { const x = (R() < 0.5 ? -1 : 1) * (9 + R() * 60), z = 30 - R() * 500; const c = new THREE.Group(); c.position.set(x, 0, z); g.add(c); cyl(0.5, 0.6, 5, '#3f8f4a', 0, 0, 0, c, 10); const a = cyl(0.35, 0.35, 2, '#3f8f4a', 1.1, 2.3, 0, c, 8); const b = cyl(0.35, 0.35, 1.6, '#3f8f4a', -1.0, 1.6, 0, c, 8); box(1.1, 0.5, 0.5, '#3f8f4a', 0.6, 2.3, 0, c, false); box(1.0, 0.5, 0.5, '#3f8f4a', -0.5, 1.6, 0, c, false); }
  // interstate shield sign + mile marker
  const sh = new THREE.Group(); sh.position.set(7.5, 0, -40); g.add(sh); cyl(0.08, 0.08, 4, '#999', 0, 0, 0, sh, 6, false); const shc = canvas(256, 256), sx = shc.getContext('2d'); sx.fillStyle = '#fff'; sx.fillRect(0, 0, 256, 256); sx.fillStyle = '#1f3f8f'; sx.beginPath(); sx.moveTo(20, 60); sx.quadraticCurveTo(128, -10, 236, 60); sx.quadraticCurveTo(250, 200, 128, 250); sx.quadraticCurveTo(6, 200, 20, 60); sx.fill(); sx.fillStyle = '#c1121f'; sx.fillRect(20, 20, 216, 50); sx.fillStyle = '#fff'; sx.font = '900 30px Inter'; sx.textAlign = 'center'; sx.fillText('INTERSTATE', 128, 56); sx.font = '900 110px Inter'; sx.fillText('40', 128, 190); const sp = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), new THREE.MeshBasicMaterial({ map: tex(shc), transparent: true })); sp.position.set(0, 4.6, 0); sh.add(sp);
  const ms = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), new THREE.MeshBasicMaterial({ map: labelTex('LOS ANGELES 2,450', { w: 512, h: 160, bg: '#0d6b3a', font: '900 52px Inter' }) })); ms.position.set(-7.5, 4.2, -70); g.add(ms); cyl(0.08, 0.08, 3.5, '#999', -7.5, 0, -70, g, 6, false);
  o.car = car('#e63946'); g.add(o.car); o.actors.push(o.car);
  o.driver = makeBall('us', { r: 0.55, acc: 'cap', expr: 'worried' }); o.driver.position.set(0, 1.05, 0); o.car.add(o.driver);
  o.truck = new THREE.Group(); g.add(o.truck); box(2.6, 3.4, 12, '#e8e8e8', 0, 0.5, -4, o.truck); box(2.5, 2.6, 3, '#2a6fdb', 0, 0.5, 4, o.truck); [[-1.2, 3.5], [1.2, 3.5], [-1.2, -7], [1.2, -7], [-1.2, -9], [1.2, -9]].forEach(([x, z]) => { const w = cyl(0.55, 0.55, 0.4, '#1a1a1a', x, 0.55, z, o.truck, 12); w.rotation.z = Math.PI / 2; w.position.set(x, 0.55, z); }); o.actors.push(o.truck);
  o.life.push(birds(g, 4, v3(30, 0, -80), 25, 40, 33));
  return o;
}

// ================= US ENERGY =================
export function energy() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#ffb36b', '#ffe9c7', '#ffd29a'), life: [], actors: [], solids: [] };
  plane(1000, 1000, M('#d9b779'), 0, -0.02, 0, g);
  for (let k = 0; k < 8; k++) { const h = new THREE.Mesh(new THREE.SphereGeometry(40 + k * 5, 20, 10), M(k % 2 ? '#c9a96a' : '#bf9b5e')); h.position.set(-200 + k * 60, -30, -260 - (k % 3) * 30); g.add(h); }
  o.jacks = [];
  [[-7, -6], [-13, -16], [-5, -24], [-18, -30]].forEach(([x, z]) => { const j = new THREE.Group(); j.position.set(x, 0, z); g.add(j); box(1.2, 0.5, 4, '#555', 0, 0, 0, j); box(0.5, 3, 0.5, '#444', 0, 0, 0, j);
    const beam = new THREE.Group(); beam.position.y = 3.2; j.add(beam); box(0.45, 0.45, 5, '#f2a900', 0, -0.22, 0.4, beam); box(0.6, 1.4, 0.8, '#333', 0, -1.2, 2.9, beam); j.userData.beam = beam; o.jacks.push(j); o.solids.push(j); });
  o.life.push(t => o.jacks.forEach((j, k) => j.userData.beam.rotation.x = Math.sin(t * 2.5 + k) * 0.35));
  // oil derrick
  const d = new THREE.Group(); d.position.set(-24, 0, -45); g.add(d); for (let k = 0; k < 4; k++) { const leg = box(0.3, 18, 0.3, '#7a7a7a', (k % 2 ? 2 : -2), 0, (k < 2 ? 2 : -2), d, false); leg.rotation.z = (k % 2 ? -1 : 1) * 0.1; leg.rotation.x = (k < 2 ? 1 : -1) * 0.1; } for (let y = 3; y < 18; y += 3) box(4.2 - y * 0.18, 0.15, 4.2 - y * 0.18, '#7a7a7a', 0, y, 0, d, false);
  o.turbines = [];
  for (let k = 0; k < 7; k++) { const t = new THREE.Group(); t.position.set(8 + k * 9, 0, -22 - k * 12); g.add(t); cyl(0.3, 0.6, 18, '#f5f5f5', 0, 0, 0, t, 12); const hub = new THREE.Group(); hub.position.set(0, 18, 0.7); t.add(hub); sph(0.6, '#f5f5f5', 0, 0, 0, hub); for (let b = 0; b < 3; b++) { const bl = new THREE.Group(); bl.rotation.z = b * Math.PI * 2 / 3; hub.add(bl); box(0.5, 7, 0.15, '#ffffff', 0, 0.3, 0, bl); } t.userData.hub = hub; o.turbines.push(t); }
  o.life.push(t => o.turbines.forEach((tb, k) => tb.userData.hub.rotation.z = t * 1.8 + k));
  for (let x = -14; x <= -2; x += 3) for (let z = 8; z > 0; z -= 2.6) { const p = box(2.6, 0.12, 1.6, '#1d3d8f', x, 0.9, z, g); p.rotation.x = -0.5; cyl(0.06, 0.06, 0.9, '#888', x, 0, z, g, 6, false); }
  const f = wavingFlag('us', 3, 1.6); f.position.set(4, 9, -6); g.add(f); cyl(0.08, 0.08, 10, '#ddd', 4, 0, -6, g, 6, false); o.life.push(t => f.userData.wave(t));
  o.kid = makeBall('us', { r: 0.9, acc: 'cap', expr: 'happy' }); o.kid.position.set(1.5, 0, 6); g.add(o.kid); o.actors.push(o.kid);
  o.life.push(birds(g, 6, v3(0, 0, -30), 22, 26, 37));
  return o;
}

// ================= US LIBRARY (long training path) =================
export function library() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#3b2a20', '#6b4a33'), life: [], actors: [], solids: [] };
  plane(40, 40, M('#7a4e2d'), 0, 0, 0, g);
  const R = rng(101); const cc = ['#8d1b1b', '#1b3a8d', '#1b6b3a', '#c98b2b', '#5a2d82', '#2b2b2b'];
  [-6, 6].forEach(x => { const sh = box(1.4, 9, 20, '#5a3a22', x, 0, -6, g); o.solids.push(sh); for (let s = 0; s < 6; s++) for (let z = 3.5; z > -15.5; z -= 0.42) box(0.9, 0.9 + R() * 0.4, 0.34, cc[Math.floor(R() * 6)], x + (x < 0 ? 0.3 : -0.3), 0.3 + s * 1.45, z, g, false); });
  box(14, 10, 0.5, '#4a2f1b', 0, 0, -16, g, false);
  const wc = new THREE.Group(); wc.position.set(0, 6.5, -15.7); g.add(wc); const face = cyl(1.2, 1.2, 0.15, '#fffbe8', 0, 0, 0, wc, 32); face.rotation.x = Math.PI / 2; face.position.set(0, 0, 0);
  o.mh = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 0.05), new THREE.MeshBasicMaterial({ color: '#111' })); o.mh.geometry.translate(0, 0.5, 0.1); wc.add(o.mh);
  o.hh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.7, 0.05), new THREE.MeshBasicMaterial({ color: '#111' })); o.hh.geometry.translate(0, 0.35, 0.12); wc.add(o.hh);
  o.life.push(t => { o.mh.rotation.z = -t * 9; o.hh.rotation.z = -t * 0.75; });
  // desk + lamp + student + growing book stacks
  const desk = new THREE.Group(); desk.position.set(0, 0, -2); g.add(desk); box(4.4, 0.2, 2.2, '#a0663a', 0, 1.7, 0, desk); [[-2, -0.9], [2, -0.9], [-2, 0.9], [2, 0.9]].forEach(([x, z]) => box(0.15, 1.7, 0.15, '#6b4226', x, 0, z, desk, false));
  const lamp = new THREE.Group(); lamp.position.set(-1.6, 1.9, -0.6); desk.add(lamp); cyl(0.04, 0.04, 0.9, '#c9a227', 0, 0, 0, lamp, 6, false); const shade = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.4, 16, 1, true), M('#1b6b3a', { p: { side: THREE.DoubleSide } })); shade.position.y = 1.0; lamp.add(shade);
  o.stacks = [];
  [[-0.9, 0.3], [1.1, 0.1], [1.7, -0.5], [-1.4, 0.5]].forEach(([x, z], k) => { const st = new THREE.Group(); st.position.set(x, 1.8, z); desk.add(st); for (let b = 0; b < 12; b++) { const bk = box(0.9, 0.22, 0.65, cc[(b + k) % 6], (R() - 0.5) * 0.12, b * 0.23, 0, st, false); bk.rotation.y = (R() - 0.5) * 0.3; bk.visible = false; } o.stacks.push(st); });
  o.student = makeBall('us', { r: 0.85, acc: 'cap', expr: 'determined' }); o.student.position.set(0, 0, 0.3); g.add(o.student); o.actors.push(o.student);
  o.grad = makeBall('us', { r: 0.85, acc: 'mortar', expr: 'happy' }); o.grad.position.set(3.2, 0, 1.6); g.add(o.grad); o.grad.visible = false; o.actors.push(o.grad);
  return o;
}

// ================= US FARM with combine harvesters =================
export function farm() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#4fb0ff', '#e7f7ff'), life: [], actors: [], solids: [] };
  plane(4000, 4000, M('#7cc04f'), 0, -0.02, 0, g);
  const fc = ['#e9c46a', '#d4a373', '#e9c46a', '#a7c957', '#f2cc8f', '#e5b95c'];
  for (let i = -10; i <= 10; i++) for (let j = -18; j <= 2; j++) plane(38, 38, M(fc[(i * 7 + j * 13 + 400) % 6]), i * 40, 0.004 + ((i + j + 40) % 2) * 0.004, j * 40, g);
  // wheat stalks near camera (instanced)
  const wg = new THREE.ConeGeometry(0.12, 1.4, 4); const pos = []; for (let x = -30; x < 30; x += 0.9) for (let z = 14; z > -36; z -= 0.9) if (Math.abs(x - 2) > 4.5 || z > 6 || z < -30) pos.push([x + ((z * 13) % 1) * 0.3, z]);
  o.wheat = new THREE.InstancedMesh(wg, M('#e8c25a'), pos.length); o.wheatPos = pos; const mt = new THREE.Matrix4(); pos.forEach(([x, z], k) => { mt.makeTranslation(x, 0.7, z); o.wheat.setMatrixAt(k, mt); }); g.add(o.wheat);
  // harvested strip where the combine drives (x in 2±4.5) shows stubble
  plane(9, 50, M('#c9a24a'), 2, 0.02, -11, g);
  const barn = (x, z, s = 1) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.scale.setScalar(s); g.add(b); box(8, 5, 10, '#b22222', 0, 0, 0, b); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 6.2, 3.2, 4, 1), M('#5a1a1a')); r.rotation.y = Math.PI / 4; r.scale.set(1, 1, 1.4); r.position.y = 6.6; b.add(r); cyl(1.6, 1.6, 9, '#c9ccd1', 7, 0, 0, b, 16); sph(1.6, '#c9ccd1', 7, 9, 0, b); o.solids.push(b); };
  barn(-22, -40); [[-120, -200], [80, -300], [200, -120], [-220, -420], [10, -520], [300, -480], [-330, -150]].forEach(([x, z]) => barn(x, z, 1.3));
  for (let k = 0; k < 4; k++) { cyl(3, 3, 16, '#d6dade', 30 + k * 6.5, 0, -60, g, 20); const dm = sph(3, '#d6dade', 30 + k * 6.5, 16, -60, g); dm.scale.y = 0.5; }
  // combine harvesters
  const combine = () => { const c = new THREE.Group(); box(3.2, 3, 6, '#2f9e44', 0, 0.9, 0, c); box(2.2, 2, 2.2, '#2f9e44', 0, 3.9, 2, c); box(2.25, 1.3, 2.25, '#bfe6ff', 0, 4.2, 2, c, false); box(7, 0.6, 1.4, '#ffd23f', 0, 0.7, 4.2, c); const reel = new THREE.Group(); reel.position.set(0, 1.5, 4.6); c.add(reel); for (let k = 0; k < 6; k++) { const bar = box(6.8, 0.12, 0.12, '#ffd23f', 0, 0, 0, reel, false); bar.position.set(0, Math.sin(k) * 0.7, Math.cos(k) * 0.7); } c.userData.reel = reel; const sp = cyl(0.3, 0.3, 4, '#2f9e44', 1.4, 3.6, -1.5, c, 8); sp.rotation.z = -1.0; [[-1.6, 1.8, 1.1], [1.6, 1.8, 1.1], [-1.5, -2, 0.8], [1.5, -2, 0.8]].forEach(([x, z, r]) => { const w = cyl(r, r, 0.7, '#1a1a1a', x, r, z, c, 16); w.rotation.z = Math.PI / 2; w.position.y = r; }); blob(3.5, c); return c; };
  o.combines = [combine(), combine()]; o.combines.forEach(c => { g.add(c); o.actors.push(c); });
  o.farmer = makeBall('us', { r: 0.6, acc: 'cap', expr: 'smug' }); o.farmer.position.set(0, 4.9, 2.3); o.combines[0].add(o.farmer);
  o.life.push(t => o.combines.forEach((c, k) => { c.userData.reel.rotation.x = t * 4; }));
  // dust particles behind combine
  o.dust = []; const dm = new THREE.MeshBasicMaterial({ color: '#e8d39a', transparent: true, opacity: 0.4, depthWrite: false }); for (let k = 0; k < 10; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.8, 8, 6), dm); g.add(d); o.dust.push(d); }
  const f = wavingFlag('us', 3, 1.6); f.position.set(-17, 9, -36); g.add(f); cyl(0.08, 0.08, 10, '#ddd', -17, 0, -36, g, 6, false); o.life.push(t => f.userData.wave(t));
  o.life.push(birds(g, 8, v3(0, 0, -20), 22, 18, 41)); o.life.push(clouds(g, 10, { x0: -400, x1: 400, y: 70, z0: -500, z1: -150 }, 42));
  return o;
}

// ================= US CAPITOL (exterior) =================
export function capitol() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#5fb3ff', '#e6f5ff'), life: [], actors: [], solids: [] };
  plane(800, 800, M('#5fae4a'), 0, -0.02, 0, g);
  plane(14, 200, M('#d8d2c2'), 0, 0, 40, g);
  const C = new THREE.Group(); C.position.set(0, 0, -50); g.add(C);
  box(110, 14, 26, '#f4f2ec', 0, 0, 0, C); box(36, 6, 30, '#f7f5ef', 0, 14, 0, C);
  for (let k = -8; k <= 8; k++) cyl(0.6, 0.6, 12, '#ffffff', k * 2.2, 2, 15, C, 12);
  box(40, 2, 6, '#f7f5ef', 0, 0, 16.5, C); for (let s = 0; s < 6; s++) box(26 - s * 1.5, 0.35, 2, '#efece4', 0, s * 0.35, 22 - s * 1, C, false);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 12, 4, 3, 1), M('#f7f5ef')); ped.rotation.z = Math.PI / 2; ped.rotation.y = Math.PI / 2; ped.scale.set(1, 1.7, 1); ped.position.set(0, 16, 16); C.add(ped);
  cyl(11, 11, 12, '#f7f5ef', 0, 20, 0, C, 32); for (let k = 0; k < 24; k++) { const a = k / 24 * Math.PI * 2; cyl(0.45, 0.45, 10, '#ffffff', Math.cos(a) * 11.4, 21, Math.sin(a) * 11.4, C, 8, false); }
  cyl(9.5, 10.5, 5, '#f4f2ec', 0, 32, 0, C, 32); const dome = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M('#ffffff')); dome.position.y = 37; dome.scale.y = 1.2; addOutline(dome, 0.1); C.add(dome);
  cyl(2, 2.4, 5, '#f7f5ef', 0, 48.5, 0, C, 16); const top = sph(1.2, '#f7f5ef', 0, 54.5, 0, C);
  // obelisk far behind camera side (visible on reverse shots)
  const ob = new THREE.Group(); ob.position.set(0, 0, 220); g.add(ob); box(6, 90, 6, '#ece7dc', 0, 0, 0, ob); const pyr = new THREE.Mesh(new THREE.ConeGeometry(4.3, 6, 4), M('#ece7dc')); pyr.rotation.y = Math.PI / 4; pyr.position.y = 93; ob.add(pyr);
  // flags
  o.flags = []; [[-30, 0], [30, 0], [0, 30]].forEach(([x, z]) => { cyl(0.1, 0.1, 12, '#ddd', x, 0, z - 50 + 30, g, 6, false); const f = wavingFlag('us', 3.2, 1.7); f.position.set(x, 11, z - 20); g.add(f); o.flags.push(f); });
  o.life.push(t => o.flags.forEach(f => f.userData.wave(t)));
  // sign "PRESIDENT: AGE 35+"
  const sg = new THREE.Group(); sg.position.set(-4.5, 0, 6); g.add(sg); [-1.2, 1.2].forEach(x => cyl(0.08, 0.08, 2.6, '#666', x, 0, 0, sg, 6, false)); const sp = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.6), new THREE.MeshBasicMaterial({ map: (() => { const c = canvas(512, 228), x = c.getContext('2d'); x.fillStyle = '#f4f1e6'; x.fillRect(0, 0, 512, 228); x.strokeStyle = '#1b2f6b'; x.lineWidth = 14; x.strokeRect(7, 7, 498, 214); x.fillStyle = '#1b2f6b'; x.font = '900 58px Inter'; x.textAlign = 'center'; x.fillText('PRESIDENT', 256, 92); x.fillStyle = '#c1121f'; x.font = '900 78px Inter'; x.fillText('AGE 35+', 256, 180); return tex(c); })() })); sp.position.set(0, 2.6, 0.06); sg.add(sp); o.solids.push(sg);
  o.kid = makeBall('us', { r: 0.95, acc: 'cap', expr: 'surprised' }); o.kid.position.set(-0.5, 0, 7.5); g.add(o.kid); o.actors.push(o.kid);
  o.pedPaths = [{ kind: 'us', x: 5, dir: -1, speed: 1.2, z0: -20, z1: 30, n: 5, accs: ['headphones', 'cap'], exprs: ['worried', 'surprised'] }, { kind: 'us', x: 6.5, dir: 1, speed: 1.0, z0: -20, z1: 30, n: 4, accs: ['cap', 'none'], exprs: ['surprised'] }];
  o.pedFn = peds(g, o.pedPaths, o.actors, 111); o.life.push(t => o.pedFn(t));
  o.life.push(birds(g, 10, v3(0, 0, -45), 30, 50, 43)); o.life.push(clouds(g, 8, { x0: -300, x1: 300, y: 80, z0: -300, z1: -120 }, 44));
  return o;
}

// ================= SENATE-STYLE CHAMBER + empty president's chair =================
export function chamber() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#e9e1cf', '#cbb895'), life: [], actors: [], solids: [] };
  plane(60, 60, M('#2f4f9a'), 0, 0, 0, g);
  for (let k = 0; k < 9; k++) { const a = k / 8; }
  box(50, 16, 0.6, '#e6dcc4', 0, 0, -16, g, false);
  for (let k = -4; k <= 4; k++) { if (k !== 0) box(1, 14, 1, '#d8ccb0', k * 5.5, 0, -15.6, g, false); }
  // tiers of desks in semicircles facing the rostrum at z=-12
  o.desks = [];
  for (let row = 0; row < 3; row++) { const r = 7 + row * 3.2; for (let k = 0; k <= 10; k++) { const a = -1.15 + k * 0.23; const d = new THREE.Group(); d.position.set(Math.sin(a) * r, row * 0.4, -12 + Math.cos(a) * r); d.rotation.y = a + Math.PI; g.add(d); box(1.4, 1.1, 0.9, '#7a3e1d', 0, 0, 0, d); box(1.5, 0.08, 1.0, '#5b2c13', 0, 1.1, 0, d, false); if (row) box(60, 0.4, 3.2, '#2a478c', 0, -0.4, 0, d, false).visible = false; o.solids.push(d); o.desks.push(d); } }
  // rostrum + big chair
  box(10, 2.2, 3, '#7a3e1d', 0, 0, -13, g); box(6, 1.5, 2.5, '#6b3518', 0, 2.2, -13.6, g);
  o.chair = new THREE.Group(); o.chair.position.set(0, 3.7, -14.4); g.add(o.chair); box(1.8, 0.4, 1.6, '#8b1a1a', 0, 0, 0, o.chair); box(1.8, 2.6, 0.3, '#8b1a1a', 0, 0.4, -0.7, o.chair); box(2.0, 0.3, 0.4, '#c9a227', 0, 3.0, -0.7, o.chair, false);
  const vac = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.55), new THREE.MeshBasicMaterial({ map: labelTex('VACANT', { w: 256, h: 88, bg: '#c1121f', font: '900 60px Inter' }) })); vac.position.set(0, 1.4, -0.53); o.chair.add(vac); o.vacant = vac;
  const seal = cyl(1.3, 1.3, 0.1, '#1b2f6b', 0, 0, 0, g, 32); seal.rotation.x = Math.PI / 2; seal.position.set(0, 10, -15.6); const sl = cyl(1.0, 1.0, 0.12, '#c9a227', 0, 0, 0, g, 32, false); sl.rotation.x = Math.PI / 2; sl.position.set(0, 10, -15.5);
  const f1 = wavingFlag('us', 2.2, 1.2); f1.position.set(-6, 7, -15); g.add(f1); cyl(0.06, 0.06, 8.5, '#c9a227', -6, 0, -15, g, 6, false); o.life.push(t => f1.userData.wave(t * 0.4));
  o.kid = makeBall('us', { r: 0.85, acc: 'cap', expr: 'worried' }); o.kid.position.set(0, 0, -3); g.add(o.kid); o.actors.push(o.kid);
  o.life.push(t => { const a = Math.sin(t * 0.7) * 0.4; o.kid.position.set(Math.sin(a) * 3.5, 0, -12 + Math.cos(a) * 4.6 + 0.6); });
  return o;
}
