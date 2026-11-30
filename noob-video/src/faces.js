// Expressieve gezichten voor Noob. Getekend op een textuur die om het 3D-hoofd ligt.
// Coördinaten: (0,0) = midden van het gezicht; het zichtbare gezicht is ongeveer x ±50, y ±50.
const TAU = Math.PI * 2;
const INK = '#161616';
const MOUTH = '#5B0F16';
const TONGUE = '#F2677A';

export function drawFace(c, n, t) {
  const look = n.look || { x: 0, y: 0 };
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.strokeStyle = INK;
  c.fillStyle = INK;

  const blinking = ['happy', 'curious'].includes(n.face) && (t * 0.42 + 0.3) % 1 < 0.045;

  switch (n.face) {
    case 'happy':
      brow(c, -22, -33, 16, -0.15, 3.2);
      brow(c, 22, -33, 16, 0.15, 3.2);
      if (blinking) { closedEye(c, -22, -10); closedEye(c, 22, -10); }
      else { ovalEye(c, -22, -10, 7, 13, look); ovalEye(c, 22, -10, 7, 13, look); }
      arc(c, 0, 6, 24, 0.16, 0.84, 3.6);
      blush(c, 0.28);
      break;

    case 'curious': {
      // één wenkbrauw hoog, één laag, ogen kijken opzij
      const wob = Math.sin(t * 5) * 1.5;
      brow(c, -22, -44 + wob, 17, -0.35, 3.4);
      brow(c, 22, -29, 17, -0.05, 3.4);
      if (blinking) { closedEye(c, -22, -10); closedEye(c, 22, -10); }
      else { ovalEye(c, -22, -12, 8.5, 15, look); ovalEye(c, 22, -9, 6.5, 11, look); }
      // scheef glimlachje
      c.lineWidth = 3.4;
      c.beginPath();
      c.moveTo(-10, 27);
      c.quadraticCurveTo(4, 31, 16, 21);
      c.stroke();
      break;
    }

    case 'wow': {
      // grote glimmende ogen, wenkbrauwen omhoog, mond in een O, kwijl
      const pulse = 1 + 0.06 * Math.sin(t * 14);
      brow(c, -23, -46, 17, -0.25, 3.4);
      brow(c, 23, -46, 17, 0.25, 3.4);
      sparkleEye(c, -22, -10, 11 * pulse, 17 * pulse, look);
      sparkleEye(c, 22, -10, 11 * pulse, 17 * pulse, look);
      c.fillStyle = MOUTH;
      ellipse(c, 0, 27, 8, 11);
      drop(c, 9, 38 + ((t * 1.5) % 1) * 6, 3.2, '#9ED8FF');
      break;
    }

    case 'open': {
      // klaar om te happen: ogen wijd open, gigantische mond
      const o = n.mouth ?? 1;
      brow(c, -23, -42, 16, -0.3, 3.4);
      brow(c, 23, -42, 16, 0.3, 3.4);
      ovalEye(c, -22, -12, 8.5, 15, look);
      ovalEye(c, 22, -12, 8.5, 15, look);
      bigMouth(c, 0, 22, 22, 4 + 18 * o, o, t);
      break;
    }

    case 'chew':
    case 'yumchew': {
      const m = n.mouth ?? 0.5;
      const side = Math.sin(t * 18) * 4;
      if (n.face === 'yumchew') {
        brow(c, -22, -34, 15, -0.2, 3);
        brow(c, 22, -34, 15, 0.2, 3);
        happyEye(c, -22, -8); happyEye(c, 22, -8);
        blush(c, 0.55);
        heart(c, 40, -40 - ((t * 1.2) % 1) * 10, 6, 1 - ((t * 1.2) % 1));
      } else {
        brow(c, -22, -31, 15, 0.05, 3.2);
        brow(c, 22, -31, 15, -0.05, 3.2);
        ovalEye(c, -22, -10, 7, 11, { x: 0, y: 0.3 });
        ovalEye(c, 22, -10, 7, 11, { x: 0, y: 0.3 });
      }
      // bolle wangen
      c.fillStyle = 'rgba(230,160,30,0.45)';
      ellipse(c, -32, 18, 11 + 3 * m, 10 + 3 * m);
      ellipse(c, 32, 18, 11 + 3 * m, 10 + 3 * m);
      c.fillStyle = MOUTH;
      ellipse(c, side, 24, 11 - 2 * m, 2 + 6 * m);
      break;
    }

    case 'yuck': {
      // dichtgeknepen ogen, boze wenkbrauwen, golvende mond, tong uit, groen kwijl
      const sh = Math.sin(t * 40) * 1.2;
      brow(c, -22, -30, 17, 0.45, 4);
      brow(c, 22, -30, 17, -0.45, 4);
      c.lineWidth = 4.2;
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(s * 34, -20 + sh);
        c.lineTo(s * 14, -11);
        c.lineTo(s * 34, -2 - sh);
        c.stroke();
      }
      // traantjes in de ooghoeken
      drop(c, -36, -2 + ((t * 2) % 1) * 14, 2.8, '#8FD3FF');
      drop(c, 36, -2 + ((t * 2 + 0.5) % 1) * 14, 2.8, '#8FD3FF');
      // open grimas met tanden
      c.fillStyle = MOUTH;
      c.beginPath();
      c.moveTo(-24, 20);
      for (let k = 0; k <= 8; k++) c.lineTo(-24 + k * 6, 20 + (k % 2 ? -3 : 3));
      c.lineTo(24, 32);
      c.quadraticCurveTo(0, 26, -24, 32);
      c.closePath();
      c.fill();
      c.lineWidth = 2.6;
      c.stroke();
      // tong hangt eruit
      const wag = Math.sin(t * 16) * 3;
      c.fillStyle = TONGUE;
      c.beginPath();
      c.ellipse(5 + wag, 38, 8, 12, 0.15, 0, TAU);
      c.fill();
      c.strokeStyle = '#C8455A';
      c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(5 + wag, 30);
      c.lineTo(5 + wag, 44);
      c.stroke();
      drop(c, -8 + wag * 0.3, 40 + ((t * 1.3) % 1) * 12, 3.4, '#9BE05A');
      break;
    }

    case 'boom': {
      // verdwaasd na de ontploffing: roetvlekken, schele ogen, verschroeide wenkbrauwen, hoestende mond
      c.fillStyle = 'rgba(20,20,20,0.35)';
      ellipse(c, -30, 12, 14, 9);
      ellipse(c, 28, -36, 12, 7);
      ellipse(c, 10, 40, 10, 6);
      c.lineWidth = 3;
      for (const sd of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          c.beginPath();
          c.moveTo(sd * (14 + k * 7), -38 - (k % 2) * 3);
          c.lineTo(sd * (18 + k * 7), -42 + (k % 2) * 3);
          c.stroke();
        }
        c.fillStyle = '#FFFFFF';
        c.beginPath();
        c.arc(sd * 22, -12, 14, 0, TAU);
        c.fill();
        c.lineWidth = 2.4;
        c.strokeStyle = INK;
        c.stroke();
        // ogen draaien rondjes
        const a = t * 7 * sd;
        c.fillStyle = INK;
        c.beginPath();
        c.arc(sd * 22 + Math.cos(a) * 6, -12 + Math.sin(a) * 6, 4.5, 0, TAU);
        c.fill();
      }
      const o = 0.5 + 0.5 * Math.abs(Math.sin(t * 9));
      c.fillStyle = MOUTH;
      ellipse(c, 2, 28, 10 + 3 * o, 5 + 7 * o);
      break;
    }

    case 'cold': {
      // brain freeze: bezorgde wenkbrauwen met rijp, grote trillende ogen, klapperende tanden
      const jit = Math.sin(t * 55) * 1.2;
      for (const sd of [-1, 1]) {
        brow(c, sd * 23, -40, 17, sd * 0.45, 3.6);
        c.fillStyle = 'rgba(235,248,255,0.95)';
        ellipse(c, sd * 27, -44, 5, 2.5);
        c.fillStyle = '#FFFFFF';
        c.beginPath();
        c.arc(sd * 22 + jit, -12, 12, 0, TAU);
        c.fill();
        c.lineWidth = 2.4;
        c.strokeStyle = INK;
        c.stroke();
        c.fillStyle = INK;
        c.beginPath();
        c.arc(sd * 22 + jit, -10, 5, 0, TAU);
        c.fill();
      }
      const chat = Math.abs(Math.sin(t * 38));
      const h = 6 + chat * 7;
      c.fillStyle = '#6E8FD8';
      c.beginPath();
      c.roundRect(-23, 25 - h / 2 - 3, 46, h + 6, 7);
      c.fill();
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.roundRect(-20, 25 - h / 2, 40, h, 4);
      c.fill();
      c.strokeStyle = '#9AA8C0';
      c.lineWidth = 1.4;
      c.beginPath();
      c.moveTo(-20, 25);
      c.lineTo(20, 25);
      for (let k = -12; k <= 12; k += 8) { c.moveTo(k, 25 - h / 2); c.lineTo(k, 25 + h / 2); }
      c.stroke();
      // ijspegel
      c.fillStyle = 'rgba(200,235,255,0.95)';
      c.beginPath();
      c.moveTo(14, 31 + h / 2);
      c.lineTo(22, 31 + h / 2);
      c.lineTo(18, 46 + h / 2);
      c.fill();
      break;
    }

    case 'hot': {
      // uitpuilende ogen met piepkleine pupillen, schreeuwende mond, tranen
      const jit = { x: Math.sin(t * 47) * 0.8, y: Math.cos(t * 41) * 0.8 };
      const bulge = 1 + 0.12 * Math.abs(Math.sin(t * 9));
      brow(c, -24, -46, 17, 0.55, 4);
      brow(c, 24, -46, 17, -0.55, 4);
      for (const s of [-1, 1]) {
        c.fillStyle = '#FFFFFF';
        c.beginPath();
        c.arc(s * 22, -14, 15 * bulge, 0, TAU);
        c.fill();
        c.lineWidth = 2.6;
        c.strokeStyle = INK;
        c.stroke();
        // rode adertjes
        c.strokeStyle = 'rgba(230,40,40,0.7)';
        c.lineWidth = 1.2;
        for (let k = 0; k < 3; k++) {
          const a = (k / 3) * TAU + 0.5;
          c.beginPath();
          c.moveTo(s * 22 + Math.cos(a) * 14 * bulge, -14 + Math.sin(a) * 14 * bulge);
          c.lineTo(s * 22 + Math.cos(a + 0.2) * 8, -14 + Math.sin(a + 0.2) * 8);
          c.stroke();
        }
        c.fillStyle = INK;
        c.beginPath();
        c.arc(s * 22 + jit.x * 3, -14 + jit.y * 3, 3.2, 0, TAU);
        c.fill();
        // tranenstroom
        for (let k = 0; k < 3; k++) {
          const ph = (t * 2.2 + k / 3) % 1;
          drop(c, s * (30 + ph * 18), 0 + ph * 40, 3.6 * (1 - ph * 0.4), '#7CCBFF');
        }
      }
      c.strokeStyle = INK;
      bigMouth(c, 0, 26, 25, 16 + 6 * Math.sin(t * 22), 1, t, true);
      break;
    }

    case 'yum': {
      // kloppende hartjesogen, enorme glimlach, tong likt de lippen
      const beat = 1 + 0.18 * Math.max(0, Math.sin(t * 12));
      brow(c, -24, -42, 15, -0.3, 3.2);
      brow(c, 24, -42, 15, 0.3, 3.2);
      heart(c, -22, -12, 13 * beat, 1);
      heart(c, 22, -12, 13 * beat, 1);
      blush(c, 0.7);
      c.fillStyle = MOUTH;
      c.beginPath();
      c.moveTo(-27, 12);
      c.quadraticCurveTo(0, 18, 27, 12);
      c.quadraticCurveTo(24, 42, 0, 42);
      c.quadraticCurveTo(-24, 42, -27, 12);
      c.fill();
      c.lineWidth = 2.6;
      c.stroke();
      c.fillStyle = '#FFFFFF';
      c.beginPath();
      c.moveTo(-22, 14);
      c.quadraticCurveTo(0, 19, 22, 14);
      c.lineTo(20, 19);
      c.quadraticCurveTo(0, 23, -20, 19);
      c.fill();
      const lick = Math.sin(t * 6);
      c.fillStyle = TONGUE;
      c.beginPath();
      c.ellipse(18 + lick * 6, 34, 10, 7, -0.4, 0, TAU);
      c.fill();
      break;
    }
  }
}

