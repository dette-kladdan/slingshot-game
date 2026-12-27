// Bakgården: allt som står på marken
function fir(x, h, dark) {
  at(x, 0, () => {
    const t = h * PX; E(0, 5, t * .2, 7, '#23233f2e');
    B(lin(5, 0, -5, 0, '#8a5a38', '#54341f'), -6, -t * .14, 12, t * .14 + 5, 2);
    spruce(0, 0, t, dark ? '#3b9169' : '#4fae74', dark ? '#1f6a55' : '#2b7f5e', 5);
  });
}

function flagpole() {
  const top = -(12 + REST) * PX, t = top + 10, w = calm ? 0 : Math.sin(time * 3) * 3, v = calm ? 0 : Math.cos(time * 3) * 3;
  E(0, 5, 14, 4, '#23233f2e');
  outlined(() => { L('#ffffff', 5, [0, 4], [0, top]); E(0, top - 2, 5, 5, '#ffc933'); B('#a5a2b0', -8, -4, 16, 10, 3) }, 1.3); L('#cfd6e4', 1.8, [-1.6, 2], [-1.6, top]);
  const cloth = (y0, y1) => `M2 ${t + y0}Q18 ${t + y0 + w - 4} 34 ${t + y0 + w}T66 ${t + y0 - v}L66 ${t + y1 - v}Q50 ${t + y1 + w + 4} 34 ${t + y1 + w}T2 ${t + y1}Z`;
  outlined(() => D(lin(2, 0, 66, 0, '#2f69b8', '#4585d8', '#2f69b8', '#3f7fd9'), cloth(0, 40)), 1.3);
  D('#ffc933', cloth(16, 24)); D('#ffc933', `M20 ${t + w * .5 - 1}L28 ${t + w * .8 - 1}L28 ${t + 40 + w * .9}L20 ${t + 40 + w * .7}Z`);
}

function barn() {
  B('#8d1f19', -62, -74, 124, 76); Q('#a92a23', [-62, -74], [-44, -112], [0, -132], [44, -112], [62, -74]);
  L('#4a4658', 9, [-68, -72], [-47, -114], [0, -137], [47, -114], [68, -72]);
  B('#fffdf6', -27, -56, 54, 58); B('#8d1f19', -23, -52, 46, 54);
  L('#fffdf6', 4, [-23, -52], [23, 2]); L('#fffdf6', 4, [23, -52], [-23, 2]);
  B('#fffdf6', -11, -100, 22, 20); B('#23233f', -8, -97, 16, 14);
}

function appleTree() {
  B('#6b4630', -5, -44, 10, 46);
  E(-16, -58, 24, 22, '#5aa84f'); E(15, -62, 25, 24, '#4b9643'); E(0, -82, 26, 23, '#66b859');
  for (const [x, y] of [[-20, -52], [-6, -72], [14, -56], [22, -70], [4, -90], [-14, -66]]) E(x, y, 4, 4, '#e8473d');
}

function fence() {
  const post = i => { D(lin(7, 0, -7, 0, '#ffffff', '#fffdf6', '#cdd3e2'), 'M-6.5 7L-6.5-25L0-33L6.5-25L6.5 7Z') };
  for (let i = -24; i < 25; i++) {
    if (i > -8 && i < 3 || Math.abs(i * 1.7 - camX) > W / PX / 2 + 2) continue; // lucka där slangbellan står
    at(i * 1.7, -.3, () => { B('#23233f22', -17, 5, 34, 5, 2); B('#dfe3ee', -17, -20, 34, 5); B('#dfe3ee', -17, -7, 34, 5); ink = 1.1; post(); ink = 0; post() });
  }
}

