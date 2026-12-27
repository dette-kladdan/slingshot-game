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
    arc('#23233f26', 34, R - 3, 0, 1, 'round'); arc(INK, 33, R, 0, 1, 'round'); arc('#fffdf6', 27, R, 0, 1, 'round'); arc(INK, 21, R, 0, 1, 'round');
    for (let i = 0; i < 60; i++) arc(meterCol(1 - Math.abs((i + .5) / 60 - .5) * 2), 16, R, i / 60 - .001, Math.min(1, (i + 1) / 60 + .003));
    for (const m of [0, 1]) E(...xy(m, R), 8, 8, meterCol(0));
    arc('#ffffff55', 3.5, R + 4.5, .01, .99); for (let i = 1; i < 10; i++) if (i != 5) arc('#23233f66', 16, R, i / 10 - .0022, i / 10 + .0022);
    // Det vita fältet är exakt det som räknas som perfekt
    arc(INK, 25, R, .5 - SHOT.perfect / 2 - .005, .5 + SHOT.perfect / 2 + .005); arc('#fffdf6', 21, R, .5 - SHOT.perfect / 2, .5 + SHOT.perfect / 2); arc('#3fb56a', 13, R, .5 - SHOT.perfect / 2 + .008, .5 + SHOT.perfect / 2 - .008);
    const hit = Math.abs(n - .5) * 2 <= SHOT.perfect;
    if (hit && !live) { c.globalAlpha = al * .6; E(...xy(n, R), 28, 28, '#fff6b0'); c.globalAlpha = al }
    c.rotate(Math.PI * (n - .5)); c.translate(0, -R);
    outlined(() => { D(lin(12, 0, -12, 0, '#ffffff', '#fffdf6', '#cfd5e2'), 'M0 7L11.5 30Q12.5 34 8.5 33L0 29.5L-8.5 33Q-12.5 34-11.5 30Z'); L('#fff', 2.6, [0, 10], [0, -10]) }, 2.4);
  });
  c.globalAlpha = 1;
}

// Prickar som visar åt vilket håll bollen kommer att åka
function aimDots() {
  if (mode != 'ready' || pullLen() < .15) return;
  const a = pullAngle();
  if (down()) { for (let i = 0; i < 4; i++) { const d = i * .8 + (calm ? 0 : wrap(time * 1.2, 1) * .8), k = 1 - i / 6; at(Math.tan(a) * (d + 1), REST - .5 - d, () => { E(0, 0, 5 * k + 1.4, 5 * k + 1.4, INK); E(0, 0, 5 * k, 5 * k, '#fff') }) } return }
  for (let i = 0; i < 6; i++) { const d = 2.3 + i * .75 + (calm ? 0 : wrap(time * 1.2, 1) * .75), k = 1 - (d - 2.3) / 5; at(Math.sin(a) * d, REST + pull.y * .4 + Math.cos(a) * d, () => { c.globalAlpha = Math.min(1, k * 1.3); E(0, 0, 5.4 * k + 1.4, 5.4 * k + 1.4, INK); E(0, 0, 5.4 * k, 5.4 * k, '#fff') }) }
  c.globalAlpha = 1;
}
