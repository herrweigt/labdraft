/* ---------- Bibliothek ---------- */
const vorschau = (k, sw) => { const d = G[k], z = new Stift(sw, { id: 5, k, r: 0, f: 1, s: 1, p: d.p, c: d.c }, stoff); d.z(z, d.p); const b = huelle(z.pts), m = 8, w = Math.max(b[2] - b[0], 60) + 2 * m, h = Math.max(b[3] - b[1], 60) + 2 * m; return `<svg viewBox="${f1((b[0] + b[2] - w) / 2)} ${f1((b[1] + b[3] - h) / 2)} ${f1(w)} ${f1(h)}" aria-hidden="true">${z.o}</svg>`; };
const EXTRA = [
  { id: '+schlauch', n: 'Schlauch', w: 'gummischlauch silikonschlauch schläuche verbinden', k: [KAT[3], KAT[2], KAT[13]], s: '<svg viewBox="0 0 90 60"><path d="M8 44C40 60 40 4 82 16" fill="none" stroke="#7a4a3b" stroke-width="11"/><path d="M8 44C40 60 40 4 82 16" fill="none" stroke="#c9705c" stroke-width="7.6"/></svg>' },
  { id: '+kabel', n: 'Kabel mit Krokodilklemmen', w: 'leitung draht experimentierkabel', k: [KAT[6]], s: '<svg viewBox="0 0 90 60"><path d="M20 40C40 60 48 4 70 18" fill="none" stroke="#d22c2c" stroke-width="3"/><path d="M6 38l12-3v9zM84 20l-12-6v9z" fill="#c4ccd4" stroke="#33485c"/></svg>' },
  { id: '+bild', n: 'Eigenes Bild einfügen', w: 'foto grafik png jpg', k: [KAT[8]], s: '<svg viewBox="0 0 90 60"><rect x="14" y="6" width="62" height="48" rx="4" fill="#fff" stroke="#33485c" stroke-width="2"/><path d="M18 50l18-22 13 15 9-9 14 16z" fill="#7fb2d9" stroke="#33485c"/><circle cx="60" cy="19" r="6" fill="#ffd44d" stroke="#33485c"/></svg>' },
  { id: '+reaktion', n: 'Reaktionsgleichung mit Teilchen', w: 'dalton atommodell gleichung', k: [KAT[12]], s: '<svg viewBox="0 0 90 60"><g stroke="#33485c" stroke-width="1.5"><circle cx="14" cy="30" r="7" fill="#fff"/><circle cx="26" cy="30" r="7" fill="#fff"/><path d="M38 30h12m-4-4l5 4-5 4" fill="none"/><circle cx="70" cy="27" r="11" fill="#e5483b"/><circle cx="59" cy="38" r="7" fill="#fff"/><circle cx="81" cy="38" r="7" fill="#fff"/></g></svg>' }];
function stoffDing(id, x, y) { const s = stoff(id); if (s.z == 's') return neu(id == 'mg' ? 'band' : s.form == 'wolle' ? 'wolle' : 'haufen', x, y, { s: id, ...(id != 'mg' && s.form != 'wolle' ? { form: FORMEN[s.form] ? s.form : 'spaene' } : {}) }); return s.z == 'l' ? neu('becher', x, y, {}, { l1: { s: id, v: 50 } }) : neu('stand', x, y, {}, { gas: { s: id } }); }
function sonder(id, x, y) { if (id[0] == '*') return stoffDing(id.slice(1), x, y); if (id == '+bild') { $('bilddatei').click(); return null; } if (id == '+reaktion') { reaktionDialog(); return null; } return neuerSchlauch(id.slice(1), x, y); }
function bibliothek() {
  const q = $('suche').value.trim().toLowerCase(), offen = $('kat').value, sw = S.opt.sw; let o = ''; const da = new Set();
  for (const k of KATFOLGE) { if (!q && offen && offen != k) continue; const l = Object.values(G).filter(d => !d.versteckt && !(q && da.has(d.id)) && (d.k == k || d.auch?.includes(k)) && (!q || (d.n + ' ' + k + ' ' + (WORT[d.id] || '')).toLowerCase().includes(q))); l.forEach(d => da.add(d.id)); const extra = EXTRA.filter(x => !(q && da.has(x.id)) && x.k.includes(k) && (!q || (x.n + ' ' + x.w).toLowerCase().includes(q))).map(x => `<button data-neu="${x.id}">${x.s}<span>${x.n}</span></button>`).join(''); if (extra) EXTRA.forEach(x => extra.includes(`"${x.id}"`) && da.add(x.id)); if (l.length || extra) o += `<h3>${k}</h3><div class="kacheln">${extra}${l.map(d => `<button data-neu="${d.id}" title="${esc(d.n)}">${vorschau(d.id, sw)}<span>${esc(d.n)}</span></button>`).join('')}</div>`; }
  if (q.length > 1) { const st = Object.entries({ ...STOFFE, ...eigeneStoffe, ...S.stoffe }).filter(([, s]) => (s.n + ' ' + (s.f || '')).toLowerCase().includes(q)).slice(0, 24); if (st.length) o = `<h3>Stoffe</h3><div class="stoffk">${st.map(([k, s]) => `<button data-neu="*${esc(k)}"><i style="background:${s.c}"></i><span>${esc(s.n)}${zustand(k) ? ` (${zustand(k)})` : ''}</span></button>`).join('')}</div>` + o; }
  $('liste').innerHTML = o || '<p class="hinweis">Nichts gefunden. Eigene Stoffe legst du rechts beim Inhalt eines Gefäßes an.</p>';
}