// Tomten. w är var i steget han är (0 = står still), look är åt vilket håll han tittar, up = armarna i luften
function gnome(w = 0, look = 0, up = false) {
  for (const d of [-1, 1]) { const q = Math.sin(w) * d, x = w ? d * 1.8 + q * 6 : d * 5, y = w ? -Math.max(0, Math.cos(w) * d) * 4 : 0; D('#5a3322', `M${x - 6} ${y + 3}Q${x - 6} ${y - 5} ${x} ${y - 5}Q${x + 6.5 + look} ${y - 4} ${x + 6.5 + look} ${y + 3}Z`) }
  if (up) for (const d of [-1, 1]) { L(d > 0 ? '#5f93d0' : '#3f6fa8', 6, [d * 7, -16], [d * 14, -33], [d * 10, -49]); E(d * 10, -51, 3.6, 3.6, '#f7d0ac') }
  else for (const d of [-1, 1]) { const q = w ? Math.sin(w) * d * 3 : 0; L(d > 0 ? '#5f93d0' : '#3f6fa8', 5.6, [d * 7, -16], [d * 11 + q, -8]); E(d * 11.4 + q, -5.6, 3.2, 3.2, '#f7d0ac') }
  D(lin(10, 0, -10, 0, '#6fa3de', '#4a7fbf', '#335d92'), 'M-11-1Q-10.5-14-7-20L7-20Q10.5-14 11-1Q0 2.5-11-1Z'); D('#5a3322', 'M-10.6-6Q0-3 10.6-6L10.9-3Q0 0-10.9-3Z');
  E(0, -23, 9, 7.5, rad(3, -26, 14, '#ffe2c6', '#f7d0ac', '#e6ad86'));
  D(lin(8, -20, -8, -6, '#ffffff', '#fffdf6', '#d5dae6'), 'M-9.6-22.5Q-10.5-12-5-7Q-2.6-4.6 .6-1.4Q3-5 5.6-7.4Q10.5-12 9.6-22.5Q5-18.6 0-18.6T-9.6-22.5Z');
  if (!ink) {
    const l = look * 2, blink = !calm && time % 4.2 > 4.05;
    DL('#c3cad9', 1, 'M-4-13Q-3.4-9.6-1.4-7.4M3.6-13.4Q3.6-10 1.8-7');
    for (const x of [-3.4, 3.4]) { E(x + l, -24, 1.6, blink ? .3 : 2, '#23233f'); if (!blink) E(x + l + .5, -24.7, .6, .7, '#fff') }
    D('#fffdf6', `M${l}-19.6Q${l - 4}-21.6 ${l - 7}-18.2Q${l - 3}-16 ${l}-18Q${l + 3}-16 ${l + 7}-18.2Q${l + 4}-21.6 ${l}-19.6Z`);
    E(look * 3, -20.8, 3.1, 2.7, rad(look * 3 + 1, -22, 4.5, '#ffc2a6', '#e88d6c'));
  }
  D(lin(10, -30, -10, -30, '#f0564a', '#d8392f', '#a92a23'), 'M-11.5-25Q-9-35-4-42Q0-49 7-51Q10-51 9-47.6Q6.5-45 7.6-39Q9-31 11.5-25Q0-29.6-11.5-25Z');
  DL('#8d1f19', 1.3, 'M-3-39Q2-36.4 6.6-38'); DL('#8d1f19', 2.4, 'M-10.8-25.4Q0-29.8 10.8-25.4');
}

// Vindskyddet av pinnar, där tomten bor
function shelter() {
  E(0, 3, 54, 8, '#23233f33');
  const sticks = () => { for (let i = 0; i < 5; i++) { const x = 42 - i * 6.2, top = -72 + i * 4; for (const d of [-1, 1]) L(lin(0, top, 0, 0, i % 2 ? '#a86f42' : '#b98050', i % 2 ? '#6b4630' : '#7a4a2b'), 7, [d * x, 0], [-d * (7 - i * 2), top]) } };
  outlined(() => { Q('#5a3a26', [-41, 0], [-5, -66], [5, -66], [41, 0]); sticks() }, 1.5);
  for (let i = 0; i < 5; i++) { const x = 42 - i * 6.2, top = -72 + i * 4; L('#ffffff2e', 1.6, [x + 1.8, -2], [-(7 - i * 2) + 1.8, top + 2]) }
  D(rad(0, -8, 44, '#8a4a22', '#4a2a1a', '#2e1c14'), 'M-19 1Q-10-26 0-50Q10-26 19 1Z');
  outlined(() => { B('#e2bd8a', -13, -61, 26, 4.6, 2); B('#c08a55', -12, -56, 24, 4.6, 2) }, 1);
  for (const [x, y, z] of [[-37, -13, 1], [36, -9, 1.1], [23, -37, .9], [-22, -40, 1]]) { E(x, y, 6 * z, 3.4 * z, '#3f9160'); E(x + 1, y - .8, 4 * z, 1.8 * z, '#7cc98a') }
}

