import { THREE, v3, lerp, ease, easeOut, easeIn, backOut, clamp, hop, idle, walk, poofAt } from './lib.js';
import { mapPos } from './sets_common.js';
import { txt, pill, flagCircle, card, stamp, bar, fmt } from './overlay.js';

// ---------- smooth camera helpers ----------
const glide = u => { u = clamp(u); return 0.3 * u + 0.7 * (0.5 - 0.5 * Math.cos(Math.PI * u)); }; // never fully stops at cuts
const P = (pts, looks, fov = 50, e = glide) => {
  const cp = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), cl = new THREE.CatmullRomCurve3(looks.length > 1 ? looks : [looks[0], looks[0].clone().add(v3(0, 0, -0.001))], false, 'centripetal');
  return (u) => ({ pos: cp.getPoint(clamp(e(u))), look: cl.getPoint(clamp(e(u))), fov: typeof fov === 'function' ? fov(u) : fov });
};
const orbit = (c, rad0, rad1, h0, h1, a0, a1, fov = 46, ly = 1.2) => (u) => { const k = glide(u); const a = lerp(a0, a1, k), r = lerp(rad0, rad1, k); return { pos: v3(c.x + Math.sin(a) * r, lerp(h0, h1, k), c.z + Math.cos(a) * r), look: v3(c.x, ly, c.z), fov }; };

// ---------- stage helpers ----------
function stageBase(S, t, opts = {}) {
  const s = S.stage;
  s.trophy.visible = !!opts.trophy; s.confetti.visible = !!opts.confetti;
  s.spots.forEach((sp, k) => { sp.rotation.z = Math.sin(t * 1.3 + k * 2) * 0.35; sp.rotation.x = Math.cos(t * 1.1 + k) * 0.15; sp.visible = true; });
  s.a.position.set(-1.5, 0, 0.5); s.b.position.set(1.5, 0, 0.5); s.a.rotation.set(0, 0.35, 0); s.b.rotation.set(0, -0.35, 0);
  s.a.userData.body.rotation.set(0, 0, 0); s.b.userData.body.rotation.set(0, 0, 0);
  idle(s.a, t, 0); idle(s.b, t, 1.5);
}
const roundCard = (S, t) => { stageBase(S, t); S.stage.a.setExpr('determined'); S.stage.b.setExpr('determined'); hop(S.stage.a, t, { amp: 0.15, freq: 2.5 }); hop(S.stage.b, t, { amp: 0.15, freq: 2.5, phase: 0.5 }); };
function pointShot(S, t, u, who) {
  stageBase(S, t);
  const w = who === 'a' ? S.stage.a : S.stage.b, l = who === 'a' ? S.stage.b : S.stage.a;
  w.setExpr(u < 0.15 ? 'surprised' : 'happy'); l.setExpr(u < 0.5 ? 'surprised' : 'sad');
  hop(w, t, { amp: 0.9, freq: 2.4 }); w.userData.body.rotation.y = t * 6;
  l.userData.body.rotation.z = Math.sin(t * 3) * 0.06;
}
const RC = (from) => P([from, v3(0, 2.4, 11.5)], [v3(0, 2.5, 0), v3(0, 1.1, 0.5)], 50, easeOut);
const PTa = P([v3(1, 2.6, 11.5), v3(-2.5, 2.4, 10.5)], [v3(-1, 2.0, 0.5), v3(-1.4, 2.0, 0.5)], 45);
const PTb = P([v3(-1, 2.6, 11.5), v3(2.5, 2.4, 10.5)], [v3(1, 2.0, 0.5), v3(1.4, 2.0, 0.5)], 45);

