import { THREE, M, box, cyl, sph, addOutline, makeBall, makePoof, windowTex, gradientBG, labelTex, rng, canvas, tex, blob, v3, drawFlag } from './lib.js';
export function flagPlane(kind, w, parent, x, y, z) { const c = canvas(380, 200); const cx = c.getContext('2d'); cx.save(); cx.scale(380 / 200, 1); drawFlag(cx, kind, 200); cx.restore(); if (kind === 'jp') { cx.fillStyle = '#fff'; cx.fillRect(0, 0, 380, 200); cx.fillStyle = '#BC002D'; cx.beginPath(); cx.arc(190, 100, 60, 0, 7); cx.fill(); } const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 200 / 380, 12, 1), new THREE.MeshToonMaterial({ map: tex(c), side: THREE.DoubleSide })); m.position.set(x, y, z); parent.add(m); return m; }

const ground = (w, d, color, parent, y = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), M(color)); m.position.y = y; parent.add(m); return m; };

function building(parent, x, z, w, h, d, base, seed, night = false, uniqueMat = false) {
  const t = windowTex(base, '#bfe3ff', 0.75, seed, 4, 10, night);
  t.repeat.set(Math.max(1, Math.round(w / 3)), Math.max(1, Math.round(h / 6)));
  const mat = new THREE.MeshToonMaterial({ map: night ? null : t, color: night ? '#1d2440' : '#ffffff', gradientMap: M('#fff').gradientMap });
  if (night) { mat.emissive = new THREE.Color('#ffffff'); mat.emissiveMap = t; mat.emissiveIntensity = 1; }
  const b = box(w, h, d, mat, x, 0, z, parent);
  return b;
}
function tree(parent, x, z, s = 1, col = '#3FAE4A') { cyl(0.18 * s, 0.22 * s, 1.2 * s, '#7a4b2a', x, 0, z, parent); sph(0.9 * s, col, x, 1.8 * s, z, parent); }
function car(parent, color, x, z, rot = 0, taxi = false) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  box(1.9, 0.75, 4, color, 0, 0.35, 0, g); box(1.6, 0.65, 2.1, color, 0, 1.1, -0.2, g);
  box(1.62, 0.45, 1.6, '#9fd3ff', 0, 1.18, -0.2, g, false);
  [[-0.95, 1.3], [0.95, 1.3], [-0.95, -1.3], [0.95, -1.3]].forEach(([wx, wz]) => { const w = cyl(0.42, 0.42, 0.35, '#1a1a1a', wx, 0.42, wz, g); w.rotation.z = Math.PI / 2; w.position.y = 0.42; });
  if (taxi) box(0.6, 0.25, 0.3, '#fff', 0, 1.75, -0.2, g);
  box(0.4, 0.2, 0.05, '#fff6a0', -0.6, 0.6, 2.01, g, false); box(0.4, 0.2, 0.05, '#fff6a0', 0.6, 0.6, 2.01, g, false);
  blob(2.2, g); return g;
}
function crowd(parent, kind, acc, n, area, seed, r = 0.6) {
  const R = rng(seed); const balls = [];
  for (let i = 0; i < n; i++) {
    const b = makeBall(kind, { r: r * (0.85 + R() * 0.3), acc, expr: ['neutral', 'surprised', 'happy', 'smile'][Math.floor(R() * 4)] });
    b.position.set(area.x0 + R() * (area.x1 - area.x0), 0, area.z0 + R() * (area.z1 - area.z0));
    b.rotation.y = (R() - 0.5) * 0.8 + (area.yaw || 0); b.userData.ph = R(); parent.add(b); balls.push(b);
  }
  return balls;
}

// ---------------- NYC street ----------------
export function nyc() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#5fb3ff', '#d9f1ff') };
  ground(400, 400, '#8a8f98', g);
  box(60, 0.08, 200, '#3c3f47', 0, 0, -60, g, false);
  for (let z = 20; z > -150; z -= 6) box(0.25, 0.1, 2.5, '#f5d33a', 0, 0.01, z, g, false);
  box(5, 0.25, 200, '#b9bcc4', -8.5, 0, -60, g, false); box(5, 0.25, 200, '#b9bcc4', 8.5, 0, -60, g, false);
  const cols = ['#c9a27e', '#9aa7b8', '#d8c3a5', '#7d8ca3', '#b5835a', '#e0d4c0'];
  let i = 0;
  for (let z = 10; z > -140; z -= 13) { [-1, 1].forEach(s => { const h = 22 + ((i * 37) % 30); building(g, s * 17, z, 12, h, 11, cols[i % cols.length], i + 3); i++; }); }
  // Empire-state-like landmark
  const es = new THREE.Group(); es.position.set(0, 0, -175); g.add(es);
  box(30, 50, 22, '#cfc3ad', 0, 0, 0, es); box(22, 30, 16, '#d7cbb5', 0, 50, 0, es); box(14, 25, 10, '#ddd2bc', 0, 80, 0, es); box(7, 12, 6, '#e3d9c4', 0, 105, 0, es);
  cyl(0.8, 1.8, 18, '#e8e1d2', 0, 117, 0, es); cyl(0.05, 0.4, 10, '#d0d0d0', 0, 135, 0, es);
  // flags on poles
  o.flags = [[-6.5, -4], [6.5, -18]].map(([x, z]) => { cyl(0.08, 0.08, 7, '#ddd', x, 0, z, g); return flagPlane('us', 2.6, g, x + 1.35, 6.2, z); });
  o.taxis = [car(g, '#F7C600', -3, -10, 0, true), car(g, '#F7C600', 3.2, -30, Math.PI, true), car(g, '#d33', -3, -45, 0)];
  o.adults = crowd(g, 'us', 'adult', 7, { x0: -7, x1: 7, z0: -16, z1: -2 }, 11, 1.0);
  o.kids = crowd(g, 'us', 'cap', 6, { x0: -6, x1: 6, z0: -14, z1: -1 }, 12, 0.6);
  o.poofs = o.adults.map((a, k) => { const p = makePoof(g, 14, '#ffffff', k + 50); p.position.copy(a.position).add(v3(0, 1, 0)); return p; });
  return o;
}

