/* ---------- Ansichten von oben ---------- */
const kreis = (r, x = 0, y = 0, n = 48) => arc(x, y, r, r, 0, 360 - 360 / n, n - 1);
const klecks = (r, seed = 5) => { const z = zufall(seed * 977 + 3), a = z() * 6, b = z() * 6; return Array.from({ length: 40 }, (_, i) => { const t = i * 9 * RAD, q = r * (1 + .05 * Math.sin(3 * t + a) + .035 * Math.sin(5 * t + b)); return [q * Math.cos(t), q * Math.sin(t)]; }); };
/* Flüssigkeitsfläche: farbig gefüllt, schwarz-weiß gestrichelt */
function nass(g, q, st, a = {}) {
  if (!g.sw) g.l(q, { zu: 1, f: st.c, s: ton(st.c, -.35), w: a.w ?? 1, o: a.o ?? .78, hit: false });
  else { g.l(q, { zu: 1, f: '#fff', w: a.w ?? .9, hit: false }); const B = huelle(q); for (let y = B[1] + 6, i = 0; y < B[3] - 2; y += 8, i++) for (const [x0, x1] of strecken(q, y)) if (x1 - x0 > 9) g.l([[x0 + 3 + i % 2 * 6, y], [x1 - 3, y]], { w: .7, dash: '9 6', cap: 'butt', hit: false }); }
}
/* Inhalt einer Schale in Aufsicht: r = Radius der Flüssigkeit bzw. des Bodens */
function vonOben(g, r, gewoelbt) {
  const c = g.it.c || {}, st = c.l1 && g.stoff(c.l1.s), so = c.so && g.stoff(c.so.s), z = zufall(31);
  const rl = gewoelbt && st ? r * Math.sqrt(Math.max(4, c.l1.v) / 100) : r, q = kreis(rl);
  if (st) {
    nass(g, q, st); g.marken.l1 = [rl * .62, rl * .52];
    if (c.trueb) { if (!g.sw) g.l(q, { zu: 1, f: '#fff', s: 'none', w: 0, o: .55, hit: false }); g.punkte(q, Math.min(260, flaeche(q) / 30), zufall(77), v => v, 1.1, g.sw ? '#000' : ton(st.c, -.3)); }
  }
  if (so) { const R = r * .96 * Math.sqrt(c.so.v / 100), k = klecks(R, 7); g.fest(k, -1e4, c.so.form || 'pulver', so, null, 17); g.marken.so = [-R * .4, R * .3]; }
  if (st && c.blasen) for (let i = 0; i < 26; i++) { const a = z() * 6.28, d = rl * .9 * Math.sqrt(z()); g.c(d * Math.cos(a), d * Math.sin(a), 1.6 + z() * 2.4, { korn: 1, f: '#fff', w: .9, s: g.sw ? '#000' : ton(st.c, -.45), hit: false }); }
}
const oben = (id, n, k, b, o = {}) => ger(id, n + ' (von oben)', k, 1, { inhalt: 1, oben: o.w ? 'w' : 'z', p: { b }, ui: { b: num('Durchmesser', 14, 360) }, an: p => o.platz ? [A('l', 'platz', -p.b * .06, 0, 180, { zu: [8 - p.b / 2, 0] }), A('r', 'platz', p.b * .06, 0, 0, { zu: [p.b / 2 - 8, 0] })] : [], c: o.c || {}, z(g, p) {
  const R = p.b / 2; o.vor?.(g, R);
  g.l(kreis(R), { zu: 1, f: g.f(o.porz ? '#e9ecef' : '#eef7fc'), w: 2, s: o.porz ? g.f('#8c98a5', '#000') : g.k });
  const r = R - (o.wand ?? 3); if (o.wand !== 0) g.l(kreis(r), { zu: 1, f: g.f(o.porz ? '#f7f8f9' : '#f6fbfe'), w: .9, hit: false });
  vonOben(g, r - (o.w ? 2 : 0), o.w); o.nach?.(g, R);
} });
const tuelle = (g, R) => g.l([[-R * .97, -R * .24], [-R - 7, -R * .06], [-R - 7, R * .06], [-R * .97, R * .24]], { zu: 1, f: g.f('#eef7fc'), w: 2 });

