// Card motion: every card glides from where it was to its slot (dealt cards fly in from the
// deck), the rival's played card flips over, and confetti falls on a win.
const DECK = { x: 1100, y: 300 };

export function createMotion() {
  const at = new Map();
  let flipStart = -1;
  let now = 0;
  return {
    tick(t) { now = t; },
    /** Eased position of `card`, moving toward `target`. */
    pos(card, target) {
      let p = at.get(card.id);
      if (!p) {
        p = { x: DECK.x, y: DECK.y };
        at.set(card.id, p);
      }
      p.x += (target.x - p.x) * 0.18;
      p.y += (target.y - p.y) * 0.18;
      if (Math.abs(target.x - p.x) < 0.5) p.x = target.x;
      if (Math.abs(target.y - p.y) < 0.5) p.y = target.y;
      return p;
    },
    /** Snap every known card to its place (used by screenshot scenes). */
    settle() { at.clear(); },
    place(card, target) { at.set(card.id, { ...target }); },
    startReveal() { flipStart = now; },
    /** -1 (back showing) to 1 (face showing) over 0.45 s after a reveal starts. */
    revealFlip() {
      if (flipStart < 0) return 1;
      const k = Math.min(1, (now - flipStart) / 0.45);
      return k < 1 ? -1 + 2 * k : 1;
    },
  };
}

export function burstConfetti(list, rng = Math.random) {
  const colors = ['#f2c14e', '#e8772e', '#9a6ad8', '#4fae5c', '#5f8fd0', '#ec6f9c', '#ffffff'];
  for (let i = 0; i < 160; i++) {
    list.push({ x: 640 + (rng() - 0.5) * 300, y: 120, vx: (rng() - 0.5) * 14, vy: -rng() * 10 - 2, r: rng() * 6, vr: (rng() - 0.5) * 0.4, c: colors[i % colors.length] });
  }
}

export function stepConfetti(list) {
  for (const p of list) {
    p.vy += 0.25;
    p.x += p.vx;
    p.y += p.vy;
    p.r += p.vr;
    p.vx *= 0.99;
  }
  for (let i = list.length - 1; i >= 0; i--) if (list[i].y > 760) list.splice(i, 1);
}
