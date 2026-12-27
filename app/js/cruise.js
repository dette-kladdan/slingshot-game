// Provflygningen (fuskmenyn): farten är bränslet. Skottet ger startfart, farten sjunker hela tiden, och det man träffar håller en uppe.
// Två farter: höjden och molnen rusar i P.vy, men ringar och fåglar kommer emot en i tempo(), så att man alltid hinner se dem
const CRUISE = {
  slow: 38, fast: 62,      // startfarten är slow plus fast gånger hur bra skottet var
  drain: 5, air: .05, tired: .13, sloppy: .9, // farten som försvinner per sekund: alltid, per fartenhet, och lite mer för varje sekund man har flugit. Efter ett dåligt skott tröttnar han upp till sloppy gånger fortare
  ring: 6, combo: .6, comboMax: 8, ringR: 2.3, // farten en ring ger, extra per ring i rad, och hur nära mitten man måste vara
  bird: .3, birdMin: 5, birdR: 1.45, // så stor del av farten en fågel tar
  wind: 15, windR: 2.1,    // farten per sekund i en uppvind, och hur bred den är åt varje håll
  tempo: 12, more: 8, later: .05, laterMax: 4, surge: 8, // hur fort saker kommer emot en: grunden, extra i hög fart, senare i flygningen, och ryck när man träffar
  gap: 17, gapMin: 12.5, hard: 60, // enheter mellan ringarna i början, som tätast, och sekunder tills det är som svårast
  side: 8,                 // hur långt åt sidan man kan åka
  fuel: 2, refill: .42, push: 15, // raketens tank i sekunder, vad en ring fyller på, och hur mycket fart gasen ger per sekund
  turn: 32, grip: 1.8, empty: .45, // raketstyrningen: kraften i sidled, hur snabbt den klingar av, och vad som är kvar av styrningen med tom tank
  stick: 58, stickV: 13, stickGrip: 9, dead: .14, // joysticken: radien, högsta farten i sidled, hur snabbt han svarar, och dödläget i mitten
  brake: 13, slowmo: .5,   // full broms: farten den kostar per sekund, och hur mycket långsammare allt kommer emot en
  fall: 2.8,               // sekunder ner till marken
};
const CR = { kind: '', rows: [], t: 0, combo: 0, rings: 0, seen: 0, surge: 0, brake: 0, gas: 0, steer: 0, falling: false, g: 0, px: 0, next: 0, n: 0, hurt: 0, pace: 0, sag: 1 }; // kind är '' (av), 'rocket' eller 'stick'
const cruising = () => !!CR.kind && mode == 'fly';

function clearCruise() { Object.assign(CR, { t: 0, combo: 0, rings: 0, seen: 0, surge: 0, brake: 0, gas: 0, steer: 0, falling: false, px: 0, next: 46, n: 0, hurt: 0, pace: 0 }); CR.rows.length = 0 }
function startCruise() {
  clearCruise();
  const q = clamp(shot.height / power, 0, 1.4);
  Object.assign(P, { vy: CRUISE.slow + CRUISE.fast * q, vx: 0, sx: Math.tan(shot.angle) * 14, strong: 1, drag: 0, fuel: CRUISE.fuel, rocket: true });
  CR.surge = 1; shake = 1.2; CR.sag = 1 + CRUISE.sloppy * Math.max(0, 1 - q);
}

