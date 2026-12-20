import { THREE, M, box, cyl, sph, addOutline, makeBall, makePoof, gradientBG, rng, canvas, tex, blob, v3, GRAD, decalMat, wavingFlag, labelTex } from './lib.js';
import { car, blackCab, doubleDecker, traffic, peds, birds, clouds, blinker } from './life.js';

const plane = (w, d, mat, x, y, z, parent) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat); m.position.set(x, y, z); parent.add(m); return m; };
const solid = (o, m) => { o.solids.push(m); return m; };

function facadeTex(base, seed, { floors = 4, cols = 3, shop = false, frame = '#ffffff', glass = '#3d5266' } = {}) {
  const c = canvas(256, 512), x = c.getContext('2d'); const R = rng(seed);
  x.fillStyle = base; x.fillRect(0, 0, 256, 512);
  if (base === '#9c4a3a' || base === '#8e4536') { x.fillStyle = 'rgba(0,0,0,0.08)'; for (let r = 0; r < 64; r++) for (let q = 0; q < 8; q++) x.fillRect(q * 32 + (r % 2) * 16, r * 8, 30, 1); }
  const fh = 512 / floors;
  for (let f = 0; f < floors; f++) for (let q = 0; q < cols; q++) {
    if (shop && f === floors - 1) continue;
    const wx = 256 / cols * q + 256 / cols * 0.2, ww = 256 / cols * 0.6, wy = f * fh + fh * 0.18, wh = fh * 0.62;
    x.fillStyle = frame; x.fillRect(wx - 5, wy - 5, ww + 10, wh + 10); x.fillStyle = glass; x.fillRect(wx, wy, ww, wh);
    x.fillStyle = frame; x.fillRect(wx + ww / 2 - 2, wy, 4, wh); x.fillRect(wx, wy + wh / 2 - 2, ww, 4);
    if (R() < 0.3) { x.fillStyle = '#ffd98a'; x.fillRect(wx + 2, wy + 2, ww / 2 - 5, wh / 2 - 5); }
  }
  if (shop) { const sc = ['#1d6b45', '#7a1f2b', '#1f3c88', '#333'][Math.floor(R() * 4)]; x.fillStyle = sc; x.fillRect(0, 512 - fh, 256, fh); x.fillStyle = '#cfe6f5'; x.fillRect(20, 512 - fh * 0.7, 216, fh * 0.62); x.fillStyle = '#f5d76e'; x.font = '900 34px Inter'; x.textAlign = 'center'; x.fillText(['CAFÉ', 'NEWSAGENT', 'BAKERY', 'CHEMIST', 'FISH & CHIPS', 'BOOKS'][Math.floor(R() * 6)], 128, 512 - fh * 0.78); }
  return tex(c);
}

