// Kreslenie a ovládanie pracovného stola
const $ = i => document.getElementById(i);
const PRUZKY = ['#1b1b1b', '#7a4a23', '#c8322b', '#e07b1a', '#e8c51f', '#2f7d4f', '#22548f', '#7b3fa0', '#8a8a8a', '#f4f4f4'];
const SOND = { r: { f: '#c8322b', z: '+', x: 520, n: 'Červený hrot multimetra' }, b: { f: '#1b2130', z: 'COM', x: 575, n: 'Čierny hrot multimetra' }, 1: { f: '#b98a00', z: '1', x: 400, n: 'Kanál 1 osciloskopu' }, 2: { f: '#1f7f95', z: '2', x: 455, n: 'Kanál 2 osciloskopu' } };
const PRISTROJE = /^(meranie|meter|zapis)$/; // záložky, ktoré sú aj na počítači
const Stol = {
  L: null, nastroj: null, prva: null, poz: {}, tah: null, kz: null, zaznam: 0,
  otvor(id, znovu) {
    const u = ULOHY[id]; this.L = new Lavica(u); this.id = id; this.prva = null; this.tah = null; this.oslavene = false; this.nastroj = u.navod ? null : u.zasobnik[1]?.k || u.zasobnik[1] || u.zasobnik[0] || 'r'; if (this.nastroj == 'E24') this.nastroj = 'NPN'; this.e24 = 'R1000';
    const dole = this.L.svorky().some(s => s.n > '~2'); $('bb').setAttribute('viewBox', `0 -18 672 ${dole ? 508 : 446}`); // sondy čakajú pod svorkami
    this.poz = {}; for (const k in SOND) this.poz[k] = { x: SOND[k].x, y: dole ? 474 : 412, h: null }; this.kz = dierka('t5.0'); $('lab').hidden = false; document.body.classList.add('pri-stole');
    const m = u.hlbka || u.lab || parseInt(id), zoz = u.hlbka ? MIESTNOSTI[m].hlbka : u.lab ? MIESTNOSTI[m].lab : MIESTNOSTI[m].zaklad;
    $('nadpis').textContent = u.nazov; $('miesto').textContent = u.navod ? 'Tutoriál' : (u.hlbka ? 'Výskumný kút, miestnosť ' : u.lab ? 'Laboratórne cvičenie, miestnosť ' : 'Pracovný stôl, miestnosť ') + m;
    $('karty').replaceChildren(...zoz.map(z => { const b = tlac((u.hlbka || u.lab ? ULOHY[z].nazov : z) + (Hra.znak(z) ? ' ' + Hra.znak(z) : ''), () => this.otvor(z)); b.setAttribute('aria-current', z == id); b.title = ULOHY[z].nazov; return b; }));
    $('scena').hidden = !u.scena; for (const i of ['diely', 'zdroj', 'nastroje', 'miestopanela']) $(i).hidden = !!u.scena; document.querySelector('.posuv').hidden = !!u.scena; $('pristroj').hidden = !!u.scena || u.zdroj.typ == 'ac'; $('ucivo').hidden = !u.ucivo; $('osc').hidden = $('oscobr').hidden = !u.osc; $('stol').classList.toggle('sosc', !!u.osc); $('stol').classList.toggle('jescena', !!u.scena); $('scena').innerHTML = ''; this.zalozky();
    // vlastný prvok: keď zmizne, skončí sa aj animácia scény
    if (u.scena) SCENY[u.scena]($('scena').appendChild(document.createElement('div')), this.L, () => this.stav()); else this.postavPanely();
    this.uvodna = false; $('hlaska').classList.remove('je'); this.prekresli(); this.uvodna = true; this.zmesti(); $('nadpis').focus();
    Sprievod.pre(u, () => { if (u.predpoved && !znovu) this.predpoved(u); });
  },
  // ---------- všetko na jednu obrazovku ----------
  uzka() { return matchMedia('(max-width: 900px)').matches; },
  // Na počítači sa prepína len prístroj a zápis, na telefóne všetky časti stola
  zalozky() {
    const u = this.L.u, zapis = u.vach || u.volby || u.protokol || /riadky|tabHtml/.test(u.panel || ''), vs = u.scena ? [['uloha', 'Úloha'], ['scena', 'Pokus']] : [['uloha', 'Úloha'], ['diely', 'Diely'], ['zdroj', 'Zdroj'], ...(u.osc ? [['meranie', 'Osciloskop']] : []), ...(u.zdroj.typ == 'ac' ? [] : [['meter', 'Multimeter']]), ...(zapis ? [['zapis', u.protokol ? 'Protokol' : 'Zápis']] : [])];
    /riadky|tabHtml/.test(u.panel || '') ? $('zapis').prepend($('panel')) : $('miestopanela').append($('panel')); // tabuľka rastie, patrí do zápisu
    $('zalozky').replaceChildren(...vs.map(([k, t]) => { const b = tlac(t, () => this.karta(k)); b.dataset.z = k; if (!PRISTROJE.test(k)) b.className = 'lenuzka'; return b; })); $('stol').classList.toggle('jedna', vs.filter(v => PRISTROJE.test(v[0])).length < 2); $('stol').classList.toggle('jezapis', !!zapis); this.karta(u.scena || this.uzka() ? 'uloha' : this.hlavna());
  },
  hlavna() { return this.L.u.osc ? 'meranie' : 'meter'; },
  karta(k) { $('stol').dataset.ukaz = k; $('zalozky').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.z == k)); this.zmesti(); },
  // Čo sa nezmestí ani po rozložení, to sa zmenší. Pod 60 % už by sa text nedal čítať, vtedy ostane posúvanie.
  zmesti() {
    if (!this.L) return; for (const o of [$('scena'), $('diely'), $('praca'), document.querySelector('aside'), $('uloha'), $('meranie'), $('meter'), $('zapis')]) { let z = 1; const deti = [...o.children]; if (!o.clientHeight) continue; const daj = () => deti.forEach(d => d.style.zoom = z == 1 ? '' : z); daj(); while (o.scrollHeight > o.clientHeight && z > .6) { z = +(z - .04).toFixed(2); daj(); } }
  },
  zavri() { $('lab').hidden = true; $('scena').innerHTML = ''; this.L = null; document.body.classList.remove('pri-stole'); Hra.spatDoBudovy(); },
  predpoved(u) {
    const [q, m] = u.predpoved; dialog({ nadpis: 'Najprv odhadni', html: `<p>${OBR_SUB(q)}</p>`, tvar: 'mysli', akcie: miesaj(m, Math.random).map(x => ({ t: OBR_SUB(x), fn: () => { this.L.odhad = x; this.L.povedz('Zapamätám si tvoj odhad. ' + this.L.sprava, 'napad'); this.prekresli(); } })), zavri: false });
  },
  postavPanely() {
    const L = this.L, u = L.u, z = u.zdroj, zas = $('zasobnik');
    const e24 = [1, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2, 2.2, 2.4, 2.7, 3, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6, 6.2, 6.8, 7.5, 8.2, 9.1], nast = (k, t, trieda) => { const b = tlac('', () => { this.nastroj = k; this.prva = null; if (u.osc && SOND[k]) this.karta(k > '2' ? 'meter' : 'meranie'); this.prekresli(); }); b.dataset.n = k; b.innerHTML = t; if (trieda) b.className = trieda; return b; };
    zas.replaceChildren(...u.zasobnik.map(q => { const k = q.k || q;
      if (k == 'E24') { const l = document.createElement('label'), sel = document.createElement('select'); l.className = 'e24'; l.textContent = 'Rezistor z radu E24 '; for (const m of [100, 1e3, 1e4]) for (const v of e24) { const h = Math.round(v * m); sel.add(new Option(ohm(h).replace(',0', ''), 'R' + h, false, h == 1000)); } sel.onchange = sel.onfocus = () => { this.nastroj = sel.value; this.prva = null; this.prekresli(); }; l.append(sel); return l; }
      return nast(k, `${this.ikona(k)}<span>${OBR_SUB(L.def(k).nazov)}</span>`, 'diel'); }));
    const fet = u.zasobnik.some(q => L.def(q.k || q)?.druh == 'fet'), nar = tlac('Nasadiť uzemňovací náramok', () => { Lavica.naramok = !Lavica.naramok; if (Lavica.naramok) L.povedz('Náramok zvedie náboj z tela do zeme. Teraz môžeš MOSFET bezpečne chytiť.', 'rad'); this.prekresli(); }); nar.id = 'naramok';
    $('nastroje').replaceChildren(...(fet ? [nar] : []), nast('o', 'Otočiť diel'), nast('x', 'Odobrať diel'), ...(z.typ == 'ac' ? [] : [nast('r', 'Hrot +'), nast('b', 'Hrot COM')]), ...(u.osc ? [nast('1', 'Kanál 1'), nast('2', 'Kanál 2')] : []));
    const Z = $('zdrojpanel'); Z.replaceChildren();
    const kroky = (txt, id, K, zmen) => { const d = document.createElement('div'), n = document.createElement('span'), out = document.createElement('output'), t = q => cis(q, q >= 1 ? 0 : q >= .1 ? 1 : 2); d.className = 'reg'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', txt || 'Napätie zdroja'); n.textContent = txt; out.id = id; d.append(...(txt ? [n] : []), ...K.map(q => tlac('−' + t(q), () => { zmen(-q); this.prekresli(); })), out, ...[...K].reverse().map(q => tlac('+' + t(q), () => { zmen(q); this.prekresli(); }))); Z.append(d); };
    if (z.typ == 'reg') kroky(u.par ? 'Zdroj +' : '', 'unap', [1, .1, .01], q => L.nastavZdroj(L.zdroj + q));
    else if (z.ladit) { const [a, b] = z.ladit.map(Math.log), l = document.createElement('label'); l.className = 'siroke'; l.innerHTML = 'Kmitočet generátora <output id="ukmit"></output><input type="range" min="0" max="1000" step="1">'; const r = l.querySelector('input'); r.value = (Math.log(L.f) - a) / (b - a) * 1000; r.oninput = () => { L.nastavF(Math.exp(a + (b - a) * r.value / 1000)); this.prekresli(); }; Z.append(l); }
    else { const p = document.createElement('p'), n = typeof z.u == 'number' ? cis(z.u, 0) : ''; p.textContent = u.bezZdroja || { dc: n ? `Napájanie ${n} V na koľajnici +` : '', gen: n ? `Napájanie ${n} V na koľajnici +` : '', skok: `Zdroj ${n} V, záznam beží od zapnutia`, sin: `Striedavý zdroj ${z.f} Hz, amplitúda ${z.amp} V${z.plav ? ', svorky ~1 a ~2' : ', na koľajnici +'}`, ac: 'Zdroj signálu na koľajnici +' }[z.typ]; Z.append(p); }
    for (const p of u.par || []) {
      if (p.kroky) kroky(p.txt, 'par_' + p.k, p.kroky, q => L.nastavPar(p.k, L.par[p.k] + q));
      else if (p.hodnoty) { const d = document.createElement('div'); d.className = 'reg'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', p.txt); const n = document.createElement('span'); n.textContent = p.txt; d.append(n, ...p.hodnoty.map(h => { const b = tlac(`${cis(h, h % 1 ? 1 : 0)} ${p.jedn}`, () => { L.nastavPar(p.k, h); this.prekresli(); }); b.dataset.par = p.k; b.dataset.h = h; return b; })); Z.append(d); }
      else { const lg = Math.log, l = document.createElement('label'); l.className = 'siroke'; l.innerHTML = `${OBR_SUB(p.txt)}: <output id="par_${p.k}"></output><input type="range" ${p.log ? 'min="0" max="1000" step="1"' : `min="${p.min}" max="${p.max}" step="${p.krok}"`}>`; const r = l.querySelector('input'); r.value = p.log ? lg(L.par[p.k] / p.min) / lg(p.max / p.min) * 1000 : L.par[p.k]; const daj = () => p.log ? +(p.min * Math.exp(lg(p.max / p.min) * r.value / 1000)).toPrecision(3) : +r.value; r.oninput = () => { L.nastavPar(p.k, daj(), true); this.prekresli(); }; r.onchange = () => { L.nastavPar(p.k, daj()); this.prekresli(); }; Z.append(l); }
    }
    $('dosky').hidden = !u.dosky; if (u.dosky) $('dosky').replaceChildren(...Array.from({ length: u.dosky }, (_, i) => tlac('Doska ' + (i + 1), () => { L.prepni(i); this.prekresli(); })));
    if (u.osc) this.postavOsc();
    $('volby').hidden = !u.volby; if (u.volby) { $('volby').innerHTML = u.volby.map((v, i) => `<label>${v.txt} <select data-i="${i}">${v.moznosti.map(m => `<option>${m}</option>`).join('')}</select></label>`).join(''); $('volby').append(tlac('Skontrolovať', () => { L.odpovedz([...$('volby').querySelectorAll('select')].map(s => s.value)); this.prekresli(); }, 'hlavne')); }
    $('protokol').hidden = !u.protokol; if (u.protokol) { $('protokol').innerHTML = '<h3>Protokol</h3>' + u.protokol.map((p, i) => `<label><span>${OBR_SUB(p.txt)}</span> <span><input type="text" inputmode="decimal" autocomplete="off" size="8" data-i="${i}"> ${p.jedn} <em></em></span></label>`).join('') + '<button class="hlavne">Skontrolovať protokol</button>'; $('protokol').onsubmit = e => { e.preventDefault(); const I = [...$('protokol').querySelectorAll('input')]; L.protokol(I.map(i => i.value)).forEach((s, k) => { I[k].setAttribute('aria-invalid', s === false); I[k].parentNode.querySelector('em').textContent = s === true ? 'správne' : s === false ? 'skontroluj' : 'chýba meranie'; }); this.prekresli(); }; }
  },
  postavOsc() {
    const L = this.L, o = L.osc, zd = L.u.zdroj, okno = zd.typ == 'gen' ? zd.cas(L).okno : 0, casy = okno ? [1, 2, 5, 4].flatMap(m => [-9, -8, -7, -6, -5, -4, -3, -2, -1].map(e => +(m * 10 ** e).toPrecision(1))).filter(c => c * 10 <= okno * 1.01 && c * 60 >= okno).sort((a, b) => a - b) : zd.typ == 'skok' && zd.T > 1 ? [.1, .2, .4] : [2e-5, 5e-5, 1e-4, 2e-4, 5e-4, 1e-3, 2e-3, 4e-3], vyb = (t, k, hod, f) => `<label>${t} <select data-o="${k}">${hod.map(h => `<option value="${h}"${h == o[k] ? ' selected' : ''}>${f(h)}</option>`).join('')}</select></label>`, cas = t => t < 1e-6 ? cis(t * 1e9, 0) + ' ns' : t < 1e-3 ? cis(t * 1e6, 0) + ' µs' : t < 1 && t < .1 ? cis(t * 1e3, t < .01 && (t * 1e3) % 1 ? 1 : 0) + ' ms' : cis(t, 1) + ' s';
    $('oscovl').innerHTML = [0, 1].map(i => `<label>Kanál ${i + 1} <select data-zv="${i}">${[.001, .002, .005, .01, .02, .05, .1, .2, .5, 1, 2, 5].map(h => `<option value="${h}"${h == o.zv[i] ? ' selected' : ''}>${h < .1 ? h * 1e3 + ' mV' : cis(h, h < 1 ? 1 : 0) + ' V'}/d</option>`).join('')}</select></label>`).join('') + (L.u.autoCas ? '' : vyb('Čas', 'cas', casy, t => cas(t) + '/d')) + vyb('Posun', 'posun', [-4, -3, -2, -1, 0, 1, 2, 3], h => cis(h, 0) + ' d') + `<button type="button" id="vazba" aria-pressed="false">Väzba AC</button>` + ['A', 'B'].map((n, i) => `<label class="siroke">Kurzor ${n}<input type="range" data-kur="${i}" min="0" max="1" step="0.001" value="${L.kur[i]}"></label>`).join('');
    $('oscovl').querySelectorAll('[data-zv]').forEach(s => s.onchange = () => { o.zv[s.dataset.zv] = +s.value; this.prekresli(); });
    $('oscovl').querySelectorAll('[data-o]').forEach(s => s.onchange = () => { o[s.dataset.o] = +s.value; L.prepocitaj(L.u.zdroj.typ != 'ac'); this.prekresli(); });
    $('vazba').onclick = () => { o.ac = !o.ac; if (o.ac) { o.posun = 0; $('oscovl').querySelector('[data-o=posun]').value = 0; } this.prekresli(); };
    $('oscovl').querySelectorAll('[data-kur]').forEach(r => r.oninput = () => { L.kurzor(+r.dataset.kur, +r.value); this.prekresli(); });
  },
  // ---------- stav okolo poľa ----------
  stav() {
    const L = this.L; if (!L) return; if ($('say').innerHTML != L.sprava) { $('say').innerHTML = L.sprava; if (this.uvodna) { const h = $('hlaska'); h.innerHTML = L.sprava; h.classList.add('je'); clearTimeout(this.hl); this.hl = setTimeout(() => h.classList.remove('je'), 6000); } } const src = `img/${L.tvar}.webp`; if ($('who').getAttribute('src') != src) $('who').src = src;
    $('ciele').innerHTML = L.u.ciele.map((c, i) => `<li class="${L.ciele[i] ? 'ok' : ''}">${OBR_SUB(c)}<span class="sr">${L.ciele[i] ? ', splnené' : ', nesplnené'}</span></li>`).join('');
    if (L.hotovo && !this.oslavene) { this.oslavene = true; const id = this.id, H = L.hviezdy; Hra.dokoncil(id, H); setTimeout(() => { if (this.L == L) this.koniec(L, id, H); }, 1100); }
  },
  koniec(L, id, H) {
    const u = L.u, m = u.hlbka || u.lab || parseInt(id), M = MIESTNOSTI[m], zoz = u.hlbka ? M.hlbka : u.lab ? M.lab : M.zaklad, dalsia = zoz.find(z => !Hra.splnena(z));
    dialog({ nadpis: u.nazov + ': hotovo', tvar: 'hura', html: (u.hlbka || u.lab ? '' : `<p class="hv" aria-label="${H} z 3 hviezd">${hviezdy(H)}</p><p class="male">${H == 3 ? 'Bez poškodenia a bez nápovedy.' : [L.znicene ? 'Druhú hviezdu dostaneš bez zničenej súčiastky a omylu.' : '', L.napoveda ? 'Tretiu dostaneš bez nápovedy.' : ''].join(' ')}</p>`) + `<p>${L.sprava}</p><h3>Čo si z toho odnesieš</h3><p>${u.zaver}</p>${u.zaverSvg ? u.zaverSvg() : ''}${L.odhad ? `<p><b>Tvoj odhad:</b> ${OBR_SUB(L.odhad)}. ${L.odhad == u.predpoved[1][u.predpoved[2]] ? 'Vyšiel.' : `V skutočnosti: ${OBR_SUB(u.predpoved[1][u.predpoved[2]])}.`}</p>` : ''}${dalsia ? '' : `<p><b>${Hra.odmena(m, u)}</b></p>`}`, akcie: [...(dalsia ? [{ t: 'Ďalšia: ' + ULOHY[dalsia].nazov, fn: () => this.otvor(dalsia), hlavna: 1 }] : []), { t: 'Späť do budovy', fn: () => this.zavri(), hlavna: !dalsia }, { t: 'Ostať pri stole', fn: () => {} }], zavri: false });
  },
  prekresli() {
    const L = this.L; if (!L) return; this.stav(); Navod.stol(); if (L.u.scena) return this.zmesti();
    this.kresliPole(); $('lcd').textContent = L.displej(); $('poistka').hidden = L.poistka;
    for (const [i, m] of [['mV', 'V'], ['mA', 'mA'], ['m10', 'A']]) $(i).setAttribute('aria-pressed', L.rezim == m);
    $('vypinac').setAttribute('aria-pressed', L.on); $('vypinac').textContent = L.on ? 'Zdroj zapnutý' : 'Zapnúť zdroj';
    if ($('unap')) $('unap').textContent = cis(L.zdroj) + ' V'; if ($('ukmit')) $('ukmit').textContent = L.f < 1e3 ? cis(L.f, 0) + ' Hz' : cis(L.f / 1e3, 2) + ' kHz';
    document.querySelectorAll('#zasobnik button, #nastroje button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.n == this.nastroj); if (b.classList.contains('diel')) b.disabled = L.zostava(b.dataset.n) < 1; });
    $('krokspat').disabled = !L.historia.length; if (L.u.autoCas) L.osc.cas = L.u.autoCas(L); if (L.u.osc) this.kresliOsc(); this.kresliVach();
    for (const p of L.u.par || []) { const o = $('par_' + p.k); if (o) o.textContent = `${cis(L.par[p.k], p.kroky ? (Math.min(...p.kroky) >= 1 ? 0 : 2) : p.log ? (L.par[p.k] < 10 ? 2 : 0) : p.krok >= 1 ? 0 : 1)} ${p.jedn}`; }
    document.querySelectorAll('[data-par]').forEach(b => b.setAttribute('aria-pressed', L.par[b.dataset.par] == b.dataset.h)); [...$('dosky').children].forEach((b, i) => b.setAttribute('aria-pressed', L.st.i == i));
    if ($('naramok')) { $('naramok').setAttribute('aria-pressed', Lavica.naramok); $('naramok').textContent = Lavica.naramok ? 'Náramok nasadený' : 'Nasadiť uzemňovací náramok'; }
    $('panel').hidden = !L.u.panel; if (L.u.panel) $('panel').innerHTML = L.u.panel(L);
    const s = L.st.stlpce; $('stlpce').hidden = !L.u.stlpce; if (L.u.stlpce) $('stlpce').innerHTML = [['Signál 200 Hz', s?.[0], .9, 1], ['Pískanie 20 kHz', s?.[1], .1, 0]].map(([t, v, h, viac]) => `<div><span>${t}: <b>${v == null ? '–' : cis(v * 100, 0) + ' %'}</b> (${viac ? 'aspoň 90' : 'najviac 10'} %)</span><div class="stl"><i style="width:${(v || 0) * 100}%"></i><u style="left:${h * 100}%"></u></div></div>`).join('');
    if (!this.tah) this.zmesti();
  },
  // ---------- nepájivé pole ----------
  ikona(k) { const d = this.L.def(k); if (d.piny) return `<svg viewBox="-34 -16 68 32" aria-hidden="true">${/oz|cip/.test(d.druh) ? '<path d="M-18 -14v28M-6 -14v28M6 -14v28M18 -14v28" stroke="#8b9099" stroke-width="4"/><rect x="-27" y="-9" width="54" height="18" rx="2" fill="#1b1b1b"/>' : `<path d="M-12 0v16M0 0v16M12 0v16" stroke="#8b9099" stroke-width="4"/><path d="M-20 4V-6Q0 -22 20 -6V4z" fill="${{ fet: '#2c4a38', tyristor: '#6b3a2a' }[d.druh] || '#1b1b1b'}" stroke="#10141d" stroke-width="2"/>`}</svg>`; return `<svg viewBox="-34 -16 68 32" aria-hidden="true"><path d="M-34 0H34" stroke="#7d828c" stroke-width="4"/>${this.telo(d, k, true)}</svg>`; },
  telo(d, k, ik) { // telo dielu nakreslené vodorovne okolo počiatku, prvý vývod vľavo
    const c = 'stroke="#10141d" stroke-width="2"';
    switch (d.druh) {
      case 'w': return '<path d="M-34 0H34" stroke="#2f7d4f" stroke-width="7" stroke-linecap="round"/>';
      case 'R': { const e = Math.floor(Math.log10(d.r)) - 1, z = Math.round(d.r / 10 ** e); return `<rect x="-23" y="-9" width="46" height="18" rx="7" fill="#e3c594" ${c}/>` + [Math.floor(z / 10), z % 10, e, -1].map((q, i) => `<rect x="${[-16, -8, 0, 12][i]}" y="-8" width="5" height="16" fill="${q < 0 ? '#c9a227' : PRUZKY[q]}"/>`).join(''); }
      case 'RX': return `<rect x="-23" y="-9" width="46" height="18" rx="7" fill="#c9cdd6" ${c}/><text y="5" text-anchor="middle" font-size="14" font-weight="800">?</text>`;
      case 'zat': return `<rect x="-25" y="-12" width="50" height="24" rx="3" fill="#7fa88e" ${c}/><path d="M-17 -7v14M-9 -7v14M-1 -7v14M7 -7v14M15 -7v14" stroke="#2c4a38" stroke-width="2"/>`;
      case 'C': return `<ellipse rx="16" ry="12" fill="#e07b1a" ${c}/>`;
      case 'elko': return `<rect x="-22" y="-14" width="44" height="28" rx="6" fill="#22548f" ${c}/><rect x="10" y="-13" width="9" height="26" fill="#dfe5ea"/><path d="M12 -5h5M12 5h5" stroke="#10141d" stroke-width="2"/><path d="M-17 0h8M-13 -4v8" stroke="#fff" stroke-width="2"/>`;
      case 'LED': return `<circle r="13" fill="#c96a62" ${c}/><path d="M9 -10V10" stroke="#10141d" stroke-width="3"/>`;
      case 'dioda': return `<rect x="-20" y="-9" width="40" height="18" rx="3" fill="${d.is > 1e-10 && k == 'Sch' ? '#3d4250' : '#1b1b1b'}" ${c}/><rect x="9" y="-9" width="6" height="18" fill="#dfe5ea"/>${/^[AB]$|^D\d$/.test(k) ? `<text x="-5" y="5" text-anchor="middle" font-size="13" font-weight="800" fill="#fff">${k.slice(-1)}</text>` : ''}`;
      case 'zener': return `<rect x="-20" y="-9" width="40" height="18" rx="7" fill="#d9743f" ${c}/><rect x="8" y="-9" width="6" height="18" fill="#10141d"/>`;
      case 'AM': return `<rect x="-26" y="-14" width="52" height="28" rx="4" fill="#fff" ${c}/>${ik ? '<text y="6" text-anchor="middle" font-size="17" font-weight="800">A</text>' : ''}`;
      case 'FD': return `<rect x="-20" y="-10" width="40" height="20" rx="4" fill="#5b6fa8" ${c}/><rect x="9" y="-10" width="6" height="20" fill="#dfe5ea"/><path d="M-12 -22l6 8m-6 0h6v-6M0 -22l6 8m-6 0h6v-6" stroke="#e08a1e" stroke-width="2.5" fill="none"/>`;
      case 'IZ': return `<rect x="-24" y="-13" width="48" height="26" rx="13" fill="#e7dcf2" ${c}/><path d="M-14 0H10M4 -6l8 6l-8 6" fill="none" stroke="#10141d" stroke-width="3"/>`;
      case 'rele': return `<rect x="-27" y="-15" width="54" height="30" rx="3" fill="#3465b0" ${c}/><path d="M-18 4q4 -14 8 0q4 -14 8 0q4 -14 8 0q4 -14 8 0" fill="none" stroke="#fff" stroke-width="2.5"/>`;
      case 'spinac': return `<rect x="-22" y="-13" width="44" height="26" rx="4" fill="#1b1b1b" ${c}/><path d="M-16 4H-6L8 -6M8 4H16" stroke="#fff" stroke-width="2.5" fill="none"/>`;
    }
  },
  kresliPole() {
    const L = this.L, u = L.u, sv = L.svorky(); let o = '<rect x="4" y="4" width="664" height="336" rx="10" fill="#f8f6ee" stroke="#10141d" stroke-width="3"/><rect x="34" y="16" width="604" height="24" fill="#f6d9d5"/><rect x="34" y="40" width="604" height="24" fill="#d5e1f3"/><rect x="34" y="198" width="604" height="18" fill="#dcd8c8"/><g class="kol"><text x="12" y="34" fill="#a3211a">+</text><text x="12" y="58" fill="#22345f">−</text></g>';
    for (let c = 5; c <= 25; c += 5) o += `<text x="${24 + c * 24}" y="84" class="cisl">${c}</text>`;
    for (const v of sv) { const x = (2 + 6 * (v.n[1] - 1)) * 24 + 24; o += `<rect x="${x - 18}" y="348" width="132" height="46" rx="6" fill="#e7dcf2" stroke="#10141d" stroke-width="2"/><text x="${x + 48}" y="389" class="sv">${v.txt}</text>`; }
    for (const h of DIERKY) if (L.maDierku(h)) o += `<rect x="${h.x - 4.5}" y="${h.y - 4.5}" width="9" height="9" rx="2" fill="#3a3f4a"/>`;
    if (this.prva) o += this.vyzn(this.prva.n);
    for (const p of L.P) {
      if (p.def.piny) { o += this.viacpol(p); continue; }
      const a = p.h1, b = p.h2, mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, g = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI, d = p.def, zvislo = Math.abs(Math.abs(g) - 90) < 45; o += `<g data-p="${p.id}" class="d">`; if (p.skrat) o += `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#ff3b28" stroke-width="26" stroke-linecap="round" opacity=".45"/>`;
      if (d.druh == 'w') o += `<path d="M${a.x} ${a.y}Q${mx + 14} ${my - 12} ${b.x} ${b.y}" stroke="#10141d" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M${a.x} ${a.y}Q${mx + 14} ${my - 12} ${b.x} ${b.y}" stroke="${['#2f7d4f', '#c8322b', '#3465b0', '#d98a17', '#7b3fa0'][p.id % 5]}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
      else {
        o += `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#6d727c" stroke-width="4"/>`; const zt = L.u.zivy && L.v && this.zivy() && !pokojne() ? Math.min(L.v.T, (performance.now() - this.zaznam) / 1000) : null, I = zt != null && L.E.has(p) ? L.v.i(L.E.get(p), zt) : L.I(p);
        if (d.druh == 'LED' && I > 3e-4) { const k = Math.min(1, I / .015); o += `<circle cx="${mx}" cy="${my}" r="${17 + 22 * k}" fill="#ff5a48" opacity="${.15 + .4 * k}"/>`; }
        o += `<g transform="translate(${mx} ${my}) rotate(${d.druh == 'AM' ? 0 : g})"${p.zly ? ' style="filter:brightness(.35) saturate(.3)"' : ''}>${this.telo(d, p.k)}</g>`;
        if (d.druh == 'LED' && I > 3e-4 && !p.zly) o += `<circle cx="${mx}" cy="${my}" r="9" fill="#ff4a38"/>`;
        const t = d.druh == 'AM' ? (L.on ? Lavica.prud(I) : 'A') : { R: d.nazov, C: d.nazov, elko: d.nazov, zat: d.nazov.replace('Záťaž ', '').replace(' (10 kΩ)', ''), zener: '5,1 V', IZ: '1 mA', FD: 'fotodióda', dioda: /^(Si|Drs)$/.test(p.k) ? '' : p.k == 'Sch' ? 'Schottky' : '' }[d.druh] || '';
        if (d.druh == 'AM') o += `<text x="${mx}" y="${my + 5}" class="amp">${t}</text>`; else if (t) o += zvislo ? `<text x="${mx + 17}" y="${my + 5}" class="pop2">${t}</text>` : `<text x="${mx}" y="${my - 17}" text-anchor="middle" class="pop2">${t}</text>`;
        if (d.pol && d.druh != 'elko') o += `<text x="${a.x + (zvislo ? -13 : 0)}" y="${a.y + (zvislo ? 5 : -9)}" text-anchor="middle" class="plus">+</text>`;
        if (p.zly) o += `<path d="M${mx - 12} ${my - 12}l24 24m0 -24l-24 24" stroke="#c8322b" stroke-width="5"/>`;
      } o += '</g>';
    }
    for (const k of ['1', '2', 'b', 'r']) if (k > '2' ? u.zdroj.typ != 'ac' : u.osc) { const q = this.poz[k], s = SOND[k]; o += `<g data-k="${k}" class="hrot"><path d="M${q.x} ${q.y}l10 -22" stroke="#8b9099" stroke-width="4"/><path d="M${q.x + 9} ${q.y - 20}l19 -42" stroke="#10141d" stroke-width="17" stroke-linecap="round"/><path d="M${q.x + 9} ${q.y - 20}l19 -42" stroke="${s.f}" stroke-width="13" stroke-linecap="round"/><text x="${q.x + 20}" y="${q.y - 38}" class="hz" style="font-size:${s.z.length > 1 ? 7 : 14}px">${s.z}</text><circle cx="${q.x + 18}" cy="${q.y - 40}" r="26" fill="transparent"/></g>`; }
    $('bb').innerHTML = o + Navod.kruzok() + '<g id="hl"></g><g id="kruh" pointer-events="none"></g>'; this.kresliKruh();
  },
  kresliKruh() { const k = $('kruh'); if (k) k.innerHTML = this.kz && $('bb').matches(':focus-visible') ? `<circle cx="${this.kz.x}" cy="${this.kz.y}" r="11" fill="none" stroke="#a3211a" stroke-width="3.5"/>` : ''; },
  viacpol(p) { // tranzistor alebo integrovaný obvod
    const h = p.hs, d = p.def, x = Math.min(...h.map(q => q.x)), zly = p.zly ? ' style="filter:brightness(.4) saturate(.3)"' : ''; let o = `<g data-p="${p.id}" class="d">`;
    const pol = h.length / 2, sir = (pol - 1) * 24;
    if (/oz|cip/.test(d.druh)) { o += h.map((q, i) => `<path d="M${q.x} ${q.y}V${i < pol ? 224 : 192}" stroke="#8b9099" stroke-width="6"/>`).join('') + `<rect x="${x - 12}" y="188" width="${sir + 24}" height="40" rx="3" fill="#1b1b1b" stroke="#10141d" stroke-width="2"/><path d="M${x - 12} 202a6 6 0 0 1 0 12" fill="#6d727c"/><text x="${x + sir / 2}" y="213" class="tel">${d.napis || 'TL082'}</text>` + h.map((q, i) => `<text x="${q.x}" y="${i < pol ? 225 : 199}" class="cip">${i + 1}</text>`).join(''); }
    else { const y = h[0].y, nm = d.napis ? d.napis : p.k == 'NPN' ? 'NPN' : p.k == 'PNP' ? 'PNP' : p.k == 'MD' ? 'ochud.' : p.k == 'NMOS' ? 'N-MOS' : p.k == 'PMOS' ? 'P-MOS' : 'β ' + d.bf; o += h.map(q => `<path d="M${q.x} ${y}v-14" stroke="#8b9099" stroke-width="5"/>`).join('') + `<path d="M${x - 13} ${y - 10}V${y - 28}Q${x + 24} ${y - 52} ${x + 61} ${y - 28}V${y - 10}z" fill="${{ fet: '#2c4a38', tyristor: '#6b3a2a' }[d.druh] || '#1b1b1b'}" stroke="#10141d" stroke-width="2"${zly}/><text x="${x + 24}" y="${y - 28}" class="tel">${nm}</text>` + h.map((q, i) => `<text x="${q.x}" y="${y - 14}" class="vyv">${d.popis?.[i] || d.piny[i].toUpperCase()}</text>`).join(''); if (p.zly) o += `<path d="M${x + 10} ${y - 42}l28 28m0 -28l-28 28" stroke="#c8322b" stroke-width="5"/>`; }
    return o + '</g>';
  },
  vyzn(n) { return DIERKY.filter(h => h.n == n && (h.r > 1)).map(h => `<rect x="${h.x - 9}" y="${h.y - 9}" width="18" height="18" rx="4" fill="none" stroke="#e08a1e" stroke-width="3" pointer-events="none"/>`).join('') || `<rect x="36" y="${n == '+' ? 17 : 41}" width="600" height="22" fill="none" stroke="#e08a1e" stroke-width="3" pointer-events="none"/>`; },
  blizko(x, y, max = 14) { let b = null; for (const h of DIERKY) { if (!this.L.maDierku(h)) continue; const d = Math.hypot(h.x - x, h.y - y); if (d < max) { max = d; b = h; } } return b; },
  bodSvg(e) { return new DOMPoint(e.clientX, e.clientY).matrixTransform($('bb').getScreenCTM().inverse()); },
  poloz(k, h) { const L = this.L, q = this.poz[k]; q.h = h; if (h) { q.x = h.x; q.y = h.y; } k > '2' ? L.hrotNa(k, h) : L.kanalNa(k, h); if (h && L.on && L.u.meranie && (k < '3' || (L.hrot.r && L.hrot.b))) L.u.meranie(L); },
  naDierku(h, idDielu) {
    const L = this.L, n = this.nastroj; if (!n) return;
    if (n == 'x' || n == 'o') { const id = idDielu ?? L.P.find(p => p.hs.includes(h))?.id; if (id) n == 'x' ? L.odober(id) : L.otoc(id); }
    else if (SOND[n]) { if (h) this.poloz(n, h); }
    else if (h && L.def(n).piny) { L.pridaj(n, h); if (L.zostava(n) < 1) this.nastroj = 'w'; }
    else if (h) { if (L.obsadena(h)) { L.povedz('Táto dierka je už obsadená. V stĺpci je päť spojených dierok, použi inú.', 'pohov'); } else if (!this.prva) this.prva = h; else { if (h != this.prva) L.pridaj(n, this.prva, h); this.prva = null; if (L.zostava(n) < 1) this.nastroj = 'w'; } }
    this.prekresli();
  },
  opis(h) { const n = h.n; return n == '+' ? 'koľajnica plus' : n == '-' ? 'koľajnica mínus' : n[0] == '~' ? 'svorka ' + this.L.svorky().find(s => s.n == n).txt : `stĺpec ${h.c}, ${n[0] == 't' ? 'horná' : 'dolná'} polovica`; },
  // ---------- osciloskop ----------
  kresliOsc() {
    const L = this.L, o = L.osc, W = 500, H = 320, T = L.okno(), Y = (v, k = 1) => H / 2 - (v / o.zv[k - 1] + o.posun) * 40; let s = '<rect width="500" height="320" fill="#0b1a14"/>';
    for (let i = 1; i < 10; i++) s += `<path d="M${i * 50} 0V320" stroke="#24483a"/>`; for (let i = 1; i < 8; i++) s += `<path d="M0 ${i * 40}H500" stroke="${i == 4 ? '#3c7560' : '#24483a'}"/>`;
    const y0 = Y(0); s += `<text x="4" y="${Math.max(12, Math.min(316, y0 - 4))}" fill="#9fd9bd" font-size="13">0 V</text>`;
    const sir = this.zivy() && !pokojne() ? Math.min(1, (performance.now() - this.zaznam) / 1000 / T) : 1; this.str = {};
    for (const k of [1, 2]) if (L.kanal[k] && L.v?.casovy) { let sum = 0, n = 0; const q = []; for (let i = 0; i <= 500 * sir; i++) { const v = L.stopa(k, i / 500 * T); if (v == null) break; q.push(v); sum += v; n++; } const str = o.ac ? sum / n : 0; this.str[k] = str; s += `<path d="M${q.map((v, i) => i + ' ' + Math.max(-9, Math.min(329, Y(v - str, k))).toFixed(1)).join('L')}" fill="none" stroke="${k == 1 ? '#ffd23f' : '#5fd4ee'}" stroke-width="2.6"/>`; }
    if (L.u.predloha) s += `<path d="M${Array.from({ length: 251 }, (_, i) => i * 2 + ' ' + Math.max(-9, Math.min(329, Y(L.u.predloha(L, i / 250 * T), 2))).toFixed(1)).join('L')}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="7 5"/>`;
    ['A', 'B'].forEach((n, i) => { const x = L.kur[i] * W; s += `<path d="M${x} 0V320" stroke="#fff" stroke-width="1.6" stroke-dasharray="${i ? '3 5' : '9 4'}"/><text x="${Math.min(486, x + 4)}" y="14" fill="#fff" font-size="14" font-weight="700">${n}</text>`; const c = L.citaj(i); for (const k of [1, 2]) if (c[k] != null && sir >= L.kur[i]) s += `<circle cx="${x}" cy="${Math.max(3, Math.min(317, Y(c[k] - (this.str[k] || 0), k)))}" r="4.5" fill="${k == 1 ? '#ffd23f' : '#5fd4ee'}" stroke="#fff"/>`; });
    if (!L.on) s += '<text x="250" y="150" fill="#9fd9bd" text-anchor="middle" font-size="18">zdroj je vypnutý</text>'; else if (!L.kanal[1] && !L.kanal[2]) s += '<text x="250" y="150" fill="#9fd9bd" text-anchor="middle" font-size="18">pripoj kanál 1 alebo 2 na pole</text>';
    $('obr').innerHTML = s; const a = L.citaj(0), b = L.citaj(1), t = x => x && Math.abs(x) < 1e-6 ? cis(x * 1e9, 1) + ' ns' : Math.abs(x) < 1e-3 ? cis(x * 1e6, Math.abs(x) < 1e-4 ? 2 : 0) + ' µs' : Math.abs(x) < .1 ? cis(x * 1e3, 2) + ' ms' : cis(x, 2) + ' s', v = x => x == null ? '–' : Math.abs(x) < .1 && L.u.zdroj.typ == 'gen' ? cis(x * 1e3, 2) + ' mV' : cis(x, 2) + ' V', d = (x, y) => x == null || y == null ? '–' : v(y - x);
    $('odcit').innerHTML = `<tr><th></th><th>čas</th><th>kanál 1</th><th>kanál 2</th></tr><tr><th>A</th><td>${t(a.t)}</td><td>${v(a[1])}</td><td>${v(a[2])}</td></tr><tr><th>B</th><td>${t(b.t)}</td><td>${v(b[1])}</td><td>${v(b[2])}</td></tr><tr><th>B − A</th><td>${t(b.t - a.t)}</td><td>${d(a[1], b[1])}</td><td>${d(a[2], b[2])}</td></tr>`;
    $('vazba').setAttribute('aria-pressed', o.ac); $('oscovl').querySelectorAll('[data-kur]').forEach((r, i) => { if (document.activeElement != r) r.value = L.kur[i]; r.setAttribute('aria-valuetext', `${t([a, b][i].t)}, kanál 1 ${v([a, b][i][1])}, kanál 2 ${v([a, b][i][2])}`); });
    if (sir < 1 && L.on) { cancelAnimationFrame(this.raf); this.raf = requestAnimationFrame(() => { if (this.L != L) return; this.kresliOsc(); if (L.u.zivy && !this.tah) this.kresliPole(); }); }
  },
  zivy() { const L = this.L; return (L.u.zdroj.typ == 'skok' && L.u.zdroj.T > 1) || (L.u.zivy && L.okno() >= 1); }, // záznam sa kreslí v skutočnom čase
  kresliVach() {
    const L = this.L, V = L.u.vach; $('vach').hidden = !V; if (!V) return; const B = L.st.body, body = V.kusy.flatMap(k => Object.values(B[k]).map(b => [b.U, b.I * 1e3, V.kusy.length > 1 ? L.def(k).nazov.replace('Dióda ', '').replace(' dióda', '') : ''])).sort((a, b) => a[0] - b[0]), xm = V.kusy[0] == 'RX' ? 10 : V.kusy[0] == 'Drs' ? 1 : .8, ym = V.kusy[0] == 'Drs' ? 110 : 13;
    const riad = V.body || Object.keys(B.RX || {}).map(Number).sort((a, b) => a - b);
    $('vach').innerHTML = `<div><table><tr><th>Prúd</th>${V.kusy.map(k => `<th>${L.def(k).nazov}</th>`).join('')}</tr>${riad.length ? riad.map(i => `<tr><th>${V.body ? cis(i * 1e3, i < 1e-4 ? 2 : i < 1e-3 ? 1 : 0) + ' mA' : ''}</th>${V.kusy.map(k => { const b = B[k][i]; return `<td>${b ? `${Lavica.prud(b.I)}<br>${b.U < 1 ? cis(b.U * 1e3, 1) + ' mV' : cis(b.U) + ' V'}` : '–'}</td>`; }).join('')}</tr>`).join('') : '<tr><td colspan="2">Zatiaľ bez merania</td></tr>'}</table></div>` + OBR.graf([], { x: [0, xm], y: [0, ym], osi: V.kusy[0] == 'RX' ? ['U_R (V)', 'I_R (mA)'] : ['U_D (V)', 'I_D (mA)'], body: body.map((b, i) => [b[0], b[1], b[1] > ym * .5 ? b[2] : '']) });
  }
};
const hviezdy = n => [1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="hviezda${i <= n ? ' plna' : ''}" aria-hidden="true"><path d="M12 2l3 6.6 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.200l1.5-7L2 9.400l7-.8z"/></svg>`).join('');
const tlac = (t, fn, trieda) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = t; b.onclick = fn; if (trieda) b.className = trieda; return b; };

(() => { // ovládanie, pripojí sa raz
  if (!globalThis.document) return; const S = Stol, bb = $('bb');
  bb.onpointerdown = e => { S.potiahnute = false; const k = e.target.closest('[data-k]'); if (!k || S.nastroj && !SOND[S.nastroj] && S.prva) return; const p = S.bodSvg(e), q = S.poz[k.dataset.k]; S.tah = { k: k.dataset.k, dx: p.x - q.x, dy: p.y - q.y, x: e.clientX, y: e.clientY }; bb.setPointerCapture(e.pointerId); e.preventDefault(); };
  bb.onpointermove = e => {
    if (!S.L) return; const p = S.bodSvg(e), t = S.tah;
    if (!t) { if (e.pointerType != 'mouse' || !$('hl')) return; const h = S.blizko(p.x, p.y); const nohy = h && S.nastroj && !SOND[S.nastroj] && S.nastroj != 'x' && S.nastroj != 'o' && S.L.def(S.nastroj).piny ? S.L.nohy(S.nastroj, h) : null; $('hl').innerHTML = nohy ? nohy.map(q => `<rect x="${q.x - 9}" y="${q.y - 9}" width="18" height="18" rx="4" fill="none" stroke="#22345f" stroke-width="3" pointer-events="none"/>`).join('') : h ? S.vyzn(h.n) : ''; return; }
    if (!S.potiahnute && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 5) return; S.potiahnute = true; const q = S.poz[t.k]; q.x = Math.max(2, Math.min(664, p.x - t.dx)); q.y = Math.max(8, Math.min(424, p.y - t.dy)); const h = S.blizko(q.x, q.y); if (h != q.h) { q.h = h; if (S.L.v && !S.L.v.casovy && t.k > '2') S.L.hrotNa(t.k, S.L.rezim == 'V' ? h : null); S.prekresli(); } else S.kresliPole(); if (h) $('hl').innerHTML = S.vyzn(h.n);
  };
  bb.onpointerup = bb.onpointercancel = () => { const t = S.tah; S.tah = null; if (t && S.potiahnute) { const q = S.poz[t.k]; S.poloz(t.k, S.blizko(q.x, q.y)); S.prekresli(); } };
  bb.onclick = e => { if (S.potiahnute) { S.potiahnute = false; return; } const p = S.bodSvg(e), k = e.target.closest('[data-k]'); if (k && !S.prva && !(SOND[S.nastroj])) { S.nastroj = k.dataset.k; S.L.povedz(`${SOND[S.nastroj].n} je vybraný. Klikni na dierku, kam ho chceš položiť, alebo ho potiahni.`, 'meria'); return S.prekresli(); } S.naDierku(S.blizko(p.x, p.y), +e.target.closest('[data-p]')?.dataset.p || null); };
  bb.onfocus = bb.onblur = () => S.L && S.kresliKruh();
  bb.onkeydown = e => {
    const h = S.kz, sm = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (sm) { e.preventDefault(); let n = null, naj = 1 / 0; for (const d of DIERKY) { if (!S.L.maDierku(d)) continue; const dc = (d.c - h.c) * sm[0], dr = (d.r - h.r) * sm[1]; if (sm[0] ? d.r == h.r && dc > 0 : dr > 0) { const q = sm[0] ? dc : dr * 100 + Math.abs(d.c - h.c); if (q < naj) { naj = q; n = d; } } } if (n) S.kz = n; }
    else if (e.key == 'Enter' || e.key == ' ') { e.preventDefault(); S.naDierku(h); } else if (e.key == 'Delete') { const p = S.L.P.find(p => p.hs.includes(h)); if (p) S.L.odober(p.id); S.prekresli(); } else return;
    const d = S.L.P.find(p => p.hs.includes(S.kz)); $('cita').textContent = S.opis(S.kz) + (d ? ', ' + d.def.nazov.replace(/_/g, ' ') + (d.def.piny ? ', vývod ' + (/oz|cip/.test(d.def.druh) ? d.hs.indexOf(S.kz) + 1 : (d.def.popis || d.def.piny)[d.hs.indexOf(S.kz)].toUpperCase()) : '') : ''); S.kresliPole();
  };
  $('vypinac').onclick = () => { S.zaznam = performance.now(); S.prva = null; S.L.on ? S.L.vypni() : S.L.zapni(); S.prekresli(); };
  $('krokspat').onclick = () => { S.L.spat(); S.prva = null; S.prekresli(); };
  $('znova').onclick = () => S.otvor(S.id, true);
  for (const [i, m] of [['mV', 'V'], ['mA', 'mA'], ['m10', 'A']]) $(i).onclick = () => { S.L.nastavRezim(m); S.prekresli(); };
  $('poistka').onclick = () => { S.L.rezim = 'V'; S.L.vymenPoistku(); S.L.povedz('Nová poistka je na mieste. Prístroj som prepol na meranie napätia.', 'pohov'); S.prekresli(); };
  $('odist').onclick = () => S.zavri(); $('ovladanie').onclick = () => Sprievod.pre(S.L.u, null, true); addEventListener('resize', () => { if (!S.L) return; if (!S.L.u.scena && !S.uzka() && !PRISTROJE.test($('stol').dataset.ukaz)) S.karta(S.hlavna()); S.zmesti(); });
  $('ucivo').onclick = () => { const u = S.L.u.ucivo; dialog({ nadpis: S.L.u.nazov, html: u.svg() + u.html + `<p class="male">Prednáška ${u.p}</p>`, tvar: 'laptop' }); };
  $('napoveda').onclick = () => { const L = S.L, n = L.u.napoveda; const dalej = i => { L.napoveda = Math.max(L.napoveda, i + 1); dialog({ nadpis: `Nápoveda ${i + 1} z 3`, html: `<p>${n[i]}</p>`, tvar: 'napad', akcie: i < 2 ? [{ t: 'Potrebujem viac', fn: () => dalej(i + 1) }] : [] }); };
    if (L.napoveda || L.u.hlbka || L.u.lab) return dalej(Math.max(0, L.napoveda - 1)); dialog({ nadpis: 'Nápoveda', html: '<p>S nápovedou prídeš v tomto pokuse o jednu hviezdu. Úlohu si však môžeš kedykoľvek zopakovať.</p>', tvar: 'pohov', akcie: [{ t: 'Ukáž nápovedu', fn: () => dalej(0), hlavna: 1 }] }); };
  const ob = $('obr'); let kt = null; const ks = e => { const r = ob.getBoundingClientRect(), x = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); if (kt == null) kt = Math.abs(S.L.kur[0] - x) < Math.abs(S.L.kur[1] - x) ? 0 : 1; S.L.kurzor(kt, x); S.prekresli(); };
  ob.onpointerdown = e => { kt = null; ob.setPointerCapture(e.pointerId); ks(e); }; ob.onpointermove = e => { if (kt != null && e.buttons) ks(e); }; ob.onpointerup = ob.onpointercancel = () => kt = null;
})();