// Lägger ut nästa bit av banan. px är där förra ringen satt, så att nästa alltid går att nå. d är avståndet framför nissen
function addRow() {
  const r = Math.random, hard = Math.min(1, CR.t / CRUISE.hard), gap = lerp(CRUISE.gap, CRUISE.gapMin, hard), put = (kind, x, d, more) => CR.rows.push({ kind, x, d, n: CR.n++, got: 0, ...more }), d = CR.next;
  const lim = CRUISE.side - 1.8, jump = (2 + r() * 3.6) * (r() < .5 ? -1 : 1), x = Math.abs(CR.px + jump) < lim ? CR.px + jump : CR.px - jump, i = CR.seen++;
  if (i % 9 == 5) { // en uppvind som slingrar sig, med mynt i mitten
    const len = 46, o = { len, sway: 1.5 + r() * 1.5, turn: r() * 6 }; o.x0 = clamp(x, -4.5, 4.5); put('wind', o.x0, d, o);
    const w = CR.rows.at(-1); for (let k = 0; k < 6; k++) put('coin', windX(w, 5 + k * 7), d + 5 + k * 7);
    CR.px = windX(w, len); CR.next += len + gap; return;
  }
  // Fåglar hänger still. Först bredvid vägen till ringen, sedan mer och mer mitt i den
  const mid = (CR.px + x) / 2;
  if (i > 1 && r() < .4 + .45 * hard) { const off = lerp(2.8, .3, hard * r()) * (r() < .5 ? -1 : 1); put('bird', clamp(mid + off, -lim, lim), d - gap / 2); if (r() < hard * .8) { const s = mid + off > 0 ? -1 : 1; put('bird', clamp(mid + off + s * (5 + r() * 2), -CRUISE.side + 1, CRUISE.side - 1), d - gap / 2 + 1) } }
  else if (i) for (let k = 1; k < 4; k++) put('coin', lerp(CR.px, x, k / 4), d - gap * (1 - k / 4));
  put('ring', x, d); CR.px = x; CR.next += gap;
}
const windX = (o, u) => o.x0 + Math.sin(u * .11 + o.turn) * o.sway - Math.sin(o.turn) * o.sway;

function pace() {
  const v = P.vy, k = CRUISE.tempo;
  return (v < k ? v : k + CRUISE.more * (1 - Math.exp((k - v) / 45)) + Math.min(CRUISE.laterMax, CR.t * CRUISE.later) + CR.surge * CRUISE.surge) * (1 - CRUISE.slowmo * CR.brake);
}

function stickOn(x, y, id = 0) { if (cruising() && !CR.falling) { held = { id, x, y, x0: x, y0: y }; buzz(8) } }
// Joysticken: i sidled styr, neråt bromsar och uppåt gasar. Mitten följer med om tummen drar längre än radien, så att det går fort att vända
function readStick() {
  const R = CRUISE.stick, dx = held.x - held.x0, dy = held.y - held.y0, l = Math.hypot(dx, dy); if (l > R) { held.x0 += dx * (1 - R / l); held.y0 += dy * (1 - R / l) }
  const f = v => { const a = Math.abs(v) / R; return a < CRUISE.dead ? 0 : Math.sign(v) * Math.min(1, (a - CRUISE.dead) / (.9 - CRUISE.dead)) }, y = f(held.y - held.y0);
  return { x: f(held.x - held.x0), brake: Math.max(0, y), gas: y < -.3 };
}

