// Card art drawn with canvas paths: the nine beast heads and the nine suit shapes that tell the
// kinds apart by colour AND shape.
import { KINDS } from './rules.js';

export function suitPath(ctx, shape, x, y, r) {
  ctx.beginPath();
  if (shape === 'circle') ctx.arc(x, y, r, 0, Math.PI * 2);
  else if (shape === 'triangle') { ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.95, y + r * 0.75); ctx.lineTo(x - r * 0.95, y + r * 0.75); }
  else if (shape === 'square') ctx.rect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6);
  else if (shape === 'diamond') { ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.75, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.75, y); }
  else if (shape === 'star') {
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * 0.45 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
  } else if (shape === 'hex') {
    for (let i = 0; i < 6; i++) ctx.lineTo(x + Math.cos((i * Math.PI) / 3) * r, y + Math.sin((i * Math.PI) / 3) * r);
  } else if (shape === 'cross') {
    const w = r * 0.38;
    ctx.moveTo(x - w, y - r); ctx.lineTo(x + w, y - r); ctx.lineTo(x + w, y - w); ctx.lineTo(x + r, y - w); ctx.lineTo(x + r, y + w);
    ctx.lineTo(x + w, y + w); ctx.lineTo(x + w, y + r); ctx.lineTo(x - w, y + r); ctx.lineTo(x - w, y + w); ctx.lineTo(x - r, y + w);
    ctx.lineTo(x - r, y - w); ctx.lineTo(x - w, y - w);
  } else if (shape === 'heart') {
    ctx.moveTo(x, y + r * 0.9);
    ctx.bezierCurveTo(x - r * 1.3, y - r * 0.1, x - r * 0.6, y - r * 1.1, x, y - r * 0.4);
    ctx.bezierCurveTo(x + r * 0.6, y - r * 1.1, x + r * 1.3, y - r * 0.1, x, y + r * 0.9);
  } else if (shape === 'drop') {
    ctx.moveTo(x, y - r);
    ctx.bezierCurveTo(x + r * 0.2, y - r * 0.5, x + r * 0.85, y, x + r * 0.85, y + r * 0.3);
    ctx.arc(x, y + r * 0.3, r * 0.85, 0, Math.PI);
    ctx.bezierCurveTo(x - r * 0.85, y, x - r * 0.2, y - r * 0.5, x, y - r);
  }
  ctx.closePath();
}

