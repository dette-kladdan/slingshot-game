// Verkstadstest: köpen, lönen, alla slangbellans nivåer, och att raketen inte blir övermäktig med allt köpt
const start = require('./browser'), path = require('path'), url = require('url');
(async () => {
  const b = await start(), fel = [], ok = (v, t) => { if (!v) fel.push(t) }, visa = process.argv[2];
  const sida = async (width, height) => { const p = await b.newPage({ viewport: { width, height } }); p.on('pageerror', e => fel.push(e.message)); await p.goto(url.pathToFileURL(path.join(__dirname, '..', 'app', 'index.html')).href); await p.evaluate(() => { window.FAST = 1; S = fresh(); S.mute = true; applyGear(); toSling(); draw() }); return p };
  await Promise.all([
    (async () => { // Köpen och lönen, med riktiga tryck, på en vanlig och en liten telefon
      for (const [w, h] of [[390, 844], [320, 568]]) {
        const p = await sida(w, h), namn = w + 'x' + h + ': ';
        ok(!await p.isVisible('#shop-open'), namn + 'knappen syns innan man har skjutit');
        const lön = await p.evaluate(() => { things.length = 0; shoot(1, 0, .5); draw(); const dold = $('shop-open').hidden; while (mode != 'land') step(STEP); draw(); return [S.coins, dold, $('pay').textContent] });
        ok(lön[0] == 3 && lön[1] && lön[2] == 'Height +3', namn + 'lönen: ' + lön);
        await p.evaluate(() => { toSling(); S.coins = 100; hud(); draw() }); ok(await p.evaluate(() => $('shop-open').classList.contains('dot')), namn + 'ingen prick');
        await p.click('#shop-open'); ok(await p.isVisible('#shop-ok'), namn + 'verkstaden öppnas inte');
        ok(!await p.isVisible('#up-tank button') && (await p.textContent('#up-tank span')).includes('rocket'), namn + 'tanken är inte låst');
        const får = await p.evaluate(() => { const d = $('shop').firstElementChild, r = d.getBoundingClientRect(); return [r.top >= 0 && r.bottom <= innerHeight, d.scrollWidth <= d.clientWidth, [...d.querySelectorAll('button')].filter(x => !x.hidden).every(x => x.getBoundingClientRect().height >= 44), [...d.querySelectorAll('[data-up]')].every(x => { const a = x.getBoundingClientRect(), b = x.querySelector('canvas').getBoundingClientRect(); return b.left >= a.left && b.top >= a.top && b.bottom <= a.bottom && a.height < 100 }), d.scrollHeight <= d.clientHeight + 1] });
        ok(får.every(Boolean), namn + 'verkstaden får inte plats: ' + får);
        const högt = await p.evaluate(() => { const u = S.up, m = S.coins; S.up = { sling: 21, rocket: 9, tank: 9, cool: 9 }; S.coins = 99999; drawShop(); const d = $('shop').firstElementChild, r = [d.scrollHeight <= d.clientHeight + 1, d.scrollWidth <= d.clientWidth]; S.up = u; S.coins = m; drawShop(); return r }); ok(högt.every(Boolean), namn + 'stora siffror får inte plats: ' + högt);
        await p.click('#up-sling button'); await p.click('#up-rocket button');
        const k = await p.evaluate(() => ({ mynt: S.coins, up: S.up, power, raket: GEAR.rocket, sparat: JSON.parse(localStorage.getItem(KEY)).up.rocket, råd: $('up-rocket').querySelector('button').disabled, nekad: buy('sling') && buy('sling') && buy('sling') && buy('sling') && buy('sling'), kvar: S.coins }));
        ok(k.mynt == 50 && k.power == 7.2 && k.raket && k.sparat == 1 && k.råd && !k.nekad && k.kvar >= 0, namn + 'köpen: ' + JSON.stringify(k)); ok(await p.isVisible('#up-tank button'), namn + 'tanken låses inte upp');
        await p.click('#shop-ok'); ok(!await p.isVisible('#shop') && await p.isVisible('#hint') && (await p.textContent('#hint')).includes('rocket'), namn + 'raketen förklaras inte');
        const t = await p.evaluate(() => { const f = JSON.stringify(S); setPower(100); shoot(1, 0, .5); while (mode != 'land') step(STEP); toSling(); setPower(SHOT.top); const g = JSON.stringify(S), äldre = upgrade({ v: 1, best: 9, up: { sling: 3 } }), gammal = upgrade({ v: 1, best: 9 }); return [f == g, power == slingPower(S.up.sling), gammal.coins === 0 && gammal.up.sling === 0, äldre.up.sling == 3 && äldre.up.cool === 0] });
        ok(t.every(Boolean), namn + 'provskott eller gamla sparfiler: ' + t); await p.close();
      }
    })(),
    (async () => { // Varje nivå på slangbellan: rätt höjd, nissen syns hela vägen, och ett siktat skott tar mynten
      const p = await sida(390, 844), r = await p.evaluate(() => { const ut = []; for (let l = 0; l <= UPS.sling.max; l++) { S.up.sling = l; S.up.rocket = 0; applyGear(); let mynt = 0, top, syns = true, sek = 0;
        streak = 0; toSling(); things.length = 0; shoot(1, 0, .5); while (mode != 'land') { step(STEP); sek += STEP; const y = (P.y - cam) * PX * zoom / H; if (y < .02 || y > .93) syns = false } top = P.top;
        for (let n = 0; n < 6; n++) { streak = 0; toSling(); const m = things.slice(0, 3), v = [9, 10, 11, 12, 13, 14, 15].map(g => g * Math.PI / 180).sort((a, b) => { const e = a => { const [x, y] = pathOf(a)(1); return Math.hypot(x - Math.abs(m[1].x), y + REST - m[1].y) }; return e(a) - e(b) })[0]; shoot(1, v * Math.sign(m[1].x), .5); let i = 0; while (mode != 'land' && i++ < 3000) step(STEP); mynt += m.filter(o => o.got).length }
        ut.push({ l, power, top: +top.toFixed(1), syns, sek: +sek.toFixed(1), mynt }) } return ut });
      if (visa) console.log(JSON.stringify(r)); ok(r.every((q, i) => Math.abs(q.top - q.power) < q.power * .012 + .05 && q.syns && q.mynt >= 14 && (!i || q.power > r[i - 1].power)), 'slangbellans nivåer: ' + JSON.stringify(r.filter(q => Math.abs(q.top - q.power) >= q.power * .012 + .05 || !q.syns || q.mynt < 14)));
    })(),
    (async () => { // Raketen: ju mer man köper desto högre, men att hålla in lönar sig aldrig, och bränslet tar alltid slut
      const p = await sida(390, 844), r = await p.evaluate(() => {
        const kör = (v, på, av) => { streak = 0; toSling(); things.length = 0; shoot(1, 0, .5); let i = 0, j = 0; while (mode != 'land' && i++ < 4000) { step(STEP); bits.length = 0; if (mode == 'fly' && (j || P.vy < v)) { j++; if (j % (på + av) < på) { if (!held) rocketOn(ballX()) } else held = null } } held = null; return { top: P.top, sek: i / 60, kvar: P.fuel } };
        const topp = (på, av) => [4, 10, 20, 40, 999].map(v => kör(v, på, av)).sort((a, b) => b.top - a.top)[0];
        return [[5, 1, 0, 0], [10, 4, 4, 4], [16, 7, 7, 7], [22, 1, 0, 0], [22, 10, 0, 0], [22, 10, 10, 10]].map(u => { [S.up.sling, S.up.rocket, S.up.tank, S.up.cool] = u; applyGear(); const h = topp(1, 0), d = [[12, 12], [8, 12], [15, 15], [20, 20]].map(q => topp(...q)).sort((a, b) => b.top - a.top)[0]; return { u: u.join(), power, håll: +h.top.toFixed(1), dutta: +d.top.toFixed(1), sek: +d.sek.toFixed(1), kvar: h.kvar + d.kvar } });
      });
      if (visa) console.log(JSON.stringify(r)); ok(r.every(q => q.dutta > q.håll + q.power * .04 && q.dutta < q.power * 2 && q.sek < 40 && q.kvar == 0), 'raketen är övermäktig eller värdelös: ' + JSON.stringify(r)); ok(r[3].dutta < r[4].dutta && r[4].dutta < r[5].dutta, 'uppgraderingarna märks inte: ' + JSON.stringify(r));
    })(),
  ]);
  // Lågan: rätt utblås brinner, och mitt emellan två brinner båda
  const lp = await sida(390, 844), eld = await lp.evaluate(() => [-1.36, -.46, 0, .46, 1.36].map(a => PAN.jets.map(j => Math.round(jetPower(j, a) * 10)).join()));
  ok(eld.join(' ') == '10,0,0 5,5,0 0,10,0 0,5,5 0,0,10', 'lågan sitter i fel utblås: ' + eld.join(' '));
  console.log(fel.length ? 'FEL: ' + fel.join('; ') : 'OK: verkstadstestet');
  await b.close(); process.exit(fel.length ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1) });
