// Höjer versionen med ett och skriver in den överallt. Kör en gång före varje push som ändrar app/: node tools/version.js
const fs = require('fs'), path = require('path'), app = path.join(__dirname, '..', 'app');
const html = path.join(app, 'index.html'), sw = path.join(app, 'sw.js');
const s = fs.readFileSync(html, 'utf8'), w = fs.readFileSync(sw, 'utf8');
const m = s.match(/const VERSION=(\d+),BUILT='[^']*'/);
if (!m || !/const V = \d+;/.test(w)) throw Error('hittar inte versionen i app/index.html eller app/sw.js');
const n = +m[1] + 1, nu = new Date().toLocaleString('en-GB', { timeZone: 'Europe/Stockholm', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
fs.writeFileSync(html, s.replace(m[0], `const VERSION=${n},BUILT='${nu}'`).replace(/\?v=\d+"/g, `?v=${n}"`));
fs.writeFileSync(sw, w.replace(/const V = \d+;/, `const V = ${n};`));
console.log('version', n, nu);
