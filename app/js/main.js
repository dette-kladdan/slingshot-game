// Spelloopen. Fast tidssteg, så att allt går lika fort på alla telefoner
const STEP = 1 / 60;
function step(dt) { time += dt; stepFlight(dt) }

function draw() {
  // Zoomen gör att det får plats mer värld på skärmen. Alla ritfunktioner räknar med W och H
  const w0 = W, h0 = H; W /= zoom; H /= zoom;
  c.setTransform(scale * dpr * zoom, 0, 0, scale * dpr * zoom, 0, 0);
  if (shake && !calm) c.translate(Math.sin(time * 91) * 6 * shake, Math.cos(time * 77) * 6 * shake);
  world();
  magpie();
  yard();
  drawSky();
  drawCruise(false);
  drawBest();
  meter();
  aimDots();
  drawTicks();
  drawSpeed();
  drawBits();
  flyingKid();
  drawCruise(true);
  nearClouds();
  drawTexts();
  W = w0; H = h0;
  c.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  gauges();
  drawCruiseHud();
  height();
  shopButton();
}

let last = 0, left = 0;
function frame(now) {
  if (window.FAST) return; // skript som kör step() själva stänger av loopen
  left = Math.min(left + (now - last) / 1000, .1); last = now;
  while (left >= STEP) { step(STEP); left -= STEP }
  draw();
  requestAnimationFrame(frame);
}

addEventListener('resize', () => { size(); draw() });
addEventListener('pagehide', save);
size(); applyGear(); fillSky(); hud(); draw();
requestAnimationFrame(t => { last = t; frame(t) });

if ('serviceWorker' in navigator && location.protocol.startsWith('http') && self === self.top)
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
