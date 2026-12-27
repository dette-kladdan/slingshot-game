// Gör att spelet startar utan nät. Med nät hämtas alltid senaste index.html, så ändringar syns direkt.
// Varje version har en egen cache med alla sina filer, så att gamla och nya filer aldrig blandas. Numret höjs av tools/version.js
const V = 19;
const CACHE = 'slingshot-v' + V, FONTS = 'slingshot-fonts';
const CODE = ['style.css', 'js/draw.js', 'js/save.js', 'js/sound.js', 'js/shot.js', 'js/speed.js', 'js/rocket.js', 'js/cruise.js', 'js/flight.js', 'js/gnome.js', 'js/kid.js', 'js/sky.js', 'js/shop.js', 'js/gauge.js', 'js/dive.js', 'js/meter.js', 'js/hud.js', 'js/world.js', 'js/yard.js', 'js/settings.js', 'js/cheat.js', 'js/main.js'];
const FILES = ['./', ...CODE.map(f => f + '?v=' + V), 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })));
    // Mitt i en utläggning kan sidan vara äldre än den här filen. Då avbryts installationen och görs om nästa gång
    const html = await (await c.match('./')).text();
    if (!html.includes('const VERSION=' + V + ',')) { await caches.delete(CACHE); throw new Error('fel version') }
  })());
});

self.addEventListener('activate', e => {
  // Städa bara bort egna cachar. Det gamla spelets heter moon- och ligger på samma webbadress
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('slingshot-') && k !== CACHE && k !== FONTS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const cached = async (name, req) => (await caches.open(name)).match(req);

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  // Typsnitten ändras aldrig: ta dem ur cachen när de finns där
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith((async () => {
      const hit = await cached(FONTS, req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok) await (await caches.open(FONTS)).put(req, res.clone());
      return res;
    })());
    return;
  }
  // Versionskollen i inställningarna ska alltid fråga nätet, aldrig cachen
  if (url.origin !== location.origin || url.searchParams.has('fresh')) return;
  // Filer med versionsnummer ändras aldrig: cachen först, annars nätet. Aldrig en annan version
  if (url.searchParams.has('v')) { e.respondWith(cached(CACHE, req).then(hit => hit || fetch(req))); return }
  // Sidan och resten: nätet först, cachen om nätet är borta eller segt
  e.respondWith((async () => {
    const net = fetch(req, { cache: 'no-cache' });
    net.catch(() => {});
    const slow = new Promise((_, no) => setTimeout(() => no(new Error('slow')), 3000));
    try { return await Promise.race([net, slow]) }
    catch { return (await cached(CACHE, req.mode === 'navigate' ? './' : req)) || net }
  })());
});
