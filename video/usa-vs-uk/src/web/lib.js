import * as THREE from '/three/build/three.module.js';
export { THREE };

// ---------- seeded RNG ----------
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
export const easeIn = t => Math.pow(clamp(t), 3);
export const backOut = t => { t = clamp(t); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const elastic = t => { t = clamp(t); if (t === 0 || t === 1) return t; return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1; };
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- toon materials ----------
const grad = (() => {
  const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
  const t = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
})();
const matCache = new Map();
export function M(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!opts.unique && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: grad, ...opts.p });
  if (opts.emissive) { m.emissive = new THREE.Color(opts.emissive); m.emissiveIntensity = opts.ei ?? 1; }
  if (!opts.unique) matCache.set(key, m);
  return m;
}
export const BLACK = new THREE.MeshBasicMaterial({ color: 0x111111, side: THREE.BackSide });

export function box(w, h, d, color, x = 0, y = 0, z = 0, parent, outline = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === 'object' ? color : M(color));
  m.position.set(x, y + h / 2, z);
  if (outline) addOutline(m, 0.04);
  if (parent) parent.add(m);
  return m;
}
export function cyl(rt, rb, h, color, x = 0, y = 0, z = 0, parent, seg = 20, outline = true) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), typeof color === 'object' ? color : M(color));
  m.position.set(x, y + h / 2, z);
  if (outline) addOutline(m, 0.04);
  if (parent) parent.add(m);
  return m;
}
export function sph(r, color, x = 0, y = 0, z = 0, parent, outline = true) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), typeof color === 'object' ? color : M(color));
  m.position.set(x, y, z);
  if (outline) addOutline(m, 0.05);
  if (parent) parent.add(m);
  return m;
}
// inverted hull outline (absolute thickness)
export function addOutline(mesh, thick = 0.04) {
  const g = mesh.geometry; g.computeBoundingSphere();
  const r = g.boundingSphere.radius || 1;
  const o = new THREE.Mesh(g, BLACK);
  const s = 1 + thick / r;
  o.scale.set(s, s, s);
  o.position.copy(g.boundingSphere.center).multiplyScalar(1 - s);
  mesh.add(o);
  return o;
}

// ---------- canvas helpers ----------
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

function star(ctx, x, y, r, col) {
  ctx.fillStyle = col; ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.4 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
}
// square flag art for balls (and HUD)
export function drawFlag(ctx, kind, S) {
  if (kind === 'us') {
    for (let i = 0; i < 13; i++) { ctx.fillStyle = i % 2 ? '#FFFFFF' : '#C8102E'; ctx.fillRect(0, i * S / 13, S, S / 13 + 1); }
    const cw = S * 0.52, ch = S * 7 / 13;
    ctx.fillStyle = '#1B2F6B'; ctx.fillRect(0, 0, cw, ch);
    for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) {
      const off = r % 2 ? cw / 12 : 0; const x = cw * 0.1 + c * cw / 6.2 + off, y = ch * 0.09 + r * ch / 7.6;
      if (x < cw - 4) star(ctx, x, y, S * 0.022, '#fff');
    }
  } else if (kind === 'uk') {
    ctx.fillStyle = '#012169'; ctx.fillRect(0, 0, S, S);
    const L = (w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(S, S); ctx.moveTo(S, 0); ctx.lineTo(0, S); ctx.stroke(); };
    L(S * 0.2, '#FFFFFF'); L(S * 0.066, '#C8102E');
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(S * 0.4, 0, S * 0.2, S); ctx.fillRect(0, S * 0.4, S, S * 0.2);
    ctx.fillStyle = '#C8102E'; ctx.fillRect(S * 0.44, 0, S * 0.12, S); ctx.fillRect(0, S * 0.44, S, S * 0.12);
  } else if (kind === 'jp') {
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#BC002D'; ctx.beginPath(); ctx.arc(S * 0.5, S * 0.52, S * 0.27, 0, Math.PI * 2); ctx.fill();
  }
}

