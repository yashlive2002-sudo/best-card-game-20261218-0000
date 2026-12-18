// The 12 table rules: each match is played under one, shown in the status bar.

const BASE = {
  dropSteps: 1, loserRises: false, pickSeconds: 12, ptsMult: 1, underdogBonus: 0,
  mirrorTruce: false, handSize: 5, firstTo: 5, veiled: 0, topHeavy: false, comeback: false,
};

const LIST = [
  { name: 'STANDARD TABLE', text: 'no twist: win drops 1 rank' },
  { name: 'HIGH STAKES', text: 'every win scores double pts', ptsMult: 2 },
  { name: 'HEAVY FALL', text: 'winners drop 2 ranks', dropSteps: 2 },
  { name: 'RISING LOSERS', text: 'the losing kind climbs 1 rank', loserRises: true },
  { name: 'QUICK HANDS', text: '8 s to pick a card', pickSeconds: 8 },
  { name: 'MIRROR TRUCE', text: 'same kind is always a draw', mirrorTruce: true },
  { name: 'UNDERDOG PURSE', text: 'tier 1-2 wins +80 pts', underdogBonus: 80 },
  { name: 'WIDE HAND', text: 'both sides hold 6 cards', handSize: 6 },
  { name: 'SHORT RACE', text: 'first to 4 wins the match', firstTo: 4 },
  { name: 'VEILED RIVAL', text: '2 rival cards stay face down', veiled: 2 },
  { name: 'TOP HEAVY', text: 'wins from rank 1-3 drop 2', topHeavy: true },
  { name: 'COMEBACK', text: 'trailing side scores triple pts', comeback: true },
];

export const TABLE_RULES = LIST.map((r) => ({ ...BASE, ...r }));

export function ruleFor(rivalIndex) {
  return TABLE_RULES[(rivalIndex * 5) % TABLE_RULES.length];
}
