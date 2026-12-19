import { drawFlag, clamp, lerp, easeOut, backOut, elastic, ease } from './lib.js';

const W = 1080, H = 1920;
const FONT = 'Inter';
let WORDS = [], CHUNKS = [];
export function setWords(words) {
  WORDS = words.map(([w, s, e]) => ({ w, s, e }));
  CHUNKS = []; let cur = [];
  WORDS.forEach((x, i) => {
    cur.push(x);
    const next = WORDS[i + 1];
    const brk = /[.,?!:]$|\.\.\.$/.test(x.w) || cur.length >= 3 || !next || next.s - x.e > 0.35;
    if (brk) { CHUNKS.push(cur); cur = []; }
  });
  CHUNKS.forEach((c, i) => { c.t0 = c[0].s - 0.05; c.t1 = CHUNKS[i + 1] ? Math.min(CHUNKS[i + 1][0].s - 0.05, c[c.length - 1].e + 0.6) : c[c.length - 1].e + 0.8; });
}
const KEY_US = /^(america|american|usa|united|states|sixteen)/i, KEY_JP = /^(japan|japanese)/i, KEY_NUM = /(seventy|eighteen|ninety|sixty|million|six\b|two|hours|percent)/i;

function flagCircle(ctx, kind, x, y, r) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x - r, y - r); drawFlag(ctx, kind, r * 2); ctx.restore();
  ctx.lineWidth = r * 0.12; ctx.strokeStyle = '#111'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  // little eyes, countryball style
  ctx.fillStyle = '#fff'; ctx.lineWidth = r * 0.07;
  [-0.33, 0.33].forEach(dx => { ctx.beginPath(); ctx.ellipse(x + dx * r, y - r * 0.1, r * 0.2, r * 0.23, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
}
function txt(ctx, s, x, y, size, fill = '#fff', { weight = 900, stroke = 14, align = 'center', strokeCol = '#111', shadow = true } = {}) {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (shadow) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillText(s, x + size * 0.04, y + size * 0.07); }
  if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = strokeCol; ctx.strokeText(s, x, y); }
  ctx.fillStyle = fill; ctx.fillText(s, x, y);
}
function pill(ctx, x, y, w, h, fill, r = h / 2, stroke = '#111', lw = 8) {
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, r); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.stroke(); }
}
const inOut = (t, t0, t1, fin = 0.25, fout = 0.2) => clamp(Math.min((t - t0) / fin, (t1 - t) / fout));

// ---------- captions ----------
function captions(ctx, t) {
  const c = CHUNKS.find(c => t >= c.t0 && t < c.t1); if (!c) return;
  const y = 1300; const size = 84;
  ctx.font = `900 ${size}px ${FONT}`;
  const words = c.map(x => x.w.toUpperCase());
  const widths = words.map(w => ctx.measureText(w).width); const gap = 46;
  let total = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
  let scale = total > 900 ? 900 / total : 1;
  const age = t - c.t0; const pop = backOut(clamp(age / 0.18));
  ctx.save(); ctx.translate(W / 2, y); ctx.scale(scale * (0.85 + 0.15 * pop), scale * (0.85 + 0.15 * pop)); ctx.globalAlpha = clamp(age / 0.08);
  let x = -total / 2;
  c.forEach((wd, i) => {
    const active = t >= wd.s - 0.03 && t < (c[i + 1] ? c[i + 1].s : wd.e + 0.4);
    const done = t >= wd.s;
    let col = '#ffffff';
    if (KEY_US.test(wd.w)) col = '#7cc4ff'; if (KEY_JP.test(wd.w)) col = '#ff7a93'; if (KEY_NUM.test(wd.w)) col = '#9dff8a';
    if (active) col = '#FFE03A';
    const wsz = active ? 1.12 : 1;
    ctx.save(); ctx.translate(x + widths[i] / 2, active ? -6 : 0); ctx.scale(wsz, wsz); ctx.globalAlpha *= done ? 1 : 0.8;
    txt(ctx, words[i], 0, 0, size, col, { stroke: 16 });
    ctx.restore();
    x += widths[i] + gap;
  });
  ctx.restore();
}

