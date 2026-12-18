// The rules of Weaker Every Win: nine kinds sit on a ring of ranks 1-9. A kind beats the next
// four kinds clockwise and loses to the four before it. Every card that wins a clash drops one
// rank down the ring (it swaps places with the kind below it), so the web of who-beats-whom
// changes after every round.

export const KINDS = [
  { id: 'fox', name: 'FOX', color: '#e8772e', dark: '#7a3210', suit: 'triangle' },
  { id: 'owl', name: 'OWL', color: '#9a6ad8', dark: '#3e2470', suit: 'drop' },
  { id: 'bear', name: 'BEAR', color: '#a8703f', dark: '#4a2c14', suit: 'square' },
  { id: 'hare', name: 'HARE', color: '#ec6f9c', dark: '#7a1e44', suit: 'heart' },
  { id: 'wolf', name: 'WOLF', color: '#5f8fd0', dark: '#1e3a66', suit: 'diamond' },
  { id: 'stag', name: 'STAG', color: '#4fae5c', dark: '#1d5226', suit: 'star' },
  { id: 'crow', name: 'CROW', color: '#3fb6b0', dark: '#0f4a48', suit: 'cross' },
  { id: 'boar', name: 'BOAR', color: '#d84a3c', dark: '#661812', suit: 'hex' },
  { id: 'lynx', name: 'LYNX', color: '#e0b532', dark: '#6a5008', suit: 'circle' },
];
export const RING_SIZE = KINDS.length; // 9
export const REACH = 4; // each kind beats the next 4 clockwise
export const TIERS = 4;

/** All 36 cards: 9 kinds x 4 tiers. */
export function buildDeck() {
  const deck = [];
  for (let k = 0; k < RING_SIZE; k++) {
    for (let t = 1; t <= TIERS; t++) deck.push({ id: `${KINDS[k].id}-${t}`, kind: k, tier: t });
  }
  return deck;
}

/** Every winning matchup a card has: 36 cards x 4 kinds beaten = 144. */
export function countMatchups() {
  return buildDeck().length * REACH;
}

/** A fresh ring: order[r] is the kind at rank r+1. */
export function startingRing(rng) {
  const order = KINDS.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function rankOf(ring, kind) {
  return ring.indexOf(kind);
}

/** Does kind a beat kind b on this ring? */
export function kindBeats(ring, a, b) {
  if (a === b) return false;
  const d = (rankOf(ring, b) - rankOf(ring, a) + RING_SIZE) % RING_SIZE;
  return d >= 1 && d <= REACH;
}

/** 1 if card a wins, -1 if card b wins, 0 for a draw. Same kind: higher tier wins. */
export function clash(ring, a, b, rule) {
  if (a.kind === b.kind) {
    if (rule && rule.mirrorTruce) return 0;
    return Math.sign(a.tier - b.tier);
  }
  return kindBeats(ring, a.kind, b.kind) ? 1 : -1;
}

/** The kind wins and slides `steps` ranks down the ring. Returns its new rank index. */
export function dropKind(ring, kind, steps) {
  let r = rankOf(ring, kind);
  for (let s = 0; s < steps && r < RING_SIZE - 1; s++) {
    [ring[r], ring[r + 1]] = [ring[r + 1], ring[r]];
    r++;
  }
  return r;
}

/** The losing kind climbs one rank (table rule RISING LOSERS). */
export function raiseKind(ring, kind) {
  const r = rankOf(ring, kind);
  if (r > 0) [ring[r], ring[r - 1]] = [ring[r - 1], ring[r]];
  return rankOf(ring, kind);
}

/** Where a kind would land if it won now, without changing the ring. */
export function rankAfterWin(ring, kind, steps) {
  const copy = ring.slice();
  return dropKind(copy, kind, steps);
}

/** How many cards in `hand` beat `card` on `ring`. */
export function countBeaters(ring, card, hand, rule) {
  return hand.filter((h) => clash(ring, h, card, rule) > 0).length;
}

/** Points a win is worth before table rules. */
export function winPoints(card) {
  return 100 + 20 * card.tier;
}