// ---------------- Tokyo street + crossing ----------------
export function tokyo() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#6ec1ff', '#e8f6ff') };
  ground(500, 500, '#8d929a', g);
  box(14, 0.06, 300, '#3a3d45', 0, 0, -100, g, false);
  box(300, 0.06, 14, '#3a3d45', 0, 0, 0, g, false);
  // scramble crossing stripes
  const zebra = (x, z, rot) => { for (let k = -5; k <= 5; k++) { const s = box(0.7, 0.02, 5, '#f4f4f4', 0, 0.05, 0, g, false); if (rot) { s.position.set(x, 0.05, z + k * 1.3); s.rotation.y = Math.PI / 2; } else s.position.set(x + k * 1.3, 0.05, z); } };
  zebra(0, 9.5, false); zebra(0, -9.5, false); zebra(9.5, 0, true); zebra(-9.5, 0, true);
  for (let k = -6; k <= 6; k++) { const s = box(0.6, 0.02, 14, '#f4f4f4', 0, 0.05, 0, g, false); s.position.set(k * 1.2, 0.05, k * 1.2); s.rotation.y = Math.PI / 4; }
  const cols = ['#e9e4dc', '#c6d0db', '#f0d9c9', '#aeb9c7', '#d9dde3', '#e3cfc0'];
  const signCols = ['#ff4d6d', '#2ec4b6', '#ffb703', '#8338ec', '#3a86ff', '#fb5607'];
  let i = 0;
  for (let z = -16; z > -200; z -= 12) { [-1, 1].forEach(s => { const h = 14 + ((i * 29) % 22); const b = building(g, s * 16, z, 11, h, 10, cols[i % 6], 40 + i); box(0.4, 6, 3, signCols[i % 6], s * 10.3, 5, z, g); i++; }); }
  for (let x of [-1, 1]) for (let z of [-1, 1]) { const h = 16 + i % 3 * 6; building(g, x * 20, z * 20, 16, h, 16, cols[i % 6], 70 + i); i++; }
  // big screen on corner building
  const scr = box(10, 6, 0.3, new THREE.MeshBasicMaterial({ map: labelTex('', { bg: '#1aa3ff' }) }), -16, 14, -11.8, g, false);
  // Tokyo Tower-like lattice tower
  const tw = new THREE.Group(); tw.position.set(22, 0, -150); g.add(tw);
  const segs = [[9, 7, 12, '#ff5a1f'], [7, 5.2, 12, '#ffffff'], [5.2, 3.6, 12, '#ff5a1f'], [3.6, 2.4, 10, '#ffffff'], [2.4, 1.5, 10, '#ff5a1f'], [1.5, 0.8, 10, '#ffffff'], [0.8, 0.3, 10, '#ff5a1f'], [0.3, 0.05, 8, '#ffffff']];
  let y = 0; segs.forEach(([rb, rt, h, c]) => { const m = cyl(rt, rb, h, c, 0, y, 0, tw, 4); m.rotation.y = Math.PI / 4; y += h; });
  box(9, 3, 9, '#ffffff', 0, 26, 0, tw); box(4, 2, 4, '#ffffff', 0, 54, 0, tw);
  // Fuji
  const fj = new THREE.Group(); fj.position.set(-60, 0, -320); g.add(fj);
  const fuji = new THREE.Mesh(new THREE.ConeGeometry(110, 70, 48), M('#5d7fb5')); fuji.position.y = 35; fj.add(fuji);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(36, 23, 48), M('#ffffff')); cap.position.y = 59; fj.add(cap);
  // street trees
  for (let z = -20; z > -120; z -= 18) { tree(g, -9.3, z, 0.8); tree(g, 9.3, z - 9, 0.8); }
  o.adults = crowd(g, 'jp', 'adult', 7, { x0: -6, x1: 6, z0: -18, z1: -4 }, 21, 1.0);
  o.kids = crowd(g, 'jp', 'hat', 4, { x0: -5, x1: 5, z0: -15, z1: -3 }, 22, 0.6);
  o.poofs = o.adults.map((a, k) => { const p = makePoof(g, 14, '#ffffff', k + 80); p.position.copy(a.position).add(v3(0, 1, 0)); return p; });
  // crossing walkers (diagonal)
  o.walkers = [];
  const R = rng(5);
  for (let k = 0; k < 16; k++) { const b = makeBall('jp', { r: 0.55, acc: 'hat', expr: k % 3 ? 'smile' : 'calm' }); const dir = k % 4; b.userData.dir = dir; b.userData.off = R() * 1; b.userData.lane = (R() - 0.5) * 6; g.add(b); o.walkers.push(b); }
  // line of kids (calm/organized)
  o.line = []; for (let k = 0; k < 8; k++) { const b = makeBall('jp', { r: 0.55, acc: 'hat', expr: 'calm' }); b.position.set(-4 + k * 1.3, 0, 12); b.visible = false; g.add(b); o.line.push(b); }
  o.empty = []; // benches
  return o;
}