// face drawing on top of flag. eye centers in [0..1] space.
export function drawFace(ctx, kind, S, expr) {
  const flagC = canvas(S, S); drawFlag(flagC.getContext('2d'), kind, S);
  const ey = 0.43 * S, ex = [0.32 * S, 0.68 * S], er = 0.115 * S, lw = 0.022 * S;
  ctx.lineWidth = lw; ctx.strokeStyle = '#111'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const E = expr;
  const eyeShape = (cx, i) => {
    const rx = er * (E.eyeW || 1), ry = er * (E.eyeH || 1.08);
    return () => { ctx.beginPath(); ctx.ellipse(cx, ey, rx, ry, 0, 0, Math.PI * 2); };
  };
  ex.forEach((cx, i) => {
    const side = i === 0 ? -1 : 1;
    if (E.closed) { // happy ^ ^
      ctx.lineWidth = lw * 1.5; ctx.beginPath(); ctx.arc(cx, ey + er * 0.35, er * 0.75, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); ctx.lineWidth = lw; return;
    }
    if (E.blink) { ctx.lineWidth = lw * 1.4; ctx.beginPath(); ctx.moveTo(cx - er * 0.9, ey); ctx.lineTo(cx + er * 0.9, ey); ctx.stroke(); ctx.lineWidth = lw; return; }
    const sh = eyeShape(cx, i);
    sh(); ctx.fillStyle = '#fff'; ctx.fill();
    // lid: redraw flag over the top part of the eye
    if (E.lid || E.lidTilt) {
      ctx.save(); sh(); ctx.clip();
      const top = ey - er * 1.2, lidY = ey - er * 1.08 + (E.lid || 0) * er * 2.1;
      const tilt = (E.lidTilt || 0) * er * side; // positive = angry (inner low)
      ctx.beginPath(); ctx.moveTo(cx - er * 1.5, top); ctx.lineTo(cx + er * 1.5, top);
      ctx.lineTo(cx + er * 1.5, lidY - tilt); ctx.lineTo(cx - er * 1.5, lidY + tilt); ctx.closePath();
      ctx.save(); ctx.clip(); ctx.drawImage(flagC, 0, 0); ctx.restore();
      ctx.beginPath(); ctx.moveTo(cx - er * 1.5, lidY + tilt); ctx.lineTo(cx + er * 1.5, lidY - tilt); ctx.stroke();
      ctx.restore();
    }
    if (E.pupil) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(cx + (E.px || 0) * er, ey + (E.py || 0) * er, er * E.pupil, 0, Math.PI * 2); ctx.fill(); }
    sh(); ctx.stroke();
    if (E.tear && i === 1) { ctx.fillStyle = '#7FD3FF'; ctx.beginPath(); ctx.ellipse(cx + er * 0.6, ey + er * 1.4, er * 0.18, er * 0.3, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
  });
  // brows
  if (E.brow !== undefined) {
    ctx.lineWidth = lw * 1.6;
    ex.forEach((cx, i) => {
      const side = i === 0 ? -1 : 1; const by = ey - er * (1.55 + (E.browUp || 0));
      const t = E.brow * er * 0.55; // positive -> angry (inner low)
      ctx.beginPath(); ctx.moveTo(cx - side * er * 0.95, by + t); ctx.lineTo(cx + side * er * 0.95, by - t); ctx.stroke();
    });
    ctx.lineWidth = lw;
  }
  // mouth
  const my = 0.70 * S, mx = 0.5 * S;
  ctx.lineWidth = lw * 1.3;
  switch (E.mouth) {
    case 'smile': ctx.beginPath(); ctx.arc(mx, my - S * 0.06, S * 0.11, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); break;
    case 'grin': ctx.beginPath(); ctx.moveTo(mx - S * 0.13, my - S * 0.02); ctx.quadraticCurveTo(mx, my + S * 0.03, mx + S * 0.13, my - S * 0.02); ctx.quadraticCurveTo(mx, my + S * 0.17, mx - S * 0.13, my - S * 0.02); ctx.fillStyle = '#3a0d0d'; ctx.fill(); ctx.stroke();
      ctx.save(); ctx.clip(); ctx.fillStyle = '#ff6b81'; ctx.beginPath(); ctx.ellipse(mx, my + S * 0.09, S * 0.06, S * 0.035, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); break;
    case 'o': ctx.beginPath(); ctx.ellipse(mx, my, S * 0.05, S * 0.07, 0, 0, Math.PI * 2); ctx.fillStyle = '#3a0d0d'; ctx.fill(); ctx.stroke(); break;
    case 'bigo': ctx.beginPath(); ctx.ellipse(mx, my + S * 0.01, S * 0.08, S * 0.1, 0, 0, Math.PI * 2); ctx.fillStyle = '#3a0d0d'; ctx.fill(); ctx.stroke(); break;
    case 'frown': ctx.beginPath(); ctx.arc(mx, my + S * 0.08, S * 0.09, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); break;
    case 'flat': ctx.beginPath(); ctx.moveTo(mx - S * 0.07, my); ctx.lineTo(mx + S * 0.07, my); ctx.stroke(); break;
    case 'wavy': ctx.beginPath(); ctx.moveTo(mx - S * 0.1, my); for (let k = 0; k <= 8; k++) ctx.lineTo(mx - S * 0.1 + k * S * 0.025, my + (k % 2 ? -1 : 1) * S * 0.015); ctx.stroke(); break;
    case 'smirk': ctx.beginPath(); ctx.moveTo(mx - S * 0.08, my + S * 0.01); ctx.quadraticCurveTo(mx + S * 0.04, my + S * 0.03, mx + S * 0.1, my - S * 0.04); ctx.stroke(); break;
    case 'grit': ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(mx - S * 0.1, my - S * 0.03, S * 0.2, S * 0.07, S * 0.02); ctx.fill(); ctx.stroke();
      ctx.lineWidth = lw * 0.6; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(mx - S * 0.1 + k * S * 0.05, my - S * 0.03); ctx.lineTo(mx - S * 0.1 + k * S * 0.05, my + S * 0.04); ctx.stroke(); } break;
  }
  ctx.lineWidth = lw;
}

