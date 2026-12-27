// Ritar appikonerna med spelets egen grafik. Kör: node tools/make-icons.js
const start = require('./browser'), fs = require('fs'), path = require('path'), url = require('url');
(async () => {
  const app = path.join(__dirname, '..', 'app'), b = await start(), p = await b.newPage();
  await p.goto(url.pathToFileURL(path.join(app, 'index.html')).href);
  const make = (size, zoom) => p.evaluate(([size, zoom]) => {
    window.FAST = 1;
    const o = document.createElement('canvas'), was = c; o.width = o.height = size; c = o.getContext('2d'); c.scale(size / 512, size / 512);
    const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#3aa4e2'); g.addColorStop(.8, '#d6eef0'); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
    cloud(95, 110, 1.4, .95); cloud(430, 160, 1.2, .9);
    Q('#5fb287', [0, 400], [130, 350], [300, 385], [512, 340], [512, 512], [0, 512]); B('#57a35a', 0, 425, 512, 90);
    c.translate(256, 256); c.scale(zoom, zoom); c.translate(0, 176); c.scale(3.9, 3.9); sling();
    c = was; return o.toDataURL('image/png').split(',')[1];
  }, [size, zoom]);
  for (const [name, size, zoom] of [['icon-192', 192, 1], ['icon-512', 512, 1], ['maskable-512', 512, .8], ['apple-touch-icon', 180, .95]])
    fs.writeFileSync(path.join(app, 'icons', name + '.png'), Buffer.from(await make(size, zoom), 'base64'));
  await b.close();
})().catch(e => { console.log(e); process.exit(1) });
