// The 10 badges, earned at the end of a match and kept in localStorage.
const KEY = 'weaker-every-win-badges';

export const BADGES = [
  { id: 'first', name: 'FIRST BLOOD', test: (m) => m.won },
  { id: 'flawless', name: 'FLAWLESS', test: (m) => m.won && m.theirScore === 0 },
  { id: 'comeback', name: 'COMEBACK', test: (m) => m.won && m.maxDeficit >= 2 },
  { id: 'tier1', name: 'SMALL BITE', test: (m) => m.tier1Wins >= 2 },
  { id: 'bottom', name: 'FROM THE BOTTOM', test: (m) => m.rank9Wins >= 1 },
  { id: 'hunter', name: 'READ THE HUNTER', test: (m) => m.won && m.temperament === 'hunter' },
  { id: 'gambler', name: 'BEAT THE ODDS', test: (m) => m.won && m.temperament === 'gambler' },
  { id: 'rich', name: '1,000 PTS', test: (m) => m.pts >= 1000 },
  { id: 'quick', name: 'QUICK DRAW', test: (m) => m.won && m.rounds <= 6 },
  { id: 'ladder', name: 'TOP OF THE LADDER', test: (m) => m.won && m.rivalIndex === 23 },
];

export function loadBadges() {
  try {
    return new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]'));
  } catch {
    return new Set();
  }
}

/** Badges this match earns that were not held before; saves them. */
export function awardBadges(match, held) {
  const fresh = BADGES.filter((b) => !held.has(b.id) && b.test(match));
  for (const b of fresh) held.add(b.id);
  try {
    localStorage.setItem(KEY, JSON.stringify([...held]));
  } catch {
    // private mode: badges last for this visit only
  }
  return fresh;
}
