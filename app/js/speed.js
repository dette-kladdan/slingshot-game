// Fartkänslan: kameran, zoomen, fartstrecken och höjdstrecken. Svaga skott (under cirka 8 m) ser ut precis som vanligt
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let zoom = 1, off = 20; // off = hur högt över skärmens nederkant bollen ligger, i enheter

function stepCamera(dt) {
  const fly = mode == 'fly', v = fly ? P.vy : 0;
  zoom += (1 - .28 * P.strong * clamp((Math.abs(v) - 14) / 60, 0, 1) - zoom) * Math.min(1, dt * 5);
  // På väg upp ligger bollen lågt och på väg ner högt, så att man alltid ser det som kommer
  const f = .5 - (v > 0 ? .2 : .14) * P.strong * clamp(v / 30, -1, 1);
  off += (H / PX / zoom * f - off) * Math.min(1, dt * 2.5);
  if (fly || mode == 'land') cam = Math.max(GROUND, P.y - off);
  else { cam += (GROUND - cam) * Math.min(1, dt * 6); if (cam - GROUND < .01) cam = GROUND }
  const side = cruising() || mode == 'ready' || mode == 'snap' ? 0 : P.x - clamp(P.x, -6, 6);
  camX += (side - camX) * Math.min(1, dt * 7); if (Math.abs(camX) < .01) camX = 0;
  SOUND.wind(fly ? P.strong * clamp(Math.abs(v) / 90, 0, 1) : 0);
}

// Vita streck som susar förbi, fler och längre ju fortare det går
function drawSpeed() {
  if (calm || mode != 'fly') return;
  const k = P.strong * clamp((Math.abs(P.vy) - 16) / 70, 0, 1);
  if (k <= 0) return;
  for (let i = 0; i < 26; i++) {
    const p = 26 + hash(i + 50) * 22, len = (30 + 150 * k) * (.5 + hash(i + 8)), x = hash(i + 90) * W, y = wrap(hash(i + 20) * H + cam * p, H + len * 2) - len;
    if (Math.abs(x - W / 2) < 34) continue; // håll fritt runt bollen
    c.globalAlpha = k * (.2 + hash(i + 70) * .4); L('#fff', 1.5 + hash(i) * 2, [x, y], [x, y + len]);
  }
  c.globalAlpha = 1;
}

// Höjdstreck längs vänsterkanten, så att man ser hur fort man stiger
function drawTicks() {
  if (cam < 2) return;
  const lo = Math.max(1, Math.floor((cam - REST) / 10)), hi = Math.ceil((cam + H / PX) / 10);
  c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '400 17px "Lilita One",sans-serif';
  for (let i = lo; i <= hi; i++) {
    const y = H - (i * 10 + REST - cam) * PX, big = i % 5 == 0;
    c.globalAlpha = big ? .95 : .55; L('#fff', big ? 4 : 2.5, [0, y], [big ? 26 : 14, y]);
    if (big) { c.strokeStyle = '#23233f'; c.lineWidth = 4; c.lineJoin = 'round'; c.strokeText(i * 10 + ' m', 34, y); c.fillStyle = '#fff'; c.fillText(i * 10 + ' m', 34, y) }
  }
  c.globalAlpha = 1;
}