ger('objekto', 'Objektträger (von oben)', 0, 1, { p: { b: 76, h: 26, tropfen: 1, dm: 13, s: 'kmno4aq', s2: '', s3: '', s4: '', papier: false, pl: '', so: '', wander: 0, deckglas: false, rand: true },
  ui: { b: num('Länge', 40, 200), h: num('Breite', 14, 80), tropfen: num('Tropfen', 0, 4), dm: num('Tropfengröße', 4, 40), s: ['Tropfen 1', 'stoff', 'l'], s2: ['Tropfen 2 (leer: wie 1)', 'stoff0', 'l'], s3: ['Tropfen 3 (leer: wie 1)', 'stoff0', 'l'], s4: ['Tropfen 4 (leer: wie 1)', 'stoff0', 'l'], papier: ja('Filterpapierstreifen'), pl: ['Papier getränkt mit', 'stoff0', 'l'], so: ['Kristall in der Mitte', 'stoff0', 's'], wander: num('Farbzone wandert (links − / rechts +)', -100, 100), deckglas: ja('Deckglas'), rand: ja('Mattrand') },
  an: p => { // Schiene vom Rand über den Objektträger, mit Fangpunkt an jedem Tropfen
    const n = p.tropfen, r = Math.min(p.dm / 2, p.h / 2 - 1), d = Math.max(p.dm * 1.35, (p.b * .72) / n), e = Math.max(p.b / 2 - 6, r + 4), X = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * d + r * .4), x = n ? X[0] : Math.min(9, p.b * .12);
    return [-1, 1].map(s => A(s < 0 ? 'l' : 'r', 'platz', s * x, 0, s < 0 ? 180 : 0, { zu: [s * e, 0], fang: X.map(q => [(q - x) / (e - x), r * .6 + 8]) })); },
  z(g, p) {
    const B = p.b / 2, H = p.h / 2, r = Math.min(p.dm / 2, H - 1); g.mst = [];
    g.r(-B, -H, p.b, p.h, { r: 1.5, f: g.f('#e3f1f8') }); if (p.rand) g.r(-B + 1.5, -H + 1.5, p.b * .16, p.h - 3, { f: g.f('#cfdde6', '#ddd'), s: 'none', w: 0, hit: false });
    if (p.papier) g.r(-B + 3, -H * .72, p.b - 6, H * 1.44, { f: g.f('#fbf8ee'), w: 1.1, hit: false });
    const pl = p.papier && p.pl && g.stoff(p.pl); if (pl) { nass(g, [[-B + 3, -H * .72], [B - 3, -H * .72], [B - 3, H * .72], [-B + 3, H * .72]], pl, { o: .55, w: 1.1 }); g.mst.push([p.pl, [-B * .55, H * .4]]); }
    const zone = (st, x0) => { const w = p.wander / 100 * (B - 8 - Math.abs(x0)); if (Math.abs(w) < 1) return; const y = Math.min(r * .8, H * .6), s = Math.sign(w), q = [...arc(x0, 0, y * .8, y, s > 0 ? 270 : -90, s > 0 ? 90 : 90, 10).reverse(), ...arc(x0 + w, 0, Math.min(y, Math.abs(w)), y, -90, s > 0 ? 90 : -270, 14)]; g.l(q, { zu: 1, f: g.f(st.c, '#ccc'), s: 'none', w: 0, o: .5, hit: false }); };
    const n = p.tropfen, gebraucht = new Set();
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * Math.max(p.dm * 1.35, (p.b * .72) / n), id = (i && p['s' + (i + 1)]) || p.s, st = g.stoff(id) || STOFFE.wasser; if (!p.so) zone(st, x); nass(g, kreis(r, x), st); if (!g.sw) g.l(arc(x, 0, r * .62, r * .62, 195, 255, 6), { s: '#fff', w: 1.3, o: .75, hit: false }); if (!gebraucht.has(id)) { gebraucht.add(id); g.mst.push([id, [x + r * .3, r * .3]]); } }
    const so = p.so && g.stoff(p.so); if (so) { zone(so, 0); g.fest(klecks(Math.max(3.2, r * .45), 4), -1e4, 'kristalle', so, null, 5); g.mst.push([p.so, [0, 0]]); }
    if (p.deckglas) { const d = Math.min(p.h - 4, p.b * .5) / 2; g.r(-d, -d, 2 * d, 2 * d, { f: g.f('#ffffff', 'none'), o: g.sw ? 1 : .35, s: 'none', w: 0, hit: false }); g.r(-d, -d, 2 * d, 2 * d, { w: 1, hit: false }); }
  } });