function steerCruise(dt) {
  if (CR.falling) held = null;
  let gas = false, brake = 0; CR.steer = 0;
  if (CR.kind == 'stick') {
    const s = held ? readStick() : { x: 0, brake: 0, gas: false }; gas = s.gas; brake = s.brake; CR.steer = s.x;
    P.sx += (s.x * CRUISE.stickV - P.sx) * Math.min(1, dt * CRUISE.stickGrip); RK.a += (-s.x * .9 - RK.a) * Math.min(1, dt * 14);
  } else {
    P.sx *= 1 - CRUISE.grip * dt;
    if (held) { // precis som den vanliga raketen: den sitter där tummen är och skjuter åt andra hållet
      RK.a += (clamp((held.x - ballX()) / (innerWidth * .38), -1, 1) * ROCKET.turn * Math.PI / 180 - RK.a) * Math.min(1, dt * 16); gas = true;
      CR.steer = -Math.sin(RK.a); P.sx += CR.steer * CRUISE.turn * (P.fuel > 0 ? lerp(1, .6, RK.heat) : CRUISE.empty) * dt;
    }
  }
  gas = gas && P.fuel > 0; CR.gas = gas; CR.brake += (brake - CR.brake) * Math.min(1, dt * 12);
  if (gas) {
    P.vy += CRUISE.push * (CR.kind == 'stick' ? 1 : Math.cos(RK.a)) * lerp(1, ROCKET.weak, RK.heat) * dt;
    P.fuel = Math.max(0, P.fuel - dt * lerp(1, ROCKET.thirst, RK.heat)); RK.heat = Math.min(1, RK.heat + dt / GEAR.heat);
    if (RK.heat >= 1 && !RK.told) { RK.told = true; say('Too hot!', P.x, P.y + 4.4, '#ff9d8a', 22, .9); SOUND.hot(); buzz([30, 30, 30]) }
  } else { RK.heat = Math.max(0, RK.heat - dt / GEAR.cool); if (RK.heat < .3) RK.told = false }
  RK.fire = gas ? lerp(1, .35, RK.heat) : Math.abs(CR.steer) * .32;
  if (RK.fire > .1 && !calm) { const s = RK.a + (Math.random() - .5) * .5, v = 9 + Math.random() * 9; bits.push({ x: P.x + Math.sin(RK.a) * 1.4, y: P.y - Math.cos(RK.a) * 1.4, vx: P.sx + Math.sin(s) * v, vy: P.vy * .6 - Math.cos(s) * v, r: .1 + Math.random() * .2 * RK.fire, t: 0, l: .2 + Math.random() * .25, col: Math.random() < .5 ? '#ffc933' : '#ff7b2e' }) }
  SOUND.roar(RK.fire);
}

function stepCruise(dt) {
  steerCruise(dt);
  P.x += P.sx * dt; if (Math.abs(P.x) > CRUISE.side) { P.x = Math.sign(P.x) * CRUISE.side; P.sx *= -.3 }
  CR.surge *= Math.exp(-dt * 2.6); CR.hurt = Math.max(0, CR.hurt - dt);
  if (CR.falling) {
    P.vy -= CR.g * dt; P.y += P.vy * dt; for (const o of CR.rows) o.d -= P.vy * dt;
    if (P.y <= BALL) { P.y = BALL; P.sx = 0; P.bounced = true; SOUND.land(30); SOUND.boom(1); shake = 1.3; puff(P.x, .2, 24, ['#c8e6a0', '#fff', '#b98a55'], 10); land() }
    return;
  }
  CR.t += dt;
  P.vy -= (CRUISE.drain + CRUISE.air * P.vy + CRUISE.tired * CR.t * CR.sag + CRUISE.brake * CR.brake) * dt;
  if (P.vy <= 0) { CR.falling = true; P.vy = 0; CR.combo = 0; CR.g = Math.max(12, 2 * P.y / CRUISE.fall ** 2); return }
  P.y += P.vy * dt; P.top = Math.max(P.top, P.y - REST);
  if (!P.passed && best() > 0 && P.top > best()) { P.passed = true; say('New best!', P.x, P.y + 2.2, '#fff'); SOUND.best() }
  const v = CR.pace = pace(); CR.next -= v * dt; while (CR.next < 58) addRow();
  let blow = false;
  for (const o of CR.rows) {
    const d0 = o.d; o.d -= v * dt; if (o.got) continue;
    const dx = Math.abs(o.x - P.x), near = Math.hypot(dx, clamp(0, o.d, d0));
    if (o.kind == 'ring') { if (d0 > 0 && o.d <= 0) dx < CRUISE.ringR ? hitRing(o) : (CR.combo = 0, o.miss = 1) }
    else if (o.kind == 'coin') { if (near < AIR.coin + .2) { o.got = 1; caught++; const n = 1 + Math.floor((P.y - REST) / PAY.coin / 10); loot += n; earn(n); puff(P.x, P.y, 4, ['#ffc933', '#fff3b8'], 5); SOUND.coin(caught % 15 + 1); hud() } }
    else if (o.kind == 'bird') { if (near < CRUISE.birdR && !CR.hurt) hitBird(o) }
    else if (o.d < 0 && o.d > -o.len && Math.abs(windX(o, -o.d) - P.x) < CRUISE.windR) { blow = true; if (!o.told) { o.told = 1; say('Updraft!', P.x, P.y + 4, '#d9f8ff', 26); SOUND.updraft(); buzz(20) } }
  }
  if (blow) { P.vy += (CRUISE.wind + CRUISE.drain) * dt; CR.surge = Math.max(CR.surge, .55) }
  for (let i = CR.rows.length; i--;) { const o = CR.rows[i]; if (o.d < -30 - (o.len || 0)) CR.rows.splice(i, 1) }
}
function hitRing(o) {
  o.got = 1; CR.combo++; CR.rings++; const k = Math.min(CR.combo - 1, CRUISE.comboMax);
  P.vy += CRUISE.ring + CRUISE.combo * k; P.fuel = Math.min(CRUISE.fuel, P.fuel + CRUISE.refill); CR.surge = Math.min(1.1, CR.surge + .55 + k * .04); if (!calm) shake = Math.max(shake, .25);
  puff(P.x, P.y, 14, ['#ffc933', '#fff', '#ffe07a'], 12); SOUND.ring(CR.combo); buzz(20); if (CR.combo > 1) say(CR.combo + ' in a row!', P.x, P.y + 3.6, '#ffc933', 20 + k, .7);
}
function hitBird(o) {
  o.got = 1; CR.hurt = .7; CR.combo = 0; CR.surge = 0; P.vy = Math.max(3, P.vy * (1 - CRUISE.bird) - CRUISE.birdMin); P.sx = (P.x < o.x ? -1 : 1) * 7; P.flip = FLIP; shake = 1;
  puff(P.x, P.y, 16, ['#23233f', '#fff', '#5b83d6'], 9); say('Ouch!', P.x, P.y + 3.4, '#ff9d8a', 28, .8); SOUND.bird(); buzz([40, 30, 40]);
}