/* ---------- Eigenschaften ---------- */
const optionen = (o, w) => Object.entries(o).map(([k, n]) => `<option value="${esc(k)}"${k == w ? ' selected' : ''}>${esc(n)}</option>`).join('');
const stoffListe = (z, w, leerN) => { const alle = { ...STOFFE, ...eigeneStoffe, ...S.stoffe }, e = Object.entries(alle).filter(([, s]) => s.z == z).sort((a, b) => a[1].n.localeCompare(b[1].n, 'de')); return (leerN ? `<option value="">${leerN}</option>` : '') + e.map(([k, s]) => `<option value="${esc(k)}"${k == w ? ' selected' : ''}>${esc(s.n)}</option>`).join('') + '<option value="+neu">+ Eigener Stoff …</option>'; };
const feld = (id, n, h) => `<label class="feld" for="${id}"><span>${n}</span>${h}</label>`;
const regler = (id, pf, n, v, a, b, s = 1, e = '') => `<div class="feld"><span>${n} <b><input type="number" class="nr" data-p="${pf}" data-e="${e}" value="${v}" step="${s == 1 ? 'any' : s}" aria-label="${n}">${e}</b></span><input type="range" id="${id}" data-p="${pf}" data-e="${e}" min="${a}" max="${b}" step="${s}" value="${v}" aria-label="${n}"></div>`;
const haken = (id, pf, n, v) => `<label class="haken" for="${id}"><input type="checkbox" id="${id}" data-p="${pf}"${v ? ' checked' : ''}><span>${n}</span></label>`;
const wert = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const setzeWert = (o, p, v) => { const k = p.split('.'), l = k.pop(); k.reduce((a, b) => a[b] ??= {}, o)[l] = v; };
const feldZeigen = () => { if (!finger.size) document.body.classList.toggle('gewaehlt', wahlIds.size > 0); };
function inspektor() {
  const E = $('eig'), l = [...wahlIds].map(it).filter(Boolean); feldZeigen();
  if (!l.length) {
    const e = etiketten(); E.innerHTML = `<h2>Zeichnung</h2>${feld('ost', 'Stoffe beschriften mit', `<select id="ost" data-opt="st">${optionen({ name: 'Name', formel: 'Formel', beides: 'Name und Formel' }, S.opt.st)}</select>`)}
    <button class="voll haupt" data-tu="beschriften">Alles automatisch beschriften</button><button class="voll" data-tu="stoffeBeschriften">Nur Stoffe beschriften</button>${e.length ? '<button class="voll" data-tu="etikettenWeg">Beschriftung entfernen</button>' : ''}
    ${haken('ozs', 'zst', 'Aggregatzustand (s, l, g, aq)', S.opt.zst).replace('data-p', 'data-opt')}${haken('ogi', 'gitter', 'Punktraster zeigen', S.opt.gitter).replace('data-p', 'data-opt')}
    ${e.length && S.opt.be != 'text' ? `<h3>Lösung</h3><ol>${e.map(i => `<li>${esc(i.t)}</li>`).join('')}</ol><button class="voll" data-tu="loesung">Lösung kopieren</button>` : ''}
    <h3>So geht’s</h3><ul class="tipps"><li>Gerät links anklicken oder in die Zeichnung ziehen.</li><li>Nah an einen passenden Anschluss ziehen, dann rastet es ein. Die Drehung stimmt von selbst.</li><li>Ziehst du das tragende Teil, kommt alles Angeschlossene mit. Ziehst du das angesteckte Teil, löst es sich.</li><li>Größe ändern: Ecken ziehen (mit Umschalt frei verzerren), Seitenmitten für nur eine Richtung. Genaue Maße in mm stehen rechts.</li><li>Kippst du ein offenes Gefäß zu weit, läuft der Inhalt aus. Mit Stopfen nicht.</li><li>Mit gedrückter Alt-Taste rastet nichts ein.</li><li>Umschalt gedrückt halten, um mehrere Teile auszuwählen.</li></ul>`; return;
  }
  const werk = `<div class="werk"><button data-tu="doppelt">Duplizieren</button><button data-tu="spiegeln">Spiegeln</button><button data-tu="vorn">Nach vorn</button><button data-tu="hinten">Nach hinten</button><button data-tu="weg" class="rot">Löschen</button></div>`;
  if (l.length > 1) { E.innerHTML = `<h2>${l.length} Teile ausgewählt</h2>${werk}<div class="werk">${l.every(j => j.gr && j.gr == l[0].gr) ? '<button data-tu="aufloesen">Gruppe auflösen</button>' : '<button data-tu="gruppe">Gruppieren</button>'}</div>`; return; }
  const i = l[0];
  if (i.k == 'schlauch') { E.innerHTML = `<h2>${i.art == 'kabel' ? 'Kabel' : 'Schlauch'}</h2>${feld('sf', 'Farbe', `<select id="sf" data-p="farbe">${optionen(i.art == 'kabel' ? { rot: 'rot (Plus)', blau: 'blau (Minus)', schwarz: 'schwarz', gruen: 'grün' } : { rot: 'rotbraun', klar: 'durchsichtig', schwarz: 'schwarz', gelb: 'gelblich (Silikon)', gruen: 'grün' }, i.farbe)}</select>`)}${i.art == 'kabel' ? feld('sen', 'Enden', `<select id="sen" data-p="enden">${optionen({ '': 'Stecker', krok: 'Krokodilklemmen' }, i.enden || '')}</select>`) : feld('sdn', 'Durchmesser', `<select id="sdn" data-p="dn">${optionen({ '': 'normal', duenn: 'dünn (Microscale)', dick: 'dick (Kühlwasser, Gasbrenner)' }, i.dn || '')}</select>`)}<p class="hinweis">Enden auf einen anderen Anschluss ziehen, Mitte ziehen zum Biegen.</p>${i.m ? '<button class="voll" data-tu="gerade">Biegung zurücksetzen</button>' : ''}<div class="werk"><button data-tu="weg" class="rot">Löschen</button></div>`; return; }
  if (i.k == 'etikett') { E.innerHTML = `<h2>Beschriftung</h2>${feld('et', 'Text (H2O und Cu^2+ werden gesetzt)', `<input id="et" data-p="t" value="${esc(i.t)}">`)}${regler('eg', 'g', 'Schriftgröße', i.g, 9, 30)}<p class="hinweis">Punkt am Linienende ziehen, um auf etwas anderes zu zeigen.</p><div class="werk"><button data-tu="weg" class="rot">Löschen</button></div>`; return; }
  const d = def(i), c = i.c || {}; let o = `<h2>${esc(d.n)}</h2>${werk}${ANDERS[i.k] ? `<button class="voll" data-tu="ansicht">Ansicht ${G[i.k].oben || i.k == 'tuepfel' || Object.values(PAARE).includes(i.k) ? 'von der Seite' : 'von oben'} zeigen</button>` : ''}`;
  if (d.inhalt) {
    const fl = (k, n) => `<section>${feld('c' + k, n, `<select id="c${k}" data-c="${k}">${stoffListe('l', c[k]?.s, 'keine')}</select>`)}${c[k] && d.oben != 'z' ? regler('v' + k, `c.${k}.v`, 'Füllung', c[k].v, 1, 100, 1, ' %') : ''}${k == 'l1' && c.l1 ? haken('cbl', 'c.blasen', 'Gasblasen', c.blasen) + haken('ctr', 'c.trueb', 'Trübung / Niederschlag', c.trueb) : ''}</section>`;
    o += `<h3>Inhalt</h3><section>${feld('cso', 'Feststoff', `<select id="cso" data-c="so">${stoffListe('s', c.so?.s, 'keiner')}</select>`)}${c.so ? feld('cform', 'Form', `<select id="cform" data-p="c.so.form">${optionen(FORMEN, c.so.form)}</select>`) + regler('vso', 'c.so.v', 'Menge', c.so.v, 2, 95, 1, ' %') : ''}</section>${fl('l1', 'Flüssigkeit')}${d.oben ? '' : `${c.l1 ? fl('l2', 'Zweite Phase (oben)') : ''}<section>${feld('cgas', 'Gas', `<select id="cgas" data-c="gas">${stoffListe('g', c.gas?.s, 'keine Angabe')}</select>`)}</section>${haken('cdi', 'c.dicht', 'Öffnung verschlossen', c.dicht)}<div id="aus"${zeichne(i).guss ? '' : ' hidden'}><p class="hinweis">In dieser Lage läuft der Inhalt aus.</p>${haken('cst', 'c.still', 'Strahl ausblenden', c.still)}</div>`}`;
  }
  const ui = Object.entries(d.ui);
  if (ui.length) o += '<h3>Gerät</h3>' + ui.map(([k, u]) => { const id = 'p-' + k, v = i.p[k], pf = 'p.' + k; return u[1] == 'num' ? regler(id, pf, u[0], v, u[2], u[3], u[4]) : u[1] == 'ja' ? haken(id, pf, u[0], v) : u[1] == 'wahl' ? feld(id, u[0], `<select id="${id}" data-p="${pf}">${optionen(u[2], v)}</select>`) : u[1] == 'mtxt' ? feld(id, u[0], `<textarea id="${id}" data-p="${pf}" rows="3">${esc(v)}</textarea>`) : u[1] == 'txt' ? feld(id, u[0], `<input id="${id}" data-p="${pf}" value="${esc(v)}">`) : feld(id, u[0], `<select id="${id}" data-p="${pf}" data-z="${u[2]}">${stoffListe(u[2], v, u[1] == 'stoff0' ? 'keine' : '')}</select>`); }).join('');
  const gs = [...new Set([c.l1?.s, c.l2?.s, c.so?.s, c.gas?.s, i.p.s, i.p.gas].filter(Boolean).flatMap(s => stoff(s)?.ghs || []))];
  if (gs.length) o += `<h3>GHS der Stoffe</h3><div class="ghsz">${gs.map(n => `<svg viewBox="0 0 ${GHS_SVG[n][0]} ${GHS_SVG[n][0]}" role="img" aria-label="${GHS_NAMEN[n]}">${GHS_SVG[n][1]}</svg>`).join('')}</div><button class="voll" data-tu="ghsRein">In die Zeichnung setzen</button>`;
  const M = masse(i).map(f1); if (i.k == 'reaktion') o += '<button class="voll haupt" data-tu="reaktionAuf">Gleichung bearbeiten</button>';
  o += `<h3>Größe und Lage</h3>${NENN[i.k] ? feld('nenn', 'Nenngröße', `<select id="nenn"><option value="">wählen …</option>${Object.keys(NENN[i.k]).map(k => `<option>${k}</option>`).join('')}</select>`) : ''}<div class="mass"><label for="mw">Breite<input id="mw" type="number" min="4" step="any" value="${M[0]}"></label><label for="mh">Höhe<input id="mh" type="number" min="4" step="any" value="${M[1]}"></label><span>mm</span></div><label class="haken" for="mv"><input type="checkbox" id="mv"${verh ? ' checked' : ''}><span>Seitenverhältnis halten</span></label>${regler('dreh', 'r', 'Drehung', Math.round(i.r), -180, 180, 1, '°')}<div class="werk"><button data-tu="etikett">Beschriften</button>${i.par ? '<button data-tu="loesen">Lösen</button>' : ''}<button data-tu="aufrecht">Aufrecht</button></div>`;
  E.innerHTML = o;
}
let stoffZiel = null, verh = true;
function eigenschaft(e, fertig) {
  const n = e.target, o = n.dataset;
  if (n.id == 'mv') { verh = n.checked; return; }
  if (['mw', 'mh', 'nenn'].includes(n.id)) { const i = it([...wahlIds][0]); if (!fertig || !i) return; if (n.id == 'nenn') { const m = NENN[i.k][n.value]; if (!m) return; setzeMass(i, 0, m[0]); setzeMass(i, 1, m[1]); } else { const v = +n.value, a = +(n.id == 'mh'); if (!(v > 0)) return inspektor(); const m = masse(i); setzeMass(i, a, v); if (verh) setzeMass(i, 1 - a, m[1 - a] * v / m[a]); } if (i.par) setze(i); folge(i); merke(); alles(); return; } if (!o.p && !o.c && !o.opt) return;
  const v = n.type == 'checkbox' ? n.checked : n.type == 'range' || n.type == 'number' ? +n.value : n.value; if (n.type == 'number' && (n.value === '' || !Number.isFinite(v))) return;
  if (o.opt) { S.opt[o.opt] = v; if (fertig) merke(); alles(); return; }
  const i = it([...wahlIds][0]); if (!i) return;
  if (v === '+neu') { stoffDialog(o.c ? { l1: 'l', l2: 'l', so: 's', gas: 'g' }[o.c] : o.z, id => { o.c ? setzeInhalt(i, o.c, id) : setzeWert(i, o.p, id); }); return; }
  if (o.c) { setzeInhalt(i, o.c, v); merke(); alles(); return; }
  if (o.p == 'r') drehe(i, v); else { setzeWert(i, o.p, v); if (o.p == 'p.n') i.p.n = +v; if (o.p == 'p.b' && i.k == 'stopfen') i.p.b = +v; if (istDing(i)) { if (i.par) setze(i); folge(i); } }
  if (n.type == 'range' || n.type == 'number') for (const m of n.closest('.feld').querySelectorAll('input')) if (m != n) m.value = v;
  const a = $('aus'); male(); if (a && istDing(i)) a.hidden = !zeichne(i).guss; if (fertig) { merke(); if (n.tagName == 'SELECT' || n.type == 'checkbox') inspektor(); }
}
function setzeInhalt(i, k, id) { if (!id) { delete i.c[k]; if (k == 'l1') { delete i.c.l2; } } else { const a = i.c[k] || {}; i.c[k] = k == 'so' ? { s: id, form: a.s ? a.form : stoff(id).form || 'pulver', v: a.v || 12 } : k == 'gas' ? { s: id } : { s: id, v: a.v || (k == 'l1' ? 40 : 20) }; if (k == 'so' && stoff(id).form && FORMEN[stoff(id).form]) i.c.so.form = stoff(id).form; } if (i.c.so && !FORMEN[i.c.so.form]) i.c.so.form = 'spaene'; }

