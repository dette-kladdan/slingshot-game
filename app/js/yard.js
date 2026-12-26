// Bakgården: allt som står på marken
function fir(x, h, dark) {
  at(x, 0, () => {
    const w = h * PX * .2, t = h * PX;
    B('#6b4630', -5, -t * .12, 10, t * .12 + 4);
    for (let i = 0; i < 4; i++) {
      const b = -t * (.08 + i * .21), k = 1 - i * .2;
      Q(dark ? '#1f6a58' : '#2b8062', [-w * k, b], [0, b - t * .36], [w * k, b]);
      Q(dark ? '#185548' : '#1f6a52', [0, b - t * .36], [w * k, b], [0, b]);
    }
  });
}

function flagpole() {
  const top = -(12 + REST) * PX, t = top + 8, w = calm ? 0 : Math.sin(time * 3) * 3;
  L('#fff', 5, [0, 4], [0, top]); E(0, top, 5, 5, '#ffc933');
  Q('#2f69b8', [2, t], [30, t + w], [60, t - w], [60, t + 36 - w], [30, t + 36 + w], [2, t + 36]);
  Q('#ffc933', [2, t + 14], [30, t + 14 + w], [60, t + 14 - w], [60, t + 22 - w], [30, t + 22 + w], [2, t + 22]);
  Q('#ffc933', [18, t + w * .6], [26, t + w], [26, t + 36 + w], [18, t + 36 + w * .6]);
}

function barn() {
  B('#8d1f19', -62, -74, 124, 76); Q('#a92a23', [-62, -74], [-44, -112], [0, -132], [44, -112], [62, -74]);
  L('#4a4658', 9, [-68, -72], [-47, -114], [0, -137], [47, -114], [68, -72]);
  B('#fffdf6', -27, -56, 54, 58); B('#8d1f19', -23, -52, 46, 54);
  L('#fffdf6', 4, [-23, -52], [23, 2]); L('#fffdf6', 4, [23, -52], [-23, 2]);
  B('#fffdf6', -11, -100, 22, 20); B('#23233f', -8, -97, 16, 14);
}

function appleTree() {
  B('#6b4630', -5, -44, 10, 46);
  E(-16, -58, 24, 22, '#5aa84f'); E(15, -62, 25, 24, '#4b9643'); E(0, -82, 26, 23, '#66b859');
  for (const [x, y] of [[-20, -52], [-6, -72], [14, -56], [22, -70], [4, -90], [-14, -66]]) E(x, y, 4, 4, '#e8473d');
}

function fence() {
  for (let i = -24; i < 25; i++) {
    if (i > -8 && i < 3 || Math.abs(i * 1.7 - camX) > W / PX / 2 + 2) continue; // lucka där slangbellan står
    at(i * 1.7, -.4, () => { B('#fffdf6', -6, -28, 12, 34, [6, 6, 0, 0]); B('#e2ddcc', 2, -26, 4, 32, [0, 5, 0, 0]); B('#fffdf6', -18, -18, 36, 5) });
  }
}

// Tomten. w är var i steget han är (0 = står still), look är åt vilket håll han tittar, up = armarna i luften
function gnome(w = 0, look = 0, up = false) {
  for (const d of [-1, 1]) { const q = Math.sin(w) * d; E(w ? d * 1.8 + q * 6 : d * 5, w ? -Math.max(0, Math.cos(w) * d) * 4 : 0, 6, 3.5, '#23233f') }
  if (up) for (const d of [-1, 1]) { L('#3f6fa8', 5, [d * 7, -16], [d * 13, -34], [d * 9, -50]); E(d * 9, -51, 3, 3, '#f3c7a0') }
  Q('#3f6fa8', [-10, -1], [-7, -19], [7, -19], [10, -1]);
  E(0, -22, 8, 7, '#f3c7a0'); Q('#fffdf6', [-9, -21], [-6, -10], [0, -4], [6, -10], [9, -21]);
  const blink = !calm && time % 4.2 > 4.05;
  for (const x of [-3, 3]) E(x + look * 2, -24, 1.3, blink ? .3 : 1.6, '#23233f');
  E(look * 3, -21, 2.8, 2.4, '#e89a7a');
  Q('#d8392f', [-10, -25], [-3, -40], [5, -49], [6, -36], [10, -25]); L('#b52a22', 3, [-9, -25], [9, -25]);
}

// Vindskyddet av pinnar, där tomten bor
function shelter() {
  Q('#5a3a26', [-41, 0], [-5, -66], [5, -66], [41, 0]);
  Q('#3a2519', [-20, 0], [0, -48], [20, 0]);
  for (let i = 0; i < 5; i++) {
    const x = 42 - i * 6.2, top = -72 + i * 4, col = i % 2 ? '#7a4a2b' : '#8f5a34';
    for (const d of [-1, 1]) L(col, 6, [d * x, 0], [-d * (7 - i * 2), top]);
  }
  Q('#3a2519', [-14, 0], [0, -46], [14, 0]);
  B('#e2bd8a', -13, -61, 26, 4, 2); B('#c08a55', -12, -56, 24, 4, 2);
  for (const [x, y] of [[-37, -13], [36, -9], [23, -37], [-22, -40]]) E(x, y, 5, 3, '#57a35a');
}

function campfire() {
  const f = calm ? 0 : Math.sin(time * 9) * 2, g = calm ? 0 : Math.sin(time * 13 + 1) * 1.5;
  Q('#ff7b2e', [-9, -2], [-7, -13], [-3 + g, -10], [f, -27], [5, -12], [8 + g * .5, -15], [9, -2]);
  Q('#ffc933', [-5, -2], [-3, -9], [f * .5, -16], [4, -8], [5, -2]);
  L('#6b4630', 5, [-9, -1], [9, -4]); L('#8a5a38', 5, [-9, -4], [9, -1]);
  for (const x of [-13, -5, 4, 13]) E(x, 1, 5, 3.6, x % 2 ? '#8d8a99' : '#a5a2b0');
}

