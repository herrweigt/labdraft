/* ---------- Zustand ---------- */
const $ = i => document.getElementById(i), leer = () => ({ v: 1, name: 'Neue Versuchsskizze', items: [], n: 1, stoffe: {}, opt: { sw: false, be: 'text', st: 'name', zst: true, gitter: true } });
let S = leer(), wahlIds = new Set(), sicht = { x: 0, y: 0, z: 1 }, modus = null, faden = null, zeiger = null, vergangen = [], zukunft = [], zuletzt = '';
const ls = { get: k => { try { return JSON.parse(localStorage.getItem('vz-' + k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('vz-' + k, JSON.stringify(v)); } catch { } } };
let eigeneStoffe = ls.get('stoffe') || {}, eigeneVorlagen = ls.get('vorlagen') || [];
const stoff = id => S.stoffe[id] || eigeneStoffe[id] || STOFFE[id];
const it = id => S.items.find(i => i.id == id), def = i => G[i.k];
const istDing = i => !!G[i.k];

/* ---------- Lage und Anschlüsse ---------- */
const welt = (i, x, y) => { const r = i.r * RAD, a = x * i.f * i.sx, b = y * i.sy; return [i.x + a * Math.cos(r) - b * Math.sin(r), i.y + a * Math.sin(r) + b * Math.cos(r)]; };
const lokal = (i, x, y) => { const r = -i.r * RAD, a = x - i.x, b = y - i.y; return [(a * Math.cos(r) - b * Math.sin(r)) / i.sx * i.f, (a * Math.sin(r) + b * Math.cos(r)) / i.sy]; };
const norm = a => ((a % 360) + 540) % 360 - 180;
const wWinkel = (i, a) => norm(i.r + Math.atan2(Math.sin(a * RAD) * i.sy, Math.cos(a * RAD) * i.sx * i.f) / RAD);
const anschluss = (i, id) => AN(def(i), i.p).find(a => a.id == id);
const punkt = (i, a, t = 0) => { const z = a.zu || [a.x, a.y]; return welt(i, a.x + (z[0] - a.x) * t, a.y + (z[1] - a.y) * t); };
function lot(i, a, q) { if (!a.zu) return 0; const [x, y] = lokal(i, ...q), dx = a.zu[0] - a.x, dy = a.zu[1] - a.y, l = dx * dx + dy * dy; return l ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l)) : 0; }
const kinder = i => S.items.filter(k => k.par && k.par.id == i.id);
function sippe(i, o = new Set()) { o.add(i.id); for (const k of kinder(i)) if (!o.has(k.id)) sippe(k, o); return o; }
function setze(k) { // Kind an seinem Elternteil ausrichten
  const e = it(k.par.id), pa = e && anschluss(e, k.par.pp), ca = anschluss(k, k.par.cp);
  if (!pa || !ca) { k.par = null; return; }
  k.r = norm(e.r + k.par.dr); const z = punkt(e, pa, k.par.t), w = punkt(k, ca, k.par.ct); k.x += z[0] - w[0]; k.y += z[1] - w[1];
}
function folge(i, tiefe = 0) { if (tiefe > 40) return; for (const k of kinder(i)) { setze(k); folge(k, tiefe + 1); } }
const krokWeite = w => w <= 12 ? f1(w) : 0; // breite Bleche greift die Klemme von vorn, also geschlossen
/* Richtung, in der eine Krokodilklemme absteht: quer zum Stab, an dessen Enden auch längs */
function klemmRichtung(e, pa, t, v) {
  if (!pa.zu) return null; const a = punkt(e, pa, 0), b = punkt(e, pa, 1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], K = [[-x[1], x[0]], [x[1], -x[0]]];
  if (t * l < 9) K.push([-x[0], -x[1]]); if ((1 - t) * l < 9) K.push(x);
  return K.reduce((p, q) => q[0] * v[0] + q[1] * v[1] > p[0] * v[0] + p[1] * v[1] + .01 ? q : p);
}
function weiteAnpassen(k, ca, pa, e) { if (!pa.w) return; const quer = Math.abs(Math.sin(pa.a * RAD)) > .7 || pa.t == 'griff', w = pa.w * (quer ? e.sx : e.sy) / k.sx; if (ca.t == 'stopf' && ca.id == 'u' && 'w' in k.p) k.p.w = f1(w); if (ca.t == 'backe' && 'jw' in k.p) k.p.jw = f1(w); }
function verbinde(k, cp, e, pp, t = 0, ct = 0) {
  const ca = anschluss(k, cp), pa = anschluss(e, pp);
  if (!FREI[ca.t]) { let r = norm(wWinkel(e, pa.a) + 180 - wWinkel(k, ca.a)); if (ca.bi && Math.abs(r) > 90) r = norm(r + 180); k.r = norm(k.r + r); }
  if (pa.t == 'griff' && pa.w == null) pa.w = 20;
  if (ca.t == 'backe' || ca.t == 'stopf') weiteAnpassen(k, ca, pa, e);
  if (k.k == 'krok' && ca.t == 'backe') { const q = Math.cos(k.r * RAD) * k.f, s = Math.sin(k.r * RAD) * k.f, d = klemmRichtung(e, pa, t, [q, s]); k.p.jw = krokWeite(k.p.jw * k.sy); if (d) k.r = norm(Math.atan2(d[1], d[0]) / RAD + (k.f < 0 ? 180 : 0)); }
  if (ca.t == 'hals' && pa.id == 'u' && 'w' in e.p && ca.w) e.p.w = f1(ca.w * k.sx / e.sx);
  if (ca.t == 'griff' && 'jw' in e.p && ca.w) e.p.jw = e.k == 'krok' ? krokWeite(ca.w) : f1(ca.w * k.sx / e.sx);
  k.par = { id: e.id, cp, pp, t, ct, dr: norm(k.r - e.r) }; setze(k);
}
const belegt = (i, pid, ausser) => S.items.some(k => !ausser.has(k.id) && ((k.par && ((k.par.id == i.id && k.par.pp == pid) || (k.id == i.id && k.par.cp == pid))) || (k.k == 'schlauch' && [k.a, k.b].some(e => e.i == i.id && e.p == pid))));
const MEHR = { stange: 1, auflage: 1, griff: 1, stab: 1 };
function sucheRaste(i, bew) { // bester passender Anschluss in der Nähe
  const R = 26 / Math.max(.45, Math.min(1.3, sicht.z)); let best = null;
  for (const ca of AN(def(i), i.p)) {
    if (ca.w === undefined && ca.t == 'x') continue;
    for (const e of S.items) {
      if (bew.has(e.id) || !istDing(e)) continue;
      for (const pa of AN(def(e), e.p)) {
        if (PAAR[ca.t] != pa.t || (!MEHR[pa.t] && belegt(e, pa.id, bew))) continue;
        let t = 0, ct = 0, a, b;
        if (pa.zu) { b = punkt(i, ca, 0); t = lot(e, pa, b); a = punkt(e, pa, t); if (ca.zu) { const m = punkt(i, ca, .3); t = lot(e, pa, m); a = punkt(e, pa, t); ct = lot(i, ca, a); b = punkt(i, ca, ct); } }
        else { a = punkt(e, pa); ct = lot(i, ca, a); b = punkt(i, ca, ct); }
        for (const [T, w] of pa.fang || []) { const o = punkt(e, pa, T); if (Math.hypot(a[0] - o[0], a[1] - o[1]) < Math.min(w, 0.5 * (pa.fang.length > 1 ? Math.hypot(...[0, 1].map(k => punkt(e, pa, pa.fang[1][0])[k] - punkt(e, pa, pa.fang[0][0])[k])) : 1e9)) * e.sx) { t = T; a = o; break; } }
        let d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d > (ca.t == 'griff' || ca.t == 'backe' ? R * 1.7 : R)) continue;
        if (!FREI[ca.t]) { let w = Math.abs(norm(wWinkel(e, pa.a) + 180 - wWinkel(i, ca.a))); if (ca.bi) w = Math.min(w, 180 - w); if (w > (pa.t == 'auflage' ? 25 : 100)) continue; d += w * .04; }
        if (pa.t == 'auflage' || ca.t == 'auflage') d += 5; if (ca.t == 'griff' || ca.t == 'kegel' ) d += 3;
        if (!best || d < best.d) best = { d, cp: ca.id, e, pp: pa.id, t, ct };
      }
    }
  }
  return best;
}