/* ---------- Aktionen ---------- */
const TU = {
  gruppe() { const g = Math.max(0, ...S.items.map(i => i.gr || 0)) + 1; for (const id of wahlIds) it(id).gr = g; }, aufloesen() { for (const id of wahlIds) delete it(id).gr; },
  reaktionAuf() { reaktionDialog(it([...wahlIds][0])); },
  ansicht() { // Seitenansicht <-> Aufsicht: Inhalt und Breite bleiben erhalten
    const i = it([...wahlIds][0]), ziel = i && G[ANDERS[i.k]]; if (!ziel) return; const [B] = masse(i, false), p = structuredClone(ziel.p), c = i.c;
    const leinen = S.items.filter(s => s.k == 'schlauch').flatMap(s => [s.a, s.b]).filter(e => e.i == i.id).map(e => [e, endpunkt(e).q]);
    for (const k in p) if (k in i.p && k != 'h' && typeof p[k] == typeof i.p[k]) p[k] = i.p[k]; if (i.k == 'objekt') p.h = f1(p.b * .34); if (i.k == 'haufen') p.b = i.p.b;
    for (const k of kinder(i)) k.par = null; i.par = null; Object.assign(i, { k: ziel.id, p, r: 0, sx: 1, sy: 1 }); if (ziel.inhalt) i.c = c || structuredClone(ziel.c || {}); else delete i.c;
    if (ziel.inhalt && !('n' in p)) { const n = masse(i, false)[0]; if (n > 0 && 'b' in p) p.b = f1(p.b * B / n); }
    for (const [e, q] of leinen) if (!anschluss(i, e.p)) { delete e.i; delete e.p; e.x = q[0]; e.y = q[1]; }
  },
  doppelt, weg: loesche,
  spiegeln() { for (const id of wahlIds) { const i = it(id); if (istDing(i)) { i.f *= -1; if (i.par) setze(i); folge(i); } } },
  vorn() { for (const id of wahlIds) { const i = it(id); i.z = (i.k == 'etikett' ? 0 : (i.z || 0) + 1); } }, hinten() { for (const id of wahlIds) { const i = it(id); if (i.k != 'etikett') i.z = (i.z || 0) - 1; } },
  loesen() { const i = it([...wahlIds][0]); i.par = null; i.y -= 14; folge(i); }, aufrecht() { for (const id of wahlIds) if (istDing(it(id))) drehe(it(id), 0); },
  gerade() { it([...wahlIds][0]).m = null; },
  etikett() { const i = it([...wahlIds][0]), z = zeichne(i), q = z.innen ? [z.box[2], z.box[1] + (z.box[3] - z.box[1]) * .3] : [(z.box[0] + z.box[2]) / 2, (z.box[1] + z.box[3]) / 2], w = welt(i, ...q), l = { id: S.n++, k: 'etikett', x: f1(w[0] + 70), y: f1(w[1] - 14), t: nameGeraet(i), g: 15, z: { i: i.id, x: f1(q[0]), y: f1(q[1]) } }; S.items.push(l); wahlIds = new Set([l.id]); },
  beschriften() { beschrifte(true); }, stoffeBeschriften() { beschrifte(false); }, etikettenWeg() { S.items = S.items.filter(i => i.k != 'etikett'); },
  ghsRein() { const i = it([...wahlIds][0]), c = i.c || {}, e = ecken(i), b = huelle(e); [...new Set([c.l1?.s, c.l2?.s, c.so?.s, c.gas?.s, i.p.s, i.p.gas].filter(Boolean).flatMap(s => stoff(s)?.ghs || []))].forEach((n, k) => neu('ghs', b[0] + 24 + k * 50, b[3] + 40, { nr: n, gr: 46 })); },
  async loesung() { const t = etiketten().map((i, n) => `${n + 1}. ${i.t}`).join('\n'); try { await navigator.clipboard.writeText(t); melde('Lösung kopiert.'); } catch { melde('Kopieren ist hier gesperrt. Bitte die Liste markieren und kopieren.'); } },
};
let meldT; const melde = t => { $('meldung').textContent = t; $('meldung').classList.add('da'); clearTimeout(meldT); meldT = setTimeout(() => $('meldung').classList.remove('da'), 4200); };