oben('petrio', 'Petrischale', 0, 90, { platz: 1, nach(g, R) { g.l(kreis(R + 2.5), { zu: 1, w: .8, hit: false }); } });
oben('kristo', 'Kristallisierschale', 0, 110, { wand: 4, c: { l1: { s: 'wasser', v: 50 } } });
oben('bechero', 'Becherglas', 0, 90, { wand: 4, c: { l1: { s: 'wasser', v: 50 } }, vor: tuelle });
oben('uhrglaso', 'Uhrglas', 0, 80, { wand: 0, w: 1, c: { so: { s: 'cuso4w', form: 'pulver', v: 26 } } });
oben('abdampfo', 'Abdampfschale', 0, 92, { porz: 1, w: 1, wand: 5, vor: tuelle, c: { l1: { s: 'kochsalzlsg', v: 55 } } });
oben('tiegelo', 'Tiegel', 0, 46, { porz: 1, wand: 5, c: { so: { s: 'mg', form: 'spaene', v: 45 } } });
oben('moersero', 'Mörser mit Pistill', 0, 102, { porz: 1, wand: 8, c: { so: { s: 'cuso4b', form: 'kristalle', v: 30 } }, nach(g, R) { const q = [[R * .1, -R * .1], [R * .95, -R * .85]]; g.l(q, { w: 14 }); g.l(q, { w: 11, s: g.f('#f3f5f6', '#fff'), hit: false }); } });

ger('haufeno', 'Feststoff-Haufen (von oben)', 7, 4, { p: { s: 'zn', form: 'pulver', b: 40 }, ui: { s: fst('Stoff'), form: wahl('Form', FORMEN), b: num('Breite', 6, 200) }, stoffname: 1, z(g, p) { const q = klecks(p.b / 2, 3); g.fest(q, -1e4, p.form, g.stoff(p.s) || STOFFE.zn, null, 21); g.treffer(q, ' stroke="#000" stroke-width="8"'); } });

/* Bleistiftmine: überall leitend, Krokodilklemmen greifen auf ganzer Länge */
ger('mine', 'Bleistiftmine (Graphitelektrode)', 6, 4, { p: { L: 60, b: 3, belag: '' }, ui: { L: num('Länge', 20, 180), b: num('Dicke', 1, 8, .5), belag: ['Abscheidung an der Spitze', 'stoff0', 's'] },
  an: p => [A('g', 'griff', -p.L / 2 + 4, 0, 90, { w: p.b, zu: [p.L / 2 - 4, 0] }), A('t', 'spitze', p.L / 2, 0, 0), A('t2', 'spitze', -p.L / 2, 0, 180), A('s', 'stab', -p.L / 2 + 8, 0, 0, { zu: [p.L / 2 - 6, 0] }), A('u', 'boden', 0, p.b / 2, 90)],
  z(g, p) { const h = p.L / 2, d = p.b / 2; const st = p.belag && g.stoff(p.belag); if (st) { g.fest([[h - p.L * .25, -d - 3.5], [h + 3, -d - 3.5], [h + 3, d + 3.5], [h - p.L * .25, d + 3.5]], -1e4, 'pulver', st, null, 8); g.mst = [[p.belag, [h - p.L * .1, d + 2]]]; } g.r(-h, -d, p.L, p.b, { r: d * .6, f: g.f('#4a5259', '#777'), w: 1 }); if (!g.sw && p.b > 2) g.l([[-h + 3, -d * .35], [h - 3, -d * .35]], { s: '#8d979f', w: .8, hit: false }); } });
