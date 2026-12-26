// Flygningen: från släppet tills bollen ligger still. mode är ready, snap (bandet slungar), fly eller land
let mode = 'ready', streak = 0, shot = null, shake = 0, wobble = 0;
const GRAV = 12, BALL = .6, SNAP = .05;
const P = { x: 0, y: REST, vx: 0, vy: 0, a: 0, spin: 0, top: 0, t: 0 };
const texts = [], bits = [];

const say = (s, x, y, col, size = 30, l = 1.1) => texts.push({ s, x, y, col, size, l, t: 0 });
function puff(x, y, n, cols, v) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, q = v * (.3 + Math.random() * .7); bits.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, r: .1 + Math.random() * .18, t: 0, l: .35 + Math.random() * .4, col: cols[i % cols.length] }) } }

function shoot(len, angle, n) {
  shot = { ...judge(len, angle, n, streak), n, at: time, angle, fromX: pull.x, fromY: pull.y };
  streak = shot.streak;
  Object.assign(P, { x: pull.x, y: REST + pull.y, a: 0, top: 0, t: 0, passed: false, hit: false });
  letGo(); mode = 'snap';
  SOUND.shot(shot.timing); buzz(shot.hit ? [30, 30, 50] : 15);
  if (shot.hit) { shake = 1; SOUND.perfect(Math.max(1, streak)) }
  hud();
}

function launch() {
  const vy = Math.sqrt(2 * GRAV * shot.height);
  Object.assign(P, { x: 0, y: REST, vy, vx: vy * Math.tan(shot.angle), spin: (Math.tan(shot.angle) * 9 || .8) });
  mode = 'fly'; wobble = 1;
  if (shot.hit) { say('BULLSEYE!', 0, REST + 4.6, '#ffc933'); puff(0, REST, 22, ['#ffc933', '#fff', '#ff7b2e'], 11) }
  else puff(0, REST, 5, ['#fff'], 4);
}

function toSling() { mode = 'ready'; Object.assign(P, { x: 0, y: REST, a: 0 }) }

function land() {
  mode = 'land'; P.t = 0;
  if (P.top > S.best) { S.best = Math.round(P.top * 100) / 100; save() }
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
    // Halva farten före och halva efter ger exakt rätt höjd oavsett tidssteg
    P.vy -= GRAV * dt / 2; P.x += P.vx * dt; P.y += P.vy * dt; P.vy -= GRAV * dt / 2; P.a += P.spin * dt;
    P.top = Math.max(P.top, P.y - REST);
    if (!P.passed && S.best > 0 && P.top > S.best) { P.passed = true; say('New best!', P.x, P.y + 2.2, '#fff'); SOUND.best() }
    if (P.y <= BALL && P.vy < 0) {
      P.y = BALL; SOUND.land(-P.vy); puff(P.x, .1, 6, ['#c8e6a0', '#fff'], 4);
      if (P.vy < -5) { P.vy *= -.3; P.vx *= .5; P.spin *= .5 } else land();
    }
  }
  stepBird(dt);
  stepGnome(dt);
  const goal = Math.max(GROUND, P.y - 20);
  cam += (goal - cam) * Math.min(1, dt * (mode == 'fly' ? 9 : 6));
  if (cam - GROUND < .01) cam = GROUND;
}