/* ---------- Stoff anlegen ---------- */
function stoffDialog(z, dann) { stoffZiel = dann; $('sform').reset(); $('sz').value = z; $('sc').value = '#7fb2d9'; $('formfeld').hidden = z != 's'; $('dstoff').showModal(); }

/* ---------- Export ---------- */
function exportSvg() {
  const b = allesBox(), m = 14, x = b[0] - m, y = b[1] - m, w = b[2] - b[0] + 2 * m, h = b[3] - b[1] + 2 * m; let o = '';
  for (const i of sortiert()) { const d = inhaltSvg(i, S.opt.sw); o += istDing(i) ? `<g transform="${trafo(i)}">${d.o}</g>` : `<g>${d.o}</g>`; }
  const weiss = $('xweiss').checked ? `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="#fff"/>` : '';
  return { w, h, s: `<svg xmlns="http://www.w3.org/2000/svg" width="${f1(w)}" height="${f1(h)}" viewBox="${f1(x)} ${f1(y)} ${f1(w)} ${f1(h)}">${weiss}${o}</svg>` };
}
function alsPng() { const { w, h, s } = exportSvg(), k = Math.min(+$('xgr').value, 8000 / Math.max(w, h)); return new Promise((ok, nein) => { const b = new Image(); b.onload = () => { const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); c.toBlob(x => x ? ok(x) : nein(), 'image/png'); }; b.onerror = nein; b.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); }); }
const dateiname = e => (S.name.trim().replace(/₂/g, '2').replace(/[^\p{L}\d ._-]/gu, '').trim() || 'LabDraft') + '.' + e;
let speicherDienst = null; const imArtefakt = !!window.claude?.use; if (imArtefakt) window.claude.use('downloads').then(d => { speicherDienst = d; }).catch(() => { });
async function sichere(blob, name) {
  if (imArtefakt) { if (!speicherDienst) return melde('Speichern ist in dieser Ansicht nicht möglich. Nimm „Kopieren“ oder öffne die Seite über GitHub.'); try { await speicherDienst.save({ filename: name, data: blob }); } catch { melde('Nicht gespeichert.'); } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
let vorUrl; async function exportVorschau() { try { const p = await alsPng(); URL.revokeObjectURL(vorUrl); $('xbild').src = vorUrl = URL.createObjectURL(p); } catch { melde('Das Bild konnte nicht erzeugt werden.'); } }
function oeffneDaten(t) {
  let d; try { d = JSON.parse(t); } catch { } const ok = d && Array.isArray(d.items) && d.items.every(i => i && Number.isFinite(i.id) && (G[i.k] || i.k == 'schlauch' || i.k == 'etikett')); if (!ok) return melde('Das ist keine Versuchsskizze.');
  const zahl = (v, s) => Number.isFinite(+v) ? +v : s, hx = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#cccccc', ende = e => e?.i ? { i: +e.i, p: String(e.p), ...(e.t != null ? { t: Math.max(0, Math.min(1, zahl(e.t, 0))) } : {}) } : { x: zahl(e?.x, 0), y: zahl(e?.y, 0) };
  const n = leer(); n.name = String(d.name || 'Versuchsskizze').slice(0, 120); for (const [k, s] of Object.entries(d.stoffe || {})) if (/^e[\w]+$/.test(k)) n.stoffe[k] = { n: String(s.n).slice(0, 80), f: String(s.f || '').slice(0, 40), z: 'lsg'.includes(s.z) ? s.z : 's', c: hx(s.c), aq: !!s.aq, form: FORMEN[s.form] ? s.form : 'pulver', ghs: (s.ghs || []).map(Number).filter(q => GHS_NAMEN[q]) };
  const o = d.opt || {}; n.opt = { sw: !!o.sw, be: ['text', 'nummern', 'linien'].includes(o.be) ? o.be : 'text', st: ['name', 'formel', 'beides'].includes(o.st) ? o.st : 'name', zst: o.zst !== false, gitter: o.gitter !== false };
  for (const i of d.items) {
    const q = { id: i.id, k: i.k, x: zahl(i.x, 0), y: zahl(i.y, 0), z: zahl(i.z, 0), ...(+i.gr > 0 ? { gr: +i.gr } : {}) };
    if (i.k == 'schlauch') Object.assign(q, { art: i.art == 'kabel' ? 'kabel' : 'schlauch', farbe: String(i.farbe), dn: String(i.dn || ''), enden: String(i.enden || ''), a: ende(i.a), b: ende(i.b), m: Array.isArray(i.m) ? [zahl(i.m[0], 0), zahl(i.m[1], 0)] : null });
    else if (i.k == 'etikett') Object.assign(q, { t: String(i.t), g: zahl(i.g, 15), z: i.z ? { ...(i.z.i ? { i: +i.z.i } : {}), x: zahl(i.z.x, 0), y: zahl(i.z.y, 0) } : null });
    else { const D = G[i.k]; Object.assign(q, { r: zahl(i.r, 0), f: i.f < 0 ? -1 : 1, sx: Math.max(.05, Math.min(20, zahl(i.sx ?? i.s, 1))), sy: Math.max(.05, Math.min(20, zahl(i.sy ?? i.s, 1))), p: { ...structuredClone(D.p) } }); for (const k in D.p) if (i.p && k in i.p) { const u = D.ui[k], v = i.p[k]; q.p[k] = u?.[1] == 'num' ? Math.max(u[2], Math.min(u[3] * 2.5, zahl(v, D.p[k]))) : u?.[1] == 'wahl' ? (Object.hasOwn(u[2], v) ? v : D.p[k]) : typeof D.p[k] == 'number' ? zahl(v, D.p[k]) : typeof D.p[k] == 'boolean' ? !!v : String(v); }
      if (D.inhalt) { q.c = {}; for (const k of ['l1', 'l2', 'so', 'gas']) if (i.c?.[k]) q.c[k] = { s: String(i.c[k].s), ...(k == 'gas' ? {} : { v: Math.max(0, Math.min(100, zahl(i.c[k].v, 20))) }), ...(k == 'so' ? { form: FORMEN[i.c.so.form] ? i.c.so.form : 'pulver' } : {}) }; for (const k of ['dicht', 'blasen', 'trueb', 'still']) if (i.c?.[k]) q.c[k] = true; }
      if (i.par) q.par = { id: +i.par.id, cp: String(i.par.cp), pp: String(i.par.pp), t: zahl(i.par.t, 0), ct: zahl(i.par.ct, 0), dr: zahl(i.par.dr, 0) }; }
    n.items.push(q);
  }
  n.n = Math.max(0, ...n.items.map(i => i.id)) + 1; S = n; cache.clear(); wahlIds.clear(); merke(); alles(); einpassen(); return true;
}

/* ---------- Vorlagen ---------- */
/* ---------- Eigenes Bild ---------- */
$('bilddatei').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const u = URL.createObjectURL(f), b = new Image(); await new Promise((ok, no) => { b.onload = ok; b.onerror = no; b.src = u; }); const k = Math.min(1, 900 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, b.width * k); c.height = Math.max(1, b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); URL.revokeObjectURL(u); const [x, y] = mitte(), i = neu('bild', x, y, { d: c.toDataURL(f.type == 'image/jpeg' ? 'image/jpeg' : 'image/png', .85), v: c.width / c.height }); wahlIds = new Set([i.id]); merke(); alles(); } catch { melde('Dieses Bild kann ich nicht lesen. PNG oder JPG funktioniert.'); } };

