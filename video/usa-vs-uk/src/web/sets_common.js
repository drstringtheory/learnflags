import { THREE, M, box, cyl, sph, addOutline, makeBall, makePoof, gradientBG, labelTex, rng, canvas, tex, blob, v3, GRAD } from './lib.js';
import * as topojson from '/nm/topojson-client/src/index.js';
import { birds, clouds } from './life.js';

// ---------- projection ----------
export const K = 1.2, LON0 = -55, LAT0 = 42, CX = Math.cos(45 * Math.PI / 180);
export const proj = (lon, lat) => [(lon - LON0) * CX * K, (lat - LAT0) * K];
export const mapPos = (lon, lat, y = 0) => { const [x, yy] = proj(lon, lat); return v3(x, y, -yy); };

function ringsToShapes(polys, xform = (x, y) => [x, y]) {
  const shapes = [];
  polys.forEach(poly => {
    const pts = poly[0].map(([lo, la]) => new THREE.Vector2(...xform(...proj(lo, la))));
    if (pts.length < 4) return;
    const sh = new THREE.Shape(pts);
    poly.slice(1).forEach(h => sh.holes.push(new THREE.Path(h.map(([lo, la]) => new THREE.Vector2(...xform(...proj(lo, la)))))));
    shapes.push(sh);
  });
  return shapes;
}
const inRegion = poly => { const c = poly[0].reduce((a, p) => [a[0] + p[0], a[1] + p[1]], [0, 0]).map(v => v / poly[0].length); return c[0] > -135 && c[0] < 35 && c[1] > 12 && c[1] < 72; };

