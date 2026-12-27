// Texterna ovanpå spelet: höjden, rekordet, sviten och hur skottet blev
const metres = v => (v < 100 ? v.toFixed(1) : Math.round(v)) + ' m';
const pct = v => Math.round(v * 100) + '%';
let shown = '';

function height() {
  const t = metres(mode == 'ready' ? 0 : P.top);
  if (t != shown) $('height').textContent = shown = t;
}
function hud() {
  $('best').textContent = (CR.kind ? 'Test flight  ' : TRIAL.on ? `Test ${power} m  ` : '') + (best() > 0 ? 'Best ' + metres(best()) : '');
  $('coins').hidden = !purse(); $('coins').textContent = purse();
  $('streak').hidden = streak < 1;
  $('streak').textContent = streak < 2 ? 'Perfect shot!' : `${streak} perfect in a row  +${Math.round((streak - 1) * SHOT.streak * 100)}%`;
  $('hint').hidden = !!shot; $('hint').innerHTML = CR.kind == 'stick' ? 'In the air: drag to steer. Down brakes, up fires the rocket.<br>Fly through the rings to keep your speed' : CR.kind ? 'In the air: hold below him, he goes the other way.<br>Fly through the rings to keep your speed' : GEAR.rocket ? 'In the air: hold below him to fire the rocket.<br>He goes the other way. Too long and it overheats' : 'Drag down anywhere, then let go<br>when the arrow is in the middle'; $('result').hidden = !shot;
  const paid = shot && (mode == 'land' || mode == 'ready') && pay.height + pay.coins > 0; $('pay').hidden = !paid; if (paid) $('pay').textContent = `Height +${pay.height}` + (pay.coins ? `   Coins +${pay.coins}` : '');
  if (shot) for (const k of ['pull', 'aim', 'timing']) { const e = $('r-' + k); e.textContent = pct(shot[k]); e.className = shot[k] >= .945 ? 'good' : shot[k] < .6 ? 'bad' : '' }
}

function drawBest() {
  if (best() < .3) return;
  const y = H - (best() + REST - cam) * PX;
  if (y < -20 || y > H) return;
  c.setLineDash([3, 11]); L('#ffc933', 3, [0, y], [W, y]); c.setLineDash([]);
  B('#ffc933', W - 62, y - 13, 54, 26, 13);
  c.fillStyle = '#23233f'; c.font = '400 15px "Lilita One",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Best', W - 35, y + 1);
}
function drawBits() { for (const b of bits) { c.globalAlpha = 1 - b.t / b.l; at(b.x, b.y, () => E(0, 0, b.r * PX, b.r * PX, b.col)) } c.globalAlpha = 1 }
function drawTexts() {
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  for (const t of texts) {
    c.font = `400 ${t.size}px "Lilita One",sans-serif`;
    const edge = Math.max(0, W / 2 - c.measureText(t.s).width / 2 - 8) / PX, x = Math.max(-edge, Math.min(edge, t.x)); // håll texten på skärmen
    at(x, t.y + (calm ? 0 : t.t * 1.2), () => {
      const z = calm ? 1 : t.t < .12 ? .5 + t.t * 5.4 : Math.max(1, 1.15 - (t.t - .12) * 1.5);
      c.globalAlpha = Math.min(1, (t.l - t.t) * 3); c.scale(z, z);
      c.strokeStyle = '#23233f'; c.lineWidth = t.size * .23; c.strokeText(t.s, 0, 0); c.fillStyle = t.col; c.fillText(t.s, 0, 0);
    });
  }
  c.globalAlpha = 1;
}