// ================= LONDON STREET =================
export function london() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#8fb8de', '#e6eef5', '#c3d6e8'), life: [], actors: [], solids: [] };
  plane(600, 600, M('#8b9097'), 0, -0.05, 0, g);                       // ground far
  plane(12, 260, M('#3b3e45'), 0, 0, -70, g);                          // road
  // pavements (raised boxes, not coplanar)
  [-1, 1].forEach(s => { const p = box(5.5, 0.18, 260, '#b7b2a8', s * 8.75, 0, -70, g, false); const kerb = box(0.3, 0.2, 260, '#d8d4cc', s * 6.1, 0, -70, g, false); });
  // road markings: decals with polygonOffset at distinct heights
  const white = decalMat('#f4f4f4'), yellow = decalMat('#f2c200');
  for (let z = 50; z > -190; z -= 6) if (z < -10 || z > 6) plane(0.18, 3, white, 0, 0.012, z, g);
  [-1, 1].forEach(s => { plane(0.12, 240, yellow, s * 5.55, 0.014, -70, g); plane(0.12, 240, yellow, s * 5.3, 0.014, -70, g); }); // double yellow lines
  // zebra crossing at z = -2
  for (let k = -5; k <= 5; k++) plane(0.75, 4, decalMat(k % 2 ? '#141414' : '#f6f6f6', null, -6), k * 1.1, 0.02, -2, g);
  plane(12, 4.2, decalMat('#202226', null, -5), 0, 0.016, -2, g);
  // zigzag lines
  [-1, 1].forEach(sd => [-1, 1].forEach(side => { for (let k = 0; k < 8; k++) { const zz = -2 + sd * (3 + k * 1.2); const m = plane(0.12, 1.3, white, side * 5.0 + (k % 2 ? 0.25 : -0.25), 0.018, zz, g); m.rotation.y = k % 2 ? 0.4 : -0.4; } }));
  // LOOK RIGHT decal
  const lr = (() => { const c = canvas(512, 128), x = c.getContext('2d'); x.fillStyle = '#f4f4f4'; x.font = '900 92px Inter'; x.textAlign = 'center'; x.fillText('LOOK RIGHT →', 256, 98); return tex(c); })();
  const lrm = plane(4, 1, decalMat('#ffffff', lr, -8), -2.9, 0.022, 0.6, g);
  const lr2 = plane(4, 1, decalMat('#ffffff', lr, -8), 2.9, 0.022, -4.6, g); lr2.rotation.y = Math.PI;
  // Belisha beacons
  o.beacons = [];
  [[-6.5, 0.6], [6.5, -4.6], [-6.5, -4.6], [6.5, 0.6]].forEach(([x, z], k) => {
    const pole = new THREE.Group(); pole.position.set(x, 0.18, z); g.add(pole);
    for (let i = 0; i < 6; i++) cyl(0.09, 0.09, 0.5, i % 2 ? '#111' : '#f4f4f4', 0, i * 0.5, 0, pole, 10, false);
    const globe = sph(0.32, new THREE.MeshBasicMaterial({ color: '#ff9a1f' }), 0, 3.25, 0, pole, true);
    o.life.push(blinker(globe, 1.0, '#ffa31a', '#7a4410', k % 2 ? 0 : 0.5)); solid(o, pole);
  });
  // terraced houses both sides
  const bases = ['#9c4a3a', '#efe6d2', '#f4f1ea', '#d9c9a8', '#8e4536', '#e9d7c9', '#c8d6c4', '#f3e3b0'];
  let i = 0;
  [-1, 1].forEach(s => {
    for (let z = 22; z > -150; z -= 6) {
      const h = 11 + (i % 3) * 1.2; const base = bases[(i * 5 + (s > 0 ? 3 : 0)) % bases.length];
      const ft = facadeTex(base, 100 + i, { floors: 4, cols: 3, shop: i % 3 === 0 });
      const mats = [M(base), M(base), M(base), M(base), M(base), M(base)];
      const face = new THREE.MeshToonMaterial({ map: ft, gradientMap: GRAD });
      if (s < 0) mats[0] = face; else mats[1] = face;
      const hb = box(8, h, 6, mats, s * 15.5, 0, z, g); solid(o, hb);
      // parapet + chimney stacks with pots
      box(8.2, 0.5, 6.2, '#e9e4da', s * 15.5, h, z, g, true);
      const ch = box(1.0, 1.6, 2.6, base === '#9c4a3a' || base === '#8e4536' ? '#8a3f31' : '#b98b6f', s * 16.5, h + 0.5, z - 2.5, g);
      [-0.8, 0, 0.8].forEach(dz => cyl(0.18, 0.22, 0.6, '#c2603f', s * 16.5, h + 2.1, z - 2.5 + dz, g, 10, false));
      // black door + steps + railings
      if (i % 3 !== 0) { box(0.1, 2.4, 1.3, '#121212', s * 11.48, 0.18, z + 1.6, g, false); box(1.2, 0.3, 1.8, '#d7d2c8', s * 11.0, 0.18, z + 1.6, g, false);
        for (let k = 0; k < 7; k++) cyl(0.035, 0.035, 1.1, '#111', s * 10.55, 0.18, z - 2.4 + k * 0.45, g, 5, false); }
      else { // shop awning
        const aw = box(1.4, 0.12, 5.4, ['#1d6b45', '#7a1f2b', '#1f3c88'][i % 3], s * 10.8, 3.4, z, g); aw.rotation.z = s * 0.25; }
      i++;
    }
  });
  // lamp posts (kerb), phone box, pillar box, bus stop, bin
  for (let z = 14; z > -120; z -= 14) [-1, 1].forEach(s => { const lp = new THREE.Group(); lp.position.set(s * 6.5, 0.18, z + (s > 0 ? 7 : 0)); g.add(lp); cyl(0.09, 0.12, 5.2, '#141414', 0, 0, 0, lp, 8); box(0.9, 0.08, 0.08, '#141414', -s * 0.4, 5.1, 0, lp, false); const l = sph(0.26, new THREE.MeshBasicMaterial({ color: '#fff3c4' }), -s * 0.8, 4.95, 0, lp, false); solid(o, lp); });
  const phone = new THREE.Group(); phone.position.set(10.4, 0.18, -12); g.add(phone);
  box(1.2, 2.6, 1.2, '#d0141c', 0, 0, 0, phone); box(1.28, 0.3, 1.28, '#d0141c', 0, 2.6, 0, phone); const dome = sph(0.5, '#d0141c', 0, 2.95, 0, phone); dome.scale.set(1.25, 0.5, 1.25);
  [[0, 0.61, 0], [0, -0.61, Math.PI], [0.61, 0, Math.PI / 2], [-0.61, 0, -Math.PI / 2]].forEach(([dx, dz, ry]) => { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.6), new THREE.MeshBasicMaterial({ map: (() => { const c = canvas(64, 128), x = c.getContext('2d'); x.fillStyle = '#d0141c'; x.fillRect(0, 0, 64, 128); x.fillStyle = '#bcd9ea'; for (let r = 0; r < 6; r++) for (let q = 0; q < 3; q++) x.fillRect(4 + q * 20, 4 + r * 20, 16, 16); return tex(c); })() })); w.position.set(dx, 1.35, dz); w.rotation.y = ry; phone.add(w); });
  const tl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshBasicMaterial({ map: labelTex('TELEPHONE', { w: 256, h: 64, bg: '#111', fg: '#fff', font: '900 40px Inter' }) })); tl.position.set(-0.645, 2.45, 0); tl.rotation.y = -Math.PI / 2; phone.add(tl);
  solid(o, phone);
  const pillar = new THREE.Group(); pillar.position.set(-10.4, 0.18, -9); g.add(pillar); cyl(0.38, 0.4, 1.5, '#d0141c', 0, 0, 0, pillar, 16); const pd = sph(0.4, '#d0141c', 0, 1.5, 0, pillar); pd.scale.y = 0.6; box(0.4, 0.06, 0.06, '#111', 0, 1.1, 0.38, pillar, false); solid(o, pillar);
  const bin = cyl(0.3, 0.26, 0.9, '#1f3b2a', -10.6, 0.18, 5, g, 12); solid(o, bin);
  // bunting across the street
  o.bunting = [];
  [-26, -52].forEach(z => { const cols = ['#C8102E', '#ffffff', '#012169']; for (let k = 0; k < 22; k++) { const x = -10 + k * (20 / 21); const sag = 9 - Math.sin((k / 21) * Math.PI) * 1.5; const tri = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.6, 3), new THREE.MeshBasicMaterial({ color: cols[k % 3] })); tri.rotation.x = Math.PI; tri.position.set(x, sag - 0.35, z); g.add(tri); o.bunting.push(tri); } });
  o.life.push(t => o.bunting.forEach((b, k) => { b.rotation.z = Math.sin(t * 3 + k * 0.7) * 0.25; }));
  // Union Jacks on poles from buildings
  o.flags = [];
  [[-11.4, -18], [11.4, -36], [-11.4, -60]].forEach(([x, z]) => { const pole = box(0.08, 0.08, 2.4, '#ddd', x + (x < 0 ? 1.1 : -1.1), 7.5, z, g, false); pole.rotation.y = 0; const f = wavingFlag('uk', 2.2, 1.2); f.position.set(x + (x < 0 ? 1.2 : -1.2), 7.0, z); f.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2; g.add(f); o.flags.push(f); });
  o.life.push(t => o.flags.forEach(f => f.userData.wave(t)));
  // Clock tower (Elizabeth-Tower style) + Parliament + big wheel
  const ct = new THREE.Group(); ct.position.set(-6, 0, -200); g.add(ct);
  box(9, 62, 9, '#d6bd82', 0, 0, 0, ct); box(10, 9, 10, '#cdb378', 0, 62, 0, ct);
  const clock = (() => { const c = canvas(256, 256), x = c.getContext('2d'); x.fillStyle = '#cdb378'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#fffbe8'; x.beginPath(); x.arc(128, 128, 110, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = '#1b1b1b'; x.stroke(); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; x.fillStyle = '#1b1b1b'; x.fillRect(128 + Math.cos(a) * 92 - 4, 128 + Math.sin(a) * 92 - 4, 8, 8); } x.lineWidth = 10; x.beginPath(); x.moveTo(128, 128); x.lineTo(128, 50); x.stroke(); x.lineWidth = 12; x.beginPath(); x.moveTo(128, 128); x.lineTo(180, 128); x.stroke(); return tex(c); })();
  [[0, 5.06, 0], [0, -5.06, Math.PI], [5.06, 0, Math.PI / 2], [-5.06, 0, -Math.PI / 2]].forEach(([dx, dz, ry]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ map: clock })); p.position.set(dx, 66.5, dz); p.rotation.y = ry; ct.add(p); });
  box(8, 7, 8, '#cdb378', 0, 71, 0, ct); const spire = new THREE.Mesh(new THREE.ConeGeometry(6, 16, 4), M('#3f4a45')); spire.rotation.y = Math.PI / 4; spire.position.y = 86; ct.add(spire); addOutline(spire, 0.1);
  for (let k = 0; k < 4; k++) { const pin = new THREE.Mesh(new THREE.ConeGeometry(0.8, 5, 4), M('#d6bd82')); pin.position.set(k % 2 ? 4.5 : -4.5, 80, k < 2 ? 4.5 : -4.5); ct.add(pin); }
  const parl = new THREE.Group(); parl.position.set(-50, 0, -205); g.add(parl); box(80, 22, 14, '#d2b97f', 0, 0, 0, parl); for (let k = 0; k < 20; k++) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.7, 6, 4), M('#c9ae72')); p.position.set(-38 + k * 4, 25, 7); parl.add(p); }
  const wheel = new THREE.Group(); wheel.position.set(45, 34, -230); g.add(wheel); const rim = new THREE.Mesh(new THREE.TorusGeometry(30, 0.6, 8, 64), M('#e8eef2')); wheel.add(rim);
  for (let k = 0; k < 16; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.2, 30, 0.2), M('#cfd8de')); sp.rotation.z = k * Math.PI / 8; sp.position.set(Math.sin(-k * Math.PI / 8) * 15, Math.cos(k * Math.PI / 8) * 15, 0); wheel.add(sp); }
  o.pods = []; for (let k = 0; k < 24; k++) { const pod = sph(0.9, '#bfe3f5', 0, 0, 0, g, false); pod.scale.set(1.3, 0.9, 1.3); o.pods.push(pod); }
  box(3, 34, 3, '#e8eef2', 45, 0, -232, g, false);
  o.life.push(t => { wheel.rotation.z = t * 0.03; o.pods.forEach((p, k) => { const a = k * Math.PI * 2 / 24 + t * 0.03; p.position.set(45 + Math.sin(-a) * 30, 34 + Math.cos(a) * 30 - 1, -229); }); });
  // traffic (drive on the LEFT): heading -z at x=-3, heading +z at x=+3
  const lanes = [
    { x: -3, dir: -1, speed: 7, z0: -170, z1: 40, vehicles: [doubleDecker(), blackCab(), car('#f2f2f2'), blackCab(), doubleDecker(), car('#2b6cb0')] },
    { x: 3, dir: 1, speed: 6, z0: -170, z1: 40, off: 13, vehicles: [blackCab(), doubleDecker(), car('#c0392b'), blackCab(), car('#e1e1e1'), doubleDecker()] },
  ];
  o.lanes = lanes; o.trafficFn = traffic(g, lanes, o.actors); o.life.push(t => o.trafficFn(t));
  // pedestrians on pavements (2 directions per side, separated by 1.3 units)
  const youngUK = ['beanie', 'headphones', 'none', 'beanie'];
  o.pedPaths = [
    { kind: 'uk', y: 0.18, x: -7.6, dir: -1, speed: 1.4, z0: -60, z1: 20, n: 9, accs: youngUK },
    { kind: 'uk', y: 0.18, x: -8.95, dir: 1, speed: 1.2, z0: -60, z1: 20, n: 8, accs: youngUK, off: 3 },
    { kind: 'uk', y: 0.18, x: 7.6, dir: 1, speed: 1.3, z0: -60, z1: 20, n: 8, accs: youngUK },
    { kind: 'uk', y: 0.18, x: 8.95, dir: -1, speed: 1.5, z0: -60, z1: 20, n: 9, accs: youngUK, off: 5 },
  ];
  o.pedFn = peds(g, o.pedPaths, o.actors, 31); o.life.push(t => o.pedFn(t));
  // over-30s who will vanish (walking among them, on their own lanes)
  o.old = []; o.poofs = [];
  [[-10.4, 2], [-10.4, -6], [10.4, -3], [10.4, 6], [-10.4, 9]].forEach(([x, z], k) => { const b = makeBall('uk', { r: 0.75, acc: 'adult', expr: 'calm' }); b.position.set(x, 0.18, z); b.rotation.y = x < 0 ? 0.6 : -0.6; g.add(b); o.old.push(b); o.actors.push(b); const pf = makePoof(g, 14, '#ffffff', 600 + k); pf.position.set(x, 1, z); o.poofs.push(pf); });
  // pavement raise for peds
  o.pedPaths.forEach(P => P.balls.forEach(b => b.userData.lift = 0.18));
  o.life.push(birds(g, 9, v3(0, 0, -30), 14, 16, 7)); o.life.push(clouds(g, 8, { x0: -150, x1: 150, y: 70, z0: -260, z1: -120 }, 6));
  // pigeons on pavement
  o.pigeons = []; for (let k = 0; k < 4; k++) { const p = new THREE.Group(); p.position.set(9.9 + (k % 2) * 0.5, 0.18, 12 + k * 0.9); const bd = sph(0.18, '#7c8691', 0, 0.2, 0, p, false); bd.scale.set(1, 0.9, 1.4); sph(0.1, '#5e6a75', 0, 0.36, 0.2, p, false); g.add(p); o.pigeons.push(p); }
  o.life.push(t => o.pigeons.forEach((p, k) => { p.rotation.x = Math.max(0, Math.sin(t * 4 + k * 1.7)) * 0.5; }));
  // hero spot ball (kept outside ped lanes)
  o.hero = makeBall('uk', { r: 0.8, acc: 'beanie', expr: 'surprised' }); o.hero.position.set(10.4, 0.18, 3); g.add(o.hero); o.actors.push(o.hero);
  return o;
}

