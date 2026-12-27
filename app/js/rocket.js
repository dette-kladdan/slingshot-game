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

function drawRocket() {
  if (mode != 'fly' || !P.rocket) return;
  const z = .4 + .6 / zoom, hot = RK.heat;
  at(P.x, P.y, () => {
    c.save(); c.scale(z * KID, z * KID); c.rotate(-RK.a + (hot > .6 && RK.fire && !calm ? Math.sin(time * 90) * .1 : 0)); // raketen pekar in mot nissens mage
    if (RK.fire > .05) {
      const l = (34 + (calm ? 0 : Math.sin(time * 70) * 5 + Math.sin(time * 43) * 3)) * RK.fire;
      c.fillStyle = rad(0, 38, 34, '#ffb13d88', '#ffb13d00'); c.fillRect(-34, 4, 68, 68);
      D(lin(0, 30, 0, 32 + l, '#ffc933', '#ff7b2e', '#e8473d'), `M-7 31Q-10 ${34 + l * .4} 0 ${34 + l}Q10 ${34 + l * .4} 7 31Z`); D('#fff6d8', `M-3.6 31Q-5 ${32 + l * .25} 0 ${33 + l * .55}Q5 ${32 + l * .25} 3.6 31Z`);
    }
    outlined(() => {
      D('#a92a23', 'M-6 20L-12 29L-5 28Z'); D('#d8392f', 'M6 20L12 29L5 28Z');
      Q('#6c7890', [-4.5, 26], [4.5, 26], [6.5, 31.5], [-6.5, 31.5]);
      D(lin(7, 0, -7, 0, '#ffffff', '#fffdf6', '#c9cfdd'), 'M-6.5 13Q-7.5 21-5.5 27L5.5 27Q7.5 21 6.5 13Z');
      B(`rgb(${lerp(216, 255, hot) | 0},${lerp(57, 150, hot) | 0},${lerp(47, 40, hot) | 0})`, -7, 21.5, 14, 4.6, 1.5); // bandet glöder när den är varm
    }, 1.3);
    c.restore();
  });
}
