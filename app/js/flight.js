// Flygningen: från släppet tills bollen ligger still. mode är ready, snap (bandet slungar), fly eller land
let mode = 'ready', streak = 0, shot = null, shake = 0, wobble = 0;
// Svaga skott faller med GRAV. Starka skott får en egen tyngdkraft, så att de smäller iväg mycket fortare men ändå inte tar evigheter:
// tiden upp är 1 s för 6 m, 1,7 s för 30 m, 2,5 s för 100 m och 3,6 s för 300 m
const riseTime = h => Math.max(h, 6) <= 6 ? Math.sqrt(h / 6) : (h / 6) ** .33;
const GRAV = 12, BALL = .6, SNAP = .05;
const P = { x: 0, y: REST, vx: 0, vy: 0, a: 0, spin: 0, top: 0, t: 0, g: 12, v0: 1, strong: 0 };
const best = () => TRIAL.on ? TRIAL.best : S.best;
const texts = [], bits = [];

const say = (s, x, y, col, size = 30, l = 1.1) => texts.push({ s, x, y, col, size, l, t: 0 });
function puff(x, y, n, cols, v) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, q = v * (.3 + Math.random() * .7); bits.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, r: .1 + Math.random() * .18, t: 0, l: .35 + Math.random() * .4, col: cols[i % cols.length] }) } }

function shoot(len, angle, n) {
  shot = { ...judge(len, angle, n, streak), n, at: time, angle, fromX: pull.x, fromY: pull.y };
  streak = shot.streak;
  Object.assign(P, { x: pull.x, y: REST + pull.y, a: 0, top: 0, t: 0, passed: false });
  letGo(); mode = 'snap';
  SOUND.shot(shot.timing); buzz(shot.hit ? [30, 30, 50] : 15);
  if (shot.hit) { shake = 1; SOUND.perfect(Math.max(1, streak)) }
  hud();
}

function launch() {
  const h = shot.height, T = riseTime(h), g = 2 * h / T / T, vy = g * T, strong = clamp((h - 8) / 30, 0, 1);
  // I sidled växer avståndet mycket långsammare än höjden, annars landar ett snett starkt skott i grannkommunen
  const vx = Math.tan(shot.angle) * vy * (Math.max(h, 6) / 6) ** -.6;
  Object.assign(P, { x: 0, y: REST, vy, vx, g, v0: vy, strong, spin: (Math.tan(shot.angle) * 9 || .8) });
  off = lerp(20, 10, strong);
  if (strong) { shake = Math.max(shake, .6 + strong); SOUND.boom(strong) }
  mode = 'fly'; wobble = 1;
  if (shot.hit) { say('BULLSEYE!', 0, REST + 4.6, '#ffc933'); puff(0, REST, 22, ['#ffc933', '#fff', '#ff7b2e'], 11) }
  else puff(0, REST, 5, ['#fff'], 4);
}

function toSling() { mode = 'ready'; Object.assign(P, { x: 0, y: REST, a: 0 }) }

function land() {
  mode = 'land'; P.t = 0;
  if (P.top > best()) { const b = Math.round(P.top * 100) / 100; if (TRIAL.on) TRIAL.best = b; else { S.best = b; save() } }
  hud();
}

function stepFlight(dt) {
  shake = Math.max(0, shake - dt * 3.5); wobble = Math.max(0, wobble - dt * 1.6);
  for (const l of [texts, bits]) for (let i = l.length; i--;) if ((l[i].t += dt) > l[i].l) l.splice(i, 1);
  for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy -= 14 * dt }
  if (mode == 'ready' && pullLen() >= .15) charge += dt; else if (mode == 'ready') charge = 0;
  P.t += dt;
  if (mode == 'snap') {
    const k = Math.min(1, P.t / SNAP); P.x = shot.fromX * (1 - k); P.y = REST + shot.fromY * (1 - k);
    if (k == 1) launch();
  } else if (mode == 'fly') {
    // Nära toppen går tiden långsammare för bollen, så att den hänger. På väg ner drar det lite hårdare. Svaga skott påverkas inte
    const d = dt * (1 - .5 * P.strong * (1 - clamp(Math.abs(P.vy) / P.v0 / .3, 0, 1))), g = P.g * (P.vy < 0 ? 1 + .8 * P.strong : 1);
    // Halva farten före och halva efter ger exakt rätt höjd oavsett tidssteg
    P.vy -= g * d / 2; P.x += P.vx * d; P.y += P.vy * d; P.vy -= g * d / 2; P.a += P.spin * dt;
    P.top = Math.max(P.top, P.y - REST);
    if (!P.passed && best() > 0 && P.top > best()) { P.passed = true; say('New best!', P.x, P.y + 2.2, '#fff'); SOUND.best() }
    if (P.y <= BALL && P.vy < 0) {
      P.y = BALL; SOUND.land(-P.vy); puff(P.x, .1, 6, ['#c8e6a0', '#fff'], 4);
      if (P.strong && P.vy < -20) { shake = Math.min(1.4, -P.vy / 60); puff(P.x, .2, 18, ['#c8e6a0', '#fff', '#b98a55'], 9) }
      if (P.vy < -5) { P.vy = Math.min(5, P.vy * -.3); P.vx *= .5; P.spin *= .5; P.g = GRAV; P.strong = 0; P.v0 = 1 } else land();
    }
  }
  stepGnome(dt);
  stepCamera(dt);
}