// ================= UK COUNTRYSIDE + TRAIN =================
export function countryside() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#7fb8e6', '#e8f2f8', '#bcd7ec'), life: [], actors: [], solids: [] };
  plane(2000, 2000, M('#79b85a'), 0, -0.02, 0, g);
  const fc = ['#86c35f', '#9ccc6a', '#6faf4c', '#b5d47c', '#e3cf72'];
  for (let i = -6; i <= 6; i++) for (let j = -8; j <= 1; j++) { if (j === 0) continue; plane(28, 28, M(fc[(i * 3 + j * 7 + 99) % 5]), i * 30, 0.005 + ((i + j) % 2) * 0.004, j * 30, g); }
  // hedgerows
  for (let i = -6; i <= 7; i++) box(0.9, 1.1, 280, '#3f7d33', i * 30 - 15, 0, -105, g, false);
  for (let j = -8; j <= 1; j++) box(400, 1.1, 0.9, '#3f7d33', 0, 0, j * 30 - 15, g, false);
  // rolling hills far
  for (let k = 0; k < 10; k++) { const h = new THREE.Mesh(new THREE.SphereGeometry(60 + k * 8, 24, 12), M(k % 2 ? '#6aa84f' : '#7bb661')); h.position.set(-300 + k * 70, -45, -330 - (k % 3) * 40); g.add(h); }
  // railway embankment along x at z = 0
  box(900, 0.6, 7, '#9b8b74', 0, 0, 0, g, false);
  [-0.8, 0.8].forEach(dz => box(900, 0.15, 0.12, '#8a8a8a', 0, 0.6, dz, g, false));
  for (let x = -440; x < 440; x += 1.4) box(0.3, 0.08, 2.4, '#5b4636', x, 0.6, 0, g, false);
  // train: British intercity style with yellow nose
  o.train = new THREE.Group(); g.add(o.train);
  for (let c = 0; c < 5; c++) { const car = new THREE.Group(); car.position.x = -c * 15.5; o.train.add(car); box(15, 3.2, 3, '#f4f4f6', 0, 1.0, 0, car); box(15.02, 0.9, 3.02, '#1f3f8f', 0, 2.1, 0, car, false); box(15.04, 0.25, 3.04, '#e8212e', 0, 1.4, 0, car, false); }
  const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 1.55, 3.6, 4, 1), M('#ffd400')); nose.rotation.z = -Math.PI / 2; nose.rotation.x = Math.PI / 4; nose.position.set(9.2, 2.4, 0); nose.scale.set(1, 1, 1); addOutline(nose, 0.05); o.train.add(nose);
  box(1.6, 1.4, 2.4, '#1b1b1b', 8.6, 3.0, 0, o.train, false);
  o.train.position.y = 0.6; o.actors.push(o.train);
  // village: cottages with chimneys + church spire
  const cottage = (x, z, col) => { const c = new THREE.Group(); c.position.set(x, 0, z); g.add(c); box(6, 3.5, 4.5, col, 0, 0, 0, c); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 3.9, 2.4, 4), M('#6b4b3a')); r.rotation.y = Math.PI / 4; r.scale.set(1.15, 1, 0.8); r.position.y = 4.7; c.add(r); box(0.6, 1.6, 0.6, '#8a5a44', 2, 4.4, 0, c); o.solids.push(c); };
  [[-40, -40, '#efe2c2'], [-30, -46, '#f4ecd8'], [-22, -38, '#e7d3ad'], [20, -55, '#efe2c2'], [32, -48, '#f4ecd8'], [-60, -70, '#e7d3ad']].forEach(([x, z, c]) => cottage(x, z, c));
  const ch = new THREE.Group(); ch.position.set(-10, 0, -70); g.add(ch); box(6, 7, 14, '#b8ad97', 0, 0, 0, ch); box(4, 12, 4, '#b0a58f', 0, 0, 8, ch); const sp = new THREE.Mesh(new THREE.ConeGeometry(2.8, 9, 4), M('#7d7566')); sp.position.set(0, 16.5, 8); sp.rotation.y = Math.PI / 4; ch.add(sp);
  // sheep grazing (spaced on a grid, never overlap)
  o.sheep = [];
  for (let k = 0; k < 10; k++) { const s = new THREE.Group(); s.position.set(-30 + (k % 5) * 7 + Math.floor(k / 5) * 3, 0, 9 + Math.floor(k / 5) * 5); const body = sph(0.9, '#f6f3ea', 0, 1.0, 0, s); body.scale.set(1.3, 0.9, 0.9); const hd = sph(0.4, '#222', 1.1, 1.1, 0, s); [[-0.5, -0.4], [-0.5, 0.4], [0.5, -0.4], [0.5, 0.4]].forEach(([lx, lz]) => cyl(0.08, 0.08, 0.6, '#222', lx, 0, lz, s, 6, false)); s.rotation.y = k * 1.3; s.userData.hd = hd; g.add(s); o.sheep.push(s); o.actors.push(s); }
  o.life.push(t => o.sheep.forEach((s, k) => { s.userData.hd.position.y = 1.1 - Math.max(0, Math.sin(t * 1.5 + k)) * 0.5; }));
  // trees
  const R = rng(5); for (let k = 0; k < 40; k++) { const x = (R() - 0.5) * 300, z = -20 - R() * 200; if (Math.abs(z) < 8) continue; cyl(0.3, 0.4, 2.5, '#6b4a2b', x, 0, z, g, 8, false); sph(2.2, k % 2 ? '#3f8a3a' : '#4f9a43', x, 4, z, g); }
  o.life.push(birds(g, 7, v3(-10, 0, -30), 20, 18, 9)); o.life.push(clouds(g, 10, { x0: -300, x1: 300, y: 50, z0: -300, z1: -80 }, 11));
  o.kid = makeBall('uk', { r: 0.8, acc: 'headphones', expr: 'happy' }); o.kid.position.set(-2, 3.0, 0); o.train.add(o.kid); o.kid.visible = false;
  return o;
}