export const EXPR = {
  neutral: {},
  blink: { blink: true },
  happy: { closed: true, mouth: 'grin' },
  smile: { mouth: 'smile' },
  shock: { eyeW: 1.15, eyeH: 1.25, pupil: 0.28, mouth: 'bigo', brow: -0.5, browUp: 0.35 },
  surprised: { pupil: 0.22, mouth: 'o', brow: -0.3, browUp: 0.2 },
  determined: { lid: 0.38, lidTilt: 0.35, brow: 0.7, mouth: 'flat' },
  smug: { lid: 0.48, mouth: 'smirk' },
  sad: { lidTilt: -0.4, lid: 0.25, brow: -0.7, mouth: 'frown', tear: true },
  worried: { pupil: 0.18, py: 0.2, brow: -0.6, browUp: 0.15, mouth: 'wavy' },
  grit: { lid: 0.3, lidTilt: 0.4, brow: 0.8, mouth: 'grit' },
  calm: { lid: 0.5, mouth: 'smile' },
  sleepy: { lid: 0.7, mouth: 'o' },
};

const faceTexCache = new Map();
function faceTex(kind, ex) {
  const k = kind + ex; if (faceTexCache.has(k)) return faceTexCache.get(k);
  const S = 512, c = canvas(S, S), ctx = c.getContext('2d');
  drawFlag(ctx, kind, S); drawFace(ctx, kind, S, EXPR[ex]);
  const t = tex(c); faceTexCache.set(k, t); return t;
}
const flagTexCache = new Map();
function flagTex(kind) {
  if (flagTexCache.has(kind)) return flagTexCache.get(kind);
  const S = 512, c = canvas(S, S); drawFlag(c.getContext('2d'), kind, S);
  const t = tex(c); flagTexCache.set(kind, t); return t;
}

function hemiGeo(front) {
  const g = new THREE.SphereGeometry(1, 48, 32, front ? 0 : Math.PI, Math.PI);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i);
    uv.setXY(i, 0.5 + (front ? x : -x) * 0.5, 0.5 + y * 0.5);
  }
  uv.needsUpdate = true; return g;
}
const FRONT = hemiGeo(true), BACK = hemiGeo(false), FULL = new THREE.SphereGeometry(1, 48, 32);
const faceMatCache = new Map();
export function faceMat(kind, ex) {
  const k = kind + ex; if (faceMatCache.has(k)) return faceMatCache.get(k);
  const m = new THREE.MeshToonMaterial({ map: faceTex(kind, ex), gradientMap: grad }); faceMatCache.set(k, m); return m;
}
const backMatCache = {};
function backMat(kind) { return backMatCache[kind] || (backMatCache[kind] = new THREE.MeshToonMaterial({ map: flagTex(kind), gradientMap: grad })); }