function campfire() {
  const f = calm ? 0 : Math.sin(time * 9) * 2, g = calm ? 0 : Math.sin(time * 13 + 1) * 1.5;
  c.fillStyle = rad(0, -10, 62 + f * 2, '#ffc93366', '#ff9d3a22', '#ff9d3a00'); c.fillRect(-70, -80, 140, 140);
  E(0, 3, 21, 6, '#23233f33');
  D(lin(0, -34, 0, 0, '#ff9d3a', '#f0641f'), `M-10-1Q-14-11 ${-7 + g}-17Q-5-13-3-13Q-3-24 ${1 + f}-34Q2-24 7-18Q9-20 ${9 + g}-23Q14-10 9-1Z`);
  D('#ffd95a', `M-6-1Q-8-8 ${-3 + g * .5}-12Q0-15 ${f * .5}-21Q6-12 6-7Q6-3 5-1Z`); D('#fff6d8', 'M-3-1Q-3-6 0-9Q3-6 3-1Z');
  outlined(() => { L('#8a5a38', 5, [-10, 0], [10, -4]); L('#a86f42', 5, [-10, -4], [10, 0]) }, 1);
  for (const x of [-14, -5, 5, 14]) { E(x, 3, 5.6, 4, '#7d7a8c'); E(x + .8, 2, 4, 2.4, '#b5b2c0') }
  if (!calm) for (let i = 0; i < 4; i++) { const t = wrap(time * .5 + i * .25, 1); c.globalAlpha = 1 - t; E(Math.sin(i * 9 + time * 2) * 8, -20 - t * 46, 1.4, 1.4, '#ffc933') } c.globalAlpha = 1;
}

// Bandet byter färg var fjärde nivå, så att man ser att slangbellan blir bättre
const BANDS = ['#e8473d', '#f08a24', '#ffc933', '#57b85a', '#4f9fe0', '#9b6be0'];
const bandNr = () => Math.min(BANDS.length - 1, Math.floor(S.up.sling / 4));
// Grenklykan står längst bort. Nissen sitter i läderlappen med ryggen mot oss, och bandet går från grenarna till lappen
const TIP = [32, -80];
function fork() {
  const arms = 'M0-22C-3-40-30-44-32-78M0-22C3-40 30-44 32-78';
  outlined(() => {
    L(lin(9, 0, -9, 0, '#b57a48', '#8a5636', '#5f3a24'), 17, [0, 8], [0, -26]);
    DL(lin(34, 0, -34, 0, '#b57a48', '#8a5636', '#6b432a'), 13, arms);
    D('#57b36a', 'M7-14Q15-27 27-22Q21-11 7-14Z');
  }, 1.8);
  DL('#d9a066', 2.4, 'M4.6 6L4.6-20C7-38 33-46 35.6-76M-27.6-76C-26-50-6-42-3-28'); DL('#4a2d1c', 1.3, 'M-3 2Q-5-8-3-16M-14-42Q-19-47-22-53M1-6Q3-10 1-15'); DL('#3f9160', 1.2, 'M9-14.4Q16-20 24-21');
  for (const d of [-1, 1]) { ink = 1.4; E(d * 32, -83, 6.6, 3.6); ink = 0; E(d * 32, -83, 6.6, 3.6, '#efcf9c'); E(d * 32, -83, 3.4, 1.7, '#d3a468') }
  outlined(() => { for (let i = 0; i < 4; i++) L(i % 2 ? '#e6d3ad' : '#fff3d6', 3.6, [-9, -19 - i * 4.4], [9, -21 - i * 4.4]) }, 1);
}
function sling() {
  // Bandet följer fingret, och dallrar tomt efter skottet
  const held = mode == 'ready' || mode == 'snap', wob = calm ? 0 : Math.sin(wobble * 34) * wobble * .7, pullK = clamp(pullLen(), 0, 1);
  const bx = (mode == 'snap' ? P.x : pull.x) * PX, by = -(mode == 'snap' ? P.y : REST + pull.y + (held ? 0 : wob)) * PX;
  // Drar man uppåt slår han runt, så att han sitter med huvudet neråt. t är 1 som vanligt och -1 upp och ner
  const v = held ? 1 - 2 * turn * turn * (3 - 2 * turn) : 1, t = Math.abs(v) < .12 ? .12 : v;
  const col = BANDS[bandNr()], z = KID * (1 + .12 * pullK), seat = held ? 15 : 0, half = held ? 17 : 13; // han kommer lite närmare oss när bandet dras
  E(0, 9, 30, 7, '#23233f33'); fork();
  if (held) {
    c.globalAlpha = .22; E(bx, 14, 24, 6, INK); c.globalAlpha = 1;
    // Händerna håller i bandet, en bit upp från lappen
    const hand = d => [(d * lerp(half, TIP[0], .42) - bx * .42) / z, (lerp(by + seat * t, TIP[1], .42) - by) / z / t];
    c.save(); c.translate(bx, by); c.scale(z, z * t); rider(() => kidBack([hand(-1), hand(1)], mode == 'snap' ? .8 : 0)); c.restore();
  }
  const band = (k, w, dx = 0) => { for (const d of [-1, 1]) { const x0 = d * TIP[0] + dx, x1 = bx + d * half + dx, y1 = by + seat * t, sag = held ? 7 * (1 - pullK) : 5; DL(k, w, `M${x0} ${TIP[1] + 5}Q${(x0 + x1) / 2} ${(TIP[1] + y1) / 2 + sag} ${x1} ${y1}`) } };
  outlined(() => { band(col, lerp(6.4, 4.8, pullK)); for (const d of [-1, 1]) B(col, d * TIP[0] - 8, TIP[1] + 2, 16, 6.5, 3) }, 1.4); band('#ffffff66', 1.4, 1);
  c.save(); c.translate(0, by); c.scale(1, t);
  const y = seat, leather = `M${bx - half - 3} ${y - 5}Q${bx} ${y + 1} ${bx + half + 3} ${y - 5}Q${bx + half + 3} ${y + 7} ${bx + half * .55} ${y + 10}Q${bx} ${y + 13} ${bx - half * .55} ${y + 10}Q${bx - half - 3} ${y + 7} ${bx - half - 3} ${y - 5}Z`;
  outlined(() => D(lin(bx + half, y - 5, bx - half, y + 12, '#a8683c', '#84492a', '#5a3020'), leather), 1.5);
  c.setLineDash([3, 3.4]); DL('#e8bd84', 1.3, `M${bx - half + 1} ${y - 1}Q${bx} ${y + 4.6} ${bx + half - 1} ${y - 1}M${bx - half * .5} ${y + 7}Q${bx} ${y + 9.6} ${bx + half * .5} ${y + 7}`); c.setLineDash([]); c.restore();
}

