// Drawing one card: face (tier number, suit shape, beast art, ring rank) or back, at any size,
// with a horizontal flip squeeze for reveals.
import { KINDS, rankOf } from './rules.js';
import { drawBeast, drawSuit } from './beast-art.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Draw `card` with its top-left at x,y, size w x h. opts: ring (to print its rank), faceDown,
 * flip (0..1, 1 = flat), glow (colour), lift (shadow depth), dim.
 */
export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const flip = opts.flip ?? 1;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(Math.max(0.02, Math.abs(flip)), 1);
  ctx.translate(-w / 2, -h / 2);
  const r = w * 0.09;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = opts.lift ?? 10;
  ctx.shadowOffsetY = (opts.lift ?? 10) * 0.4;
  if (opts.glow) {
    ctx.shadowColor = opts.glow;
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 0;
  }
  roundRect(ctx, 0, 0, w, h, r);
  ctx.fillStyle = '#fbf4e2';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  if (opts.faceDown || flip < 0) drawBack(ctx, w, h, r);
  else drawFace(ctx, card, w, h, r, opts.ring);
  if (opts.glow) {
    roundRect(ctx, 1, 1, w - 2, h - 2, r);
    ctx.lineWidth = 4;
    ctx.strokeStyle = opts.glow;
    ctx.stroke();
  }
  if (opts.dim) {
    roundRect(ctx, 0, 0, w, h, r);
    ctx.fillStyle = 'rgba(10,8,6,0.45)';
    ctx.fill();
  }
  ctx.restore();
}

function drawBack(ctx, w, h, r) {
  roundRect(ctx, w * 0.06, w * 0.06, w * 0.88, h - w * 0.12, r * 0.7);
  ctx.fillStyle = '#6a1f2e';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(255,210,122,0.35)';
  ctx.lineWidth = 2;
  for (let i = -h; i < w + h; i += w * 0.14) {
    ctx.beginPath();
    ctx.moveTo(i, 0); ctx.lineTo(i + h, h);
    ctx.moveTo(i + h, 0); ctx.lineTo(i, h);
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, w * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = '#f2c14e';
  ctx.fill();
  ctx.fillStyle = '#6a1f2e';
  ctx.font = `900 ${w * 0.2}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('W', w / 2, h / 2 + 1);
}

function drawFace(ctx, card, w, h, r, ring) {
  const k = KINDS[card.kind];
  // coloured art panel
  const top = h * 0.2;
  const ph = h * 0.5;
  roundRect(ctx, w * 0.07, top, w * 0.86, ph, r * 0.6);
  const g = ctx.createLinearGradient(0, top, 0, top + ph);
  g.addColorStop(0, k.color);
  g.addColorStop(1, k.dark);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.globalAlpha = 0.18;
  drawSuit(ctx, card.kind, w * 0.78, top + ph * 0.8, w * 0.3, '#ffffff');
  ctx.globalAlpha = 1;
  drawBeast(ctx, card.kind, w / 2, top + ph * 0.55, Math.min(w * 0.72, ph * 0.95), card.tier >= 3);
  ctx.restore();
  // tier number and suit in the corner
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = k.dark;
  ctx.font = `900 ${h * 0.17}px Georgia, serif`;
  ctx.fillText(String(card.tier), w * 0.07, h * 0.02);
  drawSuit(ctx, card.kind, w * 0.42, h * 0.1, h * 0.055);
  // ring rank badge
  if (ring) {
    const rank = rankOf(ring, card.kind) + 1;
    ctx.beginPath();
    ctx.arc(w * 0.8, h * 0.1, h * 0.075, 0, Math.PI * 2);
    ctx.fillStyle = '#231a12';
    ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.font = `800 ${h * 0.085}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`R${rank}`, w * 0.8, h * 0.105);
  }
  // name and pips
  ctx.fillStyle = '#231a12';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${h * 0.085}px system-ui, sans-serif`;
  ctx.fillText(k.name, w / 2, h * 0.78);
  for (let i = 0; i < card.tier; i++) {
    const px = w / 2 + (i - (card.tier - 1) / 2) * w * 0.15;
    drawSuit(ctx, card.kind, px, h * 0.88, h * 0.03);
  }
}
