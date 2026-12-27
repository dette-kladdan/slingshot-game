// Nissen: tomtens son, som blir uppskjuten. Origo ligger mitt på magen, och han är KID gånger större än måtten här
const KID = .88;
// Huvudet ritas lite mindre än resten, annars ser han ut som en bebis
function head(f) { c.save(); c.translate(0, -2.5); c.scale(.8, .8); c.translate(0, 2.5); f(); c.restore() }
// Luvan. wind är hur mycket den blåser: plus är när han åker uppåt, minus när han faller. d är vilken sida tofsen hänger åt
function hat(wind, d = 1) {
  const w = calm ? 0 : Math.sin(time * 9) * 1.6 * (wind ? 1 : .25), a = Math.abs(wind), x = (8 + w + a * 9) * d, y = -36 + (wind < 0 ? -6 : 5) * a;
  D(lin(12 * d, -20, -12 * d, -20, '#f0564a', '#d8392f', '#a92a23'), `M${-11.5 * d}-13C${-11 * d}-22 ${-7 * d}-31 ${x - 7 * d} ${y + 1}Q${x - d} ${y - 4} ${x + d} ${y + 1}C${x - d} ${y + 9} ${10 * d}-24 ${11.5 * d}-13Z`);
  DL('#8d1f19', 1.2, `M${-2 * d}-27Q${3 * d}-24 ${7 * d}-25`);
  B('#fffdf6', -12.5, -16.5, 25, 6.4, 3.2); if (!ink) B('#d9dce6', -12.5, -12.6, 25, 2.5, 1.2);
  E(x, y, 4.2, 4.2, '#fffdf6'); if (!ink) E(x - 1.2 * d, y + 1.3, 2.6, 2.4, '#e4e6ee');
}
function legs(kick) { if (seated) return; for (const d of [-1, 1]) { const q = kick ? Math.sin(kick + d * 1.6) * 3 : 0; L('#35557f', 5.4, [d * 4, 7], [d * 5 + q, 13]); D('#5a3322', `M${d * 5 + q - 4.5} 16.5Q${d * 5 + q - 5} 11.5 ${d * 5 + q} 11.5Q${d * 5 + q + 5} 11.5 ${d * 5 + q + 4.5} 16.5Z`) } }
function tunic() { D(lin(10, 0, -10, 0, '#5cc486', '#3fa66b', '#2c7f55'), 'M-6.5-4Q0-6 6.5-4L10.5 10Q0 13-10.5 10Z'); D('#23233f', 'M-9.2 5Q0 7.6 9.2 5L10 8.2Q0 11-10 8.2Z') }

// Framifrån. arms: 0 är rakt ut, 1 är rakt upp. face: sur, wow eller rädd. arms under 0 är hängande armar
function kid(arms = 0, face = 'sur', wind = 0, kick = 0) {
  legs(kick);
  for (const d of [-1, 1]) { const x = d * (17 - arms * 4), y = 2 - arms * 19; L(d > 0 ? '#4db57a' : '#2f8f5b', 5.6, [d * 6.5, 0], [d * (12.5 - arms), 1.5 - arms * 8], [x, y]); E(x, y, 3.5, 3.5, '#f7d0ac') }
  tunic(); B('#ffc933', -3, 5.2, 6, 5.4, 1.2); if (!ink) B('#b87a10', -1.4, 6.7, 2.8, 2.4, .6);
  head(() => {
  for (const d of [-1, 1]) E(d * 9.6, -8.5, 2.6, 3, '#f0bd97');
  E(0, -8.6, 10, 9, rad(4, -12, 17, '#ffe2c6', '#f7d0ac', '#e6ad86'));
  if (!ink) {
    const blink = !calm && time % 3.7 > 3.58;
    for (const d of [-1, 1]) if (face == 'sur') { E(d * 3.7, -9.4, 1.9, blink ? .3 : 1.9, '#23233f'); if (!blink) E(d * 3.7 + .6, -10.3, .7, .8, '#fff') } else { E(d * 3.8, -9.8, 3.1, 3.4, '#fff'); E(d * 3.8, -9.8 + (face == 'wow' ? -1 : 1), 1.5, 1.8, '#23233f') }
    if (face == 'sur') { DL('#8a3b2e', 1.7, 'M-3.2-1.2Q0-3.2 3.2-1.2'); for (const d of [-1, 1]) L('#96591f', 1.9, [d * 6, -13], [d * 1.8, -11.6]) } // mungiporna ner och ögonbrynen ihop
    else E(0, -2.6, 1.9, face == 'wow' ? 2.2 : 1.7, '#8a3b2e');
    E(0, -6.6, 2, 1.7, '#ee9a7c');
  }
  hat(wind);
  });
}

