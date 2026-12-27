// Fuskmenyn, bara för att prova. Tre snabba tryck högst upp till vänster när inställningarna är öppna. Tas bort före släpp
const TRIAL = { on: false, best: 0, coins: 0 }; // provskott med en starkare slangbella rör aldrig det riktiga rekordet
let taps = [];
const corner = e => e.clientX < 130 && e.clientY < 150;

function setPower(m, fly = '') {
  CR.kind = fly;
  TRIAL.on = m != SHOT.top; power = m; TRIAL.best = TRIAL.coins = 0; streak = 0; shot = null;
  for (const b of $('powers').children) b.setAttribute('aria-pressed', +b.dataset.m == m && !fly);
  for (const b of $('flights').children) b.setAttribute('aria-pressed', b.dataset.fly == fly);
  applyGear(); toSling();
  hud();
}
function cheat(open) { $('cheat').hidden = !open; if (open) { settings(false); $('wipe').textContent = 'Reset everything' } }

$('set').addEventListener('pointerdown', e => {
  if (!corner(e)) return;
  taps = [...taps.filter(t => e.timeStamp - t < 1200), e.timeStamp];
  if (taps.length >= 3) { taps = []; cheat(true) }
});
$('powers').onclick = e => { const m = +e.target.dataset?.m; if (m) { setPower(m); cheat(false) } };
$('flights').onclick = e => { const f = e.target.closest('[data-fly]')?.dataset.fly; if (f) { setPower(100, f); cheat(false) } };
$('wipe').onclick = () => {
  if ($('wipe').textContent != 'Tap again to reset') return $('wipe').textContent = 'Tap again to reset';
  Object.assign(S, fresh(), { mute: S.mute }); save(); setPower(SHOT.top); cheat(false);
};
$('rich').onclick = () => { S.coins += 500; save(); hud(); cheat(false) };
$('cheat-ok').onclick = () => cheat(false);
