// The title screen and the three endings (VICTORY, FLAWLESS SWEEP, DEFEAT).
import { W, H, text, drawFelt, drawBanner, drawRing, drawTiles } from './table-render.js';
import { drawCard, roundRect } from './card-render.js';
import { drawPortrait, PLAYER_LOOK } from './portraits.js';
import { RIVALS } from './rivals.js';
import { ruleFor } from './table-rules.js';
import { paletteFor } from './palettes.js';
import { KINDS } from './rules.js';
import { BADGES } from './badges.js';

const FAN = [
  { kind: 0, tier: 4 }, { kind: 4, tier: 3 }, { kind: 1, tier: 2 }, { kind: 5, tier: 4 }, { kind: 8, tier: 1 },
];

export function drawTitle(ctx, rivalIndex, t, held) {
  const pal = paletteFor(rivalIndex);
  const rival = RIVALS[rivalIndex];
  drawFelt(ctx, pal);
  drawBanner(ctx, pal);
  text(ctx, 'WEAKER', 60, 140, 86, '#fff6de', 'left', 900, 'Georgia, serif');
  text(ctx, 'EVERY WIN', 60, 228, 86, pal.accent, 'left', 900, 'Georgia, serif');
  text(ctx, 'A duel of 36 beast cards on a ring of 9 ranks.', 64, 296, 22, '#f3e7c8', 'left', 700);
  text(ctx, 'Each kind beats the next 4 clockwise. Win, and your card drops a rank.', 64, 326, 18, '#f3e7c8', 'left', 600);
  // fanned hand
  FAN.forEach((c, i) => {
    const a = (i - 2) * 0.16;
    ctx.save();
    ctx.translate(300 + (i - 2) * 76, 520 + Math.abs(i - 2) * 12);
    ctx.rotate(a + Math.sin(t * 1.4 + i) * 0.015);
    drawCard(ctx, c, -62, -88, 124, 176, { lift: 14 });
    ctx.restore();
  });
  // ring preview
  const ring = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  ctx.save();
  ctx.translate(-120, 0);
  drawRing(ctx, ring, 0, { kind: 0, fromRank: 0, toRank: 1 }, pal, t);
  ctx.restore();
  // challenger box
  roundRect(ctx, 652, 402, 616, 226, 14);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.fill();
  ctx.save();
  roundRect(ctx, 664, 414, 170, 202, 10);
  ctx.clip();
  ctx.fillStyle = '#1c2a30';
  ctx.fillRect(664, 414, 170, 202);
  drawPortrait(ctx, PLAYER_LOOK, 749, 500, 78, 'calm');
  ctx.restore();
  ctx.save();
  roundRect(ctx, 1086, 414, 170, 202, 10);
  ctx.clip();
  ctx.fillStyle = '#2a1c14';
  ctx.fillRect(1086, 414, 170, 202);
  drawPortrait(ctx, rival.look, 1171, 500, 78, 'smug');
  ctx.restore();
  text(ctx, 'VS', 960, 440, 40, pal.accent, 'center', 900, 'Georgia, serif');
  text(ctx, `RIVAL ${rivalIndex + 1} OF 24`, 960, 478, 15, '#d8cdb4', 'center', 800);
  text(ctx, rival.name.toUpperCase(), 960, 506, 28, '#fff6de', 'center', 900, 'Georgia, serif');
  text(ctx, `${rival.temperament.name}: ${rival.temperament.tell}`, 960, 534, 11.5, '#ffd2c4', 'center', 700);
  text(ctx, `TABLE: ${ruleFor(rivalIndex).name} · ${pal.name}`, 960, 556, 12, pal.accent, 'center', 800);
  const pulse = 0.75 + Math.sin(t * 4) * 0.25;
  roundRect(ctx, 872, 572, 176, 40, 10);
  ctx.fillStyle = `rgba(242,193,78,${pulse})`;
  ctx.fill();
  text(ctx, 'CLICK TO DEAL', 960, 592, 18, '#2a1408', 'center', 900);
  text(ctx, `BADGES ${held.size}/10 · keys 1-6 play a card · R restarts`, 64, 372, 15, '#d8cdb4', 'left', 700);
  drawTiles(ctx, pal);
}