// ---------- onderdelen ----------
function ellipse(c, x, y, rx, ry) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU);
  c.fill();
}

function arc(c, x, y, r, a0, a1, lw) {
  c.lineWidth = lw;
  c.beginPath();
  c.arc(x, y, r, a0 * Math.PI, a1 * Math.PI);
  c.stroke();
}

function brow(c, x, y, len, ang, lw) {
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  c.lineWidth = lw;
  c.beginPath();
  c.moveTo(-len / 2, 1.5);
  c.quadraticCurveTo(0, -2.5, len / 2, 1.5);
  c.stroke();
  c.restore();
}

function ovalEye(c, x, y, rx, ry, look) {
  c.fillStyle = INK;
  ellipse(c, x + look.x * 2.5, y + look.y * 2.5, rx, ry);
  c.fillStyle = 'rgba(255,255,255,0.9)';
  ellipse(c, x + look.x * 2.5 - rx * 0.35, y + look.y * 2.5 - ry * 0.45, rx * 0.32, ry * 0.22);
}

function sparkleEye(c, x, y, rx, ry, look) {
  ovalEye(c, x, y, rx, ry, look);
  c.fillStyle = '#FFFFFF';
  ellipse(c, x + look.x * 2.5 + rx * 0.35, y + look.y * 2.5 + ry * 0.35, rx * 0.18, rx * 0.18);
}