// ---------------- Stage (versus arena) ----------------
export function stage() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#0b0f2e', '#2a1055', '#151a52') };
  const plat = cyl(6, 6.4, 0.8, '#2b2f6b', 0, -0.8, 0, g, 48); plat.position.y = -0.4;
  const ring = new THREE.Mesh(new THREE.RingGeometry(5.55, 6.1, 64).rotateX(-Math.PI / 2), M('#ffd23f')); ring.position.y = 0.03; g.add(ring);
  // half split floor colors
  const fl = new THREE.Mesh(new THREE.CircleGeometry(5.6, 48, Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), M('#1b3a8a')); fl.position.y = 0.02; g.add(fl);
  const fr = new THREE.Mesh(new THREE.CircleGeometry(5.6, 48, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), M('#a0122d')); fr.position.y = 0.02; g.add(fr);
  box(0.2, 0.05, 11.2, '#ffffff', 0, 0.02, 0, g, false);
  // backdrop pillars with lights
  for (let k = -3; k <= 3; k++) { const p = box(1.2, 12, 1.2, '#1a1d45', k * 5, 0, -14, g); sph(0.5, new THREE.MeshBasicMaterial({ color: k % 2 ? '#ff3d6e' : '#3dd6ff' }), k * 5, 12.6, -14, g, false); }
  // spotlight cones
  const coneMat = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  o.spots = [];
  [['#9fc5ff', -3], ['#ffb3c1', 3], ['#fff2b0', 0]].forEach(([c, x], k) => {
    const sp = new THREE.Group(); sp.position.set(x, 16, 2); const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 16, 32, 1, true), coneMat(c)); cone.position.y = -8; sp.add(cone); g.add(sp); o.spots.push(sp);
  });
  o.us = makeBall('us', { r: 1.1, acc: 'cap', expr: 'determined' }); o.us.position.set(-1.5, 0, 0.5); o.us.rotation.y = 0.35; g.add(o.us);
  o.jp = makeBall('jp', { r: 1.1, acc: 'hat', expr: 'determined' }); o.jp.position.set(1.5, 0, 0.5); o.jp.rotation.y = -0.35; g.add(o.jp);
  // table + apple for "feed itself"
  o.table = new THREE.Group(); g.add(o.table); o.table.visible = false;
  cyl(1.2, 1.2, 0.15, '#c98b4f', 0, 1.0, 0.6, o.table); cyl(0.12, 0.2, 1.0, '#8a5a30', 0, 0, 0.6, o.table);
  cyl(0.7, 0.55, 0.08, '#ffffff', 0, 1.16, 0.6, o.table);
  o.apple = sph(0.32, '#e63946', 0, 1.5, 0.6, o.table); cyl(0.03, 0.03, 0.2, '#5a3a1a', 0, 1.78, 0.6, o.table, 6, false);
  // trophy
  o.trophy = new THREE.Group(); g.add(o.trophy); o.trophy.visible = false;
  const pts = []; [[0, 0], [0.5, 0], [0.5, 0.15], [0.18, 0.25], [0.12, 0.6], [0.2, 0.75], [0.55, 0.95], [0.6, 1.5], [0.55, 1.5], [0.48, 1.0], [0.0, 0.85]].forEach(([x, y]) => pts.push(new THREE.Vector2(x, y)));
  const cup = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), M('#FFC93C', { p: { side: THREE.DoubleSide } })); addOutline(cup, 0.04); o.trophy.add(cup);
  [-1, 1].forEach(s => { const h = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 20, Math.PI), M('#FFC93C')); h.position.set(s * 0.62, 1.2, 0); h.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; o.trophy.add(h); });
  // confetti
  const R = rng(9); const cg = new THREE.PlaneGeometry(0.18, 0.1); const cc = ['#ff3d6e', '#ffd23f', '#3dd6ff', '#7bff8a', '#ffffff', '#b06cff'];
  o.confetti = new THREE.Group(); g.add(o.confetti); o.confetti.visible = false;
  for (let k = 0; k < 220; k++) { const m = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: cc[k % 6], side: THREE.DoubleSide })); m.userData = { x: (R() - 0.5) * 14, z: (R() - 0.5) * 8, y0: 10 + R() * 12, sp: 2 + R() * 3, rs: R() * 6, ph: R() * 6 }; o.confetti.add(m); }
  return o;
}