// ================= UK COAST: energy imports + offshore wind =================
export function coastUK() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#7fb2dd', '#e2edf5', '#b7cfe4'), life: [], actors: [], solids: [] };
  const wg = new THREE.PlaneGeometry(1200, 1200, 70, 70).rotateX(-Math.PI / 2);
  o.water = new THREE.Mesh(wg, M('#2e6fa8')); g.add(o.water); o.wbase = wg.attributes.position.array.slice();
  o.life.push(t => { const p = o.water.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = o.wbase[i * 3], z = o.wbase[i * 3 + 2]; p.setY(i, Math.sin(x * 0.05 + t * 1.4) * 0.5 + Math.cos(z * 0.06 + t * 1.1) * 0.4); } p.needsUpdate = true; o.water.geometry.computeVertexNormals(); });
  // white chalk cliffs with green top along z = -90
  const R = rng(14);
  for (let k = 0; k < 30; k++) { const w = 12 + R() * 8, h = 22 + R() * 8; box(w, h, 14, '#f4f2ea', -170 + k * 12, -2, -95 - R() * 4, g); box(w + 0.4, 2, 14.4, '#5f9e45', -170 + k * 12, h - 2, -95, g, false); }
  plane(600, 300, M('#5f9e45'), 0, 22, -250, g);
  const lh = new THREE.Group(); lh.position.set(40, 26, -95); g.add(lh); for (let i = 0; i < 5; i++) cyl(1.6 - i * 0.1, 1.7 - i * 0.1, 2.4, i % 2 ? '#d22' : '#fff', 0, i * 2.4, 0, lh, 16); cyl(1.0, 1.2, 1.6, '#ffe9a0', 0, 12, 0, lh, 12);
  // offshore wind farm
  o.turbines = [];
  for (let k = 0; k < 9; k++) { const t = new THREE.Group(); t.position.set(-90 + (k % 3) * 24 + Math.floor(k / 3) * 9, 0, -20 - Math.floor(k / 3) * 24); g.add(t); cyl(0.35, 0.6, 20, '#f2f2f2', 0, -1, 0, t, 12); cyl(1.2, 1.2, 2, '#ffd400', 0, -1, 0, t, 12, false); const hub = new THREE.Group(); hub.position.set(0, 19, 0.8); t.add(hub); sph(0.6, '#f2f2f2', 0, 0, 0, hub); for (let b = 0; b < 3; b++) { const bl = new THREE.Group(); bl.rotation.z = b * 2.094; hub.add(bl); box(0.5, 8, 0.15, '#ffffff', 0, 0.3, 0, bl); } t.userData.hub = hub; o.turbines.push(t); }
  o.life.push(t => o.turbines.forEach((tb, k) => tb.userData.hub.rotation.z = t * 1.4 + k));
  // LNG tanker with spherical tanks + UK flag at stern
  o.tanker = new THREE.Group(); g.add(o.tanker);
  box(9, 4, 44, '#1f2f4a', 0, -2, 0, o.tanker); box(9.02, 1, 44.02, '#b23a48', 0, -2.4, 0, o.tanker, false); box(9, 0.4, 44, '#d9d9d9', 0, 2, 0, o.tanker, false);
  for (let k = 0; k < 4; k++) { const s = sph(3.6, '#f1f1f1', 0, 4.6, -14 + k * 8.4, o.tanker); s.scale.y = 0.85; }
  box(7, 6, 5, '#f2f2f2', 0, 2.4, 18, o.tanker); box(7.4, 0.6, 5.4, '#1f3f8f', 0, 8.4, 18, o.tanker, false);
  const tf = wavingFlag('uk', 2, 1.1); tf.position.set(0, 9.5, 21); tf.rotation.y = Math.PI / 2; o.tanker.add(tf); o.life.push(t => tf.userData.wave(t));
  o.captain = makeBall('uk', { r: 0.75, acc: 'beanie', expr: 'worried' }); o.captain.position.set(0, 9.0, 16.5); o.tanker.add(o.captain);
  o.life.push(birds(g, 8, v3(10, 0, -40), 18, 14, 12)); o.life.push(clouds(g, 10, { x0: -300, x1: 300, y: 55, z0: -300, z1: -60 }, 15, '#f3f6f9'));
  return o;
}