const ENDINGS = {
  victory: { title: 'VICTORY', sub: 'You read the ring before it turned.', color: '#f2c14e', mood: 'glee', foeMood: 'worry' },
  flawless: { title: 'FLAWLESS SWEEP', sub: 'Not one clash lost. The rival never caught a falling card.', color: '#9dff8a', mood: 'glee', foeMood: 'worry' },
  defeat: { title: 'DEFEAT', sub: 'Your winners sank down the ring and became prey.', color: '#ff7a64', mood: 'worry', foeMood: 'glee' },
};

/** End screen. confetti: particles from main.js. */
export function drawEnding(ctx, m, fresh, t, confetti) {
  const e = ENDINGS[m.ending];
  const pal = m.palette;
  drawFelt(ctx, pal);
  ctx.fillStyle = m.ending === 'defeat' ? 'rgba(30,0,0,0.45)' : 'rgba(0,0,0,0.2)';
  ctx.fillRect(0, 0, W, H);
  drawBanner(ctx, pal, m.ending === 'defeat' ? 'EVERY CARD THAT WINS GETS WEAKER · THIS TIME, YOURS' : 'EVERY CARD THAT WINS GETS WEAKER · YOU RODE THE FALL', 27);
  const glow = 10 + Math.sin(t * 5) * 6;
  ctx.save();
  ctx.shadowColor = e.color;
  ctx.shadowBlur = glow + 20;
  text(ctx, e.title, W / 2, 130, 92, e.color, 'center', 900, 'Georgia, serif');
  ctx.restore();
  text(ctx, e.sub, W / 2, 196, 22, '#fff6de', 'center', 700);
  // portraits
  for (const [look, mood, x, label] of [[PLAYER_LOOK, e.mood, 250, 'YOU · PIP'], [m.rival.look, e.foeMood, 1030, m.rival.name.toUpperCase()]]) {
    ctx.save();
    roundRect(ctx, x - 120, 236, 240, 250, 14);
    ctx.clip();
    ctx.fillStyle = '#20160f';
    ctx.fillRect(x - 120, 236, 240, 250);
    drawPortrait(ctx, look, x, 350, 112, mood);
    ctx.restore();
    text(ctx, label, x, 508, 24, '#fff6de', 'center', 900, 'Georgia, serif');
  }
  text(ctx, `${m.you} - ${m.them}`, W / 2, 300, 110, '#fff6de', 'center', 900, 'Georgia, serif');
  text(ctx, `${m.pts} PTS · ${m.round - 1} ROUNDS · RIVAL ${m.rivalIndex + 1}/24 ${m.rival.temperament.name}`, W / 2, 380, 20, pal.accent, 'center', 800);
  const ending = Object.keys(ENDINGS).indexOf(m.ending) + 1;
  text(ctx, `ENDING ${ending} OF 3 · TABLE RULE: ${m.rule.name}`, W / 2, 410, 16, '#f3e7c8', 'center', 700);
  // last clash cards
  if (m.lastClash) {
    drawCard(ctx, m.lastClash.mine, W / 2 - 112, 430, 96, 134, { glow: m.lastClash.outcome > 0 ? '#7dff8a' : null });
    drawCard(ctx, m.lastClash.theirs, W / 2 + 16, 430, 96, 134, { glow: m.lastClash.outcome < 0 ? '#ff6a4a' : null });
    text(ctx, `FINAL CLASH: ${m.lastClash.headline}`, W / 2, 584, 16, '#fff6de', 'center', 800);
  }
  const badgeText = fresh.length ? `NEW BADGE: ${fresh.map((b) => b.name).join(' · ')}` : `BADGES: ${BADGES.length} TO EARN`;
  text(ctx, badgeText, W / 2, 612, 18, '#9dff8a', 'center', 900);
  text(ctx, m.ending === 'defeat' ? 'CLICK TO REMATCH' : 'CLICK FOR THE NEXT RIVAL', W / 2, 648, 22, pal.accent, 'center', 900);
  text(ctx, `the winning kinds sank: ${m.ring.map((k) => KINDS[k].name).join(' › ')}`, W / 2, 684, 14, '#d8cdb4', 'center', 700);
  for (const p of confetti) {
    ctx.fillStyle = p.c;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.r);
    ctx.fillRect(-5, -3, 10, 6);
    ctx.restore();
  }
}
