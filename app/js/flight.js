// Flygningen: från släppet tills bollen ligger still. mode är ready, snap (bandet slungar), fly, dive (ner i backen) eller land
let mode = 'ready', streak = 0, shot = null, shake = 0, wobble = 0;
// Känslan i starka skott. Svaga skott (under 8 m) flyger bara med vanlig tyngdkraft, GRAV
const FLY = {
  drag: 30,   // luftmotståndet i starten, i antal gånger tyngdkraften. Mer ger hårdare smäll, tydligare broms och längre krypning mot toppen
  time: .53,  // hur mycket längre tid högre skott tar. Med .53 tar vägen upp 2,3 s för 30 m, 4,4 s för 100 m och 8 s för 300 m
  fall: .55,  // så stor del av tiden upp som vägen ner tar
};
const riseTime = h => h <= 6 ? Math.sqrt(h / 6) : (h / 6) ** FLY.time;
const GRAV = 12, BALL = .75, SNAP = .05;
const P = { x: 0, y: REST, vx: 0, vy: 0, lean: 0, flip: 0, turned: false, seen: false, face: -1, stuck: 0, top: 0, t: 0, g: 12, drag: 0, jerk: 0, falling: 0, T: 1, strong: 0, sx: 0, ax: 0, ay: 0, fuel: 0, rocket: false, bounced: false };
const best = () => TRIAL.on ? TRIAL.best : S.best;
const texts = [], bits = [];

const say = (s, x, y, col, size = 30, l = 1.1) => texts.push({ s, x, y, col, size, l, t: 0 });
function puff(x, y, n, cols, v) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, q = v * (.3 + Math.random() * .7); bits.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, r: .1 + Math.random() * .18, t: 0, l: .35 + Math.random() * .4, col: cols[i % cols.length] }) } }

function shoot(len, angle, n, dive = false) {
  shot = { ...judge(len, angle, n, streak), n, at: time, angle, fromX: pull.x, fromY: pull.y };
  if (dive) Object.assign(shot, { dive, height: 0 }); else streak = shot.streak; // skott neråt rör inte sviten
  Object.assign(P, { x: pull.x, y: REST + pull.y, top: 0, t: 0, passed: false });
  letGo(); mode = 'snap';
  SOUND.shot(shot.timing); buzz(shot.hit ? [30, 30, 50] : 15);
  if (shot.hit) { shake = 1; SOUND.perfect(Math.max(1, streak)) }
  hud();
}

// Hur ett skott på h meter flyger: tyngdkraft g och luftmotstånd drag * v², uträknade så att nissen når exakt h meter på exakt T sekunder
function flightOf(h, angle) {
  const T = riseTime(h), strong = clamp((h - 8) / 30, 0, 1), R = FLY.drag * strong, q = Math.sqrt(R);
  const g = R ? 2 * h * Math.atan(q) ** 2 / (T * T * Math.log(1 + R)) : 2 * h / T / T, vy = R ? g * T * q / Math.atan(q) : g * T;
  // I sidled växer avståndet mycket långsammare än höjden, annars landar ett snett starkt skott i grannkommunen
  const wide = Math.tan(angle) * 4 * Math.min(h, 6) * (Math.max(h, 6) / 6) ** .4, fall = lerp(1, FLY.fall, strong);
  return { T, strong, g, vy, vx: wide / T / (1 + fall), drag: R * g / vy / vy, fall };
}
// Var ett perfekt tajmat skott är någonstans. u är 0 i starten, 1 i toppen och sedan på väg ner. x räknas från slangbellan och y i meter
function pathOf(angle) {
  const h = power * judge(1, angle, .5, 0).aim, f = flightOf(h, angle), F = f.T * f.fall, d = 1 / 240, ys = [0];
  for (let v = f.vy, y = 0; v > 0;) { v -= (f.g + f.drag * v * v) * d; y += v * d; ys.push(y) }
  const jerk = Math.max(0, 6 * (h - f.g * F * F / 2) / F ** 3);
  return u => { const t = (u - 1) * F; return u <= 1 ? [f.vx * f.T * u, ys[Math.round((ys.length - 1) * u)]] : [f.vx * (f.T + t), h - f.g * t * t / 2 - (f.strong ? jerk * t ** 3 / 6 : 0)] };
}