// blob shadow
const shadowTex = (() => { const c = canvas(128, 128), x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return tex(c); })();
const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
const shadowGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
export function blob(r, parent, x = 0, z = 0) { const m = new THREE.Mesh(shadowGeo, shadowMat); m.scale.set(r * 2.4, 1, r * 2.4); m.position.set(x, 0.02, z); parent && parent.add(m); return m; }

// ---------- countryball ----------
// acc: 'cap' (US kid), 'hat' (JP kid safety hat), 'adult' (hat + tie), 'hood' (quake hood), 'shades'
export function makeBall(kind, { r = 1, acc = 'none', expr = 'neutral' } = {}) {
  const root = new THREE.Group();      // placed on ground
  const body = new THREE.Group();      // bounces / squashes
  root.add(body);
  const inner = new THREE.Group(); inner.position.y = r; body.add(inner);
  const front = new THREE.Mesh(FRONT, faceMat(kind, expr));
  const back = new THREE.Mesh(BACK, backMat(kind));
  front.scale.setScalar(r); back.scale.setScalar(r);
  const ol = new THREE.Mesh(FULL, BLACK); ol.scale.setScalar(r * 1.045);
  inner.add(front, back, ol);
  const shadow = blob(r, root);
  if (acc === 'cap') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(r * 0.78, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#1E4FD8'));
    cap.position.y = r * 0.5; addOutline(cap, 0.04); inner.add(cap);
    const brim = box(r * 0.75, r * 0.06, r * 0.55, '#1E4FD8', 0, r * 0.5, -r * 0.75, inner); // backwards cap
    const btn = sph(r * 0.08, '#FF3B3B', 0, r * 1.29, 0, inner, false);
  } else if (acc === 'hat') {
    const hat = new THREE.Mesh(new THREE.SphereGeometry(r * 0.8, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#FFD400'));
    hat.position.y = r * 0.48; addOutline(hat, 0.04); inner.add(hat);
    const rim = cyl(r * 0.98, r * 0.98, r * 0.05, '#FFD400', 0, r * 0.5, 0, inner);
    rim.position.y = r * 0.52;
  } else if (acc === 'hood') {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(r * 1.1, 24, 16, Math.PI * 0.75, Math.PI * 1.5, 0, Math.PI * 0.62), M('#F08A24'));
    addOutline(hood, 0.04); inner.add(hood);
  } else if (acc === 'adult') {
    const brim = cyl(r * 0.85, r * 0.85, r * 0.06, '#3a3a46', 0, r * 0.72, 0, inner);
    const top = cyl(r * 0.5, r * 0.55, r * 0.5, '#3a3a46', 0, r * 0.76, 0, inner);
    const band = cyl(r * 0.56, r * 0.56, r * 0.1, '#8b1e2d', 0, r * 0.78, 0, inner, 20, false);
    const tie = new THREE.Mesh(new THREE.ConeGeometry(r * 0.13, r * 0.42, 4), M('#2a3d8f'));
    tie.rotation.x = Math.PI; tie.position.set(0, -r * 0.62, r * 0.78); tie.rotation.z = Math.PI / 4; inner.add(tie);
  }
  if (acc === 'beanie') {
    const b = new THREE.Mesh(new THREE.SphereGeometry(r * 0.86, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#2a9d8f')); b.position.y = r * 0.42; addOutline(b, 0.04); inner.add(b);
    cyl(r * 0.9, r * 0.9, r * 0.18, '#21867a', 0, r * 0.36, 0, inner, 24, true); sph(r * 0.16, '#f4f1de', 0, r * 1.28, 0, inner, true);
  }
  if (acc === 'headphones' || acc === 'beanie' || acc === 'cap') {
    if (acc === 'headphones') { const band = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * 0.07, 8, 32, Math.PI), M('#222')); band.position.y = r * 0.05; inner.add(band); }
    if (acc === 'headphones') [-1, 1].forEach(sd => { const cup = cyl(r * 0.26, r * 0.26, r * 0.18, acc === 'headphones' ? '#ff3d6e' : '#222', sd * r * 1.0, -r * 0.1, 0, inner, 16); cup.rotation.z = Math.PI / 2; cup.position.set(sd * r * 1.0, 0, 0); });
  }
  if (acc === 'scrubs') {
    const c = new THREE.Mesh(new THREE.SphereGeometry(r * 0.84, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2.4), M('#4fb3d9')); c.position.y = r * 0.42; addOutline(c, 0.04); inner.add(c);
    const st = new THREE.Mesh(new THREE.TorusGeometry(r * 0.55, r * 0.04, 8, 24, Math.PI), M('#333')); st.rotation.x = Math.PI / 2 + 0.6; st.rotation.z = Math.PI; st.position.set(0, -r * 0.45, r * 0.45); inner.add(st);
    sph(r * 0.1, '#c0c0c0', 0, -r * 0.95, r * 0.9, inner, false);
  }
  if (acc === 'mortar') {
    cyl(r * 0.6, r * 0.6, r * 0.25, '#222', 0, r * 0.72, 0, inner, 20); box(r * 1.5, r * 0.06, r * 1.5, '#222', 0, r * 0.97, 0, inner); box(r * 0.05, r * 0.5, r * 0.05, '#ffd23f', r * 0.7, r * 0.55, r * 0.7, inner, false);
  }
  if (acc === 'rosette') {
    const ro = cyl(r * 0.22, r * 0.22, r * 0.05, '#ffd23f', 0, 0, 0, inner, 16); ro.rotation.x = Math.PI / 2; ro.position.set(r * 0.45, -r * 0.35, r * 0.85);
  }
  if (acc === 'adult' || acc === 'adultg') {
    const gl = new THREE.Group(); [-1, 1].forEach(sd => { const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.17, r * 0.03, 6, 20), M('#222')); ring.position.set(sd * r * 0.31, r * 0.13, r * 0.97); gl.add(ring); }); inner.add(gl);
  }
  if (acc === 'shades' || acc === 'capshades') {
    const g = new THREE.Group();
    const lensMat = M('#151515');
    [-1, 1].forEach(s => { const l = new THREE.Mesh(new THREE.BoxGeometry(r * 0.42, r * 0.26, r * 0.08), lensMat); l.position.set(s * r * 0.36, r * 0.15, r * 0.95); l.rotation.y = s * 0.3; g.add(l); });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(r * 0.3, r * 0.06, r * 0.06), lensMat); bar.position.set(0, r * 0.2, r * 1.0); g.add(bar);
    inner.add(g);
  }
  root.userData = { kind, r, body, inner, front, shadow, expr };
  root.setExpr = ex => { if (root.userData.expr !== ex) { front.material = faceMat(kind, ex); root.userData.expr = ex; } };
  return root;
}
// bounce/squash animation helper
export function hop(ball, t, { amp = 0.5, freq = 2, phase = 0, squash = 0.15 } = {}) {
  const r = ball.userData.r; const p = (t * freq + phase) % 1; const h = Math.sin(p * Math.PI);
  const body = ball.userData.body; body.position.y = h * amp * r;
  const sq = p < 0.08 || p > 0.92 ? squash : -squash * 0.4 * h;
  body.scale.set(1 + sq, 1 - sq, 1 + sq);
  ball.userData.shadow.scale.set(r * 2.4 * (1 - h * 0.3), 1, r * 2.4 * (1 - h * 0.3));
}
export function idle(ball, t, phase = 0) {
  const b = ball.userData.body; const s = Math.sin(t * 3 + phase) * 0.025;
  b.position.y = 0; b.scale.set(1 + s, 1 - s, 1 + s);
}

