// Small synthesised sounds for the game. No files; nothing plays until the
// student has pressed something, and never while muted.
let ctx = null;
const ac = () => {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
};
function tone(at, freq, len, { type = "sine", vol = 0.12, to } = {}) {
  const c = ac();
  const o = c.createOscillator();
  const g = c.createGain();
  const t = c.currentTime + at;
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(c.destination);
  o.start(t);
  o.stop(t + len + 0.02);
}
const PLAY = {
  tap: () => tone(0, 520, 0.07, { type: "triangle" }),
  spin: () => { for (let i = 0; i < 34; i += 1) tone(3.1 * (i / 34) ** 2.1, 900, 0.03, { type: "square", vol: 0.04 }); },
  turn: () => { for (let i = 0; i < 16; i += 1) tone(1.6 * (i / 16) ** 1.5, 620, 0.03, { type: "square", vol: 0.03 }); },
  quiet: () => [660, 880].forEach((f, i) => tone(i * 0.1, f, 0.25, { vol: 0.08 })),
  bad: () => [392, 370, 349, 262].forEach((f, i) => tone(i * 0.16, f, i === 3 ? 0.6 : 0.18, { type: "sawtooth", vol: 0.05 })),
  coins: () => [1200, 1500, 1350, 1700, 1500].forEach((f, i) => tone(i * 0.08, f, 0.16, { type: "triangle", vol: 0.07 })),
  stamp: () => tone(0, 160, 0.18, { type: "square", vol: 0.1, to: 60 }),
  end: () => [523, 659, 784, 1047].forEach((f, i) => tone(i * 0.14, f, 0.4, { type: "triangle", vol: 0.09 })),
};
export function sound(name, muted) {
  if (muted) return;
  try {
    PLAY[name]?.();
  } catch {
    /* no audio on this device: the game is complete without it */
  }
}