// ================= UK HOSPITAL (corridor + ward) =================
export function hospital() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#eaf3fb', '#d6e7f5'), life: [], actors: [], solids: [] };
  plane(40, 120, M('#cfe0ea'), 0, 0, -30, g);
  for (let z = 20; z > -80; z -= 2) plane(14, 0.06, decalMat('#bcd0dc'), 0, 0.01, z, g);
  [-1, 1].forEach(s => { const w = box(0.4, 6, 120, '#f2f6f9', s * 7, 0, -30, g, false); box(0.42, 1.2, 120, '#3a7bbf', s * 7, 0, -30, g, false); });
  box(14.4, 0.3, 120, '#ffffff', 0, 6, -30, g, false);
  for (let z = 15; z > -80; z -= 8) { const l = box(3, 0.1, 1, new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0, 5.85, z, g, false); }
  // signs
  const sign = (txt, z, col = '#005EB8') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 0.9), new THREE.MeshBasicMaterial({ map: labelTex(txt, { w: 512, h: 96, bg: col, fg: '#fff', font: '900 56px Inter' }), side: THREE.DoubleSide })); m.position.set(0, 5.0, z); g.add(m); };
  sign('← WARDS   ·   A&E →', -6); sign('MATERNITY   ·   X-RAY →', -30); sign('THEATRES ↑', -54);
  // doors along walls
  for (let z = 10; z > -70; z -= 10) [-1, 1].forEach(s => box(0.1, 3.4, 2.2, '#6aa0cf', s * 6.78, 0, z, g, false));
  // young doctors walking the corridor (two directions, separated)
  o.pedPaths = [
    { kind: 'uk', x: -2.2, dir: -1, speed: 1.6, z0: -60, z1: 18, n: 6, accs: ['scrubs'], exprs: ['determined', 'smile'] },
    { kind: 'uk', x: 2.2, dir: 1, speed: 1.4, z0: -60, z1: 18, n: 6, accs: ['scrubs', 'headphones'], exprs: ['smile', 'calm'], off: 4 },
  ];
  o.pedFn = peds(g, o.pedPaths, o.actors, 41); o.life.push(t => o.pedFn(t));
  // gurney rolling down the middle lane with a doctor pushing (moves together)
  o.gurney = new THREE.Group(); g.add(o.gurney); box(1.4, 0.2, 2.8, '#e8eef2', 0, 1.0, 0, o.gurney); [[-0.6, -1.2], [0.6, -1.2], [-0.6, 1.2], [0.6, 1.2]].forEach(([x, z]) => cyl(0.04, 0.04, 1.0, '#888', x, 0, z, o.gurney, 6, false));
  const patient = makeBall('uk', { r: 0.55, acc: 'none', expr: 'sleepy' }); patient.position.set(0, 1.2, 0.3); o.gurney.add(patient); box(1.3, 0.25, 1.5, '#9fd0ef', 0, 1.2, -0.5, o.gurney, false);
  o.pusher = makeBall('uk', { r: 0.7, acc: 'scrubs', expr: 'determined' }); o.pusher.position.set(0, 0, 2.3); o.gurney.add(o.pusher);
  o.actors.push(o.gurney);
  // ward area (z -90..-110): beds with patients + monitors + doctors
  const ward = new THREE.Group(); ward.position.set(0, 0, -100); g.add(ward); o.ward = ward;
  plane(30, 26, M('#dfeaf1'), 0, 0.005, 0, ward);
  box(30, 6, 0.4, '#f2f6f9', 0, 0, -12, ward, false); box(30, 1.2, 0.42, '#3a7bbf', 0, 0, -12, ward, false);
  o.monitors = [];
  [-9, -3, 3, 9].forEach((x, k) => {
    const bed = new THREE.Group(); bed.position.set(x, 0, -8); ward.add(bed); box(2.4, 0.7, 4, '#ffffff', 0, 0.6, 0, bed); box(2.4, 1.4, 0.2, '#b9c9d6', 0, 0.6, -2, bed); box(2.3, 0.3, 2.6, '#7ec0ee', 0, 1.3, 0.6, bed, false);
    const p = makeBall('uk', { r: 0.6, acc: 'none', expr: k % 2 ? 'smile' : 'sleepy' }); p.position.set(0, 1.25, -1.1); bed.add(p);
    const mon = new THREE.Group(); mon.position.set(1.8, 0, -1.6); bed.add(mon); cyl(0.05, 0.05, 2.2, '#888', 0, 0, 0, mon, 6, false); box(0.9, 0.7, 0.2, '#222', 0, 2.2, 0, mon);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.5), new THREE.MeshBasicMaterial({ color: '#0b3' })); scr.position.set(0, 2.55, 0.11); mon.add(scr); o.monitors.push(scr);
    o.solids.push(bed);
  });
  o.life.push(t => o.monitors.forEach((m, k) => m.material.color.set(((t * 1.2 + k * 0.3) % 1) < 0.15 ? '#7fff9a' : '#0b6a2a')));
  o.wardDocs = [];
  [[-6, -3.5], [0, -3.5], [6, -3.5]].forEach(([x, z], k) => { const d = makeBall('uk', { r: 0.7, acc: 'scrubs', expr: ['determined', 'smile', 'calm'][k] }); d.position.set(x, 0, z); ward.add(d); o.wardDocs.push(d); o.actors.push(d); });
  return o;
}

