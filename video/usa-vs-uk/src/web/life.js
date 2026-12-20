// Life system: traffic, pedestrians, birds, clouds, blinkers, flags — all deterministic in t.
import { THREE, M, box, cyl, sph, makeBall, walk, rng, v3, canvas, tex, blob, addOutline } from './lib.js';

// ----- vehicles -----
export function car(color, { taxi = false, len = 4 } = {}) {
  const g = new THREE.Group();
  box(1.9, 0.75, len, color, 0, 0.35, 0, g); box(1.6, 0.65, len * 0.52, color, 0, 1.1, -0.2, g);
  box(1.64, 0.45, len * 0.4, '#9fd3ff', 0, 1.18, -0.2, g, false);
  const wz = len / 2 - 0.75;
  [[-0.95, wz], [0.95, wz], [-0.95, -wz], [0.95, -wz]].forEach(([x, z]) => { const w = cyl(0.42, 0.42, 0.3, '#1a1a1a', x, 0, z, g, 14); w.rotation.z = Math.PI / 2; w.position.y = 0.42; });
  if (taxi) box(0.7, 0.25, 0.3, taxi === true ? '#fff' : taxi, 0, 1.75, -0.2, g);
  box(0.4, 0.2, 0.05, '#fff6a0', -0.6, 0.6, len / 2 + 0.01, g, false); box(0.4, 0.2, 0.05, '#fff6a0', 0.6, 0.6, len / 2 + 0.01, g, false);
  box(0.4, 0.2, 0.05, '#ff3030', -0.6, 0.6, -len / 2 - 0.01, g, false); box(0.4, 0.2, 0.05, '#ff3030', 0.6, 0.6, -len / 2 - 0.01, g, false);
  blob(2.4, g).scale.set(2.6, 1, len * 1.25);
  g.userData.len = len; return g;
}
export function blackCab() { // rounded London taxi
  const g = new THREE.Group(); const len = 4.4;
  box(1.9, 0.8, len, '#15161a', 0, 0.35, 0, g);
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 2.6, 16, 1, false, 0, Math.PI), M('#15161a')); cab.rotation.z = Math.PI / 2; cab.rotation.y = 0; cab.rotation.x = Math.PI / 2; cab.position.set(0, 1.12, -0.3); cab.scale.set(1, 1, 0.9); addOutline(cab, 0.04); g.add(cab);
  box(1.72, 0.42, 2.0, '#9fd3ff', 0, 1.2, -0.3, g, false);
  box(0.6, 0.22, 0.25, '#ffb700', 0, 2.0, 0.2, g); // TAXI light
  [[-0.95, 1.4], [0.95, 1.4], [-0.95, -1.4], [0.95, -1.4]].forEach(([x, z]) => { const w = cyl(0.42, 0.42, 0.3, '#1a1a1a', x, 0, z, g, 14); w.rotation.z = Math.PI / 2; w.position.y = 0.42; });
  box(0.3, 0.3, 0.05, '#fff6a0', -0.65, 0.65, len / 2 + 0.01, g, false); box(0.3, 0.3, 0.05, '#fff6a0', 0.65, 0.65, len / 2 + 0.01, g, false);
  blob(2.4, g).scale.set(2.6, 1, 5.5); g.userData.len = len; return g;
}
export function doubleDecker() {
  const g = new THREE.Group(); const len = 10;
  box(2.5, 4.2, len, '#d7191f', 0, 0.35, 0, g);
  const wt = (() => { const c = canvas(256, 64), x = c.getContext('2d'); x.fillStyle = '#d7191f'; x.fillRect(0, 0, 256, 64); for (let i = 0; i < 6; i++) { x.fillStyle = '#25384f'; x.fillRect(6 + i * 42, 8, 36, 48); x.fillStyle = '#7fb4d9'; x.fillRect(8 + i * 42, 10, 16, 20); } return tex(c); })();
  const winMat = new THREE.MeshBasicMaterial({ map: wt, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  [-1, 1].forEach(s => { [1.6, 3.6].forEach(y => { const p = new THREE.Mesh(new THREE.PlaneGeometry(len - 1.2, 1.1), winMat); p.position.set(s * 1.27, y, 0); p.rotation.y = s * Math.PI / 2; g.add(p); }); });
  box(2.3, 1.0, 0.05, '#25384f', 0, 3.2, len / 2 + 0.02, g, false); box(2.3, 1.0, 0.05, '#25384f', 0, 1.2, len / 2 + 0.02, g, false);
  box(1.6, 0.35, 0.06, '#111', 0, 4.05, len / 2 + 0.04, g, false);
  const dest = (() => { const c = canvas(256, 64), x = c.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#ffb000'; x.font = '900 40px Inter'; x.textAlign = 'center'; x.fillText('12 WESTMINSTER', 128, 46); return tex(c); })();
  const d = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.32), new THREE.MeshBasicMaterial({ map: dest })); d.position.set(0, 4.06, len / 2 + 0.08); g.add(d);
  [[-1.2, 3.3], [1.2, 3.3], [-1.2, -3.3], [1.2, -3.3]].forEach(([x, z]) => { const w = cyl(0.55, 0.55, 0.35, '#1a1a1a', x, 0, z, g, 14); w.rotation.z = Math.PI / 2; w.position.y = 0.55; });
  blob(3, g).scale.set(3.4, 1, 12); g.userData.len = len; return g;
}
export function schoolBus() {
  const g = new THREE.Group(); const len = 10;
  box(2.5, 2.6, len, '#FFC20E', 0, 0.45, -0.5, g); box(2.5, 1.2, 2, '#FFC20E', 0, 0.45, 4.9, g);
  box(2.52, 0.12, len, '#111', 0, 1.35, -0.5, g, false); box(2.52, 0.12, len, '#111', 0, 1.0, -0.5, g, false);
  [-1, 1].forEach(s => { for (let i = 0; i < 6; i++) box(0.04, 0.8, 1.1, '#2d3e57', s * 1.27, 1.9, -4.5 + i * 1.4, g, false); });
  box(2.3, 0.9, 0.05, '#2d3e57', 0, 2.0, 3.51, g, false);
  const st = (() => { const c = canvas(256, 48), x = c.getContext('2d'); x.fillStyle = '#FFC20E'; x.fillRect(0, 0, 256, 48); x.fillStyle = '#111'; x.font = '900 36px Inter'; x.textAlign = 'center'; x.fillText('SCHOOL BUS', 128, 37); return tex(c); })();
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.34), new THREE.MeshBasicMaterial({ map: st })); sp.position.set(0, 3.25, 3.52); g.add(sp);
  [[-1.2, 3.6], [1.2, 3.6], [-1.2, -3.6], [1.2, -3.6]].forEach(([x, z]) => { const w = cyl(0.55, 0.55, 0.35, '#1a1a1a', x, 0, z, g, 14); w.rotation.z = Math.PI / 2; w.position.y = 0.55; });
  blob(3, g).scale.set(3.4, 1, 12); g.userData.len = len; return g;
}