// Grenklykan med ett rött gummiband, och pappersbollen som ligger och väntar
function paperBall() {
  Q('#fff', [-13, -4], [-7, -12], [2, -10], [8, -13], [14, -3], [11, 8], [2, 12], [-9, 10]);
  Q('#d9dce6', [14, -3], [11, 8], [2, 12], [-9, 10], [3, 5]); Q('#eceef4', [-7, -12], [2, -10], [-2, -4]);
  for (const x of [-4, 4]) E(x, -1, 1.7, 2.3, '#23233f');
}
function sling() {
  // Bandet följer fingret, och dallrar tomt efter skottet
  const held = mode == 'ready' || mode == 'snap', wob = calm ? 0 : Math.sin(wobble * 34) * wobble * .7;
  const bx = (mode == 'snap' ? P.x : pull.x) * PX, by = -(mode == 'snap' ? P.y : REST + pull.y + (held ? 0 : wob)) * PX, wood = '#7a4a2b';
  L('#a8261f', 4, [20, -60], [bx + 7, by + 4]);
  L(wood, 10, [0, -30], [21, -62]); L(wood, 13, [0, 14], [0, -28], [-21, -62]);
  L('#a86f42', 4, [-3, 10], [-3, -27], [-22, -58]); L(wood, 9, [0, -28], [8, -42]);
  Q('#57a35a', [5, -22], [17, -29], [14, -19]);
  if (held) { c.save(); c.translate(bx, by - 6); paperBall(); c.restore() }
  L('#e8473d', 4, [-20, -60], [bx - 7, by + 4]); L('#5a3322', 7, [bx - 7, by + 6], [bx + 7, by + 6]);
}
function flyingBall() {
  if (mode != 'fly' && mode != 'land') return;
  const k = mode == 'fly' && !calm ? P.strong * clamp(Math.abs(P.vy) / 110, 0, 1) : 0;
  at(P.x, P.y, () => {
    const z = .4 + .6 / zoom; // lite större när kameran zoomar ut, så att man inte tappar bort den
    if (k > .05) { c.globalAlpha = .5 * k; const d = Math.sign(P.vy); Q('#fff', [-11 * z, 0], [11 * z, 0], [0, d * (40 + 150 * k)]); c.globalAlpha = 1 }
    c.scale(z * (1 - .22 * k), z * (1 + .4 * k)); c.rotate(P.a * (1 - k)); paperBall();
  });
}

// Skatan flyger förbi då och då, i lite olika höjd varje gång. Bara dekoration
function magpie() {
  if (calm) return;
  const every = 13, n = Math.floor(time / every), x = (time % every) * 75 - 60;
  if (x > W + 60) return;
  const f = Math.sin(time * 11) * 11;
  c.save();
  c.translate(x, H * (.3 + hash(n + 2) * .12) + Math.sin(time * 1.7) * 9 + (cam - GROUND) * PX);
  Q('#23233f', [-10, 0], [-28, -3], [-26, 4]); E(0, 0, 13, 8, '#23233f'); E(3, 3, 8, 5, '#fff'); E(12, -4, 6.5, 6.5, '#23233f');
  Q('#ffc933', [17, -6], [25, -3], [17, -1]); E(14, -5, 1.7, 1.7, '#fff'); Q('#3f5f9f', [-7, -2], [-3, -7 - f], [7, -2]);
  c.restore();
}

// En ballong som svävar på himlen. px och py är platsen som andel av skärmen
function balloon(px, py, col, dark, o = 0) {
  const sway = calm ? 0 : Math.sin(time * .9 + o), y = H * py + (cam - GROUND) * PX + (calm ? 0 : Math.sin(time * 1.3 + o) * 7);
  c.save();
  c.translate(W * px - camX * PX + sway * 6, y); c.rotate(sway * .05);
  c.strokeStyle = '#23233f'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, 38); c.quadraticCurveTo(-9 - sway * 4, 62, 2 - sway * 8, 88); c.stroke();
  Q(dark, [-5, 41], [0, 33], [5, 41]);
  E(0, 0, 28, 34, col); E(-10, -13, 6, 10, '#ffffff88');
  c.restore();
}

function yard() {
  for (const [x, h, dark] of [[-15.5, 17, 1], [12.5, 22.2, 1], [16, 15], [-20, 12], [-23, 19, 1], [-26, 14], [-31, 20, 1], [-35, 15], [26.5, 18, 1], [30, 13], [34, 21, 1]]) fir(x, h, dark);
  at(21.5, 0, barn);
  for (const [x, z] of [[16.8, 1], [27.2, .8], [-17.6, .9]]) at(x, 0, () => { E(0, -15 * z, 16 * z, 16 * z, '#e2bd52'); E(0, -15 * z, 11 * z, 11 * z, '#cfa53a'); E(0, -15 * z, 5 * z, 5 * z, '#e2bd52') });
  at(-12.2, 0, appleTree);
  at(6.8, 0, flagpole);
  fence();
  at(camX, 0, () => { B('#57a35a', -W, 0, W * 2, H); B('#7cc46a', -W, 0, W * 2, 16) });
  at(0, 0, () => B('#c79f63', -46, 6, 92, 12, 6));
  at(-6, -.35, shelter);
  at(-2.9, -.35, campfire);
  if (G.job == 'home') drawGnome();
  at(0, 0, sling);
  if (G.job != 'home') drawGnome();
}
