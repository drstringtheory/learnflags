import { THREE, v3, gradientBG } from './lib.js';
import * as COMMON from './sets_common.js';
import * as UK from './sets_uk.js';
import * as US from './sets_us.js';
import { buildShots, CONFIG } from './shots.js';
import { drawOverlay, setWords, setConfig } from './overlay.js';

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, logarithmicDepthBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1); renderer.outputColorSpace = THREE.SRGBColorSpace;
const out = document.createElement('canvas'); out.width = W; out.height = H; const octx = out.getContext('2d'); document.body.appendChild(out);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.2, 5000);
const hemi = new THREE.HemisphereLight('#ffffff', '#7a8a70', 1.2); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 1.8); sun.position.set(30, 60, 40); scene.add(sun);
const amb = new THREE.AmbientLight('#ffffff', 0.3); scene.add(amb);
const LIGHTS = {
  day: ['#ffffff', '#7a8a70', 1.2, '#fff6e5', 1.9, 0.35], uk: ['#eef4ff', '#7a8070', 1.25, '#fff3e0', 1.6, 0.42],
  sunset: ['#ffc59a', '#6a5a70', 1.0, '#ff9a5a', 1.9, 0.3], stage: ['#c9b8ff', '#3a2050', 1.0, '#ffffff', 2.0, 0.3],
  stageDark: ['#6a5aa0', '#1a1030', 0.6, '#ffe9c0', 1.7, 0.12], indoor: ['#fff1dc', '#9a8060', 1.25, '#fff3e0', 1.4, 0.4], warm: ['#ffe2b8', '#6b4a33', 1.0, '#ffd59a', 1.3, 0.35],
};
const S = {};
S.map = await COMMON.map();
S.stage = COMMON.stage('us', 'uk', 'cap', 'beanie');
for (const k of ['london', 'countryside', 'coastUK', 'hospital', 'supermarket', 'westminster', 'polling']) S[k] = UK[k]();
for (const k of ['nyc', 'plaza', 'desert', 'energy', 'library', 'farm', 'capitol', 'chamber']) S[k] = US[k]();
for (const k in S) { S[k].g.visible = false; scene.add(S[k].g); }

const shots = buildShots(S);
setConfig(CONFIG);
window.SHOTS = shots.map(s => [s.t0, s.t1, s.set]);
setWords(await (await fetch('words.json')).json());
await document.fonts.load('900 80px Inter'); await document.fonts.load('700 40px Inter');

const curveCache = new WeakMap();
function shake(t, amt) { return v3(Math.sin(t * 37.1) * amt + Math.sin(t * 23.3) * amt * 0.6, Math.sin(t * 41.7) * amt * 0.8, Math.sin(t * 29.9) * amt * 0.5); }

function setFrame(t) {
  const shot = shots.find(s => t >= s.t0 && t < s.t1) || shots[shots.length - 1];
  for (const k in S) S[k].g.visible = (k === shot.set);
  const set = S[shot.set];
  scene.background = shot.bg ? (typeof shot.bg === 'string' ? (curveCache[shot.bg] ||= gradientBG(...shot.bg.split('|'))) : shot.bg) : set.bg;
  const L = LIGHTS[shot.light || 'day']; hemi.color.set(L[0]); hemi.groundColor.set(L[1]); hemi.intensity = L[2]; sun.color.set(L[3]); sun.intensity = L[4]; amb.intensity = L[5];
  scene.fog = shot.fog ? new THREE.Fog(shot.fog[0], shot.fog[1], shot.fog[2]) : null;
  const u = (t - shot.t0) / (shot.t1 - shot.t0);
  set.life.forEach(f => f(t));
  shot.update && shot.update(t, u);
  const c = shot.cam(u);
  const sh = shot.shake ? shot.shake(u) : 0;
  const drift = v3(Math.sin(t * 0.9) * 0.04, Math.sin(t * 1.3) * 0.03, 0);
  camera.position.copy(c.pos).add(drift).add(shake(t, sh));
  camera.fov = c.fov; camera.updateProjectionMatrix(); camera.lookAt(c.look.clone().add(shake(t + 3, sh * 0.5)));
  if (c.roll) camera.rotateZ(c.roll);
  return { shot, set, u };
}

window.renderFrame = (t, q = 0.9) => {
  const { shot } = setFrame(t);
  renderer.render(scene, camera);
  const since = t - shot.t0; const punch = shot.t0 > 0 && !shot.noPunch ? 1 + 0.05 * Math.max(0, 1 - since / 0.2) : 1;
  octx.save(); octx.translate(W / 2, H / 2); octx.scale(punch, punch); octx.drawImage(renderer.domElement, -W / 2, -H / 2); octx.restore();
  drawOverlay(octx, t, shot);
  return out.toDataURL('image/jpeg', q);
};

// ---------- collision check ----------
const isAncestor = (a, b) => { let p = b.parent; while (p) { if (p === a) return true; p = p.parent; } return false; };
const visibleDeep = o => { let p = o; while (p) { if (!p.visible) return false; p = p.parent; } return true; };
function shapeOf(obj) {
  if (obj.userData.r && obj.userData.inner) { // countryball -> sphere
    const c = new THREE.Vector3(); obj.userData.inner.getWorldPosition(c); const s = new THREE.Vector3(); obj.getWorldScale(s);
    return { type: 's', c, r: obj.userData.r * s.x * 0.97 };
  }
  const b = new THREE.Box3();
  obj.updateWorldMatrix(true, true);
  obj.traverse(ch => { if (ch.isMesh && ch.visible && ch.material !== undefined && !ch.material.transparent && ch.geometry && !(ch.material.side === THREE.BackSide) && !ch.userData.noCollide) { ch.geometry.computeBoundingBox(); const bb = ch.geometry.boundingBox.clone().applyMatrix4(ch.matrixWorld); if (bb.max.y - bb.min.y > 0.06 || bb.max.x - bb.min.x > 0.06) b.union(bb); } });
  b.expandByScalar(-0.03); return { type: 'b', b };
}
function hit(A, B) {
  if (A.type === 's' && B.type === 's') return A.c.distanceTo(B.c) < A.r + B.r;
  if (A.type === 'b' && B.type === 'b') return A.b.intersectsBox(B.b);
  const s = A.type === 's' ? A : B, b = A.type === 'b' ? A : B; return b.b.distanceToPoint(s.c) < s.r;
}
window.checkCollisions = (t) => {
  const { set, shot } = setFrame(t); scene.updateMatrixWorld(true);
  const actors = set.actors.filter(visibleDeep), solids = set.solids.filter(visibleDeep);
  const sh = new Map(); [...actors, ...solids].forEach(o => sh.set(o, shapeOf(o)));
  const res = [];
  const name = o => (o.userData.kind ? 'ball:' + o.userData.kind : 'obj') + '@' + o.getWorldPosition(new THREE.Vector3()).toArray().map(v => v.toFixed(1)).join(',');
  for (let i = 0; i < actors.length; i++) {
    for (let j = i + 1; j < actors.length; j++) { const a = actors[i], b = actors[j]; if (isAncestor(a, b) || isAncestor(b, a)) continue; if (hit(sh.get(a), sh.get(b))) res.push(name(a) + ' x ' + name(b)); }
    for (const s of solids) { const a = actors[i]; if (isAncestor(a, s) || isAncestor(s, a)) continue; if (hit(sh.get(a), sh.get(s))) res.push(name(a) + ' x SOLID ' + name(s)); }
  }
  return { shot: shot.set, t, res };
};
window.READY = true;