// ================= UK SUPERMARKET (60% stocked) =================
export function supermarket() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#f3f6f8', '#e4ebf0'), life: [], actors: [], solids: [] };
  plane(40, 80, M('#e9eef1'), 0, 0, -20, g);
  for (let z = 18; z > -60; z -= 2) plane(40, 0.05, decalMat('#d4dde3'), 0, 0.01, z, g);
  box(40, 9, 0.5, '#f7f7f2', 0, 0, -55, g, false);
  for (let z = 10; z > -50; z -= 8) box(14, 0.12, 1.2, new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0, 7.6, z, g, false);
  const R = rng(19); const cc = ['#e63946', '#2a9d8f', '#f4a261', '#457b9d', '#e9c46a', '#06d6a0', '#ff8fab', '#8ab17d'];
  const price = (txt) => labelTex(txt, { w: 128, h: 48, bg: '#ffef5a', fg: '#111', font: '900 34px Inter' });
  [-4.5, 4.5].forEach((x, side) => {
    const unit = box(1.6, 5, 40, '#dfe4ea', x, 0, -18, g); o.solids.push(unit);
    for (let sh = 0; sh < 4; sh++) {
      box(2.0, 0.1, 40, '#b8c0c8', x + (x < 0 ? 0.25 : -0.25), 0.7 + sh * 1.15, -18, g, false);
      for (let z = 1.5; z > -37.5; z -= 0.85) {
        const section = Math.floor((1.5 - z) / 6.8); const empty = (section + sh + side) % 5 >= 3; // ~40% empty
        if (empty) continue;
        box(0.5, 0.65 + R() * 0.3, 0.7, cc[Math.floor(R() * 8)], x + (x < 0 ? 1.05 : -1.05), 0.76 + sh * 1.15, z, g, false);
      }
      for (let z = 0; z > -38; z -= 6.8) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.2), new THREE.MeshBasicMaterial({ map: price(['£1.20', '£0.89', '£2.50', '£1.75'][Math.floor(R() * 4)]) })); p.position.set(x + (x < 0 ? 1.02 : -1.02), 0.6 + sh * 1.15, z); p.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; g.add(p); }
    }
  });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.2), new THREE.MeshBasicMaterial({ map: labelTex('FRESH FOOD', { bg: '#1d6b45', font: '900 80px Inter' }) })); sign.position.set(0, 6.6, -30); g.add(sign);
  o.shopper = makeBall('uk', { r: 0.75, acc: 'beanie', expr: 'worried' }); o.shopper.position.set(0, 0, 4); g.add(o.shopper); o.actors.push(o.shopper);
  o.basket = new THREE.Group(); box(0.9, 0.5, 0.6, '#d62828', 0, 0, 0, o.basket); o.shopper.userData.inner.add(o.basket); o.basket.position.set(0.95, -0.5, 0.3);
  o.pedPaths = [{ kind: 'uk', x: -1.7, dir: -1, speed: 1.0, z0: -34, z1: 0, n: 3, accs: ['headphones', 'beanie'], exprs: ['worried', 'surprised'] }];
  o.pedFn = peds(g, o.pedPaths, o.actors, 55); o.life.push(t => o.pedFn(t));
  return o;
}

