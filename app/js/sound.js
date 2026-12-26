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
let air;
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
  puff: q => { hiss('bandpass', 500 + 900 * q, 180, .18 + .16 * q, .12 + .2 * q); tone('triangle', [140 + 120 * q, 70], .16, .1 + .08 * q); if (q == 1) tone('triangle', [784, 1175], .14, .09, .03) },
  pick: () => tone('sine', [320, 620], .07, .08),
  load: () => { tone('triangle', [150, 240], .06, .09); tone('triangle', [240, 180], .07, .07, .06) },
  best: () => [660, 880, 1175].forEach((f, i) => tone('triangle', [f], .2, .11, i * .09)),
};
