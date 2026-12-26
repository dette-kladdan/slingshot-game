// Raketerna: en på var sida om bollen. Man duttar till vänster eller höger, och bollen puttas uppåt åt andra hållet
const ROCKET = {
  puffs: 4,       // antal duttar per skott
  gain: .08,      // en perfekt dutt ger så här stor del av slangbellans styrka i extra höjd
  worst: .25,     // så mycket av det ger en riktigt dåligt tajmad dutt
  best: .24,      // sekunder före toppen som räknas som perfekt
  early: 1.3,     // tidigare än så här före toppen är helt för tidigt
  grace: .1, late: .7, // sekunder efter toppen: fortfarande perfekt, och helt för sent
  side: 3.5, slow: .5, // farten i sidled av en kort dutt, och hur snabbt den klingar av
  push: 14, hold: .6,  // håller man kvar tummen fortsätter det blåsa i sidled, så här starkt och i högst så här många sekunder
};
let lastPuff = { side: 0, at: -9 }, held = null; // held = tummen som ligger kvar efter en dutt

// Sekunder kvar till toppen. Minus betyder att bollen redan faller
const toTop = () => P.vy > 0 ? P.vy / P.g : -P.falling;
function puffQuality(t = toTop()) {
  const miss = t >= 0 ? (t - ROCKET.best) / (ROCKET.early - ROCKET.best) : (-t - ROCKET.grace) / (ROCKET.late - ROCKET.grace);
  return 1 - (1 - ROCKET.worst) * clamp(miss, 0, 1) ** .7;
}
const canPuff = () => mode == 'fly' && !P.bounced && P.puffs > 0;

// Höjden kommer bara från själva dutten. Håller man kvar tummen svänger man mer, men kommer inte högre
function stepRocket(dt) {
  if (!held) return;
  if (mode != 'fly' || P.bounced || held.t >= ROCKET.hold) return held = null;
  held.t += dt; P.sx += held.dir * ROCKET.push * dt; lastPuff.at = time;
  if (Math.random() < .7) bits.push({ x: P.x - held.dir * .9, y: P.y - .3, vx: P.sx - held.dir * (7 + Math.random() * 5), vy: P.vy * .5 - Math.random() * 3, r: .1 + Math.random() * .15, t: 0, l: .25 + Math.random() * .25, col: Math.random() < .5 ? '#ffc933' : '#fff' });
}
function rocketTap(left, id = null) {
  if (!canPuff()) return;
  const t = toTop(), q = puffQuality(t), k = P.drag, dir = left ? 1 : -1;
  // Räkna ut hur högt bollen redan är på väg, lägg till duttens höjd och ge den farten som krävs. Då ger en dutt alltid det den ska
  const kvar = P.vy <= 0 ? 0 : k ? Math.log(1 + k * P.vy ** 2 / P.g) / 2 / k : P.vy ** 2 / 2 / P.g, r = kvar + power * ROCKET.gain * q;
  P.vy = k ? Math.sqrt(P.g / k * (Math.exp(2 * k * r) - 1)) : Math.sqrt(2 * P.g * r);
  P.falling = 0; P.sx += dir * ROCKET.side; P.puffs--; held = id === null ? null : { id, dir, t: 0 };
  lastPuff = { side: -dir, at: time, q };
  for (let i = 0; i < 8 + 14 * q; i++) bits.push({ x: P.x - dir * .8, y: P.y - .6, vx: P.sx * .3 - dir * (3 + Math.random() * 5), vy: P.vy * .4 - 4 - Math.random() * 9 * q, r: .12 + Math.random() * .22, t: 0, l: .3 + Math.random() * .45, col: ['#ffc933', '#ff7b2e', '#fff'][i % 3] });
  SOUND.puff(q); buzz(q == 1 ? [15, 20, 35] : 12);
  if (q == 1) { shake = Math.max(shake, .5); say('PERFECT!', P.x, P.y + 2.4, '#ffc933', 26, .8) }
  else say(t < 0 ? 'Too late' : q > .6 ? 'Good' : 'Too early', P.x, P.y + 2.2, '#fff', 19, .7);
}

// Ringen krymper mot bollen när toppen närmar sig och blir grön när det är dags. Prickarna är duttarna man har kvar
function drawRocket() {
  if (!canPuff() && !(mode == 'fly' && time - lastPuff.at < .3)) return;
  const t = toTop(), z = 1 / zoom;
  at(P.x, P.y, () => {
    for (const d of [-1, 1]) { // raketerna, med låga just efter en dutt
      if (lastPuff.side == d && time - lastPuff.at < .16) { Q('#ff7b2e', [d * 13, 9], [d * 27, 38], [d * 21, 7]); Q('#ffc933', [d * 14, 9], [d * 22, 27], [d * 20, 8]) }
      Q('#c9352c', [d * 13, -5], [d * 17, -12], [d * 21, -5]); B('#fffdf6', d > 0 ? 13 : -21, -5, 8, 13, 1); B('#c9352c', d > 0 ? 13 : -21, 4, 8, 4, 1);
    }
    if (!canPuff()) return;
    if (t < ROCKET.early && t > -ROCKET.late) {
      const now = t <= ROCKET.best && t >= -ROCKET.grace;
      c.globalAlpha = now ? 1 : .75; c.beginPath(); c.arc(0, 0, (28 + 44 * clamp((t - ROCKET.best) / (ROCKET.early - ROCKET.best), 0, 1)) * z, 0, 7);
      c.lineWidth = (now ? 6 : 3.5) * z; c.strokeStyle = now ? '#57d65a' : '#fff'; c.stroke(); c.globalAlpha = 1;
    }
    for (let i = 0; i < ROCKET.puffs; i++) { const x = (i - (ROCKET.puffs - 1) / 2) * 13 * z; E(x, 48 * z, 5.2 * z, 5.2 * z, '#23233f'); if (i < P.puffs) E(x, 48 * z, 3.6 * z, 3.6 * z, '#ffc933') }
  });
}
