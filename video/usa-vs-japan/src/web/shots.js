import { THREE, v3, lerp, ease, easeOut, easeIn, backOut, elastic, clamp, hop, idle, poofAt } from './lib.js';

// camera path helper: from/to positions & look targets
const C = (p0, p1, l0, l1, fov = 50, e = ease) => (u) => ({ pos: p0.clone().lerp(p1, e(u)), look: l0.clone().lerp(l1, e(u)), fov });
const orbit = (center, rad, h, a0, a1, fov = 50, lookY = 1) => (u) => { const a = lerp(a0, a1, ease(u)); return { pos: v3(center.x + Math.sin(a) * rad, h, center.z + Math.cos(a) * rad), look: v3(center.x, lookY, center.z), fov }; };

function stageBase(S, t, u, opts = {}) {
  const s = S.stage;
  s.table.visible = !!opts.table; s.trophy.visible = !!opts.trophy; s.confetti.visible = !!opts.confetti;
  s.spots.forEach((sp, k) => { sp.rotation.z = Math.sin(t * 1.3 + k * 2) * 0.35; sp.rotation.x = Math.cos(t * 1.1 + k) * 0.15; sp.visible = opts.spots !== false; });
  s.us.position.set(-1.5, 0, 0.5); s.jp.position.set(1.5, 0, 0.5); s.us.rotation.set(0, 0.35, 0); s.jp.rotation.set(0, -0.35, 0);
  s.us.userData.body.rotation.set(0, 0, 0); s.jp.userData.body.rotation.set(0, 0, 0);
  idle(s.us, t, 0); idle(s.jp, t, 1.5);
}
function roundCard(S, t, u) { stageBase(S, t, u); S.stage.us.setExpr('determined'); S.stage.jp.setExpr('determined'); hop(S.stage.us, t, { amp: 0.15, freq: 2.5 }); hop(S.stage.jp, t, { amp: 0.15, freq: 2.5, phase: 0.5 }); }
function pointShot(S, t, u, who) {
  stageBase(S, t, u);
  const w = who === 'us' ? S.stage.us : S.stage.jp, l = who === 'us' ? S.stage.jp : S.stage.us;
  w.setExpr(u < 0.15 ? 'surprised' : 'happy'); l.setExpr('sad');
  hop(w, t, { amp: 0.9, freq: 2.4 }); w.userData.body.rotation.y = t * 6;
  l.userData.body.rotation.z = Math.sin(t * 3) * 0.05;
}