// ================= WESTMINSTER (river, Parliament, bridge) =================
export function westminster() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#86b6e0', '#eef3f7', '#c6dcee'), life: [], actors: [], solids: [] };
  const wg = new THREE.PlaneGeometry(600, 300, 60, 30).rotateX(-Math.PI / 2); o.water = new THREE.Mesh(wg, M('#4b6f80')); o.water.position.y = -3; g.add(o.water); o.wbase = wg.attributes.position.array.slice();
  o.life.push(t => { const p = o.water.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = o.wbase[i * 3], z = o.wbase[i * 3 + 2]; p.setY(i, Math.sin(x * 0.08 + t) * 0.25 + Math.cos(z * 0.1 + t * 0.8) * 0.2); } p.needsUpdate = true; });
  // embankment + Parliament on far bank (z = -60)
  box(600, 3.2, 30, '#a59c8a', 0, -3, -75, g, false);
  const P = new THREE.Group(); P.position.set(-20, 0, -72); g.add(P);
  box(140, 20, 16, '#d2b97f', 0, 0, 0, P);
  const ft = (() => { const c = canvas(512, 128), x = c.getContext('2d'); x.fillStyle = '#d2b97f'; x.fillRect(0, 0, 512, 128); for (let i = 0; i < 40; i++) { x.fillStyle = '#7c6a46'; x.fillRect(4 + i * 12.8, 20, 6, 36); x.fillRect(4 + i * 12.8, 72, 6, 36); } return tex(c); })(); ft.wrapS = THREE.RepeatWrapping; ft.repeat.set(4, 1);
  const fm = new THREE.Mesh(new THREE.PlaneGeometry(140, 18), new THREE.MeshBasicMaterial({ map: ft, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); fm.position.set(0, 10, 8.05); P.add(fm);
  for (let k = 0; k < 34; k++) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.8, 6, 4), M('#c9ae72')); p.position.set(-68 + k * 4.1, 23, 7); P.add(p); }
  box(14, 40, 14, '#cdb378', -55, 0, 0, P); const vt = new THREE.Mesh(new THREE.ConeGeometry(9, 10, 4), M('#4a524e')); vt.rotation.y = Math.PI / 4; vt.position.set(-55, 45, 0); P.add(vt); // Victoria-tower-like
  // clock tower at the bridge end
  const ct = new THREE.Group(); ct.position.set(62, 0, -70); g.add(ct);
  box(9, 62, 9, '#d6bd82', 0, 0, 0, ct); box(10, 9, 10, '#cdb378', 0, 62, 0, ct);
  const clock = (() => { const c = canvas(256, 256), x = c.getContext('2d'); x.fillStyle = '#cdb378'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#fffbe8'; x.beginPath(); x.arc(128, 128, 110, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = '#1b1b1b'; x.stroke(); for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; x.fillStyle = '#1b1b1b'; x.fillRect(128 + Math.cos(a) * 92 - 4, 128 + Math.sin(a) * 92 - 4, 8, 8); } return tex(c); })();
  o.hands = [];
  [[0, 5.06, 0], [-5.06, 0, -Math.PI / 2]].forEach(([dx, dz, ry]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ map: clock })); p.position.set(dx, 66.5, dz); p.rotation.y = ry; ct.add(p); const hg = new THREE.Group(); hg.position.set(dx * 1.01, 66.5, dz * 1.01); hg.rotation.y = ry; ct.add(hg); const hh = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.4, 0.05), new THREE.MeshBasicMaterial({ color: '#111' })); hh.geometry.translate(0, 1.2, 0.05); const mh = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.4, 0.05), new THREE.MeshBasicMaterial({ color: '#111' })); mh.geometry.translate(0, 1.7, 0.08); hg.add(hh, mh); o.hands.push([hh, mh]); });
  o.life.push(t => o.hands.forEach(([h, m]) => { m.rotation.z = -t * 0.6; h.rotation.z = -t * 0.05 - 1; }));
  box(8, 7, 8, '#cdb378', 0, 71, 0, ct); const spire = new THREE.Mesh(new THREE.ConeGeometry(6, 16, 4), M('#3f4a45')); spire.rotation.y = Math.PI / 4; spire.position.y = 86; ct.add(spire);
  // bridge (green parapet, arches) along z from 10 to -60 at x = 40..56
  const br = new THREE.Group(); g.add(br);
  box(16, 1.2, 80, '#4f8a5b', 48, 0, -20, br); box(16, 0.2, 80, '#55575c', 48, 1.2, -20, br, false);
  [40.2, 55.8].forEach(x => box(0.4, 1.2, 80, '#3f7a4b', x, 1.4, -20, br, false));
  for (let z = 10; z > -55; z -= 13) box(2.5, 4.2, 2.5, '#a59c8a', 48, -4.2, z, br, false);
  for (let z = 15; z > -60; z -= 10) [40.6, 55.4].forEach(x => { cyl(0.08, 0.1, 4, '#2f3a33', x, 1.4, z, br, 8, false); sph(0.25, new THREE.MeshBasicMaterial({ color: '#fff3c4' }), x, 5.5, z, br, false); });
  // bridge traffic (left-hand)
  const lanes = [{ x: 46, dir: -1, speed: 6, z0: -70, z1: 30, vehicles: [doubleDecker(), blackCab(), car('#ddd')] }, { x: 50, dir: 1, speed: 5, z0: -70, z1: 30, off: 20, vehicles: [blackCab(), doubleDecker()] }];
  lanes.forEach(L => L.vehicles.forEach(v => v.userData.y = 1.4));
  o.trafficFn = traffic(br, lanes, o.actors); o.life.push(t => { o.trafficFn(t); lanes.forEach(L => L.vehicles.forEach(v => v.position.y = 1.4)); });
  // pavement walkers on bridge (x = 41.4 / 54.6, outside traffic lanes)
  o.pedPaths = [{ kind: 'uk', x: 41.6, dir: -1, speed: 1.3, z0: -55, z1: 25, n: 6, accs: ['beanie', 'headphones'] }, { kind: 'uk', x: 54.4, dir: 1, speed: 1.2, z0: -55, z1: 25, n: 6, accs: ['headphones', 'none'] }];
  o.pedPaths.forEach(P => P.y = 1.4); o.pedFn = peds(br, o.pedPaths, o.actors, 61); o.life.push(t => o.pedFn(t));
  // campaigner on the near embankment
  box(120, 3.2, 20, '#bdb5a3', 0, -3, 18, g, false);
  o.campaigner = makeBall('uk', { r: 1.0, acc: 'rosette', expr: 'happy' }); o.campaigner.position.set(20, 0.2, 12); g.add(o.campaigner); o.actors.push(o.campaigner);
  const placard = new THREE.Group(); o.campaigner.add(placard); placard.position.set(1.3, 0, 0); cyl(0.05, 0.05, 2.6, '#7a5230', 0, 0, 0, placard, 6, false);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.0), new THREE.MeshBasicMaterial({ map: labelTex('VOTE ME!', { w: 512, h: 284, bg: '#ffd23f', fg: '#111', font: '900 110px Inter' }), side: THREE.DoubleSide })); pl.position.set(0, 2.8, 0.05); placard.add(pl); o.placard = placard;
  o.supporters = [];
  [[16.5, 13.5], [23.5, 13.5], [18, 15.8], [22, 15.8]].forEach(([x, z], k) => { const b = makeBall('uk', { r: 0.7, acc: k % 2 ? 'headphones' : 'beanie', expr: 'happy' }); b.position.set(x, 0.2, z); g.add(b); o.supporters.push(b); o.actors.push(b); });
  // boat on the river
  o.boat = new THREE.Group(); g.add(o.boat); box(4, 1.6, 14, '#f2f2f2', 0, -3, 0, o.boat); box(3.2, 1.6, 6, '#c7372f', 0, -1.4, -1, o.boat); o.actors.push(o.boat);
  o.life.push(t => { o.boat.position.set(-60 + ((t * 3) % 200), 0, -30); o.boat.rotation.y = Math.PI / 2; });
  o.life.push(birds(g, 8, v3(20, 0, -30), 25, 20, 17)); o.life.push(clouds(g, 9, { x0: -250, x1: 250, y: 75, z0: -250, z1: -100 }, 18, '#f3f6f9'));
  return o;
}