/* ---------- Zeichnen ---------- */
const cache = new Map();
function zeichne(i, sw = S.opt.sw) {
  const d = def(i), zu = d.inhalt && i.id > 0 ? geschlossen(i) : [], key = JSON.stringify([i.k, i.p, i.c, i.sx, i.sy, zu, d.inhalt ? [i.r, i.f] : 0, sw, i.c && ['l1', 'l2', 'so', 'gas'].map(q => i.c[q] && stoff(i.c[q].s)?.c), i.p.s && stoff(i.p.s)?.c]);
  const c = cache.get(i.id); if (c && c.key == key) return c;
  const g = new Stift(sw, i, stoff); g.zu = zu; d.z(g, i.p);
  const n = { key, o: g.o, h: g.h, box: huelle(g.pts.length ? g.pts : [[0, 0]]), marken: g.marken, mst: g.mst, guss: g.guss, spiegel: g.spiegel, pts: g.pts, innen: g.innen }; cache.set(i.id, n); return n;
}
const trafo = i => `translate(${f1(i.x)} ${f1(i.y)}) rotate(${f1(i.r)}) scale(${i.f} 1)`;
function endpunkt(e, ander) { const i = e.i && it(e.i), a = i && anschluss(i, e.p); if (!a) return { q: i ? [i.x, i.y] : [e.x || 0, e.y || 0], d: null }; if (a.t == 'griff') { const q = punkt(i, a, e.t || 0), o = ander ? endpunkt(ander).q : [q[0], q[1] + 1]; return { q, d: klemmRichtung(i, a, e.t || 0, [o[0] - q[0], o[1] - q[1]]), w: krokWeite((a.w || 0) * (i.sx + i.sy) / 2) }; } const w = wWinkel(i, a.a) * RAD; return { q: punkt(i, a), d: [Math.cos(w), Math.sin(w)] }; }
const hatKrok = (s, e) => s.art == 'kabel' && s.enden == 'krok' && !(e.i && it(e.i)?.k == 'krok');
function schlauchWeg(s) { // Krokodilklemmen stehen gerade ab, der Draht beginnt erst hinter dem Griff
  const a = endpunkt(s.a, s.b), b = endpunkt(s.b, s.a), A0 = a.q, B0 = b.q, L = Math.hypot(B0[0] - A0[0], B0[1] - A0[1]) || 1, e = [(B0[0] - A0[0]) / L, (B0[1] - A0[1]) / L], ka = hatKrok(s, s.a), kb = hatKrok(s, s.b);
  if (ka) { a.d ||= e; a.q = [A0[0] + a.d[0] * 30, A0[1] + a.d[1] * 30]; } if (kb) { b.d ||= [-e[0], -e[1]]; b.q = [B0[0] + b.d[0] * 30, B0[1] + b.d[1] * 30]; }
  const o = schlauchBogen(s, a, b); o.innen = o.w; o.w = [...(ka ? [A0] : []), ...o.w, ...(kb ? [B0] : [])]; return o;
}
function schlauchBogen(s, a, b) {
  const dx = b.q[0] - a.q[0], dy = b.q[1] - a.q[1], l = Math.hypot(dx, dy) || 1, k = Math.min(150, Math.max(16, l * .45)), u = [dx / l, dy / l];
  const da = a.d || u, db = b.d || [-u[0], -u[1]], P = (q, d, m) => [q[0] + d[0] * m, q[1] + d[1] * m];
  const w = bez(a.q, P(a.q, da, k), P(b.q, db, k), b.q, 40), m0 = w[20]; if (!s.m) return { w, m: m0, m0 };
  const m = [m0[0] + s.m[0], m0[1] + s.m[1]], t = l * .25; return { w: [...bez(a.q, P(a.q, da, k * .7), P(m, u, -t), m, 26), ...bez(m, P(m, u, t), P(b.q, db, k * .7), b.q, 26)], m, m0 };
}
const DRAHTF = { rot: '#d22c2c', blau: '#1c56c4', schwarz: '#22303c', gruen: '#2e8f4e' };
function schlauchSvg(s, sw) {
  const { w, innen } = schlauchWeg(s), d = pfad(innen), st = (c, b) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${b}" stroke-linecap="butt" stroke-linejoin="round"/>`;
  const dn = s.dn == 'duenn' ? [6, 3.4] : s.dn == 'dick' ? [16, 12] : [11, 7.6], kf = DRAHTF[s.farbe] || '#22303c';
  const krok = (e, q, v) => { if (e.i && it(e.i)?.k == 'krok') return ''; const l = Math.hypot(v[0], v[1]) || 1, c = v[0] / l, n = v[1] / l, P = ([a, b]) => [q[0] + a * c - b * n, q[1] + a * n + b * c], K = krokForm(endpunkt(e).w || 0), z = (p, f, w = 1.1, x = '') => `<path d="${pfad(p.map(P), !x)}" fill="${f}" stroke="#33485c" stroke-width="${w}"${x}/>`, m = sw ? '#fff' : '#c4ccd4'; return z(K.o, m) + z(K.u, m) + K.zahn.map(p => z(p, 'none', 1.3, ' stroke-dasharray="1.2 1.8"')).join('') + z(K.griff.map(p => [p[0] > 20 ? 32 : p[0], p[1]]), sw ? '#bbb' : kf); };
  let o = s.art == 'kabel' ? st(sw ? '#000' : kf, 2.6) : st(sw ? '#000' : { rot: '#7a4a3b', klar: '#6c8496', schwarz: '#22303c', gelb: '#a5822a', gruen: '#3a7a48' }[s.farbe] || '#7a4a3b', dn[0]) + st(sw ? '#fff' : { rot: '#c9705c', klar: '#eef6fa', schwarz: '#4b5660', gelb: '#f0d98a', gruen: '#9fd3a8' }[s.farbe] || '#c9705c', dn[1]);
  if (s.art == 'kabel' && s.enden == 'krok') { const e = w.length - 1; o += krok(s.a, w[0], [w[1][0] - w[0][0], w[1][1] - w[0][1]]) + krok(s.b, w[e], [w[e - 1][0] - w[e][0], w[e - 1][1] - w[e][1]]); }
  return { o, h: `<path d="${pfad(w)}" fill="none" stroke="#000" stroke-width="18"/>`, w };
}
function zielpunkt(l) { if (!l.z) return null; if (!l.z.i) return [l.z.x, l.z.y]; const i = it(l.z.i); return i ? welt(i, l.z.x, l.z.y) : null; }
const etiketten = () => S.items.filter(i => i.k == 'etikett');
function etikettSvg(l, sw, be = S.opt.be) {
  const re = l.x >= (zielpunkt(l)?.[0] ?? l.x), z = zielpunkt(l), nr = etiketten().indexOf(l) + 1, k = sw ? '#000' : '#1d2b3a', b = be == 'linien' ? 110 : be == 'nummern' ? 24 : Math.max(16, l.t.length * l.g * .53);
  let o = ''; const x0 = re ? l.x - 5 : l.x + 5;
  if (z) o += `<path d="M${f1(x0)} ${f1(l.y)}L${f1(z[0])} ${f1(z[1])}" fill="none" stroke="${k}" stroke-width="1.1"/><circle cx="${f1(z[0])}" cy="${f1(z[1])}" r="2.1" fill="${k}"/>`;
  if (be == 'linien') o += `<path d="M${l.x} ${l.y + 5}h${re ? b : -b}" stroke="${k}" stroke-width="1.1"/>`;
  else if (be == 'nummern') o += `<circle cx="${l.x + (re ? 8 : -8)}" cy="${l.y}" r="11" fill="#fff" stroke="${k}" stroke-width="1.4"/><text x="${l.x + (re ? 8 : -8)}" y="${l.y + 4.5}" font-family="Arial, Helvetica, sans-serif" font-size="13" text-anchor="middle" fill="${k}">${nr}</text>`;
  else o += `<text x="${l.x}" y="${l.y + l.g * .34}" font-family="Arial, Helvetica, sans-serif" font-size="${l.g}" text-anchor="${re ? 'start' : 'end'}" fill="${k}">${formel(l.t)}</text>`;
  const bx = re ? l.x - 4 : l.x - b - 4;
  return { o, h: `<rect x="${bx}" y="${l.y - 13}" width="${b + 8}" height="26"/>`, box: [bx, l.y - 13, bx + b + 8, l.y + 13] };
}
const ebene = i => i.k == 'etikett' ? 90 : i.k == 'schlauch' ? 5.5 + (i.z || 0) : def(i).eb + (i.z || 0);
const sortiert = () => S.items.map((i, n) => [i, n]).sort((a, b) => ebene(a[0]) - ebene(b[0]) || a[1] - b[1]).map(a => a[0]);
/* Öffnungen, die verschlossen sind oder unter Wasser liegen: [x, y, Weite] */
function geschlossen(i) {
  const o = []; for (const a of AN(def(i), i.p)) if (a.t == 'hals') {
    if (belegt(i, a.id, LEER)) { o.push([a.x, a.y, a.w || 20]); continue; }
    const [x, y] = welt(i, a.x, a.y); for (const e of S.items) { const z = e.id != i.id && cache.get(e.id); if (z?.spiegel != null && z.innen && y > e.y + z.spiegel - 1 && drin(z.innen.map(q => welt(e, ...q)), x, y - 1)) { o.push([a.x, a.y, a.w || 20]); break; } }
  } return o;
}
const LEER = new Set();
/* Auslaufender Inhalt: Strahl oder fallende Körner bis zum nächsten Gefäß, Tisch oder ins Leere */
function gussSvg(i, d, sw) {
  const g = d.guss; if (!g || i.c?.still) return ''; const x0 = i.x + g.u, y0 = i.y + g.h, xs = x0 + g.seite * 12; let ziel = y0 + 110, auf = '';
  for (const e of S.items) { if (e.id == i.id || !istDing(e)) continue; const z = cache.get(e.id); if (z?.innen) { const P = z.innen.map(q => welt(e, ...q)), B = huelle(P); for (let y = Math.max(B[1], y0 + 4); y < B[3] + 1; y += 3) if (drin(P, xs, y)) { const t = z.spiegel != null ? Math.max(y, e.y + z.spiegel) : B[3] - 1; if (t < ziel || auf != 'g') { ziel = t; auf = 'g'; } break; } }
    if (auf != 'g') for (const a of AN(def(e), e.p)) if (a.t == 'auflage' && a.zu) { const p = punkt(e, a, 0), q = punkt(e, a, 1), y = p[1]; if (y > y0 + 3 && xs > Math.min(p[0], q[0]) - 12 && xs < Math.max(p[0], q[0]) + 12 && (y < ziel || auf == '')) { ziel = y; auf = 't'; } } }
  const st = g.st, rand = sw ? '#000' : ton(st.c, -.35), L = (x, y) => { const r = -i.r * RAD, a = x - i.x, b = y - i.y; return [(a * Math.cos(r) - b * Math.sin(r)) * i.f, a * Math.sin(r) + b * Math.cos(r)]; }; let o = '';
  const w = bez([x0, y0], [x0 + g.seite * 8, y0], [xs, y0 + 8], [xs, y0 + 22], 10).concat([[xs, Math.max(y0 + 23, ziel)]]);
  if (g.art == 'l') { const p = pfad(w.map(q => L(...q))); o += `<path d="${p}" fill="none" stroke="${rand}" stroke-width="6.4" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="${sw ? '#fff' : st.c}" stroke-width="4.4" stroke-linejoin="round"/>`; if (sw) o += `<path d="${p}" fill="none" stroke="#000" stroke-width=".8" stroke-dasharray="7 5"/>`; }
  else { const z = zufall(19), n = Math.max(6, (ziel - y0) / 7); for (let k = 0; k < n; k++) { const t = k / n, q = t < .15 ? w[Math.floor(t * 60)] : [xs, y0 + (ziel - y0) * t], [a, b] = L(q[0] + (z() - .5) * 9, q[1] + z() * 4), r = g.art == 'pulver' ? 1.3 : g.art == 'brocken' ? 4 : 2.6; o += `<circle cx="${f1(a)}" cy="${f1(b)}" r="${r}" fill="${sw ? '#fff' : st.c}" stroke="${rand}" stroke-width=".8"/>`; } }
  if (auf == 't') { if (g.art == 'l') { const P = arc(xs, ziel - 1, 34, 4, 180, 360, 20).map(q => L(...q)); o += `<path d="${pfad(P, 1)}" fill="${sw ? '#fff' : st.c}" stroke="${rand}" stroke-width="1.1"/>`; } else { const s = new Stift(sw, { id: 3 }, stoff), P = [[xs - 26, ziel], [xs - 10, ziel - 9], [xs + 10, ziel - 9], [xs + 26, ziel]]; s.fest(P, ziel - 12, g.art, st); o += `<g transform="scale(${i.f} 1) rotate(${f1(-i.r)}) translate(${f1(-i.x)} ${f1(-i.y)})">${s.o}</g>`; } }
  return o;
}
function dingSvg(i, sw) { const d = zeichne(i, sw); return d.guss ? { ...d, o: gussSvg(i, d, sw) + d.o } : d; }
const inhaltSvg = (i, sw) => i.k == 'schlauch' ? schlauchSvg(i, sw) : i.k == 'etikett' ? etikettSvg(i, sw) : dingSvg(i, sw);
/* Maße: 1 Zeichnungseinheit = 1 mm am echten Gerät */
const kasten = (i, innen) => { const z = zeichne(i); return innen && z.innen ? huelle(z.innen) : z.box; };
const masse = (i, innen = !!NENN[i.k]) => { const b = kasten(i, innen); return [(b[2] - b[0]) * i.sx, (b[3] - b[1]) * i.sy]; };
function setzeMass(i, achse, ziel, innen = !!NENN[i.k]) {
  const d = def(i), s = achse ? 'sy' : 'sx', probe = p => { const g = new Stift(false, { ...i, sx: 1, sy: 1, p }, stoff); d.z(g, p); const b = innen && g.innen ? huelle(g.innen) : huelle(g.pts); return [b[2] - b[0], b[3] - b[1]]; };
  ziel = Math.max(4, Math.min(1500, ziel)); const ist = masse(i, innen)[achse]; if (Math.abs(ist - ziel) < .05 || !ist) return;
  for (const k of ['b', 'h', 'L', 'k', 'gr']) { const u = d.ui[k]; if (!u || u[1] != 'num') continue; const a = probe(i.p), b = probe({ ...i.p, [k]: i.p[k] + 10 }), dx = (b[achse] - a[achse]) / 10, dq = Math.abs(b[1 - achse] - a[1 - achse]) / 10; if (dx > .4 && dq < .12) { const w = f1(i.p[k] + (ziel - ist) / dx / i[s]); if (w >= u[2] && w <= u[3] * 2.5) { i.p[k] = w; return; } } }
  i[s] = Math.max(.08, Math.min(12, i[s] * ziel / ist));
}
function male() {
  const V = $('dinge'), da = new Map([...V.children].map(n => [n.dataset.id, n])); let vor = null;
  for (const i of sortiert()) {
    let n = da.get(String(i.id)); if (!n) { n = document.createElementNS('http://www.w3.org/2000/svg', 'g'); n.dataset.id = i.id; }
    da.delete(String(i.id)); const d = inhaltSvg(i, S.opt.sw);
    if (n._o !== d.o) { n.innerHTML = d.o + `<g class="hit" opacity="0">${d.h}</g>`; n._o = d.o; }
    if (istDing(i)) n.setAttribute('transform', trafo(i)); else n.removeAttribute('transform');
    if (vor ? vor.nextSibling !== n : V.firstChild !== n) V.insertBefore(n, vor ? vor.nextSibling : V.firstChild); vor = n;
  }
  for (const [k, n] of da) { n.remove(); cache.delete(+k); }
  griffe(); $('leer').hidden = S.items.length > 0; $('pct').textContent = Math.round(sicht.z * 100) + ' %';
  $('blick').setAttribute('transform', `translate(${sicht.x} ${sicht.y}) scale(${sicht.z})`);
  const cv = $('flaeche'); cv.style.backgroundSize = `${20 * sicht.z}px ${20 * sicht.z}px`; cv.style.backgroundPosition = `${sicht.x}px ${sicht.y}px`; cv.classList.toggle('gitter', S.opt.gitter);
}
let geplant = 0; const spaeter = () => { if (!geplant) geplant = requestAnimationFrame(() => { geplant = 0; male(); }); };
const ecken = i => { const [a, b, c, d] = zeichne(i).box; return [[a, b], [c, b], [c, d], [a, d]].map(q => welt(i, ...q)); };
function griffe() {
  const k = 1 / sicht.z; let o = '';
  if (modus) for (const i of S.items) if (istDing(i)) for (const a of AN(def(i), i.p)) if (a.t == (modus == 'kabel' ? 'pol' : 'ende')) { const q = punkt(i, a); o += `<circle cx="${q[0]}" cy="${q[1]}" r="${8 * k}" fill="#ffffffcc" stroke="#e0115f" stroke-width="${2.5 * k}"/>`; }
  for (const id of wahlIds) {
    const i = it(id); if (!i) continue;
    if (i.k == 'schlauch') { const w = schlauchWeg(i); for (const [n, q] of [['a', endpunkt(i.a).q], ['b', endpunkt(i.b).q], ['m', w.m]]) o += `<circle data-h="${n}" data-i="${id}" cx="${q[0]}" cy="${q[1]}" r="${(n == 'm' ? 6 : 8) * k}" class="gr"/>`; continue; }
    if (i.k == 'etikett') { const b = etikettSvg(i).box, z = zielpunkt(i); o += `<rect x="${b[0]}" y="${b[1]}" width="${b[2] - b[0]}" height="${b[3] - b[1]}" class="rahm"/>`; if (z) o += `<circle data-h="z" data-i="${id}" cx="${z[0]}" cy="${z[1]}" r="${8 * k}" class="gr"/>`; continue; }
    const e = ecken(i); o += `<path d="${pfad(e, 1)}" class="rahm"/>`;
    if (wahlIds.size == 1) { const m = [(e[0][0] + e[1][0]) / 2, (e[0][1] + e[1][1]) / 2], r = i.r * RAD, h = [m[0] + 26 * k * Math.sin(r), m[1] - 26 * k * Math.cos(r)]; o += `<path d="${pfad([m, h])}" class="rahm" style="stroke-dasharray:none"/><circle data-h="r" data-i="${id}" cx="${h[0]}" cy="${h[1]}" r="${9 * k}" class="gr dreh"/>`; { const b = zeichne(i).box, q = 9 * k; for (const [ix, iy] of [[0, 0], [2, 0], [2, 2], [0, 2], [1, 0], [2, 1], [1, 2], [0, 1]]) { const w = welt(i, b[0] + (b[2] - b[0]) * ix / 2, b[1] + (b[3] - b[1]) * iy / 2), g = ix == 1 || iy == 1 ? q * .8 : q; o += `<rect data-h="g${ix}${iy}" data-i="${id}" x="${w[0] - g / 2}" y="${w[1] - g / 2}" width="${g}" height="${g}" transform="rotate(${f1(i.r)} ${f1(w[0])} ${f1(w[1])})" class="gr eck"/>`; } } for (const a of AN(def(i), i.p)) { if (['griff', 'boden', 'fuss', 'kegel', 'pol'].includes(a.t)) continue; for (const t of a.zu ? [0, 1] : [0]) { const q = punkt(i, a, t); o += `<circle cx="${q[0]}" cy="${q[1]}" r="${3.4 * k}" fill="#fff" stroke="#e0115f" stroke-width="${1.6 * k}" pointer-events="none"/>`; } } }
  }
  if (zeiger?.art == 'zug' && zeiger.raste) { const q = zeiger.raste; o += `<circle cx="${q[0]}" cy="${q[1]}" r="${13 * k}" fill="#e0115f33" stroke="#e0115f" stroke-width="${3 * k}"/>`; }
  if (zeiger?.art == 'auswahl') { const { a, b } = zeiger; o += `<rect x="${Math.min(a[0], b[0])}" y="${Math.min(a[1], b[1])}" width="${Math.abs(a[0] - b[0])}" height="${Math.abs(a[1] - b[1])}" fill="#0b4ea21a" stroke="#0b4ea2" stroke-width="${k}"/>`; }
  if (faden) o += schlauchSvg({ k: 'schlauch', art: modus, farbe: 'rot', a: faden.a, b: faden.b }, false).o;
  $('griffe').innerHTML = o;
}

