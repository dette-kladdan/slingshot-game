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
  await p.evaluate(() => { window.RIKTIG = fillSky; window.fillSky = () => { things.length = caught = 0 }; fillSky() }); // skotten mäts utan saker i vägen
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
  await p.evaluate(() => { window.FAST = 1; S.best = 0; save() });
  const a = await skott(0, 250, true), d = await skott(0, 250, true), e = await skott(70, 90, false);
  ok(a.start == 'snap' && a.slut == 'land' && a.perfect && Math.abs(a.top - 6) < .05, 'första skottet: ' + JSON.stringify(a));
  ok(a.sek < 4, 'för lång runda: ' + a.sek); ok(d.streak == 2 && d.top > a.top, 'andra skottet: ' + JSON.stringify(d));
  ok(e.streak == 0 && e.top < a.top && Math.abs(e.top - e.mål) < .05, 'snett skott: ' + JSON.stringify(e)); ok(e.best > a.top && e.sparat == e.best, 'rekordet sparas inte: ' + JSON.stringify(e));
  // Tomten hämtar bollen och laddar, var den än landar, och går hem sedan
  const f = await p.evaluate(() => [0, 8, -8].map(x => { mode = 'land'; P.x = x; P.y = BALL; G.x = HOME; G.job = 'home'; let i = 0, bar = 0; while (mode == 'land' && i < 600) { step(STEP); if (G.job == 'carry') bar = 1; if (i++ % 5 == 0) draw() } const sek = i / 60; for (i = 0; i < 300; i++) step(STEP); return { sek, bar, mode, hem: G.job == 'home' && G.x == HOME } }));
  ok(f.every(q => q.sek < 2.2 && q.bar && q.mode == 'ready' && q.hem) && await p.evaluate(() => cam) == -7, 'tomten: ' + JSON.stringify(f));
  // Starka skott: rätt höjd, smäll i starten, häng i toppen, hinner med att se, och tillbaka i tid
  const u = await p.evaluate(() => [30, 100, 300].map(m => {
    setPower(m); S.best = 5; letGo(); toSling(); shoot(1, .06, .5);
    let i = 0, upp = 0, v0 = 0, halv = 0, fart = {}, syns = true, z = 1;
    for (; mode != 'land' && i < 1500; i++) {
      step(STEP); if (i % 6 == 0) draw();
      if (mode == 'fly') { v0 ||= P.vy; for (const k of [.1, .25, .5, .75]) if (P.vy > 0 && P.strong && i / 60 >= P.T * k) fart[k] ??= Math.round(P.vy / v0 * 100); if (P.vy > 0 && P.strong) { upp = i / 60; if (P.top < shot.height / 2) halv = i / 60 } const y = (P.y - cam) * PX * zoom / H, x = Math.abs(P.x - camX) * PX * zoom / W; if (y < .03 || y > .9 || x > .47) syns = false; z = Math.min(z, zoom) }
    }
    const r = { m, top: P.top, mål: shot.height, upp, halv, v0, fart, sek: i / 60, syns, z, best: S.best }; i = 0; while (mode == 'land' && i++ < 400) step(STEP); r.hem = i / 60; for (i = 0; i < 240; i++) step(STEP); r.cam = [cam, camX, zoom]; return r;
  }));
  for (const q of u) ok(Math.abs(q.top - q.mål) < q.mål * .01 && q.halv < q.upp * .25 && q.syns && q.sek < 14 && q.hem < 2.2 && q.best == 5 && q.cam[0] == -7 && q.cam[1] == 0 && q.cam[2] > .99 && (q.m < 100 || q.fart[.25] < 45 && q.fart[.5] < 25 && q.fart[.5] > 5), 'starkt skott: ' + JSON.stringify(q));
  if (process.argv[2]) console.log(u);
  // Raketen: skjuter åt andra hållet, duttar räcker längre än att hålla in, och bränslet tar slut
  const k = await p.evaluate(() => {
    const W2 = innerWidth / 2, kör = (gas, x = 0, m = 100) => {
      setPower(m); letGo(); toSling(); shoot(1, 0, .5); let i = 0, sida = 0;
      for (; mode != 'land' && i < 3000; i++) { step(STEP); if (i % 9 == 0) draw(); const på = gas(i) && mode == 'fly'; if (på && !held) rocketOn(ballX() + x); else if (!på) held = null; if (held) held.x = ballX() + x; sida = Math.abs(P.x) > Math.abs(sida) ? P.x : sida }
      return { top: +P.top.toFixed(1), sida: +sida.toFixed(1), kvar: +P.fuel.toFixed(2), sek: +(i / 60).toFixed(1) };
    };
    let igång = 0; const från = (v, dutt) => i => { if (i == 0) igång = 0; if (mode == 'fly' && (igång || P.vy < v)) { igång++; return !dutt || igång % 30 < 15 } return false }, bäst = dutt => Math.max(...[4, 10, 20, 40, 999].map(v => kör(från(v, dutt)).top)), r = { ingen: kör(() => false), håll: bäst(false), dutta: bäst(true), rakt: kör(från(10, true)), vänster: kör(från(10, true), -W2 * .6), höger: kör(från(10, true), W2 * .6), dutta300: kör(från(20, true), 0, 300), dutta30: kör(från(10, true), 0, 30) };
    setPower(SHOT.top); toSling(); shoot(1, 0, .5); for (let i = 0; i < 20; i++) step(STEP); r.vanligt = canFire(); while (mode != 'land') step(STEP); return r;
  });
  if (process.argv[2]) console.log(k);
  ok(k.dutta > k.håll + 6 && k.håll > 101, 'att dutta ska löna sig mer än att hålla in: ' + JSON.stringify(k)); ok(k.dutta < 160 && k.dutta300.sek < 25, 'raketen är för stark: ' + JSON.stringify(k));
  ok(k.vänster.sida > 5 && k.höger.sida < -5 && Math.abs(k.rakt.sida) < .1 && k.rakt.kvar == 0, 'raketen skjuter åt fel håll: ' + JSON.stringify(k)); ok(!k.vanligt, 'den vanliga slangbellan har raket');
  // Med riktig mus: håll till vänster, dra över till höger, släpp
  await p.evaluate(() => { setPower(100); toSling(); shoot(1, 0, .5); while (!(mode == 'fly' && P.vy < 7)) step(STEP) }); await p.mouse.move(60, 400); await p.mouse.down();
  const a1 = await p.evaluate(() => { for (let i = 0; i < 20; i++) step(STEP); draw(); return [RK.a, P.sx, P.fuel] }); await p.mouse.move(p.viewportSize().width - 60, 400);
  const a2 = await p.evaluate(() => { for (let i = 0; i < 20; i++) step(STEP); return [RK.a, P.sx, P.fuel] }); await p.mouse.up(); const a3 = await p.evaluate(() => { for (let i = 0; i < 20; i++) step(STEP); return [!held, P.fuel] });
  ok(a1[0] < -.8 && a1[1] > 0 && a2[0] > .8 && a2[1] < a1[1] && a2[2] < a1[2] && a3[0] && a3[1] == a2[2], 'tummen styr inte raketen: ' + JSON.stringify([a1, a2, a3]));
  await p.evaluate(() => { while (mode != 'land') step(STEP); setPower(SHOT.top); toSling() });
  // Neråt: drar man uppåt fastnar nissen i backen, tomten drar upp honom, och varken rekord, mynt eller svit ändras
  const före = await p.evaluate(() => { window.FAST = 1; toSling(); streak = 3; holes.length = 0; return JSON.stringify([S.best, S.coins, streak]) });
  for (const dx of [0, 90, -90]) {
    await p.mouse.move(200, 500); await p.mouse.down(); await p.mouse.move(200 + dx, 250, { steps: 6 }); const uppe = await p.evaluate(() => { for (let i = 0; i < 20; i++) step(STEP); draw(); return [pull.y > 1, down()] }); await p.mouse.up();
    const n = await p.evaluate(() => { let i = 0, dök = 0, slet = 0, max = 0; while (mode != 'ready' && i++ < 400) { step(STEP); draw(); if (mode == 'dive') dök++; if (G.job == 'tug') slet++; max = Math.max(max, P.y); if (P.stuck) window.X = P.x } return { sek: i / 60, dök, slet, x: X, max, nu: JSON.stringify([S.best, S.coins, streak]), mode, gropar: holes.length } });
    ok(uppe.every(Boolean) && n.dök > 2 && n.slet > 10 && n.sek < 3 && n.nu == före && n.mode == 'ready' && Math.sign(Math.round(n.x)) == -Math.sign(dx) && Math.abs(n.x) < 4, 'skottet neråt: ' + JSON.stringify([dx, uppe, n, före]));
  }
  // Mynt och ballonger: alla ligger inom räckhåll, ett siktat skott tar mynten, ballongen studsar en gång, och ett rakt skott når ändå exakt 6 meter
  const h = await p.evaluate(() => {
    const ut = { rakt: [], siktat: [], studs: [], utanför: 0, luft: 0 };
    const kör = a => { while (mode != 'ready') toSling(); shoot(1, a, .5); let i = 0; while (mode != 'land' && i++ < 1500) { step(STEP); if (i % 15 == 0) draw() } return P.top };
    S.coins = 0; window.fillSky = RIKTIG;
    for (let n = 0; n < 25; n++) {
      streak = 0; toSling(); ut.utanför += things.filter(o => Math.abs(o.x) > 8.4 || o.y < 1.5).length; ut.luft = things.length; ut.rakt.push(kör(0));
      streak = 0; toSling(); const b = things[3], x2 = things[1], a = (() => { let bäst = 0, d = 9; for (let g = 7; g < 15; g += .1) { const v = g * Math.PI / 180, x = Math.tan(v) * 2 * 6 * judge(1, v, .5, 0).aim; if (Math.abs(x - Math.abs(x2.x)) < d) { d = Math.abs(x - Math.abs(x2.x)); bäst = v } } return bäst * Math.sign(x2.x) })();
      kör(a); ut.siktat.push(caught); ut.studs.push(b.got);
    }
    ut.sparat = JSON.parse(localStorage.getItem(KEY)).coins == S.coins;
    // En ballong rakt under: studsen ger så många meter den ska, även på starka slangbellor
    ut.höjd = [6, 100, 300].map(m => { setPower(m); streak = 0; toSling(); things.length = 0; shoot(1, 0, .5); while (!(mode == 'fly' && P.vy < -3)) step(STEP); const o = { kind: 'balloon', x: P.x, y: P.y - 3, n: 0, col: BALLOONS[0], got: 0 }; things.push(o); while (!o.got && mode == 'fly') step(STEP); const y = P.y; let t = y; while (mode != 'land') { step(STEP); t = Math.max(t, P.y) } return [m, +(t - y).toFixed(2), +(AIR.bounce + AIR.bounceMore * m).toFixed(2)] });
    const mina = S.coins; TRIAL.coins = 0; setPower(100); toSling(); things.length = 0; things.push({ kind: 'coin', x: 0, y: 60, n: 0, got: 0 }); shoot(1, 0, .5); while (mode != 'land') step(STEP); ut.prov = [TRIAL.coins, S.coins == mina];
    setPower(SHOT.top); window.fillSky = () => { things.length = caught = 0 }; toSling(); return ut;
  });
  if (process.argv[2]) console.log(JSON.stringify(h));
  ok(h.utanför == 0 && h.luft > 50 && h.rakt.every(t => Math.abs(t - 6) < .05), 'sakerna i luften ligger fel: ' + JSON.stringify(h)); ok(h.siktat.every(n => n >= 3) && h.studs.every(Boolean) && h.sparat, 'siktade skott tar inte mynten: ' + JSON.stringify(h));
  ok(h.höjd.every(([, a, b]) => Math.abs(a - b) < b * .06 + .1), 'studsen: ' + JSON.stringify(h.höjd)); ok(h.prov[0] >= 50 && h.prov[1], 'provskott rör de riktiga mynten: ' + h.prov);
  // Man slipper vänta på honom: ett tryck laddar direkt
  await p.evaluate(() => { mode = 'land'; P.x = 5; P.y = BALL; for (let i = 0; i < 10; i++) step(STEP) }); await p.mouse.move(200, 300); await p.mouse.down(); await p.mouse.move(200, 480);
  ok(await p.evaluate(() => { step(STEP); return mode == 'ready' && pullLen() > .9 && G.job == 'back' }), 'man måste vänta på tomten'); await p.evaluate(() => letGo()); await p.mouse.up();
  await p.mouse.move(200, 300); await p.mouse.down(); await p.mouse.move(200, 305); await p.mouse.up(); ok(await p.evaluate(() => mode) == 'ready', 'ett litet tryck skjuter');
  await p.click('#gear'); await p.click('#set-fx'); ok(await p.evaluate(() => S.mute && JSON.parse(localStorage.getItem(KEY)).mute), 'ljudet går inte att stänga av');
  for (let i = 0; i < 3; i++) await p.mouse.click(30, 30); ok(await p.isVisible('#powers'), 'fuskmenyn öppnas inte'); // inställningarna är öppna här
  await p.click('[data-m="100"]'); ok(await p.evaluate(() => power == 100 && TRIAL.on && $('cheat').hidden), 'fuskmenyn byter inte slangbella');
  console.log(fel.length ? 'FEL: ' + fel.join('; ') : 'OK: röktestet');
  await b.close(); process.exit(fel.length ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1) });