// ================= POLLING STATION =================
export function polling() {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#f4efe4', '#e7dccb'), life: [], actors: [], solids: [] };
  plane(40, 40, M('#c79a62'), 0, 0, 0, g);
  for (let x = -20; x < 20; x += 1.0) plane(0.04, 40, decalMat('#b38652'), x, 0.01, 0, g);
  box(30, 9, 0.5, '#efe6d4', 0, 0, -8, g, false); box(0.5, 9, 30, '#efe6d4', -10, 0, 0, g, false);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.4), new THREE.MeshBasicMaterial({ map: labelTex('POLLING STATION', { w: 768, h: 160, bg: '#1d3c78', font: '900 92px Inter' }) })); sign.position.set(0, 6.5, -7.7); g.add(sign);
  for (let k = 0; k < 3; k++) { const b = new THREE.Group(); b.position.set(-5 + k * 3.2, 0, -6.4); g.add(b); box(2.6, 3.2, 0.1, '#e8dfcc', 0, 0, -0.9, b); box(0.1, 3.2, 1.8, '#e8dfcc', -1.3, 0, 0, b); box(0.1, 3.2, 1.8, '#e8dfcc', 1.3, 0, 0, b); box(2.4, 0.1, 1.2, '#cdbb98', 0, 1.6, -0.3, b, false); o.solids.push(b); }
  o.box = new THREE.Group(); o.box.position.set(5.5, 0, -3); g.add(o.box); box(1.4, 1.0, 1.4, '#cdbb98', 0, 0, 0, o.box); box(1.2, 1.1, 1.1, '#141414', 0, 1.0, 0, o.box); box(0.6, 0.02, 0.1, '#444', 0, 2.11, 0, o.box, false); o.solids.push(o.box);
  o.paper = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.55), new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide })); g.add(o.paper);
  o.queue = [];
  for (let k = 0; k < 6; k++) { const b = makeBall('uk', { r: 0.7, acc: ['beanie', 'headphones', 'none'][k % 3], expr: k === 0 ? 'happy' : k % 2 ? 'smile' : 'calm' }); b.position.set(5.5, 0, -0.9 + k * 1.75); b.rotation.y = Math.PI; g.add(b); o.queue.push(b); o.actors.push(b); }
  const bunt = []; for (let k = 0; k < 24; k++) { const tri = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 3), new THREE.MeshBasicMaterial({ color: ['#C8102E', '#ffffff', '#012169'][k % 3] })); tri.rotation.x = Math.PI; tri.position.set(-9 + k * 0.8, 7.6 - Math.sin(k / 23 * Math.PI) * 0.8, -7.4); g.add(tri); bunt.push(tri); }
  o.life.push(t => bunt.forEach((b, k) => b.rotation.z = Math.sin(t * 2.5 + k) * 0.2));
  return o;
}