// ---------- particles (poof) ----------
export function makePoof(parent, n = 14, color = '#ffffff', seed = 1) {
  const g = new THREE.Group(); const R = rng(seed);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true });
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), mat);
    m.userData.dir = v3(R() - 0.5, R() * 0.8 + 0.1, R() - 0.5).normalize(); m.userData.sp = 0.6 + R(); g.add(m);
  }
  g.userData.mat = mat; g.visible = false; parent.add(g); return g;
}
export function poofAt(g, u, size = 1) { // u in 0..1 progress
  g.visible = u > 0 && u < 1;
  const e = easeOut(u);
  g.children.forEach(m => { const d = m.userData.dir; m.position.copy(d).multiplyScalar(e * 1.8 * size * m.userData.sp); m.scale.setScalar(size * 0.35 * (1 - u) + 0.01); });
  g.userData.mat.opacity = 1 - u;
}

// ---------- textures for buildings ----------
export function windowTex(base, win, lit = 0.6, seed = 1, cols = 4, rows = 10, night = false) {
  const c = canvas(128, 256), x = c.getContext('2d'); const R = rng(seed);
  x.fillStyle = base; x.fillRect(0, 0, 128, 256);
  const cw = 128 / cols, rh = 256 / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const on = R() < lit; x.fillStyle = night ? (on ? '#FFE28A' : '#1b2236') : (on ? win : '#9fc6e8');
    x.fillRect(i * cw + cw * 0.2, j * rh + rh * 0.22, cw * 0.6, rh * 0.56);
  }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