// Skatan flyger förbi då och då, i lite olika höjd varje gång. Bara dekoration
function magpie() {
  if (calm) return;
  const every = 13, n = Math.floor(time / every), x = (time % every) * 75 - 60;
  if (x > W + 60) return;
  const f = Math.sin(time * 11) * 11;
  c.save();
  c.translate(x, H * (.3 + hash(n + 2) * .12) + Math.sin(time * 1.7) * 9 + (cam - GROUND) * PX);
  outlined(() => {
    D('#34345c', 'M-9-2L-31-5Q-33 0-29 3L-9 4Z'); D(lin(0, -8, 0, 9, '#34345c', '#23233f'), 'M-13 0Q-8-9 3-8Q8-13 14-10Q19-8 18-3Q16 9 2 9Q-9 8-13 0Z');
    D('#fffdf6', 'M-5 5Q2 0 9 3Q6 8.6 1 8.4Q-3 8-5 5Z'); D('#ffc933', 'M17.6-7L26-3.6L17.6-2Z');
    D('#5b83d6', `M-8-1Q-9 ${-5 - f} ${-3} ${-9 - f}Q4 ${-8 - f * .8} 7-1Q0 2-8-1Z`);
  }, 1.2);
  E(13, -5.4, 1.9, 1.9, '#fff'); E(13.5, -5.2, 1, 1, INK);
  c.restore();
}

