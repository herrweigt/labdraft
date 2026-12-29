/* ---------- Geometrie ---------- */
const RAD = Math.PI / 180, f1 = n => Math.round(n * 10) / 10;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const arc = (cx, cy, rx, ry, a0, a1, n = 28) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * RAD; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const bez = (a, b, c, d, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]); });
function fillet(p, r) { // Ecken eines offenen Linienzugs runden
  const o = [p[0]];
  for (let i = 1; i < p.length - 1; i++) {
    const [a, b, c] = [p[i - 1], p[i], p[i + 1]], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(r, la / 2, lc / 2);
    const s = [b[0] + (a[0] - b[0]) / la * q, b[1] + (a[1] - b[1]) / la * q], e = [b[0] + (c[0] - b[0]) / lc * q, b[1] + (c[1] - b[1]) / lc * q];
    for (let k = 0; k <= 6; k++) { const t = k / 6, u = 1 - t; o.push([u * u * s[0] + 2 * u * t * b[0] + t * t * e[0], u * u * s[1] + 2 * u * t * b[1] + t * t * e[1]]); }
  }
  o.push(p[p.length - 1]); return o;
}
const pfad = (p, zu) => 'M' + p.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L') + (zu ? 'Z' : '');
const flaeche = p => { let s = 0; for (let i = 0, n = p.length; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
function schnitt(p, H, unten = true) { // Teil des Polygons mit h>=H (unten) bzw. h<=H
  const o = [], ok = q => unten ? q[1] >= H : q[1] <= H;
  for (let i = 0, n = p.length; i < n; i++) {
    const a = p[i], b = p[(i + 1) % n], A = ok(a), B = ok(b);
    if (A) o.push(a);
    if (A !== B) { const t = (H - a[1]) / (b[1] - a[1]); o.push([a[0] + t * (b[0] - a[0]), H]); }
  }
  return o;
}
function strecken(p, H) { // waagerechte Schnittstrecken
  const u = [];
  for (let i = 0, n = p.length; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; if ((a[1] < H) !== (b[1] < H)) u.push(a[0] + (H - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
  u.sort((x, y) => x - y); const o = []; for (let i = 0; i + 1 < u.length; i += 2) if (u[i + 1] - u[i] > .5) o.push([u[i], u[i + 1]]); return o;
}
function drin(p, x, y) { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; }
const huelle = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); } return [a, b, c, d]; };
function pegel(p, anteil) { let [, lo, , hi] = huelle(p); const z = flaeche(p) * anteil; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; flaeche(schnitt(p, m)) > z ? lo = m : hi = m; } return (lo + hi) / 2; }
const zufall = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
function ton(hex, k) { const n = parseInt(hex.slice(1), 16), m = k < 0 ? 0 : 255, a = Math.abs(k); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (m - v) * a).toString(16).padStart(2, '0')).join(''); }