// ---------- scoreboard ----------
const POINTS = [{ t: 24.45, who: 'jp' }, { t: 45.6, who: 'us' }, { t: 58.85, who: 'us' }, { t: 68.75, who: 'jp' }];
function scoreboard(ctx, t) {
  if (t < 15.0 || t > 83.7) return;
  const inn = easeOut((t - 15.0) / 0.4);
  let us = 0, jp = 0; POINTS.forEach(p => { if (t >= p.t) p.who === 'us' ? us++ : jp++; });
  // big mode for tie-break
  const big = clamp(Math.min((t - 69.75) / 0.35, (72.45 - t) / 0.35));
  const bigE = ease(big);
  const cy = lerp(lerp(-120, 175, inn), 760, bigE), sc = lerp(1, 1.7, bigE);
  ctx.save(); ctx.translate(W / 2, cy); ctx.scale(sc, sc);
  pill(ctx, 0, 0, 470, 120, 'rgba(15,18,40,0.88)', 60, '#fff', 6);
  flagCircle(ctx, 'us', -170, 0, 44); flagCircle(ctx, 'jp', 170, 0, 44);
  const bump = (who) => { const p = POINTS.filter(p => p.who === who && t >= p.t).pop(); if (!p) return 1; return 1 + 0.6 * (1 - elastic(clamp((t - p.t) / 0.7))) ; };
  ctx.save(); ctx.translate(-65, 4); ctx.scale(bump('us'), bump('us')); txt(ctx, String(us), 0, 0, 76, '#7cc4ff', { stroke: 10 }); ctx.restore();
  txt(ctx, '–', 0, 2, 60, '#fff', { stroke: 8 });
  ctx.save(); ctx.translate(65, 4); ctx.scale(bump('jp'), bump('jp')); txt(ctx, String(jp), 0, 0, 76, '#ff7a93', { stroke: 10 }); ctx.restore();
  ctx.restore();
  // +1 flyer
  POINTS.forEach(p => { const a = (t - p.t) / 0.9; if (a > 0 && a < 1) { const x = W / 2 + (p.who === 'us' ? -65 : 65); ctx.globalAlpha = 1 - a; txt(ctx, '+1', x, 290 - a * 80, 70, '#FFE03A', { stroke: 10 }); ctx.globalAlpha = 1; } });
}

// ---------- round titles ----------
const ROUNDS = [[15.0, 16.75, 1, 'CHAOS', '#ff4d6d'], [25.95, 27.8, 2, 'GETTING AROUND', '#3dd6ff'], [36.75, 38.45, 3, 'ELECTRICITY', '#FFE03A'], [46.95, 48.35, 4, 'FOOD', '#7bff8a'], [60.3, 62.3, 5, 'DISASTERS', '#ff9f1c']];
function rounds(ctx, t) {
  for (const [t0, t1, n, name, col] of ROUNDS) {
    if (t < t0 || t > t1) continue;
    const a = clamp((t - t0) / 0.35), out = clamp((t1 - t) / 0.2);
    const s = lerp(2.2, 1, backOut(a));
    ctx.save(); ctx.globalAlpha = out; ctx.translate(W / 2, 520); ctx.rotate(-0.06); ctx.scale(s, s);
    pill(ctx, 0, -95, 300, 86, '#111', 20, '#fff', 6); txt(ctx, `ROUND ${n}`, 0, -93, 56, '#fff', { stroke: 0, shadow: false });
    const fs = name.length > 10 ? 104 : 140;
    txt(ctx, name, 0, 40, fs, col, { stroke: 20 });
    ctx.restore();
  }
}