/* ---------- Verlauf ---------- */
function merke() { const j = JSON.stringify(S); if (j == zuletzt) return; if (zuletzt) vergangen.push(zuletzt); if (vergangen.length > 120) vergangen.shift(); zuletzt = j; zukunft = []; ls.set('stand', S); knoepfe(); }
function lade(j) { S = JSON.parse(j); zuletzt = j; cache.clear(); wahlIds = new Set([...wahlIds].filter(it)); ls.set('stand', S); alles(); }
const rueck = () => { if (vergangen.length) { zukunft.push(zuletzt); lade(vergangen.pop()); } }, vor = () => { if (zukunft.length) { vergangen.push(zuletzt); lade(zukunft.pop()); } };
function knoepfe() { $('undo').disabled = !vergangen.length; $('redo').disabled = !zukunft.length; for (const m of ['schlauch', 'kabel']) $(m).setAttribute('aria-pressed', modus == m); $('sw').value = S.opt.sw ? 'sw' : 'farbe'; $('be').value = S.opt.be; $('titel').value = S.name; }
function alles() { male(); knoepfe(); inspektor(); }

/* ---------- Dinge anlegen ---------- */
function neu(k, x, y, p = {}, c) { const d = G[k], i = { id: S.n++, k, x, y, r: 0, f: 1, sx: 1, sy: 1, p: { ...structuredClone(d.p), ...p } }; if (d.inhalt) i.c = structuredClone(c || d.c || {}); S.items.push(i); return i; }
function mitte() { const b = $('cv').getBoundingClientRect(); return zuWelt(b.left + b.width / 2, b.top + b.height / 2); }
function einfuegen(k) { const [x, y] = mitte(), b = zeichne({ id: -1, k, r: 0, f: 1, s: 1, x: 0, y: 0, p: G[k].p, c: G[k].c }).box; cache.delete(-1); let o = 0; while (S.items.some(i => istDing(i) && Math.hypot(i.x - (x + o - (b[0] + b[2]) / 2), i.y - (y + o - (b[1] + b[3]) / 2)) < 6)) o += 24; const i = neu(k, x + o - (b[0] + b[2]) / 2, y + o - (b[1] + b[3]) / 2); wahlIds = new Set([i.id]); merke(); alles(); return i; }
function loesche() { if (!wahlIds.size) return; for (const i of S.items) { if (wahlIds.has(i.id)) continue; if (i.par && wahlIds.has(i.par.id)) i.par = null; if (i.k == 'schlauch') for (const e of ['a', 'b']) if (wahlIds.has(i[e].i)) { const q = endpunkt(i[e]).q; i[e] = { x: q[0], y: q[1] }; } if (i.k == 'etikett' && i.z && wahlIds.has(i.z.i)) i.weg = 1; } S.items = S.items.filter(i => !wahlIds.has(i.id) && !i.weg); wahlIds.clear(); merke(); alles(); }
let ablage = null;
function kopiere() { if (wahlIds.size) ablage = JSON.stringify(S.items.filter(i => wahlIds.has(i.id))); }
function fuegeEin(dx = 30, dy = 30) {
  if (!ablage) return; const alt = JSON.parse(ablage), m = {}; for (const i of alt) m[i.id] = S.n++;
  for (const i of alt) { i.id = m[i.id]; if (i.par) i.par = m[i.par.id] ? { ...i.par, id: m[i.par.id] } : null; if (istDing(i) || i.k == 'etikett') { i.x += dx; i.y += dy; } if (i.k == 'schlauch') for (const e of ['a', 'b']) i[e] = m[i[e].i] ? { ...i[e], i: m[i[e].i] } : { x: (i[e].x || 0) + dx, y: (i[e].y || 0) + dy }; if (i.z?.i) i.z = m[i.z.i] ? { ...i.z, i: m[i.z.i] } : null; S.items.push(i); }
  wahlIds = new Set(Object.values(m)); ablage = JSON.stringify(S.items.filter(i => wahlIds.has(i.id))); merke(); alles();
}
const doppelt = () => { kopiere(); fuegeEin(); };
function drehe(i, r) { const alt = i.r; i.r = norm(r); if (i.par) { i.par.dr = norm(i.par.dr + i.r - alt); setze(i); } folge(i); }