export function buildShots(S) {
  const shots = []; const add = (t0, t1, set, cam, update, extra = {}) => shots.push({ t0, t1, set, cam, update, ...extra });
  const M = S.map, L = S.london, N = S.nyc;
  const mapReset = () => { M.usLabel.visible = true; M.old.forEach(b => poofAt(b.userData.poof, 0)); M.ghost.visible = false; M.oregon.visible = false; M.oregonLabel.visible = false; M.cloudLayer.forEach(c => c.visible = false); };

  // ===== HOOK: map fly-in =====
  add(0, 2.3, 'map', P([v3(-36, 50, 42), v3(-31, 44, 36)], [v3(-35, 0, 1), v3(-31, 0, 0)], 50), (t, u) => {
    mapReset(); M.usLabel.visible = !(t > 1.1 && t < 2.4); M.old.forEach((b, k) => { const pu = (t - 1.4 - (k % 6) * 0.05) / 0.5; b.visible = pu <= 0; if (pu > 0) poofAt(b.userData.poof, pu, 2.2); else { poofAt(b.userData.poof, 0); hop(b, t, { amp: 0.2, freq: 1.8, phase: b.userData.ph }); b.setExpr('calm'); } });
    M.young.forEach(b => { b.setExpr(t > 1.8 ? 'shock' : 'smile'); hop(b, t, { amp: 0.25, freq: 2, phase: b.userData.ph }); });
  }, { light: 'day', noPunch: true });
  add(2.3, 4.15, 'map', P([v3(-31, 44, 36), v3(5, 46, 20), v3(42, 20, 4), v3(45, 3.4, -9)], [v3(-31, 0, 0), v3(20, 0, -8), v3(45, 0, -14), v3(45.2, 1.2, -14.5)], 50, u => easeIn(u) * 0.6 + glide(u) * 0.4), (t, u) => {
    mapReset(); M.old.forEach(b => { b.visible = false; poofAt(b.userData.poof, 0); }); M.young.forEach(b => { b.setExpr('shock'); hop(b, t, { amp: 0.3, freq: 2.5, phase: b.userData.ph }); });
    // dive-through clouds in the last 30 %
    const cu = (u - 0.62) / 0.38; M.cloudLayer.forEach((c, k) => { c.visible = cu > 0; const a = k * 2.4; c.position.set(45 + Math.cos(a) * (1.5 + k % 4), 4.2 + (k % 5) * 0.6, -9.5 - (k % 6) * 0.5 + Math.sin(a) * 1.5); c.scale.setScalar((0.8 + (k % 3) * 0.4) * clamp(cu * 3)); });
  }, { light: 'day', flashOut: true });
  add(4.15, 6.3, 'london', P([v3(3, 42, 26), v3(4, 14, 20), v3(5, 2.4, 13.5)], [v3(-4, 40, -190), v3(-2, 8, -60), v3(4, 1.6, -4)], 50), (t, u) => {
    L.old.forEach((b, k) => { const pu = (t - 4.35 - k * 0.06) / 0.5; b.visible = pu <= 0; poofAt(L.poofs[k], pu, 1.4); });
    L.hero.setExpr(t > 4.7 ? 'shock' : 'surprised'); idle(L.hero, t, 0); L.hero.rotation.y = -0.9 + Math.sin(t * 2.5) * 0.4;
  }, { light: 'uk', flashIn: true, fog: ['#dfe8f0', 120, 420] });
  add(6.3, 7.33, 'stage', orbit(v3(0, 0, 0.5), 12.5, 11.2, 2.4, 2.2, -0.35, 0.15, 46, 1.1), (t, u) => { stageBase(S, t); S.stage.a.setExpr('grit'); S.stage.b.setExpr('grit'); hop(S.stage.a, t, { amp: 0.2, freq: 3 }); hop(S.stage.b, t, { amp: 0.2, freq: 3, phase: 0.5 }); }, { light: 'stage' });

  // ===== DAY ONE / numbers =====
  add(7.33, 9.0, 'nyc', P([v3(-1, 1.4, 22), v3(1, 2.8, 12)], [v3(0, 3, -40), v3(0, 4, -60)], 50), (t, u) => {
    N.old.forEach((b, k) => { const pu = (t - 7.45 - k * 0.08) / 0.5; b.visible = pu <= 0; poofAt(N.poofs[k], pu, 1.4); }); N.hero.setExpr('surprised'); idle(N.hero, t, 0);
  }, { light: 'day', fog: ['#dff2ff', 150, 500] });
  add(9.0, 10.9, 'nyc', (u) => { const z = 6 - glide(u) * 6; return { pos: v3(0.5, 7.5, z + 12), look: v3(7.5, 1.2, z - 8), fov: 50 }; }, (t, u) => { N.old.forEach(b => b.visible = false); N.poofs.forEach(p => poofAt(p, 0)); N.hero.visible = false; }, { light: 'day', fog: ['#dff2ff', 150, 500] });
  add(10.9, 12.55, 'plaza', P([v3(0, 6, 14), v3(0, 20, 30)], [v3(0, 1, -2), v3(0, 0, -10)], 55), (t, u) => {
    S.plaza.balls.forEach((b, k) => { hop(b, t, { amp: 0.35, freq: 2.2, phase: b.userData.ph }); });
  }, { light: 'day' });
  add(12.55, 13.4, 'london', P([v3(8.4, 1.7, 7.5), v3(8.0, 1.6, 6.8)], [v3(10.4, 1.3, 3), v3(10.4, 1.3, 3)], 42), (t, u) => {
    L.old.forEach(b => b.visible = false); L.poofs.forEach(p => poofAt(p, 0)); L.hero.visible = true; L.hero.setExpr('worried'); L.hero.rotation.y = -1.1 + Math.sin(t * 3) * 0.5; idle(L.hero, t, 0);
  }, { light: 'uk', fog: ['#dfe8f0', 120, 420] });
  add(13.4, 15.19, 'london', P([v3(-3.5, 6.5, 16), v3(1.5, 4.0, 11)], [v3(0, 0.5, -4), v3(0, 0.8, -6)], 50), (t, u) => { L.old.forEach(b => b.visible = false); L.hero.setExpr('worried'); }, { light: 'uk', fog: ['#dfe8f0', 120, 420] });

  // ===== ROUND 1: SIZE =====
  add(15.19, 16.65, 'stage', RC(v3(0, 7, 16)), (t) => roundCard(S, t), { light: 'stage', round: 1 });
  add(16.65, 18.3, 'map', P([v3(-54.5, 30, 15), v3(-55.7, 25, 11.5)], [v3(-55.2, 0, -5.5), v3(-55.7, 0, -5.5)], 50), (t, u) => {
    mapReset(); M.old.forEach(b => b.visible = false); M.young.forEach(b => { b.setExpr('surprised'); idle(b, t, b.userData.ph * 6); });
    M.oregon.visible = true; M.oregonLabel.visible = u > 0.15;
    const k = easeOut(clamp(u / 0.75)); M.ghost.visible = true;
    const p = M.ghostStart.clone().lerp(M.oregonC, k); p.y = 1.5 + Math.sin(k * Math.PI) * 10; M.ghost.position.copy(p);
    M.ghost.scale.set(lerp(1, 0.817, k), 1, 1); M.ghost.rotation.y = Math.sin(k * Math.PI) * 0.2;
  }, { light: 'day' });
  add(18.3, 20.5, 'countryside', (u) => { const x = lerp(-20, 20, glide(u)); return { pos: v3(x + 16, 5.5, 26), look: v3(x - 2, 2, 0), fov: 50 }; }, (t, u) => { S.countryside.train.position.x = lerp(-35, 45, u) + 0; }, { light: 'uk', fog: ['#e3edf5', 150, 600] });
  add(20.5, 22.99, 'desert', P([v3(3, 2.0, 6), v3(4, 12, 20), v3(2, 70, 60)], [v3(0, 1.5, -30), v3(0, 0, -200), v3(0, 0, -800)], 52), (t, u) => {
    const D = S.desert; D.car.position.set(2, 0, -u * 60); D.car.rotation.y = Math.PI; D.driver.setExpr(u < 0.5 ? 'worried' : 'sleepy'); D.truck.position.set(-2, 0, -40 + u * 70);
  }, { light: 'day', fog: ['#f3e2c6', 300, 1600] });
  add(22.99, 24.39, 'stage', PTb, (t, u) => pointShot(S, t, u, 'b'), { light: 'stage', point: 'b' });

  // ===== ROUND 2: ENERGY =====
  add(24.39, 26.32, 'stage', RC(v3(-12, 3, 7)), (t) => roundCard(S, t), { light: 'stage', round: 2 });
  add(26.32, 29.07, 'coastUK', P([v3(46, 16, 70), v3(30, 20, 56)], [v3(-10, 4, -30), v3(-25, 8, -50)], 50), (t, u) => { const C = S.coastUK; C.tanker.position.set(4, 0, 18 - u * 30); C.tanker.rotation.z = Math.sin(t * 1.4) * 0.025; }, { light: 'uk', fog: ['#dfe9f2', 150, 700] });
  add(29.07, 31.25, 'energy', P([v3(-3, 2.2, 15), v3(0, 3.2, 12.5)], [v3(8, 5, -25), v3(6, 6, -25)], 52), (t, u) => { S.energy.kid.setExpr('happy'); hop(S.energy.kid, t, { amp: 0.4, freq: 2 }); }, { light: 'sunset' });
  add(31.25, 32.74, 'stage', PTa, (t, u) => pointShot(S, t, u, 'a'), { light: 'stage', point: 'a' });

  // ===== ROUND 3: DOCTORS =====
  add(32.74, 34.61, 'stage', RC(v3(10, 1, 10)), (t) => roundCard(S, t), { light: 'stage', round: 3 });
  add(34.61, 36.94, 'hospital', (u) => { const z = lerp(14, -6, glide(u)); return { pos: v3(-0.2, 2.6, z), look: v3(0.3, 1.4, z - 12), fov: 52 }; }, (t, u) => { const H = S.hospital; H.gurney.position.set(0, 0, lerp(-8, -30, u)); H.gurney.rotation.y = Math.PI; walk(H.pusher, t, 1.2); }, { light: 'indoor' });
  add(36.94, 39.44, 'hospital', P([v3(-8, 4.5, -86), v3(4, 4.0, -88)], [v3(-2, 1.2, -104), v3(1, 1.2, -104)], 50), (t, u) => { const H = S.hospital; H.gurney.position.set(0, 0, -60); H.wardDocs.forEach((d, k) => { d.rotation.y = Math.PI + Math.sin(t * 1.5 + k) * 0.5; idle(d, t, k); d.setExpr(k === 1 ? 'happy' : 'determined'); }); }, { light: 'indoor' });
  add(39.44, 41.3, 'library', P([v3(5, 4, 9), v3(2.5, 3.2, 6.5)], [v3(0, 2, -1), v3(0, 2.2, -1)], 48), (t, u) => {
    const Lb = S.library; Lb.grad.visible = false; Lb.student.setExpr(u < 0.5 ? 'determined' : 'worried');
    Lb.stacks.forEach((st, k) => st.children.forEach((b, j) => b.visible = j < Math.floor(clamp(u * 1.3) * 7 + (k % 2))));
  }, { light: 'warm' });
  add(41.3, 43.22, 'library', P([v3(-2, 4.2, 10.5), v3(0, 3.6, 9.5)], [v3(0.8, 2.2, -1), v3(1.2, 2.2, -1)], 48), (t, u) => {
    const Lb = S.library; Lb.stacks.forEach((st, k) => st.children.forEach((b, j) => b.visible = j < 7 + Math.floor(u * 5)));
    Lb.student.setExpr(u < 0.6 ? 'sleepy' : 'surprised'); Lb.grad.visible = u > 0.62; if (Lb.grad.visible) { hop(Lb.grad, t, { amp: 0.5, freq: 2.2 }); Lb.grad.setExpr('happy'); }
  }, { light: 'warm' });
  add(43.22, 44.79, 'stage', PTb, (t, u) => pointShot(S, t, u, 'b'), { light: 'stage', point: 'b' });

  // ===== ROUND 4: FOOD =====
  add(44.79, 46.38, 'stage', RC(v3(0, 15, 5)), (t) => roundCard(S, t), { light: 'stage', round: 4 });
  add(46.38, 49.59, 'supermarket', (u) => { const z = lerp(12, 2, glide(u)); return { pos: v3(0.6, 2.4, z), look: v3(-0.5, 1.6, z - 12), fov: 54 }; }, (t, u) => { const Sm = S.supermarket; Sm.shopper.position.set(0, 0, lerp(3, -6, u)); Sm.shopper.rotation.y = Math.PI + Math.sin(t * 2) * 0.7; walk(Sm.shopper, t, 0.8); Sm.shopper.setExpr(u < 0.4 ? 'surprised' : 'worried'); }, { light: 'indoor' });
  add(49.59, 51.0, 'farm', P([v3(-50, 60, 50), v3(-10, 40, 30)], [v3(0, 0, -60), v3(4, 0, -40)], 55), (t, u) => { const F = S.farm; F.combines[0].position.set(2, 0, 4 - (t - 49.59) * 3); F.combines[0].rotation.y = Math.PI; F.combines[1].position.set(-60, 0, -40 - (t - 49.59) * 3); F.combines[1].rotation.y = Math.PI; F.dust.forEach((d, k) => { d.position.set(2 + Math.sin(k) * 1.5, 1 + (k % 3), F.combines[0].position.z + 4 + k * 0.8); }); }, { light: 'day', fog: ['#e7f7ff', 300, 1500] });
  add(51.0, 52.16, 'farm', P([v3(26, 7, 7), v3(25, 7.5, 2)], [v3(2, 2.5, -2), v3(2, 2.8, -6)], 50), (t, u) => { const F = S.farm; F.combines[0].position.set(2, 0, 4 - (t - 49.59) * 3); F.combines[0].rotation.y = Math.PI; F.farmer.rotation.y = -Math.PI / 2 + 0.4; F.farmer.setExpr('smug'); F.dust.forEach((d, k) => d.position.set(2 + Math.sin(k) * 1.5, 1 + (k % 3), F.combines[0].position.z + 4 + k * 0.8)); }, { light: 'day', fog: ['#e7f7ff', 300, 1500] });
  add(52.16, 53.35, 'stage', PTa, (t, u) => pointShot(S, t, u, 'a'), { light: 'stage', point: 'a' });

  // ===== FINAL ROUND: WHO'S IN CHARGE =====
  add(53.35, 54.27, 'stage', P([v3(0, 1.6, 16), v3(0, 1.7, 13)], [v3(0, 1.1, 0.5)], 45), (t) => { stageBase(S, t); S.stage.a.setExpr('grit'); S.stage.b.setExpr('grit'); S.stage.a.rotation.y = 1.2; S.stage.b.rotation.y = -1.2; }, { light: 'stageDark' });
  add(54.27, 56.19, 'stage', RC(v3(0, 2, 18)), (t) => roundCard(S, t), { light: 'stageDark', round: 'final' });
  add(56.19, 58.8, 'capitol', P([v3(-4, 2.2, 23), v3(-2, 3.6, 20)], [v3(-2.5, 2.4, 6), v3(-2.5, 4, 0)], 50), (t, u) => { const C = S.capitol; C.kid.setExpr(u < 0.45 ? 'surprised' : 'shock'); C.kid.rotation.y = -0.6; idle(C.kid, t, 0); }, { light: 'day' });
  add(58.8, 60.73, 'chamber', P([v3(0, 7, 14), v3(3, 5.5, 10)], [v3(0, 1, -8), v3(0, 1.5, -10)], 52), (t, u) => { const C = S.chamber; C.kid.setExpr('worried'); walk(C.kid, t, 0.8); C.kid.rotation.y = Math.PI + Math.sin(t) * 0.6; }, { light: 'warm' });
  add(60.73, 62.51, 'chamber', P([v3(0, 4.6, -6), v3(0, 4.9, -9.2)], [v3(0, 4.6, -14.4)], 44), (t, u) => { S.chamber.kid.setExpr('sad'); }, { light: 'warm' });
  add(62.51, 65.4, 'westminster', P([v3(12, 5.5, 26), v3(15, 5.8, 23)], [v3(58, 10, -70), v3(62, 9, -70)], 55), (t, u) => { const Wm = S.westminster; Wm.campaigner.setExpr('happy'); hop(Wm.campaigner, t, { amp: 0.35, freq: 2.2 }); Wm.placard.rotation.z = Math.sin(t * 4) * 0.15; Wm.supporters.forEach((b, k) => { hop(b, t, { amp: 0.25, freq: 2.4, phase: k * 0.25 }); b.rotation.y = Math.atan2(20 - b.position.x, 12 - b.position.z); }); }, { light: 'uk', fog: ['#e1eaf2', 150, 600] });
  add(65.4, 68.09, 'polling', P([v3(-2, 3.6, 13), v3(0, 3.0, 11)], [v3(5, 1.4, 0), v3(5.5, 1.5, -1)], 50), (t, u) => {
    const Pl = S.polling; Pl.queue.forEach((b, k) => { idle(b, t, k); b.setExpr(k === 0 && u > 0.4 ? 'happy' : k % 2 ? 'smile' : 'calm'); });
    const pu = clamp((u - 0.25) / 0.3); Pl.paper.position.set(5.5, lerp(2.6, 2.1, pu), lerp(-1.7, -3, pu)); Pl.paper.rotation.set(-Math.PI / 2 * (1 - pu), 0, 0); Pl.paper.visible = pu < 1;
  }, { light: 'indoor' });

  // ===== REVEAL =====
  add(68.09, 70.3, 'stage', (u) => ({ pos: v3(Math.sin(u * 0.6 - 0.3) * lerp(14, 11.5, glide(u)), lerp(2.5, 2.0, u), Math.cos(u * 0.6 - 0.3) * lerp(14, 11.5, glide(u))), look: v3(0, 1.3, 0.5), fov: 45 }), (t, u) => { stageBase(S, t); S.stage.a.setExpr('worried'); S.stage.b.setExpr('worried'); S.stage.spots.forEach((sp, k) => sp.rotation.z = Math.sin(t * 6 + k * 2) * 0.5); }, { light: 'stageDark' });
  add(70.3, 72.25, 'stage', P([v3(0, 1.9, 9.5), v3(0, 1.8, 8)], [v3(0, 1.3, 0.5)], 45), (t, u) => { stageBase(S, t); const s = S.stage; s.a.setExpr('worried'); s.b.setExpr('worried'); s.a.userData.body.rotation.z = Math.sin(t * 30) * 0.02; s.b.userData.body.rotation.z = Math.sin(t * 30 + 1) * 0.02; s.spots.forEach((sp, k) => sp.rotation.z = Math.sin(t * 9 + k * 2) * 0.55); }, { light: 'stageDark', shake: u => u * 0.03 });
  add(72.25, 73.79, 'stage', P([v3(0.8, 2.4, 8), v3(1.0, 2.8, 9.5)], [v3(1.0, 1.8, 0.5), v3(0.6, 1.9, 0.5)], 48), (t, u) => {
    stageBase(S, t, { trophy: true, confetti: true }); const s = S.stage; s.spots[0].visible = false; s.spots[2].visible = false; s.spots[1].rotation.set(0, 0, -0.13);
    s.b.setExpr('happy'); hop(s.b, t, { amp: 0.7, freq: 2.2 }); s.a.setExpr('smile'); idle(s.a, t, 0);
    s.trophy.position.set(1.5, lerp(9, 2.9, easeOut(u * 2.5)) + s.b.userData.body.position.y, 0.5); s.trophy.rotation.y = t * 2;
    const tt = t - 72.25; s.confetti.children.forEach(c => { const d = c.userData; c.position.set(d.x + Math.sin(tt * 2 + d.ph) * 0.4, d.y0 - tt * d.sp * 3, d.z); c.rotation.set(tt * d.rs, tt * d.rs * 0.7, 0); });
  }, { light: 'stage' });
  add(73.79, 75.19, 'stage', P([v3(-0.6, 2.2, 9.5), v3(-1.0, 2.3, 8.8)], [v3(-1.2, 1.7, 0.5)], 44), (t, u) => {
    stageBase(S, t, { trophy: true, confetti: true }); const s = S.stage; s.a.setExpr(u < 0.5 ? 'smug' : 'determined'); s.a.rotation.y = 0.1; s.b.setExpr('happy');
    s.trophy.position.set(1.5, 2.9, 0.5); const tt = t - 72.25; s.confetti.children.forEach(c => { const d = c.userData; c.position.set(d.x + Math.sin(tt * 2 + d.ph) * 0.4, ((d.y0 - tt * d.sp * 3) % 22 + 22) % 22 - 2, d.z); });
  }, { light: 'stage' });
  add(75.19, 80.4, 'stage', P([v3(0, 2.0, 12.5), v3(0, 1.9, 10.8)], [v3(0, 1.3, 0.5)], 45), (t, u) => {
    stageBase(S, t, { trophy: true, confetti: true }); const s = S.stage; s.a.rotation.y = 0.15; s.b.rotation.y = -0.15; s.a.setExpr('smile'); s.b.setExpr('smile'); s.trophy.position.set(1.5, 2.9, 0.5); s.trophy.rotation.y = t * 1.5;
    const tt = t - 72.25; s.confetti.children.forEach(c => { const d = c.userData; c.position.set(d.x + Math.sin(tt * 2 + d.ph) * 0.4, ((d.y0 - tt * d.sp * 3) % 22 + 22) % 22 - 2, d.z); c.rotation.set(tt * d.rs, tt * d.rs * 0.7, 0); });
    if (Math.floor(t * 1.3) % 4 === 0 && (t * 1.3) % 1 < 0.12) { s.a.setExpr('blink'); s.b.setExpr('blink'); }
  }, { light: 'stage' });
  return shots;
}