// Halva ringen ritas bakom nissen och halva framför, så att han åker igenom den
function halfRing(o, front) {
  const t = Math.max(0, -o.d) / 9, z = o.got ? 1 + t * .7 : 1; if (t > 1) return;
  at(o.x, P.y + o.d, () => {
    c.globalAlpha = (o.got ? 1 - t : o.miss ? .35 : 1); c.scale(z, z);
    const arc = (col, w, y = 0) => { c.beginPath(); c.ellipse(0, y, 46, 15, 0, front ? 0 : Math.PI, front ? Math.PI : 2 * Math.PI); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.stroke() };
    arc(INK, 12.5); arc(front ? '#ffc933' : '#d18a10', 9); arc(front ? '#fff3b8' : '#f0a01e', 2.6, front ? -1.6 : 1);
  });
  c.globalAlpha = 1;
}
function drawBird(o) {
  if (o.got) return;
  const f = calm ? 0 : Math.sin(time * 13 + o.n) * 9, s = o.x > 0 ? -1 : 1;
  at(o.x, P.y + o.d + (calm ? 0 : Math.sin(time * 3 + o.n) * .12), () => {
    c.scale(s * 1.45, 1.45); c.globalAlpha = .28; E(0, 0, 25, 25, '#e8473d'); c.globalAlpha = 1; // rött sken: akta dig
    outlined(() => { D('#34345c', 'M-9-2L-25-6Q-27 0-23 4L-9 4Z'); D(lin(0, -9, 0, 10, '#4a4a78', '#23233f'), 'M-13 0Q-8-10 3-9Q8-14 14-10Q19-8 18-3Q16 10 2 10Q-9 9-13 0Z'); D('#fffdf6', 'M-5 5Q2 0 9 3Q6 9 1 8.6Q-3 8-5 5Z'); D('#ff9d3a', 'M17-8L27-3L17-1Z'); D('#5b83d6', `M-8-1Q-9 ${-5 - f}-3 ${-10 - f}Q4 ${-8 - f * .8} 7-1Q0 3-8-1Z`) }, 1.5);
    E(12.6, -5.6, 2.6, 2.6, '#fff'); E(13.4, -5.2, 1.2, 1.2, INK); L(INK, 1.8, [9.6, -9.6], [15.4, -7.4]);
  });
}
function drawWind(o) {
  const w = CRUISE.windR * PX, pts = []; for (let u = 0; u <= o.len; u += 2) { const y = H - (P.y + o.d + u - cam) * PX; pts.push([W / 2 + (windX(o, u) - camX) * PX, y, u]) }
  if (pts[0][1] < -20 || pts.at(-1)[1] > H + 20) return;
  const band = (k, col) => { c.fillStyle = col; c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x - w * k, y) : c.moveTo(x - w * k, y)); [...pts].reverse().forEach(([x, y]) => c.lineTo(x + w * k, y)); c.fill() };
  band(1, '#ffffff33'); band(.62, '#ffffff33');
  for (const s of [-1, 1]) L('#ffffffaa', 2.5, ...pts.map(([x, y]) => [x + s * w, y]));
  for (let i = 0; i < 9; i++) { const u = wrap(i * o.len / 9 + (calm ? 0 : time * 26), o.len), x = W / 2 + (windX(o, u) - camX) * PX + (i % 3 - 1) * w * .5, y = H - (P.y + o.d + u - cam) * PX; DL('#ffffff', 4, `M${x - 7} ${y + 6}L${x} ${y - 2}L${x + 7} ${y + 6}`) }
}
function drawCruise(front) {
  if (!cruising()) return;
  const lo = cam - 4 - P.y, hi = cam + H / PX + 4 - P.y, on = o => o.d > lo && o.d < hi;
  if (front) { for (const o of CR.rows) if (o.kind == 'ring' && on(o)) halfRing(o, true); return }
  for (const o of CR.rows) if (o.kind == 'wind') drawWind(o);
  for (const o of CR.rows) if (o.kind == 'ring' && on(o)) halfRing(o, false); else if (o.kind == 'bird' && on(o)) drawBird(o); else if (o.kind == 'coin' && !o.got && on(o)) at(o.x, P.y + o.d, () => drawCoin(o.d));
}