// Bakifrån. hands är var händerna är, vänster och höger. Utan hands sträcker han upp armarna
function kidBack(hands, wind = 0, kick = 0) {
  legs(kick);
  (hands || [[-13, -18], [13, -18]]).forEach(([x, y], i) => { const d = i ? 1 : -1; L(i ? '#4db57a' : '#2f8f5b', 5.6, [d * 6.5, 0], [(d * 9 + x) / 2 + d * 2, (y + 4) / 2], [x, y]); E(x, y, 3.5, 3.5, '#f7d0ac') });
  tunic(); DL('#2c7f55', 1.2, 'M0-1L0 5'); E(0, -3.2, 4.4, 3.4, '#e6ad86');
  head(() => {
  for (const d of [-1, 1]) E(d * 9.8, -8.4, 2.7, 3.2, '#f0bd97');
  E(0, -8.4, 9.6, 7.6, '#f0bd97');
  D(lin(10, -8, -10, -8, '#e0a04a', '#c07c30', '#96591f'), 'M-9.8-13Q-10.6-7.4-7.6-5.4L-6-6.6L-4.2-4L-2-5.8L0-3.2L2-5.8L4.2-4L6-6.6L7.6-5.4Q10.6-7.4 9.8-13Z'); // rufset i nacken
  if (!ink) DL('#96591f', 1, 'M-5.4-11L-4.8-7.4M0-11L0-6.4M5.4-11L4.8-7.4');
  hat(wind, -1);
  });
}

// Hur nissen vrider sig: lutar dit han åker, och slår en volt i toppen och när han studsar
const FLIP = .6;
function stepKid(dt) {
  if (mode != 'fly') { P.lean = P.flip = 0; P.face = -1; return }
  P.flip = Math.max(0, P.flip - dt);
  if (P.vy > 0) P.turned = false; else if (!P.turned) { P.turned = true; if (!P.rocket && !P.bounced && P.top > 2) P.flip = FLIP }
  if (P.vy <= 0 || P.bounced) P.seen = true;
  P.face = clamp(P.face + (P.seen ? 1 : -1) * dt * 7, -1, 1); // han åker upp med ryggen mot oss och vänder sig om i toppen
  P.lean += (clamp((P.vx + P.sx) * .07, -.6, .6) - P.lean) * Math.min(1, dt * 8);
}
const kidAngle = () => { const k = 1 - P.flip / FLIP; return P.lean + (P.flip && !calm ? k * k * (3 - 2 * k) * 2 * Math.PI * (P.lean < 0 ? -1 : 1) : 0) };

function flyingKid() {
  if (mode != 'fly' && mode != 'land' && mode != 'dive') return;
  if (P.stuck) return drawStuck();
  if (mode == 'dive') return at(P.x, P.y, () => { c.scale(KID * .94, -KID * 1.1); rider(() => kidBack(null, .6)) }); // med huvudet före
  const fly = mode == 'fly', k = fly && !calm ? P.strong * clamp(Math.abs(P.vy) / 110, 0, 1) : 0, fast = clamp(P.vy / 12, -1, 1);
  at(P.x, P.y, () => {
    const z = .4 + .6 / zoom; // lite större när kameran zoomar ut, så att man inte tappar bort honom
    if (k > .05) { c.globalAlpha = .5 * k; const d = Math.sign(P.vy); Q('#fff', [-11 * z, 0], [11 * z, 0], [0, d * (40 + 150 * k)]); c.globalAlpha = 1 }
    if (P.y < 14) { const q = 1 - P.y / 16; c.globalAlpha = .28 * q; E(0, (P.y + .1) * PX, 14 * q, 3.6 * q, INK); c.globalAlpha = 1 }
    if (GEAR.rocket) c.translate(0, -12 * clamp(1 - (P.y - BALL) / 3, 0, 1) - (fly ? 0 : G.job == 'fetch' ? 0 : 3)); // kastrullen är djup, så han behöver sitta högre på marken
    c.scale(z * KID * (1 - .16 * k), z * KID * (1 + .22 * k)); c.rotate(kidAngle());
    if (!fly) return rider(() => kid(-.35, 'sur'));
    const back = P.face < 0, kick = calm ? 0 : time * (P.vy < 0 ? 22 : 8), wave = calm ? 0 : Math.sin(time * 26) * .22;
    rider(() => {
      c.save(); c.scale(calm ? 1 : Math.max(.15, Math.abs(P.face)), 1);
      if (back) kidBack(null, fast, kick); else kid(P.vy > 0 ? .25 + .7 * fast : .75 + wave, P.vy > 9 ? 'wow' : P.vy < -14 ? 'rädd' : 'sur', fast, kick);
      c.restore();
    }, RK.a + kidAngle());
  });
}