function launch() {
  const { fall, ...f } = flightOf(shot.height, shot.angle), strong = f.strong;
  Object.assign(P, { x: 0, y: REST, jerk: 0, falling: 0, sx: 0, ax: 0, ay: 0, bounced: false, seen: false, rocket: GEAR.rocket, fuel: GEAR.rocket ? fuelFor(power) : 0 }, f);
  off = lerp(20, 10, strong);
  if (strong) { shake = Math.max(shake, .6 + strong); SOUND.boom(strong) }
  Object.assign(RK, { a: 0, heat: 0, fire: 0, told: false });
  mode = 'fly'; wobble = 1;
  if (CR.kind) startCruise();
  if (shot.hit) { say('BULLSEYE!', 0, REST + 4.6, '#ffc933'); puff(0, REST, 22, ['#ffc933', '#fff', '#ff7b2e'], 11) }
  else puff(0, REST, 5, ['#fff'], 4);
}

function toSling() { mode = 'ready'; P.x = P.stuck = 0; P.y = REST; fillSky(); hud() }

function land() {
  mode = 'land'; P.t = 0;
  payday();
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
    if (k == 1) shot.dive ? startDive() : launch();
  } else if (mode == 'dive') stepDive(dt);
  else if (cruising()) stepCruise(dt);
  else if (mode == 'fly') {
    // Luftmotståndet bromsar bara på väg upp. Ner börjar det mjukt och drar sedan på mer och mer. Små delsteg gör höjden exakt
    const y0 = P.y;
    for (let i = 0; i < 4; i++) {
      const d = dt / 4, up = P.vy > 0;
      if (!up && !P.falling && P.strong) { const F = P.T * lerp(1, FLY.fall, P.strong); P.jerk = Math.max(0, 6 * (P.y - P.g * F * F / 2) / F ** 3) }
      // Gasar man på väg ner får raketen bollen att falla långsammare i stället för att dra på
      if (up) P.falling = 0; else P.falling = P.ay ? Math.max(.001, P.falling - 3 * d) : P.falling + d;
      const a = () => P.g + (up ? P.drag * P.vy * P.vy : P.jerk * P.falling) - P.ay;
      P.vy -= a() * d / 2; P.x += (P.vx + P.sx) * d; P.sx += P.ax * d; P.sx *= 1 - ROCKET.slow * d; P.y += P.vy * d; P.vy -= a() * d / 2;
    }
    touchSky(y0);
    P.top = Math.max(P.top, P.y - REST);
    if (!P.passed && best() > 0 && P.top > best()) { P.passed = true; say('New best!', P.x, P.y + 2.2, '#fff'); SOUND.best() }
    if (P.y <= BALL && P.vy < 0) {
      P.bounced = true; P.sx *= .4; P.ax = P.ay = 0;
      P.y = BALL; SOUND.land(-P.vy); puff(P.x, .1, 6, ['#c8e6a0', '#fff'], 4);
      if (P.strong && P.vy < -20) { shake = Math.min(1.4, -P.vy / 60); puff(P.x, .2, 18, ['#c8e6a0', '#fff', '#b98a55'], 9) }
      if (P.vy < -5) { P.vy = Math.min(5, P.vy * -.3); P.vx *= .5; P.g = GRAV; P.strong = 0; P.drag = P.jerk = 0 } else land();
    }
  }
  skyAge += dt;
  if (!cruising()) stepRocket(dt);
  stepKid(dt);
  stepTurn(dt);
  stepGnome(dt);
  stepCamera(dt);
}