function closedEye(c, x, y) {
  c.lineWidth = 3.4;
  c.beginPath();
  c.moveTo(x - 8, y);
  c.lineTo(x + 8, y);
  c.stroke();
}

function happyEye(c, x, y) {
  c.lineWidth = 3.6;
  c.beginPath();
  c.arc(x, y + 5, 9, Math.PI * 1.1, Math.PI * 1.9);
  c.stroke();
}

function blush(c, a) {
  c.fillStyle = `rgba(255,105,120,${a})`;
  ellipse(c, -36, 10, 10, 6);
  ellipse(c, 36, 10, 10, 6);
}

function heart(c, x, y, s, alpha) {
  if (alpha <= 0) return;
  c.save();
  c.globalAlpha *= alpha;
  c.translate(x, y);
  c.scale(s / 10, s / 10);
  c.fillStyle = '#FF3D6E';
  c.beginPath();
  c.moveTo(0, 8);
  c.bezierCurveTo(-12, 0, -10, -10, -5, -10);
  c.bezierCurveTo(-2, -10, 0, -8, 0, -5);
  c.bezierCurveTo(0, -8, 2, -10, 5, -10);
  c.bezierCurveTo(10, -10, 12, 0, 0, 8);
  c.fill();
  c.fillStyle = 'rgba(255,255,255,0.8)';
  ellipse(c, -4.5, -6, 2, 1.4);
  c.restore();
}

function drop(c, x, y, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x, y - r * 2);
  c.quadraticCurveTo(x + r, y - r * 0.4, x + r, y);
  c.arc(x, y, r, 0, Math.PI);
  c.quadraticCurveTo(x - r, y - r * 0.4, x, y - r * 2);
  c.fill();
}

function bigMouth(c, x, y, rx, ry, o, t, scream = false) {
  c.fillStyle = MOUTH;
  ellipse(c, x, y, rx, ry);
  c.lineWidth = 2.6;
  c.strokeStyle = INK;
  c.beginPath();
  c.ellipse(x, y, rx, Math.max(0.1, ry), 0, 0, TAU);
  c.stroke();
  if (ry > 8) {
    // boventanden
    c.save();
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, TAU);
    c.clip();
    c.fillStyle = '#FFFFFF';
    c.fillRect(x - rx, y - ry, rx * 2, Math.min(5, ry * 0.3));
    c.fillStyle = TONGUE;
    const wag = scream ? Math.sin(t * 30) * 4 : 0;
    ellipse(c, x + wag, y + ry * 0.65, rx * 0.65, ry * 0.45);
    c.restore();
  }
}