// ---------------- Candy store ----------------
export function store() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#fff1d6', '#ffe0ef') };
  ground(60, 80, '#f3efe6', g);
  for (let z = 10; z > -40; z -= 2) box(30, 0.01, 0.05, '#ddd6c8', 0, 0.005, z, g, false);
  box(60, 12, 1, '#ffd6e7', 0, 0, -38, g, false);
  const R = rng(3); const cc = ['#ff4d6d', '#ffd23f', '#3a86ff', '#06d6a0', '#ff8fab', '#8338ec', '#fb5607'];
  [-4.5, 4.5].forEach(x => {
    box(1.8, 5, 34, '#e8e8f0', x, 0, -14, g);
    for (let sh = 0; sh < 4; sh++) { box(2.2, 0.12, 34, '#c0c0cc', x + (x < 0 ? 0.3 : -0.3), 0.6 + sh * 1.2, -14, g, false);
      for (let z = 2.5; z > -30.5; z -= 0.9) { const c = cc[Math.floor(R() * 7)]; box(0.5, 0.7 + R() * 0.25, 0.7, c, x + (x < 0 ? 1.2 : -1.2), 0.66 + sh * 1.2, z, g, false); } }
  });
  const sign = box(6, 1.6, 0.2, new THREE.MeshBasicMaterial({ map: labelTex('CANDY', { bg: '#ff2e63', font: '900 96px Inter' }) }), 0, 7, -20, g, false);
  o.kids = crowd(g, 'us', 'cap', 7, { x0: -2.4, x1: 2.4, z0: -14, z1: 0 }, 31, 0.65);
  o.candy = []; for (let k = 0; k < 26; k++) { const m = box(0.35, 0.25, 0.35, cc[k % 7], 0, 0, 0, g, false); m.userData = { x: (R() - 0.5) * 5, z: -R() * 12, vy: 4 + R() * 4, vx: (R() - 0.5) * 3, ph: R() }; o.candy.push(m); }
  return o;
}

// ---------------- Train platform ----------------
export function station() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#7cc6ff', '#eaf7ff') };
  ground(400, 400, '#6b7d5e', g, -1.2);
  box(8, 1.2, 120, '#c9c9c9', -4, -1.2, -20, g); // platform
  box(0.5, 0.02, 120, '#ffd500', -0.9, 0.01, -20, g, false); // tactile strip
  box(14, 0.3, 120, '#6e5a48', 5, -1.5, -20, g, false); // trackbed
  [3.2, 6.8].forEach(x => box(0.15, 0.2, 120, '#9a9a9a', x, -1.2, -20, g, false));
  // roof
  for (let z = 10; z > -60; z -= 10) cyl(0.15, 0.15, 4, '#8b95a3', -6, 0, z, g, 8);
  box(9, 0.3, 80, '#dfe5ec', -4.5, 4, -20, g);
  // station sign
  box(4, 1, 0.15, new THREE.MeshBasicMaterial({ map: labelTex('SCHOOL  →', { bg: '#1f3c88', font: '900 70px Inter' }) }), -5, 2.4, -6, g, false);
  // train
  o.train = new THREE.Group(); g.add(o.train);
  for (let c = 0; c < 4; c++) {
    const car = new THREE.Group(); car.position.z = -c * 17; o.train.add(car);
    box(3.4, 3.6, 16, '#e9edf2', 0, -0.6, 0, car); box(3.45, 0.4, 16, '#2fb24a', 0, 1.0, 0, car, false);
    box(3.46, 1.0, 13, '#2d3e57', 0, 1.6, 0, car, false);
    [-4, 0, 4].forEach(z => box(3.47, 2.4, 1.4, '#c3ccd6', 0, -0.4, z, car, false));
  }
  const nose = box(3.4, 3.6, 1, '#2fb24a', 0, -0.6, 8.4, o.train);
  o.train.position.set(5, 0, 0);
  o.kid = makeBall('jp', { r: 0.6, acc: 'hat', expr: 'calm' }); o.kid.position.set(-2.5, 0, 2); g.add(o.kid);
  // little backpack
  const bp = box(0.75, 0.8, 0.4, '#d62828', 0, 0.25, -0.62, o.kid.userData.inner);
  o.kids2 = crowd(g, 'jp', 'hat', 3, { x0: -6, x1: -3, z0: -10, z1: -3 }, 41, 0.55);
  return o;
}

