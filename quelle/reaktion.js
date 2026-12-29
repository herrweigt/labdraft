/* ---------- Reaktionsgleichung auf Teilchenebene (Daltonsches Atommodell) ---------- */
const ATOMF = { H: ['#ffffff', .68], O: ['#e5483b', 1], C: ['#3b4652', 1.05], N: ['#7fb3e6', 1], Cl: ['#a7d98b', 1.15], S: ['#f2d23c', 1.15], P: ['#e58a3c', 1.15], Br: ['#a5502e', 1.25], I: ['#7a4a9c', 1.35], F: ['#d3ecae', .9], Si: ['#c9b28a', 1.15], B: ['#e8b9a4', .95], He: ['#d9f0f2', .7], Ne: ['#c4e4ea', .9], Ar: ['#aad6de', 1.1], Cu: ['#d08045', 1.2], Fe: ['#8d8f95', 1.2], Mg: ['#c7ced6', 1.25], Zn: ['#9fb0c2', 1.2], Al: ['#d4d9de', 1.2], Na: ['#b9a7d8', 1.3], K: ['#9d86c9', 1.4], Li: ['#cbb9e6', 1.1], Ca: ['#a9b8a0', 1.35], Ag: ['#dfe3e6', 1.3], Au: ['#ecc04a', 1.3], Pb: ['#7a8088', 1.35], Hg: ['#b7bfc6', 1.3], Mn: ['#b497a8', 1.2], Ba: ['#93ab8e', 1.45], Sr: ['#9db396', 1.4], Sn: ['#b8bdc2', 1.3], Ni: ['#aebfae', 1.2], Cr: ['#94a7b4', 1.2], Pt: ['#cfd2d6', 1.3], Ti: ['#b5bac0', 1.25], Co: ['#8fa0cf', 1.2] };
const ELEMENTE = new Set('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Sm Eu Gd W Pt Au Hg Tl Pb Bi Po Rn Ra Th U'.split(' '));
const NICHTM = new Set('H He B C N O F Ne Si P S Cl Ar As Se Br Kr Te I Xe Rn'.split(' ')), METALL = e => !NICHTM.has(e);
const TIEF = '₀₁₂₃₄₅₆₇₈₉', HOCH = '⁰¹²³⁴⁵⁶⁷⁸⁹';
function glNorm(t) { return String(t).replace(/[₀-₉]/g, c => TIEF.indexOf(c)).replace(/[⁰¹²³⁴-⁹]+[⁺⁻]?|[⁺⁻]/g, m => '^' + [...m].map(c => c == '⁺' ? '+' : c == '⁻' ? '-' : HOCH.indexOf(c)).join('')).replace(/[−–]/g, '-').replace(/<-+>|<=+>|⇌|⇄/g, ' ⇌ ').replace(/-+>|=+>|→|⟶|=/g, ' -> ').replace(/\((s|l|g|aq)\)/g, '').trim(); }
function formelLesen(f) { // -> {atome:{}, ladung}
  if (/^e(\^?-)?$/.test(f)) return { atome: {}, ladung: -1, e: 1 };
  let ladung = 0; f = f.replace(/\^\(?(\d*)([+-])\)?$/, (_, n, v) => { ladung = (n ? +n : 1) * (v == '+' ? 1 : -1); return ''; });
  const st = [{}]; let i = 0; const re = /([A-Z][a-z]?)(\d*)|([([])|([)\]])(\d*)|·(\d*)/y; let kr = null;
  while (i < f.length) {
    re.lastIndex = i; const m = re.exec(f); if (!m) throw Error(`„${f}“ kann ich nicht lesen.`); i = re.lastIndex;
    if (m[1]) { let e = m[1]; if (!ELEMENTE.has(e)) { if (e.length == 2 && ELEMENTE.has(e[0])) throw Error(`„${e}“ ist kein Elementsymbol.`); throw Error(`„${e}“ ist kein Elementsymbol.`); } st.at(-1)[e] = (st.at(-1)[e] || 0) + (+m[2] || 1); }
    else if (m[3]) st.push({}); else if (m[4]) { if (st.length < 2) throw Error('Eine Klammer passt nicht.'); const t = st.pop(); for (const e in t) st.at(-1)[e] = (st.at(-1)[e] || 0) + t[e] * (+m[5] || 1); }
    else { const n = +m[6] || 1, r = formelLesen(f.slice(i)); for (const e in r.atome) st[0][e] = (st[0][e] || 0) + n * r.atome[e]; i = f.length; }
  }
  if (st.length > 1) throw Error('Eine Klammer fehlt.'); if (!Object.keys(st[0]).length) throw Error('Hier fehlt eine Formel.'); return { atome: st[0], ladung };
}
function gleichung(t) {
  const s = glNorm(t), gg = s.includes('⇌'), h = s.split(/->|⇌/); if (h.length != 2) throw Error('Trenne Edukte und Produkte mit einem Pfeil: ->');
  const seite = x => x.trim().split(/\s+\+\s+|(?<=[A-Za-z0-9)\]])\s*\+\s*(?=\d*\s*[A-Z([e])/).map(q => { q = q.trim(); const m = q.match(/^(\d+)?\s*(.+)$/); if (!m) throw Error('Hier fehlt eine Formel.'); const f = m[2].replace(/\s/g, ''); return { n: +(m[1] || 1), f, ...formelLesen(f) }; });
  return { l: seite(h[0]), r: seite(h[1]), gg };
}
function bilanz(G) { const z = {}; [G.l, G.r].forEach((s, k) => s.forEach(q => { for (const e in q.atome) (z[e] ??= [0, 0])[k] += q.n * q.atome[e]; if (q.ladung) (z['Ladung'] ??= [0, 0])[k] += q.n * q.ladung; })); return z; }
const ggT = (a, b) => b ? ggT(b, a % b) : Math.abs(a);
function ausgleichen(G) { // ganzzahliger Kern der Atommatrix
  const A = [...G.l.map(q => [q, 1]), ...G.r.map(q => [q, -1])], n = A.length, E = [...new Set(A.flatMap(([q]) => Object.keys(q.atome)))], M = E.map(e => A.map(([q, v]) => v * (q.atome[e] || 0))); if (A.some(([q]) => q.ladung)) M.push(A.map(([q, v]) => v * q.ladung));
  const piv = []; let r = 0; for (let c = 0; c < n && r < M.length; c++) { const k = M.findIndex((z, i) => i >= r && z[c]); if (k < 0) continue; [M[r], M[k]] = [M[k], M[r]]; for (let i = 0; i < M.length; i++) if (i != r && M[i][c]) { const a = M[r][c], b = M[i][c]; M[i] = M[i].map((v, j) => v * a - M[r][j] * b); const g = M[i].reduce((x, y) => ggT(x, y), 0) || 1; M[i] = M[i].map(v => v / g); } piv.push(c); r++; }
  const frei = [...Array(n).keys()].filter(c => !piv.includes(c)); if (frei.length != 1) throw Error(frei.length ? 'Es gibt mehrere Möglichkeiten, diese Gleichung auszugleichen. Bitte die Koeffizienten selbst setzen.' : 'Diese Gleichung lässt sich nicht ausgleichen. Fehlt ein Stoff?');
  const c = frei[0], L = piv.reduce((a, _, i) => { const p = Math.abs(M[i][piv[i]]); return a * p / ggT(a, p); }, 1), x = Array(n).fill(0); x[c] = L; piv.forEach((p, i) => { x[p] = -M[i][c] * L / M[i][p]; });
  const g = x.reduce((a, b) => ggT(a, b), 0), v = x.map(q => q / g * Math.sign(x[c])); if (v.some(q => q <= 0)) throw Error('Diese Gleichung lässt sich nicht ausgleichen. Steht ein Stoff auf der falschen Seite?'); A.forEach(([q], i) => q.n = v[i]); return G;
}
const glText = G => [G.l, G.r].map(s => s.map(q => (q.n > 1 ? q.n + ' ' : '') + q.f).join(' + ')).join(G.gg ? ' <=> ' : ' -> ');
/* Anordnung der Atome: [[Symbol, x, y], ...] in Vielfachen des Grundradius */
const rad = e => (ATOMF[e] || [0, 1.2])[1];
function molekuel(q) {
  const at = q.atome, E = Object.keys(at), n = E.reduce((a, e) => a + at[e], 0); if (q.e) return [['e', 0, 0]]; if (n == 1) return [[E[0], 0, 0]];
  if (/^(CH3COOH|C2H4O2)$/.test(q.f)) { const o = [['C', -1, 0], ['C', 1, 0], ['O', 1.9, -1.75], ['O', 2.1, 1.7], ['H', 3.6, 1.9], ['H', -2.6, 0], ['H', -1.3, -1.7], ['H', -1.3, 1.7]]; return o; }
  if (n == 2) { const a = E[0], b = E[1] || E[0], d = (rad(a) + rad(b)) * .94; return [[a, -d / 2, 0], [b, d / 2, 0]]; }
  let ket, rest = []; if (at.C) ket = Array(at.C).fill('C'); else { const z = E.slice().sort((a, b) => (a == 'H') - (b == 'H') || METALL(b) - METALL(a) || at[a] - at[b])[0]; ket = Array(E.length == 1 ? 1 : at[z]).fill(z); if (E.length == 1) rest = Array(n - 1).fill(z); }
  for (const e of E) if (e != ket[0]) rest.push(...Array(at[e]).fill(e)); rest.sort((a, b) => (a == 'H') - (b == 'H'));
  const R = rad(ket[0]), d = 1.86 * R, o = ket.map((e, i) => [e, (i - (ket.length - 1) / 2) * d, 0]), an = (b, w) => (e) => { const k = (rad(b[0]) + rad(e)) * .94; return [e, b[1] + k * Math.cos(w * RAD), b[2] + k * Math.sin(w * RAD)]; };
  let pl; if (ket.length == 1) { const m = rest.length, w = m == 2 ? (['O', 'S'].includes(ket[0]) || E.length == 1 ? [32, 148] : [0, 180]) : m == 3 ? [90, 210, 330] : Array.from({ length: m }, (_, i) => 45 * (m == 4) + i * 360 / Math.min(m, 6)); pl = w.map(x => an(o[0], x)); }
  else { pl = [an(o.at(-1), 0), an(o[0], 180)]; for (let i = o.length - 1; i >= 0; i--) pl.push(an(o[i], -90)); for (let i = 0; i < ket.length; i++) pl.push(an(o[i], 90)); }
  const H = rest.filter(e => e == 'H'), X = rest.filter(e => e != 'H'), hx = []; X.forEach((e, i) => { const p = (pl[i] || an(o[i % o.length], 45 + i * 40))(e); o.push(p); hx.push(p); });
  const fr = pl.slice(X.length); H.forEach((e, i) => { if (fr[i]) return o.push(fr[i](e)); const b = hx[(i - fr.length) % Math.max(1, hx.length)] || o[0]; const w = Math.atan2(b[2], b[1]) / RAD; o.push(an(b, w + (hx.length ? 35 : 45) + 50 * Math.floor((i - fr.length) / Math.max(1, hx.length)))(e)); });
  return o;
}
function teilchenSatz(q, gitter) { // alle Teilchen einer Formel, inklusive Koeffizient
  const E = Object.keys(q.atome), n = E.reduce((a, e) => a + q.atome[e], 0), salz = E.length > 1 && (E.some(METALL) || /^\(?NH4/.test(q.f)), met = E.length == 1 && METALL(E[0]);
  if (gitter && !q.ladung && (met || (salz && E.length == 2 && !E.includes('H'))) && q.n * n > 1) {
    const L = []; if (met) { const k = Math.ceil(Math.sqrt(q.n * n)), d = 2 * rad(E[0]); for (let i = 0; i < q.n * n; i++) L.push([E[0], (i % k) * d + (Math.floor(i / k) % 2) * d / 2, Math.floor(i / k) * d * .87]); return [L]; }
    const [a, b] = E, na = q.n * q.atome[a], nb = q.n * q.atome[b], g = na + nb, k = Math.max(2, Math.ceil(Math.sqrt(g))), d = rad(a) + rad(b); let ra = na, rb = nb;
    for (let i = 0; i < g; i++) { const x = i % k, y = Math.floor(i / k), will = (x + y) % 2 == 0; const e = (will && ra) || !rb ? (ra--, a) : (rb--, b); L.push([e, x * d, y * d]); } return [L];
  }
  const m = molekuel(q); return Array.from({ length: Math.min(q.n, 24) }, () => m);
}
ger('reaktion', 'Reaktionsgleichung', 12, 7, { versteckt: 1, p: { gl: '2 H2 + O2 -> 2 H2O', r: 11, sym: true, git: true, zeile: true, kug: true, ueber: '' }, ui: { gl: txt('Gleichung'), ueber: txt('Über dem Pfeil (z. B. Kat.)'), kug: ja('Teilchen zeigen'), zeile: ja('Formeln zeigen'), sym: ja('Symbole in den Kugeln'), git: ja('Metalle und Salze als Verband'), r: num('Kugelgröße', 5, 24) }, z(g, p) {
  let G1; try { G1 = gleichung(p.gl); } catch (e) { g.t(0, 0, 'Gleichung prüfen', { g: 16, hit: 1, f: g.f('#c40d51') }); return; }
  const r = p.r, bl = [], SWG = e => e == 'H' ? '#fff' : NICHTM.has(e) ? '#d9d9d9' : '#a8a8a8', fs = Math.max(13, r * 1.5);
  const block = q => {
    const T = teilchenSatz(q, p.git).map(m => { const X = m.map(a => a[1] - rad(a[0])), X2 = m.map(a => a[1] + rad(a[0])), Y = m.map(a => a[2] - rad(a[0])), Y2 = m.map(a => a[2] + rad(a[0])); return { m, x: Math.min(...X), y: Math.min(...Y), b: Math.max(...X2) - Math.min(...X), h: Math.max(...Y2) - Math.min(...Y) }; });
    const sp = Math.max(1, Math.ceil(T.length / 3)), b1 = Math.max(...T.map(t => t.b)), h1 = Math.max(...T.map(t => t.h)), tb = ((q.n > 1 ? q.n + ' ' : '') + q.f).replace(/\^/g, ''); return { q, T, sp, b1, h1, tb, w: Math.max(p.kug ? (sp * (b1 + .7) - .7) * r : 0, p.zeile ? tb.length * fs * .6 : 0), h: Math.min(3, T.length) * (h1 + .6) * r - .6 * r };
  };
  const S = [...G1.l.map(block), { op: 'pfeil' }, ...G1.r.map(block)], hm = p.kug ? Math.max(...S.filter(s => s.T).map(s => s.h)) : 0, pw = Math.max(54, p.ueber.length * 8 + 20), gap = 13; let x = 0; const out = [];
  S.forEach((s, i) => { if (s.op) { x += gap; out.push([s, x]); x += pw + gap; } else { if (i && !S[i - 1].op) { out.push([{ op: '+' }, x + gap]); x += 2 * gap; } out.push([s, x]); x += s.w; } });
  const x0 = -x / 2, yT = hm / 2 + fs * 1.45, zeile = (X, t, a) => g.t(X, yT, t, { g: fs, ...a });
  for (const [s, X1] of out) {
    const X = x0 + X1;
    if (s.op == '+') { if (p.kug) g.t(X, 6, '+', { g: 18, b: 1 }); if (p.zeile) zeile(X, '+'); continue; }
    if (s.op) { const pf = (y, k) => { if (G1.gg) { g.l([[X, y - 3], [X + pw - 1, y - 3], [X + pw - 8, y - 8]], { w: 1.8 }); g.l([[X + pw, y + 3], [X + 1, y + 3], [X + 8, y + 8]], { w: 1.8 }); } else { g.l([[X, y], [X + pw - 4, y]], { w: 2.2, cap: 'butt' }); g.l([[X + pw, y], [X + pw - 10, y - 5], [X + pw - 10, y + 5]], { zu: 1, f: g.k, w: 1 }); } if (p.ueber && k) g.t(X + pw / 2, y - 11, p.ueber, { g: 13 }); }; if (p.kug) pf(0, 1); if (p.zeile) pf(yT - fs * .33, !p.kug); continue; }
    if (p.kug) s.T.forEach((t, i) => { const sp = Math.floor(i / 3), inSp = Math.min(3, s.T.length - sp * 3), cx = X + s.w / 2 + (sp - (s.sp - 1) / 2) * (s.b1 + .7) * r, cy = ((i % 3) - (inSp - 1) / 2) * (s.h1 + .6) * r; t.m.forEach(([e, a, b]) => { const px = cx + (a - t.x - t.b / 2) * r, py = cy + (b - t.y - t.h / 2) * r; if (e == 'e') { g.c(px, py, r * .35, { f: g.f('#ffd83d', '#fff'), w: 1.2 }); g.t(px, py + 3, '–', { g: r * .7, b: 1 }); return; } const F = (ATOMF[e] || ['#c3c9cf', 1.2])[0], R = rad(e) * r; g.c(px, py, R, { f: g.f(F, SWG(e)), w: 1.4, s: g.f(ton(F, -.55), '#000') }); if (p.sym && r >= 7) g.t(px, py + R * .36, e, { g: R * (e.length > 1 ? .88 : 1.05), b: 1, roh: 1, f: g.sw || parseInt(F.slice(1, 3), 16) * 3 + parseInt(F.slice(3, 5), 16) * 6 + parseInt(F.slice(5), 16) > 1150 ? '#1d2b3a' : '#fff' }); }); if (s.q.ladung) { const L = s.q.ladung; g.t(cx + t.b / 2 * r + 7, cy - t.h / 2 * r + 4, (Math.abs(L) > 1 ? Math.abs(L) : '') + (L > 0 ? '+' : '–'), { g: 12, b: 1, roh: 1 }); } });
    if (p.zeile) zeile(X + s.w / 2, (s.q.n > 1 ? s.q.n + ' ' : '') + (s.q.e ? 'e^-' : s.q.f));
  }
  g.treffer([[x0, -hm / 2 - 8], [-x0, -hm / 2 - 8], [-x0, p.zeile ? yT + 6 : hm / 2 + 8], [x0, p.zeile ? yT + 6 : hm / 2 + 8]]);
} });
const BEISPIELE = ['2 H2 + O2 -> 2 H2O', '2 H2O -> 2 H2 + O2', 'C + O2 -> CO2', 'CH4 + 2 O2 -> CO2 + 2 H2O', '2 H2O2 -> 2 H2O + O2', 'N2 + 3 H2 <=> 2 NH3', 'H2 + Cl2 -> 2 HCl', '2 CO + O2 -> 2 CO2', 'Fe + S -> FeS', '2 Mg + O2 -> 2 MgO', '2 CuO + C -> 2 Cu + CO2', 'CuO + H2 -> Cu + H2O', 'Zn + I2 -> ZnI2', '2 Na + Cl2 -> 2 NaCl', 'Fe2O3 + 2 Al -> 2 Fe + Al2O3', 'CaCO3 + 2 HCl -> CaCl2 + CO2 + H2O', 'Zn + Cu^2+ -> Zn^2+ + Cu', 'C2H5OH + 3 O2 -> 2 CO2 + 3 H2O'];
