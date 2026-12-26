// Himlen och landskapet i lager. par = hur mycket lagret följer med kameran: 0 är stilla långt bort, 1 är samma plan som bollen
const layerY = (base, par) => H - (base - (cam - GROUND) * par - GROUND) * PX;

// Himlens färg uppe och nere på olika höjder
const SKY = [[0, [74, 184, 214], [255, 226, 170]], [60, [58, 160, 214], [205, 232, 222]], [250, [52, 150, 214], [165, 224, 236]], [1000, [35, 102, 184], [108, 187, 228]]];
const mix = (a, b, t) => `rgb(${a.map((v, i) => lerp(v, b[i], t) | 0)})`;
function sky() {
  const u = Math.max(0, cam); let k = 0; while (k < SKY.length - 2 && u > SKY[k + 1][0]) k++;
  const a = SKY[k], b = SKY[k + 1], t = clamp((u - a[0]) / (b[0] - a[0]), 0, 1);
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, mix(a[1], b[1], t));
  g.addColorStop(1, mix(a[2], b[2], t));
  c.fillStyle = g;
  c.fillRect(-9, -9, W + 18, H + 18);
  E(W * .8 - camX * .6, H * .2 + (cam - GROUND) * 2.6, 44, 44, '#fff3cf');
}

function cloud(x, y, s, a) {
  c.globalAlpha = a; c.fillStyle = '#fff'; c.beginPath();
  for (const [dx, dy, r] of [[-34, 0, 18], [-10, -14, 26], [20, -6, 22], [42, 3, 14]]) { c.moveTo(x + dx * s + r * s, y + dy * s); c.arc(x + dx * s, y + dy * s, r * s, 0, 7) }
  c.fill();
  B('#fff', x - 52 * s, y - 2 * s, 108 * s, 20 * s, 10 * s);
  c.globalAlpha = 1;
}

function clouds(par, sz, al, gap) {
  const o = cam * par, i0 = Math.floor((-o - 120) / gap), w = W + 260 * sz, drift = calm ? 0 : time * 4 * sz;
  for (let i = i0; i < i0 + H / gap + 2; i++) {
    const y = i * gap + o;
    if (cam < 4 && y > H * .45) continue; // inga moln nere bland granarna
    cloud(wrap(hash(i * 3 + par) * w + drift - camX * par, w) - 130 * sz, y, sz * (.8 + hash(i + 7) * .6), al);
  }
}

function peaks(col, shade, snow, base, hgt, gap, par, seed) {
  const y0 = layerY(base, par);
  if (y0 - hgt * 1.3 > H) return;
  const sx = camX * PX * par - W / 2, i0 = Math.floor((sx - gap * 2) / gap), n = Math.ceil(W / gap) + 4;
  for (let i = i0; i < i0 + n; i++) {
    const h = hgt * (.6 + hash(i + seed) * .6), x = (i + hash(i * 7 + seed) * .5) * gap - sx, w = gap * (.85 + hash(i * 3 + seed) * .35), t = y0 - h, k = .3;
    Q(col, [x - w, y0 + 4], [x, t], [x + w, y0 + 4]);
    Q(shade, [x, t], [x + w, y0 + 4], [x + w * .15, y0 + 4]);
    Q(snow, [x, t], [x - w * k, t + h * k], [x - w * .13, t + h * k * .72], [x, t + h * k * 1.15], [x + w * .14, t + h * k * .75], [x + w * k, t + h * k]);
  }
  c.fillStyle = col; c.fillRect(-9, y0, W + 18, Math.max(0, H - y0 + 9));
}

function hills(col, base, amp, f, o, par) {
  const y0 = layerY(base, par), sx = camX * PX * par;
  if (y0 - amp * 2 > H) return;
  c.fillStyle = col; c.beginPath(); c.moveTo(0, H + 9);
  for (let x = 0; x <= W + 12; x += 12) { const q = x - W / 2 + sx; c.lineTo(x, y0 - Math.sin(q * f + o) * amp - Math.sin(q * f * 2.3 + o) * amp * .35) }
  c.lineTo(W + 12, H + 9); c.fill();
}

function forest(col, base, h, gap, par, seed) {
  const y0 = layerY(base, par);
  if (y0 - h * 1.5 > H) return;
  const sx = camX * PX * par - W / 2, i0 = Math.floor((sx - gap) / gap), n = Math.ceil(W / gap) + 3;
  for (let i = i0; i < i0 + n; i++) {
    const q = h * (.65 + hash(i + seed) * .7), x = (i + hash(i * 5 + seed) * .6) * gap - sx, y = y0 + hash(i * 9 + seed) * 8;
    for (let k = 0; k < 3; k++) Q(col, [x - q * (.3 - k * .06), y - q * k * .26], [x, y - q * (.5 + k * .25)], [x + q * (.3 - k * .06), y - q * k * .26]);
  }
  c.fillStyle = col; c.fillRect(-9, y0, W + 18, Math.max(0, H - y0 + 9));
}

function world() {
  sky();
  clouds(3.5, .45, .4, 170);
  peaks('#b5dbe3', '#a3ccd8', '#e9f6f7', 9, 150, 150, .055, 11);
  peaks('#93c3d1', '#7fb1c2', '#eef9fa', 7, 125, 118, .11, 37);
  clouds(8, .75, .6, 250);
  hills('#8fcfc0', 6.2, 26, .009, 1, .22);
  forest('#6fb8a0', 4.6, 46, 26, .36, 5);
  hills('#5fb287', 3.6, 20, .014, 3, .52);
  forest('#43916f', 1.7, 62, 40, .74, 71);
}

// Stora moln framför allt annat, högre upp. De susar förbi och gör att man känner farten
function nearClouds() { if (cam > 12) { const a = clamp((cam - 12) / 25, 0, 1); clouds(30, 1.9, .3 * a, 620) } }
