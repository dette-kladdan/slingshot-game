// Apptest: går att installera, startar utan nät, behåller sparfilen, och en uppdatering via knappen byter ut allt utan att röra det gamla spelet
const start = require('./browser'), http = require('http'), fs = require('fs'), path = require('path');
const BASE = '/slingshot-game/'; // samma undermapp som på GitHub Pages
const app = path.join(__dirname, '..', 'app'), type = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
(async () => {
  let ny = 0; // 1 = låtsas att nästa version är utlagd
  const srv = http.createServer((q, r) => {
    let f = q.url.split('?')[0];
    if (!f.startsWith(BASE)) { r.writeHead(404); return r.end() }
    f = f.slice(BASE.length) || 'index.html';
    const p = path.join(app, path.normalize(f));
    if (!p.startsWith(app) || !fs.existsSync(p)) { r.writeHead(404); return r.end() }
    r.writeHead(200, { 'content-type': type[path.extname(p)], 'cache-control': 'max-age=600' }); // som GitHub Pages
    if (f == 'index.html') return r.end(fs.readFileSync(p, 'utf8').replace(/const VERSION=(\d+)/, (_, n) => 'const VERSION=' + (+n + ny)).replace(/\?v=(\d+)/g, (_, n) => '?v=' + (+n + ny)));
    if (f == 'sw.js') return r.end(fs.readFileSync(p, 'utf8').replace(/const V = (\d+)/, (_, n) => 'const V = ' + (+n + ny)));
    if (f.startsWith('js/')) return r.end(fs.readFileSync(p, 'utf8') + `\n(window.LADDAT ??= []).push(${ny});`);
    r.end(fs.readFileSync(p));
  });
  await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
  const b = await start(), x = await b.newContext({ viewport: { width: 390, height: 760 } }), p = await x.newPage(), fel = [], ok = (v, t) => { if (!v) fel.push(t) };
  p.on('pageerror', e => fel.push(e.message));
  p.on('response', r => { if (r.status() >= 400 && r.url().includes('127.0.0.1')) fel.push(r.status() + ' ' + r.url()) });
  await p.goto(`http://127.0.0.1:${srv.address().port}${BASE}`);
  await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForFunction(() => navigator.serviceWorker.controller);
  const cdp = await x.newCDPSession(p), m = await cdp.send('Page.getAppManifest'), ins = await cdp.send('Page.getInstallabilityErrors');
  fel.push(...m.errors.map(e => e.message), ...ins.installabilityErrors.map(e => e.errorId).filter(e => e != 'in-incognito'));
  const nr = await p.evaluate(() => VERSION);
  await p.evaluate(async () => { S.best = 77; save(); localStorage.setItem('snodden-v1', 'gammalt'); await (await caches.open('moon-v1')).put('/x', new Response('gammalt')) });

  const ver = async () => { await p.evaluate(() => { settings(false); settings(true) }); await p.waitForFunction(() => !$('ver').textContent.includes('Checking')); return p.evaluate(() => [$('ver').textContent, !$('set-up').hidden, $('set-up').textContent]) };
  const läge = () => p.evaluate(() => ({ nr: VERSION, best: S.best, filer: [...new Set(window.LADDAT)].join(), antal: LADDAT.length, skript: [...document.querySelectorAll('script[src]')].length }));
  const v1 = await ver(); ok(v1[0].includes('Version ' + nr) && v1[0].includes('latest') && !v1[1], 'senaste versionen: ' + v1);

  // En ny version läggs ut. Knappen ska komma, och ett tryck ska byta ut alla filer
  ny = 1; const v2 = await ver(); ok(v2[1] && v2[2] == 'Update to version ' + (nr + 1), 'knappen: ' + v2);
  await Promise.all([p.waitForNavigation(), p.click('#set-up')]);
  const u = await läge(); ok(u.nr == nr + 1 && u.filer == '1' && u.antal == u.skript, 'blandade filer efter uppdateringen: ' + JSON.stringify(u)); ok(u.best == 77, 'sparfilen försvann vid uppdateringen');
  // Vänta tills den nya versionens cache är klar och den gamla är städad
  const cachar = () => p.evaluate(async () => (await caches.keys()).filter(k => /^slingshot-v/.test(k)).join());
  let k = ''; for (let i = 0; i < 50 && (k = await cachar()) != 'slingshot-v' + (nr + 1); i++) await p.waitForTimeout(200);
  ok(k == 'slingshot-v' + (nr + 1), 'cacharna efter uppdateringen: ' + k);
  ok(await p.evaluate(async () => localStorage.getItem('snodden-v1') == 'gammalt' && await caches.has('moon-v1')), 'det gamla spelets data rördes');

  // Utan nät ska den nya versionen starta
  srv.closeAllConnections?.(); srv.close(); await x.setOffline(true); await p.reload();
  const o = await läge(); ok(o.nr == nr + 1 && o.filer == '1' && o.antal == o.skript && o.best == 77, 'startar inte rätt utan nät: ' + JSON.stringify(o));
  const v3 = await ver(); ok(v3[0].includes('Could not') && !v3[1], 'versionen utan nät: ' + v3);
  console.log(fel.length ? 'FEL: ' + fel.join('; ') : 'OK: apptestet');
  await b.close(); process.exit(fel.length ? 1 : 0);
})().catch(e => { console.log(e); process.exit(1) });