// ---------- overlay config ----------
const flash = (ctx, t, t0, t1, col = '255,255,255') => { if (t < t0 || t > t1) return; const a = 1 - Math.abs((t - (t0 + t1) / 2) / ((t1 - t0) / 2)); ctx.fillStyle = `rgba(${col},${clamp(a)})`; ctx.fillRect(0, 0, 1080, 1920); };
const twoRow = (c, title, a, b, colA = '#1E4FD8', colB = '#C8102E') => { txt(c, title, 0, -55, 46, '#333', { stroke: 0, shadow: false }); flagCircle(c, 'us', -300, 30, 46); txt(c, a, -150, 32, 72, colA, { stroke: 0, shadow: false }); flagCircle(c, 'uk', 90, 30, 46); txt(c, b, 250, 32, 72, colB, { stroke: 0, shadow: false }); };

// clean big title (no box, no rotation): scales in, gentle pulse, fades out
const bigText = (ctx, t, t0, t1, lines, col, y, size) => { if (t < t0 || t > t1) return; const a = backOut(clamp((t - t0) / 0.3)), o = clamp((t1 - t) / 0.2), p = 1 + Math.sin((t - t0) * 9) * 0.02; ctx.save(); ctx.globalAlpha = o; ctx.translate(540, y); ctx.scale(a * p, a * p); lines.forEach((l, k) => txt(ctx, l, 0, (k - (lines.length - 1) / 2) * size * 1.0, size, k ? '#fff' : col, { stroke: size * 0.16 })); ctx.restore(); };
// hook: a "30+" badge pops in, a red slash strikes through it, then it shrinks away
const badge30 = (ctx, t) => { if (t < 1.15 || t > 2.35) return; const a = backOut(clamp((t - 1.15) / 0.3)) * (1 - easeIn(clamp((t - 2.05) / 0.3))); const s = clamp((t - 1.45) / 0.22); ctx.save(); ctx.translate(540, 560); ctx.scale(a * 1.15, a * 1.15);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.arc(8, 14, 170, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, 0, 170, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#ff3b55'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(0, 0, 145, 0, Math.PI * 2); ctx.stroke();
  txt(ctx, '30+', 0, 6, 150, '#111', { stroke: 0, shadow: false });
  if (s > 0) { const d = 145 * Math.SQRT1_2; ctx.lineCap = 'round'; ctx.strokeStyle = '#ff3b55'; ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(-d, -d); ctx.lineTo(-d + 2 * d * s, -d + 2 * d * s); ctx.stroke(); }
  ctx.restore(); };
const thumb = (ctx, x, y, s, col) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-30, -6, 14, 40, 4); ctx.fill(); ctx.beginPath(); ctx.moveTo(-12, -4); ctx.lineTo(0, -10); ctx.lineTo(6, -34); ctx.quadraticCurveTo(16, -40, 18, -26); ctx.lineTo(14, -8); ctx.lineTo(30, -8); ctx.quadraticCurveTo(40, -6, 36, 6); ctx.lineTo(30, 30); ctx.quadraticCurveTo(28, 36, 20, 36); ctx.lineTo(-12, 36); ctx.closePath(); ctx.fill(); ctx.restore(); };
const bubble = (ctx, x, y, s, col, t) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-36, -30, 72, 52, 14); ctx.fill(); ctx.beginPath(); ctx.moveTo(-18, 20); ctx.lineTo(-26, 36); ctx.lineTo(-2, 20); ctx.fill(); ctx.fillStyle = '#ff3b55'; [-16, 0, 16].forEach((dx, k) => { const b = Math.max(0, Math.sin(t * 8 - k * 0.9)) * 4; ctx.beginPath(); ctx.arc(dx, -4 - b, 5, 0, Math.PI * 2); ctx.fill(); }); ctx.restore(); };
// end CTA: "AGREE? leave a like / DON'T AGREE? leave a comment"
const ctaLikeComment = (ctx, t) => { if (t < 75.19) return;
  const pop = (t0) => backOut(clamp((t - t0) / 0.3)), bob = (ph) => Math.sin(t * 5 + ph) * 6;
  let a = pop(75.19); ctx.save(); ctx.translate(540, 330); ctx.scale(a, a); txt(ctx, 'AGREE?', 0, 0, 120, '#FFE03A', { stroke: 20 }); ctx.restore();
  if (t >= 75.62) { a = pop(75.62); const hit = 1 + 0.15 * Math.max(0, 1 - Math.abs(t - 76.0) / 0.2); ctx.save(); ctx.translate(540, 490 + bob(0)); ctx.scale(a * hit, a * hit); pill(ctx, 0, 0, 720, 130, '#1E6FFF', 65, '#111', 8); thumb(ctx, -265, -4, 1.3, '#fff'); txt(ctx, 'LEAVE A LIKE', 55, 4, 60, '#fff', { stroke: 0, shadow: false }); ctx.restore();
    // little burst of thumbs when "like" is spoken
    if (t > 75.9 && t < 77.0) { const u = (t - 75.9) / 1.1; for (let k = 0; k < 7; k++) { const ang = -Math.PI / 2 + (k - 3) * 0.42; thumb(ctx, 540 + Math.cos(ang) * (120 + u * 260), 490 + Math.sin(ang) * (80 + u * 200), 0.6 * (1 - u), `rgba(30,111,255,${1 - u})`); } } }
  if (t >= 76.55) { a = pop(76.55); ctx.save(); ctx.translate(540, 1545); ctx.scale(a, a); txt(ctx, "DON'T AGREE?", 0, 0, 100, '#fff', { stroke: 18 }); ctx.restore(); }
  if (t >= 77.32) { a = pop(77.32); ctx.save(); ctx.translate(540, 1700 + bob(1.5)); ctx.scale(a, a); pill(ctx, 0, 0, 840, 130, '#ff3b55', 65, '#111', 8); bubble(ctx, -325, 0, 1.2, '#fff', t); txt(ctx, 'LEAVE A COMMENT', 55, 4, 58, '#fff', { stroke: 0, shadow: false }); ctx.restore(); }
};

