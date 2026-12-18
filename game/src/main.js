// Boot, the frame loop, the screen flow (title → table → ending) and mouse/keyboard input.
import { W, H, HAND, drawTable, handSlot } from './table-render.js';
import { drawTitle, drawEnding } from './screens.js';
import { newMatch, playRound, matchSummary } from './match.js';
import { createMotion, burstConfetti, stepConfetti } from './motion.js';
import { loadBadges, awardBadges } from './badges.js';
import { sound } from './sound.js';
import { sceneFromQuery } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = W;
canvas.height = H;

const game = {
  screen: 'title', rivalIndex: 0, match: null, hover: null, busyUntil: 0, endAt: 0,
  held: loadBadges(), fresh: [], confetti: [], motion: createMotion(), t: 0, frozen: false,
};

function startMatch() {
  game.match = newMatch(game.rivalIndex, (Date.now() & 0xffff) + game.rivalIndex * 97);
  game.motion = createMotion();
  game.screen = 'table';
  game.hover = null;
  say(`Match against ${game.match.rival.name}. Pick a card.`);
}

function say(s) {
  status.textContent = s;
}

function play(card) {
  const m = game.match;
  if (!m || m.phase === 'over' || game.t < game.busyUntil) return;
  sound.snap();
  const r = playRound(m, card);
  game.motion.place(r.mine, { x: 250, y: 270 });
  game.motion.startReveal();
  game.busyUntil = game.t + 0.7;
  if (r.outcome > 0) sound.win();
  else if (r.outcome < 0) sound.lose();
  say(r.headline);
  if (m.phase === 'over') {
    game.endAt = game.t + 1.6;
  }
}

function finish() {
  const m = game.match;
  game.fresh = awardBadges(matchSummary(m), game.held);
  game.screen = 'end';
  game.confetti = [];
  if (m.ending !== 'defeat') {
    burstConfetti(game.confetti);
    sound.fanfare();
  }
  say(`${m.ending.toUpperCase()} ${m.you} to ${m.them}`);
}

function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
}

function cardAt(p) {
  const m = game.match;
  if (!m) return null;
  for (let i = m.hand.length - 1; i >= 0; i--) {
    const s = handSlot(i, m.hand.length);
    if (p.x >= s.x && p.x <= s.x + HAND.w && p.y >= s.y - 16 && p.y <= s.y + HAND.h + 46) return m.hand[i];
  }
  return null;
}

canvas.addEventListener('pointermove', (e) => {
  if (game.screen === 'table') game.hover = cardAt(toCanvas(e));
});

canvas.addEventListener('pointerdown', (e) => {
  sound.unlock();
  if (game.frozen) return;
  if (game.screen === 'title') startMatch();
  else if (game.screen === 'table') {
    const c = cardAt(toCanvas(e));
    if (c) play(c);
  } else if (game.screen === 'end') {
    if (game.match.ending !== 'defeat') game.rivalIndex = (game.rivalIndex + 1) % 24;
    game.screen = 'title';
  }
});

window.addEventListener('keydown', (e) => {
  sound.unlock();
  if (game.frozen) return;
  if (e.key === 'r' || e.key === 'R') game.screen = 'title';
  else if (game.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) startMatch();
  else if (game.screen === 'table' && /^[1-6]$/.test(e.key)) {
    const c = game.match.hand[Number(e.key) - 1];
    if (c) play(c);
  } else if (game.screen === 'end' && (e.key === 'Enter' || e.key === ' ')) game.screen = 'title';
});

function fitCanvas() {
  const s = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${W * s}px`;
  canvas.style.height = `${H * s}px`;
  canvas.style.left = `${(window.innerWidth - W * s) / 2}px`;
  canvas.style.top = `${(window.innerHeight - H * s) / 2}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!game.frozen) game.t += dt;
  game.motion.tick(game.t);
  if (game.screen === 'title') drawTitle(ctx, game.rivalIndex, game.t, game.held);
  else if (game.screen === 'table') {
    const m = game.match;
    if (!game.frozen && m.phase === 'pick' && game.t >= game.busyUntil) {
      m.pickLeft -= dt;
      if (m.pickLeft <= 0) play(m.hand[Math.floor(Math.random() * m.hand.length)]);
    }
    if (m.phase === 'over' && game.t >= game.endAt) finish();
    drawTable(ctx, m, game.hover, game.motion, game.t);
  } else {
    if (!game.frozen) stepConfetti(game.confetti);
    drawEnding(ctx, game.match, game.fresh, game.t, game.confetti);
  }
  requestAnimationFrame(frame);
}

sceneFromQuery(game, new URLSearchParams(location.search));
requestAnimationFrame(frame);
