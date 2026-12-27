// Ljuden görs i WebAudio. De får starta först när man rör skärmen
let ac, noise;
function audio() {
  if (S.mute) return;
  try {
    ac ??= new AudioContext();
    if (ac.state != 'running') ac.resume();
    if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  } catch {}
}
// Ton som glider mellan frekvenserna i f
function tone(type, f, t, v, wait = 0) {
  if (!ac || S.mute) return;
  const n = ac.currentTime + wait, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; f.forEach((x, i) => i ? o.frequency.exponentialRampToValueAtTime(x, n + t * i / (f.length - 1)) : o.frequency.setValueAtTime(x, n));
  g.gain.setValueAtTime(.0001, n); g.gain.linearRampToValueAtTime(v, n + .006); g.gain.exponentialRampToValueAtTime(.0008, n + t);
  o.connect(g).connect(ac.destination); o.start(n); o.stop(n + t + .01);
}
// Brus genom ett filter som glider från a till b
function hiss(type, a, b, t, v) {
  if (!ac || !noise || S.mute) return;
  const n = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = type; f.frequency.setValueAtTime(a, n); f.frequency.exponentialRampToValueAtTime(b, n + t);
  g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.0008, n + t);
  s.connect(f).connect(g).connect(ac.destination); s.start(n, Math.random() * .3); s.stop(n + t + .01);
}
const buzz = p => { if (!S.mute) try { navigator.vibrate?.(p) } catch {} };
let air, jet;
const SOUND = {
  // Vinden: brus som följer farten. k är 0 till 1
  wind(k) {
    if (!ac || !noise || !air && !k) return;
    if (!air) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.Q.value = .7; g.gain.value = 0; s.connect(f).connect(g).connect(ac.destination); s.start(); air = { f, g } }
    air.g.gain.setTargetAtTime(S.mute ? 0 : k * .22, ac.currentTime, .06); air.f.frequency.setTargetAtTime(300 + 1500 * k, ac.currentTime, .08);
  },
  boom: k => { tone('sine', [130, 32], .35 + .2 * k, .3 + .15 * k); hiss('lowpass', 2400, 120, .3 + .2 * k, .3 * k) },
  stretch: k => tone('triangle', [110 + k * 170, 130 + k * 190], .05, .05),
  shot: q => { tone('triangle', [190 + 160 * q, 70], .22, .2); hiss('bandpass', 700 + 900 * q, 250, .16, .12 + .12 * q) },
  perfect: n => { tone('sine', [95, 45], .25, .3); [0, 4, 7].forEach((s, i) => tone('triangle', [523 * 2 ** ((s + Math.min(n - 1, 12)) / 12)], .22, .11, i * .06)) },
  land: v => { hiss('lowpass', 900, 160, .1, Math.min(.25, .05 + v * .015)); tone('sine', [150, 70], .08, .08) },
  thud: q => { tone('sine', [120, 34], .3 + .15 * q, .3 + .2 * q); hiss('lowpass', 700, 90, .28, .3 + .2 * q); tone('triangle', [260, 120], .08, .08) },
  clang: () => { tone('triangle', [1240, 1180], .5, .1); tone('sine', [1870, 1840], .35, .06); tone('square', [620, 600], .08, .04) },
  pop: () => { tone('sine', [180, 760], .09, .2); tone('sine', [500, 900], .07, .08, .08) },
  hot: () => { hiss('highpass', 3500, 900, .6, .22); tone('square', [220, 90], .22, .06) },
  // Raketen: dovt brus så länge den gasar. k är 0 till 1
  roar(k) {
    if (!ac || !noise || !jet && !k) return;
    if (!jet) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; f.type = 'lowpass'; g.gain.value = 0; s.connect(f).connect(g).connect(ac.destination); s.start(); jet = { f, g } }
    jet.g.gain.setTargetAtTime(S.mute ? 0 : k * .3, ac.currentTime, .025); jet.f.frequency.setTargetAtTime(250 + 800 * k, ac.currentTime, .04);
  },
  coin: n => { const k = 2 ** (Math.min(n - 1, 14) / 12); tone('triangle', [988 * k], .07, .08); tone('triangle', [1319 * k], .2, .09, .06) },
  pay: () => [0, 1, 2, 3].forEach(i => tone('triangle', [1175 * 2 ** (i / 6)], .09, .06, i * .055)),
  build: () => { for (const w of [0, .16]) { tone('square', [420, 180], .06, .09, w); tone('triangle', [1900, 1500], .12, .07, w) } [523, 784, 1047].forEach((f, i) => tone('triangle', [f], .2, .1, .34 + i * .07)) },
  ring: n => { const k = 2 ** (Math.min(n - 1, 12) / 12); tone('triangle', [587 * k, 880 * k], .16, .12); tone('sine', [1175 * k], .22, .06, .05); hiss('bandpass', 500, 2600, .25, .16) },
  bird: () => { tone('sawtooth', [900, 420], .16, .07); tone('sine', [140, 50], .2, .25); hiss('lowpass', 1200, 200, .15, .2) },
  updraft: () => hiss('bandpass', 300, 1500, .8, .22),
  boing: () => { tone('triangle', [150, 620, 380], .28, .2); hiss('highpass', 1800, 5000, .06, .16) },
  pick: () => tone('sine', [320, 620], .07, .08),
  load: () => { tone('triangle', [150, 240], .06, .09); tone('triangle', [240, 180], .07, .07, .06) },
  best: () => [660, 880, 1175].forEach((f, i) => tone('triangle', [f], .2, .11, i * .09)),
};