// Marken: gräs med strån i kanten, en stig, blommor, stenar och svampar. Allt ligger fast i världen
function ground() {
  at(camX, 0, () => {
    c.fillStyle = lin(0, 0, 0, 150, '#9bdb72', '#6cc065', '#479f5b', '#358750'); c.fillRect(-W, 0, W * 2, H);
  });
  const x0 = Math.floor((camX - W / PX / 2) * 2) - 2, n = Math.ceil(W / PX * 2) + 5, sway = calm ? 0 : Math.sin(time * 1.6) * 1.5;
  for (let i = x0; i < x0 + n; i++) at(i / 2, 0, () => { const h = 5 + hash(i) * 7, d = sway + (hash(i + 5) - .5) * 5; D('#9bdb72', `M-6 2Q-4-3 ${-6 + d}-${h * .7}Q-1-3 0 2ZM-2 2Q1-4 ${1 + d}-${h}Q3-3 4 2ZM2 2Q5-2 ${7 + d}-${h * .6}Q6-1 7 2Z`) });
  // Stigen fram till slangbellan
  at(0, 0, () => { D(lin(0, 2, 0, 170, '#e9c78c', '#cfa066'), 'M-34 7Q0 1 34 7Q46 12 34 18Q22 30 34 60Q52 100 96 190L-70 190Q-40 110-26 66Q-16 34-30 18Q-46 12-34 7Z'); D('#ffffff30', 'M4 6Q26 6 33 9Q38 12 30 15Q18 9 4 6Z'); for (const [x, y, q] of [[-8, 34, 4], [10, 58, 5]]) { E(x, y + 1, q * 1.5, q * .7, '#b98a55'); E(x, y, q * 1.4, q * .6, '#e3dcc8') } });
  for (let i = Math.floor(x0 / 2); i < x0 / 2 + n / 2; i++) for (let k = 0; k < 3; k++) {
    const q = i * 7 + k * 31, x = i + hash(q) * .9, y = 14 + hash(q + 3) * 72, z = .7 + y / 130, kind = hash(q + 9);
    if (Math.abs(x) < 2.2 + y / 60) continue;
    at(x, 0, () => {
      c.translate(0, y); c.scale(z, z); const d = sway * .8;
      if (kind < .5) { DL('#8fd873', 1.8, `M-4 0Q-4-5 ${-7 + d}-8M0 0Q0-6 ${d}-11M4 0Q4-5 ${7 + d}-8`); return }
      if (kind > .94) { E(0, 1, 7, 2, '#23233f22'); outlined(() => { D('#fffdf6', 'M-2.5 0Q-2-5-2.4-7L2.4-7Q2-5 2.5 0Z'); D(lin(7, 0, -7, 0, '#f0564a', '#c9352c'), 'M-8-6Q-7-15 0-15Q7-15 8-6Q0-4-8-6Z') }, 1); for (const [a, b] of [[-3.4, -9], [1, -12], [4, -8.4]]) E(a, b, 1.3, 1.1, '#fff'); return }
      if (kind > .87) { E(1, 1, 9, 3, '#23233f22'); E(0, -2, 8, 5, '#8d8a99'); E(1.4, -3.4, 5.6, 3, '#c0bdca'); return }
      const col = ['#ffffff', '#ffc933', '#f08bb0', '#a78bf0'][hash(q + 1) * 4 | 0]; DL('#2f7f4c', 1.5, `M0 0Q${d * .4}-4 ${d}-8`);
      c.translate(d, -9); for (let j = 0; j < 5; j++) { c.rotate(Math.PI * 2 / 5); E(0, -2.7, 1.8, 2.5, col) } E(0, 0, 1.7, 1.7, col == '#ffc933' ? '#f0801e' : '#ffc933');
    });
  }
}

function yard() {
  for (const [x, h, dark] of [[-15.5, 17, 1], [12.5, 22.2, 1], [16, 15], [-20, 12], [-23, 19, 1], [-26, 14], [-31, 20, 1], [-35, 15], [26.5, 18, 1], [30, 13], [34, 21, 1]]) if (Math.abs(x - camX) < W / PX / 2 + 8) fir(x, h, dark);
  at(21.5, 0, barn);
  for (const [x, z] of [[16.8, 1], [27.2, .8], [-17.6, .9]]) at(x, 0, () => { E(0, -15 * z, 16 * z, 16 * z, '#e2bd52'); E(0, -15 * z, 11 * z, 11 * z, '#cfa53a'); E(0, -15 * z, 5 * z, 5 * z, '#e2bd52') });
  at(-12.2, 0, appleTree);
  at(6.8, 0, flagpole);
  fence();
  if (cam < 8) { ground(); drawHoles() }
  at(-5.9, -.35, () => { c.scale(1.18, 1.18); shelter() });
  at(-3.1, -.5, campfire);
  if (G.job == 'home') drawGnome();
  at(0, 0, sling);
  if (G.job != 'home') drawGnome();
}
