import { drawFlag, clamp, lerp, easeOut, backOut, elastic, ease } from './lib.js';
export { clamp, lerp, easeOut, backOut, elastic, ease };
let CFG = null; export function setConfig(c) { CFG = c; }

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
const KEY_US = /^(america|american|usa|us\b)/i, KEY_JP = /^(uk|britain|british|united|kingdom|parliament)/i, KEY_NUM = /(thirty|twenty|forty|sixty|eighteen|hundred|thousand|million|percent|five|weeks|miles|two\b)/i;

export function flagCircle(ctx, kind, x, y, r) {
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.translate(x - r, y - r); drawFlag(ctx, kind, r * 2); ctx.restore();
  ctx.lineWidth = r * 0.12; ctx.strokeStyle = '#111'; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  // little eyes, countryball style
  ctx.fillStyle = '#fff'; ctx.lineWidth = r * 0.07;
  [-0.33, 0.33].forEach(dx => { ctx.beginPath(); ctx.ellipse(x + dx * r, y - r * 0.1, r * 0.2, r * 0.23, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); });
}
export function txt(ctx, s, x, y, size, fill = '#fff', { weight = 900, stroke = 14, align = 'center', strokeCol = '#111', shadow = true } = {}) {
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  if (shadow) { ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillText(s, x + size * 0.04, y + size * 0.07); }
  if (stroke) { ctx.lineWidth = stroke; ctx.strokeStyle = strokeCol; ctx.strokeText(s, x, y); }
  ctx.fillStyle = fill; ctx.fillText(s, x, y);
}
export function pill(ctx, x, y, w, h, fill, r = h / 2, stroke = '#111', lw = 8) {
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
function scoreboard(ctx, t) {
  const POINTS = CFG.points; const [S0, S1] = CFG.score; const [B0, B1] = CFG.big;
  if (t < S0 || t > S1) return;
  const inn = easeOut((t - S0) / 0.4);
  let us = 0, jp = 0; POINTS.forEach(p => { if (t >= p.t) p.who === 'a' ? us++ : jp++; });
  // big mode for tie-break
  const big = clamp(Math.min((t - B0) / 0.35, (B1 - t) / 0.35));
  const bigE = ease(big);
  const cy = lerp(lerp(-120, 175, inn), 760, bigE), sc = lerp(1, 1.7, bigE);
  ctx.save(); ctx.translate(W / 2, cy); ctx.scale(sc, sc);
  pill(ctx, 0, 0, 470, 120, 'rgba(15,18,40,0.88)', 60, '#fff', 6);
  flagCircle(ctx, CFG.flags[0], -170, 0, 44); flagCircle(ctx, CFG.flags[1], 170, 0, 44);
  const bump = (who) => { const p = POINTS.filter(p => p.who === who && t >= p.t).pop(); if (!p) return 1; return 1 + 0.6 * (1 - elastic(clamp((t - p.t) / 0.7))) ; };
  ctx.save(); ctx.translate(-65, 4); ctx.scale(bump('a'), bump('a')); txt(ctx, String(us), 0, 0, 76, '#7cc4ff', { stroke: 10 }); ctx.restore();
  txt(ctx, '–', 0, 2, 60, '#fff', { stroke: 8 });
  ctx.save(); ctx.translate(65, 4); ctx.scale(bump('b'), bump('b')); txt(ctx, String(jp), 0, 0, 76, '#ff7a93', { stroke: 10 }); ctx.restore();
  ctx.restore();
  // +1 flyer
  POINTS.forEach(p => { const a = (t - p.t) / 0.9; if (a > 0 && a < 1) { const x = W / 2 + (p.who === 'a' ? -65 : 65); ctx.globalAlpha = 1 - a; txt(ctx, '+1', x, 290 - a * 80, 70, '#FFE03A', { stroke: 10 }); ctx.globalAlpha = 1; } });
}

// ---------- round titles ----------
function rounds(ctx, t) {
  for (const [t0, t1, n, name, col] of CFG.rounds) {
    if (t < t0 || t > t1) continue;
    const a = clamp((t - t0) / 0.35), out = clamp((t1 - t) / 0.2);
    const s = lerp(2.2, 1, backOut(a));
    ctx.save(); ctx.globalAlpha = out; ctx.translate(W / 2, 520); ctx.rotate(-0.06); ctx.scale(s, s);
    pill(ctx, 0, -95, typeof n === 'number' ? 300 : 420, 86, '#111', 20, '#fff', 6); txt(ctx, typeof n === 'number' ? `ROUND ${n}` : n, 0, -93, 56, '#fff', { stroke: 0, shadow: false });
    const fs = name.length > 10 ? 104 : 140;
    txt(ctx, name, 0, 40, fs, col, { stroke: 20 });
    ctx.restore();
  }
}

// ---------- generic cards ----------
export function card(ctx, t, t0, t1, y, draw, { w = 860, h = 200, col = 'rgba(255,255,255,0.95)' } = {}) {
  if (t < t0 || t > t1) return;
  const a = backOut(clamp((t - t0) / 0.3)), o = clamp((t1 - t) / 0.2);
  ctx.save(); ctx.globalAlpha = o; ctx.translate(W / 2, y); ctx.scale(a, a); ctx.rotate(-0.02);
  pill(ctx, 0, 0, w, h, col, 36, '#111', 8);
  draw(ctx, clamp((t - t0) / 0.9));
  ctx.restore();
}
export function stamp(ctx, t, t0, t1, s, col, y = 700, rot = -0.18, size = 150) {
  if (t < t0 || t > t1) return;
  const a = clamp((t - t0) / 0.18), o = clamp((t1 - t) / 0.15);
  const sc = lerp(3, 1, easeOut(a));
  ctx.save(); ctx.globalAlpha = o * a; ctx.translate(W / 2, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px ${FONT}`; const w = ctx.measureText(s).width + 80;
  ctx.lineWidth = 14; ctx.strokeStyle = col; ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.7, w, size * 1.4, 26); ctx.stroke();
  txt(ctx, s, 0, 4, size, col, { stroke: 0, shadow: false });
  ctx.restore();
}
export const fmt = n => Math.round(n).toLocaleString('en-US');
export function bar(ctx, x, y, w, h, frac, col) { pill(ctx, x + w / 2, y, w, h, '#e5e7ef', h / 2, '#111', 5); ctx.save(); ctx.beginPath(); ctx.roundRect(x, y - h / 2, w * frac, h, h / 2); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }

function cards(ctx, t) { CFG.cards(ctx, t); }

export function drawOverlay(ctx, t, shot) {
  // vignette
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // cut flash
  const since = t - shot.t0; if (since < 0.08 && shot.t0 > 0) { ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - since / 0.08)})`; ctx.fillRect(0, 0, W, H); }
  scoreboard(ctx, t); rounds(ctx, t); cards(ctx, t); captions(ctx, t);
  // progress bar at very top (retention)
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(0, 0, W, 10); ctx.fillStyle = '#FFE03A'; ctx.fillRect(0, 0, W * clamp(t / CFG.total), 10);
}