// ---------------- Classroom ----------------
export function classroom() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#fff8e7', '#f1e6cc') };
  ground(40, 40, '#d7b083', g);
  for (let x = -20; x < 20; x += 1.2) box(0.03, 0.01, 40, '#c49a6c', x, 0.005, 0, g, false);
  box(30, 10, 0.5, '#f4ecd9', 0, 0, -9, g, false);
  box(12, 4, 0.2, '#2f5d48', 0, 3, -8.7, g); box(12.4, 0.2, 0.4, '#a67c52', 0, 2.8, -8.6, g, false);
  box(0.5, 10, 30, '#efe4cc', -11, 0, 0, g, false);
  for (let z = -6; z < 8; z += 5) box(0.2, 3.5, 3.2, '#9ad7ff', -10.7, 3, z, g); // windows
  box(0.5, 10, 30, '#efe4cc', 11, 0, 0, g, false);
  o.desks = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const d = new THREE.Group(); d.position.set(-5.4 + c * 3.6, 0, -4 + r * 3.6); g.add(d); box(2.2, 0.15, 1.5, '#e0a96d', 0, 1.6, 0, d); [[-1, -0.6], [1, -0.6], [-1, 0.6], [1, 0.6]].forEach(([lx, lz]) => cyl(0.06, 0.06, 1.6, '#7d7d7d', lx, 0, lz, d, 6, false)); o.desks.push(d); }
  // cleaning kids with brooms
  o.cleaners = [];
  [[-3.2, 3.6], [0.6, 5.2], [3.6, 3.4], [-1.4, 7.2]].forEach(([x, z], k) => { const b = makeBall('jp', { r: 0.6, acc: 'none', expr: k % 2 ? 'happy' : 'calm' }); b.position.set(x, 0, z); g.add(b);
    const br = new THREE.Group(); br.position.set(0.75, 0, 0.3); b.add(br); cyl(0.05, 0.05, 2, '#c58a4a', 0, 0, 0, br, 6); box(0.8, 0.35, 0.25, '#ffcf56', 0, 0, 0, br); br.rotation.z = -0.35; b.userData.broom = br; o.cleaners.push(b); });
  o.sparkles = []; for (let k = 0; k < 10; k++) { const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.18), new THREE.MeshBasicMaterial({ color: '#fff7a8' })); g.add(s); o.sparkles.push(s); }
  // quake kids (under desks, hooded)
  o.hidden = o.desks.slice(0, 8).map((d, k) => { const b = makeBall('jp', { r: 0.55, acc: 'hood', expr: k % 2 ? 'determined' : 'calm' }); b.position.copy(d.position).add(v3(0, 0, 0.1)); b.visible = false; g.add(b); return b; });
  o.lamp = new THREE.Group(); o.lamp.position.set(0, 9.5, 0); g.add(o.lamp); cyl(0.02, 0.02, 2, '#333', 0, -2, 0, o.lamp, 4, false); cyl(0.9, 0.3, 0.5, '#ffffff', 0, -2.5, 0, o.lamp);
  return o;
}

// ---------------- Suburb road + gas station ----------------
export function suburb() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#58b4ff', '#dff3ff') };
  ground(2000, 2000, '#7cc56a', g);
  box(8, 0.05, 1400, '#3d4048', 0, 0, -600, g, false);
  for (let z = 50; z > -1300; z -= 8) box(0.25, 0.02, 3, '#f5d33a', 0, 0.05, z, g, false);
  for (let x = -300; x <= 300; x += 40) if (Math.abs(x) > 10) box(6, 0.04, 1400, '#45484f', x, 0, -600, g, false);
  for (let z = 40; z > -1300; z -= 60) box(600, 0.04, 6, '#45484f', 0, 0, z, g, false);
  const R = rng(7); const hc = ['#f2c6a0', '#cfe3f2', '#f7e3a1', '#d9c2e8', '#c8e6c9', '#ffd0d0'], rc = ['#8d3b3b', '#4b4b5e', '#6b4226', '#3b5b8d'];
  const houseGeo = new THREE.BoxGeometry(5, 3.2, 5); const roofGeo = new THREE.ConeGeometry(4.3, 2.2, 4);
  // instanced houses for performance
  const pos = []; for (let x = -280; x <= 280; x += 40) for (let z = 30; z > -1280; z -= 60) for (let k = 0; k < 2; k++) for (let s of [-1, 1]) { const hx = x + s * 12 + (k ? 0 : 0), hz = z - 15 - k * 22; if (Math.abs(hx) < 8) continue; pos.push([hx, hz]); }
  const hm = new THREE.InstancedMesh(houseGeo, M('#ffffff'), pos.length), rm = new THREE.InstancedMesh(roofGeo, M('#ffffff'), pos.length);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  pos.forEach(([x, z], k) => { mtx.compose(v3(x, 1.6, z), q, v3(1, 1, 1)); hm.setMatrixAt(k, mtx); hm.setColorAt(k, col.set(hc[k % 6]));
    mtx.compose(v3(x, 4.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 4, 0)), v3(1, 1, 1)); rm.setMatrixAt(k, mtx); rm.setColorAt(k, col.set(rc[k % 4])); });
  g.add(hm, rm);
  for (let z = 20; z > -300; z -= 22) { tree(g, -9, z + R() * 6, 1.1, '#2f9e44'); tree(g, 9, z - 10 + R() * 6, 1.1, '#37b24d'); }
  o.car = car(g, '#e63946', 2, 0, Math.PI);
  o.driver = makeBall('us', { r: 0.55, acc: 'cap', expr: 'happy' }); o.driver.position.set(0, 1.05, 0.2); o.car.add(o.driver);
  // gas station at z=-700 left
  const gs = new THREE.Group(); gs.position.set(-14, 0, -700); g.add(gs); o.gas = gs;
  box(16, 0.3, 10, '#ffffff', 0, 5.2, 0, gs); box(16.1, 0.8, 10.1, '#1d4ed8', 0, 4.5, 0, gs, false);
  [-5, 5].forEach(x => cyl(0.3, 0.3, 4.5, '#ddd', x, 0, 0, gs, 8));
  o.pumps = [-2.5, 2.5].map(x => { const p = new THREE.Group(); p.position.set(x, 0, 0); gs.add(p); box(1, 2.2, 0.8, '#e63946', 0, 0, 0, p); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), new THREE.MeshBasicMaterial({ color: '#57ff8a' })); scr.position.set(0, 1.7, 0.41); p.add(scr); p.userData.scr = scr; return p; });
  box(10, 0.05, 14, '#9aa0a8', 0, 0, 0, gs, false);
  o.gasCar = car(gs, '#3a86ff', 5.5, 2, 0); o.gasKid = makeBall('us', { r: 0.55, acc: 'cap', expr: 'neutral' }); o.gasKid.position.set(0, 1.05, 0.2); o.gasCar.add(o.gasKid);
  return o;
}

