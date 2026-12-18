// Small synthesised sounds (Web Audio, no files): card snap, win chime, loss thud, fanfare.
let ac = null;

function tone(freq, dur, type = 'triangle', vol = 0.15, delay = 0) {
  if (!ac) return;
  const t = ac.currentTime + delay;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g).connect(ac.destination);
  o.start(t);
  o.stop(t + dur);
}

export const sound = {
  unlock() {
    if (!ac) {
      try { ac = new AudioContext(); } catch { ac = null; }
    }
  },
  snap() { tone(900, 0.06, 'square', 0.05); },
  win() { tone(523, 0.12); tone(659, 0.12, 'triangle', 0.15, 0.1); tone(784, 0.22, 'triangle', 0.15, 0.2); },
  lose() { tone(196, 0.25, 'sawtooth', 0.08); tone(147, 0.35, 'sawtooth', 0.08, 0.15); },
  fanfare() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.15, i * 0.13)); },
};
