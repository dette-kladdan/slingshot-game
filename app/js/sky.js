// Det som finns i luften: mynt att plocka och ballonger att studsa på. Ju högre upp, desto mer är mynten värda. Allt hänger still, och nytt läggs ut inför varje skott
const AIR = {
  first: 9,       // meter upp till den första gruppen ovanför kurvorna längst ner
  gap: 4, more: .07, // avståndet mellan grupperna: gap meter, och lite mer ju högre upp man är
  top: 900,       // så högt upp läggs det ut saker
  coin: 1.25,     // hur nära man måste vara för att ta ett mynt, i enheter
  balloon: 1.9,   // och för att studsa på en ballong
  bounce: 2.2, bounceMore: .08, // hur många meter en studs ger, plus så mycket per meter slangbellan klarar
};
const things = []; // { kind, x, y, n, col, got } där y är mitten i världen
let caught = 0, loot = 0, skyAge = 0;
const BALLOONS = [['#e8473d', '#b52a22'], ['#ffc933', '#d18a10'], ['#4f9fe0', '#2f69b8'], ['#e77fb3', '#b8507f']];
const purse = () => TRIAL.on ? TRIAL.coins : S.coins;

function fillSky() {
  things.length = caught = loot = skyAge = 0;
  const r = Math.random, put = (kind, x, m) => things.push({ kind, x, y: m + REST, n: things.length, col: BALLOONS[r() * 4 | 0], got: 0 });
  // Längst ner ligger mynten på riktiga skottbanor, så att man kan sikta efter dem. Den ena banan slutar i en ballong
  const s = r() < .5 ? -1 : 1, path = (side, grader, us, balloon) => {
    const at = pathOf(grader * Math.PI / 180); for (const u of us) { const [x, m] = at(u); put('coin', side * x, m) }
    if (balloon) { const [x, m] = at(balloon); put('balloon', side * x, m) }
  };
  path(s, 8 + r() * 5, [.5, .75, 1, 1.25], 1.68); path(-s, 18 + r() * 6, [.6, .95, 1.3]);
  const low = things.map(o => o.y - REST), lo = Math.min(...low) - 2, hi = Math.max(...low) + 2;
  let side = r() < .5 ? -1 : 1;
  for (let m = AIR.first, i = 0; m < AIR.top; m += AIR.gap + m * AIR.more, i++, side *= r() < .75 ? -1 : 1) {
    if (m > lo && m < hi) continue; // där ligger redan skottbanorna
    const x = side * (1.5 + r() * 3.5);
    if (i % 3 == 1) { put('balloon', x, m); for (let k = 0; k < 3; k++) put('coin', x, m + 2.6 + k * 1.5) } // mynten ovanför nås med studsen
    else for (let k = 0; k < 4; k++) i % 2 ? put('coin', x + side * (k - 1.5) * 1.3, m + (k - 1.5) * 1.1) : put('coin', x + (k - 1.5) * 1.6, m + Math.sin((k + .5) / 4 * Math.PI) * 1.4);
  }
}

// y0 är höjden före steget, så att man inte hinner åka igenom något mellan två steg
function touchSky(y0) {
  if (P.bounced) return;
  for (const o of things) {
    const near = o.kind == 'coin' ? AIR.coin : AIR.balloon;
    if (o.got || Math.abs(o.x - P.x) > near) continue;
    const y = clamp(o.y, Math.min(y0, P.y), Math.max(y0, P.y)); if (Math.hypot(o.x - P.x, o.y - y) > near) continue;
    if (o.kind == 'coin') {
      o.got = 1; caught++; const n = 1 + Math.floor((o.y - REST) / PAY.coin); loot += n; earn(n);
      puff(o.x, o.y, 5, ['#ffc933', '#fff3b8'], 5); SOUND.coin(caught); hud();
    } else {
      // Den puttar bara den som är långsammare än studsen. I full fart uppåt susar man förbi och den hänger kvar
      const h = AIR.bounce + AIR.bounceMore * power, k = P.drag, v = Math.sqrt(k ? P.g * (Math.exp(2 * k * h) - 1) / k : 2 * P.g * h);
      if (P.vy >= v) continue;
      o.got = 1; P.vy = v; P.falling = 0; P.flip = FLIP; puff(o.x, o.y, 14, [...o.col, '#fff'], 9); say('Boing!', o.x, o.y + 1.5, '#fff', 24, .8); SOUND.boing(); buzz(25);
    }
  }
}

function drawSky() {
  const pop = calm ? 1 : Math.min(1, skyAge * 4), lo = cam - 4, hi = cam + H / PX + 4;
  for (const o of things) {
    if (o.got || o.y < lo || o.y > hi) continue;
    const t = calm ? 0 : time + o.n * .35;
    at(o.x, o.y + (calm ? 0 : Math.sin(t * 1.8) * .1), () => {
      c.scale(pop, pop);
      if (o.kind == 'coin') {
        const w = calm ? 1 : Math.max(.16, Math.abs(Math.cos(t * 2.2)));
        E(0, 0, 11 * w + 1.5, 12.5, '#a8660c'); E(0, 0, 11 * w, 11, '#ffc933'); E(0, 0, 7.5 * w, 7.5, '#f0a81e'); if (w > .4) Q('#fff3b8', [0, -5.5], [3.6 * w, 0], [0, 5.5], [-3.6 * w, 0]);
      } else {
        const [col, dark] = o.col, q = Math.sin(t);
        c.rotate(q * .05); c.strokeStyle = '#23233f'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, 34); c.quadraticCurveTo(-7 - q * 4, 48, 2 - q * 6, 64); c.stroke();
        Q(dark, [-5, 36], [0, 28], [5, 36]); E(0, 0, 25, 30, dark); E(-1.5, -1.5, 23, 28, col); E(-9, -12, 5.5, 9, '#ffffff99');
      }
    });
  }
}
