// Tomten: hämtar pappersbollen efter varje skott och laddar slangbellan. Sedan strosar han hem
const HOME = -6, RUN = 14, STROLL = 4, FEET = -.35, CARRY = 3.05;
const G = { x: HOME, job: 'home', w: 0, dir: 0, t: 0 };

// Går mot x och säger till när han är framme
function gnomeTo(x, speed, dt) {
  const d = x - G.x, s = speed * dt;
  G.dir = Math.sign(d); G.w += dt * speed * 1.7;
  if (Math.abs(d) <= s) { G.x = x; G.w = 0; return true }
  G.x += G.dir * s; return false;
}

function stepGnome(dt) {
  G.t += dt;
  const job = (j, dir = G.dir) => { G.job = j; G.t = 0; G.dir = dir };
  if (mode == 'land') {
    if (G.job == 'home' || G.job == 'back') { job('fetch'); G.run = Math.max(RUN, Math.abs(P.x - G.x) / .6) }
    if (G.job == 'fetch') { if (gnomeTo(P.x, G.run, dt)) { job('lift'); SOUND.pick() } }
    else if (G.job == 'lift') { P.y = lerp(BALL, FEET + CARRY, Math.min(1, G.t / .12)); if (G.t >= .12) { job('carry'); G.run = Math.max(RUN, Math.abs(G.x) / .6) } }
    else if (G.job == 'carry') { const there = gnomeTo(0, G.run, dt); P.x = G.x; if (there) job('load') }
    else if (G.job == 'load') { P.y = lerp(FEET + CARRY, REST + .3, Math.min(1, G.t / .1)); if (G.t >= .1) { SOUND.load(); toSling() } }
    P.a = G.job == 'fetch' ? P.a : 0;
    return;
  }
  // Bollen är laddad, eller så tryckte man innan han hann fram
  if (G.job == 'home') return;
  if (G.job != 'back') job('back');
  if (gnomeTo(HOME, STROLL, dt)) job('home', 0);
}

function drawGnome() {
  at(G.x, FEET, () => {
    const walk = G.w > 0;
    if (G.job != 'home') E(0, 2, 15, 3.5, '#23233f33');
    c.translate(0, 1 - (walk && !calm ? Math.abs(Math.sin(G.w)) * 3 : 0)); c.scale(.92, .92);
    gnome(walk ? G.w : 0, G.dir, G.job == 'lift' || G.job == 'carry' || G.job == 'load');
  });
}