export function gradientBG(top, bottom, mid) {
  const c = canvas(8, 512), x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, top); if (mid) g.addColorStop(0.55, mid); g.addColorStop(1, bottom); x.fillStyle = g; x.fillRect(0, 0, 8, 512);
  return tex(c);
}
export function labelTex(text, { w = 512, h = 128, bg = '#222', fg = '#fff', font = 'bold 80px Inter' } = {}) {
  const c = canvas(w, h), x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, w, h);
  x.fillStyle = fg; x.font = font; const fw = x.measureText(text).width, mx = w * 0.84; if (fw > mx) x.font = font.replace(/(\d+(?:\.\d+)?)px/, (m, n) => (n * mx / fw).toFixed(1) + 'px'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 4); return tex(c);
}

// waddle walk: moves nothing, just animates body
export function walk(ball, t, speed = 1, phase = 0) {
  const b = ball.userData.body, r = ball.userData.r; const p = t * 5 * speed + phase;
  b.position.y = Math.abs(Math.sin(p)) * 0.18 * r; b.rotation.z = Math.sin(p) * 0.12; b.rotation.x = 0.08;
  const sq = Math.abs(Math.cos(p)) * 0.05; b.scale.set(1 + sq, 1 - sq, 1 + sq);
  ball.userData.shadow.scale.set(r * 2.4, 1, r * 2.4);
}
export function decalMat(color, map = null, off = -4) {
  const m = new THREE.MeshBasicMaterial({ color, map, transparent: !!map, polygonOffset: true, polygonOffsetFactor: off, polygonOffsetUnits: off });
  return m;
}
// waving flag mesh
export function wavingFlag(kind, w, h) {
  const c = canvas(380, 200), cx = c.getContext('2d');
  if (kind === 'us') { for (let i = 0; i < 13; i++) { cx.fillStyle = i % 2 ? '#fff' : '#C8102E'; cx.fillRect(0, i * 200 / 13, 380, 200 / 13 + 1); } cx.fillStyle = '#1B2F6B'; cx.fillRect(0, 0, 160, 108); cx.fillStyle = '#fff'; for (let r = 0; r < 9; r++) for (let q = 0; q < (r % 2 ? 5 : 6); q++) { cx.beginPath(); cx.arc(13 + q * 27 + (r % 2) * 13, 8 + r * 11.5, 3.2, 0, 7); cx.fill(); } }
  else if (kind === 'uk') { cx.fillStyle = '#012169'; cx.fillRect(0, 0, 380, 200); const L = (wd, col) => { cx.strokeStyle = col; cx.lineWidth = wd; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(380, 200); cx.moveTo(380, 0); cx.lineTo(0, 200); cx.stroke(); }; L(40, '#fff'); L(13, '#C8102E'); cx.fillStyle = '#fff'; cx.fillRect(157, 0, 66, 200); cx.fillRect(0, 67, 380, 66); cx.fillStyle = '#C8102E'; cx.fillRect(170, 0, 40, 200); cx.fillRect(0, 80, 380, 40); }
  const g = new THREE.PlaneGeometry(w, h, 16, 4); g.translate(w / 2, 0, 0);
  const m = new THREE.Mesh(g, new THREE.MeshToonMaterial({ map: tex(c), side: THREE.DoubleSide, gradientMap: grad }));
  m.userData.base = g.attributes.position.array.slice(); m.userData.w = w;
  m.userData.wave = (t) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = m.userData.base[i * 3]; p.setZ(i, Math.sin(x * 2.2 - t * 6) * 0.12 * (x / w) * w * 0.35); } p.needsUpdate = true; };
  return m;
}
export const GRAD = grad;
