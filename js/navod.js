// Úvodný tutoriál: chôdza po budove a prvé zapojenie. Krok sa vždy odvodí zo skutočného stavu hry, preto znesie aj iné poradie a krok späť.
ULOHY['0.1'] = {
  nazov: 'Prvé zapojenie', navod: true, zdroj: { typ: 'dc', u: 9 }, zasobnik: ['w', { k: 'R1000', n: 1 }, { k: 'LED', n: 1 }],
  uvod: 'Toto je tvoj pracovný stôl. Rozsvietime na ňom prvú LED. Žltý rámček ti vždy povie, čo ďalej.',
  ciele: ['LED svieti', 'Napätie na LED je odmerané'],
  napoveda: ['Sleduj oranžové krúžky na doske.', 'Prúd musí mať uzavretú cestu z plusu cez rezistor a LED do mínusu.', 'Rezistor z + do stĺpca, LED z toho istého stĺpca do ďalšieho a odtiaľ drôt do −.'],
  zaver: 'Takto funguje každá úloha: <b>zapoj, zapni, odmeraj</b>. Prvú hviezdu máš za splnenie, druhú, keď nič nezničíš, a tretiu bez nápovedy. Omyl opravíš tlačidlom <b>Krok späť</b>, teóriu k úlohe ukáže <b>Vysvetli</b>. V laboratóriu nájdeš aj test, laboratórne cvičenie a výskumný kút.',
  skontroluj(L) { const D = druh(L, 'LED')[0]; if (!D || L.I(D) < 1e-3) return; L.ciel(0, 'LED svieti. Rezistor obmedzuje prúd, bez neho by hneď zhorela. Teraz odmeraj, aké napätie je na LED.'); const u = naPrvku(L, D); if (u != null) L.ciel(1, `Na LED je ${cis(u)} V. Zvyšok z deviatich voltov ostal na rezistore.`, 'hura'); }
};
dopln(); MIESTNOSTI[0] = { zaklad: ['0.1', '1.1'], lab: [], hlbka: [] };

// Čo má hráč urobiť pri stole: i = poradie, text, ciel = tlačidlo na stlačenie, alebo dierka, na ktorú treba kliknúť
function navodStola(L, nastroj, prva) {
  const R = L.P.find(p => p.def.druh == 'R'), D = L.P.find(p => p.def.druh == 'LED'), volna = n => DIERKY.find(h => h.n == n && h.c >= 8 && !L.obsadena(h)) || DIERKY.find(h => h.n == n && !L.obsadena(h));
  const vedla = h => volna('t' + (h.c > 18 ? h.c - 5 : h.c + 5)), zle = i => ({ i, text: 'Toto zapojenie nesedí. Klikni na Začať odznova a skús to ešte raz podľa krúžkov.', ciel: '#znova' });
  const daj = (i, k, vyber, text, a, b) => nastroj != k ? { i, text: vyber, ciel: `[data-n="${k}"]` } : { i, text, dierka: !b || !prva || prva.n == b.n ? a : b };
  if (R?.zly || D?.zly) return zle(1);
  if (!R) return daj(1, 'R1000', 'V zásobníku klikni na rezistor 1 kΩ.', 'Rezistor má dva konce, klikneš preto dvakrát. Najprv do červenej koľajnice +, potom do stĺpca s krúžkom.', volna('+'), volna('t8'));
  const s = R.a == '+' ? R.b : R.b == '+' ? R.a : null, S = s && s != '-' && s != '+' && (R.a == '+' ? R.h2 : R.h1); if (!S) return zle(1);
  if (!D) return daj(2, 'LED', 'Teraz vyber LED.', 'Päť dierok v stĺpci pod sebou je spojených. Prvý klik je plus LED a patrí k rezistoru. Druhý klik daj o kus ďalej.', volna(S.n), vedla(S));
  if (D.b == s && D.a != s) return nastroj != 'o' ? { i: 2, text: 'LED je naopak, plus patrí k rezistoru. Vyber nástroj Otočiť diel.', ciel: '[data-n="o"]' } : { i: 2, text: 'Klikni na LED a otočí sa.', dierka: D.h1 };
  if (D.a != s || D.b == s || D.b == '+') return zle(2);
  if (D.b != '-') return daj(3, 'w', 'Vyber drôt.', 'Obvod ešte nie je uzavretý. Drôtom spoj druhý koniec LED s modrou koľajnicou −.', volna(D.h2.n), volna('-'));
  if (!L.on) return { i: 4, text: 'Zapojenie je hotové. Zapni zdroj a pozri sa na LED.', ciel: '#vypinac' };
  if (L.rezim != 'V') return { i: 5, text: 'Prepni multimeter na meranie napätia.', ciel: '#mV' };
  const r = L.hrot.r && L.uzol(L.hrot.r), b = L.hrot.b && L.uzol(L.hrot.b);
  if (r != D.a) return daj(5, 'r', 'Svieti! Teraz na nej odmeraj napätie. Vyber červený Hrot +.', 'Polož hrot na plus LED, do stĺpca, kde sa stretáva s rezistorom.', volna(S.n));
  if (b != D.b) return daj(6, 'b', 'Ešte druhý hrot. Vyber Hrot COM.', 'Polož ho na druhý koniec LED. Multimeter ukáže rozdiel napätí medzi hrotmi.', volna(D.h2.n));
  return null;
}

