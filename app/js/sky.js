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
const BALLOONS = [['#e8473d', '#b52a22'], ['#ffc933', '#d18a10'], ['#3f7fd9', '#2a56a0'], ['#f08bb0', '#bd4f7c']];
const purse = () => TRIAL.on ? TRIAL.coins : S.coins;

function fillSky() {
  things.length = caught = loot = skyAge = 0;
  if (CR.kind) return clearCruise(); // provflygningen lägger ut sin egen bana
  const r = Math.random, put = (kind, x, m) => things.push({ kind, x, y: m + REST, n: things.length, col: BALLOONS[r() * 4 | 0], got: 0 });
  // Längst ner ligger mynten på riktiga skottbanor, så att man kan sikta efter dem. Den ena banan slutar i en ballong
  const s = r() < .5 ? -1 : 1, path = (side, grader, us, balloon) => {
    const at = pathOf(grader * Math.PI / 180); for (const u of us) { const [x, m] = at(u); put('coin', side * x, m) }
    if (balloon) { const [x, m] = at(balloon); put('balloon', side * x, m) }
  };
  path(s, 10 + r() * 4, [.6, 1, 1.42], 1.84); path(-s, 20 + r() * 5, [.62, 1.1, 1.5]);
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

// Ett mynt med origo i mitten. y bestämmer var i vågen det är
function drawCoin(y) {
  // Alla gungar i takt, i en våg uppåt. dy är tjockleken som syns när myntet vrider sig
  const v = calm ? 0 : Math.sin(time * 2.4 - y * .22) * 1.05, q = Math.cos(v), e = Math.sin(v) * 3.4;
  E(e / 2, 0, 11.5 * q + Math.abs(e) / 2 + 1.8, 13.3, INK); E(e, 0, 11.5 * q, 11.5, '#c47a12'); E(0, 0, 11.5 * q, 11.5, lin(8, -10, -8, 10, '#ffe98a', '#ffc933', '#f0a01e'));
  E(0, 0, 8.4 * q, 8.4, '#e08f16'); E(-.5 * q, .6, 7.8 * q, 7.8, '#ffc93f');
  c.scale(q, 1); D('#b86a10', 'M-5 3.4Q-3-2 1.2-5.6Q3.4-6.6 3-4Q2.6-1 5 3.4Q0 5.4-5 3.4Z'); D('#fff3b8', 'M-4.6 2.4Q-2.6-2.8 1.4-6.2Q3-7 2.8-4.8Q2.4-1.8 4.6 2.4Q0 4.2-4.6 2.4Z'); // en liten tomteluva
  DL('#ffffffcc', 1.6, 'M3-9.6Q7.6-7.8 9-3.6');
}

function drawSky() {
  const pop = calm ? 1 : Math.min(1, skyAge * 4), lo = cam - 4, hi = cam + H / PX + 4;
  for (const o of things) {
    if (o.got || o.y < lo || o.y > hi) continue;
    const t = calm ? 0 : time + o.n * .35;
    at(o.x, o.y + (calm ? 0 : Math.sin(t * 1.8) * .1), () => {
      c.scale(pop, pop);
      if (o.kind == 'coin') {
        drawCoin(o.y);
      } else {
        const [col, dark] = o.col, q = Math.sin(t);
        c.rotate(q * .06); DL('#ffffffcc', 1.6, `M0 36Q${-6 - q * 3} 46 0 54T${2 - q * 6} 74`);
        const shape = 'M0 33C-14 27-26 12-26-4C-26-20-14-31 0-31C14-31 26-20 26-4C26 12 14 27 0 33Z';
        outlined(() => { D(dark, 'M-5.5 39Q0 35 5.5 39L1.6 31L-1.6 31Z'); D(rad(9, -13, 48, '#ffffff', col, col, dark), shape) }, 1.7);
        c.save(); c.rotate(.5); E(6, -19, 4.6, 8, '#ffffffd9'); c.restore(); E(16, -3, 1.9, 2.7, '#ffffffaa'); DL('#ffffff44', 3, 'M-19 4Q-15 17-6 23');
      }
    });
  }
}