/* ---------- Editor für Reaktionsgleichungen ---------- */
let rItem = null;
function reaktionDialog(i) { rItem = i || null; const p = i?.p || G.reaktion.p; $('rgl').value = p.gl; $('rueb').value = p.ueber; for (const k of ['kug', 'zeile', 'sym', 'git']) $('r' + k).checked = p[k]; $('rein').textContent = i ? 'Übernehmen' : 'In die Zeichnung einfügen'; if (!$('dreak').open) $('dreak').showModal(); reaktionZeigen(); }
const rWerte = () => ({ gl: $('rgl').value, ueber: $('rueb').value, r: rItem?.p.r || G.reaktion.p.r, ...Object.fromEntries(['kug', 'zeile', 'sym', 'git'].map(k => [k, $('r' + k).checked])) });
function reaktionZeigen() {
  let ok = true, t = ''; try { const g = gleichung($('rgl').value), b = bilanz(g), falsch = Object.entries(b).filter(([, v]) => v[0] != v[1]); if ([...g.l, ...g.r].some(q => q.n > 24)) throw Error('Bitte höchstens 24 Teilchen je Formel.'); t = `<b class="${falsch.length ? 'nein' : 'gut'}">${falsch.length ? 'Noch nicht ausgeglichen' : 'Ausgeglichen: links und rechts gleich viele Atome'}</b> ` + Object.entries(b).map(([e, v]) => `<span class="${v[0] == v[1] ? '' : 'nein'}">${esc(e)}: ${v[0]} | ${v[1]}</span>`).join(' '); } catch (e) { ok = false; t = `<b class="nein">${esc(e.message)}</b>`; }
  $('rstat').innerHTML = t; $('rein').disabled = !ok; $('raus').disabled = !ok; if (!ok) return; const p = rWerte(), z = new Stift(S.opt.sw, { id: 5, r: 0, f: 1 }, stoff); G.reaktion.z(z, p); const b = huelle(z.pts); $('rbild').innerHTML = `<svg viewBox="${f1(b[0] - 12)} ${f1(b[1] - 12)} ${f1(b[2] - b[0] + 24)} ${f1(b[3] - b[1] + 24)}" role="img" aria-label="Vorschau">${z.o}</svg>`;
}
$('rbsp').innerHTML = '<option value="">Beispiel wählen …</option>' + BEISPIELE.map(b => `<option>${esc(b)}</option>`).join('');
$('rbsp').onchange = e => { if (e.target.value) { $('rgl').value = e.target.value; e.target.value = ''; reaktionZeigen(); } };
$('dreak').addEventListener('input', e => { if (e.target.id != 'rbsp') reaktionZeigen(); });
$('raus').onclick = () => { try { $('rgl').value = glText(ausgleichen(gleichung($('rgl').value))); reaktionZeigen(); } catch (e) { $('rstat').innerHTML = `<b class="nein">${esc(e.message)}</b>`; } };
$('rein').onclick = () => { if (rItem && it(rItem.id)) Object.assign(it(rItem.id).p, rWerte()); else { const [x, y] = mitte(), i = neu('reaktion', x, y, rWerte()); wahlIds = new Set([i.id]); } $('dreak').close(); merke(); alles(); };
$('reak').onclick = () => reaktionDialog();