// Fartmätaren under höjden, och joysticken där tummen är
let speedNow = '';
function drawCruiseHud() {
  const on = cruising() && !CR.falling, t = on ? Math.round(P.vy * 3.6) + ' km/h' : '';
  if (t != speedNow) { speedNow = t; $('speed').hidden = !on; $('info').hidden = on; $('speed-n').textContent = t; $('speed-k').style.width = clamp(P.vy / 110, .04, 1) * 100 + '%'; $('speed').className = P.vy < 18 ? 'low' : '' }
  if (!on || CR.kind != 'stick' || !held) return;
  const k = 1 / scale, x = held.x0 * k, y = held.y0 * k, R = CRUISE.stick * k, b = CR.brake > .1, g = CR.gas;
  c.globalAlpha = .4; E(x, y, R + 10, R + 10, INK); c.globalAlpha = 1; c.lineWidth = 3; c.strokeStyle = '#ffffffaa'; c.beginPath(); c.arc(x, y, R + 10, 0, 7); c.stroke();
  DL(g ? '#ffc933' : '#ffffffbb', 4, `M${x - 7} ${y - R + 7}L${x} ${y - R}L${x + 7} ${y - R + 7}`); DL(b ? '#ff7a6b' : '#ffffffbb', 4, `M${x - 8} ${y + R - 3}L${x + 8} ${y + R - 3}`);
  E(held.x * k, held.y * k, 27, 27, INK); E(held.x * k, held.y * k, 24, 24, b ? '#e8473d' : g ? '#ff9d3a' : '#ffc933'); E(held.x * k - 5, held.y * k - 8, 9, 6, '#ffffff66');
}
