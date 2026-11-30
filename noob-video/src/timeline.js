// Zet een aflevering (episodes/*.json) om in een tijdlijn met scènes en geluidjes.
// Alles in seconden. De engine tekent per tijdstip; het render-script mixt de geluiden.

const DEFAULT_COOK = [1.6, 2.1, 2.9];
const REACT_DUR = { yuck: 2.0, hot: 2.3, cold: 2.2, yum: 2.5, boom: 2.6 };

const REACT_SFX = {
  yuck: [[0.05, 'yuck', 1], [0.15, 'stamp', 0.8], [0.4, 'wrong', 0.6]],
  cold: [[0.0, 'brr', 1], [0.05, 'freeze', 0.6], [0.15, 'stamp', 0.8], [0.45, 'wrong', 0.5]],
  hot: [[0.0, 'hot', 1], [0.1, 'kettle', 0.55], [0.15, 'stamp', 0.8], [0.5, 'boing', 0.6], [1.15, 'boing', 0.6]],
  boom: [[0.2, 'cough', 1], [0.25, 'stamp', 0.8], [0.6, 'wrong', 0.5]],
  yum: [[0.0, 'yum', 1], [0.15, 'stamp', 0.8], [0.3, 'correct', 0.6], [0.45, 'sparkle', 0.6], [0.7, 'cheer', 0.55]],
};

export function buildTimeline(ep) {
  let t = 0;
  const segs = [];
  const cues = [];
  const add = (type, dur, data = {}) => {
    const s = { type, start: t, end: t + dur, ...data };
    segs.push(s);
    t += dur;
    return s;
  };
  const cue = (at, sfx, vol = 1, opt = {}) => cues.push({ t: +at.toFixed(3), sfx, vol, ...opt });

  // Intro: Noob springt erin, titel + drie tijden verschijnen
  const intro = add('intro', 2.2);
  cue(0.25, 'boing', 0.7);
  cue(0.3, 'whoosh', 0.6);
  ep.rounds.forEach((_, i) => cue(0.75 + i * 0.2, 'pop', 0.7));
  cue(1.5, 'pop', 0.8);

  const rounds = [];
  ep.rounds.forEach((r, i) => {
    const start = t;
    const s = add('select', 0.6, { round: i });
    cue(s.start, 'select', 0.8);
    if (i > 0) cue(s.start + 0.05, 'pop', 0.6);

    const mw = ep.heat === 'microwave';
    const f = add('toFire', mw ? 0.5 : 0.35, { round: i });
    cue(f.start, 'whoosh', 0.5);
    if (mw) cue(f.end - 0.1, 'mwdoor', 0.7);

    const C = r.cookTime ?? DEFAULT_COOK[Math.min(i, 2)];
    const c = add('cook', C, { round: i });
    cue(c.start, 'tick', 0.45, { dur: C });
    if (mw) {
      cue(c.start, 'mwhum', 0.6, { dur: C, fadeOut: 0.15, loop: true });
      if (!r.explode) cue(c.end - 0.1, 'mwding', 0.8);
      if (r.explode || r.wobble) cue(c.start, 'rumble', r.explode ? 0.8 : 0.4, { dur: C, fadeOut: 0.1 });
    } else {
      cue(c.start, 'sizzle', 0.45, { dur: C + 0.3, fadeOut: 0.4 });
    }
    if (r.transform || r.explode) cue(c.start, 'drumroll', 0.7, { dur: C + 0.2, fadeOut: 0.2 });

    if (r.explode) {
      // ontploffing: geen happen, meteen de reactie
      const x = add('explode', 0.75, { round: i });
      cue(x.start, 'explosion', 1);
      cue(x.start, 'impact', 0.8);
      const result = r.result || 'boom';
      const rs = add('react', REACT_DUR[result] ?? 2.4, { round: i, result });
      for (const [dt, sfx, vol] of [...(REACT_SFX[result] || []), ...(r.sfx || [])]) cue(rs.start + dt, sfx, vol);
      cue(rs.end - 0.3, 'pop', 0.5);
      rounds.push({ start, end: t });
      return;
    }

    if (r.transform) {
      const p = add('poof', 0.55, { round: i });
      cue(p.start, 'poof', 1);
      cue(p.start + 0.1, 'sparkle', 0.6);
    }

    const m = add('toMouth', mw ? 0.5 : 0.4, { round: i });
    if (mw) cue(m.start, 'mwdoor', 0.7);
    cue(m.start + (mw ? 0.1 : 0), 'whoosh', 0.5);

    const bites = r.bites ?? 1;
    for (let b = 0; b < bites; b++) {
      const bs = add('bite', 0.85, { round: i, bite: b, last: b === bites - 1 });
      cue(bs.start + 0.3, ep.biteSfx || 'bite', 1);
      cue(bs.start + 0.42, 'chew', 0.7, { dur: 0.45, fadeOut: 0.1 });
    }

    const result = r.result || 'yum';
    const rs = add('react', REACT_DUR[result] ?? 2.2, { round: i, result });
    for (const [dt, sfx, vol] of [...(REACT_SFX[result] || []), ...(r.sfx || [])]) cue(rs.start + dt, sfx, vol);
    cue(rs.end - 0.3, 'pop', 0.5);
    rounds.push({ start, end: t });
  });

  const out = add('outro', 3.4);
  cue(out.start, 'whoosh', 0.6);
  cue(out.start + 0.25, 'pop', 0.8);
  cue(out.start + 0.6, 'boing', 0.5);

  const duration = +t.toFixed(3);
  // Achtergrond: muziek + knisperend vuur, de hele video door
  cue(0, 'music', ep.musicVolume ?? 0.3, { dur: duration, fadeOut: 1.2 });
  if (ep.heat !== 'microwave') cue(0, 'fire', 0.22, { dur: duration, loop: true, fadeOut: 0.8 });

  return { duration, segs, cues, rounds, intro };
}
