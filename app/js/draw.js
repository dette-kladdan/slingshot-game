// Ritgrunden: canvasen, kameran och de små hjälparna som all grafik byggs av
const $ = id => document.getElementById(id);
const cv = $('c');
let c = cv.getContext('2d'); // byts tillfälligt ut när ikonerna ritas

// Världens mått: 1 enhet = PX bildpunkter. Marken ligger på y = 0 och GROUND är kamerans höjd när man står på den
const PX = 20, REST = 2.6, GROUND = -7;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let W = 351, H = 760, scale = 1, dpr = 1;
let cam = GROUND, camX = 0, time = 0;

const lerp = (a, b, t) => a + (b - a) * t;
const hash = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s) };
const wrap = (v, n) => ((v % n) + n) % n;

function size() {
  const w = innerWidth, h = innerHeight;
  if (!w || !h) return;
  dpr = Math.min(2, devicePixelRatio || 1);
  scale = Math.min(h / 760, w / 350);
  W = w / scale; H = h / scale;
  cv.width = w * dpr; cv.height = h * dpr;
}

// Ellips, månghörning, rundad ruta, linje och fri form (samma skrivsätt som i SVG).
// Med ink > 0 ritas allt som en mörkblå siluett som är ink bildpunkter tjockare. Det är så outlined() gör konturen
const INK = '#23233f';
let ink = 0;
function fillIn(f, p) {
  const go = m => p ? c[m](p) : c[m]();
  if (ink) { c.fillStyle = c.strokeStyle = INK; c.lineWidth = ink * 2; c.lineJoin = 'round'; go('stroke') } else if (f) c.fillStyle = f;
  go('fill');
}
function E(x, y, rx, ry = rx, f) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); fillIn(f) }
function Q(f, ...p) { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); fillIn(f) }
function B(f, x, y, w, h, r = 0) { c.beginPath(); c.roundRect(x, y, w, h, r); fillIn(f) }
function L(col, w, ...p) { c.strokeStyle = ink ? INK : col; c.lineWidth = w + ink * 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke() }
function D(f, d) { fillIn(f, new Path2D(d)) }
function DL(col, w, d) { c.strokeStyle = ink ? INK : col; c.lineWidth = w + ink * 2; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)) }
function outlined(f, w = 1.6) { ink = w; f(); ink = 0; f() }
// Toningar: lin går från (x0, y0) till (x1, y1), rad från mitten och ut. Färgerna fördelas jämnt
const stops = (g, cols) => { cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g };
const lin = (x0, y0, x1, y1, ...cols) => stops(c.createLinearGradient(x0, y0, x1, y1), cols);
const rad = (x, y, r, ...cols) => stops(c.createRadialGradient(x, y, 0, x, y, r), cols);

// Ritar f en gång till en bild som sedan återanvänds. Den täcker x från -w till w och y från -h till h
const sprites = new Map();
function sprite(name, w, h, f) {
  const k = scale * dpr, key = name + k;
  let o = sprites.get(key);
  if (!o) {
    o = document.createElement('canvas'); o.width = Math.ceil(w * 2 * k); o.height = Math.ceil(h * 2 * k);
    const was = c; c = o.getContext('2d'); c.scale(k, k); c.translate(w, h); f(); c = was;
    if (sprites.size > 12) sprites.clear();
    sprites.set(key, o);
  }
  c.drawImage(o, -w, -h, w * 2, h * 2);
}

// Ritar f med origo på en plats i världen
function at(x, y, f, a = 0, s = 1) {
  c.save();
  c.translate(W / 2 + (x - camX) * PX, H - (y - cam) * PX);
  if (a) c.rotate(a);
  if (s != 1) c.scale(s, 1);
  f();
  c.restore();
}