/* ---------- Automatisch beschriften ---------- */
const AQ = /lösung|lsg|Reagenz|indikator|Phenolphthalein|Bromthymolblau|Methylorange|saft|wein|^Tee$|Tinte|^Bier$|Spülmittel/i;
const zustand = id => { const s = stoff(id); if (!s || id == 'rauchg') return ''; if (s.z != 'l') return s.z; if (s.aq || /\(aq\)/.test(s.f || '')) return 'aq'; if (/\(l\)/.test(s.f || '')) return 'l'; return AQ.test(s.n) ? 'aq' : 'l'; };
const nameStoff = id => { const s = stoff(id); if (!s) return ''; const f = (s.f || '').replace(/\((aq|l|s|g)\)$/, ''), z = S.opt.zst && zustand(id) ? ` (${zustand(id)})` : ''; return (S.opt.st == 'formel' && f ? f : S.opt.st == 'beides' && f ? `${s.n}, ${f}` : s.n) + z; };
function nameGeraet(i) { const d = def(i); if (d.stoffname) { const s = stoff(i.p.s); return d.stoffname === 1 || (S.opt.st == 'formel' && s?.f) ? nameStoff(i.p.s) : (s?.n || '') + d.stoffname + (S.opt.zst ? ' (s)' : ''); } return d.n2 ? (i.k == 'elektrode' || i.k == 'flach' ? (i.p.s == 'graphit' ? 'Graphitelektrode' : stoff(i.p.s)?.n + 'elektrode') : d.n2(i.p)) : d.n.replace(/ \(.*\)$/, ''); }
const STUMM = new Set(['tisch', 'text', 'pfeil', 'ghs', 'rahmen', 'blasen', 'rauch', 'flamme', 'winkel', 'gerade', 'teilchen', 'form', 'bogen', 'block', 'zusammen', 'bild', 'faden', 'reaktion', 'krok', 'funke', 'abzug', 'strahl']);
function beschrifte(alle = true) {
  S.items = S.items.filter(i => i.k != 'etikett'); const L = [], da = new Set(), rein = (t, i, q, seite) => { if (t && !da.has(t)) { da.add(t); L.push({ t, i: i.id, q, seite, w: welt(i, ...q) }); } };
  const dinge = S.items.filter(istDing); if (!dinge.length) return; const B = huelle(dinge.filter(i => i.k != 'tisch').flatMap(ecken).concat(dinge.length == 1 ? ecken(dinge[0]) : [])), cx = (B[0] + B[2]) / 2;
  for (const i of dinge) {
    const z = zeichne(i), c = i.c;
    if (c && def(i).inhalt) { if (c.so) rein(nameStoff(c.so.s), i, z.marken.so || [0, 0]); if (c.l1 && z.marken.l1) rein(nameStoff(c.l1.s), i, z.marken.l1); if (c.l2 && z.marken.l2) rein(nameStoff(c.l2.s), i, z.marken.l2); if (c.gas && z.marken.gas) rein(nameStoff(c.gas.s), i, z.marken.gas); }
    else if (!z.mst) { if (i.p.gas && i.k != 'flasche') rein(nameStoff(i.p.gas), i, z.marken.gas || [0, 0]); if (i.k == 'hofmann' || i.k == 'mhof') { rein(nameStoff(i.p.gl), i, z.marken.gas, -i.f); rein(nameStoff(i.p.gr), i, z.marken.gas2, i.f); rein(nameStoff(i.p.s), i, z.marken.l1, i.f); } if (z.marken.so) rein(nameStoff(['elektrode', 'flach'].includes(i.k) ? i.p.belag : i.k == 'halbz' ? i.p.m : i.k == 'soxhlet' ? i.p.so : i.p.s), i, z.marken.so); if (z.marken.l1 && i.k != 'hofmann' && i.k != 'mhof') rein(nameStoff(i.k == 'zelle2' ? i.p.s1 : i.p.s), i, z.marken.l1); if (i.k == 'zelle2' && z.marken.l2) rein(nameStoff(i.p.s2), i, z.marken.l2); if (z.marken.trenn) rein(i.p.w == 'mem' ? 'Membran' : 'Diaphragma', i, z.marken.trenn); if (i.p.stoffe) 0; }
    for (const [s, q] of z.mst || []) if (s) rein(nameStoff(s), i, q);
    if (!alle || STUMM.has(i.k)) continue;
    const links = welt(i, (z.box[0] + z.box[2]) / 2, (z.box[1] + z.box[3]) / 2)[0] < cx; let q;
    if (z.innen) { const y = z.box[1] + (z.box[3] - z.box[1]) * .3, s = strecken(z.innen, y); q = s.length ? [links == (i.f > 0) ? s[0][0] : s[s.length - 1][1], y] : [z.box[2], y]; }
    else { const m = [(z.box[0] + z.box[2]) / 2, (z.box[1] + z.box[3]) / 2]; if (i.k == 'stativ') m[1] = z.box[1] + 30; q = z.pts.reduce((a, b) => Math.hypot(b[0] - m[0], b[1] - m[1]) < Math.hypot(a[0] - m[0], a[1] - m[1]) ? b : a); }
    rein(nameGeraet(i), i, q);
  }
  const s0 = S.items.find(i => i.k == 'schlauch' && i.art != 'kabel');
  for (const seite of [-1, 1]) {
    const l = L.filter(e => (e.seite || (e.w[0] < cx ? -1 : 1)) == seite).sort((a, b) => a.w[1] - b.w[1]); let y = -1e9; const G0 = 27;
    for (const e of l) { e.y = Math.max(e.w[1], y + G0); y = e.y; }
    const zuviel = l.length ? Math.max(0, l[l.length - 1].y - Math.max(B[3], l[l.length - 1].w[1])) : 0; if (zuviel) { let u = 1e9; for (const e of l.slice().reverse()) { e.y = Math.min(e.y, u - G0, l[l.length - 1] == e ? e.y - zuviel : 1e9); u = e.y; } }
    for (const e of l) S.items.push({ id: S.n++, k: 'etikett', x: f1(seite < 0 ? B[0] - 34 : B[2] + 34), y: f1(e.y), t: e.t, g: 15, z: { i: e.i, x: f1(e.q[0]), y: f1(e.q[1]) } });
  }
}

