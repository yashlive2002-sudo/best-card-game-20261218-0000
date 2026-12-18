// The 6 table palettes: felt, wood rim and accent. One per rival group of four.
export const PALETTES = [
  { name: 'CARDROOM GREEN', felt: '#1f5a3c', feltDeep: '#0d2b1c', rim: '#5a3418', accent: '#f2c14e' },
  { name: 'CLARET SALON', felt: '#6a1f2e', feltDeep: '#2c0a12', rim: '#3a2210', accent: '#ffd27a' },
  { name: 'HARBOUR BLUE', felt: '#1f4a6e', feltDeep: '#0b1f33', rim: '#4a3020', accent: '#ffcf5a' },
  { name: 'SAFFRON DEN', felt: '#7a5214', feltDeep: '#33200a', rim: '#2a1a0c', accent: '#fff0b0' },
  { name: 'PLUM PARLOUR', felt: '#4a2a6a', feltDeep: '#1c0e2c', rim: '#3a2416', accent: '#ffc86a' },
  { name: 'SLATE CLUB', felt: '#34444e', feltDeep: '#11181d', rim: '#4a3a2a', accent: '#f6b84a' },
];

export function paletteFor(rivalIndex) {
  return PALETTES[Math.floor(rivalIndex / 4) % PALETTES.length];
}