export const CONFIG = {
  total: 80.4, flags: ['us', 'uk'],
  score: [15.19, 73.75], big: [53.35, 56.1],
  points: [{ t: 23.05, who: 'b' }, { t: 31.3, who: 'a' }, { t: 43.25, who: 'b' }, { t: 52.2, who: 'a' }, { t: 72.3, who: 'b' }],
  rounds: [[15.19, 16.65, 1, 'SIZE', '#3dd6ff'], [24.39, 26.32, 2, 'ENERGY', '#FFE03A'], [32.74, 34.61, 3, 'DOCTORS', '#7bff8a'], [44.79, 46.38, 4, 'FOOD', '#ff9f1c'], [54.27, 56.19, 'FINAL ROUND', "WHO'S IN CHARGE?", '#ff4d6d']],
  cards(ctx, t) {
    badge30(ctx, t);
    flash(ctx, t, 3.85, 4.45);
    if (t >= 4.3 && t < 7.33) { const a = backOut(clamp((t - 4.3) / 0.35)), o = clamp((7.33 - t) / 0.2); ctx.save(); ctx.globalAlpha = o; ctx.translate(540, 470); ctx.scale(a, a); txt(ctx, 'WHO BOUNCES', 0, -70, 112, '#fff', { stroke: 18 }); txt(ctx, 'BACK FASTER?', 0, 55, 124, '#FFE03A', { stroke: 20 }); flagCircle(ctx, 'us', -330, 200, 70); flagCircle(ctx, 'uk', 330, 200, 70); txt(ctx, 'VS', 0, 200, 90, '#ff4d6d', { stroke: 14 }); ctx.restore(); }
    if (t >= 7.36 && t < 9.0) { const a = backOut(clamp((t - 7.36) / 0.3)), o = clamp((9.0 - t) / 0.2); ctx.save(); ctx.globalAlpha = o; ctx.translate(540, 520); ctx.scale(a, a); txt(ctx, 'DAY 1', 0, 0, 190, '#fff', { stroke: 22 }); txt(ctx, 'NOBODY OVER 30', 0, 140, 60, '#FFE03A', { stroke: 10 }); ctx.restore(); }
    card(ctx, t, 9.1, 12.5, 470, (c, p) => { flagCircle(c, 'us', -330, 0, 64); txt(c, '≈' + fmt(130e6 * clamp(p * 1.6)), 50, -22, 88, '#1E4FD8', { stroke: 0, shadow: false }); txt(c, 'PEOPLE UNDER 30', 50, 58, 44, '#333', { stroke: 0, shadow: false }); });
    card(ctx, t, 12.65, 15.1, 470, (c, p) => { flagCircle(c, 'uk', -330, 0, 64); txt(c, '≈' + fmt(25e6 * clamp(p * 1.6)), 50, -22, 88, '#C8102E', { stroke: 0, shadow: false }); txt(c, 'PEOPLE UNDER 30', 50, 58, 44, '#333', { stroke: 0, shadow: false }); });
    card(ctx, t, 16.75, 18.3, 470, (c) => { txt(c, 'AREA IN SQUARE MILES', 0, -78, 40, '#555', { stroke: 0, shadow: false }); c.fillStyle = '#ddd'; c.fillRect(-2, -40, 4, 140); flagCircle(c, 'uk', -262, -2, 28); txt(c, 'UK', -222, 0, 46, '#C8102E', { stroke: 0, shadow: false, align: 'left' }); txt(c, '94,000', -215, 66, 74, '#C8102E', { stroke: 0, shadow: false }); c.fillStyle = '#ffd23f'; c.strokeStyle = '#111'; c.lineWidth = 4; c.beginPath(); c.roundRect(80, -25, 50, 50, 8); c.fill(); c.stroke(); txt(c, 'OREGON', 144, 0, 46, '#b8860b', { stroke: 0, shadow: false, align: 'left' }); txt(c, '98,000', 215, 66, 74, '#b8860b', { stroke: 0, shadow: false }); }, { h: 250 });
    card(ctx, t, 18.4, 20.45, 470, (c) => { flagCircle(c, 'uk', -340, 0, 56); txt(c, '≈2,500', 40, -28, 84, '#C8102E', { stroke: 0, shadow: false }); txt(c, 'TRAIN STATIONS', 40, 50, 44, '#333', { stroke: 0, shadow: false }); });
    card(ctx, t, 20.6, 22.95, 470, (c, p) => { flagCircle(c, 'us', -340, 0, 56); txt(c, '≈' + fmt(2800 * clamp(p * 1.4)) + ' MI', 40, -28, 84, '#1E4FD8', { stroke: 0, shadow: false }); txt(c, 'COAST TO COAST', 40, 50, 44, '#333', { stroke: 0, shadow: false }); });
    card(ctx, t, 26.42, 29.07, 470, (c, p) => { flagCircle(c, 'uk', -340, -20, 50); txt(c, 'ENERGY IMPORTED', 40, -50, 58, '#333', { stroke: 0, shadow: false }); bar(c, -270, 40, 460, 54, 0.4 * easeOut(p), '#C8102E'); txt(c, `≈${Math.round(40 * easeOut(p))}%`, 310, 40, 64, '#C8102E', { stroke: 0, shadow: false }); }, { h: 230 });
    card(ctx, t, 29.17, 31.2, 470, (c) => { flagCircle(c, 'us', -340, 0, 50); txt(c, 'PRODUCES MORE', 50, -32, 66, '#1E4FD8', { stroke: 0, shadow: false }); txt(c, 'energy than it uses', 50, 40, 46, '#333', { stroke: 0, shadow: false, weight: 700 }); });
    card(ctx, t, 34.7, 36.9, 470, (c) => { flagCircle(c, 'uk', -350, 0, 50); txt(c, 'MED SCHOOL AT 18', 40, -30, 66, '#C8102E', { stroke: 0, shadow: false }); txt(c, 'straight after high school', 40, 42, 44, '#333', { stroke: 0, shadow: false, weight: 700 }); });
    card(ctx, t, 37.04, 39.4, 470, (c) => { flagCircle(c, 'uk', -350, 0, 50); txt(c, 'DOCTORS AT ~24', 40, -30, 70, '#C8102E', { stroke: 0, shadow: false }); txt(c, 'already working in hospitals', 40, 42, 44, '#333', { stroke: 0, shadow: false, weight: 700 }); });
    card(ctx, t, 39.54, 43.2, 470, (c, p) => { flagCircle(c, 'us', -350, -40, 46); txt(c, 'COLLEGE 4 + MED 4 + RESIDENCY 3–7', 40, -50, 36, '#333', { stroke: 0, shadow: false }); txt(c, 'AGE ' + Math.round(18 + 13 * clamp((t - 39.6) / 3.3)), 40, 40, 84, '#1E4FD8', { stroke: 0, shadow: false }); }, { h: 230 });
    card(ctx, t, 46.48, 49.59, 470, (c, p) => { flagCircle(c, 'uk', -340, -20, 50); txt(c, 'FOOD GROWN AT HOME', 40, -50, 52, '#333', { stroke: 0, shadow: false }); bar(c, -270, 40, 460, 54, 0.6 * easeOut(p), '#C8102E'); txt(c, `≈${Math.round(60 * easeOut(p))}%`, 310, 40, 64, '#C8102E', { stroke: 0, shadow: false }); }, { h: 230 });
    bigText(ctx, t, 47.9, 49.5, ['SOLD OUT'], '#ff3b55', 820, 140);
    card(ctx, t, 49.69, 52.1, 470, (c) => { flagCircle(c, 'us', -350, 0, 50); txt(c, 'GROWS FAR MORE', 40, -30, 70, '#1E4FD8', { stroke: 0, shadow: false }); txt(c, 'food than it can eat', 40, 42, 44, '#333', { stroke: 0, shadow: false, weight: 700 }); });
    card(ctx, t, 56.3, 58.75, 470, (c) => { flagCircle(c, 'us', -350, 0, 50); txt(c, 'PRESIDENT: 35+', 40, -30, 74, '#1E4FD8', { stroke: 0, shadow: false }); txt(c, 'U.S. Constitution, Art. II', 40, 42, 44, '#333', { stroke: 0, shadow: false, weight: 700 }); });
    card(ctx, t, 58.9, 60.7, 470, (c) => { flagCircle(c, 'us', -350, 0, 50); txt(c, 'SENATOR: 30+', 40, -30, 74, '#1E4FD8', { stroke: 0, shadow: false }); txt(c, 'U.S. Constitution, Art. I', 40, 42, 44, '#333', { stroke: 0, shadow: false, weight: 700 }); });
    bigText(ctx, t, 61.0, 62.45, ['NOBODY', 'QUALIFIES'], '#ff3b55', 420, 120);
    card(ctx, t, 62.6, 65.35, 470, (c) => twoRow(c, 'MIN. AGE: HOUSE vs PARLIAMENT', '25', '18'), { h: 230 });
    card(ctx, t, 65.5, 68.0, 470, (c, p) => { flagCircle(c, 'uk', -350, 0, 50); txt(c, 'ELECTION ≈5 WEEKS', 40, -30, 64, '#C8102E', { stroke: 0, shadow: false }); txt(c, '25 working days, by law', 40, 42, 44, '#333', { stroke: 0, shadow: false, weight: 700 }); });
    if (t >= 68.15 && t < 72.25) { const pulse = 1 + Math.sin(t * 14) * 0.05 * clamp((t - 69) / 2); ctx.save(); ctx.translate(540, 470); ctx.scale(pulse, pulse); ctx.globalAlpha = clamp((t - 68.15) / 0.3); txt(ctx, 'BOUNCES BACK FASTER', 0, -60, 74, '#fff', { stroke: 14 }); txt(ctx, '? ? ?', 0, 60, 150, '#FFE03A', { stroke: 20 }); ctx.restore(); }
    flash(ctx, t, 72.2, 72.42);
    if (t >= 72.3 && t < 73.79) { const a = backOut(clamp((t - 72.3) / 0.35)); ctx.save(); ctx.translate(540, 470); ctx.scale(a, a); ctx.rotate(-0.04); txt(ctx, 'WINNER', 0, -90, 110, '#FFE03A', { stroke: 18 }); flagCircle(ctx, 'uk', -230, 60, 70); txt(ctx, 'UK', 70, 60, 180, '#fff', { stroke: 22 }); ctx.restore(); }
    if (t >= 73.85 && t < 75.19) { const a = backOut(clamp((t - 73.85) / 0.3)); ctx.save(); ctx.translate(540, 480); ctx.scale(a, a); txt(ctx, 'BUT LONG-TERM...', 0, 0, 92, '#fff', { stroke: 16 }); txt(ctx, 'food + fuel + land', 0, 100, 56, '#7cc4ff', { stroke: 10 }); ctx.restore(); }
    ctaLikeComment(ctx, t);
  },
};