/* ---------- Bedienung der Zeichenfläche ---------- */
const zuWelt = (x, y) => { const b = $('cv').getBoundingClientRect(); return [(x - b.left - sicht.x) / sicht.z, (y - b.top - sicht.y) / sicht.z]; };
function zoom(f, x, y) { const b = $('cv').getBoundingClientRect(); x = x == null ? b.width / 2 : x - b.left; y = y == null ? b.height / 2 : y - b.top; const z = Math.max(.15, Math.min(6, sicht.z * f)), k = z / sicht.z; sicht = { x: x - (x - sicht.x) * k, y: y - (y - sicht.y) * k, z }; spaeter(); }
function allesBox() { const p = []; for (const i of S.items) { if (istDing(i)) p.push(...ecken(i)); else if (i.k == 'schlauch') p.push(...schlauchWeg(i).w); else { const b = etikettSvg(i).box; p.push([b[0], b[1]], [b[2], b[3]]); } } return p.length ? huelle(p) : [-200, -200, 200, 200]; }
function einpassen() { const b = $('cv').getBoundingClientRect(), q = allesBox(), z = Math.min(1.6, (b.width - 50) / (q[2] - q[0]), (b.height - 50) / (q[3] - q[1])); sicht = { z: Math.max(.15, z), x: 0, y: 0 }; sicht.x = b.width / 2 - (q[0] + q[2]) / 2 * sicht.z; sicht.y = b.height / 2 - (q[1] + q[3]) / 2 * sicht.z; male(); }
function naechstesEnde(q, art, ausser) { let b = null, R = 30 / sicht.z; for (const i of S.items) if (istDing(i)) for (const a of AN(def(i), i.p)) if (a.t == (art == 'kabel' ? 'pol' : 'ende')) { const w = punkt(i, a), d = Math.hypot(w[0] - q[0], w[1] - q[1]); if (d < R && !(ausser && ausser.i == i.id && ausser.p == a.id)) { R = d; b = { i: i.id, p: a.id }; } }
  if (art == 'kabel' && !b) for (const i of S.items) if (istDing(i) && LEITER.has(i.k)) { const a = anschluss(i, 'g'); if (!a || (ausser && ausser.i == i.id)) continue; const t = lot(i, a, q), w = punkt(i, a, t), d = Math.hypot(w[0] - q[0], w[1] - q[1]); if (d < R) { R = d; b = { i: i.id, p: 'g', t: Math.round(t * 1000) / 1000 }; } }
  return b; }
