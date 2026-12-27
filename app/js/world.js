// Himlen och landskapet i lager. par = hur mycket lagret följer med kameran: 0 är stilla långt bort, 1 är samma plan som bollen
const layerY = (base, par) => H - (base - (cam - GROUND) * par - GROUND) * PX;

// Himlens färg uppe och nere på olika höjder
const SKY = [[0, [58, 164, 226], [150, 216, 238], [255, 236, 200]], [60, [50, 150, 220], [128, 204, 238], [214, 238, 236]], [250, [40, 124, 206], [92, 178, 232], [170, 222, 242]], [1000, [24, 78, 160], [52, 128, 206], [116, 190, 232]]];
const mix = (a, b, t) => `rgb(${a.map((v, i) => lerp(v, b[i], t) | 0)})`;
function sky() {
  const u = Math.max(0, cam); let k = 0; while (k < SKY.length - 2 && u > SKY[k + 1][0]) k++;
  const a = SKY[k], b = SKY[k + 1], t = clamp((u - a[0]) / (b[0] - a[0]), 0, 1);
  c.fillStyle = lin(0, 0, 0, H * .86, mix(a[1], b[1], t), mix(a[2], b[2], t), mix(a[3], b[3], t));
  c.fillRect(-9, -9, W + 18, H + 18);
  // Solen med mjukt sken och strålar som sakta snurrar
  c.save(); c.translate(W * .8 - camX * .6, H * .2 + (cam - GROUND) * 2.6);
if (c.getTransform().f < H * scale * dpr * 1.4) { // annars är den långt under skärmen
    c.save(); c.rotate(calm ? 0 : time * .03);
    sprite('sun', 160, 160, () => {
      c.fillStyle = rad(0, 0, 160, '#fff6d8cc', '#fff1c455', '#fff1c400'); c.fillRect(-160, -160, 320, 320); c.fillStyle = rad(0, 0, 150, '#fff6d84d', '#fff6d826', '#fff6d800');
      for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(-4, -40); c.lineTo(4, -40); c.lineTo(17, -150); c.lineTo(-17, -150); c.fill() }
    });
    c.restore(); E(0, 0, 40, 40, '#fffaf0'); E(0, 0, 36, 36, rad(-8, -10, 48, '#fffdf2', '#ffeeb4'));
  }
  c.restore();
}

// Ett moln: en enda form, ljus upptill och svagt blå undertill
function cloud(x, y, s, a) {
  if (y > H + 60 * s || y < -60 * s || x < -90 * s || x > W + 90 * s) return;
  c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s);
  sprite('cloud', 72, 62, () => {
    D(lin(0, -42, 0, 20, '#ffffff', '#ffffff', '#c9e2f1'), 'M-46 18A17 17 0 0 1-50-14A15 15 0 0 1-33-24A27 27 0 0 1 14-33A22 22 0 0 1 48-16A17.5 17.5 0 0 1 50 18Z');
    D('#ffffff', 'M-30-15A20 20 0 0 1 7-27A26 26 0 0 0-14-8Q-24-15-30-15Z');
  });
  c.restore();
}

function clouds(par, sz, al, gap) {
  const o = cam * par, i0 = Math.floor((-o - 120) / gap), w = W + 260 * sz, drift = calm ? 0 : time * 4 * sz;
  for (let i = i0; i < i0 + H / gap + 2; i++) {
    const y = i * gap + o;
    if (cam < 4 && y > H * .45) continue; // inga moln nere bland granarna
    cloud(wrap(hash(i * 3 + par) * w + drift - camX * par, w) - 130 * sz, y, sz * (.8 + hash(i + 7) * .6), al);
  }
}

// haze är färgen vid foten, så att bergen försvinner i dis
function peaks(col, shade, snow, base, hgt, gap, par, seed, haze) {
  const y0 = layerY(base, par);
  if (y0 - hgt * 1.3 > H) return;
  const sx = camX * PX * par - W / 2, i0 = Math.floor((sx - gap * 2) / gap), n = Math.ceil(W / gap) + 4;
  const lit = lin(0, y0 - hgt, 0, y0, col, haze), dark = lin(0, y0 - hgt, 0, y0, shade, haze);
  for (let i = i0; i < i0 + n; i++) {
    const h = hgt * (.6 + hash(i + seed) * .6), x = (i + hash(i * 7 + seed) * .5) * gap - sx, w = gap * (.85 + hash(i * 3 + seed) * .35), t = y0 - h, k = .32;
    // Solen står till höger, så vänstersidan ligger i skugga
    Q(dark, [x - w, y0 + 4], [x - w * .52, t + h * .56], [x - w * .4, t + h * .36], [x, t], [x + w * .1, t + h * .3], [x - w * .06, t + h * .55], [x + w * .12, y0 + 4]);
    Q(lit, [x, t], [x + w * .34, t + h * .38], [x + w * .46, t + h * .44], [x + w, y0 + 4], [x + w * .12, y0 + 4], [x - w * .06, t + h * .55], [x + w * .1, t + h * .3]);
    Q('#ffffff', [x, t], [x + w * k, t + h * (k + .04)], [x + w * .22, t + h * k * .92], [x + w * .15, t + h * k * 1.35], [x + w * .07, t + h * k * .8]);
    Q(snow, [x, t], [x + w * .07, t + h * k * .8], [x - w * .03, t + h * k * 1.3], [x - w * .13, t + h * k * .85], [x - w * .24, t + h * k * 1.12], [x - w * .355, t + h * k]);
  }
  c.fillStyle = haze; c.fillRect(-9, y0, W + 18, Math.max(0, H - y0 + 9));
}

