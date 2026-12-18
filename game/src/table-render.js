// The match table: hook banner, progress bar, portraits, both hands with their numbers, the
// last clash, the ring of ranks with its drop arrow, the PLAN line and the tiles of counts.
import { KINDS, RING_SIZE, REACH, kindBeats, rankOf, buildDeck, countMatchups } from './rules.js';
import { drawCard, roundRect } from './card-render.js';
import { drawBeast, drawSuit } from './beast-art.js';
import { drawPortrait, PLAYER_LOOK } from './portraits.js';
import { cardHints, likelyRivalCard, planCard, MAX_ROUNDS, TELL_FOLLOW, LOSS_PTS } from './match.js';
import { RIVALS, TEMPERAMENTS } from './rivals.js';
import { TABLE_RULES } from './table-rules.js';
import { PALETTES } from './palettes.js';
import { BADGES } from './badges.js';

export const W = 1280;
export const H = 720;
export const HAND = { x: 236, y: 400, w: 112, h: 156, gap: 128 };
export const FOE = { x: 236, y: 96, w: 88, h: 124, gap: 98 };
export const RING = { x: 1016, y: 252, r: 112 };

export function text(ctx, s, x, y, size, color, align = 'left', weight = 800, font = 'system-ui, Segoe UI, sans-serif') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

export function drawFelt(ctx, pal) {
  const g = ctx.createRadialGradient(W * 0.45, H * 0.5, 80, W * 0.45, H * 0.5, W * 0.75);
  g.addColorStop(0, pal.felt);
  g.addColorStop(1, pal.feltDeep);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.06;
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = i % 2 ? '#000' : '#fff';
    ctx.fillRect((i * 337) % W, (i * 211) % H, 2, 2);
  }
  ctx.globalAlpha = 1;
}

export function drawBanner(ctx, pal, line = 'EVERY CARD THAT WINS GETS WEAKER', size = 36) {
  const g = ctx.createLinearGradient(0, 0, 0, 54);
  g.addColorStop(0, '#8a1c22');
  g.addColorStop(1, '#4a0c12');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 54);
  ctx.fillStyle = pal.accent;
  ctx.fillRect(0, 52, W, 3);
  text(ctx, line, W / 2, 28, size, pal.accent, 'center', 900, 'Georgia, serif');
  drawSuit(ctx, 0, 70, 28, 14);
  drawSuit(ctx, 4, 108, 28, 14);
  drawSuit(ctx, 5, W - 108, 28, 14);
  drawSuit(ctx, 8, W - 70, 28, 14);
}

function drawStatus(ctx, m, pal) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(0, 55, W, 32);
  const secs = Math.max(0, Math.ceil(m.pickLeft));
  const round = Math.min(m.round, MAX_ROUNDS);
  text(ctx, `ROUND ${round} OF ${MAX_ROUNDS} · YOU ${m.you} - ${m.them} ${m.rival.name.toUpperCase()} · FIRST TO ${m.rule.firstTo} · 00:${String(secs).padStart(2, '0')} LEFT`, 16, 71, 19, '#fff6de', 'left', 800);
  text(ctx, `TABLE RULE ${TABLE_RULES.indexOf(m.rule) + 1}/12: ${m.rule.name} — ${m.rule.text}`, W - 16, 71, 15, pal.accent, 'right', 700);
}

function panel(ctx, x, y, w, h, fill = 'rgba(0,0,0,0.35)') {
  roundRect(ctx, x, y, w, h, 12);
  ctx.fillStyle = fill;
  ctx.fill();
}

function moodFor(m, mine) {
  const c = m.lastClash;
  if (!c || c.outcome === 0) return mine ? 'calm' : 'smug';
  const good = mine ? c.outcome > 0 : c.outcome < 0;
  return good ? 'glee' : 'worry';
}

