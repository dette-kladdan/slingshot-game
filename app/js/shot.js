// Skottet: reglerna och fingret. Det här är spelets hjärta, och siffrorna att skruva på ligger samlade här
const SHOT = {
  top: 6,           // meter för ett skott där allt är 100 %
  maxPull: 2.2,     // hur långt bandet går att dra, i enheter
  drag: .5,         // hur mycket bollen följer fingret
  sweep: .8,        // sekunder för pilen från kant till kant
  perfect: .06,     // hur långt från mitten som räknas som perfekt (0 till 1). Med .06 är fönstret cirka 30 ms. Under .04 kan pilen hoppa över fältet mellan två bilder
  worst: .3,        // det sämsta släppet ger så här stor del av höjden
  fullPull: .95, straight: 5, // så mycket drag och högst så många grader snett får ett perfekt skott ha
  streak: .06,      // så mycket extra höjd per perfekt skott i rad
};
let power = SHOT.top; // meter för ett perfekt skott med den slangbella man har
const deg = r => r * 180 / Math.PI;

// Pilen: 0 är vänsterkanten, 1 högerkanten, .5 mitten. Den svänger som en pendel: bromsar in på sidorna och är snabbast i mitten
const needle = t => .5 - .5 * Math.cos(Math.PI * t / SHOT.sweep);

// Höjden är slangbellans styrka (power) gånger drag, sikte och tajming, plus sviten. Allt annat vore svårt att förstå efteråt
function judge(pull, angle, n, streak) {
  const d = Math.abs(n - .5) * 2, a = Math.abs(deg(angle));
  const hit = d <= SHOT.perfect;
  const r = {
    pull: Math.min(1, pull) ** 1.3,
    aim: Math.max(0, 1 - (a / 45) ** 1.2),
    timing: hit ? 1 : lerp(SHOT.worst, .97, (1 - (d - SHOT.perfect) / (1 - SHOT.perfect)) ** 1.4),
    hit, perfect: hit && pull >= SHOT.fullPull && a <= SHOT.straight,
  };
  r.streak = r.perfect ? streak + 1 : 0;
  r.bonus = Math.max(0, r.streak - 1) * SHOT.streak;
  r.height = power * r.pull * r.aim * r.timing * (1 + r.bonus);
  return r;
}

// Fingret. Man drar var som helst på skärmen, och bollen åker åt motsatt håll
const pull = { x: 0, y: 0 };
let finger = null, charge = 0, ticks = 0;
const pullLen = () => Math.hypot(pull.x, pull.y) / SHOT.maxPull;
const pullAngle = () => Math.atan2(-pull.x, Math.abs(pull.y)); // 0 är rakt upp (eller rakt ner, om man drar uppåt), plus är åt höger
const down = () => pull.y > 0; // drar man bandet uppåt åker nissen neråt

function letGo() { finger = held = null; pull.x = pull.y = 0; charge = 0; ticks = 0 }

function dragTo(px, py) {
  const k = SHOT.drag / scale / PX;
  let y = -py * k, x = px * k; const side = Math.abs(y) * .8;
  x = clamp(x, -side, side); // högst cirka 39 grader åt sidan
  const l = Math.hypot(x, y), m = l > SHOT.maxPull ? SHOT.maxPull / l : 1;
  pull.x = x * m; pull.y = y * m;
  const t = Math.floor(pullLen() * 6); if (t > ticks) SOUND.stretch(t / 6); ticks = t;
}

cv.onpointerdown = e => {
  audio();
  if (mode == 'fly') { try { cv.setPointerCapture(e.pointerId) } catch {} return CR.kind == 'stick' ? stickOn(e.clientX, e.clientY, e.pointerId) : rocketOn(e.clientX, e.pointerId) }
  if (finger || !e.isPrimary) return;
  if (mode == 'land') toSling();
  if (mode != 'ready') return;
  try { cv.setPointerCapture(e.pointerId) } catch {}
  finger = { id: e.pointerId, x: e.clientX, y: e.clientY };
};
cv.onpointermove = e => { if (held?.id === e.pointerId) { held.x = e.clientX; held.y = e.clientY } if (finger?.id === e.pointerId) dragTo(e.clientX - finger.x, e.clientY - finger.y) };
cv.onpointerup = e => {
  if (held?.id === e.pointerId) held = null;
  if (finger?.id !== e.pointerId) return;
  dragTo(e.clientX - finger.x, e.clientY - finger.y);
  if (pullLen() < .15) return letGo(); // ångrade sig
  shoot(pullLen(), pullAngle(), needle(charge), down());
};
cv.onpointercancel = letGo;
addEventListener('blur', letGo);
