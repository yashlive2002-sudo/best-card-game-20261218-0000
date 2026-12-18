// The 8 temperaments (how a rival picks a card, and the tell it shows you) and the 24 rivals of
// the ladder, three of each temperament with their own faces.
import { clash, countBeaters, rankOf } from './rules.js';

const beatsCount = (ring, card, foes, rule) => foes.filter((f) => clash(ring, card, f, rule) > 0).length;
const best = (cards, score) => cards.reduce((a, b) => (score(b) > score(a) ? b : a));

export const TEMPERAMENTS = [
  {
    id: 'greedy', name: 'GREEDY', tell: 'plays the card that beats most of your hand',
    pick: (s) => best(s.hand, (c) => beatsCount(s.ring, c, s.foe, s.rule) * 10 + c.tier),
  },
  {
    id: 'wary', name: 'WARY', tell: 'plays the card the fewest of yours can beat',
    pick: (s) => best(s.hand, (c) => -countBeaters(s.ring, c, s.foe, s.rule) * 10 + c.tier),
  },
  {
    id: 'hunter', name: 'HUNTER', tell: 'aims at the kind that won last',
    pick: (s) => {
      const target = s.lastWinKind;
      if (target != null) {
        const hit = s.hand.filter((c) => clash(s.ring, c, { kind: target, tier: 4 }, s.rule) > 0);
        if (hit.length) return best(hit, (c) => c.tier);
      }
      return best(s.hand, (c) => beatsCount(s.ring, c, s.foe, s.rule));
    },
  },
  { id: 'brute', name: 'BRUTE', tell: 'always slams its highest tier', pick: (s) => best(s.hand, (c) => c.tier * 10 - rankOf(s.ring, c.kind)) },
  { id: 'miser', name: 'MISER', tell: 'always spends its lowest tier', pick: (s) => best(s.hand, (c) => -c.tier * 10 - rankOf(s.ring, c.kind)) },
  {
    id: 'mimic', name: 'MIMIC', tell: 'copies the kind you played last',
    pick: (s) => s.hand.find((c) => c.kind === s.lastFoeKind) ?? best(s.hand, (c) => c.tier),
  },
  { id: 'climber', name: 'CLIMBER', tell: 'plays its kind ranked highest on the ring', pick: (s) => best(s.hand, (c) => -rankOf(s.ring, c.kind) * 10 + c.tier) },
  { id: 'gambler', name: 'GAMBLER', tell: 'no tell: picks at random', pick: (s) => s.hand[Math.floor(s.rng() * s.hand.length)] },
];

const NAMES = [
  'Marlo', 'Quill', 'Bettany', 'Osric', 'Juno', 'Tamsin', 'Vesper', 'Hollis',
  'Rook', 'Perpetua', 'Dov', 'Saffi', 'Brannock', 'Ida', 'Caspar', 'Wren',
  'Thaddeus', 'Lumi', 'Gideon', 'Marisol', 'Fenwick', 'Odile', 'Barnaby', 'Zelda',
];
const SKINS = ['#f1c7a1', '#d9a074', '#a86b45', '#7a4a2c', '#f5d6b8', '#c58b5f'];
const HAIRS = ['#2b1d14', '#6b3a1e', '#c9a35a', '#8a8a8a', '#a8321e', '#1d2b3a', '#e8e0d0', '#4a2a5a'];
const HATS = ['none', 'cap', 'tophat', 'band', 'none', 'beret'];

export const RIVALS = NAMES.map((name, i) => ({
  name,
  index: i,
  temperament: TEMPERAMENTS[i % TEMPERAMENTS.length],
  look: {
    skin: SKINS[(i * 5) % SKINS.length],
    hair: HAIRS[(i * 3) % HAIRS.length],
    hat: HATS[(i * 7) % HATS.length],
    coat: ['#7a2230', '#24506e', '#2f5a33', '#5a3a6e', '#7a5a1e', '#3a3a44'][i % 6],
    beard: i % 4 === 1,
    glasses: i % 5 === 2,
  },
}));

/** The rival's choice for this round, and why. */
export function rivalPick(rival, state) {
  return rival.temperament.pick(state);
}
