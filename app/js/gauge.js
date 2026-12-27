// Mätarna på högra sidan: bränslet och värmen. Ritas på skärmen, inte i världen
function gauges() {
  if (!P.rocket || mode != 'fly') return;
  const fuel = P.fuel / (CR.kind ? CRUISE.fuel : fuelFor(power)), heat = RK.heat, y = H * .2, h = 124;
  tube(W - 58, y, h, fuel, ['#ffe07a', '#f0941e'], 0, fuel > 0 && fuel < .25);
  tube(W - 23, y, h, heat, ['#ff4a35', '#ffb13d'], .7, heat > .7);
  // En droppe för bränslet och en låga för värmen
  icon(W - 58, y + h + 6, () => { c.fillStyle = '#ffc933'; c.beginPath(); c.moveTo(0, -10); c.bezierCurveTo(3, -4, 7, -1, 7, 3); c.arc(0, 3, 7, 0, Math.PI); c.bezierCurveTo(-7, -1, -3, -4, 0, -10); c.fill(); E(-2.5, 4, 1.6, 2.6, '#fff3b8') });
  icon(W - 23, y + h + 6, () => { const hot = heat > .7; Q(hot ? '#ff4a35' : '#ff7b2e', [-7, 4], [-6, -3], [-3, -1], [1, -10], [4, -3], [6, -5], [7, 4], [4, 9], [-4, 9]); Q('#ffc933', [-3, 5], [0, -2], [3, 5], [1, 8], [-1, 8]) });
}
function icon(x, y, f) { c.save(); c.translate(x, y); E(0, 0, 16, 16, '#23233f'); E(0, 0, 13, 13, '#3a3a5e'); f(); c.restore() }

// Ett glasrör. k är hur fullt det är (0 till 1), zone är var det röda fältet börjar, och warn får det att blinka
function tube(x, y, h, k, [top, low], zone, warn) {
  c.save(); c.translate(x + (warn && zone && !calm ? Math.sin(time * 70) * 1.5 : 0), y);
  B('#23233f', -12, -4, 24, h + 8, 12); B('#3a3a5e', -8, 0, 16, h, 8);
  c.save(); c.beginPath(); c.roundRect(-8, 0, 16, h, 8); c.clip();
  if (zone) { c.globalAlpha = .4; B('#ff4a35', -9, 0, 18, h * (1 - zone)); c.globalAlpha = 1 }
  if (k > .005) {
    const g = c.createLinearGradient(0, 0, 0, h), u = 14 + (h - 14) * k; g.addColorStop(0, top); g.addColorStop(1, low); // botten göms av märket
    B(g, -9, h - u, 18, u); B('#ffffff88', -9, h - u, 18, 3);
    if (warn && !calm && time % .3 < .12) { c.globalAlpha = .45; B('#fff', -9, h - u, 18, u); c.globalAlpha = 1 }
  }
  c.restore();
  for (let i = 1; i < 4; i++) L('#ffffff66', 2, [3, h * i / 4], [8, h * i / 4]);
  B('#ffffff40', -6, 7, 4, h - 34, 2);
  c.restore();
}
