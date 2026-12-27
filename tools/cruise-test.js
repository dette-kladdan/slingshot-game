// Provflygningen: man hinner se allt, att flyga bra slår att hålla in, båda styrningarna funkar med riktig mus, och sparfilen rörs inte
const start = require('./browser'), path = require('path'), url = require('url');
(async () => {
  const b = await start(), fel = [], ok = (v, t) => { if (!v) fel.push(t) };
  const sida = async () => { const p = await b.newPage({ viewport: { width: 390, height: 844 } }); p.on('pageerror', e => fel.push(e.message)); await p.goto(url.pathToFileURL(path.join(__dirname, '..', 'app', 'index.html')).href); await p.evaluate(() => { window.FAST = 1; S.mute = true }); return p };
  // sk är hur ofta spelaren ser nästa sak, och felet är hur snett han siktar
  const bot = ([kind, sk, n, q]) => {
    const ut = [], mid = a => a.sort((x, y) => x - y)[a.length >> 1]; let snabbast = 9;
    for (let k = 0; k < n; k++) {
      setPower(100, kind); toSling(); shoot(1, 0, q); let i = 0, mål = 0, sedd = new Map, nästa = 0, tom = 0;
      while (mode != 'land' && i++ < 60 * 300) {
        if (mode == 'fly' && !CR.falling) {
          for (const o of CR.rows) { const syns = (P.y + o.d - cam) * PX * zoom < H; if (syns && !sedd.has(o)) sedd.set(o, CR.t); if ((o.kind == 'ring' || o.kind == 'bird') && o.d <= 0 && sedd.has(o) && !o.mätt) { o.mätt = 1; if (CR.t > 3) snabbast = Math.min(snabbast, CR.t - sedd.get(o)) } }
          if (sk < 0) { if (sk == -2 && !held) CR.kind == 'stick' ? stickOn(200, 600) : rocketOn(ballX()); if (held) { if (CR.kind == 'stick') held.y = held.y0 - 58; else held.x = ballX() } }
          else {
            if (CR.t >= nästa) { nästa = CR.t + .32 - .2 * sk; const syn = CR.rows.filter(o => sedd.has(o) && !o.got && o.d > 0), r = syn.filter(o => o.kind == 'ring')[0], f = syn.filter(o => o.kind == 'bird' && (!r || o.d < r.d))[0], w = CR.rows.find(o => o.kind == 'wind' && o.d < 3 && o.d > -o.len + 3);
              mål = w ? windX(w, -w.d + 3) : r ? r.x : 0; if (f && Math.abs(f.x - lerp(P.x, mål, .5)) < 2.6 && f.d < 14 && Math.random() < .5 + .5 * sk) mål = f.x + (mål > f.x ? 1 : -1) * 2.6; mål += (Math.random() + Math.random() - 1) * 3.4 * (1 - sk) }
            const e = mål - P.x;
            if (CR.kind == 'stick') { held ??= { id: 0, x: 200, y: 600, x0: 200, y0: 600 }; held.x0 = 200; held.y0 = held.y = 600; held.x = 200 + clamp(e / 2, -1, 1) * 58 }
            else { const f = e - P.sx * .45, a = clamp(f / 1.5, -1, 1); if (Math.abs(f) > .5) { held || rocketOn(200); if (held) held.x = ballX() - a * innerWidth * .38 } else held = null }
          }
        }
        if (P.fuel == 0) tom++; step(STEP); bits.length = 0; if (i % 40 == 0) draw();
      }
      held = null; ut.push([P.top, CR.t, CR.rings / Math.max(1, CR.seen), tom / i]);
    }
    return { topp: Math.round(mid(ut.map(o => o[0]))), sek: +mid(ut.map(o => o[1])).toFixed(1), max: +Math.max(...ut.map(o => o[1])).toFixed(1), ringar: +mid(ut.map(o => o[2])).toFixed(2), tom: +mid(ut.map(o => o[3])).toFixed(2), hinner: +snabbast.toFixed(2) };
  };
  const kör = [['rocket', -1, 5, .5], ['rocket', -2, 5, .5], ['rocket', .4, 21, .5], ['rocket', .9, 21, .5], ['stick', -2, 5, .5], ['stick', .4, 9, .5], ['stick', .9, 9, .5], ['stick', .4, 21, .1], ['stick', .4, 21, .5]], r = [];
  await Promise.all([0, 1, 2, 3].map(async k => { const p = await sida(); for (let i = k; i < kör.length; i += 4) r[i] = await p.evaluate(bot, kör[i]) }));
  if (process.argv[2]) kör.forEach((q, i) => console.log(q.join(' '), JSON.stringify(r[i])));
  const [inget, håll, r4, r9, sHåll, s4, s9, sDålig, sBra] = r;
  ok(r4.topp > håll.topp * 1.15 && r9.topp > r4.topp * 1.15 && s4.topp > sHåll.topp * 1.15 && s9.topp > s4.topp * 1.1, 'att flyga bra lönar sig inte: ' + JSON.stringify(r)); ok(sBra.topp > sDålig.topp * 1.15, 'skottet spelar ingen roll: ' + JSON.stringify([sBra, sDålig]));
  ok(r.every(q => q.max < 150 && q.hinner > .9), 'för långa flygningar eller för lite tid: ' + JSON.stringify(r)); ok(inget.topp > 100, 'utan styrning: ' + JSON.stringify(inget));
  // Riktig mus genom fuskmenyn
  const p = await sida(), före = await p.evaluate(() => JSON.stringify(S));
  const upp = async kind => { await p.evaluate(() => { cheat(true) }); await p.click(`[data-fly="${kind}"]`); await p.evaluate(() => { shoot(1, 0, .5); while (!(mode == 'fly' && CR.t > .6)) step(STEP); CR.rows.length = 0; CR.next = 9999; draw() }) }, gå = n => p.evaluate(n => { for (let i = 0; i < n; i++) step(STEP); CR.next = 9999; draw(); return { x: P.x, sx: P.sx, v: P.vy, fart: CR.pace, gas: CR.gas, broms: CR.brake } }, n);
  await upp('rocket'); await p.mouse.move(60, 600); await p.mouse.down(); const a = await gå(15); await p.mouse.up(); ok(a.sx > 1 && a.gas, 'raketen puttar inte åt andra hållet: ' + JSON.stringify(a));
  await p.evaluate(() => { while (mode != 'land') step(STEP) }); await upp('stick'); await p.mouse.move(200, 600); await p.mouse.down(); const s0 = await gå(5); await p.mouse.move(255, 600); const s1 = await gå(12); await p.mouse.move(145, 600); const s2 = await gå(20); await p.mouse.move(200, 655); const s3 = await gå(20); await p.mouse.move(200, 540); const s4b = await gå(20); await p.mouse.up(); const s5 = await gå(20);
  ok(Math.abs(s0.sx) < .1 && s1.sx > 5 && s2.sx < -5 && s3.broms > .8 && s3.fart < s2.fart * .65 && s4b.gas && s4b.broms < .1 && !s5.gas && Math.abs(s5.sx) < 1, 'joysticken: ' + JSON.stringify([s0, s1, s2, s3, s4b, s5]));
  const slut = await p.evaluate(() => { while (mode != 'land') step(STEP); let i = 0; while (mode != 'ready' && i++ < 300) step(STEP); setPower(SHOT.top); toSling(); const j = JSON.stringify(S); shoot(1, 0, .5); while (mode != 'land') { step(STEP); draw() } return [j, i < 200, P.top, $('speed').hidden && !$('info').hidden] });
  ok(slut[0] == före && slut[1] && Math.abs(slut[2] - 6) < 3 && slut[3], 'provflygningen rör det vanliga spelet: ' + JSON.stringify(slut));
  console.log(fel.length ? 'FEL: ' + fel.join('; ') : 'OK: provflygningen');
  await b.close(); process.exit(fel.length ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1) });
