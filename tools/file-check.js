// Kollar att alla filer i app/ är med överallt och har samma versionsnummer
const fs = require('fs'), path = require('path'), app = path.join(__dirname, '..', 'app');
const html = fs.readFileSync(path.join(app, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(app, 'sw.js'), 'utf8'), fel = [];
const v = (html.match(/const VERSION=(\d+)/) || [])[1], sv = (sw.match(/const V = (\d+);/) || [])[1];
if (!v || v !== sv) fel.push(`index.html har version ${v} men sw.js har ${sv}`);
const code = ['style.css', ...fs.readdirSync(path.join(app, 'js')).map(f => 'js/' + f)];
for (const f of code) {
  if (!html.includes(`"${f}?v=${v}"`)) fel.push(f + ' saknas i index.html eller har fel nummer');
  if (!sw.includes(`'${f}'`)) fel.push(f + ' saknas i listan i sw.js');
}
for (const [, f] of html.matchAll(/(?:src|href)="((?:js\/|style)[^"?]*)/g)) if (!code.includes(f)) fel.push(f + ' finns inte');
if (/snodden|['"]moon-/.test(fs.readFileSync(path.join(app, 'js/save.js'), 'utf8').replace(/\/\/.*/g, ''))) fel.push('sparnyckeln krockar med det gamla spelet');
// Alla skript delar namn, så samma namn i två filer stoppar hela spelet
const names = {};
for (const f of code.filter(f => f.endsWith('.js'))) for (const [, line] of fs.readFileSync(path.join(app, f), 'utf8').matchAll(/^(?:const|let|function) +([^\n]*)/gm)) { const n = line.match(/^\w+/)?.[0]; if (n) (names[n] ??= []).push(f) }
for (const n in names) if (names[n].length > 1) fel.push(n + ' finns i både ' + names[n].join(' och '));
console.log(fel.length ? 'FEL: ' + fel.join('; ') : 'OK: alla filer med, version ' + v);
process.exit(fel.length ? 1 : 0);
