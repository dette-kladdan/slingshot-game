// Skottet neråt: drar man bandet uppåt skjuts nissen ner i backen. Än så länge blir det bara ett duns och en grop
const DIVE = {
  y: -.9,       // var på stigen han slår ner, i enheter. Lite närmare oss än slangbellan
  speed: 34,    // farten neråt, i enheter per sekund
  tug: .5,      // sekunder som tomten sliter innan nissen lossnar
};
const holes = []; // gropar som ligger kvar: { x, r }

let turn = 0; // 0 är rättvänd i slangbellan, 1 är upp och ner
function stepTurn(dt) { const up = mode == 'snap' ? shot.dive : mode == 'ready' && pull.y > .2; turn = mode == 'dive' || mode == 'land' ? 0 : clamp(turn + (up ? dt : -dt) * 7, 0, 1) }

function startDive() {
  Object.assign(P, { x: 0, y: REST, vx: Math.tan(shot.angle) * DIVE.speed, vy: -DIVE.speed, sx: 0, ax: 0, ay: 0, top: 0, strong: 0, bounced: true, rocket: false });
  mode = 'dive'; wobble = 1;
}
function stepDive(dt) {
  P.x += P.vx * dt; P.y += P.vy * dt;
  if (P.y > DIVE.y) return;
  const q = shot.pull * shot.aim * shot.timing;
  P.y = DIVE.y; P.stuck = .25 + .75 * q; shake = .5 + q;
  holes.push({ x: P.x, r: 15 + 11 * q }); if (holes.length > 6) holes.shift();
  puff(P.x, DIVE.y + .3, 10 + 16 * q | 0, ['#b98a55', '#e9c78c', '#7a5230', '#6cc065'], 7 + 8 * q);
  say(q > .9 ? 'THUD!' : 'Thud', P.x, 5.2, '#fff', 24 + 14 * q, 1.2); SOUND.thud(q); if (GEAR.rocket) SOUND.clang(); buzz(40 + 60 * q | 0);
  land();
}
// Tomten har dragit loss honom
function unstick() { P.stuck = 0; P.y = BALL; puff(P.x, DIVE.y + .4, 9, ['#b98a55', '#7a5230'], 7); SOUND.pop(); buzz(15) }

function drawHoles() {
  for (const h of holes) at(h.x, DIVE.y, () => {
    E(0, 0, h.r + 4, h.r * .4 + 3, '#a8763f'); E(0, -1.5, h.r + 3, h.r * .38 + 1.5, '#dcb478'); E(0, 0, h.r, h.r * .36, lin(0, -h.r * .36, 0, h.r * .36, '#2e1c14', '#6b432a'));
    for (let i = 0; i < 5; i++) { const a = hash(i + h.x) * 6.3; E(Math.cos(a) * (h.r + 5), Math.sin(a) * (h.r * .36 + 4), 2.6, 1.9, '#c0905a') }
  });
}
// Upp och ner i backen, med benen i vädret
function drawStuck() {
  const tug = G.job == 'tug' && !calm ? Math.sin(G.t * 42) : 0, deep = P.stuck * 3, wig = calm ? 0 : Math.sin(time * 15) * .13;
  at(P.x, DIVE.y, () => {
    c.save(); c.beginPath(); c.rect(-90, -160, 180, 162); c.clip();
    c.translate(tug * 2.5, (GEAR.rocket ? 3 : .6) * KID + deep * (1 - (G.job == 'tug' ? G.t / DIVE.tug * .6 : 0))); c.rotate(tug * .1 + wig); c.scale(KID, -KID * 1.25);
    rider(() => kid(.1, 'glad', 0, calm ? 0 : time * 24)); c.restore();
    const r = 17 + P.stuck * 9; D('#dcb478', `M${-r} 0Q${-r * .6} ${r * .26} 0 ${r * .3}T${r} 0Q${r * .9} ${r * .62} 0 ${r * .62}T${-r} 0Z`); D('#c0905a', `M${-r * .9} ${r * .3}Q0 ${r * .72} ${r * .9} ${r * .3}Q0 ${r * .9} ${-r * .9} ${r * .3}Z`);
  });
}