G.mine.auch = [KAT[13]];
/* Leitende Teile, an die eine Krokodilklemme oder ein Kabel irgendwo greifen kann */
const LEITER = new Set(['mine', 'elektrode', 'flach', 'draht', 'blech', 'nagel']);

const RINGE = { filz: ['#e8c93a', '#d9588f', '#3f6fd0'], blatt: ['#a9c23f', '#3f8f5a', '#e9b93a'], grau: ['#c4c9ce', '#9aa1a8', '#6d757d'] };
ger('rundf', 'Rundfilter / Rundfilterchromatogramm (von oben)', 9, 4, { p: { b: 110, art: 'filz', lauf: 80, docht: true, falten: false }, ui: { b: num('Durchmesser', 40, 240), art: wahl('Farbstoffe', { '': 'keine (leerer Filter)', filz: 'schwarzer Filzstift', blatt: 'Blattfarbstoffe', grau: 'Graustufen' }), lauf: num('Laufstrecke in %', 0, 95), docht: ja('Loch mit Docht'), falten: ja('Faltlinien') }, n2: p => p.art ? 'Rundfilterchromatogramm' : 'Rundfilter', z(g, p) {
  const R = p.b / 2; g.l(kreis(R), { zu: 1, f: g.f('#faf6ea'), w: 1.6 }); const F = RINGE[p.art], L = R * p.lauf / 100, r0 = R * .12;
  if (F) { if (L > r0 + 3) { g.l(kreis(L), { zu: 1, f: g.f('#eef0ea', 'none'), w: .7, dash: '4 4', hit: false }); [2, 1, 0].forEach(i => { const m = r0 + (L - r0) * [.42, .66, .86][i], w = (L - r0) * .15; g.l(kreis(m), { zu: 1, s: g.f(F[i], ['#ddd', '#aaa', '#777'][i]), w: w * (g.sx + g.sy) / 2, o: .72, hit: false }); }); } else g.l(kreis(r0 + 3), { zu: 1, s: g.f(p.art == 'blatt' ? '#2e6b3c' : '#22303c', '#000'), w: 3.5, hit: false }); }
  if (p.falten) for (let a = 0; a < 180; a += 45) g.l([[-R * Math.cos(a * RAD), -R * Math.sin(a * RAD)], [R * Math.cos(a * RAD), R * Math.sin(a * RAD)]], { w: .7, dash: '5 4', hit: false });
  if (p.docht) { g.c(0, 0, 4.5, { f: g.f('#fff'), w: 1.3, hit: false }); g.c(0, 0, 2, { f: g.f('#d9d2bd', '#999'), w: .8, hit: false }); }
} });

ger('zelleno', 'Kammerreihe (von oben)', 6, 1, { p: { n: 4, k: 46, h: 46, papier: false, s1: 'znso4', s2: 'cuso4', s3: 'feso4aq', s4: 'agno3', s5: '', s6: '' }, ui: { n: num('Kammern', 2, 6), k: num('Kammerbreite', 24, 90), h: num('Tiefe', 20, 120), papier: ja('Filterpapier als Salzbrücke'), ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(i => ['s' + i, ['Kammer ' + i, 'stoff0', 'l']])) }, z(g, p) {
  const B = p.n * p.k / 2, h = p.h / 2; g.mst = []; g.r(-B - 3, -h - 3, 2 * B + 6, p.h + 6, { r: 3, f: g.f('#eef7fc'), w: 2 });
  for (let i = 0; i < p.n; i++) { const x = -B + i * p.k + 2, w = p.k - 4, id = p['s' + (i + 1)], st = id && g.stoff(id), q = [[x, -h], [x + w, -h], [x + w, h], [x, h]]; g.l(q, { zu: 1, f: '#fff', w: 1.2, hit: false }); if (st) { nass(g, q, st, { w: 1.2 }); g.mst.push([id, [x + w / 2, h * .55]]); } }
  if (p.papier) for (let i = 1; i < p.n; i++) g.r(-B + i * p.k - 13, -5, 26, 10, { r: 1, f: g.f('#fbf8ee'), w: 1.1, hit: false });
} });