function drawRivalPanel(ctx, m, pal) {
  panel(ctx, 12, 94, 214, 300);
  ctx.save();
  roundRect(ctx, 20, 102, 198, 168, 10);
  ctx.clip();
  ctx.fillStyle = '#2a1c14';
  ctx.fillRect(20, 102, 198, 168);
  drawPortrait(ctx, m.rival.look, 119, 186, 92, moodFor(m, false));
  ctx.restore();
  text(ctx, `RIVAL ${m.rivalIndex + 1}/24`, 24, 284, 13, '#d8cdb4', 'left', 700);
  text(ctx, m.rival.name.toUpperCase(), 24, 306, 26, '#fff6de', 'left', 900, 'Georgia, serif');
  roundRect(ctx, 22, 324, 194, 26, 6);
  ctx.fillStyle = pal.accent;
  ctx.fill();
  text(ctx, `${m.rival.temperament.name} · TEMPERAMENT`, 119, 337, 14, '#2a1408', 'center', 900);
  wrap(ctx, m.rival.temperament.tell, 24, 366, 190, 14, '#f3e7c8', 18);
}

function wrap(ctx, s, x, y, maxW, size, color, lh) {
  ctx.font = `700 ${size}px system-ui, sans-serif`;
  const words = s.split(' ');
  let line = '';
  for (const word of words) {
    const t = line ? `${line} ${word}` : word;
    if (ctx.measureText(t).width > maxW && line) {
      text(ctx, line, x, y, size, color, 'left', 700);
      line = word;
      y += lh;
    } else line = t;
  }
  text(ctx, line, x, y, size, color, 'left', 700);
}

function drawPlayerPanel(ctx, m) {
  panel(ctx, 12, 400, 214, 200);
  ctx.save();
  roundRect(ctx, 20, 408, 198, 130, 10);
  ctx.clip();
  ctx.fillStyle = '#1c2a30';
  ctx.fillRect(20, 408, 198, 130);
  drawPortrait(ctx, PLAYER_LOOK, 119, 470, 74, moodFor(m, true));
  ctx.restore();
  text(ctx, 'YOU · PIP', 24, 556, 20, '#fff6de', 'left', 900, 'Georgia, serif');
  text(ctx, `${m.pts} PTS`, 214, 556, 18, '#f2c14e', 'right', 900);
  text(ctx, `LOST ROUND = RIVAL +1 · −${LOSS_PTS}pts`, 24, 584, 12, '#ffb4a0', 'left', 700);
}

/** Positions of your hand cards (index → x,y) for drawing and clicking. */
export function handSlot(i, count) {
  const total = (count - 1) * HAND.gap + HAND.w;
  const x0 = HAND.x + (800 - total) / 2;
  return { x: x0 + i * HAND.gap, y: HAND.y };
}

export function foeSlot(i) {
  return { x: FOE.x + i * FOE.gap, y: FOE.y };
}

function drawFoeHand(ctx, m, anim) {
  const likely = likelyRivalCard(m);
  m.foeHand.forEach((c, i) => {
    const p = anim.pos(c, foeSlot(i));
    const veiled = i >= m.foeHand.length - m.rule.veiled;
    drawCard(ctx, c, p.x, p.y, FOE.w, FOE.h, { ring: m.ring, faceDown: veiled, glow: c === likely && !veiled ? '#ff6a4a' : null, lift: 6 });
    if (c === likely && !veiled) {
      roundRect(ctx, p.x + 4, p.y + FOE.h - 4, FOE.w - 8, 20, 5);
      ctx.fillStyle = '#ff6a4a';
      ctx.fill();
      text(ctx, `LIKELY ${Math.round(TELL_FOLLOW * 100)}%`, p.x + FOE.w / 2, p.y + FOE.h + 6, 12, '#fff', 'center', 900);
    }
  });
  const tellX = FOE.x;
  const name = likely ? `${KINDS[likely.kind].name} ${likely.tier}` : 'anything';
  text(ctx, `TELL: ${m.rival.temperament.name} ${m.rival.temperament.tell} → LIKELY ${name}`, tellX, 246, 14, '#ffd2c4', 'left', 700);
}

