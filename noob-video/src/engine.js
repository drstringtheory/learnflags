// Tekent elk frame van de video als functie van de tijd t (seconden).
// Alles is deterministisch: hetzelfde t geeft altijd hetzelfde beeld.
import { buildTimeline } from './timeline.js';
import { createNoob3D } from './noob3d.js';

export const W = 1080;
export const H = 1920;
export const FPS = 30;

const GROUND = 1470;
const NOOB_X = 330;
const NOOB_S = 1.25;
const FIRE_X = 840;
const TAU = Math.PI * 2;

const POS = {
  hold: { x: 790, y: 900 },
  fire: { x: FIRE_X + 10, y: 1195 },
  mouth: { x: 512, y: 920 },
  away: { x: 800, y: 900 },
};
const ARM = { rest: 0.12, hold: -1.1, cook: -0.65, eat: -2.35, away: -1.1 };

const PILL_X = [190, 540, 890];
const PILL_Y = 300;

const RESULT = {
  yuck: { face: 'yuck', emoji: 'nauseated', badge: 'cross', sound: 'BLEHHH!', color: '#8BE03A', tint: '#6CC43A' },
  boom: { face: 'boom', emoji: 'boom', badge: 'boom', sound: 'KABOOM!', color: '#FFB020', tint: '#3A3A3A', tintAmt: 0.5 },
  cold: { face: 'cold', emoji: 'coldface', badge: 'snowflake', sound: 'BRRRR!', color: '#8FDBFF', tint: '#7FD3FF', tintAmt: 0.8 },
  hot: { face: 'hot', emoji: 'hotface', badge: 'hotface', sound: 'AAAH!!', color: '#FF5A2A', tint: '#FF3B1F' },
  yum: { face: 'yum', emoji: 'yum', badge: 'check', sound: 'MMMM!', color: '#FFD43B', tint: null },
};

const BITES = [[-118, -28, 72], [-108, 70, 70], [-40, -95, 80]];

// ---------- helpers ----------
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const lerpP = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k) });
const easeInOut = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const easeOut = (k) => 1 - Math.pow(1 - k, 3);
const easeIn = (k) => k * k * k;
const easeOutBack = (k) => {
  const c1 = 1.9, c3 = c1 + 1;
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
};
const rnd = (i) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const prog = (t, s) => clamp((t - s.start) / (s.end - s.start));

