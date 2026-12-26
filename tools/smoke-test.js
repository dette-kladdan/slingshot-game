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
  console.log(fel.length ? 'FEL: ' + fel.join('; ') : 'OK: röktestet');
  await b.close(); process.exit(fel.length ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1) });
