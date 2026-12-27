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

const canFire = () => mode == 'fly' && !P.bounced && (CR.kind ? !CR.falling : P.fuel > 0);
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
    for (let i = 0; i < 2; i++) { const s = RK.a + (Math.random() - .5) * .5, v = 9 + Math.random() * 9; bits.push({ x: P.x + Math.sin(RK.a) * 1.4, y: P.y - Math.cos(RK.a) * 1.4, vx: P.sx + Math.sin(s) * v, vy: P.vy * .6 - Math.cos(s) * v, r: .1 + Math.random() * .2, t: 0, l: .2 + Math.random() * .3, col: RK.heat > .8 ? ['#8d8a99', '#ff7b2e'][i] : ['#ffc933', '#ff7b2e'][i] }) }
    if (RK.heat >= 1 && !RK.told) { RK.told = true; say('Too hot!', P.x, P.y + 4.4, '#ff9d8a', 22, .9); SOUND.hot(); buzz([30, 30, 30]) }
  } else { RK.heat = Math.max(0, RK.heat - dt / GEAR.cool); if (RK.heat < .3) RK.told = false; RK.fire = Math.max(0, RK.fire - dt * 9) }
  SOUND.roar(held ? RK.fire : 0);
}

// Kastrullen som nissen sitter i när han har raket. Under den sitter tre fasta utblås, och lågan flyttar sig mellan dem dit tummen är.
// Måtten är desamma som nissens. PAN.y är mitten på den runda botten, och jets är utblåsens vinklar från rakt ner
const PAN = { y: 4, r: 18, jets: [-.92, 0, .92] };
// Hur mycket det sprutar ur ett utblås (0 till 1) när raketen pekar åt a. Mitt emellan två brinner det i båda
function jetPower(jet, a) {
  const last = PAN.jets[2], v = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -last, last);
  return Math.max(0, 1 - Math.abs(v - jet) / last);
}
function jets(a) {
  const on = mode == 'fly' && RK.fire > .05, flick = calm ? 0 : Math.sin(time * 70) * 4 + Math.sin(time * 43) * 3;
  if (on) for (const jet of PAN.jets) {
    const k = jetPower(jet, a); if (k < .06) continue;
    const q = Math.sqrt(k), l = (30 + flick) * RK.fire * (.35 + .65 * q), w = 9 * (.45 + .55 * q);
    c.save(); c.translate(0, PAN.y); c.rotate(-jet); c.globalAlpha = q;
    c.fillStyle = rad(0, 36, 30, '#ffb13d77', '#ffb13d00'); c.fillRect(-30, 6, 60, 60); c.globalAlpha = 1;
    D(lin(0, 28, 0, 32 + l, '#ffc933', '#ff7b2e', '#e8473d'), `M${-w} 28Q${-w * 1.25} ${33 + l * .4} 0 ${33 + l}Q${w * 1.25} ${33 + l * .4} ${w} 28Z`); D('#fff6d8', `M${-w * .5} 28Q${-w * .7} ${31 + l * .25} 0 ${32 + l * .55}Q${w * .7} ${31 + l * .25} ${w * .5} 28Z`);
    c.restore();
  }
  for (const jet of [PAN.jets[0], PAN.jets[2], 0]) {
    c.save(); c.translate(0, PAN.y); c.rotate(-jet);
    outlined(() => {
      D(lin(10, 0, -10, 0, '#d3d9e6', '#93a0b2', '#667189'), 'M-5.5 20L5.5 20Q6 25.5 10.5 31Q0 34.6-10.5 31Q-6 25.5-5.5 20Z');
      B(lin(8, 0, -8, 0, '#f0564a', '#d8392f', '#a92a23'), -7.5, 16.5, 15, 6, 2);
    }, 1.3);
    E(0, 31, 8, 1.9, '#3a3a5e');
    const glow = RK.heat * (on ? .35 + .65 * jetPower(jet, a) : .8);
    if (glow > .05) { c.globalAlpha = Math.min(1, glow); D('#ff9d3a', 'M-4.8 23.5L4.8 23.5Q6 27 9.6 30.8Q0 34-9.6 30.8Q-6 27-4.8 23.5Z'); c.globalAlpha = 1 } // glöder när den är varm
    c.restore();
  }
}
// Ritar f sittande i kastrullen. a är åt vilket håll det sprutar, från rakt ner
let seated = false;
function inPan(a, f) {
  const { y, r } = PAN, bowl = `M${-r} ${y}A${r} ${r} 0 0 0 ${r} ${y}Q0 ${y + 6} ${-r} ${y}Z`;
  for (const d of [-1, 1]) { const ear = `M${d * (r - 1)} ${y + 2.4}Q${d * (r + 8)} ${y - 1.6} ${d * (r + 7.4)} ${y + 4}Q${d * (r + 6.6)} ${y + 8.4} ${d * (r - 2.4)} ${y + 8}`; ink = 1.3; DL('', 3.2, ear); ink = 0; DL(d > 0 ? '#6fa3e8' : '#2f62b4', 3.2, ear) } // två små öron
  outlined(() => E(0, y, r, 5, '#dfe6f2'), 1.4); E(0, y + .6, r - 2.4, 3.6, '#2b3a63');
  seated = true; f(); seated = false;
  jets(a);
  outlined(() => D(rad(7, y + 4, 27, '#8fbdf5', '#3f7fd9', '#2a56a0'), bowl), 1.4);
  DL('#fffdf6', 3, `M${-r} ${y}Q0 ${y + 6} ${r} ${y}`);
  DL('#ffffffb0', 2, `M${r - 6} ${y + 5.4}Q${r - 7} ${y + 9} ${r - 10} ${y + 11}`);
  for (const [px, py] of [[-9, 7], [-3, 10], [3, 7.4]]) E(px, y + py - 1, 1.1, 1.1, '#ffffffa0');
}
// Nissen som han ser ut just nu: i kastrull om han har raket, annars som han är
const rider = (f, a = 0) => GEAR.rocket ? inPan(a, () => outlined(f, 1.4)) : outlined(f, 1.4);