function hills(top, low, base, amp, f, o, par) {
  const y0 = layerY(base, par), sx = camX * PX * par;
  if (y0 - amp * 2 > H) return;
  c.fillStyle = lin(0, y0 - amp * 1.3, 0, y0 + 60, top, low); c.beginPath(); c.moveTo(0, H + 9);
  for (let x = 0; x <= W + 12; x += 12) { const q = x - W / 2 + sx; c.lineTo(x, y0 - Math.sin(q * f + o) * amp - Math.sin(q * f * 2.3 + o) * amp * .35) }
  c.lineTo(W + 12, H + 9); c.fill();
}

// En gran med hängande grenar. x, y är foten och h höjden i bildpunkter
function spruce(x, y, h, lit, dark, tiers = 4) {
  for (let k = 0; k < tiers; k++) {
    const q = 1 - k / tiers, b = y - h * (.08 + .7 * k / tiers), t = b - h * (.3 + .06 * q), w = h * .27 * (q * .8 + .2), e = h * .035;
    c.fillStyle = dark; c.beginPath(); c.moveTo(x, t); c.quadraticCurveTo(x - w * .35, b - h * .1, x - w, b); c.quadraticCurveTo(x - w * .5, b + e * 1.6, x, b + e); c.lineTo(x, t); c.fill();
    c.fillStyle = lit; c.beginPath(); c.moveTo(x, t); c.quadraticCurveTo(x + w * .35, b - h * .1, x + w, b); c.quadraticCurveTo(x + w * .5, b + e * 1.6, x - .5, b + e); c.lineTo(x - .5, t); c.fill();
  }
}

function forest(lit, dark, low, base, h, gap, par, seed) {
  const y0 = layerY(base, par);
  if (y0 - h * 1.5 > H) return;
  const sx = camX * PX * par - W / 2, i0 = Math.floor((sx - gap) / gap), n = Math.ceil(W / gap) + 3;
  c.fillStyle = lin(0, y0 - h * .3, 0, y0 + 40, dark, low); c.fillRect(-9, y0, W + 18, Math.max(0, H - y0 + h));
  for (let i = i0; i < i0 + n; i++) spruce((i + hash(i * 5 + seed) * .6) * gap - sx, y0 + hash(i * 9 + seed) * 8, h * (.65 + hash(i + seed) * .75), lit, dark, 3);
}
// Ett tunt dis som skiljer lagren åt
function mist(base, par, h, a) { const y = layerY(base, par); if (y - h > H) return; c.fillStyle = lin(0, y - h, 0, y + h, '#fffaeb00', `rgba(255,250,235,${a})`, '#fffaeb00'); c.fillRect(-9, y - h, W + 18, h * 2) }

function world() {
  sky();
  clouds(3.5, .45, .55, 170);
  peaks('#cfe6f0', '#a4c9de', '#dceef8', 9, 150, 150, .055, 11, '#d6e9ec');
  peaks('#a6cfe0', '#7caeca', '#d3e8f5', 7, 125, 118, .11, 37, '#b9dcdc');
  mist(7, .11, 60, .5);
  clouds(8, .75, .85, 250);
  hills('#a9dcb9', '#8bcbb0', 6.2, 26, .009, 1, .22);
  forest('#86c9a8', '#69b498', '#7fc4a6', 4.6, 46, 24, .36, 5);
  mist(4.6, .36, 34, .35);
  hills('#7cc98a', '#5ab083', 3.6, 20, .014, 3, .52);
  forest('#4fa477', '#37876a', '#3f8f6c', 1.7, 66, 36, .74, 71);
  mist(1.7, .74, 40, .22);
}

// Stora moln framför allt annat, högre upp. De susar förbi och gör att man känner farten
function nearClouds() { if (cam > 12) { const a = clamp((cam - 12) / 25, 0, 1); clouds(30, 1.9, .3 * a, 620) } }