// ---------------- Night city + grid ----------------
export function nightCity() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#050818', '#1c2350', '#0b1030') };
  ground(800, 800, '#141826', g);
  o.blds = []; const R = rng(13);
  for (let x = -60; x <= 60; x += 10) for (let z = -30; z > -120; z -= 12) { if (R() < 0.15) continue; const h = 10 + R() * 40; const b = building(g, x + R() * 2, z, 7, h, 7, '#333', Math.floor(R() * 999), true); o.blds.push(b); }
  // transmission towers + wires
  o.towers = [];
  for (let k = 0; k < 6; k++) { const t = new THREE.Group(); t.position.set(-30 + k * 12, 0, -10 - k * 0.5); g.add(t); const leg = cyl(0.2, 1.4, 14, '#8a94a8', 0, 0, 0, t, 4); box(6, 0.3, 0.3, '#8a94a8', 0, 11, 0, t); box(4, 0.3, 0.3, '#8a94a8', 0, 13, 0, t); o.towers.push(t); }
  for (let k = 0; k < 5; k++) [11, 13].forEach(wy => { const a = o.towers[k].position, b = o.towers[k + 1].position; const len = a.distanceTo(b); const w = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, len, 4), new THREE.MeshBasicMaterial({ color: '#3a4058' })); w.position.set((a.x + b.x) / 2, wy, (a.z + b.z) / 2); w.rotation.z = Math.PI / 2; g.add(w); });
  o.sparks = makePoof(g, 18, '#9ff3ff', 77);
  o.moon = sph(6, new THREE.MeshBasicMaterial({ color: '#fff7d1' }), 40, 70, -200, g, false);
  o.kid = makeBall('us', { r: 1.0, acc: 'cap', expr: 'worried' }); o.kid.position.set(2, 0, 15); g.add(o.kid);
  return o;
}

// ---------------- Ocean (imports) ----------------
export function ocean() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#4aa8ff', '#e6f6ff') };
  const wg = new THREE.PlaneGeometry(1200, 1200, 60, 60).rotateX(-Math.PI / 2);
  o.water = new THREE.Mesh(wg, M('#1f7fd1')); g.add(o.water); o.wbase = wg.attributes.position.array.slice();
  // island with Fuji
  const isl = new THREE.Group(); isl.position.set(-40, 0, -180); g.add(isl);
  const land = cyl(70, 80, 3, '#5fb45f', 0, -1.5, 0, isl, 40); const fuji = new THREE.Mesh(new THREE.ConeGeometry(45, 34, 40), M('#5d7fb5')); fuji.position.y = 17 + 1.5; isl.add(fuji);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(15, 11, 40), M('#ffffff')); cap.position.y = 30.5 + 1.5; isl.add(cap);
  for (let k = 0; k < 10; k++) box(4, 6 + k % 4 * 3, 4, '#e8e4dc', 20 + (k % 5) * 6, 0, 30 + Math.floor(k / 5) * 7, isl);
  // tanker
  o.tanker = new THREE.Group(); g.add(o.tanker);
  box(8, 3.5, 34, '#b23a48', 0, -1.5, 0, o.tanker); box(8, 0.5, 34, '#1f1f1f', 0, 1.9, 0, o.tanker, false);
  box(6.6, 5, 5, '#f2f2f2', 0, 2.3, 12, o.tanker); box(7, 0.6, 6, '#ff6b35', 0, 7.3, 12, o.tanker);
  for (let z = -12; z < 8; z += 5) { const t = cyl(1.8, 1.8, 1.4, '#e5e5e5', 0, 2.3, z, o.tanker, 16); }
  // container ship
  o.cargo = new THREE.Group(); g.add(o.cargo); o.cargo.visible = false;
  box(9, 3.5, 40, '#24324a', 0, -1.5, 0, o.cargo); box(7, 6, 5, '#f2f2f2', 0, 2, 16, o.cargo);
  const cc = ['#e63946', '#2a9d8f', '#f4a261', '#457b9d', '#e9c46a', '#8ab17d']; const R = rng(17);
  for (let x = -3; x <= 3; x += 2) for (let z = -16; z < 12; z += 3.2) for (let y = 0; y < 2 + Math.floor(R() * 2); y++) box(1.9, 1.3, 3.0, cc[Math.floor(R() * 6)], x, 2 + y * 1.35, z, o.cargo, false);
  o.captain = makeBall('jp', { r: 0.7, acc: 'hat', expr: 'worried' }); o.captain.position.set(0, 7.9, 12); o.tanker.add(o.captain);
  return o;
}

