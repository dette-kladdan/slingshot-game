// Tomtens verkstad: uppgraderingarna, vad de kostar, och vad man får betalt
const PAY = { height: .5, coin: 12 }; // mynt per meter man kom upp, och hur många meter det går mellan att ett mynt i luften blir värt ett till
const UPS = {
  // first och next: vad första nivån kostar, och hur många gånger dyrare nästa blir
  sling: { name: 'Slingshot', max: 22, first: 10, next: 1.34, grow: 1.2, info: l => `${metres(slingPower(l))} → ${metres(slingPower(l + 1))}`, full: l => metres(slingPower(l)) },
  rocket: { name: 'Rocket', max: 10, first: 40, next: 1.55, start: 2.6, step: .3, hot: .05, info: l => l ? `+${l * 12}% → +${(l + 1) * 12}%` : 'Fire it in the air', full: l => `+${l * 12}%` },
  tank: { name: 'Fuel tank', max: 10, first: 45, next: 1.55, step: .1, needs: 'rocket', info: l => `+${l * 10}% → +${(l + 1) * 10}%`, full: l => `+${l * 10}%` },
  cool: { name: 'Cooling', max: 10, first: 35, next: 1.55, step: .12, needs: 'rocket', info: l => `+${l * 12}% → +${(l + 1) * 12}%`, full: l => `+${l * 12}%` },
};
const slingPower = l => Math.round(SHOT.top * UPS.sling.grow ** l * 10) / 10;
const price = k => { const u = UPS[k], p = u.first * u.next ** S.up[k], r = p < 100 ? 1 : p < 1000 ? 5 : 10 ** (Math.floor(Math.log10(p)) - 1); return Math.round(p / r) * r };
const open4 = k => !UPS[k].needs || S.up[UPS[k].needs] > 0; // går den att köpa än?
const canBuy = k => open4(k) && S.up[k] < UPS[k].max && S.coins >= price(k);

// Det man har på sig just nu. Provslangbellorna i fuskmenyn har alltid grundraketen i ROCKET.
// Starkare raket blir varm fortare, så den är svårare att använda och behöver kylning
const GEAR = { rocket: false, force: 0, fuel: 0, heat: 1, cool: 1 };
function applyGear() {
  const u = S.up, t = TRIAL.on, k = 1 + u.cool * UPS.cool.step;
  if (!t) power = slingPower(u.sling);
  Object.assign(GEAR, t ? { rocket: true, force: ROCKET.force, fuel: ROCKET.fuel, heat: ROCKET.heat, cool: ROCKET.cool }
    : { rocket: u.rocket > 0, force: UPS.rocket.start + u.rocket * UPS.rocket.step, fuel: ROCKET.fuel * (1 + u.tank * UPS.tank.step), heat: ROCKET.heat * k / (1 + u.rocket * UPS.rocket.hot), cool: ROCKET.cool / k });
}

function earn(n) { if (TRIAL.on) TRIAL.coins += n; else S.coins += n }
const pay = { height: 0, coins: 0 };
function payday() { pay.height = Math.round(P.top * PAY.height); pay.coins = loot; earn(pay.height); save(); if (pay.height + pay.coins) SOUND.pay() }

function buy(k) {
  if (!canBuy(k)) return false;
  S.coins -= price(k); S.up[k]++; save(); applyGear();
  if (k == 'rocket' && S.up.rocket == 1) shot = null; // visar hur raketen funkar inför nästa skott
  if (mode == 'ready') fillSky();
  SOUND.build(); buzz([20, 60, 20]); hud(); drawShop();
  $('smith').className = ''; void $('smith').offsetWidth; $('smith').className = 'bang';
  return true;
}