function drawLastClash(ctx, m, pal, anim) {
  const c = m.lastClash;
  panel(ctx, 236, 262, 516, 132, 'rgba(0,0,0,0.28)');
  if (!c) {
    text(ctx, 'PICK A CARD · THE WINNER DROPS DOWN THE RING', 494, 328, 18, '#f3e7c8', 'center', 800);
    return;
  }
  const fl = anim.revealFlip();
  drawCard(ctx, c.mine, 250, 270, 82, 116, { ring: null, glow: c.outcome > 0 ? '#7dff8a' : null, dim: c.outcome < 0 });
  drawCard(ctx, c.theirs, 342, 270, 82, 116, { ring: null, flip: fl, glow: c.outcome < 0 ? '#ff6a4a' : null, dim: c.outcome > 0 });
  text(ctx, 'YOU', 291, 266, 11, '#fff', 'center', 800);
  text(ctx, 'RIVAL', 383, 266, 11, '#fff', 'center', 800);
  text(ctx, `LAST CLASH · ROUND ${c.round}`, 440, 284, 13, '#d8cdb4', 'left', 700);
  const parts = c.headline.split(' · ');
  const col = c.outcome > 0 ? '#9dff8a' : c.outcome < 0 ? '#ff9a80' : '#f3e7c8';
  text(ctx, parts[0], 440, 314, parts[0].length > 26 ? 18 : 22, col, 'left', 900);
  if (parts[1]) text(ctx, parts[1], 440, 344, 26, pal.accent, 'left', 900);
  if (c.outcome !== 0) text(ctx, `relations shift: ${KINDS[c.kind].name} now beats ranks ${rankList(c.toRank)}`, 440, 374, 13, '#f3e7c8', 'left', 700);
}

function rankList(r) {
  const out = [];
  for (let d = 1; d <= REACH; d++) out.push(((r + d) % RING_SIZE) + 1);
  return out.join(', ');
}

function nodePos(r) {
  const a = -Math.PI / 2 + (r * Math.PI * 2) / RING_SIZE;
  return { x: RING.x + Math.cos(a) * RING.r, y: RING.y + Math.sin(a) * RING.r, a };
}

function arrow(ctx, x1, y1, x2, y2, color, width, bend = 0) {
  const mx = (x1 + x2) / 2 + bend * (y2 - y1);
  const my = (y1 + y2) / 2 - bend * (x2 - x1);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(mx, my, x2, y2);
  ctx.stroke();
  const a = Math.atan2(y2 - my, x2 - mx);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - Math.cos(a - 0.45) * width * 4, y2 - Math.sin(a - 0.45) * width * 4);
  ctx.lineTo(x2 - Math.cos(a + 0.45) * width * 4, y2 - Math.sin(a + 0.45) * width * 4);
  ctx.closePath();
  ctx.fill();
}

function arcArrow(ctx, from, to, radius, color) {
  const a0 = from + 0.1;
  const a1 = (to < from ? to + Math.PI * 2 : to) - 0.12;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(RING.x, RING.y, radius, a0, a1);
  ctx.stroke();
  const ex = RING.x + Math.cos(a1) * radius;
  const ey = RING.y + Math.sin(a1) * radius;
  const dir = a1 + Math.PI / 2;
  ctx.beginPath();
  ctx.moveTo(ex + Math.cos(dir) * 16, ey + Math.sin(dir) * 16);
  ctx.lineTo(ex + Math.cos(dir + 2.2) * 12, ey + Math.sin(dir + 2.2) * 12);
  ctx.lineTo(ex + Math.cos(dir - 2.2) * 12, ey + Math.sin(dir - 2.2) * 12);
  ctx.closePath();
  ctx.fill();
  const mid = (a0 + a1) / 2;
  text(ctx, 'DROPS 1', RING.x + Math.cos(mid) * (radius + 26), RING.y + Math.sin(mid) * (radius + 26) - 7, 12, color, 'center', 900);
  text(ctx, 'RANK ↓', RING.x + Math.cos(mid) * (radius + 26), RING.y + Math.sin(mid) * (radius + 26) + 8, 12, color, 'center', 900);
}

