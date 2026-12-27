// Nissen: tomtens son, som blir uppskjuten. Origo ligger mitt på magen
// arms: 0 är rakt ut, 1 är rakt upp. face: glad, wow eller rädd. wind: hur mycket luvan blåser, minus är nedåt
function kid(arms = 0, face = 'glad', wind = 0, kick = 0) {
  c.save(); c.scale(.9, .9);
  for (const d of [-1, 1]) { const q = Math.sin(kick + d) * (kick ? 3 : 0); L('#35557f', 5, [d * 4, 7], [d * 5 + q, 13]); E(d * 6 + q, 14, 4.6, 3.2, '#23233f') }
  for (const d of [-1, 1]) { const x = d * (17 - arms * 5), y = 2 - arms * 17; L('#2f8f5b', 5, [d * 7, 1], [x, y]); E(x, y, 3, 3, '#f3c7a0') }
  Q('#3fa66b', [-7, -3], [7, -3], [10, 10], [-10, 10]); B('#23233f', -9.5, 5, 19, 3); B('#ffc933', -2.5, 4, 5, 5, 1);
  E(0, -9, 9.5, 8.5, '#f3c7a0'); for (const d of [-1, 1]) E(d * 6, -6.5, 2.4, 1.7, '#ef9f8a');
  const blink = !calm && time % 3.7 > 3.58;
  for (const d of [-1, 1]) if (face == 'glad') E(d * 3.4, -10, 1.5, blink ? .3 : 1.9, '#23233f'); else { E(d * 3.6, -10.5, 2.9, 3.1, '#fff'); E(d * 3.6, -10.5 + (face == 'wow' ? -.8 : .8), 1.4, 1.6, '#23233f') }
  if (face == 'glad') { c.beginPath(); c.arc(0, -6, 3.2, .2, Math.PI - .2); c.lineWidth = 1.6; c.strokeStyle = '#8a3b2e'; c.stroke() } else E(0, -4.4, 2.2, face == 'wow' ? 2.6 : 1.9, '#8a3b2e');
  E(0, -7.6, 1.8, 1.5, '#e08d6d');
  const w = calm ? 0 : Math.sin(time * 9) * 1.5 * (wind ? 1 : .2), tx = 7 + w + Math.abs(wind) * 4, ty = -35 + (wind < 0 ? -5 : 12) * Math.abs(wind);
  Q('#d8392f', [-10.5, -13], [-6, -22], [tx - 4, ty + 2], [tx, ty], [6, -22], [10.5, -13]); L('#fffdf6', 4.5, [-9, -13.5], [9, -13.5]); E(tx, ty, 3.4, 3.4, '#fffdf6');
  c.restore();
}

// Hur nissen vrider sig: lutar dit han åker, och slår en volt i toppen och när han studsar
const FLIP = .6;
function stepKid(dt) {
  if (mode != 'fly') { P.lean = P.flip = 0; return }
  P.flip = Math.max(0, P.flip - dt);
  if (P.vy > 0) P.turned = false; else if (!P.turned) { P.turned = true; if (!P.rocket && !P.bounced && P.top > 2) P.flip = FLIP }
  P.lean += (clamp((P.vx + P.sx) * .07, -.6, .6) - P.lean) * Math.min(1, dt * 8);
}
const kidAngle = () => { const k = 1 - P.flip / FLIP; return P.lean + (P.flip && !calm ? k * k * (3 - 2 * k) * 2 * Math.PI * (P.lean < 0 ? -1 : 1) : 0) };

function flyingKid() {
  if (mode != 'fly' && mode != 'land') return;
  const fly = mode == 'fly', k = fly && !calm ? P.strong * clamp(Math.abs(P.vy) / 110, 0, 1) : 0, fast = clamp(P.vy / 12, -1, 1);
  at(P.x, P.y, () => {
    const z = .4 + .6 / zoom; // lite större när kameran zoomar ut, så att man inte tappar bort honom
    if (k > .05) { c.globalAlpha = .5 * k; const d = Math.sign(P.vy); Q('#fff', [-11 * z, 0], [11 * z, 0], [0, d * (40 + 150 * k)]); c.globalAlpha = 1 }
    c.scale(z * (1 - .16 * k), z * (1 + .22 * k)); c.rotate(kidAngle());
    if (!fly) return kid(G.job == 'fetch' ? .8 : .3, 'glad');
    kid(P.vy > 0 ? .25 + .7 * fast : .75 + (calm ? 0 : Math.sin(time * 26) * .22), P.vy > 9 ? 'wow' : P.vy < -14 ? 'rädd' : 'glad', fast, calm ? 0 : time * (P.vy < 0 ? 22 : 8));
  });
}
