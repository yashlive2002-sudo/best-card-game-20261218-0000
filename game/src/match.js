// One match against one rival: dealing, the rival's pick, resolving a clash, the ring drop,
// points, and the three endings (VICTORY, FLAWLESS, DEFEAT).
import { buildDeck, clash, countBeaters, dropKind, raiseKind, rankAfterWin, rankOf, winPoints, KINDS } from './rules.js';
import { RIVALS, rivalPick } from './rivals.js';
import { ruleFor } from './table-rules.js';
import { paletteFor } from './palettes.js';
import { seededRandom, shuffle } from './random.js';
import { startingRing } from './rules.js';

export const MAX_ROUNDS = 9;
export const TELL_FOLLOW = 0.75; // a rival plays to its tell 3 times in 4
export const LOSS_PTS = 50;

export function newMatch(rivalIndex, seed) {
  const rng = seededRandom(seed);
  const rule = ruleFor(rivalIndex);
  const deck = shuffle(buildDeck(), rng);
  const m = {
    rivalIndex, rival: RIVALS[rivalIndex], rule, palette: paletteFor(rivalIndex), rng,
    ring: startingRing(rng), deck, hand: [], foeHand: [],
    you: 0, them: 0, pts: 0, round: 1, phase: 'pick', pickLeft: rule.pickSeconds,
    lastClash: null, lastWinKind: null, lastFoeKind: null,
    stats: { maxDeficit: 0, tier1Wins: 0, rank9Wins: 0 }, ending: null,
  };
  for (let i = 0; i < rule.handSize; i++) {
    m.hand.push(m.deck.pop());
    m.foeHand.push(m.deck.pop());
  }
  return m;
}

function rivalState(m) {
  return { ring: m.ring, hand: m.foeHand, foe: m.hand, rule: m.rule, lastWinKind: m.lastWinKind, lastFoeKind: m.lastFoeKind, rng: m.rng };
}

/** The card the rival's tell points at (null for the GAMBLER). */
export function likelyRivalCard(m) {
  if (m.rival.temperament.id === 'gambler') return null;
  const s = rivalState(m);
  s.rng = () => 0;
  return rivalPick(m.rival, s);
}

/** Steps a winning kind drops under this table rule. */
export function dropStepsFor(m, kind) {
  if (m.rule.topHeavy && rankOf(m.ring, kind) <= 2) return 2;
  return m.rule.dropSteps;
}

/** The three hints for one card in your hand. */
export function cardHints(m, card) {
  const beats = m.foeHand.filter((f) => clash(m.ring, card, f, m.rule) > 0).length;
  const loses = m.foeHand.filter((f) => clash(m.ring, card, f, m.rule) < 0).length;
  const newRank = rankAfterWin(m.ring, card.kind, dropStepsFor(m, card.kind));
  const likely = likelyRivalCard(m);
  const vsLikely = likely ? clash(m.ring, card, likely, m.rule) : null;
  // after it wins and drops, how many rival cards (other than the one it beat) could beat it
  const after = m.ring.slice();
  dropKind(after, card.kind, dropStepsFor(m, card.kind));
  const rest = likely ? m.foeHand.filter((f) => f !== likely) : m.foeHand;
  const threatsAfter = countBeaters(after, card, rest, m.rule);
  return { beats, loses, newRank, vsLikely, threatsAfter, pts: pointsFor(m, card, true) };
}

/** The card the PLAN line recommends: wins against the likely card, then fewest threats after. */
export function planCard(m) {
  let bestCard = m.hand[0];
  let bestScore = -Infinity;
  for (const c of m.hand) {
    const h = cardHints(m, c);
    const score = (h.vsLikely ?? 0) * 100 + h.beats * 10 - h.threatsAfter * 4 - c.tier;
    if (score > bestScore) { bestScore = score; bestCard = c; }
  }
  return bestCard;
}

function pointsFor(m, card, mine) {
  let p = winPoints(card);
  if (m.rule.underdogBonus && card.tier <= 2) p += m.rule.underdogBonus;
  p *= m.rule.ptsMult;
  if (m.rule.comeback && mine && m.you < m.them) p *= 3;
  return p;
}

/** You play `card`; the rival answers. Returns the clash record. */
export function playRound(m, card) {
  const likely = likelyRivalCard(m);
  const followsTell = likely && m.rng() < TELL_FOLLOW;
  const theirs = followsTell ? likely : rivalPick(RIVALS[7], rivalState(m)); // off-tell: a random card
  const outcome = clash(m.ring, card, theirs, m.rule);
  m.hand.splice(m.hand.indexOf(card), 1);
  m.foeHand.splice(m.foeHand.indexOf(theirs), 1);
  const record = { mine: card, theirs, outcome, round: m.round, fromRank: null, toRank: null, kind: null, gain: 0 };
  if (outcome !== 0) {
    const winner = outcome > 0 ? card : theirs;
    const loser = outcome > 0 ? theirs : card;
    record.kind = winner.kind;
    record.fromRank = rankOf(m.ring, winner.kind);
    record.toRank = dropKind(m.ring, winner.kind, dropStepsFor(m, winner.kind));
    if (m.rule.loserRises && loser.kind !== winner.kind) raiseKind(m.ring, loser.kind);
    m.lastWinKind = winner.kind;
    if (outcome > 0) {
      record.gain = pointsFor(m, card, true);
      m.you++;
      if (card.tier === 1) m.stats.tier1Wins++;
      if (record.fromRank === 8) m.stats.rank9Wins++;
    } else {
      record.gain = -LOSS_PTS;
      m.them++;
    }
    m.pts = Math.max(0, m.pts + record.gain);
  }
  m.stats.maxDeficit = Math.max(m.stats.maxDeficit, m.them - m.you);
  record.headline = headline(record);
  m.lastFoeKind = card.kind;
  m.lastClash = record;
  m.round++;
  if (m.deck.length) m.hand.push(m.deck.pop());
  if (m.deck.length) m.foeHand.push(m.deck.pop());
  m.pickLeft = m.rule.pickSeconds;
  checkEnd(m);
  return record;
}

function headline(r) {
  if (r.outcome === 0) return `${KINDS[r.mine.kind].name} MEETS ${KINDS[r.theirs.kind].name} · DRAW · RING UNCHANGED`;
  const w = KINDS[r.kind].name;
  const where = r.toRank === r.fromRank ? 'STAYS AT RANK 9' : `DROPS TO RANK ${r.toRank + 1}`;
  return r.outcome > 0 ? `${w} WINS AND ${where} · +${r.gain}pts` : `RIVAL ${w} WINS AND ${where} · −${LOSS_PTS}pts`;
}

function checkEnd(m) {
  const first = m.rule.firstTo;
  const done = m.you >= first || m.them >= first || m.round > MAX_ROUNDS || !m.hand.length || !m.foeHand.length;
  if (!done) return;
  const won = m.you > m.them || (m.you === m.them && m.pts >= 300);
  m.ending = won ? (m.them === 0 ? 'flawless' : 'victory') : 'defeat';
  m.phase = 'over';
}

/** A summary for badges and the end screen. */
export function matchSummary(m) {
  return {
    won: m.ending !== 'defeat', theirScore: m.them, maxDeficit: m.stats.maxDeficit, tier1Wins: m.stats.tier1Wins,
    rank9Wins: m.stats.rank9Wins, temperament: m.rival.temperament.id, pts: m.pts, rounds: m.round - 1, rivalIndex: m.rivalIndex,
  };
}
