// Tomten: hämtar pappersbollen efter varje skott och laddar slangbellan. Sedan plockar han upp det skatan har tappat och går hem
const HOME = -6, RUN = 14, STROLL = 4, TROT = 8, FEET = -.35, CARRY = 3.05;
const G = { x: HOME, job: 'home', w: 0, dir: 0, t: 0, item: null };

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
    if (G.job == 'home' || G.job == 'back') job('fetch');
    if (G.job == 'fetch') { if (gnomeTo(P.x, RUN, dt)) { job('lift'); SOUND.pick() } }
    else if (G.job == 'lift') { P.y = lerp(BALL, FEET + CARRY, Math.min(1, G.t / .12)); if (G.t >= .12) job('carry') }
    else if (G.job == 'carry') { const there = gnomeTo(0, RUN, dt); P.x = G.x; if (there) job('load') }
    else if (G.job == 'load') { P.y = lerp(FEET + CARRY, REST + .3, Math.min(1, G.t / .1)); if (G.t >= .1) { SOUND.load(); toSling() } }
    P.a = G.job == 'fetch' ? P.a : 0;
    return;
  }
  // Bollen är laddad, eller så tryckte man innan han hann fram. Bollen går alltid före prylarna
  const l = G.item ? null : loot.find(l => l.down);
  if (l) {
    if (G.job != 'back') job('back');
    if (gnomeTo(l.x, TROT, dt)) { G.item = l.k; loot.splice(loot.indexOf(l), 1); SOUND.pick() }
  } else if (G.job != 'home') {
    if (G.job != 'back') job('back');
    if (gnomeTo(HOME, G.item ? TROT : STROLL, dt)) { job('home', 0); if (G.item) { G.item = null; say('Thanks!', HOME, 4, '#ffc933', 19); SOUND.thanks() } }
  }
}

function drawGnome() {
  at(G.x, FEET, () => {
    const walk = G.w > 0;
    if (G.job != 'home') E(0, 2, 15, 3.5, '#23233f33');
    c.translate(0, 1 - (walk && !calm ? Math.abs(Math.sin(G.w)) * 3 : 0)); c.scale(.92, .92);
    gnome(walk ? G.w : 0, G.dir, G.job == 'lift' || G.job == 'carry' || G.job == 'load');
    if (G.item) { c.translate(13, -24); thing(G.item, .9) }
  });
}