function startZug(ids, q) { // ids: angefasste Dinge; Angeschlossenes kommt mit
  const bew = new Set(); for (const id of ids) { const i = it(id); if (istDing(i)) sippe(i, bew); else bew.add(id); }
  for (const i of S.items) if (i.k == 'etikett' && i.z?.i && bew.has(i.z.i)) bew.add(i.id);
  return { art: 'zug', ids: [...ids], bew, a: q, alt: new Map([...bew].map(id => [id, structuredClone(it(id))])), raste: null, bewegt: false };
}
function zieheWeiter(z, q, frei) {
  const dx = q[0] - z.a[0], dy = q[1] - z.a[1]; if (!z.bewegt && Math.hypot(dx, dy) * sicht.z < 4) return; z.bewegt = true; z.raste = null;
  for (const [id, a] of z.alt) { const i = it(id); if (i.k == 'schlauch') { for (const e of ['a', 'b']) if (!i[e].i) i[e] = { x: a[e].x + dx, y: a[e].y + dy }; continue; } i.x = a.x + dx; i.y = a.y + dy; if (istDing(i)) { i.r = a.r; if (a.p.w != null) i.p.w = a.p.w; if (a.p.jw != null) i.p.jw = a.p.jw; if (z.ids.includes(id) && i.par && !z.bew.has(i.par.id)) i.par = null; } }
  if (z.ids.length == 1 && !frei) { const i = it(z.ids[0]); if (istDing(i)) { const r = sucheRaste(i, z.bew); if (r) { verbinde(i, r.cp, r.e, r.pp, r.t, r.ct); folge(i); z.raste = punkt(r.e, anschluss(r.e, r.pp), r.t); } } }
  spaeter();
}
const finger = new Map(); let kneif = null;
function runter(e) {
  finger.set(e.pointerId, [e.clientX, e.clientY]);
  if (finger.size == 2) { const [a, b] = [...finger.values()]; kneif = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; if (zeiger?.art == 'zug') for (const [id, a0] of zeiger.alt) Object.assign(it(id), a0); zeiger = null; return; }
  if (finger.size > 2) return; document.activeElement?.blur?.(); $('cv').setPointerCapture(e.pointerId);
  const q = zuWelt(e.clientX, e.clientY), h = e.target.closest?.('[data-h]'), n = e.target.closest?.('[data-id]');
  if (e.button == 1) { zeiger = { art: 'schieben', a: [e.clientX - sicht.x, e.clientY - sicht.y] }; return; }
  if (modus) { const p = naechstesEnde(q, modus, faden?.a) || { x: q[0], y: q[1] }; if (!faden) { faden = { a: p, b: { x: q[0], y: q[1] }, s: q }; } else { faden.b = p; fertigFaden(); } spaeter(); return; }
  if (h) { const i = it(h.dataset.i); zeiger = { art: 'griff', h: h.dataset.h, i }; if (h.dataset.h[0] == 'g') { const b = kasten(i), ix = +h.dataset.h[1], iy = +h.dataset.h[2]; Object.assign(zeiger, { ix, iy, alt: structuredClone(i), m0: masse(i, false), fx: welt(i, ix == 0 ? b[2] : ix == 2 ? b[0] : (b[0] + b[2]) / 2, iy == 0 ? b[3] : iy == 2 ? b[1] : (b[1] + b[3]) / 2) }); } return; }
  if (n) {
    const id = +n.dataset.id, grp = it(id)?.gr ? S.items.filter(j => j.gr == it(id).gr).map(j => j.id) : [id]; if (e.shiftKey || e.ctrlKey || e.metaKey) { wahlIds.has(id) ? wahlIds.delete(id) : wahlIds.add(id); alles(); return; }
    if (!wahlIds.has(id)) { wahlIds = new Set(grp); inspektor(); } zeiger = startZug(wahlIds, q); spaeter(); return;
  }
  if (e.shiftKey) { zeiger = { art: 'auswahl', a: q, b: q }; return; }
  if (wahlIds.size) { wahlIds.clear(); inspektor(); } zeiger = { art: 'schieben', a: [e.clientX - sicht.x, e.clientY - sicht.y] }; spaeter();
}
function schlauchFang(s) { if (s?.k != 'schlauch') return; for (const e of ['a', 'b']) if (!s[e].i) { const n = naechstesEnde([s[e].x, s[e].y], s.art, s[e == 'a' ? 'b' : 'a']); if (n) s[e] = n; } }
function neuerSchlauch(art, x, y) { const s = { id: S.n++, k: 'schlauch', art, farbe: 'rot', enden: art == 'kabel' ? 'krok' : '', a: { x: x - 55, y: y + 12 }, b: { x: x + 55, y: y - 12 }, m: null }; S.items.push(s); return s; }
function fertigFaden() { const { a, b } = faden; const s = { id: S.n++, k: 'schlauch', art: modus, farbe: 'rot', a, b, m: null }; if (modus == 'kabel') { const i = a.i && it(a.i); s.farbe = [a, b].some(e => e.p == 'm') ? 'blau' : 'rot'; if ([a, b].some(e => e.p == 'g')) s.enden = 'krok'; } S.items.push(s); wahlIds = new Set([s.id]); faden = null; merke(); alles(); }
function ziehen(e) {
  if (finger.has(e.pointerId)) finger.set(e.pointerId, [e.clientX, e.clientY]);
  if (kneif && finger.size == 2) { const [a, b] = [...finger.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; sicht.x += m[0] - kneif.m[0]; sicht.y += m[1] - kneif.m[1]; zoom(d / kneif.d, m[0], m[1]); kneif = { d, m }; return; }
  const q = zuWelt(e.clientX, e.clientY);
  if (faden) { faden.b = naechstesEnde(q, modus, faden.a) || { x: q[0], y: q[1] }; spaeter(); return; }
  const z = zeiger; if (!z) return;
  if (z.art == 'schieben') { sicht.x = e.clientX - z.a[0]; sicht.y = e.clientY - z.a[1]; }
  if (z.art == 'zug') return zieheWeiter(z, q, e.altKey);
  if (z.art == 'auswahl') { z.b = q; const [x0, x1] = [z.a[0], q[0]].sort((a, b) => a - b), [y0, y1] = [z.a[1], q[1]].sort((a, b) => a - b); wahlIds = new Set(S.items.filter(i => { const p = istDing(i) ? ecken(i) : i.k == 'etikett' ? [[i.x, i.y]] : schlauchWeg(i).w; return p.every(v => v[0] >= x0 && v[0] <= x1 && v[1] >= y0 && v[1] <= y1); }).map(i => i.id)); }
  if (z.art == 'griff') {
    const i = z.i; z.bewegt = true;
    if (z.h == 'r') { let r = Math.atan2(q[1] - i.y, q[0] - i.x) / RAD + 90; const b = zeichne(i).box; if (b[1] > -1) r += 180; if (!e.altKey) { const s = Math.round(r / 15) * 15; if (Math.abs(norm(r - s)) < 5) r = s; } drehe(i, r); }
    else if (z.h[0] == 'g') {
      Object.assign(i, structuredClone(z.alt)); const r = -i.r * RAD, dx = q[0] - z.fx[0], dy = q[1] - z.fx[1]; let W = Math.abs(dx * Math.cos(r) - dy * Math.sin(r)), H = Math.abs(dx * Math.sin(r) + dy * Math.cos(r)); const eck = z.ix != 1 && z.iy != 1;
      if (eck && !e.shiftKey) { const f = Math.max(.05, (W * z.m0[0] + H * z.m0[1]) / (z.m0[0] ** 2 + z.m0[1] ** 2)); W = z.m0[0] * f; H = z.m0[1] * f; }
      if (z.ix != 1) setzeMass(i, 0, W, false); if (z.iy != 1) setzeMass(i, 1, H, false);
      const b = kasten(i), p = welt(i, z.ix == 0 ? b[2] : z.ix == 2 ? b[0] : (b[0] + b[2]) / 2, z.iy == 0 ? b[3] : z.iy == 2 ? b[1] : (b[1] + b[3]) / 2); if (i.par) setze(i); else { i.x += z.fx[0] - p[0]; i.y += z.fx[1] - p[1]; } folge(i); z.text = masse(i).map(v => Math.round(v)).join(' × ') + ' mm'; melde(z.text);
    }
    else if (z.h == 'z') { const n = document.elementsFromPoint(e.clientX, e.clientY).map(n => n.closest?.('#dinge>[data-id]')).filter(Boolean).map(n => it(n.dataset.id)).find(j => j && istDing(j)); if (n) { const l = lokal(n, ...q); i.z = { i: n.id, x: f1(l[0]), y: f1(l[1]) }; } else i.z = { x: f1(q[0]), y: f1(q[1]) }; }
    else if (z.h == 'm') { const m0 = schlauchWeg({ ...i, m: null }).m; i.m = [f1(q[0] - m0[0]), f1(q[1] - m0[1])]; }
    else i[z.h] = naechstesEnde(q, i.art, i[z.h == 'a' ? 'b' : 'a']) || { x: f1(q[0]), y: f1(q[1]) };
  }
  spaeter();
}
function hoch(e) {
  finger.delete(e.pointerId); if (finger.size < 2) kneif = null; feldZeigen();
  if (faden) { const q = zuWelt(e.clientX, e.clientY); if (Math.hypot(q[0] - faden.s[0], q[1] - faden.s[1]) * sicht.z > 25) fertigFaden(); return; }
  const z = zeiger; zeiger = null; if (z?.bewegt && z.art == 'zug' && z.ids.length == 1) schlauchFang(it(z.ids[0])); if (z?.bewegt) { merke(); inspektor(); } if (z?.art == 'auswahl') inspektor(); spaeter();
}