// ---------------- US energy landscape ----------------
export function energy() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#ffb36b', '#ffe9c7', '#ffd29a') };
  ground(1000, 1000, '#d9b779', g);
  for (let k = 0; k < 8; k++) { const h = new THREE.Mesh(new THREE.SphereGeometry(40 + k * 5, 20, 10), M(k % 2 ? '#c9a96a' : '#bf9b5e')); h.position.set(-200 + k * 60, -30, -260 - (k % 3) * 30); g.add(h); }
  o.jacks = [];
  [[-6, -6], [-12, -16], [-4, -22]].forEach(([x, z]) => { const j = new THREE.Group(); j.position.set(x, 0, z); g.add(j); box(1.2, 0.5, 4, '#555', 0, 0, 0, j); box(0.5, 3, 0.5, '#444', 0, 0, 0, j);
    const beam = new THREE.Group(); beam.position.y = 3.2; j.add(beam); box(0.45, 0.45, 5, '#f2a900', 0, -0.22, 0.4, beam); box(0.6, 1.4, 0.8, '#333', 0, -1.2, 2.9, beam); j.userData.beam = beam; o.jacks.push(j); });
  o.turbines = [];
  for (let k = 0; k < 6; k++) { const t = new THREE.Group(); t.position.set(6 + k * 9, 0, -20 - k * 12); g.add(t); cyl(0.3, 0.6, 18, '#f5f5f5', 0, 0, 0, t, 12); const hub = new THREE.Group(); hub.position.set(0, 18, 0.7); t.add(hub); sph(0.6, '#f5f5f5', 0, 0, 0, hub);
    for (let b = 0; b < 3; b++) { const bl = new THREE.Group(); bl.rotation.z = b * Math.PI * 2 / 3; hub.add(bl); box(0.5, 7, 0.15, '#ffffff', 0, 0.3, 0, bl); } t.userData.hub = hub; o.turbines.push(t); }
  for (let x = -14; x <= -2; x += 3) for (let z = 6; z > -2; z -= 2.6) { const p = box(2.6, 0.12, 1.6, '#1d3d8f', x, 0.9, z, g); p.rotation.x = -0.5; cyl(0.06, 0.06, 0.9, '#888', x, 0, z, g, 6, false); }
  o.kid = makeBall('us', { r: 0.8, acc: 'cap', expr: 'happy' }); o.kid.position.set(1.2, 0, 7); g.add(o.kid);
  return o;
}

// ---------------- Vending machines ----------------
export function vending() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#2b2a6e', '#ff9e7a', '#7b4fa8') };
  ground(200, 200, '#7d7f88', g);
  box(40, 10, 1, '#d9d2c5', 0, 0, -3, g, false);
  const cc = ['#e63946', '#2a9d8f', '#f4a261', '#457b9d', '#e9c46a', '#06d6a0', '#ff8fab'];
  o.machines = [];
  for (let k = 0; k < 5; k++) {
    const c = canvas(256, 512), x = c.getContext('2d'); x.fillStyle = '#f6f6f6'; x.fillRect(0, 0, 256, 512); x.fillStyle = '#cfe9ff'; x.fillRect(16, 16, 224, 300);
    for (let r = 0; r < 4; r++) for (let q = 0; q < 6; q++) { x.fillStyle = cc[(r * 6 + q + k) % 7]; x.fillRect(26 + q * 36, 30 + r * 72, 24, 50); x.fillStyle = '#fff'; x.fillRect(29 + q * 36, 40 + r * 72, 18, 8); }
    x.fillStyle = '#222'; x.fillRect(30, 400, 196, 60); x.fillStyle = '#ff3b3b'; x.fillRect(200, 340, 30, 30);
    const t = tex(c);
    const mat = new THREE.MeshToonMaterial({ map: t, gradientMap: M('#fff').gradientMap, emissive: new THREE.Color('#ffffff'), emissiveMap: t, emissiveIntensity: 0.55 });
    const m = new THREE.Group(); m.position.set(-6 + k * 3, 0, -1.5); g.add(m);
    const body = box(2.4, 4.4, 1.6, mat, 0, 0, 0, m);
    body.material = [M(cc[(k + 3) % 7]), M(cc[(k + 3) % 7]), M(cc[(k + 3) % 7]), M(cc[(k + 3) % 7]), mat, M(cc[(k + 3) % 7])];
    m.userData.mat = mat; o.machines.push(m);
  }
  o.kid = makeBall('jp', { r: 0.7, acc: 'hat', expr: 'happy' }); o.kid.position.set(0, 0, 2); g.add(o.kid);
  o.can = cyl(0.2, 0.2, 0.5, '#e63946', 0, 0, 0, g, 12); o.can.visible = false;
  return o;
}