// lanes: [{x, dir:+1|-1, speed, z0, z1, vehicles:[group], gap}] -> deterministic loop motion, constant spacing (no overlaps)
export function traffic(parent, lanes, actors) {
  lanes.forEach(L => { L.vehicles.forEach(v => { parent.add(v); actors && actors.push(v); v.userData.actor = true; }); });
  return (t) => {
    lanes.forEach(L => {
      const span = L.z1 - L.z0; const n = L.vehicles.length;
      L.vehicles.forEach((v, i) => {
        let p = ((t * L.speed + i * span / n + (L.off || 0)) % span + span) % span;
        const z = L.dir > 0 ? L.z0 + p : L.z1 - p;
        v.position.set(L.x, 0, z); v.rotation.y = L.dir > 0 ? 0 : Math.PI;
        v.userData.wheelSpin = t * L.speed;
      });
    });
  };
}
// pedestrians on a straight path; constant speed per path, even spacing -> never overlap
export function peds(parent, paths, actors, seed = 1) {
  const R = rng(seed);
  paths.forEach(P => {
    P.balls = [];
    for (let i = 0; i < P.n; i++) { const b = makeBall(P.kind, { r: P.r || 0.6, acc: P.accs[i % P.accs.length], expr: P.exprs ? P.exprs[i % P.exprs.length] : 'smile' }); b.userData.ph = R() * 6; parent.add(b); P.balls.push(b); actors && actors.push(b); b.userData.actor = true; }
  });
  return (t) => {
    paths.forEach(P => {
      const span = P.z1 - P.z0; const n = P.balls.length;
      P.balls.forEach((b, i) => {
        if (P.frozen) return;
        let p = ((t * P.speed + i * span / n + (P.off || 0)) % span + span) % span;
        const z = P.dir > 0 ? P.z0 + p : P.z1 - p;
        if (P.axis === 'x') b.position.set(z, P.y || 0, P.x); else b.position.set(P.x, P.y || 0, z);
        b.rotation.y = P.axis === 'x' ? (P.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (P.dir > 0 ? 0 : Math.PI);
        walk(b, t, P.speed * 0.9, b.userData.ph);
      });
    });
  };
}
// flock of birds circling
export function birds(parent, n, center, rad, h, seed = 3) {
  const R = rng(seed); const g = new THREE.Group(); parent.add(g);
  const mat = M('#3b3b46'); const list = [];
  for (let i = 0; i < n; i++) {
    const b = new THREE.Group(); const wl = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.3), mat), wr = wl.clone();
    wl.position.x = -0.45; wr.position.x = 0.45; const pl = new THREE.Group(), pr = new THREE.Group(); pl.add(wl); pr.add(wr); b.add(pl, pr);
    b.add(new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat));
    b.userData = { a: R() * 6.28, r: rad * (0.6 + R() * 0.5), h: h + R() * 5, sp: 0.25 + R() * 0.2, pl, pr, ph: R() * 6 };
    g.add(b); list.push(b);
  }
  return (t) => list.forEach(b => { const d = b.userData; const a = d.a + t * d.sp; b.position.set(center.x + Math.cos(a) * d.r, d.h + Math.sin(t * 1.3 + d.ph) * 0.6, center.z + Math.sin(a) * d.r); b.rotation.y = -a; const f = Math.sin(t * 14 + d.ph) * 0.6; d.pl.rotation.z = f; d.pr.rotation.z = -f; });
}
export function clouds(parent, n, area, seed = 4, color = '#ffffff') {
  const R = rng(seed); const list = []; const mat = new THREE.MeshToonMaterial({ color, transparent: true, opacity: 0.95 });
  for (let i = 0; i < n; i++) { const c = new THREE.Group(); for (let k = 0; k < 5; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), mat); s.scale.setScalar(4 + R() * 4); s.position.set((k - 2) * 5, R() * 2, R() * 3); c.add(s); } c.userData = { x: area.x0 + R() * (area.x1 - area.x0), y: area.y + R() * 20, z: area.z0 + R() * (area.z1 - area.z0), sp: 0.6 + R() }; parent.add(c); list.push(c); }
  const W = area.x1 - area.x0;
  return (t) => list.forEach(c => { const d = c.userData; c.position.set(area.x0 + (((d.x - area.x0) + t * d.sp) % W + W) % W, d.y, d.z); });
}
// steam puffs rising (NYC manholes)
export function steam(parent, x, z, seed = 5) {
  const R = rng(seed); const mat = new THREE.MeshBasicMaterial({ color: '#f2f2f2', transparent: true, opacity: 0.5, depthWrite: false }); const list = [];
  for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.6, 10, 8), mat.clone()); s.userData.ph = i / 8; s.userData.dx = (R() - 0.5); parent.add(s); list.push(s); }
  return (t) => list.forEach(s => { const p = (t * 0.35 + s.userData.ph) % 1; s.position.set(x + s.userData.dx * p * 2, 0.2 + p * 6, z + Math.sin(t + s.userData.ph * 6) * 0.3); s.scale.setScalar(0.5 + p * 2.2); s.material.opacity = 0.55 * (1 - p); });
}
export function blinker(mesh, period, on, off, phase = 0) {
  return (t) => { const lit = ((t + phase) % period) < period / 2; mesh.material.color.set(lit ? on : off); };
}