export function buildShots(S) {
  const shots = [];
  const add = (t0, t1, set, cam, update, extra = {}) => shots.push({ t0, t1, set, cam, update, ...extra });

  // ===== HOOK =====
  add(0.0, 1.55, 'nyc', C(v3(-3, 2.2, 10), v3(-1, 1.6, 5), v3(0, 2, -10), v3(0, 1.8, -10), 48), (t, u) => {
    const o = S.nyc; o.adults.forEach((a, k) => { a.visible = true; a.setExpr(k % 2 ? 'smile' : 'neutral'); hop(a, t, { amp: 0.12, freq: 2, phase: k * 0.3 }); }); o.kids.forEach((b, k) => { b.setExpr('happy'); hop(b, t, { amp: 0.3, freq: 2.5, phase: k * 0.2 }); });
    o.taxis[0].position.z = -10 + t * 6; o.poofs.forEach(p => poofAt(p, 0));
    // adults vanish at u>0.62
    o.adults.forEach((a, k) => { const pu = (t - 1.05 - k * 0.03) / 0.45; if (pu > 0) { a.visible = false; poofAt(o.poofs[k], pu, 1.4); } });
  }, { light: 'day' });
  add(1.55, 3.3, 'tokyo', C(v3(4, 1.6, 8), v3(2, 2.4, 4), v3(0, 2.2, -10), v3(0, 2, -12), 48), (t, u) => {
    const o = S.tokyo; o.walkers.forEach(w => w.visible = false); o.line.forEach(b => b.visible = false);
    o.adults.forEach((a, k) => { a.visible = true; a.setExpr('calm'); hop(a, t, { amp: 0.1, freq: 2, phase: k * 0.3 }); }); o.kids.forEach((b, k) => { b.setExpr(t > 2.6 ? 'shock' : 'smile'); idle(b, t, k); }); o.poofs.forEach(p => poofAt(p, 0));
    o.adults.forEach((a, k) => { const pu = (t - 2.35 - k * 0.04) / 0.45; if (pu > 0) { a.visible = false; poofAt(o.poofs[k], pu, 1.4); } });
  }, { light: 'day' });
  add(3.3, 6.2, 'stage', orbit(v3(0, 0, 0.5), 11.5, 2.4, -0.45, 0.45, 46, 1.0), (t, u) => {
    stageBase(S, t, u); S.stage.us.setExpr(u < 0.3 ? 'shock' : 'determined'); S.stage.jp.setExpr(u < 0.3 ? 'shock' : 'determined');
    if (u > 0.3) { hop(S.stage.us, t, { amp: 0.2, freq: 3 }); hop(S.stage.jp, t, { amp: 0.2, freq: 3, phase: 0.5 }); }
  }, { light: 'stage' });

  // ===== DAY ONE / numbers =====
  add(6.2, 8.3, 'nyc', C(v3(0, 1.2, 14), v3(0, 9, 10), v3(0, 3, -40), v3(0, 14, -120), 50), (t, u) => {
    const o = S.nyc; o.adults.forEach(a => a.visible = false); o.poofs.forEach(p => poofAt(p, 0)); o.kids.forEach((b, k) => { b.setExpr(k % 2 ? 'sleepy' : 'surprised'); idle(b, t, k); });
  }, { light: 'sunrise', bg: 'sunrise' });
  add(8.3, 10.1, 'crowd', C(v3(0, 4, 8), v3(0, 22, 26), v3(0, 1, -4), v3(0, 0, -16), 55), (t, u) => {
    S.crowd.balls.forEach((b, k) => { b.setExpr(k % 5 === 0 ? 'happy' : k % 3 ? 'smile' : 'surprised'); hop(b, t, { amp: 0.35, freq: 2.2, phase: b.userData.ph }); });
  }, { light: 'day' });
  add(10.1, 12.7, 'tokyo', C(v3(0, 18, 18), v3(0, 10, 14), v3(0, 0, -4), v3(0, 1, -6), 50), (t, u) => {
    const o = S.tokyo; o.adults.forEach(a => a.visible = false); o.poofs.forEach(p => poofAt(p, 0)); o.walkers.forEach(w => w.visible = false); o.line.forEach(b => b.visible = false);
    o.kids.forEach((b, k) => { b.visible = true; b.setExpr(k === 0 ? 'worried' : 'neutral'); idle(b, t, k); b.rotation.y = Math.sin(t * 1.5 + k) * 0.8; });
  }, { light: 'day' });
  add(12.7, 15.0, 'tokyo', C(v3(-1.5, 1.0, 4.5), v3(1.5, 1.2, 3.2), v3(-0.5, 1, -3), v3(-0.5, 1.2, -4), 42), (t, u) => {
    const o = S.tokyo; o.adults.forEach(a => a.visible = false); o.kids.forEach((b, k) => { b.visible = k === 0; }); const b = o.kids[0]; b.position.set(-0.6, 0, -3.3);
    b.setExpr(u < 0.5 ? 'surprised' : 'worried'); b.rotation.y = Math.sin(t * 2.2) * 0.7;
  }, { light: 'day' });

  // ===== ROUND 1: CHAOS =====
  add(15.0, 16.75, 'stage', C(v3(0, 7, 16), v3(0, 2.4, 11), v3(0, 3, 0), v3(0, 1.1, 0.5), 50, easeOut), (t, u) => roundCard(S, t, u), { light: 'stage', round: [1, 'CHAOS'] });
  add(16.75, 18.95, 'store', C(v3(0, 1.2, 7), v3(0, 1.6, -2), v3(0, 1.2, -10), v3(0, 1, -20), 60), (t, u) => {
    const o = S.store; o.kids.forEach((b, k) => { b.setExpr(k % 2 ? 'happy' : 'grit'); hop(b, t, { amp: 1.2, freq: 2.8, phase: b.userData.ph }); b.position.z = b.userData.z0 ?? (b.userData.z0 = b.position.z); b.position.z = b.userData.z0 - (t - 16.75) * 3; b.rotation.y = Math.PI + Math.sin(t * 5 + k) * 0.5; });
    o.candy.forEach(c => { const tt = ((t - 16.75) * 1.3 + c.userData.ph) % 1.3; c.position.set(c.userData.x + c.userData.vx * tt, 1 + c.userData.vy * tt - 6 * tt * tt, c.userData.z - (t - 16.75) * 3); c.rotation.set(t * 4, t * 3, 0); });
  }, { light: 'indoor' });
  add(18.95, 21.0, 'tokyo', (u) => { const z = lerp(4, -6, u); return { pos: v3(8.5, 1.8, z + 3.5), look: v3(2.5, 0.9, z - 0.5), fov: 45 }; }, (t, u) => {
    const o = S.tokyo; o.adults.forEach(a => a.visible = false); o.kids.forEach((b, k) => b.visible = false); o.walkers.forEach(w => w.visible = false); o.line.forEach(b => b.visible = false);
    const b = o.kids[1]; b.visible = true; b.position.set(2.5, 0, lerp(4, -6, u)); b.rotation.y = Math.PI; b.setExpr('calm'); hop(b, t, { amp: 0.25, freq: 2.6 });
  }, { light: 'morning' });
  add(21.0, 22.5, 'station', C(v3(-6.5, 2, 9), v3(-6, 2.3, 7), v3(-1, 0.8, -2), v3(0, 0.8, -4), 50), (t, u) => {
    const o = S.station; o.train.position.z = lerp(-70, 0, easeOut(u * 1.15)); o.kid.setExpr('calm'); hop(o.kid, t, { amp: 0.12, freq: 2 }); o.kid.rotation.y = 1.2; o.kids2.forEach((b, k) => idle(b, t, k));
  }, { light: 'morning' });
  add(22.5, 24.35, 'classroom', C(v3(5, 4, 14), v3(2, 3, 12), v3(0, 0.8, 4), v3(-0.5, 0.8, 4.5), 50), (t, u) => {
    const o = S.classroom; o.hidden.forEach(b => b.visible = false); o.cleaners.forEach((b, k) => { b.visible = true; idle(b, t, k); b.userData.broom.rotation.z = -0.35 + Math.sin(t * 9 + k) * 0.35; b.rotation.y = Math.sin(t * 2 + k) * 0.5; });
    o.sparkles.forEach((s, k) => { s.visible = true; const a = k * 0.63; s.position.set(Math.cos(a) * 4 + Math.sin(t + k) * 0.3, 0.6 + ((t * 0.8 + k * 0.17) % 1) * 3, Math.sin(a) * 2 + 5); s.rotation.y = t * 4; s.scale.setScalar(0.7 + Math.sin(t * 8 + k) * 0.4); });
    S.classroom.g.position.set(0, 0, 0); S.classroom.lamp.rotation.z = 0;
  }, { light: 'indoor' });
  add(24.35, 25.95, 'stage', C(v3(-1, 2.6, 11.5), v3(2.5, 2.4, 10.5), v3(1, 2.0, 0.5), v3(1.4, 2.0, 0.5), 45), (t, u) => pointShot(S, t, u, 'jp'), { light: 'stage', point: 'jp' });

  // ===== ROUND 2: GETTING AROUND =====
  add(25.95, 27.8, 'stage', C(v3(-12, 3, 7), v3(-4, 2.2, 10.5), v3(0, 1.5, 0), v3(0, 1.1, 0.5), 50, easeOut), (t, u) => roundCard(S, t, u), { light: 'stage', round: [2, 'GETTING AROUND'] });
  add(27.8, 29.85, 'tokyo', (u) => ({ pos: v3(Math.sin(u * 0.8) * 4, 26 - u * 4, 4 + Math.cos(u * 0.8) * 4), look: v3(0, 0, 0), fov: 50 }), (t, u) => {
    const o = S.tokyo; o.adults.forEach(a => a.visible = false); o.kids.forEach(b => b.visible = false); o.line.forEach(b => b.visible = false);
    o.walkers.forEach((b, k) => { b.visible = true; const d = b.userData.dir, p = ((t - 27.8) * 0.12 + b.userData.off) % 1; const s = lerp(-11, 11, p), l = b.userData.lane;
      if (d === 0) b.position.set(s, 0, l); else if (d === 1) b.position.set(-s, 0, l); else if (d === 2) b.position.set(l, 0, s); else b.position.set(s * 0.8, 0, s * 0.8 + l * 0.3);
      b.rotation.y = [Math.PI / 2, -Math.PI / 2, 0, Math.PI / 4][d]; hop(b, t, { amp: 0.25, freq: 2.6, phase: b.userData.off }); });
  }, { light: 'day' });
  add(29.85, 32.1, 'suburb', (u) => { const z = -u * 40; return { pos: v3(-5 + Math.sin(u * 2) * 1.5, 2.2, z + 7), look: v3(2, 1.2, z - 3), fov: 50 }; }, (t, u) => {
    const o = S.suburb; o.car.position.set(2, 0, -u * 40); o.car.userData && (o.car.rotation.y = Math.PI); o.driver.setExpr(u < 0.3 ? 'surprised' : 'happy'); o.driver.userData.body.position.y = Math.abs(Math.sin(t * 12)) * 0.08;
  }, { light: 'day' });
  add(32.1, 34.6, 'suburb', (u) => ({ pos: v3(0, 60 + u * 60, -40 - u * 150), look: v3(0, 0, -200 - u * 260), fov: 55 }), (t, u) => {
    const o = S.suburb; o.car.position.set(2, 0, -40 - u * 200);
  }, { light: 'day' });
  add(34.6, 35.85, 'suburb', C(v3(-2, 3.2, -684), v3(-3.5, 2.6, -687), v3(-12, 1.4, -699), v3(-12, 1.4, -700), 48), (t, u) => {
    const o = S.suburb; o.pumps.forEach(p => p.userData.scr.material.color.set(u > 0.35 ? '#111111' : '#57ff8a')); o.gasKid.setExpr(u > 0.4 ? 'sad' : 'surprised'); o.car.position.set(2, 0, 50);
  }, { light: 'day' });
  add(35.85, 36.75, 'stage', C(v3(0, 2, 11.5), v3(0, 1.8, 10.5), v3(0, 1.1, 0.5), v3(0, 1.1, 0.5), 50), (t, u) => {
    stageBase(S, t, u); S.stage.us.setExpr('worried'); S.stage.jp.setExpr('worried'); const sh = Math.sin(u * Math.PI) * 0.25; S.stage.us.userData.body.rotation.z = sh; S.stage.jp.userData.body.rotation.z = -sh;
  }, { light: 'stage', tie: true });

  // ===== ROUND 3: ELECTRICITY =====
  add(36.75, 38.45, 'stage', C(v3(10, 1, 10), v3(4, 2.2, 10.5), v3(0, 2, 0), v3(0, 1.1, 0.5), 50, easeOut), (t, u) => roundCard(S, t, u), { light: 'stage', round: [3, 'ELECTRICITY'] });
  add(38.45, 40.45, 'nightCity', C(v3(0, 3, 24), v3(0, 5, 30), v3(0, 6, -40), v3(0, 9, -60), 50), (t, u) => {
    const o = S.nightCity; o.blds.forEach((b, k) => { const off = (b.position.x + 60) / 120; b.material.emissiveIntensity = (u > 0.25 + off * 0.5) ? 0.04 : 1; });
    o.kid.setExpr(u > 0.4 ? 'shock' : 'worried'); idle(o.kid, t, 0);
    poofAt(o.sparks, (u - 0.2) / 0.3, 2); o.sparks.position.set(-6, 11, -13);
  }, { light: 'night' });
  add(40.45, 43.3, 'ocean', (u) => ({ pos: v3(18 - u * 6, 8 + u * 2, 30 - u * 14), look: v3(0, 3, -10 - u * 10), fov: 50 }), (t, u) => {
    const o = S.ocean; o.tanker.visible = true; o.cargo.visible = false; o.tanker.position.set(0, 0, 10 - u * 25); o.tanker.rotation.z = Math.sin(t * 1.5) * 0.03; o.captain.setExpr('worried');
  }, { light: 'day', water: true });
  add(43.3, 45.5, 'energy', C(v3(-2, 2.2, 14), v3(0, 2.6, 12.5), v3(8, 5, -25), v3(8, 5.5, -25), 52), (t, u) => {
    const o = S.energy; o.jacks.forEach((j, k) => j.userData.beam.rotation.x = Math.sin(t * 2.5 + k) * 0.35); o.turbines.forEach((tb, k) => tb.userData.hub.rotation.z = t * 1.8 + k); o.kid.setExpr('happy'); hop(o.kid, t, { amp: 0.4, freq: 2 });
  }, { light: 'sunset' });
  add(45.5, 46.95, 'stage', C(v3(1, 2.6, 11.5), v3(-2.5, 2.4, 10.5), v3(-1, 2.0, 0.5), v3(-1.4, 2.0, 0.5), 45), (t, u) => pointShot(S, t, u, 'us'), { light: 'stage', point: 'us' });

  // ===== ROUND 4: FOOD =====
  add(46.95, 48.35, 'stage', C(v3(0, 15, 5), v3(0, 4, 10.5), v3(0, 0, 0), v3(0, 1.1, 0.5), 50, easeOut), (t, u) => roundCard(S, t, u), { light: 'stage', round: [4, 'FOOD'] });
  add(48.35, 51.0, 'ocean', (u) => ({ pos: v3(-16 + u * 8, 3.5, 22 - u * 4), look: v3(0, 4, 0 - u * 8), fov: 48 }), (t, u) => {
    const o = S.ocean; o.tanker.visible = false; o.cargo.visible = true; o.cargo.position.set(0, 0, 6 - u * 14); o.cargo.rotation.z = Math.sin(t * 1.3) * 0.03;
  }, { light: 'day', water: true });
  add(51.0, 54.15, 'vending', C(v3(-4, 2, 8), v3(3, 1.6, 6), v3(0, 2, -1.5), v3(0, 1.8, -1.5), 48), (t, u) => {
    const o = S.vending; o.machines.forEach((m, k) => { m.userData.mat.emissiveIntensity = u > 0.55 + k * 0.08 ? (Math.sin(t * 60) > 0 && u < 0.62 + k * 0.08 ? 0.5 : 0.02) : 0.55; });
    o.kid.setExpr(u < 0.25 ? 'happy' : u < 0.55 ? 'smile' : 'shock'); o.kid.position.set(lerp(-3, 1, u), 0, 2); hop(o.kid, t, { amp: u < 0.55 ? 0.4 : 0.05, freq: 2.5 });
    const cu = (u - 0.12) / 0.2; o.can.visible = cu > 0 && cu < 1.6; o.can.position.set(0, Math.max(0.0, 1.2 - cu * 2), -0.6); o.can.rotation.z = cu > 0.6 ? Math.PI / 2 : 0;
  }, { light: 'dusk' });
  add(54.15, 56.05, 'farm', C(v3(-40, 70, 60), v3(20, 55, 20), v3(0, 0, -80), v3(0, 0, -140), 55), (t, u) => {
    const o = S.farm; o.tractor.position.set(-4, 0, 2); o.pile.visible = false;
  }, { light: 'day' });
  add(56.05, 58.75, 'farm', (u) => { const z = 4 - u * 9; return { pos: v3(5.5, 3.6, z + 4.5), look: v3(-4, 2.6, z - 0.5), fov: 48 }; }, (t, u) => {
    const o = S.farm; o.pile.visible = false; o.tractor.position.set(-4, 0, 4 - u * 9); o.tractor.rotation.y = Math.PI; o.tractor.position.y = Math.abs(Math.sin(t * 14)) * 0.05; o.farmer.setExpr('smug'); o.farmer.rotation.y = -Math.PI / 2 + 0.5;
  }, { light: 'day' });
  add(58.75, 60.3, 'stage', C(v3(-0.5, 2.6, 10.5), v3(-3, 2.8, 12), v3(-1.4, 2.0, 0.5), v3(-1.4, 1.9, 0.5), 45), (t, u) => pointShot(S, t, u, 'us'), { light: 'stage', point: 'us' });

  // ===== ROUND 5: DISASTERS =====
  add(60.3, 62.3, 'stage', C(v3(0, 2, 18), v3(0, 2.2, 11), v3(0, 1.5, 0), v3(0, 1.1, 0.5), 50, easeOut), (t, u) => { roundCard(S, t, u); S.stage.us.setExpr('worried'); S.stage.jp.setExpr('worried'); }, { light: 'stage', round: [5, 'DISASTERS'], shake: (u) => u > 0.4 ? 0.12 : 0 });
  add(62.3, 65.6, 'classroom', C(v3(-3, 1.2, 9), v3(1, 1.0, 6), v3(-1, 0.8, 0), v3(0, 0.8, -1), 50), (t, u) => {
    const o = S.classroom; o.cleaners.forEach(b => b.visible = false); o.sparkles.forEach(s => s.visible = false);
    o.hidden.forEach((b, k) => { b.visible = true; b.setExpr(k % 3 ? 'determined' : 'calm'); idle(b, t, k); });
    o.lamp.rotation.z = Math.sin(t * 7) * 0.3; o.desks.forEach((d, k) => d.rotation.y = Math.sin(t * 20 + k) * 0.02);
  }, { light: 'indoor', shake: () => 0.1 });
  add(65.6, 68.65, 'tokyo', C(v3(10, 4, 18), v3(6, 6, 22), v3(0, 0.5, 8), v3(0, 0.5, 10), 50), (t, u) => {
    const o = S.tokyo; o.adults.forEach(a => a.visible = false); o.kids.forEach(b => b.visible = false); o.walkers.forEach(w => w.visible = false);
    o.line.forEach((b, k) => { b.visible = true; b.setExpr('determined'); b.position.set(-8 + k * 1.5 + u * 4, 0, 12); b.rotation.y = Math.PI / 2; hop(b, t, { amp: 0.15, freq: 2.6, phase: k * 0.12 }); });
  }, { light: 'day', shake: (u) => u < 0.5 ? 0.08 : 0.02 });
  add(68.65, 69.75, 'stage', C(v3(-1, 2.6, 11.5), v3(2.5, 2.4, 10.5), v3(1, 2.0, 0.5), v3(1.4, 2.0, 0.5), 45), (t, u) => pointShot(S, t, u, 'jp'), { light: 'stage', point: 'jp' });

  // ===== TIE BREAK =====
  add(69.75, 72.45, 'stage', C(v3(0, 1.4, 16), v3(0, 1.6, 11.5), v3(0, 1.1, 0.5), v3(0, 1.1, 0.5), 45, (x) => x), (t, u) => {
    stageBase(S, t, u); S.stage.us.setExpr('grit'); S.stage.jp.setExpr('grit'); S.stage.us.rotation.y = 1.2; S.stage.jp.rotation.y = -1.2;
  }, { light: 'stageDark' });
  add(72.45, 74.95, 'stage', C(v3(0, 4, 10.5), v3(0, 3, 9), v3(0, 1.2, 0.6), v3(0, 1.3, 0.6), 50), (t, u) => {
    stageBase(S, t, u, { table: true }); S.stage.us.position.set(-1.9, 0, 0.6); S.stage.jp.position.set(1.9, 0, 0.6); S.stage.us.rotation.y = 1.0; S.stage.jp.rotation.y = -1.0;
    S.stage.us.setExpr(u < 0.5 ? 'surprised' : 'worried'); S.stage.jp.setExpr(u < 0.5 ? 'surprised' : 'worried'); S.stage.apple.rotation.y = t * 2;
  }, { light: 'stageDark' });
  add(74.95, 76.85, 'tokyo', C(v3(3, 2.5, 19), v3(-1, 2.8, 18), v3(0, 1, 10), v3(-1, 1, 10), 48), (t, u) => {
    const o = S.tokyo; o.adults.forEach(a => a.visible = false); o.kids.forEach(b => b.visible = false); o.walkers.forEach(w => w.visible = false);
    o.line.forEach((b, k) => { b.visible = true; b.setExpr(k % 2 ? 'calm' : 'smile'); b.position.set(-6 + k * 1.5, 0, 10); b.rotation.y = 0; idle(b, t, k); });
  }, { light: 'sunset', bg: 'sunset' });
  add(76.85, 80.2, 'farm', C(v3(-4, 7.5, 16), v3(-10, 26, 46), v3(-4, 6, 8), v3(-4, 4, -30), 52), (t, u) => {
    const o = S.farm; o.pile.visible = true; o.tractor.position.set(6, 0, 4); o.tractor.rotation.y = -0.6; o.farmer.setExpr('happy'); o.king.setExpr('smug'); idle(o.king, t, 0);
  }, { light: 'day' });

  // ===== REVEAL =====
  add(80.2, 83.82, 'stage', (u) => ({ pos: v3(Math.sin(u * 0.6 - 0.3) * lerp(14, 10.5, u), lerp(2.5, 1.8, u), Math.cos(u * 0.6 - 0.3) * lerp(14, 10.5, u)), look: v3(0, 1.3, 0.5), fov: 45 }), (t, u) => {
    stageBase(S, t, u, { spots: true }); const s = S.stage; s.us.setExpr('worried'); s.jp.setExpr('worried');
    s.spots.forEach((sp, k) => { sp.rotation.z = Math.sin(t * 6 + k * 2) * 0.5; });
    s.us.userData.body.rotation.z = Math.sin(t * 30) * 0.02; s.jp.userData.body.rotation.z = Math.sin(t * 30 + 1) * 0.02;
  }, { light: 'stageDark' });
  add(83.82, 85.15, 'stage', C(v3(-0.8, 2.4, 8), v3(-1.0, 2.8, 9.5), v3(-1.0, 1.8, 0.5), v3(-0.6, 1.9, 0.5), 48), (t, u) => {
    stageBase(S, t, u, { trophy: true, confetti: true }); const s = S.stage;
    s.spots[0].rotation.set(0, 0, 0.13); s.spots[1].visible = false; s.spots[2].visible = false;
    s.us.setExpr('happy'); hop(s.us, t, { amp: 0.7, freq: 2.2 }); s.jp.setExpr('smile'); idle(s.jp, t, 0);
    s.trophy.position.set(-1.5, lerp(9, 2.9, easeOut(u * 2.5)) + s.us.userData.body.position.y, 0.5); s.trophy.rotation.y = t * 2;
    const tt = t - 83.82; s.confetti.children.forEach(c => { const d = c.userData; c.position.set(d.x + Math.sin(tt * 2 + d.ph) * 0.4, d.y0 - tt * d.sp * 3, d.z); c.rotation.set(tt * d.rs, tt * d.rs * 0.7, 0); });
  }, { light: 'stage' });
  add(85.15, 90.0, 'stage', C(v3(0, 2.0, 12), v3(0, 1.9, 10.5), v3(0, 1.3, 0.5), v3(0, 1.3, 0.5), 45), (t, u) => {
    stageBase(S, t, u, { trophy: true, confetti: true }); const s = S.stage; s.us.rotation.y = 0.15; s.jp.rotation.y = -0.15;
    s.us.setExpr('smile'); s.jp.setExpr('smile'); s.trophy.position.set(-1.5, 2.9, 0.5); s.trophy.rotation.y = t * 1.5;
    const tt = t - 83.82; s.confetti.children.forEach(c => { const d = c.userData; c.position.set(d.x + Math.sin(tt * 2 + d.ph) * 0.4, ((d.y0 - tt * d.sp * 3) % 22 + 22) % 22 - 2, d.z); c.rotation.set(tt * d.rs, tt * d.rs * 0.7, 0); });
    if (Math.floor(t * 1.3) % 4 === 0 && (t * 1.3) % 1 < 0.12) { s.us.setExpr('blink'); s.jp.setExpr('blink'); }
  }, { light: 'stage' });

  return shots;
}