const Navod = {
  bezi: false, start: null, dierka: null, kluc: '', KROKOV: 9,
  spusti() { Object.assign(Budova.ja, { x: 0, y: 60 }); Object.assign(Budova.on, { x: -70, y: 90 }); Budova.ciel = null; Budova.cesta = []; this.bezi = true; this.isiel = false; this.kluc = ''; $('mapa').focus(); },
  koniec() { this.bezi = false; this.dierka = null; this.kluc = ''; $('navod').hidden = true; document.body.classList.remove('navod'); document.querySelectorAll('.ukaz').forEach(e => e.classList.remove('ukaz')); },
  preskoc() { const pri = !$('lab').hidden; this.koniec(); pri ? Stol.zavri() : $('mapa').focus(); },
  ukaz(i, text, kde) { const n = $('navod'); if (n.parentNode != kde) { kde.append(n); n.style.left = n.style.top = ''; } n.hidden = false; document.body.classList.add('navod'); $('navodkrok').textContent = `Tutoriál, krok ${i} z ${this.KROKOV}`; const o = `img/${['chodza', 'chodza', 'napad', 'spajkuje', 'spajkuje', 'spajkuje', 'napad', 'meria', 'meria'][i - 1]}.webp`; if ($('navodobr').getAttribute('src') != o) $('navodobr').src = o; if ($('navodtext').innerHTML != text) $('navodtext').innerHTML = text; },
  // Cieľ na mape, na ktorý ukazuje šípka
  mapa() {
    if (!this.bezi) return null; const j = Budova.ja, m = Budova.miestnost(), stol = { x: STREDY[1].x, y: STREDY[1].y - 85 }; if (Math.hypot(j.x, j.y - 60) > 50) this.isiel = true;
    if (!this.isiel) { this.ukaz(1, 'Poprechádzaj sa. Drž šípky alebo klávesy WASD, prípadne klikni na podlahu.', $('hud')); return null; }
    if (m != 1) { this.ukaz(2, 'Choď za šípkou do laboratória 1. Prejdeš cez žlté dvere, červené sú zatiaľ zamknuté.', $('hud')); const d = { x: STREDY[1].x / 2, y: STREDY[1].y / 2 }; return m > 0 ? STREDY[0] : Math.hypot(j.x - d.x, j.y - d.y) < 130 ? stol : d; }
    this.ukaz(3, 'Podíď k pracovnému stolu a klikni na žlté tlačidlo dole, alebo stlač E.', $('hud')); return Budova.kk == '1stol' ? null : stol;
  },
  // Volá sa pri každom prekreslení stola
  stol() {
    this.dierka = null; if (!this.bezi) return; const L = Stol.L; if (!L.u.navod || L.hotovo) return this.koniec();
    const k = navodStola(L, Stol.nastroj, Stol.prva); document.querySelectorAll('.ukaz').forEach(e => e.classList.remove('ukaz')); if (!k) return;
    this.dierka = k.dierka; this.ukaz(3 + k.i, k.text + (k.dierka ? `<span class="sr"> Krúžok: ${Stol.opis(k.dierka)}.</span>` : ''), $('lab')); const e = k.ciel && document.querySelector('#stol ' + k.ciel); e?.classList.add('ukaz');
    const kl = k.i + (k.ciel || k.dierka.id); if (kl != this.kluc) { this.kluc = kl; const karta = e?.closest('[data-karta]')?.dataset.karta; if (karta && Stol.uzka()) Stol.karta(karta); }
    setTimeout(() => this.umiestni(e), 0);
  },
  // Bublina stojí vedľa tlačidla, pri dierke vedľa celej dosky, aby nič nezakryla
  umiestni(e) { const n = $('navod'); if (!this.bezi || n.hidden || n.parentNode != $('lab')) return; const r = (e || $('bb')).getBoundingClientRect(), [x, y] = miestoOkna(r, n.offsetWidth, n.offsetHeight, innerWidth, innerHeight, 10); n.style.left = x + 'px'; n.style.top = y + 'px'; },
  kruzok() { const h = this.dierka; return h ? `<circle id="navodkruh" cx="${h.x}" cy="${h.y}" r="12" fill="#e08a1e55" stroke="#c25a00" stroke-width="4" pointer-events="none"/>` : ''; },
  sipka(g) { const c = this.mapa(); if (!c) return; const y = c.y - 34 - (pokojne() ? 0 : Math.abs(Math.sin(performance.now() / 300)) * 14); g.beginPath(); for (const [a, b] of [[0, 30], [-26, 0], [-10, 0], [-10, -30], [10, -30], [10, 0], [26, 0]]) g.lineTo(c.x + a, y + b); g.closePath(); g.fillStyle = '#e08a1e'; g.fill(); g.lineWidth = 4; g.strokeStyle = '#10141d'; g.stroke(); }
};