/* ---------- Vorlagen ---------- */
function vorlagenZeigen() {
  const alt = [S, new Set(wahlIds)], o = S.opt; let h = '', gr = '';
  for (const n in VORLAGEN) { if (VGR[n]) { gr = VGR[n]; h += `<h3>${gr}</h3>`; } vorlageLaden(n, false); for (const i of S.items) if (istDing(i)) zeichne(i, o.sw); const b = allesBox(); h += `<button data-vor="${esc(n)}"><svg viewBox="${f1(b[0] - 10)} ${f1(b[1] - 10)} ${f1(b[2] - b[0] + 20)} ${f1(b[3] - b[1] + 20)}" aria-hidden="true">${sortiert().map(i => istDing(i) ? `<g transform="${trafo(i)}">${dingSvg(i, o.sw).o}</g>` : inhaltSvg(i, o.sw).o).join('')}</svg><span>${esc(n)}</span></button>`; }
  S = alt[0]; wahlIds = alt[1]; cache.clear(); $('vfertig').innerHTML = h; eigeneZeigen(); male(); $('dvor').showModal();
}
function eigeneZeigen() { $('veigen').innerHTML = eigeneVorlagen.length ? eigeneVorlagen.map((v, i) => `<li><button data-eig="${i}">${esc(v.name)}</button><button data-eigweg="${i}" aria-label="${esc(v.name)} löschen">Löschen</button></li>`).join('') : '<li class="hinweis">Noch keine eigene Vorlage in diesem Browser.</li>'; }