export function drawSuit(ctx, kind, x, y, r, fill) {
  const k = KINDS[kind];
  suitPath(ctx, k.suit, x, y, r);
  ctx.fillStyle = fill ?? k.color;
  ctx.fill();
  ctx.lineWidth = Math.max(1, r * 0.14);
  ctx.strokeStyle = k.dark;
  ctx.stroke();
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function tri(ctx, ax, ay, bx, by, cx, cy, fill) {
  ctx.beginPath();
  ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx, cy); ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function eyes(ctx, x, y, s, gap, size, fierce) {
  for (const d of [-1, 1]) {
    ellipse(ctx, x + d * gap * s, y, size * s, size * s * 1.1, '#fffbe8');
    ellipse(ctx, x + d * gap * s + d * size * 0.15 * s, y + size * 0.1 * s, size * 0.55 * s, size * 0.65 * s, '#1a1208');
    ellipse(ctx, x + d * gap * s - size * 0.2 * s, y - size * 0.3 * s, size * 0.2 * s, size * 0.2 * s, '#ffffff');
    if (fierce) {
      ctx.strokeStyle = '#1a1208';
      ctx.lineWidth = s * 0.05;
      ctx.beginPath();
      ctx.moveTo(x + d * (gap + size * 1.2) * s, y - size * 1.5 * s);
      ctx.lineTo(x + d * (gap - size * 0.9) * s, y - size * 0.9 * s);
      ctx.stroke();
    }
  }
}

/** A beast head of `kind` centred at x,y, about `s` pixels across. */
export function drawBeast(ctx, kind, x, y, s, fierce = false) {
  const k = KINDS[kind];
  const c = k.color;
  const d = k.dark;
  ctx.save();
  switch (k.id) {
    case 'fox':
      tri(ctx, x - s * 0.42, y - s * 0.1, x - s * 0.3, y - s * 0.55, x - s * 0.08, y - s * 0.25, c);
      tri(ctx, x + s * 0.42, y - s * 0.1, x + s * 0.3, y - s * 0.55, x + s * 0.08, y - s * 0.25, c);
      tri(ctx, x - s * 0.45, y - s * 0.15, x + s * 0.45, y - s * 0.15, x, y + s * 0.42, c);
      tri(ctx, x - s * 0.3, y + s * 0.05, x + s * 0.3, y + s * 0.05, x, y + s * 0.42, '#fff3e0');
      ellipse(ctx, x, y + s * 0.38, s * 0.06, s * 0.05, '#1a1208');
      eyes(ctx, x, y - s * 0.05, s, 0.16, 0.07, fierce);
      break;
    case 'owl':
      tri(ctx, x - s * 0.38, y - s * 0.2, x - s * 0.3, y - s * 0.52, x - s * 0.12, y - s * 0.3, d);
      tri(ctx, x + s * 0.38, y - s * 0.2, x + s * 0.3, y - s * 0.52, x + s * 0.12, y - s * 0.3, d);
      ellipse(ctx, x, y + s * 0.02, s * 0.4, s * 0.42, c);
      ellipse(ctx, x - s * 0.16, y - s * 0.05, s * 0.16, s * 0.16, '#efe2ff');
      ellipse(ctx, x + s * 0.16, y - s * 0.05, s * 0.16, s * 0.16, '#efe2ff');
      eyes(ctx, x, y - s * 0.05, s, 0.16, 0.09, fierce);
      tri(ctx, x - s * 0.06, y + s * 0.08, x + s * 0.06, y + s * 0.08, x, y + s * 0.24, '#f2b02e');
      break;
    case 'bear':
      ellipse(ctx, x - s * 0.3, y - s * 0.3, s * 0.13, s * 0.13, d);
      ellipse(ctx, x + s * 0.3, y - s * 0.3, s * 0.13, s * 0.13, d);
      ellipse(ctx, x, y + s * 0.02, s * 0.42, s * 0.38, c);
      ellipse(ctx, x, y + s * 0.18, s * 0.17, s * 0.13, '#e6c49a');
      ellipse(ctx, x, y + s * 0.12, s * 0.07, s * 0.05, '#1a1208');
      eyes(ctx, x, y - s * 0.06, s, 0.17, 0.06, fierce);
      break;
    case 'hare':
      ellipse(ctx, x - s * 0.13, y - s * 0.42, s * 0.08, s * 0.28, c, -0.15);
      ellipse(ctx, x + s * 0.13, y - s * 0.42, s * 0.08, s * 0.28, c, 0.15);
      ellipse(ctx, x - s * 0.13, y - s * 0.42, s * 0.04, s * 0.2, '#ffd0e0', -0.15);
      ellipse(ctx, x + s * 0.13, y - s * 0.42, s * 0.04, s * 0.2, '#ffd0e0', 0.15);
      ellipse(ctx, x, y + s * 0.06, s * 0.34, s * 0.32, c);
      ellipse(ctx, x, y + s * 0.2, s * 0.12, s * 0.09, '#fff0f5');
      ellipse(ctx, x, y + s * 0.14, s * 0.05, s * 0.035, '#7a1e44');
      eyes(ctx, x, y, s, 0.14, 0.065, fierce);
      break;
    case 'wolf':
      tri(ctx, x - s * 0.4, y - s * 0.12, x - s * 0.28, y - s * 0.56, x - s * 0.06, y - s * 0.28, d);
      tri(ctx, x + s * 0.4, y - s * 0.12, x + s * 0.28, y - s * 0.56, x + s * 0.06, y - s * 0.28, d);
      ellipse(ctx, x, y - s * 0.02, s * 0.38, s * 0.33, c);
      ellipse(ctx, x, y + s * 0.24, s * 0.17, s * 0.18, '#dfe8f4');
      ellipse(ctx, x, y + s * 0.15, s * 0.07, s * 0.05, '#101820');
      eyes(ctx, x, y - s * 0.06, s, 0.15, 0.06, fierce);
      break;
    case 'stag':
      ctx.strokeStyle = '#e8d6a8';
      ctx.lineWidth = s * 0.05;
      ctx.lineCap = 'round';
      for (const dd of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x + dd * s * 0.12, y - s * 0.25);
        ctx.lineTo(x + dd * s * 0.3, y - s * 0.6);
        ctx.moveTo(x + dd * s * 0.22, y - s * 0.44);
        ctx.lineTo(x + dd * s * 0.42, y - s * 0.48);
        ctx.moveTo(x + dd * s * 0.27, y - s * 0.54);
        ctx.lineTo(x + dd * s * 0.18, y - s * 0.68);
        ctx.stroke();
      }
      ellipse(ctx, x - s * 0.3, y - s * 0.16, s * 0.13, s * 0.06, c, -0.4);
      ellipse(ctx, x + s * 0.3, y - s * 0.16, s * 0.13, s * 0.06, c, 0.4);
      ellipse(ctx, x, y + s * 0.04, s * 0.24, s * 0.36, c);
      ellipse(ctx, x, y + s * 0.3, s * 0.13, s * 0.1, '#d8e8c8');
      ellipse(ctx, x, y + s * 0.26, s * 0.06, s * 0.04, '#1a1208');
      eyes(ctx, x, y - s * 0.04, s, 0.12, 0.06, fierce);
      break;
    case 'crow':
      ellipse(ctx, x - s * 0.02, y, s * 0.36, s * 0.36, d);
      ellipse(ctx, x - s * 0.08, y - s * 0.05, s * 0.3, s * 0.28, c);
      tri(ctx, x + s * 0.12, y - s * 0.02, x + s * 0.12, y + s * 0.16, x + s * 0.52, y + s * 0.1, '#3a3020');
      eyes(ctx, x - s * 0.06, y - s * 0.08, s, 0.12, 0.065, fierce);
      break;
    case 'boar':
      tri(ctx, x - s * 0.38, y - s * 0.12, x - s * 0.32, y - s * 0.44, x - s * 0.14, y - s * 0.24, d);
      tri(ctx, x + s * 0.38, y - s * 0.12, x + s * 0.32, y - s * 0.44, x + s * 0.14, y - s * 0.24, d);
      ellipse(ctx, x, y + s * 0.04, s * 0.4, s * 0.36, c);
      ellipse(ctx, x, y + s * 0.2, s * 0.17, s * 0.12, '#f0a898');
      ellipse(ctx, x - s * 0.06, y + s * 0.2, s * 0.03, s * 0.04, '#4a1008');
      ellipse(ctx, x + s * 0.06, y + s * 0.2, s * 0.03, s * 0.04, '#4a1008');
      tri(ctx, x - s * 0.2, y + s * 0.24, x - s * 0.14, y + s * 0.26, x - s * 0.24, y + s * 0.06, '#fff8e8');
      tri(ctx, x + s * 0.2, y + s * 0.24, x + s * 0.14, y + s * 0.26, x + s * 0.24, y + s * 0.06, '#fff8e8');
      eyes(ctx, x, y - s * 0.08, s, 0.15, 0.05, fierce);
      break;
    case 'lynx':
      tri(ctx, x - s * 0.38, y - s * 0.14, x - s * 0.28, y - s * 0.5, x - s * 0.1, y - s * 0.26, c);
      tri(ctx, x + s * 0.38, y - s * 0.14, x + s * 0.28, y - s * 0.5, x + s * 0.1, y - s * 0.26, c);
      ctx.fillStyle = '#1a1208';
      ctx.fillRect(x - s * 0.29, y - s * 0.62, s * 0.02, s * 0.14);
      ctx.fillRect(x + s * 0.27, y - s * 0.62, s * 0.02, s * 0.14);
      ellipse(ctx, x, y + s * 0.04, s * 0.4, s * 0.34, c);
      tri(ctx, x - s * 0.44, y + s * 0.1, x - s * 0.28, y + s * 0.02, x - s * 0.34, y + s * 0.34, c);
      tri(ctx, x + s * 0.44, y + s * 0.1, x + s * 0.28, y + s * 0.02, x + s * 0.34, y + s * 0.34, c);
      ellipse(ctx, x, y + s * 0.18, s * 0.16, s * 0.12, '#fff4d0');
      tri(ctx, x - s * 0.05, y + s * 0.1, x + s * 0.05, y + s * 0.1, x, y + s * 0.16, '#a8321e');
      eyes(ctx, x, y - s * 0.04, s, 0.15, 0.07, fierce);
      break;
  }
  ctx.restore();
}