ger('elphoo', 'Elektrophorese (von oben)', 9, 2, { p: { s: 'na2co3aq', n: 3, x1: -55, x2: 0, x3: 60, f1: '#2f6fd0', f2: '#444444', f3: '#d64541' }, ui: { s: ['Puffer', 'stoff', 'l'], n: num('Proben', 1, 3), x1: num('Probe 1: Wanderung (− / +)', -100, 100), x2: num('Probe 2: Wanderung (− / +)', -100, 100), x3: num('Probe 3: Wanderung (− / +)', -100, 100) }, an: [A('m', 'pol', -88, -34, -90), A('p', 'pol', 88, -34, -90)], z(g, p) {
  const st = g.stoff(p.s) || STOFFE.wasser; g.r(-104, -34, 208, 68, { r: 4, f: g.f('#eef7fc'), w: 2 });
  for (const s of [-1, 1]) { nass(g, [[s * 100, -30], [s * 66, -30], [s * 66, 30], [s * 100, 30]], st, { w: 1.2 }); g.l([[s * 88, -34], [s * 88, 26]], { w: 2.6, hit: false }); g.t(s * 88, -40, s < 0 ? '–' : '+', { g: 18, b: 1 }); }
  g.r(-76, -24, 152, 48, { f: g.f('#fbf8ee'), w: 1.2, hit: false }); g.l([[0, -22], [0, 22]], { w: .8, dash: '3 3', hit: false });
  for (let i = 0; i < p.n; i++) { const y = (i - (p.n - 1) / 2) * 15; g.c(p['x' + (i + 1)] * .56, y, 5, { ry: 4, f: g.f([p.f1, p.f2, p.f3][i], ['#ddd', '#999', '#555'][i]), w: .7, hit: false }); g.c(0, y, 1.2, { f: g.k, w: 0, hit: false }); }
  g.mst = [[p.s, [92, 14]]];
} });

/* Seite <-> oben, auch in der Seitenleiste umschaltbar */
const PAARE = { objekt: 'objekto', petri: 'petrio', krist: 'kristo', becher: 'bechero', uhr: 'uhrglaso', abdampf: 'abdampfo', tiegel: 'tiegelo', moerser: 'moersero', haufen: 'haufeno', filterp: 'rundf', zellen: 'zelleno', wells: 'tuepfel', elpho: 'elphoo' };
const ANDERS = { ...PAARE, ...Object.fromEntries(Object.entries(PAARE).map(([a, b]) => [b, a])) };
auch('objekto petrio zelleno', 13); auch('rundf', 1); auch('petrio', 6);
/* Aufsicht direkt hinter die Seitenansicht einsortieren */
{ const alt = { ...G }; for (const k in G) delete G[k]; const o = new Set(Object.values(PAARE)); for (const k in alt) { if (o.has(k) && k != 'tuepfel') continue; G[k] = alt[k]; if (PAARE[k] && k != 'wells') G[PAARE[k]] = alt[PAARE[k]]; } }
for (const [a, b] of Object.entries(PAARE)) { WORT[b] = [WORT[b], WORT[a], 'Aufsicht Draufsicht Vogelperspektive von oben'].filter(Boolean).join(' '); }
WORT.rundf += ' Chromatografie Filzstift Filterpapier'; WORT.objekto += ' Mikroskop Ionenwanderung Deckglas';
