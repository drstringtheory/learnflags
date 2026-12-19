import { THREE, makeBall, rng, v3, gradientBG } from './lib.js';
import * as SETS from './sets.js';
import { buildShots } from './shots.js';
import { drawOverlay, setWords } from './overlay.js';

const W = 1080, H = 1920;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setPixelRatio(1); renderer.outputColorSpace = THREE.SRGBColorSpace;
const out = document.createElement('canvas'); out.width = W; out.height = H; const octx = out.getContext('2d');
document.body.appendChild(out);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 3000);
const hemi = new THREE.HemisphereLight('#ffffff', '#7a8a70', 1.2); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 1.8); sun.position.set(30, 60, 40); scene.add(sun);
const amb = new THREE.AmbientLight('#ffffff', 0.3); scene.add(amb);
const LIGHTS = {
  day: ['#ffffff', '#7a8a70', 1.2, '#fff6e5', 1.9, 0.35], morning: ['#fff3d6', '#8a8a70', 1.15, '#ffe2b0', 1.8, 0.35],
  sunrise: ['#ffd6a8', '#6a5a70', 1.0, '#ffb070', 1.8, 0.3], sunset: ['#ffc59a', '#6a5a70', 1.0, '#ff9a5a', 1.9, 0.3],
  dusk: ['#b9a2ff', '#5a4a70', 0.9, '#ffb08a', 1.3, 0.35], night: ['#3a4a8a', '#101020', 0.55, '#9fb5ff', 0.6, 0.15],
  stage: ['#c9b8ff', '#3a2050', 1.0, '#ffffff', 2.0, 0.3], stageDark: ['#6a5aa0', '#1a1030', 0.6, '#ffe9c0', 1.7, 0.12],
  indoor: ['#fff1dc', '#9a8060', 1.25, '#fff3e0', 1.4, 0.4],
};
const BGS = { sunrise: gradientBG('#ff9a62', '#ffe2b8', '#ffc38a'), sunset: gradientBG('#5b3f99', '#ffb27a', '#ff7f6e') };

const S = {};
for (const k of ['nyc', 'tokyo', 'stage', 'store', 'station', 'classroom', 'suburb', 'nightCity', 'ocean', 'energy', 'vending', 'farm']) { S[k] = SETS[k](); S[k].g.visible = false; scene.add(S[k].g); }
// crowd set
{ const g = new THREE.Group(); const o = { g, bg: gradientBG('#5fb3ff', '#d9f1ff') }; const R = rng(99);
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshToonMaterial({ color: '#8a8f98' })); g.add(gr);
  o.balls = []; for (let i = 0; i < 140; i++) { const b = makeBall('us', { r: 0.6 + R() * 0.2, acc: i % 3 === 0 ? 'cap' : 'none' }); b.position.set((R() - 0.5) * 34, 0, -R() * 40 + 2); b.rotation.y = (R() - 0.5) * 0.8; b.userData.ph = R(); g.add(b); o.balls.push(b); }
  for (let z = -20; z > -120; z -= 14) [-1, 1].forEach((s, k) => { const h = 25 + (Math.abs(z) * 7 + k * 13) % 30; const m = new THREE.Mesh(new THREE.BoxGeometry(12, h, 11), new THREE.MeshToonMaterial({ color: ['#c9a27e', '#9aa7b8', '#d8c3a5'][Math.abs(z / 14 + k) % 3 | 0] })); m.position.set(s * 26, h / 2, z - 30); g.add(m); });
  S.crowd = o; g.visible = false; scene.add(g); }

const shots = buildShots(S);
window.SHOTS = shots.map(s => [s.t0, s.t1, s.set]);
let words = await (await fetch('words.json')).json(); setWords(words);
await document.fonts.load('900 80px Inter'); await document.fonts.load('700 40px Inter');

function shake(t, amt) { return v3(Math.sin(t * 37.1) * amt + Math.sin(t * 23.3) * amt * 0.6, Math.sin(t * 41.7) * amt * 0.8, Math.sin(t * 29.9) * amt * 0.5); }

window.renderFrame = (t, q = 0.9) => {
  const shot = shots.find(s => t >= s.t0 && t < s.t1) || shots[shots.length - 1];
  for (const k in S) S[k].g.visible = (k === shot.set);
  const set = S[shot.set];
  scene.background = shot.bg ? BGS[shot.bg] : set.bg;
  const L = LIGHTS[shot.light || 'day']; hemi.color.set(L[0]); hemi.groundColor.set(L[1]); hemi.intensity = L[2]; sun.color.set(L[3]); sun.intensity = L[4]; amb.intensity = L[5];
  scene.fog = shot.set === 'suburb' || shot.set === 'farm' || shot.set === 'ocean' ? new THREE.Fog(shot.set === 'ocean' ? '#cfeaff' : '#dff3ff', 150, 900) : null;
  const u = (t - shot.t0) / (shot.t1 - shot.t0);
  shot.update(t, u);
  if (shot.water) { const o = S.ocean, p = o.water.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = o.wbase[i * 3], z = o.wbase[i * 3 + 2]; p.setY(i, Math.sin(x * 0.05 + t * 1.5) * 0.6 + Math.cos(z * 0.07 + t * 1.2) * 0.5); } p.needsUpdate = true; o.water.geometry.computeVertexNormals(); }
  const c = shot.cam(u);
  // subtle handheld drift + shake
  const sh = (shot.shake ? shot.shake(u) : 0);
  const drift = v3(Math.sin(t * 0.9) * 0.05, Math.sin(t * 1.3) * 0.04, 0);
  camera.position.copy(c.pos).add(drift).add(shake(t, sh));
  camera.fov = c.fov; camera.updateProjectionMatrix(); camera.lookAt(c.look.clone().add(shake(t + 3, sh * 0.5)));
  renderer.render(scene, camera);
  // composite with punch-in on cuts
  const since = t - shot.t0; const punch = shot.t0 > 0 ? 1 + 0.06 * Math.max(0, 1 - since / 0.18) : 1;
  octx.save(); octx.translate(W / 2, H / 2); octx.scale(punch, punch); octx.drawImage(renderer.domElement, -W / 2, -H / 2); octx.restore();
  drawOverlay(octx, t, shot);
  return out.toDataURL('image/jpeg', q);
};
window.READY = true;
