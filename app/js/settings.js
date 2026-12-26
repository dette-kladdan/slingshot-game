// Inställningarna och versionskollen
function verText(x = '') { $('ver').innerHTML = `Version ${VERSION}<br>${BUILT}<br>${x}` }

async function checkVersion() {
  $('set-up').hidden = true;
  if (!location.protocol.startsWith('http')) return verText();
  verText('Checking for updates…');
  try {
    const r = await fetch('./?fresh', { cache: 'no-store' });
    const n = r.ok && +((await r.text()).match(/const VERSION=(\d+)/) || [])[1];
    if (!n) throw 0;
    if (n > VERSION) { verText('There is a new version!'); $('set-up').textContent = `Update to version ${n}`; $('set-up').hidden = false }
    else verText('You have the latest version');
  } catch { verText('Could not check for updates') }
}

function settings(open) {
  letGo();
  $('set').hidden = !open;
  $('set-fx').setAttribute('aria-checked', !S.mute);
  if (open) { checkVersion(); $('set-ok').focus({ focusVisible: false }) } else $('gear').blur();
}

$('gear').onclick = () => settings(true);
$('set-ok').onclick = () => settings(false);
$('set-fx').onclick = () => { S.mute = !S.mute; save(); $('set-fx').setAttribute('aria-checked', !S.mute); audio(); SOUND.stretch(1) };
$('set-up').onclick = () => { save(); location.reload() };
$('set').onclick = e => { if (e.target == $('set') && !corner(e)) settings(false) };
addEventListener('keydown', e => { if (e.key == 'Escape' && !$('set').hidden) settings(false) });
