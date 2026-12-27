// Raketen: sitter på undersidan av bollen och glider runt dit tummen är. Så länge man håller in gasar den, och bollen skjuts åt andra hållet
const ROCKET = {
  fuel: 1.2,     // sekunder med gas på ett skott på 100 m. Högre skott tar längre tid och får mer
  force: 4.5,    // kraften, i antal gånger tyngdkraften i skottet
  side: .55,     // så stor del av kraften som verkar i sidled
  heat: .5,      // sekunder med gas tills den är glödhet
  cool: .5,      // sekunder tills den har svalnat igen
  weak: .25,     // så stor del av kraften som är kvar när den är glödhet
  thirst: 3,     // och så många gånger mer bränsle den drar då. Därför lönar det sig att dutta
  turn: 78,      // så många grader åt sidan raketen kan glida, från rakt under bollen
  slow: .5,      // hur snabbt farten i sidled klingar av
};
let held = null; // tummen som ligger på skärmen: { id, x }
const RK = { a: 0, heat: 0, fire: 0, told: false }; // vinkel från rakt ner (plus är höger), värme och hur mycket det sprutar

const canFire = () => mode == 'fly' && !P.bounced && P.fuel > 0;
const fuelFor = m => GEAR.fuel * riseTime(m) / riseTime(100);
function rocketOn(x, id = 0) { if (canFire()) { held = { id, x }; buzz(10) } }
const ballX = () => innerWidth / 2 + (P.x - camX) * PX * scale * zoom;

function stepRocket(dt) {
  P.ax = P.ay = 0;
  if (held && !canFire()) held = null;
  if (held) {
    const goal = clamp((held.x - ballX()) / (innerWidth * .38), -1, 1) * ROCKET.turn * Math.PI / 180;
    RK.a += (goal - RK.a) * Math.min(1, dt * 16);
    const f = GEAR.force * P.g * lerp(1, ROCKET.weak, RK.heat);
    P.ax = -Math.sin(RK.a) * f * ROCKET.side; P.ay = Math.cos(RK.a) * f;
    P.fuel = Math.max(0, P.fuel - dt * lerp(1, ROCKET.thirst, RK.heat)); RK.heat = Math.min(1, RK.heat + dt / GEAR.heat); RK.fire = lerp(1, .35, RK.heat);
    for (let i = 0; i < 2; i++) { const s = RK.a + (Math.random() - .5) * .5, v = 9 + Math.random() * 9; bits.push({ x: P.x + Math.sin(RK.a) * 2.1, y: P.y - Math.cos(RK.a) * 2.1, vx: P.sx + Math.sin(s) * v, vy: P.vy * .6 - Math.cos(s) * v, r: .1 + Math.random() * .2, t: 0, l: .2 + Math.random() * .3, col: RK.heat > .8 ? ['#8d8a99', '#ff7b2e'][i] : ['#ffc933', '#ff7b2e'][i] }) }
    if (RK.heat >= 1 && !RK.told) { RK.told = true; say('Too hot!', P.x, P.y + 4.4, '#ff9d8a', 22, .9); SOUND.hot(); buzz([30, 30, 30]) }
  } else { RK.heat = Math.max(0, RK.heat - dt / GEAR.cool); if (RK.heat < .3) RK.told = false; RK.fire = Math.max(0, RK.fire - dt * 9) }
  SOUND.roar(held ? RK.fire : 0);
}

// Kastrullen som nissen sitter i när han har raket. Munstycket sitter på en räls runt den runda botten och glider dit tummen är.
// Måtten är desamma som nissens. PAN.y är mitten på den runda botten
const PAN = { y: 4, r: 18 };
function nozzle(a) {
  const hot = RK.heat, on = mode == 'fly' && RK.fire > .05;
  c.save(); c.translate(0, PAN.y); c.rotate(-a + (hot > .6 && on && !calm ? Math.sin(time * 90) * .06 : 0));
  if (on) {
    const l = (34 + (calm ? 0 : Math.sin(time * 70) * 5 + Math.sin(time * 43) * 3)) * RK.fire;
    c.fillStyle = rad(0, 38, 34, '#ffb13d88', '#ffb13d00'); c.fillRect(-34, 4, 68, 68);
    D(lin(0, 28, 0, 30 + l, '#ffc933', '#ff7b2e', '#e8473d'), `M-7 27Q-10 ${32 + l * .4} 0 ${32 + l}Q10 ${32 + l * .4} 7 27Z`); D('#fff6d8', `M-3.6 27Q-5 ${30 + l * .25} 0 ${31 + l * .55}Q5 ${30 + l * .25} 3.6 27Z`);
  }
  outlined(() => {
    D(lin(9, 0, -9, 0, '#c3cad9', '#93a0b2', '#6c7890'), 'M-5 21L5 21Q5.6 25 9 29.5Q0 32.4-9 29.5Q-5.6 25-5 21Z');
    B(lin(9, 0, -9, 0, '#f0564a', '#d8392f', '#a92a23'), -8, 15.5, 16, 7.5, 2.4);
  }, 1.3);
  if (hot > .05) { c.globalAlpha = hot; D('#ff9d3a', 'M-5 22L5 22Q5.6 25 8.4 29Q0 31.6-8.4 29Q-5.6 25-5 22Z'); c.globalAlpha = 1 } // glöder när den är varm
  for (const x of [-4.6, 4.6]) E(x, 19.2, 1.3, 1.3, '#ffe07a');
  c.restore();
}
// Ritar f sittande i kastrullen. a är munstyckets vinkel
let seated = false;
function inPan(a, f) {
  const { y, r } = PAN, bowl = `M${-r} ${y}A${r} ${r} 0 0 0 ${r} ${y}Q0 ${y + 6} ${-r} ${y}Z`;
  outlined(() => { L('#5a3322', 5.4, [r - 1, y + 2], [r + 17, y - 5]); L('#93a0b2', 4, [r - 2, y + 2.4], [r + 4, y - .1]) }, 1.3); L('#a8683c', 1.5, [r + 6, y - 2.2], [r + 16, y - 6]); E(r + 15.4, y - 4.6, 1, 1, INK); // skaftet
  outlined(() => E(0, y, r, 5, '#dfe6f2'), 1.4); E(0, y + .6, r - 2.4, 3.6, '#2b3a63');
  seated = true; f(); seated = false;
  nozzle(a);
  outlined(() => D(rad(7, y + 4, 27, '#8fbdf5', '#3f7fd9', '#2a56a0'), bowl), 1.4);
  DL('#fffdf6', 3, `M${-r} ${y}Q0 ${y + 6} ${r} ${y}`);
  const k = r - 3.2; DL('#1f4583', 2.6, `M${-k} ${y + 5}A${k} ${k} 0 0 0 ${k} ${y + 5}`); DL('#c3cad9', 1.3, `M${-k} ${y + 4.6}A${k} ${k} 0 0 0 ${k} ${y + 4.6}`); // rälsen
  DL('#ffffffb0', 2, `M${r - 6} ${y + 5.4}Q${r - 7} ${y + 9} ${r - 10} ${y + 11}`);
  for (const [px, py] of [[-9, 7], [-3, 10], [3, 7.4]]) E(px, y + py - 1, 1.1, 1.1, '#ffffffa0');
}
// Nissen som han ser ut just nu: i kastrull om han har raket, annars som han är
const rider = (f, a = 0) => GEAR.rocket ? inPan(a, () => outlined(f, 1.4)) : outlined(f, 1.4);