/* ---------- Verdrahtung ---------- */
$('kat').innerHTML = '<option value="">Alle Kategorien</option>' + KAT.map(k => `<option>${k}</option>`).join('');
$('sghs').innerHTML = Object.entries(GHS_NAMEN).map(([k, n]) => `<label for="g${k}" title="GHS0${k} ${n}"><input type="checkbox" id="g${k}" value="${k}"><svg viewBox="0 0 ${GHS_SVG[k][0]} ${GHS_SVG[k][0]}" role="img" aria-label="GHS0${k} ${n}">${GHS_SVG[k][1]}</svg></label>`).join('');
$('sform2').innerHTML = optionen(FORMEN, 'pulver');
$('suche').oninput = $('kat').onchange = bibliothek;
let kachel = null; $('liste').addEventListener('pointerdown', e => { const b = e.target.closest('[data-neu]'); if (b && e.pointerType != 'touch') { kachel = { k: b.dataset.neu, x: e.clientX, y: e.clientY }; e.preventDefault(); b.focus({ preventScroll: true }); } });
addEventListener('pointermove', e => {
  if (!kachel) return; if (!kachel.z) { if (Math.hypot(e.clientX - kachel.x, e.clientY - kachel.y) < 8) return; const r = $('cv').getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return; const q = zuWelt(e.clientX, e.clientY), i = '+*'.includes(kachel.k[0]) ? sonder(kachel.k, ...q) : neu(kachel.k, 0, 0); if (!i) { kachel = null; return; } if (istDing(i)) { const b = zeichne(i).box; i.x = q[0] - (b[0] + b[2]) / 2; i.y = q[1] - (b[1] + b[3]) / 2; } wahlIds = new Set([i.id]); kachel.z = zeiger = startZug([i.id], q); }
  zieheWeiter(kachel.z, zuWelt(e.clientX, e.clientY), e.altKey);
});
addEventListener('pointerup', () => { if (kachel?.z) { schlauchFang(it(kachel.z.ids[0])); zeiger = null; kachel.fertig = 1; merke(); alles(); const k = kachel; setTimeout(() => { if (kachel == k) kachel = null; }, 0); } else kachel = null; });
$('liste').addEventListener('click', e => { const b = e.target.closest('[data-neu]'); if (b && !kachel?.fertig) { const k = b.dataset.neu; if ('+*'.includes(k[0])) { const s = sonder(k, ...mitte()); if (s) { wahlIds = new Set([s.id]); merke(); alles(); if (k[0] == '+') melde('Enden auf passende Anschlüsse ziehen, Mitte ziehen zum Biegen.'); } } else einfuegen(k); document.body.classList.remove('bib'); } });
const cv = $('cv'); cv.addEventListener('pointerdown', runter); cv.addEventListener('pointermove', ziehen); cv.addEventListener('pointerup', hoch); cv.addEventListener('pointercancel', hoch);
cv.addEventListener('wheel', e => { e.preventDefault(); if (e.ctrlKey || e.metaKey || !e.deltaX && Math.abs(e.deltaY) >= 50) zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX, e.clientY); else { sicht.x -= e.deltaX; sicht.y -= e.deltaY; spaeter(); } }, { passive: false });
$('eig').addEventListener('input', e => { if (e.target.type == 'range' || /INPUT|TEXTAREA/.test(e.target.tagName) && e.target.type != 'checkbox') eigenschaft(e, false); }); $('eig').addEventListener('change', e => eigenschaft(e, true));
$('eig').addEventListener('click', e => { const t = e.target.closest('[data-tu]')?.dataset.tu; if (t) { TU[t](); merke(); alles(); } });
$('undo').onclick = rueck; $('redo').onclick = vor; $('zp').onclick = () => zoom(1.25); $('zm').onclick = () => zoom(.8); $('zf').onclick = einpassen;
for (const m of ['schlauch', 'kabel']) $(m).onclick = () => { modus = modus == m ? null : m; faden = null; if (modus) melde(m == 'kabel' ? 'Zwei Pole, Elektroden oder Drähte nacheinander antippen.' : 'Zwei Schlauchanschlüsse nacheinander antippen.'); knoepfe(); male(); };
$('sw').onchange = e => { S.opt.sw = e.target.value == 'sw'; merke(); alles(); bibliothek(); }; $('be').onchange = e => { S.opt.be = e.target.value; merke(); alles(); };
$('titel').oninput = e => { S.name = e.target.value; }; $('titel').onchange = merke;
$('neu').onclick = () => { const o = S.opt; S = leer(); S.opt = o; cache.clear(); wahlIds.clear(); merke(); alles(); melde('Neue Zeichnung. Mit „Rückgängig“ holst du die alte zurück.'); };
$('vorl').onclick = $('leervor').onclick = vorlagenZeigen; $('bibauf').onclick = () => document.body.classList.toggle('bib');
$('expo').onclick = () => { if (!S.items.length) return melde('Die Zeichnung ist noch leer.'); $('dexp').showModal(); exportVorschau(); }; $('xgr').onchange = $('xweiss').onchange = exportVorschau;
$('xpng').onclick = async () => { const p = await alsPng(); sichere(p, dateiname('png')); }; $('xsvg').onclick = () => sichere(new Blob([exportSvg().s], { type: 'image/svg+xml' }), dateiname('svg'));
$('xcopy').onclick = async () => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': alsPng() })]); melde('Bild kopiert. Jetzt in Word, OneNote oder PowerPoint einfügen.'); } catch { melde('Direktes Kopieren ist hier gesperrt: Vorschaubild rechts anklicken oder lange drücken, dann „Bild kopieren“.'); } };
$('xjson').onclick = $('vexp').onclick = () => { const b = structuredClone(S); for (const i of S.items) for (const s of [i.c?.l1?.s, i.c?.l2?.s, i.c?.so?.s, i.c?.gas?.s, i.p?.s, i.p?.s1, i.p?.s2, i.p?.s3, i.p?.s4, i.p?.s5, i.p?.s6, i.p?.a, i.p?.b, i.p?.m, i.p?.so, i.p?.gas, i.p?.belag, i.p?.gl, i.p?.gr]) if (s && eigeneStoffe[s]) b.stoffe[s] = eigeneStoffe[s]; sichere(new Blob([JSON.stringify(b, null, 1)], { type: 'application/json' }), dateiname('json')); };
$('oeffne').onclick = () => $('datei').click(); $('datei').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (f && oeffneDaten(await f.text())) $('dvor').close(); };
$('vfertig').onclick = e => { const b = e.target.closest('[data-vor]'); if (b) { vorlageLaden(b.dataset.vor); merke(); alles(); einpassen(); $('dvor').close(); } };
$('vmerk').onclick = () => { if (!S.items.length) return melde('Die Zeichnung ist noch leer.'); const j = structuredClone(S); for (const k in eigeneStoffe) j.stoffe[k] = eigeneStoffe[k]; eigeneVorlagen = eigeneVorlagen.filter(v => v.name != S.name); eigeneVorlagen.unshift(j); ls.set('vorlagen', eigeneVorlagen); eigeneZeigen(); melde(`„${S.name}“ als Vorlage gemerkt.`); };
$('veigen').onclick = e => { const a = e.target.dataset; if (a.eig != null && oeffneDaten(JSON.stringify(eigeneVorlagen[a.eig]))) $('dvor').close(); if (a.eigweg != null) { eigeneVorlagen.splice(a.eigweg, 1); ls.set('vorlagen', eigeneVorlagen); eigeneZeigen(); } };
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target == d || e.target.closest('[data-zu]')) d.close(); }));
$('dstoff').addEventListener('close', () => { stoffZiel = null; inspektor(); }); $('sz').onchange = e => { $('formfeld').hidden = e.target.value != 's'; };
$('sform').onsubmit = e => { e.preventDefault(); const n = $('sn').value.trim(); if (!n) return; const id = 'e' + Date.now().toString(36), s = { n, f: $('sf0').value.trim(), z: $('sz').value == 'aq' ? 'l' : $('sz').value, aq: $('sz').value == 'aq', c: $('sc').value, form: $('sform2').value, ghs: [...$('sghs').querySelectorAll(':checked')].map(q => +q.value) }; eigeneStoffe[id] = S.stoffe[id] = s; ls.set('stoffe', eigeneStoffe); stoffZiel?.(id); $('dstoff').close(); merke(); alles(); };
addEventListener('keydown', e => {
  if (e.target.closest('input:not([type=range]):not([type=checkbox]),select,textarea,dialog')) return; const c = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (c && k == 'z') { e.preventDefault(); e.shiftKey ? vor() : rueck(); } else if (c && k == 'y') { e.preventDefault(); vor(); } else if (c && k == 'c') kopiere(); else if (c && k == 'v') { e.preventDefault(); fuegeEin(); } else if (c && k == 'd') { e.preventDefault(); doppelt(); } else if (c && k == 'a') { e.preventDefault(); wahlIds = new Set(S.items.map(i => i.id)); alles(); }
  else if (k == 'delete' || k == 'backspace') { e.preventDefault(); loesche(); } else if (k == 'escape') { modus = null; faden = null; wahlIds.clear(); alles(); }
  else if (k.startsWith('arrow') && wahlIds.size && e.target.type != 'range') { e.preventDefault(); const d = e.shiftKey ? 10 : 1, z = startZug(wahlIds, [0, 0]); for (const id of z.bew) { const i = it(id); if (i.x == null) continue; if (i.par && !z.bew.has(i.par.id)) i.par = null; i.x += k == 'arrowright' ? d : k == 'arrowleft' ? -d : 0; i.y += k == 'arrowdown' ? d : k == 'arrowup' ? -d : 0; } merke(); alles(); }
});
let gross = [0, 0]; const ro = new ResizeObserver(() => { const b = cv.getBoundingClientRect(); if (!b.width) return; if (!gross[0]) einpassen(); else if (Math.abs(b.width - gross[0]) > 1) { sicht.x += (b.width - gross[0]) / 2; sicht.y += (b.height - gross[1]) / 2; spaeter(); }
  else if (b.height < gross[1]) { // Einstellungen klappen unten auf: Zeichnung bleibt stehen, Ausgewähltes bleibt sichtbar
    const l = [...wahlIds].map(it).filter(i => i && istDing(i)); if (l.length) { const q = huelle(l.flatMap(ecken)), oben = q[1] * sicht.z + sicht.y, unten = q[3] * sicht.z + sicht.y, d = Math.min(unten - b.height + 60, oben - 20); if (d > 0) { sicht.y -= d; spaeter(); } } } gross = [b.width, b.height]; }); ro.observe(cv);
function start(d) { const alt = d?.S || ls.get('stand'); if (alt?.items?.length && oeffneDaten(JSON.stringify(alt))) { vergangen = []; } else { vorlageLaden('CO₂-Nachweis mit Kalkwasser'); zuletzt = JSON.stringify(S); alles(); einpassen(); } bibliothek(); knoepfe(); }
window.claude?.hot?.snapshot?.(() => ({ S })); if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data);
