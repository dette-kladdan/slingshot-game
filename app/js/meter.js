// Siktmätaren: en halvmåne av trä över slangbellan. Står kvar en stund efter skottet och visar var pilen var när man släppte
const COLS = [[0, [190, 45, 38]], [.4, [240, 112, 44]], [.68, [255, 201, 51]], [.88, [126, 216, 98]], [1, [150, 235, 120]]];
function meterCol(q) {
  let i = 0; while (i < COLS.length - 2 && q > COLS[i + 1][0]) i++;
  const [a, x] = COLS[i], [b, y] = COLS[i + 1], t = (q - a) / (b - a);
  return `rgb(${x.map((v, j) => lerp(v, y[j], t) | 0)})`;
}
function meter() {
  const live = mode == 'ready' && charge > 0, left = shot && mode != 'ready' ? 1 - (time - shot.at) / 1.2 : 0;
  if (!live && left <= 0) return;
  at(0, .15, () => {
    const n = live ? needle(charge) : shot.n, R = Math.min(W / 2 - 38, 172), al = live ? 1 : Math.min(1, left * 3);
    const xy = (n, r) => [-Math.cos(Math.PI * n) * r, -Math.sin(Math.PI * n) * r];
    const arc = (col, w, r = R, a = 0, b = 1, cap = 'butt') => { c.beginPath(); c.arc(0, 0, r, Math.PI * (1 + a), Math.PI * (1 + b)); c.lineWidth = w; c.lineCap = cap; c.strokeStyle = col; c.stroke() };
    c.globalAlpha = al;
    arc('#7a4a2b', 38, R, 0, 1, 'round'); arc('#a86f42', 33, R + 1.5, 0, 1, 'round'); arc('#4a2a1a', 25);
    for (let i = 0; i < 60; i++) arc(meterCol(1 - Math.abs((i + .5) / 60 - .5) * 2), 20, R, i / 60 - .001, Math.min(1, (i + 1) / 60 + .003));
    // Det vita fältet är exakt det som räknas som perfekt
    arc('#fffdf6', 20, R, .5 - SHOT.perfect / 2, .5 + SHOT.perfect / 2); arc('#57a35a', 12, R, .5 - SHOT.perfect / 2 + .008, .5 + SHOT.perfect / 2 - .008);
    for (const m of [0, 1]) E(...xy(m, R), 3, 3, '#5a3322');
    const hit = Math.abs(n - .5) * 2 <= SHOT.perfect;
    if (hit && !live) { c.globalAlpha = al * .6; E(...xy(n, R), 28, 28, '#fff6b0'); c.globalAlpha = al }
    c.rotate(Math.PI * (n - .5)); c.translate(0, -R);
    Q('#23233f', [0, -3], [14, 20], [14, 40], [0, 33], [-14, 40], [-14, 20]);
    Q('#fffdf6', [0, 3], [10.5, 21], [10.5, 34.5], [0, 29], [-10.5, 34.5], [-10.5, 21]); Q('#d8dde6', [0, 3], [10.5, 21], [10.5, 34.5], [0, 29]);
    L('#23233f', 4, [0, 2], [0, -13]); L('#fff', 2, [0, 2], [0, -12]);
  });
  c.globalAlpha = 1;
}

// Prickar som visar åt vilket håll bollen kommer att åka
function aimDots() {
  if (mode != 'ready' || pullLen() < .15) return;
  const a = pullAngle();
  for (let i = 0; i < 5; i++) at(Math.sin(a) * (1.6 + i * .85), REST + Math.cos(a) * (1.6 + i * .85), () => { c.globalAlpha = .95 - i * .15; E(0, 0, 4.2 - i * .4, 4.2 - i * .4, '#23233f'); E(0, 0, 2.9 - i * .35, 2.9 - i * .35, '#fff') });
  c.globalAlpha = 1;
}