/* Formeln: H2O -> tiefgestellt, Cu^2+ -> hochgestellt */
function formel(t) {
  let o = '';
  for (const w of String(t ?? '').split(/(\s+|·|\/|→|,)/)) {
    if (w == 'e^-') { o += 'e<tspan dy="-5" font-size="70%">–</tspan><tspan dy="5">&#8203;</tspan>'; continue; }
    const mf = /^\d*(\(?\[?[A-Z][a-z]?\d*\]?\)?\d*)+(\((aq|s|l|g)\))?(\^\d*[+\-−])?$/.test(w) && /[\d^]/.test(w);
    if (!mf) { o += esc(w); continue; }
    const i = w.search(/[A-Z([]/);
    o += esc(w.slice(0, i)) + w.slice(i).replace(/\^(\d*[+\-−])|(\d+)/g, (_, h, d) => h
      ? `<tspan dy="-5" font-size="70%">${esc(h)}</tspan><tspan dy="5">&#8203;</tspan>` : `<tspan dy="4" font-size="70%">${d}</tspan><tspan dy="-4">&#8203;</tspan>`);
  }
  return o;
}

/* ---------- Zeichenstift ---------- */
class Stift {
  constructor(sw, it, stoff) { this.sw = sw; this.o = ''; this.h = ''; this.pts = []; this.it = it; this.stoff = stoff; this.marken = {}; this.sx = it.sx ?? 1; this.sy = it.sy ?? 1; this.zu = []; this.k = sw ? '#000' : '#33485c'; }
  f(farbe, grau = '#fff') { return this.sw ? grau : farbe; }
  m(q) { return [q[0] * this.sx, q[1] * this.sy]; }
  treffer(q, a = '') { this.pts.push(...q); this.h += `<path d="${pfad(q.map(v => this.m(v)), 1)}"${a}/>`; }
  l(p, a = {}) {
    const { s = this.k, w = 1.8, f = 'none', zu, dash, o, cap = 'round', hit = true } = a, d = pfad(p.map(q => this.m(q)), zu);
    this.o += `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linecap="${cap}" stroke-linejoin="round"${dash ? ` stroke-dasharray="${dash}"` : ''}${o != null ? ` opacity="${o}"` : ''}/>`;
    if (hit) { this.pts.push(...p); this.h += `<path d="${d}" fill="${zu ? '#000' : 'none'}" stroke="#000" stroke-width="${Math.max(14, w)}"/>`; }
  }
  r(x, y, b, h, a = {}) { const r = Math.min(a.r || 0, b / 2, h / 2); this.l(r ? [...arc(x + r, y + r, r, r, 180, 270, 5), ...arc(x + b - r, y + r, r, r, -90, 0, 5), ...arc(x + b - r, y + h - r, r, r, 0, 90, 5), ...arc(x + r, y + h - r, r, r, 90, 180, 5)] : [[x, y], [x + b, y], [x + b, y + h], [x, y + h]], { zu: 1, ...a }); }
  c(x, y, r, a = {}) { this.l(arc(x, y, a.korn ? r / this.sx : r, a.korn ? r / this.sy : a.ry || r, 0, 345, 23), { zu: 1, ...a }); }
  t(x, y, s, a = {}) {
    const { f = this.k, an = 'middle', b, kern } = a, sx = this.sx, sy = this.sy, g = f1((a.g || 12) * Math.min(sx, sy)); x *= sx; y *= sy;
    this.o += `<text x="${f1(x)}" y="${f1(y)}" font-family="Arial, Helvetica, sans-serif" font-size="${g}" fill="${f}" text-anchor="${an}"${b ? ' font-weight="700"' : ''}>${a.roh ? s : formel(s)}</text>`;
    if (a.hit) { const w = String(kern ?? s).length * g * .56, x0 = an == 'start' ? x : an == 'end' ? x - w : x - w / 2, p = [[x0, y - g], [x0 + w, y - g], [x0 + w, y + g * .3], [x0, y + g * .3]]; this.pts.push(...p.map(q => [q[0] / sx, q[1] / sy])); this.h += `<path d="${pfad(p, 1)}" stroke="#000" stroke-width="8"/>`; }
  }
  rohr(p, w = 7, a = {}) { this.l(p, { s: a.s || this.k, w, cap: 'butt' }); this.l(p, { s: a.f || this.f('#eef7fc'), w: w - 2.8, cap: 'butt', hit: false }); }
  glas(p, a = {}) { this.l(p, { w: a.w || 2, ...a }); }
  skala(x, y0, y1, n, l = 7, a = {}) { for (let i = 0; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; this.l([[x, y], [x + (i % 5 ? l * .6 : l), y]], { w: .8, hit: false }); } }
  schliff(x, y, w, h = 20) { this.l([[x - w / 2, y], [x + w / 2, y], [x + w / 2 - 3, y + h], [x - w / 2 + 3, y + h]], { zu: 1, f: this.f('#d5e4ee', '#e9e9e9'), w: 1.4 }); }

  /* Gefäß: poly = Innenraum, linien = Glaswände, rand = Öffnungspunkte */
  gefaess(poly, linien, rand, a = {}) {
    const it = this.it, c = it.c || {}, R = it.r * RAD, cs = Math.cos(R), sn = Math.sin(R), F = it.f || 1;
    const X = this.sx, Y = this.sy, hin = q => [cs * F * X * q[0] - sn * Y * q[1], sn * F * X * q[0] + cs * Y * q[1]], her = q => [(cs * q[0] + sn * q[1]) * F / X, (-sn * q[0] + cs * q[1]) / Y];
    const P = poly.map(hin), box = huelle(P), zur = p => p.map(her);
    this.treffer(poly);
    if (!this.sw && !a.porz) this.l(poly, { zu: 1, f: '#e6f3fb', s: 'none', w: 0, o: .45, hit: false });
    const offen = rand && !c.dicht ? rand.filter(q => !this.zu.some(z => Math.hypot(q[0] - z[0], q[1] - z[1]) < z[2] / 2 + 5)) : [];
    const tiefst = offen.length ? Math.max(...offen.map(q => hin(q)[1])) : -1e9, lippe = offen.filter(q => hin(q)[1] > tiefst - 3);
    const zuPegel = (v, st, art = 'l') => { let H = pegel(P, v / 100); if (H < tiefst + 1.5) { H = tiefst + 1.5; const w = lippe.map(hin), n = w.length; this.guss = { u: w.reduce((a, q) => a + q[0], 0) / n, h: tiefst, seite: Math.sign(w[0][0] - (box[0] + box[2]) / 2) * (n > 1 ? 0 : 1), st, art: this.guss?.art == 'l' ? 'l' : art }; } return H; };
    let l1 = c.l1 && this.stoff(c.l1.s), l2 = c.l2 && this.stoff(c.l2.s), oben = box[3];
    const g = c.gas && this.stoff(c.gas.s);
    let H1 = box[3], H2;
    if (l1) { H1 = zuPegel(c.l1.v, l1); oben = H1; if (l2) { H2 = zuPegel(Math.min(100, c.l1.v + c.l2.v), l2); oben = H2; } }
    if (g && c.gas.s != 'luft') this.gas(schnitt(P, oben, false), g, her);
    const fl = (st, von, bis, key) => {
      let p = schnitt(P, von); if (bis < box[3]) p = schnitt(p, bis, false); if (p.length < 3 || bis - von < 1) return;
      const tief = (von + Math.min(bis, box[3])) / 2, sg = strecken(P, tief).pop(); if (sg) this.marken[key] = her([sg[0] + (sg[1] - sg[0]) * .72, tief]);
      if (!this.sw) this.l(zur(p), { zu: 1, f: st.c, s: 'none', w: 0, o: .72, hit: false });
      else for (let y = von + 8, i = 0; y < bis - 2; y += 8, i++) for (const [x0, x1] of strecken(P, y)) if (x1 - x0 > 8) this.l(zur([[x0 + 3 + (i % 2) * 6, y], [x1 - 3, y]]), { w: .7, dash: '9 6', cap: 'butt', hit: false });
      for (const [x0, x1] of strecken(P, von)) this.l(zur([[x0, von], [x1, von]]), { s: this.sw ? '#000' : ton(st.c, -.35), w: 1.3, hit: false });
      if (key == 'l1' && c.trueb) { const z = zufall(77), n = Math.min(170, flaeche(p) / 34); if (!this.sw) this.l(zur(p), { zu: 1, f: '#fff', s: 'none', w: 0, o: .55, hit: false }); this.punkte(p, n, z, her, 1.1, this.sw ? '#000' : ton(st.c, -.3)); }
      if (key == 'l1' && c.blasen) { const z = zufall(31), [a0, b0, a1, b1] = huelle(p); for (let i = 0, k = 0; i < 160 && k < Math.min(34, 6 + flaeche(p) / 260); i++) { const x = a0 + z() * (a1 - a0), y = b0 + z() * (b1 - b0), r = 1.6 + z() * 2.6; if (drin(p, x - r, y) && drin(p, x + r, y)) { this.c(...her([x, y]), r, { korn: 1, f: '#fff', w: .9, s: this.sw ? '#000' : ton(st.c, -.45), hit: false }); k++; } } }
    };
    if (l1) fl(l1, H1, box[3], 'l1');
    if (l2 && l1) fl(l2, H2, H1, 'l2');
    if (c.so && this.stoff(c.so.s)) {
      let S = P;
      if (a.zone) { const q = a.zone; S = [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]].map(hin); }
      const st = this.stoff(c.so.s), H = a.zone ? pegel(S, c.so.v / 100) : zuPegel(c.so.v, st, c.so.form || 'pulver');
      this.fest(S, H, c.so.form || 'pulver', st, her, it.id * 7 + 3);
      const m = (H + huelle(S)[3]) / 2, sg = strecken(S, m)[0]; if (sg) this.marken.so = her([sg[0] + (sg[1] - sg[0]) * .65, m]);
    }
    if (g) { const m = box[1] + (oben - box[1]) * .55, sg = strecken(P, m)[0]; if (sg) this.marken.gas = her([(sg[0] + sg[1]) / 2, m]); }
    for (const l of linien) this.glas(l, a.porz ? { w: 3.4, s: this.f('#8c98a5', '#000') } : {});
    this.innen = poly; if (l1) this.spiegel = oben;
  }
  gas(p, st, her = q => q) {
    if (p.length < 3) return;
    if (!this.sw) this.l(p.map(her), { zu: 1, f: st.c, s: 'none', w: 0, o: .6, hit: false });
    else this.punkte(p, Math.min(90, flaeche(p) / 110), zufall(5), her, .8, '#000');
  }
  punkte(p, n, z, her, r, f) { const [a, b, c, d] = huelle(p); let k = 0, s = ''; for (let i = 0; i < n * 4 && k < n; i++) { const x = a + z() * (c - a), y = b + z() * (d - b); if (drin(p, x, y)) { const q = this.m(her([x, y])); s += `M${f1(q[0] - r)} ${f1(q[1])}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; k++; } } if (s) this.o += `<path d="${s}" fill="${f}"/>`; }

  /* Feststoffe: füllt das Polygon unterhalb von H mit Körnern der gewählten Form */
  fest(P, H, form, st, her, seed = 9) {
    if (!her) { P = P.map(q => this.m(q)); H *= this.sy; her = q => [q[0] / this.sx, q[1] / this.sy]; }
    const p = schnitt(P, H), z = zufall(seed), sw = this.sw; if (p.length < 3 || flaeche(p) < 4) return;
    const dunkel = sw ? '#000' : ton(st.c, -.38), fu = sw ? '#fff' : st.c, hell = parseInt(st.c.slice(1, 3), 16) + parseInt(st.c.slice(3, 5), 16) < 200, B = huelle(p);
    if (form == 'pulver') {
      this.l(p.map(her), { zu: 1, f: sw && hell ? '#777' : fu, s: dunkel, w: 1, hit: false });
      this.punkte(p, Math.min(420, flaeche(p) / (sw ? 7 : 9)), z, her, sw ? .7 : .9, sw ? '#000' : hell ? ton(st.c, .35) : dunkel);
      for (const [a, b] of strecken(P, H + .6)) for (let x = a + 2; x < b - 2; x += 3 + z() * 4) this.c(...her([x, H - z() * 1.2]), 1.3, { korn: 1, f: fu, s: dunkel, w: .5, hit: false });
      return;
    }
    if (form == 'wolle') {
      const n = Math.min(70, 12 + flaeche(p) / 45), D = Math.min(26, B[2] - B[0]);
      for (let i = 0, k = 0; i < n * 5 && k < n; i++) {
        const q = [0, 1, 2, 3].map(() => 0), x = B[0] + z() * (B[2] - B[0]), y = B[1] + z() * (B[3] - B[1]); if (!drin(p, x, y)) continue;
        for (let j = 0; j < 4; j++) q[j] = [x + (z() - .5) * D * 1.5, y + (z() - .5) * D]; const w = bez(...q, 9).filter(v => drin(p, v[0], v[1])); if (w.length > 4) { this.l(w.map(her), { s: sw ? '#000' : z() < .5 ? st.c : dunkel, w: sw ? .6 : 1, hit: false }); k++; }
      }
      return;
    }
    const [r, sx, sy] = { granulat: [3.3, 6.2, 5.2], perlen: [2.6, 5.2, 4.6], brocken: [7, 11.5, 9.5], spaene: [5.5, 7.5, 5], kristalle: [4.4, 7, 6], blaettchen: [5, 7, 4.6] }[form] || [3, 6, 5];
    const korn = (x, y, r) => {
      const a0 = z() * 360, w = sw ? .8 : .9;
      if (form == 'granulat' || form == 'perlen') this.c(...her([x, y]), r * (form == 'perlen' ? 1 : .85 + z() * .3), { korn: 1, f: fu, s: dunkel, w, hit: false });
      else if (form == 'spaene') this.l(arc(x, y, r, r * .55, a0, a0 + 200, 7).map(her), { s: dunkel, w: 2.6, hit: false }), this.l(arc(x, y, r, r * .55, a0, a0 + 200, 7).map(her), { s: fu, w: 1.3, hit: false });
      else { const n = form == 'brocken' ? 7 : form == 'kristalle' ? 6 : 4, fl = form == 'blaettchen' ? .35 : form == 'kristalle' ? .72 : 1, q = Array.from({ length: n }, (_, i) => { const a = (a0 + i * 360 / n) * RAD, R = r * (form == 'brocken' ? .75 + z() * .35 : 1), u = R * Math.cos(a), v = R * Math.sin(a) * fl, t = a0 * 2 * RAD; return [x + u * Math.cos(t) - v * Math.sin(t), y + u * Math.sin(t) + v * Math.cos(t)]; }); this.l(q.map(her), { zu: 1, f: fu, s: dunkel, w, hit: false }); if (form == 'kristalle') this.l([q[0], q[3]].map(her), { s: dunkel, w: .5, hit: false }); }
    };
    let k = 0;
    for (let y = B[3] - r * .75, i = 0; y > B[1] - r * .2 && k < 420; y -= sy, i++) for (let x = B[0] + r + (i % 2) * sx / 2; x < B[2]; x += sx) {
      const X = x + (z() - .5) * 1.6, Y = y + (z() - .5) * 1.4; if (drin(P, X - r * .8, Y) && drin(P, X + r * .8, Y) && drin(P, X, Y + r * .55)) { korn(X, Y, r); k++; }
    }
    if (!k) { const s = strecken(P, B[3] - 3)[0]; if (s) korn((s[0] + s[1]) / 2, B[3] - r * .8, r * .8); }
  }
}
