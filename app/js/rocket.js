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
const fuelFor = m => ROCKET.fuel * riseTime(m) / riseTime(100);
function rocketOn(x, id = 0) { if (canFire()) { held = { id, x }; buzz(10) } }
const ballX = () => innerWidth / 2 + (P.x - camX) * PX * scale * zoom;

function stepRocket(dt) {
  P.ax = P.ay = 0;
  if (held && !canFire()) held = null;
  if (held) {
    const goal = clamp((held.x - ballX()) / (innerWidth * .38), -1, 1) * ROCKET.turn * Math.PI / 180;
    RK.a += (goal - RK.a) * Math.min(1, dt * 16);
    const f = ROCKET.force * P.g * lerp(1, ROCKET.weak, RK.heat);
    P.ax = -Math.sin(RK.a) * f * ROCKET.side; P.ay = Math.cos(RK.a) * f;
    P.fuel = Math.max(0, P.fuel - dt * lerp(1, ROCKET.thirst, RK.heat)); RK.heat = Math.min(1, RK.heat + dt / ROCKET.heat); RK.fire = lerp(1, .35, RK.heat);
    for (let i = 0; i < 2; i++) { const s = RK.a + (Math.random() - .5) * .5, v = 9 + Math.random() * 9; bits.push({ x: P.x + Math.sin(RK.a) * 1.5, y: P.y - Math.cos(RK.a) * 1.5, vx: P.sx + Math.sin(s) * v, vy: P.vy * .6 - Math.cos(s) * v, r: .1 + Math.random() * .2, t: 0, l: .2 + Math.random() * .3, col: RK.heat > .8 ? ['#8d8a99', '#ff7b2e'][i] : ['#ffc933', '#ff7b2e'][i] }) }
    if (RK.heat >= 1 && !RK.told) { RK.told = true; say('Too hot!', P.x, P.y + 4.4, '#ff9d8a', 22, .9); SOUND.hot(); buzz([30, 30, 30]) }
  } else { RK.heat = Math.max(0, RK.heat - dt / ROCKET.cool); if (RK.heat < .3) RK.told = false; RK.fire = Math.max(0, RK.fire - dt * 9) }
  SOUND.roar(held ? RK.fire : 0);
}

function drawRocket() {
  if (mode != 'fly' || !P.rocket) return;
  const z = .4 + .6 / zoom, hot = RK.heat;
  at(P.x, P.y, () => {
    c.save(); c.scale(z, z); c.rotate(-RK.a + (hot > .6 && RK.fire && !calm ? Math.sin(time * 90) * .12 : 0)); // raketen pekar in mot bollens mitt
    if (RK.fire > .05) {
      const l = (30 + (calm ? 0 : Math.sin(time * 70) * 5)) * RK.fire;
      Q('#ff7b2e', [-7, 27], [0, 29 + l], [7, 27]); Q('#ffc933', [-4, 27], [0, 28 + l * .6], [4, 27]);
    }
    Q('#93a0b2', [-5, 22], [5, 22], [8, 29], [-8, 29]); // munstycket
    B('#fffdf6', -7, 9, 14, 14, 4); B(`rgb(${lerp(201, 255, hot) | 0},${lerp(53, 140, hot) | 0},${lerp(44, 40, hot) | 0})`, -7, 17, 14, 6, 2); // bandet glöder när den är varm
    c.restore();
    // Bränslet överst och värmen under, ovanför bollen så att lågan inte skymmer dem
    const y = -44 * z, w = 50, max = fuelFor(power); B('#23233f', -w / 2 - 4, y - 7, w + 8, 20, 7);
    if (P.fuel > 0) B('#ffc933', -w / 2, y - 3, Math.max(6, w * P.fuel / max), 6, 3);
    if (hot > .04) B(hot > .7 ? '#ff5a45' : '#ff9d8a', -w / 2, y + 5, Math.max(4, w * hot), 4, 2);
  });
}