// ---------- generic cards ----------
function card(ctx, t, t0, t1, y, draw, { w = 860, h = 200, col = 'rgba(255,255,255,0.95)' } = {}) {
  if (t < t0 || t > t1) return;
  const a = backOut(clamp((t - t0) / 0.3)), o = clamp((t1 - t) / 0.2);
  ctx.save(); ctx.globalAlpha = o; ctx.translate(W / 2, y); ctx.scale(a, a); ctx.rotate(-0.02);
  pill(ctx, 0, 0, w, h, col, 36, '#111', 8);
  draw(ctx, clamp((t - t0) / 0.9));
  ctx.restore();
}
function stamp(ctx, t, t0, t1, s, col, y = 700, rot = -0.18, size = 150) {
  if (t < t0 || t > t1) return;
  const a = clamp((t - t0) / 0.18), o = clamp((t1 - t) / 0.15);
  const sc = lerp(3, 1, easeOut(a));
  ctx.save(); ctx.globalAlpha = o * a; ctx.translate(W / 2, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px ${FONT}`; const w = ctx.measureText(s).width + 80;
  ctx.lineWidth = 14; ctx.strokeStyle = col; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.7, w, size * 1.4, 26); ctx.stroke();
  txt(ctx, s, 0, 4, size, col, { stroke: 0, shadow: false });
  ctx.restore();
}
const fmt = n => Math.round(n).toLocaleString('en-US');
function bar(ctx, x, y, w, h, frac, col) { pill(ctx, x + w / 2, y, w, h, '#e5e7ef', h / 2, '#111', 5); ctx.save(); ctx.beginPath(); ctx.roundRect(x, y - h / 2, w * frac, h, h / 2); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }

function cards(ctx, t) {
  // hook
  stamp(ctx, t, 2.45, 3.3, 'ADULTS: GONE', '#ff2e4d', 640, -0.14, 120);
  if (t >= 3.55 && t < 6.2) {
    const a = backOut(clamp((t - 3.55) / 0.35)), o = clamp((6.2 - t) / 0.2);
    ctx.save(); ctx.globalAlpha = o; ctx.translate(W / 2, 470); ctx.scale(a, a);
    txt(ctx, 'WHO SURVIVES', 0, -70, 118, '#fff', { stroke: 18 }); txt(ctx, 'LONGEST?', 0, 60, 150, '#FFE03A', { stroke: 20 });
    flagCircle(ctx, 'us', -330, 200, 70); flagCircle(ctx, 'jp', 330, 200, 70); txt(ctx, 'VS', 0, 200, 90, '#ff4d6d', { stroke: 14 });
    ctx.restore();
  }
  // day 1
  if (t >= 6.25 && t < 8.3) { const a = backOut(clamp((t - 6.25) / 0.3)), o = clamp((8.3 - t) / 0.2); ctx.save(); ctx.globalAlpha = o; ctx.translate(W / 2, 520); ctx.scale(a, a); txt(ctx, 'DAY 1', 0, 0, 190, '#fff', { stroke: 22 }); txt(ctx, 'NO ADULTS. ANYWHERE.', 0, 140, 56, '#FFE03A', { stroke: 10 }); ctx.restore(); }
  // population
  card(ctx, t, 8.4, 10.1, 470, (c, p) => { flagCircle(c, 'us', -330, 0, 64); txt(c, fmt(73e6 * easeOut(p)), 50, -22, 92, '#1E4FD8', { stroke: 0, shadow: false }); txt(c, 'KIDS UNDER 18', 50, 58, 44, '#333', { stroke: 0, shadow: false }); });
  card(ctx, t, 10.95, 12.7, 470, (c, p) => { flagCircle(c, 'jp', -330, 0, 64); txt(c, '< ' + fmt(18e6 * easeOut(p)), 50, -22, 92, '#BC002D', { stroke: 0, shadow: false }); txt(c, 'KIDS UNDER 18', 50, 58, 44, '#333', { stroke: 0, shadow: false }); });
  card(ctx, t, 13.1, 15.0, 470, (c, p) => { txt(c, 'MEDIAN AGE', 0, -55, 46, '#333', { stroke: 0, shadow: false }); flagCircle(c, 'us', -300, 30, 46); txt(c, '39', -170, 32, 90, '#1E4FD8', { stroke: 0, shadow: false }); flagCircle(c, 'jp', 110, 30, 46); txt(c, '49', 240, 32, 90, '#BC002D', { stroke: 0, shadow: false }); }, { h: 230 });
  // round 1 facts
  card(ctx, t, 19.1, 21.0, 470, (c) => { txt(c, 'SOLO TRAIN RIDES', 0, -30, 72, '#BC002D', { stroke: 0, shadow: false }); txt(c, 'common from age 6 in Japan', 0, 45, 44, '#333', { stroke: 0, shadow: false, weight: 700 }); });
  card(ctx, t, 22.6, 24.3, 470, (c) => { txt(c, 'STUDENTS CLEAN', 0, -30, 76, '#BC002D', { stroke: 0, shadow: false }); txt(c, 'their own schools — every day', 0, 45, 44, '#333', { stroke: 0, shadow: false, weight: 700 }); });
  // round 2
  card(ctx, t, 29.95, 32.1, 470, (c) => { txt(c, 'DRIVING AGE', 0, -55, 46, '#333', { stroke: 0, shadow: false }); flagCircle(c, 'us', -300, 30, 46); txt(c, '16', -170, 32, 90, '#1E4FD8', { stroke: 0, shadow: false }); flagCircle(c, 'jp', 110, 30, 46); txt(c, '18', 240, 32, 90, '#BC002D', { stroke: 0, shadow: false }); }, { h: 230 });
  stamp(ctx, t, 34.95, 35.85, 'NO POWER = NO GAS', '#ff2e4d', 560, -0.1, 86);
  stamp(ctx, t, 35.85, 36.75, 'TIE', '#FFE03A', 600, -0.15, 220);
  // round 3
  card(ctx, t, 40.55, 43.3, 470, (c, p) => { flagCircle(c, 'jp', -340, -20, 50); txt(c, 'ENERGY IMPORTED', 40, -50, 58, '#333', { stroke: 0, shadow: false }); bar(c, -270, 40, 460, 54, 0.87 * easeOut(p), '#BC002D'); txt(c, `≈${Math.round(87 * easeOut(p))}%`, 310, 40, 64, '#BC002D', { stroke: 0, shadow: false }); }, { h: 230 });
  card(ctx, t, 43.4, 45.5, 470, (c, p) => { flagCircle(c, 'us', -340, 0, 50); txt(c, 'PRODUCES MORE', 50, -32, 66, '#1E4FD8', { stroke: 0, shadow: false }); txt(c, 'energy than it uses', 50, 40, 46, '#333', { stroke: 0, shadow: false, weight: 700 }); });
  // round 4
  card(ctx, t, 48.45, 51.0, 470, (c, p) => { flagCircle(c, 'jp', -340, -20, 50); txt(c, 'CALORIES IMPORTED', 40, -50, 56, '#333', { stroke: 0, shadow: false }); bar(c, -270, 40, 460, 54, 0.62 * easeOut(p), '#BC002D'); txt(c, `≈${Math.round(62 * easeOut(p))}%`, 310, 40, 64, '#BC002D', { stroke: 0, shadow: false }); }, { h: 230 });
  card(ctx, t, 51.3, 54.15, 470, (c, p) => { txt(c, '≈' + fmt(4e6 * easeOut(p)), 0, -25, 96, '#BC002D', { stroke: 0, shadow: false }); txt(c, 'VENDING MACHINES', 0, 55, 46, '#333', { stroke: 0, shadow: false }); });
  stamp(ctx, t, 53.0, 54.15, 'SOLD OUT', '#ff2e4d', 760, -0.16, 140);
  card(ctx, t, 54.25, 56.05, 470, (c, p) => { flagCircle(c, 'us', -330, 0, 60); txt(c, '≈' + fmt(1.9e6 * easeOut(p)), 50, -25, 92, '#1E4FD8', { stroke: 0, shadow: false }); txt(c, 'FARMS', 50, 55, 46, '#333', { stroke: 0, shadow: false }); });
  // round 5
  card(ctx, t, 62.45, 65.6, 470, (c) => { txt(c, 'QUAKE DRILLS', 0, -30, 80, '#BC002D', { stroke: 0, shadow: false }); txt(c, 'start in kindergarten', 0, 45, 46, '#333', { stroke: 0, shadow: false, weight: 700 }); });
  // tie break question
  if (t >= 72.5 && t < 74.95) { const a = backOut(clamp((t - 72.5) / 0.3)), o = clamp((74.95 - t) / 0.2); ctx.save(); ctx.globalAlpha = o; ctx.translate(W / 2, 470); ctx.scale(a, a); txt(ctx, 'THE DECIDER:', 0, -60, 70, '#fff', { stroke: 12 }); txt(ctx, 'FOOD', 0, 50, 170, '#7bff8a', { stroke: 22 }); ctx.restore(); }
  // food fuel land
  [[77.8, 'FOOD', '#7bff8a'], [78.6, 'FUEL', '#FFE03A'], [79.25, 'LAND', '#7cc4ff']].forEach(([t0, s, col], i) => {
    if (t < t0 || t > 80.2) return; const a = backOut(clamp((t - t0) / 0.25)), o = clamp((80.2 - t) / 0.15);
    ctx.save(); ctx.globalAlpha = o; ctx.translate(W / 2 + (i - 1) * 320, 470); ctx.scale(a, a); ctx.rotate((i - 1) * 0.06);
    pill(ctx, 0, 0, 290, 120, '#111', 30, col, 8); txt(ctx, s + ' ✓', 0, 4, 66, col, { stroke: 0, shadow: false }); ctx.restore();
  });
  // suspense
  if (t >= 80.25 && t < 83.82) { const pulse = 1 + Math.sin(t * 14) * 0.05 * clamp((t - 81) / 2); ctx.save(); ctx.translate(W / 2, 470); ctx.scale(pulse, pulse); ctx.globalAlpha = clamp((t - 80.25) / 0.3); txt(ctx, 'SURVIVES LONGEST', 0, -60, 80, '#fff', { stroke: 14 }); txt(ctx, '? ? ?', 0, 60, 150, '#FFE03A', { stroke: 20 }); ctx.restore(); }
  // winner
  if (t >= 83.85 && t < 85.2) { const a = backOut(clamp((t - 83.85) / 0.35)); ctx.save(); ctx.translate(W / 2, 470); ctx.scale(a, a); ctx.rotate(-0.04); txt(ctx, 'WINNER', 0, -90, 110, '#FFE03A', { stroke: 18 }); flagCircle(ctx, 'us', -250, 60, 70); txt(ctx, 'USA', 70, 60, 170, '#fff', { stroke: 22 }); ctx.restore(); }
  // CTA
  if (t >= 85.2) {
    const a = backOut(clamp((t - 85.2) / 0.35));
    ctx.save(); ctx.translate(W / 2, 420); ctx.scale(a, a);
    txt(ctx, 'WHERE WOULD', 0, -70, 100, '#fff', { stroke: 16 }); txt(ctx, 'YOU SURVIVE?', 0, 40, 110, '#FFE03A', { stroke: 18 });
    flagCircle(ctx, 'us', -260, 190, 64); txt(ctx, 'or', 0, 190, 70, '#fff', { stroke: 12 }); flagCircle(ctx, 'jp', 260, 190, 64);
    ctx.restore();
    if (t >= 87.0) { const b = backOut(clamp((t - 87.0) / 0.3)); const bob = Math.sin(t * 8) * 8; ctx.save(); ctx.translate(W / 2, 1520 + bob); ctx.scale(b, b); pill(ctx, 0, 0, 560, 120, '#ff2e4d', 60, '#111', 8); txt(ctx, 'COMMENT BELOW ↓', 0, 4, 60, '#fff', { stroke: 0, shadow: false }); ctx.restore(); }
  }
}

export function drawOverlay(ctx, t, shot) {
  // vignette
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // cut flash
  const since = t - shot.t0; if (since < 0.08 && shot.t0 > 0) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - since / 0.08)})`; ctx.fillRect(0, 0, W, H); }
  scoreboard(ctx, t); rounds(ctx, t); cards(ctx, t); captions(ctx, t);
  // progress bar at very top (retention)
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(0, 0, W, 10); ctx.fillStyle = '#FFE03A'; ctx.fillRect(0, 0, W * clamp(t / 89.5), 10);
}