export async function createEngine(canvas, ep, base = '.') {
  const ctx = canvas.getContext('2d');
  canvas.width = W;
  canvas.height = H;

  const names = ['egg', 'friedegg', 'timer', 'dizzy', 'plant', 'salt', 'banana', 'rewind', 'palm', 'parasol', 'cocktail', 'coconut', 'shell', 'crab', 'pineapple', 'sun', 'icecream', 'burger', 'coldface', 'snowflake', 'ice', 'droplet', 'bread', 'cheese', 'fire', 'log', 'tree', 'cloud', 'dash', 'sweat', 'boom', 'sparkles',
    'star', 'cross', 'check', 'anger', 'nauseated', 'hotface', 'yum', 'drool', 'rock', 'flower',
    'point_down', 'stopwatch', 'heart_eyes'];
  const img = {};
  await Promise.all(names.map((n) => new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => { img[n] = im; res(); };
    im.onerror = () => rej(new Error('image ' + n));
    im.src = `${base}/assets/img/${n}.png`;
  })));
  const font = new FontFace('Lilita', `url(${base}/assets/fonts/LilitaOne.woff2)`);
  document.fonts.add(await font.load());
  for (const [file, weight] of [['Fredoka-Bold', '700'], ['Fredoka-SemiBold', '600']]) {
    document.fonts.add(await new FontFace('Fredoka', `url(${base}/assets/fonts/${file}.woff2)`, { weight }).load());
  }

  const tl = buildTimeline(ep);
  const noob3d = createNoob3D({ W, top: 0, height: 1640, x: NOOB_X, ground: GROUND, scale: NOOB_S, fireX: FIRE_X, fireY: 1250, groundColor: ep.scene === 'beach' ? 0xd8b779 : ep.scene === 'kitchen' ? 0xe0cba5 : 0x5c8a3c });
  const MW = ep.heat === 'microwave';
  const MWX = 640, MWY = 1040, MWW = 410, MWH = 262; // magnetron op het aanrecht
  if (MW) POS.fire = { x: 774, y: 1182 };
  const FS = ep.food?.scale ?? 1;
  const explodeSeg = tl.segs.find((s) => s.type === 'explode');
  const off = document.createElement('canvas');
  off.width = off.height = 440;
  const fc = off.getContext('2d');

  // ---------- drawing primitives ----------
  function drawImg(name, x, y, size, rot = 0, alpha = 1, sx = 1, sy = 1) {
    if (alpha <= 0 || size <= 0) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(sx, sy);
    ctx.drawImage(img[name], -size / 2, -size / 2, size, size);
    ctx.restore();
  }

  function rrect(c, x, y, w, h, r) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
  }

  function text(str, x, y, size, fill, opts = {}) {
    const { stroke = '#1a1a2e', lw = size * 0.16, align = 'center', maxW = 1000, rot = 0, scale = 1, alpha = 1 } = opts;
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.font = `${size}px Lilita`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    const w = ctx.measureText(str).width;
    if (w > maxW) ctx.scale(maxW / w, maxW / w);
    ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillText(str, 0, size * 0.09);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.strokeText(str, 0, 0);
    ctx.fillStyle = fill;
    ctx.fillText(str, 0, 0);
    ctx.restore();
  }


  // ---------- scene state ----------
  function segAt(t) {
    for (const s of tl.segs) if (t < s.end) return s;
    return tl.segs[tl.segs.length - 1];
  }
  const segsOf = (round, type) => tl.segs.filter((s) => s.round === round && s.type === type);

  function stateAt(t) {
    const seg = segAt(t);
    const p = prog(t, seg);
    const i = seg.round;
    const r = i != null ? ep.rounds[i] : null;
    const st = {
      seg, p, t,
      noob: { jump: 0, squash: 0, tilt: 0, armL: 0.12, armR: ARM.rest, face: 'happy', mouth: 0, tint: 0, tintColor: null, shake: 0 },
      food: null,
      cam: { z: 1, fx: W / 2, fy: H / 2, shake: 0 },
      fireBoost: 1,
      inFire: 0,
      counter: null,
    };
    const n = st.noob;
    const idle = Math.sin(t * 3.2);
    n.jump = 4 + idle * 4;

    // uiterlijk tijdens het bakken (k = 0..1): getallen groeien mee, grill/melt pas aan het eind
    const look = (round, k = 1) => {
      const L = ep.rounds[round].look || {};
      const o = { toast: 0 };
      for (const [key, v] of Object.entries(L)) {
        if (typeof v === 'number') o[key] = v * k;
        else if (key === 'glow' || key === 'steam') o[key] = v && k > 0.6;
      }
      return o;
    };
    const finalLook = (round) => {
      const r = ep.rounds[round];
      return { toast: 0, ...(r.transformTo || r.look || {}) };
    };

    switch (seg.type) {
      case 'intro': {
        const landT = 0.35;
        if (t < landT) {
          n.jump = (1 - easeIn(t / landT)) * 1100;
          n.squash = -0.08;
        } else {
          const k = clamp((t - landT) / 0.35);
          n.squash = Math.sin(k * Math.PI) * 0.18 * (1 - k);
        }
        if (t > 0.6 && t < 1.7) n.armL = 2.7 + Math.sin(t * 16) * 0.3;
        n.armR = t > 1.35 ? lerp(ARM.rest, ARM.hold, easeOut(clamp((t - 1.35) / 0.25))) : ARM.rest;
        if (t > 1.5) st.food = { pos: POS.hold, scale: easeOutBack(clamp((t - 1.5) / 0.3)), look: look(0, 0), bites: 0, round: 0 };
        break;
      }
      case 'select': {
        n.face = 'curious';
        n.armR = ARM.hold;
        const sc = i > 0 ? easeOutBack(clamp(p / 0.5)) : 1;
        st.food = { pos: POS.hold, scale: sc, look: look(i, 0), bites: 0, round: i };
        break;
      }
      case 'toFire': {
        const k = MW ? easeInOut(clamp((p - 0.1) / 0.7)) : easeInOut(p);
        n.face = 'curious';
        n.armR = lerp(ARM.hold, ARM.cook, k);
        st.food = { pos: lerpP(POS.hold, POS.fire, k), scale: 1, look: look(i, 0), bites: 0, round: i, attached: !MW || p < 0.85 };
        if (MW && p >= 0.85) n.armR = lerp(ARM.cook, ARM.rest, easeInOut((p - 0.85) / 0.15));
        st.inFire = k;
        if (MW) st.door = p < 0.15 ? easeOut(p / 0.15) : p > 0.82 ? 1 - easeInOut((p - 0.82) / 0.18) : 1;
        break;
      }
      case 'cook': {
        const k = r.transform ? Math.pow(p, 1.7) : p;
        n.face = r.transform && p > 0.5 ? 'wow' : 'curious';
        n.armR = ARM.cook + Math.sin(t * 40) * 0.015;
        let amp = 3, pulse = 1;
        if (MW) {
          amp = (r.wobble || 0) * 9 * k + (r.explode ? 16 * k * k : 0);
          pulse = r.explode ? 1 + 0.18 * k * k * (0.5 + 0.5 * Math.sin(t * 32)) : 1;
          n.armR = ARM.rest + Math.sin(t * 3) * 0.05;
          n.armL = ARM.rest;
          st.mwOn = 1;
          st.mwShake = r.explode ? 7 * k * k : (r.wobble || 0) * 2 * k;
          if (r.explode && p > 0.55) n.face = 'wow';
        }
        const j = { x: Math.sin(t * 31) * amp, y: Math.cos(t * 27) * amp };
        st.food = { pos: { x: POS.fire.x + j.x, y: POS.fire.y + j.y }, scale: pulse, look: look(i, k), bites: 0, round: i, attached: !MW, rot: MW ? Math.sin(t * 2) * 0.2 : 0 };
        st.inFire = 1;
        if (MW && r.explode) st.cam = { z: 1 + 0.12 * easeInOut(p), fx: 800, fy: 1080, shake: p > 0.6 ? (p - 0.6) * 12 : 0 };
        st.fireBoost = 1 + (r.transform ? 0.45 * p : 0.12);
        st.counter = { value: Math.min(r.count, Math.floor(k * r.count + 0.0001)), k, r, alpha: clamp(p / 0.1) };
        if (r.transform) st.cam = { z: 1 + 0.12 * easeInOut(p), fx: FIRE_X - 60, fy: 1050, shake: p > 0.6 ? (p - 0.6) * 10 : 0 };
        break;
      }
      case 'explode': {
        n.face = p < 0.1 ? 'wow' : 'boom';
        n.tint = 0.5 * easeOut(clamp((p - 0.1) / 0.3));
        n.tintColor = '#3A3A3A';
        n.tilt = -0.12 * Math.sin(clamp(p / 0.5) * Math.PI);
        n.jump = 40 * Math.sin(clamp(p / 0.4) * Math.PI);
        n.armR = ARM.rest - 0.6 * Math.sin(clamp(p / 0.5) * Math.PI);
        n.armL = 0.6 * Math.sin(clamp(p / 0.5) * Math.PI);
        if (p < 0.12) st.food = { pos: POS.fire, scale: 1.25 + p * 3, look: look(i, 1), bites: 0, round: i, attached: false };
        st.mwOn = p < 0.12 ? 1 : 0;
        st.mwShake = 14 * (1 - p);
        st.door = easeOutBack(clamp((p - 0.08) / 0.25)) * 0.95;
        st.counter = { value: r.count, k: 1, r, alpha: 1 - clamp((p - 0.6) / 0.4) };
        st.cam = { z: 1.12 - 0.08 * p, fx: 700, fy: 1050, shake: 22 * (1 - p) };
        st.boomFx = p;
        break;
      }
      case 'poof': {
        n.face = 'wow';
        n.armR = ARM.cook;
        st.food = { pos: POS.fire, scale: p < 0.25 ? 1 - p * 2 : 0.5 + 0.5 * easeOutBack(clamp((p - 0.25) / 0.6)), look: p < 0.25 ? look(i, 1) : finalLook(i), bites: 0, round: i };
        st.inFire = 1 - p;
        st.fireBoost = 1.45 - 0.45 * p;
        st.counter = { value: r.count, k: 1, r, alpha: 1 };
        st.cam = { z: 1.12 - 0.06 * p, fx: FIRE_X - 60, fy: 1050, shake: (1 - p) * 6 };
        break;
      }
      case 'toMouth': {
        const k = MW ? easeInOut(clamp((p - 0.15) / 0.85)) : easeInOut(p);
        if (MW) st.door = p < 0.2 ? easeOut(p / 0.2) : p > 0.65 ? 1 - easeInOut((p - 0.65) / 0.35) : 1;
        n.face = 'open';
        n.mouth = k;
        n.armR = lerp(ARM.cook, ARM.eat, k);
        const L = r.transform ? finalLook(i) : finalLook(i);
        st.food = { pos: lerpP(POS.fire, { x: POS.mouth.x + 30, y: POS.mouth.y }, k), scale: 1, look: L, bites: 0, round: i };
        if (MW && p < 0.15) n.armR = lerp(ARM.rest, ARM.cook, p / 0.15);
        st.inFire = 1 - k;
        st.counter = { value: r.count, k: 1, r, alpha: 1 - p };
        if (r.transform) st.cam = { z: lerp(1.06, 1, k), fx: FIRE_X - 60, fy: 1050, shake: 0 };
        break;
      }
      case 'bite': {
        const b = seg.bite;
        const chompAt = 0.35;
        const happy = r.result === 'yum' && b > 0;
        n.armR = ARM.eat;
        let fx = POS.mouth.x;
        let biteCount = b;
        let scale = 1;
        if (p < chompAt) {
          const k = p / chompAt;
          n.face = 'open';
          n.mouth = 1;
          fx = lerp(POS.mouth.x + 30, POS.mouth.x, easeIn(k));
        } else {
          const k = (p - chompAt) / (1 - chompAt);
          biteCount = b + 1;
          n.face = happy ? 'yumchew' : 'chew';
          n.mouth = Math.abs(Math.sin(k * Math.PI * 3));
          n.squash = Math.sin(clamp(k / 0.3) * Math.PI) * 0.06;
          fx = lerp(POS.mouth.x, POS.mouth.x + 40, easeOut(clamp(k / 0.4)));
          if (seg.last && (r.bites ?? 1) > 1) scale = 1 - easeOut(clamp(k / 0.25));
        }
        st.food = { pos: { x: fx, y: POS.mouth.y }, scale, look: finalLook(i), bites: biteCount, round: i };
        st.crumbs = { t0: seg.start + seg.end * 0 + (seg.end - seg.start) * chompAt, x: POS.mouth.x - 60, y: POS.mouth.y, seed: i * 10 + b };
        break;
      }
      case 'react': {
        const R = RESULT[seg.result];
        n.face = R.face;
        const fin = (r.bites ?? 1) > 1;
        const into = clamp(p / 0.12);
        const outk = clamp((p - 0.85) / 0.15);
        st.cam = { z: 1 + 0.16 * easeOut(into) * (1 - easeInOut(outk)), fx: NOOB_X + 60, fy: 850, shake: 0 };
        if (R.tint) { n.tint = (R.tintAmt ?? 0.55) * easeOut(into) * (1 - outk); n.tintColor = R.tint; }
        if (seg.result === 'yuck') {
          n.shake = Math.sin(t * 34) * 0.09 * (1 - p);
          n.tilt = -0.07 * easeOut(into);
          n.armR = lerp(ARM.eat, ARM.away, easeOut(clamp(p / 0.2)));
          st.food = { pos: lerpP(POS.mouth, POS.away, easeOut(clamp(p / 0.2))), scale: 1 - easeIn(outk), look: finalLook(i), bites: 1, round: i, rot: 0.3 * easeOut(clamp(p / 0.2)) };
          st.stink = true;
        } else if (seg.result === 'boom') {
          n.tilt = -0.05 + Math.sin(t * 3) * 0.05;
          n.shake = Math.sin(t * 4) * 0.08;
          n.armR = ARM.rest + Math.sin(t * 3) * 0.1;
          n.armL = ARM.rest - Math.sin(t * 3) * 0.1;
          st.dizzy = true;
          st.door = 0.95 + Math.sin(t * 6) * 0.03;
        } else if (seg.result === 'cold') {
          n.shake = Math.sin(t * 60) * 0.05 * (1 - outk);
          n.tilt = Math.sin(t * 47) * 0.02;
          n.squash = 0.03 * Math.sin(t * 55);
          n.armR = lerp(ARM.eat, ARM.away, easeOut(clamp(p / 0.2)));
          n.armL = 0.6 + Math.sin(t * 50) * 0.05;
          st.food = { pos: lerpP(POS.mouth, POS.away, easeOut(clamp(p / 0.2))), scale: 1 - easeIn(outk), look: finalLook(i), bites: 1, round: i };
          st.frost = true;
          st.blueFlash = (0.6 + 0.4 * Math.sin(t * 6)) * easeOut(clamp(p / 0.15)) * (1 - outk);
        } else if (seg.result === 'hot') {
          n.jump = Math.abs(Math.sin(p * Math.PI * 3.2)) * 100 * (1 - outk);
          n.squash = n.jump < 20 ? 0.08 : -0.05;
          n.armR = lerp(ARM.eat, ARM.away, easeOut(clamp(p / 0.15)));
          n.armL = 2.2 + Math.sin(t * 25) * 0.6;
          n.mouth = 0.8 + 0.2 * Math.sin(t * 20);
          st.food = { pos: lerpP(POS.mouth, POS.away, easeOut(clamp(p / 0.15))), scale: 1 - easeIn(outk), look: finalLook(i), bites: 1, round: i };
          st.cam.shake = 9 * (1 - p);
          st.steamHead = true;
          st.redFlash = (0.5 + 0.5 * Math.sin(t * 18)) * (1 - p);
        } else {
          n.jump = Math.abs(Math.sin(p * Math.PI * 4)) * 70;
          n.tilt = Math.sin(p * Math.PI * 4) * 0.08;
          n.armR = -2.6 - Math.sin(t * 14) * 0.25;
          n.armL = 2.6 + Math.sin(t * 14 + 1) * 0.25;
          if (!fin) st.food = { pos: POS.away, scale: 1 - easeIn(outk), look: finalLook(i), bites: 1, round: i };
          st.stars = true;
        }
        st.stamp = { R, r, p, seg };
        break;
      }
      case 'outro': {
        n.face = 'happy';
        n.armL = 2.6 + Math.sin(t * 14) * 0.35;
        n.armR = ARM.rest;
        n.jump = Math.abs(Math.sin(t * 5)) * 40;
        st.outro = p;
        break;
      }
    }
    if (explodeSeg && t > explodeSeg.start + 0.08) st.splat = clamp((t - explodeSeg.start - 0.08) / 0.15);
    if (MW && st.door == null) st.door = st.seg.type === 'react' && explodeSeg && st.seg.round === explodeSeg.round ? 0.95 : 0;
    if (MW && explodeSeg && t > explodeSeg.end) st.door = Math.max(st.door, 0.95);
    expressive(st);
    return st;
  }

  // extra expressie: kijkrichting, hoofd draaien, hoofd vervormen
  function expressive(st) {
    const n = st.noob, s = st.seg, p = st.p, t = st.t;
    n.yaw = 0.3;
    n.look = { x: 0, y: 0 };
    n.headTurn = 0;
    n.headNod = 0;
    n.headSquash = 0;
    switch (s.type) {
      case 'intro':
        n.headSquash = -n.squash * 0.8;
        n.headTurn = Math.sin(t * 3) * 0.15;
        break;
      case 'select':
        n.look = { x: 0.3, y: -1 };
        n.headNod = -0.18;
        n.headTurn = 0.15;
        break;
      case 'toFire':
      case 'cook':
      case 'poof':
        n.look = { x: 1, y: 0.4 };
        n.headTurn = 0.2;
        n.yaw = 0.32;
        if (s.type === 'cook' && ep.rounds[s.round].transform) n.headSquash = -0.05 * p * Math.abs(Math.sin(t * 12));
        if (s.type === 'poof') n.headSquash = -0.12 * Math.sin(p * Math.PI);
        break;
      case 'toMouth':
        n.look = { x: 1, y: 0.2 };
        n.headTurn = 0.3;
        break;
      case 'bite':
        n.look = { x: 1, y: 0.2 };
        n.headTurn = 0.25;
        n.headSquash = n.face === 'open' ? -0.06 : 0.05 * Math.sin(t * 28);
        break;
      case 'react': {
        n.yaw = 0.12;
        const fade = 1 - clamp((p - 0.85) / 0.15);
        if (s.result === 'yuck') {
          n.headSquash = 0.06 * Math.sin(t * 42) * (1 - p);
          n.headTurn = -0.35 * easeOut(clamp(p / 0.2)) * fade;
        } else if (s.result === 'boom') {
          n.headTurn = Math.sin(t * 4) * 0.18 * fade;
        } else if (s.result === 'cold') {
          n.headSquash = 0.035 * Math.sin(t * 55) * fade;
        } else if (s.result === 'hot') {
          n.headSquash = -0.14 * (0.5 + 0.5 * Math.sin(t * 14)) * fade;
        } else {
          n.headSquash = 0.07 * Math.sin(t * 16) * fade;
          n.headTurn = Math.sin(t * 8) * 0.25 * fade;
        }
        break;
      }
      case 'outro':
        n.yaw = 0.2;
        n.headTurn = Math.sin(t * 4) * 0.2;
        break;
    }
  }

  // ---------- background ----------
  // ---------- strand ----------
  const HORIZON = 1180, SHORE = 1330;
  function drawBeach(t) {
    const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
    sky.addColorStop(0, '#3FA9F5');
    sky.addColorStop(0.75, '#9FD8FF');
    sky.addColorStop(1, '#FFE9C2');
    ctx.fillStyle = sky;
    ctx.fillRect(-200, -200, W + 400, HORIZON + 200);
    drawImg('sun', 900, 600, 230, t * 0.1);
    for (let k = 0; k < 3; k++) {
      const x = ((k * 420 + t * (12 + k * 4)) % (W + 400)) - 200;
      drawImg('cloud', x, 640 + k * 70, 150 + k * 30, 0, 0.85);
    }
    // zee
    const sea = ctx.createLinearGradient(0, HORIZON, 0, SHORE);
    sea.addColorStop(0, '#1C8FD9');
    sea.addColorStop(0.6, '#2DB6E8');
    sea.addColorStop(1, '#6FE0F0');
    ctx.fillStyle = sea;
    ctx.fillRect(-200, HORIZON, W + 400, SHORE - HORIZON + 40);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let r = 0; r < 4; r++) {
      const y = HORIZON + 25 + r * 35;
      for (let k = 0; k < 7; k++) {
        const x = ((k * 190 + r * 70 + t * (20 + r * 8)) % (W + 300)) - 150;
        ctx.beginPath();
        ctx.arc(x, y + 10, 22 + r * 4, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
      }
    }
    // zand met schuimrand
    const sand = ctx.createLinearGradient(0, SHORE, 0, H);
    sand.addColorStop(0, '#F8E3AE');
    sand.addColorStop(0.4, '#F1D190');
    sand.addColorStop(1, '#E2B76F');
    ctx.fillStyle = sand;
    ctx.beginPath();
    ctx.moveTo(-200, SHORE + 20);
    for (let x = -200; x <= W + 200; x += 40) ctx.lineTo(x, SHORE + 12 + Math.sin(x * 0.02 + t * 1.5) * 8);
    ctx.lineTo(W + 200, H + 200);
    ctx.lineTo(-200, H + 200);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 10;
    ctx.beginPath();
    for (let x = -200; x <= W + 200; x += 40) {
      const y = SHORE + 12 + Math.sin(x * 0.02 + t * 1.5) * 8;
      x === -200 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(190,140,70,0.35)';
    for (let k = 0; k < 90; k++) {
      ctx.beginPath();
      ctx.arc(rnd(k) * W, SHORE + 40 + rnd(k + 300) * (H - SHORE), 2 + rnd(k + 9) * 3, 0, TAU);
      ctx.fill();
    }
    drawBar(t);
    drawImg('parasol', 140, SHORE + 20, 260, -0.08);
    drawImg('palm', -10, GROUND - 260, 560, 0.05 + Math.sin(t * 1.3) * 0.02);
    drawImg('palm', 1075, GROUND - 300, 600, -0.06 + Math.sin(t * 1.1 + 1) * 0.02);
    // kuil in het zand onder het vuur
    ctx.fillStyle = 'rgba(150,100,50,0.45)';
    ctx.beginPath();
    ctx.ellipse(FIRE_X, GROUND + 10, 230, 50, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(120,80,30,0.22)';
    ctx.beginPath();
    ctx.ellipse(NOOB_X, GROUND + 8, 190, 34, 0, 0, TAU);
    ctx.fill();
    drawImg('shell', 120, 1660, 80, 0.3);
    drawImg('crab', 960, 1700 + Math.abs(Math.sin(t * 4)) * -8, 100, Math.sin(t * 3) * 0.1);
    drawImg('shell', 620, 1780, 60, -0.4);
    drawImg('coconut', 470, 1600, 80, 0.2);
  }

  // strandbar met rieten dak, lampjes en drankjes (zonder tekst)
  function drawBar(t) {
    const cx = 600, base = SHORE + 50, w = 400;
    const x0 = cx - w / 2;
    // schaduw
    ctx.fillStyle = 'rgba(120,80,30,0.25)';
    ctx.beginPath();
    ctx.ellipse(cx, base + 6, w * 0.62, 26, 0, 0, TAU);
    ctx.fill();
    // palen
    ctx.fillStyle = '#8A5A2B';
    for (const px of [x0 + 12, x0 + w - 36]) ctx.fillRect(px, base - 330, 24, 330);
    // achterwand
    ctx.fillStyle = '#B9824A';
    ctx.fillRect(x0 + 30, base - 300, w - 60, 150);
    // planken met drankjes
    ctx.fillStyle = '#7A4A22';
    ctx.fillRect(x0 + 30, base - 225, w - 60, 10);
    for (let k = 0; k < 5; k++) {
      const bx = x0 + 70 + k * 65;
      ctx.fillStyle = ['#47B36B', '#E85D5D', '#F2B134', '#5DA9E8', '#B06BE0'][k];
      ctx.beginPath();
      ctx.roundRect(bx - 10, base - 290, 20, 62, 6);
      ctx.fill();
      ctx.fillRect(bx - 4, base - 302, 8, 14);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillRect(bx - 6, base - 282, 4, 40);
    }
    // toonbank
    const g = ctx.createLinearGradient(0, base - 150, 0, base);
    g.addColorStop(0, '#C98B4A');
    g.addColorStop(1, '#9A6130');
    ctx.fillStyle = g;
    ctx.fillRect(x0, base - 150, w, 150);
    ctx.strokeStyle = 'rgba(80,45,15,0.45)';
    ctx.lineWidth = 4;
    for (let k = 1; k < 8; k++) {
      ctx.beginPath();
      ctx.moveTo(x0 + (k * w) / 8, base - 140);
      ctx.lineTo(x0 + (k * w) / 8, base);
      ctx.stroke();
    }
    ctx.fillStyle = '#E8B56A';
    ctx.beginPath();
    ctx.roundRect(x0 - 16, base - 166, w + 32, 22, 8);
    ctx.fill();
    drawImg('cocktail', x0 + 70, base - 205, 90, -0.05);
    drawImg('pineapple', x0 + w / 2, base - 215, 95);
    drawImg('cocktail', x0 + w - 70, base - 205, 90, 0.08);
    // rieten dak met franje
    const ry = base - 330;
    ctx.fillStyle = '#E0B45C';
    ctx.beginPath();
    ctx.moveTo(x0 - 60, ry + 20);
    ctx.lineTo(cx, ry - 120);
    ctx.lineTo(x0 + w + 60, ry + 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(150,100,30,0.6)';
    ctx.lineWidth = 3;
    for (let k = 0; k < 14; k++) {
      const fx = x0 - 50 + k * ((w + 100) / 13);
      ctx.beginPath();
      ctx.moveTo(cx + (fx - cx) * 0.15, ry - 100);
      ctx.lineTo(fx, ry + 18);
      ctx.stroke();
    }
    ctx.fillStyle = '#C9963E';
    for (let k = 0; k < 18; k++) {
      const fx = x0 - 60 + k * ((w + 120) / 17);
      const len = 30 + rnd(k + 70) * 22 + Math.sin(t * 2 + k) * 3;
      ctx.beginPath();
      ctx.moveTo(fx - 16, ry + 14);
      ctx.lineTo(fx + 16, ry + 14);
      ctx.lineTo(fx, ry + 14 + len);
      ctx.closePath();
      ctx.fill();
    }
    // lampjes
    ctx.strokeStyle = 'rgba(60,40,20,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x0 - 40, ry + 40);
    ctx.quadraticCurveTo(cx, ry + 110, x0 + w + 40, ry + 40);
    ctx.stroke();
    const cols = ['#FF5E5E', '#FFD23F', '#5EE38B', '#5EC8FF', '#FF8BE0'];
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      const lx = (1 - u) * (1 - u) * (x0 - 40) + 2 * (1 - u) * u * cx + u * u * (x0 + w + 40);
      const ly = (1 - u) * (1 - u) * (ry + 40) + 2 * (1 - u) * u * (ry + 110) + u * u * (ry + 40);
      const on = 0.6 + 0.4 * Math.sin(t * 4 + k * 1.7);
      ctx.fillStyle = cols[k % cols.length];
      ctx.globalAlpha = on;
      ctx.beginPath();
      ctx.arc(lx, ly + 12, 10, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  // ---------- keuken ----------
  const COUNTER = 1300;
  function drawKitchen(t) {
    // muur met tegels
    ctx.fillStyle = '#E6F3EF';
    ctx.fillRect(-200, -200, W + 400, COUNTER + 200);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 4;
    for (let y = 720; y < COUNTER; y += 80) { ctx.beginPath(); ctx.moveTo(-200, y); ctx.lineTo(W + 200, y); ctx.stroke(); }
    for (let r = 0; r * 80 + 720 < COUNTER; r++) {
      for (let x = (r % 2) * 40 - 200; x < W + 200; x += 80) {
        ctx.beginPath(); ctx.moveTo(x, 720 + r * 80); ctx.lineTo(x, 800 + r * 80); ctx.stroke();
      }
    }
    // bovenkastjes
    const cg = ctx.createLinearGradient(0, 400, 0, 720);
    cg.addColorStop(0, '#D9A066');
    cg.addColorStop(1, '#B97A42');
    ctx.fillStyle = cg;
    ctx.fillRect(-200, 400, W + 400, 300);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(-200, 700, W + 400, 22);
    for (let k = 0; k < 4; k++) {
      const x = 20 + k * 265;
      ctx.strokeStyle = 'rgba(90,50,20,0.45)';
      ctx.lineWidth = 5;
      rrect(ctx, x, 430, 240, 245, 14);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      rrect(ctx, x + 18, 448, 204, 209, 10);
      ctx.fill();
      ctx.fillStyle = '#E8E8EE';
      rrect(ctx, k % 2 ? x + 20 : x + 205, 600, 14, 60, 7);
      ctx.fill();
    }
    // lampjes onder de kastjes
    const lg = ctx.createLinearGradient(0, 722, 0, 900);
    lg.addColorStop(0, 'rgba(255,240,200,0.55)');
    lg.addColorStop(1, 'rgba(255,240,200,0)');
    ctx.fillStyle = lg;
    ctx.fillRect(-200, 722, W + 400, 180);
    // aanrecht
    const top = ctx.createLinearGradient(0, COUNTER - 12, 0, COUNTER + 30);
    top.addColorStop(0, '#FFFFFF');
    top.addColorStop(1, '#D9DDE3');
    ctx.fillStyle = top;
    ctx.fillRect(-200, COUNTER - 12, W + 400, 42);
    const fg = ctx.createLinearGradient(0, COUNTER + 30, 0, GROUND);
    fg.addColorStop(0, '#C98B4A');
    fg.addColorStop(1, '#A86B35');
    ctx.fillStyle = fg;
    ctx.fillRect(-200, COUNTER + 30, W + 400, GROUND - COUNTER - 30);
    for (let k = 0; k < 5; k++) {
      ctx.strokeStyle = 'rgba(90,50,20,0.4)';
      ctx.lineWidth = 4;
      rrect(ctx, -40 + k * 240, COUNTER + 45, 220, GROUND - COUNTER - 60, 10);
      ctx.stroke();
      ctx.fillStyle = '#E8E8EE';
      rrect(ctx, 60 + k * 240, COUNTER + 60, 40, 10, 5);
      ctx.fill();
    }
    // tegelvloer
    for (let r = 0; r < 8; r++) {
      const y0 = GROUND + r * 60;
      for (let c = -2; c < 14; c++) {
        ctx.fillStyle = (r + c) % 2 ? '#F3E6CF' : '#DCC7A2';
        ctx.fillRect(c * 90, y0, 90, 60);
      }
    }
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(-200, GROUND, W + 400, 10);
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.beginPath();
    ctx.ellipse(NOOB_X, GROUND + 8, 190, 34, 0, 0, TAU);
    ctx.fill();
    // spulletjes op het aanrecht
    drawImg('plant', 110, COUNTER - 70, 150);
    drawImg('salt', 230, COUNTER - 40, 80);
    drawImg('banana', 520, COUNTER - 30, 90, -0.2);
  }

  function drawMicrowaveBack(st, t) {
    const sh = st.mwShake || 0;
    const ox = Math.sin(t * 61) * sh, oy = Math.cos(t * 53) * sh * 0.5;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(MWX + MWW / 2, COUNTER - 4, MWW * 0.55, 16, 0, 0, TAU);
    ctx.fill();
    const g = ctx.createLinearGradient(MWX, MWY, MWX, MWY + MWH);
    g.addColorStop(0, '#F4F6F9');
    g.addColorStop(1, '#C3CAD3');
    ctx.fillStyle = g;
    rrect(ctx, MWX, MWY, MWW, MWH, 24);
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(40,50,60,0.35)';
    ctx.stroke();
    // binnenkant
    const on = st.mwOn || 0;
    const ix = MWX + 22, iy = MWY + 22, iw = 226, ih = MWH - 44;
    const ig = ctx.createRadialGradient(ix + iw / 2, iy + ih * 0.4, 10, ix + iw / 2, iy + ih / 2, 170);
    ig.addColorStop(0, on ? '#FFF1B8' : '#4A4F57');
    ig.addColorStop(1, on ? '#F2B24A' : '#25292F');
    ctx.fillStyle = ig;
    rrect(ctx, ix, iy, iw, ih, 12);
    ctx.fill();
    // ei-spetters tegen de binnenwand
    if (st.splat) drawSplats(ix, iy, iw, ih, st.splat);
    // draaiplateau
    ctx.fillStyle = on ? 'rgba(255,255,255,0.7)' : 'rgba(200,205,215,0.55)';
    ctx.beginPath();
    ctx.ellipse(ix + iw / 2, iy + ih - 24, 92, 18, 0, 0, TAU);
    ctx.fill();
    const a = t * (on ? 3 : 0);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.ellipse(ix + iw / 2 + Math.cos(a) * 60, iy + ih - 24 + Math.sin(a) * 10, 10, 4, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    st._mwOff = { ox, oy };
  }

  function drawMicrowaveFront(st, t) {
    const { ox, oy } = st._mwOff || { ox: 0, oy: 0 };
    ctx.save();
    ctx.translate(ox, oy);
    const ix = MWX + 22, iy = MWY + 22, iw = 226, ih = MWH - 44;
    const d = clamp(st.door || 0, 0, 1.2);
    const pw = iw * Math.cos(Math.min(1, d) * 1.57);
    if (pw > 3) {
      // deur met glas
      ctx.fillStyle = 'rgba(30,40,55,0.28)';
      rrect(ctx, ix, iy, pw, ih, 12);
      ctx.fill();
      ctx.save();
      rrect(ctx, ix, iy, pw, ih, 12);
      ctx.clip();
      ctx.fillStyle = 'rgba(255,255,255,0.16)';
      ctx.beginPath();
      ctx.moveTo(ix + 30, iy); ctx.lineTo(ix + 80, iy); ctx.lineTo(ix + 10, iy + ih); ctx.lineTo(ix - 40, iy + ih);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(ix + 110, iy); ctx.lineTo(ix + 130, iy); ctx.lineTo(ix + 60, iy + ih); ctx.lineTo(ix + 40, iy + ih);
      ctx.fill();
      if (st.splat) drawSplats(ix, iy, pw, ih, st.splat, 50);
      ctx.restore();
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#DDE2E8';
      rrect(ctx, ix - 4, iy - 4, pw + 8, ih + 8, 14);
      ctx.stroke();
    } else {
      // open deur, van de zijkant gezien
      ctx.fillStyle = '#C3CAD3';
      ctx.save();
      ctx.translate(ix - 6, iy);
      ctx.transform(1, -0.12, 0, 1, 0, 0);
      rrect(ctx, -34, -8, 34, ih + 16, 6);
      ctx.fill();
      ctx.restore();
    }
    // bedieningspaneel met display
    const px = MWX + 268, pwid = MWW - 290;
    ctx.fillStyle = '#1C2026';
    rrect(ctx, px, MWY + 30, pwid, 62, 12);
    ctx.fill();
    const val = st.counter ? st.counter.value : 0;
    ctx.save();
    ctx.font = '600 44px Fredoka';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#3DFF7A';
    ctx.shadowBlur = 14;
    ctx.fillStyle = st.mwOn || st.counter ? '#6CFF9A' : 'rgba(108,255,154,0.35)';
    ctx.fillText(String(val), px + pwid / 2, MWY + 63);
    ctx.restore();
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = '#E3E7EC';
        ctx.beginPath();
        ctx.arc(px + 24 + c * 38, MWY + 125 + r * 34, 12, 0, TAU);
        ctx.fill();
        ctx.strokeStyle = 'rgba(40,50,60,0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    ctx.fillStyle = st.mwOn ? '#3FD46B' : '#2FA052';
    rrect(ctx, px + 10, MWY + 222, pwid - 20, 26, 13);
    ctx.fill();
    ctx.restore();
  }

  function drawSplats(x, y, w, h, k, seed = 0) {
    ctx.save();
    rrect(ctx, x, y, w, h, 12);
    ctx.clip();
    for (let j = 0; j < 10; j++) {
      const sx = x + 15 + rnd(j + 11 + seed) * (w - 30), sy = y + 10 + rnd(j + 29 + seed) * (h - 50);
      const r = (16 + rnd(j + 3 + seed) * 28) * k;
      ctx.fillStyle = j % 3 ? 'rgba(255,253,240,0.95)' : 'rgba(255,196,40,0.97)';
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(sx - r * 0.3, sy, r * 0.6, r * 1.8 * k, r * 0.3);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawBoomFx(p, t) {
    const c = POS.fire;
    if (p < 0.6) {
      const k = p / 0.6;
      drawImg('boom', c.x, c.y - 20, 300 + easeOut(k) * 500, k * 0.6, 1 - easeIn(k));
    }
    for (let j = 0; j < 10; j++) {
      const a = (j / 10) * TAU + 0.2;
      const rad = easeOut(clamp(p / 0.8)) * 420;
      drawImg('cloud', c.x + Math.cos(a) * rad, c.y + Math.sin(a) * rad * 0.7, 140 + p * 160, 0, 0.9 * (1 - p));
    }
    // ei-stukjes vliegen weg
    for (let j = 0; j < 14; j++) {
      const a = rnd(j + 5) * TAU;
      const v = 600 + rnd(j + 9) * 700;
      const x = c.x + Math.cos(a) * v * p, y = c.y + Math.sin(a) * v * p + 900 * p * p;
      ctx.fillStyle = j % 3 ? '#FFFDF2' : '#FFC628';
      ctx.globalAlpha = 1 - p;
      ctx.beginPath();
      ctx.ellipse(x, y, 16, 11, a, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawDizzy(n, t) {
    const h = headWorld(n);
    // ei op zijn hoofd
    ctx.fillStyle = '#FFFDF2';
    ctx.beginPath();
    ctx.ellipse(h.x - 10, h.y - 98, 78, 26, -0.1, 0, TAU);
    ctx.fill();
    for (let k = 0; k < 3; k++) {
      ctx.beginPath();
      ctx.roundRect(h.x - 60 + k * 45, h.y - 100, 18, 40 + k * 12 + Math.sin(t * 3 + k) * 4, 9);
      ctx.fill();
    }
    ctx.fillStyle = '#FFC628';
    ctx.beginPath();
    ctx.arc(h.x + 5, h.y - 108, 26, 0, TAU);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.arc(h.x - 3, h.y - 116, 7, 0, TAU);
    ctx.fill();
    // sterretjes en rook
    for (let k = 0; k < 5; k++) {
      const a = t * 4 + (k / 5) * TAU;
      drawImg(k % 2 ? 'dizzy' : 'star', h.x + Math.cos(a) * 150, h.y - 150 + Math.sin(a) * 35, 64, a);
    }
    for (let k = 0; k < 4; k++) {
      const ph = (t * 0.8 + k / 4) % 1;
      drawImg('cloud', h.x - 60 + k * 40, h.y - 140 - ph * 220, 70 + ph * 90, 0, (1 - ph) * 0.6);
    }
  }

  function drawBackground(t) {
    if (ep.scene === 'beach') return drawBeach(t);
    if (ep.scene === 'kitchen') return drawKitchen(t);
    const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
    sky.addColorStop(0, '#4FB3F6');
    sky.addColorStop(0.7, '#A8DBFF');
    sky.addColorStop(1, '#E2F4FF');
    ctx.fillStyle = sky;
    ctx.fillRect(-200, -200, W + 400, GROUND + 200);

    for (let k = 0; k < 4; k++) {
      const x = ((k * 330 + t * (14 + k * 5)) % (W + 400)) - 200;
      drawImg('cloud', x, 560 + (k % 2) * 120 + k * 10, 170 + (k % 3) * 40, 0, 0.9);
    }
    // heuvels
    ctx.fillStyle = '#8ACB5A';
    ctx.beginPath();
    ctx.ellipse(220, GROUND + 30, 520, 190, 0, Math.PI, TAU);
    ctx.fill();
    ctx.fillStyle = '#7CC04C';
    ctx.beginPath();
    ctx.ellipse(900, GROUND + 40, 560, 230, 0, Math.PI, TAU);
    ctx.fill();
    drawImg('tree', 40, GROUND - 170, 380);
    drawImg('tree', 1050, GROUND - 200, 440);
    drawImg('tree', 610, GROUND - 120, 230, 0, 0.95);

    const g = ctx.createLinearGradient(0, GROUND - 20, 0, H);
    g.addColorStop(0, '#7FD34E');
    g.addColorStop(0.15, '#5DB83A');
    g.addColorStop(1, '#3E8E2A');
    ctx.fillStyle = g;
    ctx.fillRect(-200, GROUND - 20, W + 400, H - GROUND + 220);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(-200, GROUND - 20, W + 400, 8);
    // aarde onder het vuur
    ctx.fillStyle = 'rgba(110,70,35,0.55)';
    ctx.beginPath();
    ctx.ellipse(FIRE_X, GROUND + 10, 230, 50, 0, 0, TAU);
    ctx.fill();
    // schaduw onder Noob
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(NOOB_X, GROUND + 8, 190, 34, 0, 0, TAU);
    ctx.fill();
    for (let k = 0; k < 7; k++) {
      drawImg('flower', 60 + k * 160 + (k % 2) * 40, 1610 + (k % 3) * 70, 70, Math.sin(t * 2 + k) * 0.1);
    }
  }

  function drawFireBack(t, boost) {
    const fy = 1300 - (boost - 1) * 90;
    const glow = ctx.createRadialGradient(FIRE_X, fy, 20, FIRE_X, fy, 420 * boost);
    const fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 5.3);
    glow.addColorStop(0, `rgba(255,190,80,${0.55 * fl})`);
    glow.addColorStop(1, 'rgba(255,140,40,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(FIRE_X - 500, fy - 500, 1000, 1000);
    drawImg('log', FIRE_X - 55, 1425, 190, -1.15);
    drawImg('log', FIRE_X + 55, 1425, 190, 1.15);
    for (const [dx, s] of [[-80, 0.62], [80, 0.6], [0, 1]]) {
      const ph = t * (11 + dx * 0.02) + dx;
      const sy = 1 + 0.08 * Math.sin(ph) + 0.05 * Math.sin(ph * 2.3);
      const size = 330 * s * boost;
      ctx.save();
      ctx.translate(FIRE_X + dx * boost, 1420);
      ctx.transform(1, 0, Math.sin(ph * 0.7) * 0.08, 1, 0, 0);
      ctx.scale(1 / Math.sqrt(sy), sy);
      ctx.drawImage(img.fire, -size / 2, -size * 0.95, size, size);
      ctx.restore();
    }
  }

  function drawFireFront(t, boost, alpha) {
    if (alpha <= 0) return;
    for (const [dx, ph0] of [[-45, 0], [50, 2]]) {
      const ph = t * 14 + ph0;
      const size = 190 * boost * (0.9 + 0.12 * Math.sin(ph));
      ctx.save();
      ctx.globalAlpha = alpha * 0.95;
      ctx.translate(FIRE_X + dx, 1300);
      ctx.scale(1, 1 + 0.1 * Math.sin(ph * 1.3));
      ctx.drawImage(img.fire, -size / 2, -size * 0.6, size, size);
      ctx.restore();
    }
  }

  function drawRocks() {
    for (const [dx, s, r] of [[-190, 95, 0.2], [-110, 80, -0.3], [120, 85, 0.4], [195, 100, -0.1]]) {
      drawImg('rock', FIRE_X + dx, GROUND + 5, s, r);
    }
  }

  function drawEmbers(t, boost) {
    for (let k = 0; k < 16; k++) {
      const ph = (t * (0.6 + rnd(k) * 0.5) + rnd(k + 50)) % 1;
      const x = FIRE_X + (rnd(k + 9) - 0.5) * 160 + Math.sin(t * 3 + k) * 25;
      const y = 1250 - ph * 520 * boost;
      ctx.globalAlpha = (1 - ph) * 0.9;
      ctx.fillStyle = k % 3 ? '#FFB43B' : '#FF6A1F';
      ctx.beginPath();
      ctx.arc(x, y, 5 + rnd(k + 3) * 5, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // ---------- Noob (3D) ----------
  function drawNoob(st) {
    const n = st.noob;
    noob3d.update(n, st.t, { fireBoost: MW ? 0.35 + 0.4 * (st.mwOn || 0) : st.fireBoost });
    // stokje (achter Noob, vanuit zijn hand naar het eten)
    if (st.food && st.food.scale > 0.02 && st.food.attached !== false && !(st.seg.type === 'react' && st.seg.result === 'yum')) {
      const h = noob3d.hand();
      const f = st.food.pos;
      const dx = f.x - h.x, dy = f.y - h.y;
      const L = Math.hypot(dx, dy) || 1;
      ctx.strokeStyle = '#7A4A22';
      ctx.lineCap = 'round';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(h.x - (dx / L) * 40, h.y - (dy / L) * 40);
      ctx.lineTo(f.x, f.y);
      ctx.stroke();
      ctx.strokeStyle = '#A8703A';
      ctx.lineWidth = 5;
      ctx.stroke();
    }
    ctx.drawImage(noob3d.render(), 0, noob3d.top, W, noob3d.height);
  }

  // ---------- food ----------
  // Algemeen eten (episode.food): plaatje dat kan druipen (drip) en inzakken/smelten (sag),
  // of na een transformatie een ander plaatje (look.image).
  function drawGenericFood(L, t) {
    const F = ep.food;
    const im = img[L.image || F.image];
    const S = 270, top = -140;
    fc.filter = L.toast ? `sepia(${clamp(L.toast * 1.4)}) saturate(${1 + L.toast * 1.3}) brightness(${1 - L.toast * 0.32})` : 'none';
    const drip = L.drip || 0, sag = L.sag || 0;
    if (L.image || (!drip && !sag)) {
      fc.drawImage(im, -135, top, S, S);
      fc.filter = 'none';
      return;
    }
    const split = F.splitY ?? 0.55;
    const sy = split * im.height;
    const dy = top + split * S;
    fc.drawImage(im, 0, sy, im.width, im.height - sy, -135, dy, S, S * (1 - split));
    const topH = S * split * (1 - 0.45 * sag);
    const widen = 1 + 0.2 * sag;
    fc.drawImage(im, 0, 0, im.width, sy, -135 * widen, dy - topH + 8 * sag, S * widen, topH);
    fc.filter = 'none';
    const n = Math.round(3 + 3 * sag);
    for (let k = 0; k < n; k++) {
      const x = -78 * widen + (156 * widen) * (k + 0.5) / n + (rnd(k) - 0.5) * 14;
      const w = 15 + rnd(k + 2) * 10;
      const len = (12 + drip * 34 + sag * 45) * (0.5 + rnd(k + 7)) + Math.sin(t * 3 + k) * 4;
      fc.fillStyle = F.dripColor || '#F8E0A8';
      fc.beginPath();
      fc.roundRect(x - w / 2, dy - 14, w, len, w / 2);
      fc.fill();
      fc.beginPath();
      fc.arc(x, dy - 14 + len, w * 0.68, 0, TAU);
      fc.fill();
      fc.fillStyle = 'rgba(255,255,255,0.55)';
      fc.beginPath();
      fc.roundRect(x - w * 0.3, dy - 10, w * 0.22, len * 0.7, 2);
      fc.fill();
    }
    if (drip > 0.5) {
      for (let k = 0; k < 3; k++) {
        const ph = (t * 1.3 + k / 3) % 1;
        fc.globalAlpha = 1 - ph;
        fc.fillStyle = F.dripColor || '#F8E0A8';
        fc.beginPath();
        fc.arc(-50 + k * 50, dy + 70 + ph * 120, 8, 0, TAU);
        fc.fill();
      }
      fc.globalAlpha = 1;
    }
  }

  function drawFood(f, t) {
    if (!f || f.scale <= 0.01) return;
    const L = f.look;
    fc.setTransform(1, 0, 0, 1, 0, 0);
    fc.clearRect(0, 0, 440, 440);
    fc.save();
    fc.translate(220, 220);
    if (ep.food) drawGenericFood(L, t);
    else {
    // brood
    fc.filter = `sepia(${clamp(L.toast * 1.4)}) saturate(${1 + L.toast * 1.3}) brightness(${1 - L.toast * 0.32})`;
    fc.drawImage(img.bread, -135, -140, 270, 270);
    fc.filter = 'none';
    if (L.grill) {
      fc.globalCompositeOperation = 'source-atop';
      fc.strokeStyle = 'rgba(80,38,10,0.55)';
      fc.lineWidth = 15;
      fc.lineCap = 'round';
      for (let k = -2; k <= 2; k++) {
        fc.beginPath();
        fc.moveTo(-160, k * 58 - 70);
        fc.lineTo(160, k * 58 + 40);
        fc.stroke();
      }
      fc.globalCompositeOperation = 'source-over';
    }
    // kaas
    if (L.melt) {
      fc.fillStyle = '#FFC21F';
      for (let k = 0; k < 5; k++) {
        const x = -20 + k * 32;
        const len = 40 + rnd(k + 3) * 55 + Math.sin(t * 3 + k) * 8;
        fc.beginPath();
        fc.roundRect(x - 11, 70, 22, len, 11);
        fc.fill();
        fc.beginPath();
        fc.arc(x, 70 + len, 14, 0, TAU);
        fc.fill();
      }
      fc.save();
      fc.translate(55, 55);
      fc.scale(1.3, 0.78);
      fc.filter = `brightness(1.05) saturate(1.3)`;
      fc.drawImage(img.cheese, -85, -85, 170, 170);
      fc.restore();
      fc.filter = 'none';
    } else {
      fc.save();
      fc.translate(52, 50);
      fc.rotate(-0.12);
      fc.filter = `sepia(${L.toast * 0.6}) brightness(${1 - L.toast * 0.12})`;
      fc.drawImage(img.cheese, -82, -82, 164, 164);
      fc.restore();
      fc.filter = 'none';
    }
    }
    if (L.glow) {
      fc.globalCompositeOperation = 'source-atop';
      const pulse = 0.35 + 0.12 * Math.sin(t * 10);
      const g = fc.createRadialGradient(0, 0, 20, 0, 0, 200);
      g.addColorStop(0, `rgba(255,80,20,${pulse})`);
      g.addColorStop(1, `rgba(255,30,0,${pulse * 0.7})`);
      fc.fillStyle = g;
      fc.fillRect(-220, -220, 440, 440);
      fc.globalCompositeOperation = 'source-over';
    }
    // happen
    fc.globalCompositeOperation = 'destination-out';
    for (let b = 0; b < Math.min(f.bites, BITES.length); b++) {
      const [x, y, r] = BITES[b];
      fc.beginPath(); fc.arc(x, y, r, 0, TAU); fc.fill();
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * TAU;
        fc.beginPath();
        fc.arc(x + Math.cos(a) * r * 0.98, y + Math.sin(a) * r * 0.98, r * 0.24, 0, TAU);
        fc.fill();
      }
    }
    fc.globalCompositeOperation = 'source-over';
    fc.restore();

    ctx.save();
    ctx.translate(f.pos.x, f.pos.y);
    ctx.rotate((f.rot || 0) + Math.sin(t * 2.5) * 0.03);
    const fs = f.scale * FS * (MW ? lerp(1, 0.78, f.inside || 0) : 1);
    ctx.scale(fs, fs);
    ctx.drawImage(off, -220, -220, 440, 440);
    ctx.restore();

    if (L.steam && f.scale > 0.5) {
      for (let k = 0; k < 4; k++) {
        const ph = (t * 0.9 + k / 4) % 1;
        drawImg('cloud', f.pos.x + Math.sin(t * 2 + k * 2) * 40 + (k - 1.5) * 35, f.pos.y - 110 - ph * 200, 60 + ph * 70, 0, (1 - ph) * 0.75 * Math.min(1, ph * 4));
      }
    }
  }

  // ---------- effects ----------
  function drawCrumbs(c, t) {
    const dt = t - c.t0;
    if (dt < 0 || dt > 0.9) return;
    for (let k = 0; k < 16; k++) {
      const a = Math.PI * 0.6 + rnd(c.seed * 31 + k) * Math.PI * 1.1;
      const v = 300 + rnd(c.seed * 7 + k) * 500;
      const x = c.x + Math.cos(a) * v * dt;
      const y = c.y + Math.sin(a) * v * dt + 1400 * dt * dt;
      const s = 8 + rnd(k + c.seed) * 12;
      ctx.globalAlpha = 1 - dt / 0.9;
      ctx.fillStyle = k % 3 ? '#E0A55A' : '#F7D98B';
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(dt * 10 + k);
      ctx.fillRect(-s / 2, -s / 2, s, s);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawPoof(seg, t) {
    const dt = t - seg.start;
    if (dt < 0 || dt > 0.9) return;
    const k = dt / 0.9;
    for (let j = 0; j < 9; j++) {
      const a = (j / 9) * TAU + 0.3;
      const rad = easeOut(k) * 190;
      drawImg('cloud', POS.fire.x + Math.cos(a) * rad, POS.fire.y + Math.sin(a) * rad * 0.8, 130 + k * 120, 0, 1 - easeIn(k));
    }
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * TAU;
      const rad = 60 + easeOut(k) * 300;
      drawImg('sparkles', POS.fire.x + Math.cos(a) * rad, POS.fire.y + Math.sin(a) * rad, 80, a, 1 - k);
    }
  }

  function headWorld() { return noob3d.head(); }

  function drawSteamHead(n, t) {
    const h = headWorld(n);
    for (let k = 0; k < 8; k++) {
      const ph = (t * 1.8 + k / 8) % 1;
      const side = k % 2 ? -1 : 1;
      drawImg('cloud', h.x + side * (70 + ph * 140), h.y - 90 - ph * 170, 70 + ph * 110, 0, (1 - ph) * 0.9);
    }
    for (let k = 0; k < 4; k++) {
      const ph = (t * 1.3 + k / 4) % 1;
      const side = k % 2 ? -1 : 1;
      drawImg('sweat', h.x + side * (90 + ph * 120), h.y - 40 + ph * 120 - 200 * ph * (1 - ph), 70, side * 0.4, 1 - ph);
    }
  }

  function drawStink(n, t) {
    const h = headWorld(n);
    ctx.strokeStyle = 'rgba(110,190,40,0.85)';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const ph = (t * 0.8 + k / 3) % 1;
      const x0 = h.x - 110 + k * 110;
      ctx.globalAlpha = Math.sin(ph * Math.PI);
      ctx.beginPath();
      for (let j = 0; j <= 10; j++) {
        const y = h.y - 110 - j * 9 - ph * 90;
        const x = x0 + Math.sin(j * 0.9 + t * 8) * 12;
        j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawFrost(n, t) {
    const h = headWorld(n);
    for (let k = 0; k < 6; k++) {
      const a = t * 1.6 + (k / 6) * TAU;
      drawImg(k % 2 ? 'snowflake' : 'ice', h.x + Math.cos(a) * 190, h.y - 125 + Math.sin(a) * 45, k % 2 ? 60 : 70, a, 0.95);
    }
    for (let k = 0; k < 10; k++) {
      const ph = (t * 0.7 + rnd(k + 40)) % 1;
      drawImg('snowflake', 80 + rnd(k) * 920, -40 + ph * 1500, 40 + rnd(k + 5) * 30, t + k, 0.8);
    }
  }

  function drawStars(n, seg, t) {
    const h = headWorld(n);
    const dt = t - seg.start;
    for (let k = 0; k < 6; k++) {
      const a = t * 3 + (k / 6) * TAU;
      drawImg(k % 2 ? 'star' : 'sparkles', h.x + Math.cos(a) * 150, h.y - 150 + Math.sin(a) * 45, 70 + 10 * Math.sin(t * 6 + k), 0, clamp(dt * 4));
    }
    if (dt < 1) {
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * TAU;
        const rad = easeOut(dt) * 520;
        drawImg('star', h.x + Math.cos(a) * rad, h.y + Math.sin(a) * rad, 80, a, 1 - dt);
      }
      drawImg('heart_eyes', h.x - 170, h.y - 120 - dt * 60, 100, -0.2, 1 - dt);
    }
  }

  // ---------- UI ----------
  function pillState(j, t, st) {
    const s = st.seg;
    const appear = 0.75 + j * 0.2;
    const sc = t < appear ? 0 : easeOutBack(clamp((t - appear) / 0.3));
    const rs = tl.rounds[j];
    const active = s.round === j;
    const done = !teaserMode && t > rs.end - 0.25;
    return { sc, active, done, rs };
  }

  // ---------- moderne UI: matglas-pillen ----------
  function glass(x, y, w, h, r, tint = 'rgba(18,24,48,0.42)') {
    // wazige achtergrond (frosted glass) binnen de vorm, in schermcoördinaten
    ctx.save();
    rrect(ctx, x, y, w, h, r);
    ctx.clip();
    const m = 30;
    ctx.filter = 'blur(12px)';
    ctx.drawImage(canvas, x - m, y - m, w + 2 * m, h + 2 * m, x - m, y - m, w + 2 * m, h + 2 * m);
    ctx.filter = 'none';
    ctx.fillStyle = tint;
    ctx.fillRect(x, y, w, h);
    const hl = ctx.createLinearGradient(0, y, 0, y + h);
    hl.addColorStop(0, 'rgba(255,255,255,0.22)');
    hl.addColorStop(0.5, 'rgba(255,255,255,0.02)');
    ctx.fillStyle = hl;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    rrect(ctx, x, y, w, h, r);
    ctx.stroke();
  }

  function ftext(str, x, y, size, opts = {}) {
    const { weight = 700, fill = '#fff', align = 'left', alpha = 1, shadow = true } = opts;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.font = `${weight} ${size}px Fredoka`;
    ctx.textAlign = align;
    ctx.textBaseline = 'alphabetic';
    if (shadow) {
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 3;
    }
    ctx.fillStyle = fill;
    ctx.fillText(str, x, y);
    ctx.restore();
    ctx.font = `${weight} ${size}px Fredoka`;
    return ctx.measureText(str).width;
  }

  const splitLabel = (label) => {
    const m = String(label).match(/^(\S+)\s*(.*)$/);
    return m ? [m[1], m[2]] : [label, ''];
  };

  function drawPill(r, j, x, y, s, { active, done, progress, alpha = 1 }, t) {
    const w = 300 * s, h = 112 * s, rad = h / 2;
    const x0 = x - w / 2, y0 = y - h / 2;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (active) {
      ctx.save();
      ctx.shadowColor = 'rgba(255,110,80,0.85)';
      ctx.shadowBlur = 45;
      const g = ctx.createLinearGradient(x0, y0, x0 + w, y0 + h);
      g.addColorStop(0, '#FFB347');
      g.addColorStop(1, '#FF5E7E');
      ctx.fillStyle = g;
      rrect(ctx, x0, y0, w, h, rad);
      ctx.fill();
      ctx.restore();
      const hl = ctx.createLinearGradient(0, y0, 0, y0 + h);
      hl.addColorStop(0, 'rgba(255,255,255,0.35)');
      hl.addColorStop(0.55, 'rgba(255,255,255,0)');
      ctx.fillStyle = hl;
      rrect(ctx, x0, y0, w, h, rad);
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.stroke();
    } else {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.25)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = 'rgba(18,24,48,0.01)';
      rrect(ctx, x0, y0, w, h, rad);
      ctx.fill();
      ctx.restore();
      glass(x0, y0, w, h, rad);
    }
    // icoon-cirkel
    const cx = x0 + 58 * s, cr = 40 * s;
    ctx.fillStyle = active ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(cx, y, cr, 0, TAU);
    ctx.fill();
    const icon = done ? RESULT[r.result].badge : (ep.icon || (MW ? 'timer' : 'fire'));
    drawImg(icon, cx, y - 2 * s, (done ? 56 : 52) * s * (active ? 1 + 0.06 * Math.sin(t * 10) : 1));
    // getal + eenheid
    const [num, unit] = splitLabel(r.label);
    const tx = x0 + 112 * s;
    const nw = ftext(num, tx, y + 23 * s, 66 * s);
    if (unit) ftext(unit, tx + nw + 8 * s, y + 21 * s, 30 * s, { weight: 600, alpha: 0.85 });
    // voortgangsbalk tijdens het bakken
    if (active && progress != null) {
      const bw = w - 130 * s, bx = x0 + 112 * s, by = y0 + h - 18 * s;
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      rrect(ctx, bx, by, bw, 7 * s, 4 * s);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      rrect(ctx, bx, by, bw * clamp(progress), 7 * s, 4 * s);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPills(st, t) {
    ep.rounds.forEach((r, j) => {
      const { sc, active, done, rs } = pillState(j, t, st);
      if (sc <= 0) return;
      const o = st.outro != null ? easeInOut(clamp((st.outro - j * 0.08) / 0.35)) : 0;
      let s = sc * (1 + 0.1 * o);
      const x = PILL_X[j], y = lerp(PILL_Y, 500, o);
      const selP = active && st.seg.type === 'select' ? st.p : -1;
      if (selP >= 0) s *= 1 + 0.14 * Math.sin(clamp(selP / 0.6) * Math.PI);
      else if (active) s *= 1.06 + 0.02 * Math.sin(t * 8);
      const progress = active && st.counter ? st.counter.k : null;
      drawPill(r, j, x, y, s, { active, done, progress }, t);
      if (done && o > 0) {
        drawImg(RESULT[r.result].badge, x, y + 170 + Math.sin(t * 6 + j) * 12, 170 * o, 0);
      }
    });
  }

  function drawTitle(st, t) {
    const k = easeOutBack(clamp((t - 0.3) / 0.45));
    const out = st.outro != null ? easeInOut(clamp(st.outro / 0.3)) : 0;
    const y = lerp(-200, 0, k) - out * 30;
    text(ep.foodName, W / 2, 150 + y, 64, '#FFD93B', { maxW: 960, alpha: 1 - out * 0.0 });
    text(ep.title, W / 2, 245 + y, 92, '#FFFFFF', { maxW: 1000 });
  }

  function drawCounter(c, t) {
    if (!c || c.alpha <= 0) return;
    const x = FIRE_X - 40, y = 830;
    const tick = c.k * c.r.count - c.value;
    const pop = c.value > 0 && c.value < c.r.count ? 1 + 0.08 * (1 - clamp(tick * 3)) : 1 + (c.k >= 1 ? 0.05 * Math.sin(t * 14) : 0);
    const unit = c.r.label.split(/\s+/)[1] || 'SEC';
    ctx.font = '700 112px Fredoka';
    const numW = ctx.measureText(String(c.value)).width;
    ctx.font = '600 34px Fredoka';
    const unitW = ctx.measureText(unit).width;
    const w = (146 + numW + 8 + unitW + 36) * pop, h = 180 * pop, x0 = x - w / 2, y0 = y - h / 2;
    ctx.save();
    ctx.globalAlpha = c.alpha;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.3)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = 'rgba(18,24,48,0.01)';
    rrect(ctx, x0, y0, w, h, 46 * pop);
    ctx.fill();
    ctx.restore();
    glass(x0, y0, w, h, 46 * pop, 'rgba(18,24,48,0.5)');
    drawImg('stopwatch', x0 + 72 * pop, y - 14 * pop, 96 * pop, Math.sin(t * 20) * 0.08);
    const g = ctx.createLinearGradient(0, y0 + 20, 0, y0 + 130 * pop);
    g.addColorStop(0, '#FFE08A');
    g.addColorStop(1, '#FF6A5A');
    const nw = ftext(String(c.value), x0 + 138 * pop, y + 28 * pop, 112 * pop, { fill: g });
    ftext(unit, x0 + 146 * pop + nw, y + 24 * pop, 34 * pop, { weight: 600, alpha: 0.85 });
    const bx = x0 + 34 * pop, by = y0 + h - 34 * pop, bw = w - 68 * pop;
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    rrect(ctx, bx, by, bw, 13 * pop, 7 * pop);
    ctx.fill();
    const pg = ctx.createLinearGradient(bx, 0, bx + bw, 0);
    pg.addColorStop(0, '#FFB347');
    pg.addColorStop(1, '#FF5E7E');
    ctx.fillStyle = pg;
    rrect(ctx, bx, by, Math.max(13 * pop, bw * clamp(c.k)), 13 * pop, 7 * pop);
    ctx.fill();
    ctx.restore();
  }

  function drawStamp(sd, t) {
    const { R, r, p, seg } = sd;
    const dt = t - seg.start;
    const inK = clamp((dt - 0.12) / 0.28);
    if (inK <= 0) return;
    const out = clamp((p - 0.78) / 0.15);
    const sc = lerp(2.6, 1, easeOutBack(inK)) * (1 - easeIn(out) * 0.6);
    const alpha = clamp(inK * 3) * (1 - out);
    const fly = easeInOut(clamp((p - 0.78) / 0.2));
    const target = { x: PILL_X[seg.round], y: PILL_Y };
    const x = lerp(770, target.x, fly), y = lerp(640, target.y, fly);
    const size = 260 * sc * (1 - fly * 0.7);
    drawImg('boom', x, y - 40 * (1 - fly), size * 1.35, t * 0.5, alpha * 0.55 * (1 - fly));
    drawImg(R.emoji, x, y - 40 * (1 - fly), size, Math.sin(t * 10) * 0.1, alpha);
    drawImg(R.badge === R.emoji ? 'boom' : R.badge, x + size * 0.42, y + size * 0.3, size * 0.45, -0.15, alpha * (R.badge === R.emoji ? 0 : 1));
    // klanknabootsing (geen echte woorden): BLEHHH!, AAAH!!, MMMM!
    const word = r.sound ?? R.sound;
    if (word) text(word, x - 20, y + 150, 120, R.color, { rot: -0.08, scale: sc * (1 - fly), alpha, lw: 20, maxW: 560 });
  }

  function drawTransformLabel(st, t) {
    const r = st.seg.round != null ? ep.rounds[st.seg.round] : null;
    if (!r || !r.transformLabel) return;
    let k = 0;
    if (st.seg.type === 'poof') k = easeOutBack(clamp((st.p - 0.25) / 0.5));
    else if (st.seg.type === 'toMouth') k = 1 - st.p;
    if (k <= 0) return;
    text(r.transformLabel, FIRE_X - 20, 960, 120, '#FFD43B', { rot: 0.08, scale: k, lw: 20 });
  }

  function drawOutro(st, t) {
    const p = st.outro;
    const k = easeOutBack(clamp((p - 0.05) / 0.25));
    if (k <= 0) return;
    ctx.save();
    ctx.globalAlpha = clamp(p * 6) * 0.35;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  // ---------- frame ----------
  let teaserMode = false;
  function renderStory(t, teaser = false) {
    teaserMode = teaser;
    t = clamp(t, 0, tl.duration - 1e-4);
    const st = stateAt(t);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);

    const cam = st.cam;
    const kf = clamp((cam.z - 1) / 0.16);
    const cx = lerp(W / 2, cam.fx, kf), cy = lerp(H / 2, cam.fy, kf);
    const sh = cam.shake;
    ctx.save();
    ctx.translate(W / 2 + Math.sin(t * 71) * sh, H / 2 + Math.cos(t * 63) * sh);
    ctx.scale(cam.z, cam.z);
    ctx.translate(-cx, -cy);

    drawBackground(t);
    if (st.food) st.food.inside = st.inFire;
    if (MW) {
      drawMicrowaveBack(st, t);
      drawNoob(st);
      // eten in de magnetron zit achter het glas; eten in de hand ervoor
      const inMw = st.food && (st.food.attached === false || (st.inFire > 0.6 && (st.door ?? 0) < 0.5));
      if (inMw) { drawFood(st.food, t); drawMicrowaveFront(st, t); }
      else { drawMicrowaveFront(st, t); drawFood(st.food, t); }
      if (st.boomFx != null) drawBoomFx(st.boomFx, t);
    } else {
      drawFireBack(t, st.fireBoost);
      drawRocks();
      drawNoob(st);
      drawFood(st.food, t);
      drawFireFront(t, st.fireBoost, st.inFire);
      drawEmbers(t, st.fireBoost);
    }
    if (st.dizzy) drawDizzy(st.noob, t);
    if (st.crumbs) drawCrumbs(st.crumbs, t);
    for (const s of tl.segs) if (s.type === 'poof' && t >= s.start && t < s.start + 0.9) drawPoof(s, t);
    if (st.steamHead) drawSteamHead(st.noob, t);
    if (st.stink) drawStink(st.noob, t);
    if (st.stars) drawStars(st.noob, st.seg, t);
    if (st.frost) drawFrost(st.noob, t);
    ctx.restore();

    // schermeffecten
    if (st.redFlash) {
      const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1100);
      g.addColorStop(0, 'rgba(255,40,0,0)');
      g.addColorStop(1, `rgba(255,40,0,${0.45 * st.redFlash})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    if (st.blueFlash) {
      const g = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 1100);
      g.addColorStop(0, 'rgba(120,200,255,0)');
      g.addColorStop(1, `rgba(150,215,255,${0.6 * st.blueFlash})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
    for (const s of tl.segs) {
      if (s.type === 'poof') {
        const dt = t - s.start;
        if (dt >= 0 && dt < 0.35) {
          ctx.fillStyle = `rgba(255,255,255,${0.75 * (1 - dt / 0.35)})`;
          ctx.fillRect(0, 0, W, H);
        }
      }
    }

    if (st.outro != null) drawOutro(st, t);
    drawPills(st, t);
    drawCounter(st.counter, t);
    if (st.stamp) drawStamp(st.stamp, t);
  }

  // ---------- hook: begin met de climax, spoel dan terug ----------
  const poofSeg = tl.segs.find((s) => s.type === 'poof');
  const reacts = tl.segs.filter((s) => s.type === 'react');
  const hookOn = ep.hook !== false && (explodeSeg || poofSeg || reacts.length);
  const TEASE_FROM = explodeSeg ? explodeSeg.start - 0.45 : poofSeg ? poofSeg.start - 0.3 : (reacts.at(-1)?.start ?? 0) - 0.1;
  const TEASE_LEN = 1.3, RW_LEN = 0.5, SKIP_TO = 1.2;
  // loop-modus: stop kort na de laatste reactie en spoel terug naar het begin.
  // Het terugspoelen loopt over de naad heen: het eerste deel aan het eind, de rest aan het begin.
  const LOOP = ep.hook === 'loop' && reacts.length > 0;
  const END = LOOP ? Math.min(tl.duration, reacts.at(-1).start + 0.15 + (ep.endAfter ?? 1.5)) : tl.duration;
  const LRW = 0.75, SPLIT = 0.2;
  const RW_START = LRW * (1 - SPLIT), RW_END = LRW * SPLIT;
  const OFFSET = LOOP ? RW_START - SKIP_TO : hookOn ? TEASE_LEN + RW_LEN - SKIP_TO : 0;
  const duration = LOOP ? +(RW_START + (END - SKIP_TO) + RW_END).toFixed(3) : +(tl.duration + OFFSET).toFixed(3);

  function storyTime(v) {
    if (LOOP) {
      const rw = (k) => ({ t: lerp(END, SKIP_TO, easeInOut(k)), rewind: k });
      if (v < RW_START) return rw(SPLIT + (v / RW_START) * (1 - SPLIT));
      const tt = SKIP_TO + (v - RW_START);
      if (tt < END) return { t: tt };
      return rw(clamp((tt - END) / RW_END) * SPLIT);
    }
    if (!hookOn) return { t: v };
    if (v < TEASE_LEN) return { t: TEASE_FROM + v, teaser: true };
    if (v < TEASE_LEN + RW_LEN) {
      const k = (v - TEASE_LEN) / RW_LEN;
      return { t: lerp(TEASE_FROM + TEASE_LEN, SKIP_TO, easeInOut(k)), rewind: k, teaser: true };
    }
    return { t: v - OFFSET };
  }

  const isBg = (c) => c.t === 0 && (c.sfx === 'music' || c.loop);
  let cues;
  if (LOOP) {
    const storyEnd = duration - RW_END;
    cues = [
      ...tl.cues.filter(isBg).map((c) => ({ ...c, t: RW_START * 0.5, dur: +(storyEnd - RW_START * 0.5 + 0.1).toFixed(3), fadeOut: 0.25 })),
      ...tl.cues.filter((c) => !isBg(c) && c.t >= SKIP_TO && c.t < END).map((c) => ({
        ...c,
        t: +(c.t + OFFSET).toFixed(3),
        dur: +Math.min(c.dur ?? 3, END - c.t + 0.15).toFixed(3),
        fadeOut: c.dur != null && c.dur <= END - c.t ? c.fadeOut : 0.15,
      })),
      // terugspoelgeluid verdeeld over de naad
      { t: +(duration - RW_END).toFixed(3), sfx: 'rewind', vol: 0.9, dur: RW_END },
      { t: 0, sfx: 'rewind', vol: 0.9, offset: RW_END, dur: RW_START, fadeOut: 0.1 },
    ];
  } else {
    cues = !hookOn ? tl.cues : [
      ...tl.cues.filter(isBg).map((c) => ({ ...c, dur: duration })),
      { t: 0, sfx: 'impact', vol: 0.9 },
      // geluiden die in het teaser-stukje vallen (ook die er al middenin zitten)
      ...tl.cues.filter((c) => !isBg(c)).flatMap((c) => {
        const end = c.t + (c.dur ?? 3);
        const a = Math.max(c.t, TEASE_FROM), b = Math.min(end, TEASE_FROM + TEASE_LEN);
        if (b <= a) return [];
        return [{ ...c, t: +(a - TEASE_FROM).toFixed(3), offset: +(a - c.t).toFixed(3), dur: +(b - a).toFixed(3), fadeOut: 0.12 }];
      }),
      { t: TEASE_LEN - 0.05, sfx: 'rewind', vol: 0.9 },
      ...tl.cues.filter((c) => !isBg(c) && c.t >= SKIP_TO).map((c) => ({ ...c, t: +(c.t + OFFSET).toFixed(3) })),
    ];
  }

  function drawRewind(k, v) {
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.globalCompositeOperation = 'screen';
    ctx.drawImage(canvas, 14, 0);
    ctx.drawImage(canvas, -10, 4);
    ctx.restore();
    ctx.fillStyle = 'rgba(30,10,60,0.28)';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    for (let y = 0; y < H; y += 7) ctx.fillRect(0, y, W, 2);
    const f = Math.floor(v * 30);
    for (let i = 0; i < 4; i++) {
      const by = rnd(f * 7 + i) * H, bh = 14 + rnd(f * 3 + i) * 50;
      ctx.fillStyle = `rgba(255,255,255,${0.12 + rnd(f + i) * 0.2})`;
      ctx.fillRect(0, by, W, bh);
    }
    drawImg('rewind', W / 2, H / 2 - 180, 280 * (1 + 0.08 * Math.sin(v * 40)), 0, Math.min(1, k * 6, (1 - k) * 6));
  }

  function render(v) {
    const m = storyTime(clamp(v, 0, duration - 1e-4));
    renderStory(m.t, !!m.teaser);
    if (m.rewind != null) drawRewind(m.rewind, v);
  }

  return { duration, cues, timeline: tl, render, canvas };
}