export function drawRing(ctx, ring, focusKind, drop, pal, t = 0) {
  panel(ctx, 766, 94, 502, 300);
  text(ctx, 'THE RING · RANK 1-9', 780, 112, 16, pal.accent, 'left', 900);
  text(ctx, 'each kind beats the next 4 clockwise', 780, 132, 12, '#f3e7c8', 'left', 700);
  ctx.beginPath();
  ctx.arc(RING.x, RING.y, RING.r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,240,200,0.25)';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (focusKind != null) {
    const fr = rankOf(ring, focusKind);
    const p = nodePos(fr);
    for (let d = 1; d <= REACH; d++) {
      const q = nodePos((fr + d) % RING_SIZE);
      arrow(ctx, p.x + (q.x - p.x) * 0.22, p.y + (q.y - p.y) * 0.22, p.x + (q.x - p.x) * 0.74, p.y + (q.y - p.y) * 0.74, 'rgba(125,255,138,0.8)', 2.5);
    }
  }
  if (drop && drop.toRank !== drop.fromRank) {
    const a = nodePos(drop.fromRank);
    const b = nodePos(drop.toRank);
    arcArrow(ctx, a.a, b.a, RING.r + 42, pal.accent);
  }
  for (let r = 0; r < RING_SIZE; r++) {
    const kind = ring[r];
    const p = nodePos(r);
    const focus = focusKind === kind;
    const beaten = focusKind != null && kindBeats(ring, focusKind, kind);
    ctx.beginPath();
    ctx.arc(p.x, p.y, focus ? 31 : 27, 0, Math.PI * 2);
    ctx.fillStyle = KINDS[kind].dark;
    ctx.fill();
    ctx.lineWidth = focus ? 4 : 2.5;
    ctx.strokeStyle = focus ? '#ffffff' : beaten ? '#7dff8a' : KINDS[kind].color;
    ctx.stroke();
    drawBeast(ctx, kind, p.x, p.y + 3, 40 + (focus ? 6 : 0) + Math.sin(t * 3 + r) * (focus ? 1.5 : 0));
    ctx.beginPath();
    ctx.arc(p.x + 22, p.y - 20, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#231a12';
    ctx.fill();
    text(ctx, `${r + 1}`, p.x + 22, p.y - 19, 13, '#fff6de', 'center', 900);
    drawSuit(ctx, kind, p.x - 22, p.y + 20, 7);
  }
  if (drop && drop.toRank !== drop.fromRank) {
    text(ctx, `${KINDS[drop.kind].name} WON`, RING.x, RING.y - 16, 15, pal.accent, 'center', 900);
    text(ctx, `DROPS ${drop.toRank - drop.fromRank} RANK`, RING.x, RING.y + 2, 13, '#fff6de', 'center', 900);
    text(ctx, `R${drop.fromRank + 1} → R${drop.toRank + 1}`, RING.x, RING.y + 20, 15, '#fff6de', 'center', 900);
  } else {
    text(ctx, 'WINNER', RING.x, RING.y - 14, 13, pal.accent, 'center', 900);
    text(ctx, 'DROPS', RING.x, RING.y + 2, 13, pal.accent, 'center', 900);
    text(ctx, '1 RANK', RING.x, RING.y + 18, 13, pal.accent, 'center', 900);
  }
}

function drawHand(ctx, m, hover, anim) {
  const plan = planCard(m);
  m.hand.forEach((c, i) => {
    const slot = handSlot(i, m.hand.length);
    const p = anim.pos(c, { x: slot.x, y: slot.y - (hover === c ? 16 : 0) });
    drawCard(ctx, c, p.x, p.y, HAND.w, HAND.h, { ring: m.ring, glow: c === plan ? '#f2c14e' : hover === c ? '#ffffff' : null, lift: hover === c ? 20 : 10 });
    const h = cardHints(m, c);
    const bx = p.x;
    const by = p.y + HAND.h + 2;
    roundRect(ctx, bx, by, HAND.w, 46, 6);
    ctx.fillStyle = 'rgba(12,8,4,0.82)';
    ctx.fill();
    text(ctx, `BEATS ${h.beats} · LOSES TO ${h.loses}`, bx + HAND.w / 2, by + 9, 11, '#fff6de', 'center', 800);
    const vs = h.vsLikely == null ? 'vs LIKELY: ?' : h.vsLikely > 0 ? 'vs LIKELY: WINS' : h.vsLikely < 0 ? 'vs LIKELY: LOSES' : 'vs LIKELY: DRAW';
    text(ctx, vs, bx + HAND.w / 2, by + 23, 11, h.vsLikely > 0 ? '#9dff8a' : h.vsLikely < 0 ? '#ff9a80' : '#f3e7c8', 'center', 900);
    text(ctx, `IF IT WINS: → R${h.newRank + 1} · +${h.pts}`, bx + HAND.w / 2, by + 37, 11, '#f2c14e', 'center', 800);
    if (c === plan) {
      roundRect(ctx, p.x + HAND.w / 2 - 26, p.y - 13, 52, 18, 5);
      ctx.fillStyle = '#f2c14e';
      ctx.fill();
      text(ctx, 'PLAN', p.x + HAND.w / 2, p.y - 4, 12, '#2a1408', 'center', 900);
    }
  });
}