// ---------------- Farm ----------------
export function farm() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#4fb0ff', '#e7f7ff') };
  ground(3000, 3000, '#7cc04f', g, -0.02);
  const fc = ['#e9c46a', '#8ab17d', '#a7c957', '#d4a373', '#6a994e', '#f2cc8f'];
  for (let i = -8; i <= 8; i++) for (let j = -14; j <= 2; j++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(38, 38).rotateX(-Math.PI / 2), M(fc[(i * 7 + j * 13 + 400) % 6])); f.position.set(i * 40, 0, j * 40); g.add(f); }
  // corn rows near origin
  const cg = new THREE.ConeGeometry(0.35, 2.2, 5); const pos = []; for (let x = 6; x < 40; x += 1.6) for (let z = 10; z > -40; z -= 1.2) pos.push([x, z]);
  const im = new THREE.InstancedMesh(cg, M('#3f9b3a'), pos.length); const mt = new THREE.Matrix4(); pos.forEach(([x, z], k) => { mt.makeTranslation(x, 1.1, z); im.setMatrixAt(k, mt); }); g.add(im);
  // barns + silos dotting the land
  const barn = (x, z, s = 1) => { const b = new THREE.Group(); b.position.set(x, 0, z); b.scale.setScalar(s); g.add(b); box(8, 5, 10, '#b22222', 0, 0, 0, b); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 6.2, 3.2, 4, 1), M('#5a1a1a')); r.rotation.y = Math.PI / 4; r.scale.set(1, 1, 1.4); r.position.y = 6.6; b.add(r); box(3, 3.5, 0.2, '#ffffff', 0, 0, 5.05, b, false); cyl(1.6, 1.6, 9, '#c9ccd1', 7, 0, 0, b, 16); sph(1.6, '#c9ccd1', 7, 9, 0, b); };
  barn(-10, -14); [[-120, -200], [80, -300], [200, -120], [-220, -420], [10, -520], [300, -480], [-330, -150]].forEach(([x, z]) => barn(x, z, 1.3));
  // tractor
  o.tractor = new THREE.Group(); g.add(o.tractor);
  box(2, 1.4, 3.4, '#2f9e44', 0, 0.9, 0, o.tractor); [[-0.8, -1.3], [0.8, -1.3], [-0.8, 0.1], [0.8, 0.1]].forEach(([x, z]) => cyl(0.06, 0.06, 2.2, '#222', x, 2.3, z, o.tractor, 6, false)); box(1.9, 0.15, 1.7, '#2f9e44', 0, 4.5, -0.6, o.tractor); box(1.2, 0.3, 1.0, '#333', 0, 2.3, -0.6, o.tractor);
  cyl(0.12, 0.12, 1.4, '#333', 0.5, 2.3, 1.1, o.tractor, 8);
  [[-1.2, -0.9, 1.1], [1.2, -0.9, 1.1], [-1.1, 1.2, 0.6], [1.1, 1.2, 0.6]].forEach(([x, z, r]) => { const w = cyl(r, r, 0.6, '#1a1a1a', x, r, z, o.tractor, 18); w.rotation.z = Math.PI / 2; w.position.y = r; const hub = cyl(r * 0.5, r * 0.5, 0.62, '#ffd23f', x, r, z, o.tractor, 12, false); hub.rotation.z = Math.PI / 2; hub.position.y = r; });
  blob(2.5, o.tractor);
  o.farmer = makeBall('us', { r: 0.6, acc: 'cap', expr: 'smug' }); o.farmer.position.set(0, 2.6, -0.6); o.tractor.add(o.farmer);
  // pile of crates + barrels for finale
  o.pile = new THREE.Group(); o.pile.position.set(-4, 0, 8); g.add(o.pile); o.pile.visible = false;
  const R = rng(21);
  for (let y = 0; y < 4; y++) for (let k = 0; k < 5 - y; k++) { const isBarrel = (k + y) % 3 === 0; if (isBarrel) cyl(0.7, 0.7, 1.7, '#1d4ed8', (k - (4 - y) / 2) * 1.7, y * 1.7, 0, o.pile, 16); else box(1.6, 1.6, 1.6, ['#c98b4f', '#e9c46a', '#a7c957'][k % 3], (k - (4 - y) / 2) * 1.7, y * 1.7, 0, o.pile); }
  o.king = makeBall('us', { r: 0.9, acc: 'cap', expr: 'smug' }); o.king.position.set(0, 6.8, 0); o.pile.add(o.king);
  return o;
}
