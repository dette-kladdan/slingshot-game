// Sparfilen. Det gamla spelet ligger på samma webbadress och delar lagring med det här, så nyckeln får aldrig börja på "snodden"
const KEY = 'slingshot-game', SAVE_V = 1;
const fresh = () => ({ v: SAVE_V, best: 0, coins: 0, up: { sling: 0, rocket: 0, tank: 0, cool: 0 }, mute: false });

// Gör om äldre sparfiler till dagens form. När SAVE_V höjs: lägg till ett steg här, till exempel if (d.v < 2) {...}
function upgrade(d) {
  if (!d || typeof d != 'object' || !(d.v >= 1)) return fresh();
  return { ...fresh(), ...d, up: { ...fresh().up, ...d.up }, v: Math.max(d.v, SAVE_V) };
}

let S = fresh();
try { S = upgrade(JSON.parse(localStorage.getItem(KEY))) } catch {}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} }
