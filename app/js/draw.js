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

// Ellips, månghörning, rundad ruta och linje
function E(x, y, rx, ry = rx, f) { if (f) c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill() }
function Q(f, ...p) { c.fillStyle = f; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill() }
function B(f, x, y, w, h, r = 0) { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill() }
function L(col, w, ...p) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke() }

// Ritar f med origo på en plats i världen
function at(x, y, f, a = 0, s = 1) {
  c.save();
  c.translate(W / 2 + (x - camX) * PX, H - (y - cam) * PX);
  if (a) c.rotate(a);
  if (s != 1) c.scale(s, 1);
  f();
  c.restore();
}