// Bilderna ritas med spelets egen grafik på små canvasar
const ICONS = {
  sling() { L('#7a4a2b', 7, [0, 20], [0, 0]); L('#7a4a2b', 6, [0, 0], [-12, -17]); L('#7a4a2b', 6, [0, 0], [12, -17]); L(BANDS[bandNr()], 4, [-12, -16], [0, -8], [12, -16]) },
  rocket() { Q('#ff7b2e', [-6, 11], [0, 24], [6, 11]); Q('#ffc933', [-3, 11], [0, 18], [3, 11]); Q('#c9352c', [-8, 2], [-14, 13], [-6, 11]); Q('#c9352c', [8, 2], [14, 13], [6, 11]); B('#fffdf6', -8, -10, 16, 22, 4); Q('#c9352c', [-8, -9], [0, -23], [8, -9]); E(0, -1, 4, 4, '#4f9fe0') },
  tank() { B('#c9352c', -14, -12, 28, 32, 5); B('#8d1f19', -4, -20, 16, 9, 3); L('#8d1f19', 4, [-12, -14], [-6, -19]); c.fillStyle = '#ffc933'; c.beginPath(); c.moveTo(0, -7); c.bezierCurveTo(4, 0, 8, 3, 8, 8); c.arc(0, 8, 8, 0, Math.PI); c.bezierCurveTo(-8, 3, -4, 0, 0, -7); c.fill() },
  cool() { for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * Math.PI / 3); L('#4f9fe0', 4.5, [0, 0], [0, -19]); L('#4f9fe0', 3.5, [-6, -17], [0, -11], [6, -17]); c.restore() } },
};
function paint(el, x, y, z, f) {
  const was = c; c = el.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, el.width, el.height); c.translate(x, y); c.scale(z, z);
  try { f() } finally { c = was }
}
function smith() { gnome(0, .6); L('#8a5a38', 4, [9, -16], [25, -32]); c.save(); c.translate(26, -33); c.rotate(.78); B('#5d5b6b', -10, -5, 20, 10, 2); c.restore(); E(13, -20, 3.4, 3.4, '#f3c7a0'); L('#3f6fa8', 5, [6, -15], [11, -18]) }

function drawShop() {
  $('shop-coins').textContent = S.coins;
  for (const k in UPS) {
    const u = UPS[k], l = S.up[k], row = $('up-' + k), b = row.querySelector('button'), done = l >= u.max, locked = !open4(k);
    row.classList.toggle('locked', locked);
    row.querySelector('b').textContent = u.name; row.querySelector('small').textContent = l ? (done ? 'Max' : 'Lv ' + l) : '';
    row.querySelector('span').textContent = locked ? 'Needs a rocket first' : done ? u.full(l) : u.info(l);
    b.hidden = done || locked; b.disabled = !canBuy(k); b.textContent = price(k); b.setAttribute('aria-label', `Buy ${u.name} for ${price(k)} coins`);
    paint(row.querySelector('canvas'), 48, 48, 1.75, ICONS[k]);
  }
}
function shop(on) {
  letGo(); $('shop').hidden = !on;
  if (on) { audio(); drawShop(); paint($('smith'), 84, 158, 2.9, smith); $('shop-ok').focus({ focusVisible: false }) } else $('shop-open').blur();
}

// Knappen syns bara när man inte drar eller flyger, och får en prick när det finns något man har råd med
let btn = '';
function shopButton() {
  const on = !TRIAL.on && !finger && (mode == 'ready' || mode == 'land') && (!!shot || S.coins > 0 || S.best > 0), dot = on && Object.keys(UPS).some(canBuy), now = on + '' + dot;
  if (now == btn) return;
  btn = now; $('shop-open').hidden = !on; $('shop-open').classList.toggle('dot', dot);
}
$('shop-open').onclick = () => shop(true);
$('shop-ok').onclick = () => shop(false);
$('shop').onclick = e => { const k = e.target.closest('[data-up]')?.dataset.up; if (e.target == $('shop')) shop(false); else if (k && e.target.tagName == 'BUTTON') buy(k) };
addEventListener('keydown', e => { if (e.key == 'Escape' && !$('shop').hidden) shop(false) });
