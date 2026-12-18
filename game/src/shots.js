// Screenshot scenes: ?shot=play|title|win|loss&seed=N sets up a fixed moment of a real match,
// played by the game's own rules, and freezes it so tools/shoot.mjs can capture it.
import { newMatch, playRound, planCard } from './match.js';
import { burstConfetti, stepConfetti } from './motion.js';
import { handSlot, foeSlot } from './table-render.js';
import { clash } from './rules.js';
import { seededRandom } from './random.js';

/** Play a match with a chooser until `stop` says so. Tries seeds from `seed` up. */
function findMatch(rivalIndex, seed, choose, stop) {
  for (let s = seed; s < seed + 400; s++) {
    const m = newMatch(rivalIndex, s);
    while (m.phase !== 'over') {
      playRound(m, choose(m));
      if (stop(m)) return m;
    }
    if (stop(m)) return m;
  }
  return null;
}

const smart = (m) => planCard(m);
const worst = (m) => m.hand.reduce((a, b) => (m.foeHand.filter((f) => clash(m.ring, b, f, m.rule) > 0).length < m.foeHand.filter((f) => clash(m.ring, a, f, m.rule) > 0).length ? b : a));

export function sceneFromQuery(game, q) {
  const shot = q.get('shot');
  if (!shot) return;
  const seed = Number(q.get('seed') ?? 1);
  game.frozen = true;
  game.t = 1;
  if (shot === 'title') {
    game.screen = 'title';
    game.rivalIndex = 0;
    return;
  }
  if (shot === 'play') {
    const m = findMatch(0, seed, smart, (x) => x.you === 3 && x.them === 2 && x.phase !== 'over' && x.lastClash.outcome > 0 && x.lastClash.mine.kind === 0);
    m.pickLeft = 9.2;
    game.match = m;
    game.screen = 'table';
    m.hand.forEach((c, i) => game.motion.place(c, handSlot(i, m.hand.length)));
    m.foeHand.forEach((c, i) => game.motion.place(c, foeSlot(i)));
    return;
  }
  const rivalIndex = Number(q.get('rival') ?? (shot === 'win' ? 2 : 5));
  const m = shot === 'win'
    ? findMatch(rivalIndex, seed, smart, (x) => x.phase === 'over' && x.ending === 'victory' && x.them >= 2)
    : findMatch(rivalIndex, seed, worst, (x) => x.phase === 'over' && x.ending === 'defeat' && x.you >= 2);
  game.match = m;
  game.screen = 'end';
  game.fresh = shot === 'win' ? [{ name: 'FIRST BLOOD' }, { name: 'READ THE HUNTER' }] : [];
  if (shot === 'win') {
    burstConfetti(game.confetti, seededRandom(seed + 7));
    for (let i = 0; i < 22; i++) stepConfetti(game.confetti);
  }
}
