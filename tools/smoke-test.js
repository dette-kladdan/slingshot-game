// Röktest: bakgården ritas i alla storlekar, inställningarna går att öppna och stänga, och sparfilen håller
const start = require('./browser'), path = require('path'), url = require('url');
(async () => {
  const b = await start(), fel = [], ok = (v, t) => { if (!v) fel.push(t) };
  const adress = url.pathToFileURL(path.join(__dirname, '..', 'app', 'index.html')).href;
  for (const [width, height, reducedMotion] of [[390, 844], [320, 568], [430, 932, 'reduce'], [1280, 720]]) {
    const x = await b.newContext({ viewport: { width, height }, reducedMotion: reducedMotion || 'no-preference' }), p = await x.newPage(), namn = width + 'x' + height;
    p.on('pageerror', e => fel.push(namn + ': ' + e.message));
    await p.goto(adress);
    const r = await p.evaluate(() => {
      window.FAST = 1; for (let i = 0; i < 1800; i++) { step(STEP); if (i % 20 == 0) draw() }
      const px = (x, y) => [...c.getImageData(x * cv.width | 0, y * cv.height | 0, 1, 1).data].slice(0, 3), g = $('gear').getBoundingClientRect();
      return { top: px(.05, .01), mark: px(.05, .97), gear: [g.width, g.height, g.right <= innerWidth, g.top >= 0], time };
    });
    ok(r.top[2] > 180 && r.top[0] < 110, namn + ': himlen är inte blå ' + r.top);
    ok(r.mark[1] > 140 && r.mark[0] < 120, namn + ': marken är inte grön ' + r.mark);
    ok(r.gear[0] >= 44 && r.gear[1] >= 44 && r.gear[2] && r.gear[3], namn + ': kugghjulet ' + r.gear);
    ok(Math.abs(r.time - 30) < 2, namn + ': tiden ' + r.time);
    ok(!await p.isVisible('#set'), namn + ': inställningarna är öppna från början');
    await p.click('#gear'); ok(await p.isVisible('#set-ok'), namn + ': inställningarna öppnas inte');
    ok((await p.textContent('#ver')).includes('Version '), namn + ': versionen syns inte');
    await p.click('#set-ok'); ok(!await p.isVisible('#set'), namn + ': Done stänger inte');
    await x.close();
  }
  const p = await b.newPage(); await p.goto(adress);
  const s = await p.evaluate(() => [upgrade(null).best, upgrade({ v: 1, best: 12 }).best, upgrade({ skräp: 1 }).v, KEY]);
  ok(s[0] === 0 && s[1] === 12 && s[2] === 1 && !s[3].startsWith('snodden'), 'sparfilen: ' + s);
  // Reglerna för skottet
  const j = await p.evaluate(() => ({ allt: judge(1, 0, .5, 0).height, slarv: judge(.8, .15, .05, 0).height, snett: judge(1, .35, .5, 0), kort: judge(.5, 0, .5, 3), svit: [1, 2, 3].map(n => judge(1, 0, .5, n - 1).height), nästan: judge(1, 0, .57, 5).streak }));
  ok(j.allt === 6, 'perfekt skott: ' + j.allt); ok(j.slarv > .5 && j.slarv < 2, 'slarvigt skott: ' + j.slarv);
  ok(!j.snett.perfect && j.snett.height < 4.5 && !j.kort.streak && !j.nästan, 'sviten bryts inte'); ok(j.svit[0] < j.svit[1] && j.svit[1] < j.svit[2], 'svit: ' + j.svit);
  const n = await p.evaluate(() => [0, .1, .45, .55, 1, 2].map(k => needle(k * SHOT.sweep)));
  ok(n[0] < .001 && n[4] > .999 && n[5] < .001 && (n[3] - n[2]) > 5 * (n[1] - n[0]), 'pilen svänger inte som en pendel: ' + n);
  // Hela skott med riktig mus: dra, vänta på mitten, släpp, flyg, landa, ladda om
  const skott = async (dx, dy, mitt) => {
    await p.evaluate(() => { window.FAST = 1; mode == 'land' && toSling() });
    await p.mouse.move(200, 300); await p.mouse.down(); await p.mouse.move(200 + dx, 300 + dy, { steps: 4 });
    await p.evaluate(m => { for (let i = 0; i < 400 && !(charge > 0 && (Math.abs(needle(charge) - .5) < .02) == m); i++) step(STEP); draw() }, mitt);
    await p.mouse.up();
    return p.evaluate(() => { const start = mode; let i = 0; for (; i < 1200 && mode != 'land'; i++) { step(STEP); if (i % 9 == 0) draw() } return { start, sek: i / 60, top: P.top, mål: shot.height, perfect: shot.perfect, streak, best: S.best, sparat: JSON.parse(localStorage.getItem(KEY)).best, slut: mode } });
  };
  await p.evaluate(() => { window.FAST = 1; S.best = 0; save(); M.on = false; M.wait = 1e9; loot.length = 0 }); // utan skatan först
  const a = await skott(0, 250, true), d = await skott(0, 250, true), e = await skott(70, 90, false);
  ok(a.start == 'snap' && a.slut == 'land' && a.perfect && Math.abs(a.top - 6) < .05, 'första skottet: ' + JSON.stringify(a));
  ok(a.sek < 4, 'för lång runda: ' + a.sek); ok(d.streak == 2 && d.top > a.top, 'andra skottet: ' + JSON.stringify(d));
  ok(e.streak == 0 && e.top < a.top && Math.abs(e.top - e.mål) < .05, 'snett skott: ' + JSON.stringify(e)); ok(e.best > a.top && e.sparat == e.best, 'rekordet sparas inte: ' + JSON.stringify(e));
  // Tomten hämtar bollen och laddar, var den än landar, och går hem sedan
  const f = await p.evaluate(() => [0, 8, -8].map(x => { mode = 'land'; P.x = x; P.y = BALL; G.x = HOME; G.job = 'home'; let i = 0, bar = 0; while (mode == 'land' && i < 600) { step(STEP); if (G.job == 'carry') bar = 1; if (i++ % 5 == 0) draw() } const sek = i / 60; for (i = 0; i < 300; i++) step(STEP); return { sek, bar, mode, hem: G.job == 'home' && G.x == HOME } }));
  ok(f.every(q => q.sek < 2.2 && q.bar && q.mode == 'ready' && q.hem) && await p.evaluate(() => cam) == -7, 'tomten: ' + JSON.stringify(f));
  // Skatan: en träff ger studs, en pryl i räknaren och ett ärende åt tomten. En miss ger ingenting
  const m = await p.evaluate(() => {
    const kör = (träff, h) => {
      S.loot = 0; S.best = 50; letGo(); toSling(); newBird(); M.off = 0; let i = 0;
      while (i++ < 3000 && !(träff ? Math.abs(M.x) < .3 : Math.abs(M.x) > 3.8)) step(STEP);
      let upp = 0; shoot(1, 0, .5); shot.height = h; for (i = 0; mode != 'land' && i < 900; i++) { step(STEP); if (mode == 'fly' && P.vy > 0 && !P.landat) upp = S.loot; if (P.vy < 0) P.landat = 1; if (i % 5 == 0) draw() }
      P.landat = 0; const r = { upp, top: P.top, loot: S.loot, sparat: JSON.parse(localStorage.getItem(KEY)).loot, mark: loot.length };
      M.wait = 1e9; for (i = 0; i < 700; i++) { step(STEP); if (i % 25 == 0) draw() }
      return { ...r, kvar: loot.length, hem: G.job == 'home' && !G.item, mode };
    };
    const ut = { träff: kör(1, 6), svag: kör(1, 3.2), miss: kör(0, 6), lägen: [] };
    for (let k = 0; k < 40; k++) { newBird(); ut.lägen.push(M.base - REST) }
    M.on = false; M.wait = 1e9; texts.length = 0; return ut;
  });
  ok(Math.abs(m.träff.top - 8) < .1 && m.träff.loot == 1 && m.träff.sparat == 1, 'träffen: ' + JSON.stringify(m.träff)); ok(m.svag.top < m.träff.top - 2, 'studsen räddar ett dåligt skott: ' + m.svag.top);
  ok(m.träff.kvar == 0 && m.träff.hem && m.träff.mode == 'ready', 'tomten hämtar inte prylen: ' + JSON.stringify(m.träff)); ok(Math.abs(m.miss.top - 6) < .05 && !m.miss.upp, 'missen: ' + JSON.stringify(m.miss));
  ok(m.lägen.every(y => y >= 1.9 && y <= 2.9), 'skatans höjd: ' + m.lägen);
  // Man slipper vänta på honom: ett tryck laddar direkt
  await p.evaluate(() => { mode = 'land'; P.x = 5; P.y = BALL; for (let i = 0; i < 10; i++) step(STEP) }); await p.mouse.move(200, 300); await p.mouse.down(); await p.mouse.move(200, 480);
  ok(await p.evaluate(() => { step(STEP); return mode == 'ready' && pullLen() > .9 && G.job == 'back' }), 'man måste vänta på tomten'); await p.evaluate(() => letGo()); await p.mouse.up();
  await p.mouse.move(200, 300); await p.mouse.down(); await p.mouse.move(200, 305); await p.mouse.up(); ok(await p.evaluate(() => mode) == 'ready', 'ett litet tryck skjuter');
  await p.click('#gear'); await p.click('#set-fx'); ok(await p.evaluate(() => S.mute && JSON.parse(localStorage.getItem(KEY)).mute), 'ljudet går inte att stänga av');
  console.log(fel.length ? 'FEL: ' + fel.join('; ') : 'OK: röktestet');
  await b.close(); process.exit(fel.length ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1) });
