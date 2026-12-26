// Spelloopen. Fast tidssteg, så att allt går lika fort på alla telefoner
const STEP = 1 / 60;
function step(dt) { time += dt; stepFlight(dt) }

function draw() {
  c.setTransform(scale * dpr, 0, 0, scale * dpr, 0, 0);
  if (shake && !calm) c.translate(Math.sin(time * 91) * 6 * shake, Math.cos(time * 77) * 6 * shake);
  world();
  balloon(.47, .13, '#ffc933', '#d18a10', 2);
  balloon(.27, .21, '#e8473d', '#b52a22');
  yard();
  drawBest();
  meter();
  drawBird();
  drawLoot();
  aimDots();
  drawBits();
  flyingBall();
  drawTexts();
  height();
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
size(); hud(); draw();
requestAnimationFrame(t => { last = t; frame(t) });

if ('serviceWorker' in navigator && location.protocol.startsWith('http') && self === self.top)
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