export async function map() {
  const topo = await (await fetch('/nm/world-atlas/countries-50m.json')).json();
  const fc = topojson.feature(topo, topo.objects.countries);
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#6fc3ff', '#dff4ff'), life: [], actors: [], solids: [] };
  const ocean = new THREE.Mesh(new THREE.PlaneGeometry(600, 400, 1, 1).rotateX(-Math.PI / 2), M('#2d7fd8')); ocean.position.y = -0.02; g.add(ocean);
  // graticule
  const lineMat = new THREE.LineBasicMaterial({ color: '#5ea6ec' });
  for (let lon = -140; lon <= 40; lon += 10) { const a = mapPos(lon, 5, 0.01), b = mapPos(lon, 75, 0.01); g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), lineMat)); }
  for (let lat = 10; lat <= 75; lat += 10) { const a = mapPos(-150, lat, 0.01), b = mapPos(45, lat, 0.01); g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), lineMat)); }
  const outline = new THREE.LineBasicMaterial({ color: '#111' });
  const land = ['#b8dc8f', '#a7d17f', '#c3e39c', '#9fcb78'];
  fc.features.forEach((f, i) => {
    const geom = f.geometry; if (!geom) return;
    const polys = (geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates).filter(inRegion);
    if (!polys.length) return;
    const id = f.id; const hero = id === '840' || id === '826';
    const shapes = ringsToShapes(polys);
    const depth = hero ? 1.4 : 0.5;
    const eg = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: false }); eg.rotateX(-Math.PI / 2);
    const col = id === '840' ? '#3d6fe0' : id === '826' ? '#e0404f' : land[i % 4];
    const mesh = new THREE.Mesh(eg, M(col)); g.add(mesh);
    if (hero) { polys.forEach(p => { const pts = p[0].map(([lo, la]) => mapPos(lo, la, depth + 0.02)); g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), outline)); }); o[id === '840' ? 'usMesh' : 'ukMesh'] = mesh; }
    if (id === '826') o.ukPolys = polys;
  });
  // labels
  const label = (txt, col, pos, s = 1) => { const c = canvas(512, 160), x = c.getContext('2d'); x.font = '900 120px Inter'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 22; x.strokeStyle = '#111'; x.strokeText(txt, 256, 84); x.fillStyle = col; x.fillText(txt, 256, 84); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(c), depthTest: false })); sp.scale.set(16 * s, 5 * s, 1); sp.position.copy(pos); sp.renderOrder = 10; g.add(sp); return sp; };
  o.usLabel = label('USA', '#ffffff', mapPos(-98, 47, 9)); o.ukLabel = label('UK', '#ffffff', mapPos(-2, 61, 7), 0.8);
  // crowds on countries: over-30 (with glasses+hat+tie) and under-30 (headphones / beanie / cap)
  const R = rng(12); o.old = []; o.young = []; o.poofs = [];
  const put = (kind, lon0, lon1, lat0, lat1, nOld, nYoung, r, yAcc) => {
    for (let i = 0; i < nOld + nYoung; i++) {
      const old = i < nOld; const b = makeBall(kind, { r, acc: old ? 'adult' : yAcc[i % yAcc.length], expr: old ? 'calm' : 'smile' });
      const p = mapPos(lon0 + R() * (lon1 - lon0), lat0 + R() * (lat1 - lat0), kind === 'us' ? 1.4 : 1.4); b.position.copy(p); b.rotation.y = (R() - 0.5) * 0.6; b.userData.ph = R();
      g.add(b); (old ? o.old : o.young).push(b);
      if (old) { const pf = makePoof(g, 12, '#ffffff', 300 + i + (kind === 'uk' ? 50 : 0)); pf.position.copy(p).add(v3(0, r, 0)); o.poofs.push(pf); b.userData.poof = pf; }
    }
  };
  // spaced grid so balls never overlap
  const grid = (kind, pts, r, yAcc, oldEvery) => pts.forEach(([lo, la], i) => { const old = i % oldEvery !== 0; const b = makeBall(kind, { r, acc: old ? 'adult' : yAcc[i % yAcc.length], expr: old ? 'calm' : 'smile' }); b.position.copy(mapPos(lo, la, 1.4)); b.rotation.y = (R() - 0.5) * 0.5; b.userData.ph = R(); g.add(b); (old ? o.old : o.young).push(b); if (old) { const pf = makePoof(g, 12, '#ffffff', 400 + i + (kind === 'uk' ? 60 : 0)); pf.position.copy(b.position).add(v3(0, r, 0)); o.poofs.push(pf); b.userData.poof = pf; } });
  const usPts = []; for (let lo = -118; lo <= -78; lo += 7) for (let la = 33; la <= 45; la += 5) usPts.push([lo + (la % 2) * 2, la]);
  grid('us', usPts, 1.25, ['cap', 'headphones'], 3);
  grid('uk', [[-3.2, 51.8], [-1.0, 52.6], [-2.4, 54.2], [-4.2, 56.6], [-1.6, 50.9]], 0.8, ['beanie', 'headphones'], 3);
  o.solids = []; o.actors = [...o.old, ...o.young];
  // UK ghost for Oregon comparison
  {
    const pts = o.ukPolys.flatMap(p => p[0]).filter(([lo, la]) => la < 58.8); const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    o.ukCenter = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    const [cx, cy] = proj(...o.ukCenter);
    const shapes = ringsToShapes(o.ukPolys, (x, y) => [x - cx, y - cy]);
    const eg = new THREE.ExtrudeGeometry(shapes, { depth: 0.6, bevelEnabled: false }); eg.rotateX(-Math.PI / 2);
    o.ghost = new THREE.Mesh(eg, new THREE.MeshToonMaterial({ color: '#ff4d6d', transparent: true, opacity: 0.72, gradientMap: GRAD })); o.ghost.visible = false; g.add(o.ghost);
    o.ghostStart = mapPos(...o.ukCenter, 1.5);
    o.oregonC = mapPos(-120.6, 44.0, 1.5);
    // Oregon outline (approx.)
    const OR = [[-124.55, 42.0], [-117.03, 42.0], [-117.03, 43.8], [-116.5, 44.5], [-116.9, 45.6], [-116.9, 46.0], [-119.0, 46.0], [-121.2, 45.65], [-122.8, 45.65], [-124.0, 46.25], [-124.55, 42.0]];
    const sh = new THREE.Shape(OR.map(([lo, la]) => new THREE.Vector2(...proj(lo, la))));
    const og = new THREE.ExtrudeGeometry([sh], { depth: 0.2, bevelEnabled: false }); og.rotateX(-Math.PI / 2);
    o.oregon = new THREE.Mesh(og, M('#ffd23f')); o.oregon.position.y = 1.42; o.oregon.visible = false; g.add(o.oregon);
    o.oregonLabel = label('OREGON', '#ffd23f', mapPos(-120.6, 47.6, 5), 0.55); o.oregonLabel.visible = false;
  }
