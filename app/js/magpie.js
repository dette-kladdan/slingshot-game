// Skatan snor tomtens prylar och flyger fram och tillbaka med dem. Träffa henne så tappar hon bytet och bollen studsar uppåt
const BIRD = {
  amp: 4, period: 7,    // hur långt åt sidan hon flyger, och sekunder för en hel vända
  low: 1.9, high: 2.9,  // höjden över slangbellan. Innanför siktmätaren, så att hon aldrig skymmer det gröna fältet
  rx: 1.35, ry: 1.05,   // hur nära bollens mitt måste komma
  bounce: 2,            // så många meter extra ger studsen
  wait: 1.4,            // sekunder innan hon kommer tillbaka med något nytt
};
const M = { on: false, x: 0, y: 0, base: 0, ph: 0, off: 0, dir: 1, wait: .6, item: 'spoon', vx: 0, vy: 0, away: 0 };
const loot = []; // prylar som faller eller ligger på marken

const THINGS = {
  spoon() { E(0, 8, 4.2, 5.5, '#c3ccd8'); E(-1, 7, 1.8, 3, '#eef2f7'); L('#93a0b2', 2.6, [0, 13], [0, 23]) },
  cog() { for (let i = 0; i < 8; i++) { const a = i * .785; E(Math.cos(a) * 7, 11 + Math.sin(a) * 7, 2.4, 2.4, '#d18a10') } E(0, 11, 7, 7, '#ffc933'); E(0, 11, 2.8, 2.8, '#7a4a2b') },
  key() { E(0, 7, 5.5, 5.5, '#ffc933'); E(0, 7, 2.4, 2.4, '#7a4a2b'); L('#ffc933', 3, [0, 12], [0, 23]); L('#ffc933', 3, [0, 18], [4, 18]); L('#ffc933', 3, [0, 23], [5, 23]) },
  spring() { L('#e8473d', 3, [-5, 3], [5, 6], [-5, 9], [5, 12], [-5, 15], [5, 18], [-5, 21]) },
  bolt() { B('#93a0b2', -6, 3, 12, 7, 2); B('#c3ccd8', -3, 9, 6, 14, 1); for (const y of [13, 17, 21]) L('#6f7d94', 1.4, [-3, y], [3, y - 1.5]) },
};

function newBird() {
  const all = Object.keys(THINGS).filter(k => k != M.item);
  Object.assign(M, { on: true, item: all[Math.random() * all.length | 0], base: REST + lerp(BIRD.low, BIRD.high, Math.random()), ph: 0, off: Math.random() < .5 ? -1 : 1 });
  M.off *= W / 2 / PX + 3;
  say(`Hey! My ${M.item}!`, HOME, 4, '#fff', 19, 1.8);
}

function hitBird() {
  M.on = false; M.wait = BIRD.wait; M.away = 1.5; M.vx = M.dir * 7; M.vy = 5; P.hit = true;
  loot.push({ k: M.item, x: M.x + M.dir * 1.1, y: M.y - .2, vx: M.dir, vy: 3, a: 0, down: false });
  // Studsen läggs ovanpå det som är kvar av skottet, så ett bra skott är fortfarande bättre än ett dåligt
  P.vy = Math.sqrt(2 * GRAV * (Math.max(0, P.vy) ** 2 / 2 / GRAV + BIRD.bounce));
  S.loot++; save(); hud(); $('loot').classList.remove('pop'); void $('loot').offsetWidth; $('loot').classList.add('pop');
  shake = Math.max(shake, .7); puff(M.x, M.y, 16, ['#23233f', '#fff', '#3f5f9f'], 8);
  say('SCREECH!', M.x, M.y - 1.3, '#fff', 24); SOUND.screech(); buzz([20, 20, 40]);
}

function stepBird(dt) {
  for (const l of loot) if (!l.down) {
    l.vy -= GRAV * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.a += 5 * dt;
    if (l.y < .7) Object.assign(l, { y: .7, a: 1.2, down: true });
  }
  if (!M.on) {
    if (M.away > 0) { M.away -= dt; M.x += M.vx * dt; M.y += M.vy * dt }
    // Hon kommer tillbaka först när skottet är över
    if ((M.wait -= dt) <= 0 && mode != 'fly' && mode != 'snap') newBird();
    return;
  }
  M.ph += dt * Math.PI * 2 / BIRD.period; M.off *= 1 - Math.min(1, dt * 1.8);
  const x = Math.sin(M.ph) * BIRD.amp + M.off;
  if (Math.abs(x - M.x) > 1e-4) M.dir = Math.sign(x - M.x);
  M.x = x; M.y = M.base + Math.sin(time * 2.1) * .15;
  if (mode == 'fly' && !P.hit && ((P.x - M.x) / BIRD.rx) ** 2 + ((P.y - M.y) / BIRD.ry) ** 2 < 1) hitBird();
}

const thing = (k, z = 1) => { c.save(); c.scale(z, z); THINGS[k](); c.restore() };

function drawBird() {
  if (!M.on && M.away <= 0) return;
  at(M.x, M.y, () => {
    const f = Math.sin(time * (M.on ? 11 : 24)) * 11;
    if (M.on) { c.save(); c.translate(22, -4); c.rotate(calm ? 0 : Math.sin(time * 4) * .18); thing(M.item, 1.35); c.restore() }
    Q('#23233f', [-10, 0], [-28, -3], [-26, 4]); E(0, 0, 13, 8, '#23233f'); E(3, 3, 8, 5, '#fff'); E(12, -4, 6.5, 6.5, '#23233f');
    Q('#ffc933', [17, -6], [25, -3], [17, -1]); E(14, -5, 1.7, 1.7, '#fff'); Q('#3f5f9f', [-7, -2], [-3, -7 - f], [7, -2]);
  }, 0, M.dir);
}
function drawLoot() { for (const l of loot) at(l.x, l.y, () => { c.translate(0, -8); thing(l.k, 1.35) }, l.a) }