function drawPlan(ctx, m, pal) {
  const c = planCard(m);
  if (!c) return;
  const h = cardHints(m, c);
  const verdict = h.vsLikely > 0 ? 'BEATS LIKELY' : h.vsLikely < 0 ? 'LOSES TO LIKELY' : 'FACES A GUESS';
  const line = `PLAN ${KINDS[c.kind].name} ${c.tier} = ${verdict} · BEATS ${h.beats} OF RIVAL'S ${m.foeHand.length} · DROPS TO RANK ${h.newRank + 1} · RIVAL CAN THEN BEAT IT WITH ${h.threatsAfter} CARDS`;
  roundRect(ctx, 12, 606, W - 24, 28, 8);
  ctx.fillStyle = 'rgba(242,193,78,0.16)';
  ctx.fill();
  ctx.strokeStyle = pal.accent;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, line, W / 2, 620, 16, pal.accent, 'center', 900);
}

function drawSideRules(ctx, m, pal) {
  panel(ctx, 1046, 400, 222, 200);
  text(ctx, 'HOW A CLASH WORKS', 1058, 418, 13, pal.accent, 'left', 900);
  const lines = [
    '• kind beats next 4 clockwise',
    '• same kind: higher tier wins',
    '• winner DROPS 1 RANK',
    `• win = +100 +20 x tier pts`,
    `• rival follows tell ${Math.round(TELL_FOLLOW * 100)}%`,
    `• timeout = random card`,
    `• deck ${m.deck.length} cards left`,
  ];
  lines.forEach((s, i) => text(ctx, s, 1058, 442 + i * 20, 12.5, '#f3e7c8', 'left', 700));
}

export function countTiles() {
  return [
    [buildDeck().length, 'CARDS'], [countMatchups(), 'MATCHUPS'], [RIVALS.length, 'RIVALS'], [TEMPERAMENTS.length, 'TEMPERAMENTS'],
    [TABLE_RULES.length, 'TABLE RULES'], [PALETTES.length, 'PALETTES'], [3, 'HINTS'], [3, 'ENDINGS'], [BADGES.length, 'BADGES'],
  ];
}

export function drawTiles(ctx, pal, y = 640) {
  const tiles = countTiles();
  const gap = 8;
  const w = (W - 24 - gap * (tiles.length - 1)) / tiles.length;
  tiles.forEach(([n, label], i) => {
    const x = 12 + i * (w + gap);
    roundRect(ctx, x, y, w, 72, 10);
    ctx.fillStyle = 'rgba(10,6,2,0.7)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(242,193,78,0.5)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    text(ctx, String(n), x + w / 2, y + 28, 34, pal.accent, 'center', 900, 'Georgia, serif');
    text(ctx, label, x + w / 2, y + 58, 13, '#fff6de', 'center', 800);
  });
}

/** The whole match table for one frame. */
export function drawTable(ctx, m, hover, anim, t) {
  const pal = m.palette;
  drawFelt(ctx, pal);
  drawBanner(ctx, pal);
  drawStatus(ctx, m, pal);
  drawRivalPanel(ctx, m, pal);
  drawFoeHand(ctx, m, anim);
  drawLastClash(ctx, m, pal, anim);
  const focus = hover ? hover.kind : planCard(m)?.kind;
  drawRing(ctx, m.ring, focus, m.lastClash && m.lastClash.outcome !== 0 ? m.lastClash : null, pal, t);
  drawPlayerPanel(ctx, m);
  drawHand(ctx, m, hover, anim);
  drawSideRules(ctx, m, pal);
  drawPlan(ctx, m, pal);
  drawTiles(ctx, pal);
}