//  o.life.push(clouds(g, 5, { x0: -120, x1: 120, y: 18, z0: -60, z1: 30 }, 8));
  o.cloudLayer = []; // dive-through clouds
  const cm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false });
  for (let i = 0; i < 30; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), cm); g.add(s); s.visible = false; o.cloudLayer.push(s); }
  return o;
}

// ---------- versus stage ----------
export function stage(A = 'us', B = 'uk', accA = 'cap', accB = 'beanie') {
  const g = new THREE.Group(); const o = { g, bg: gradientBG('#0b0f2e', '#2a1055', '#151a52'), life: [], actors: [], solids: [] };
  const plat = cyl(6, 6.4, 0.8, '#2b2f6b', 0, -0.8, 0, g, 48); plat.position.y = -0.4;
  const ring = new THREE.Mesh(new THREE.RingGeometry(5.55, 6.1, 64).rotateX(-Math.PI / 2), M('#ffd23f')); ring.position.y = 0.03; g.add(ring);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(5.6, 48, Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), M('#1b3a8a')); fl.position.y = 0.02; g.add(fl);
  const fr = new THREE.Mesh(new THREE.CircleGeometry(5.6, 48, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), M('#a0122d')); fr.position.y = 0.02; g.add(fr);
  const line = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 11.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#fff', polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); line.position.y = 0.04; g.add(line);
  o.bulbs = [];
  for (let k = -3; k <= 3; k++) { box(1.2, 12, 1.2, '#1a1d45', k * 5, 0, -14, g); const b = sph(0.5, new THREE.MeshBasicMaterial({ color: k % 2 ? '#ff3d6e' : '#3dd6ff' }), k * 5, 12.6, -14, g, false); o.bulbs.push(b); }
  // audience silhouettes
  for (let k = 0; k < 26; k++) { const a = -1.2 + k * 0.095; const r = 13 + (k % 2) * 1.4; sph(0.7, '#141738', Math.sin(a) * r, 0.2 + (k % 3) * 0.15, -Math.cos(a) * r * 0.6 - 4, g, false); }
  const coneMat = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  o.spots = [];
  [['#9fc5ff', -3], ['#ffb3c1', 3], ['#fff2b0', 0]].forEach(([c, x]) => { const sp = new THREE.Group(); sp.position.set(x, 16, 2); const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 16, 32, 1, true), coneMat(c)); cone.position.y = -8; sp.add(cone); g.add(sp); o.spots.push(sp); });
  o.a = makeBall(A, { r: 1.1, acc: accA, expr: 'determined' }); g.add(o.a);
  o.b = makeBall(B, { r: 1.1, acc: accB, expr: 'determined' }); g.add(o.b);
  o.actors.push(o.a, o.b);
  // trophy
  o.trophy = new THREE.Group(); g.add(o.trophy); o.trophy.visible = false;
  const pts = [[0, 0], [0.5, 0], [0.5, 0.15], [0.18, 0.25], [0.12, 0.6], [0.2, 0.75], [0.55, 0.95], [0.6, 1.5], [0.55, 1.5], [0.48, 1.0], [0.0, 0.85]].map(([x, y]) => new THREE.Vector2(x, y));
  const cup = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), M('#FFC93C', { p: { side: THREE.DoubleSide } })); addOutline(cup, 0.04); o.trophy.add(cup);
  [-1, 1].forEach(s => { const h = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.06, 8, 20, Math.PI), M('#FFC93C')); h.position.set(s * 0.62, 1.2, 0); h.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; o.trophy.add(h); });
  const R = rng(9); const cg = new THREE.PlaneGeometry(0.18, 0.1); const cc = ['#ff3d6e', '#ffd23f', '#3dd6ff', '#7bff8a', '#ffffff', '#b06cff'];
  o.confetti = new THREE.Group(); g.add(o.confetti); o.confetti.visible = false;
  for (let k = 0; k < 240; k++) { const m = new THREE.Mesh(cg, new THREE.MeshBasicMaterial({ color: cc[k % 6], side: THREE.DoubleSide })); m.userData = { x: (R() - 0.5) * 14, z: (R() - 0.5) * 8, y0: 10 + R() * 12, sp: 2 + R() * 3, rs: R() * 6, ph: R() * 6 }; o.confetti.add(m); }
  o.life.push(t => o.bulbs.forEach((b, k) => b.scale.setScalar(1 + 0.25 * Math.sin(t * 6 + k))));
  return o;
}
