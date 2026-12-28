// Postup, dialógy, testy pri tabuli a spustenie hry
const KLUC = 'prahove-napatie';
const Hra = {
  stav: { v: 1, postava: null, hv: {}, test: {}, ine: {}, videne: {}, hudba: true }, vsetko: new URLSearchParams(location.search).has('vsetko'),
  nacitaj() { try { const s = JSON.parse(localStorage.getItem(KLUC)); if (s && s.v == 1) for (const k of ['hv', 'test', 'ine', 'videne']) if (s[k] && typeof s[k] == 'object') this.stav[k] = s[k]; if (/^student(ka)?$/.test(s?.postava)) this.stav.postava = s.postava; if (typeof s?.hudba == 'boolean') this.stav.hudba = s.hudba; } catch { /* poškodené alebo zakázané úložisko: hrá sa bez uloženia */ } },
  uloz() { try { localStorage.setItem(KLUC, JSON.stringify(this.stav)); } catch { /* postup vydrží do zatvorenia stránky */ } },
  splnena(id) { return !!(this.stav.hv[id] || this.stav.ine[id]); },
  znak(id) { return this.stav.hv[id] ? '★'.repeat(this.stav.hv[id]) : this.stav.ine[id] ? '✓' : ''; },
  zakladHotovy(m) { return !!MIESTNOSTI[m]?.zaklad.every(u => this.stav.hv[u]); },
  otvorene() { if (this.vsetko) return HOTOVE; let n = 1; while (n < HOTOVE && this.zakladHotovy(n)) n++; return n; },
  dokoncil(id, H) { const u = ULOHY[id]; if (u.hlbka || u.lab) this.stav.ine[id] = 1; else this.stav.hv[id] = Math.max(this.stav.hv[id] || 0, H); this.uloz(); },
  odmena(m, u) { return u.navod ? 'Teraz sa môžeš pustiť do úloh v laboratóriách.' : u.hlbka ? (this.majster() ? 'Všetky výskumné kúty sú vyriešené. Získavaš titul Kremíkový majster!' : 'Získavaš odznak Výskumník za túto miestnosť.') : u.lab ? 'Získavaš odznak Laborant za túto miestnosť.' : m < HOTOVE ? `Miestnosť svieti a dvere do miestnosti ${m + 1} sú otvorené. Otvoril sa aj výskumný kút.` : 'Celá budova svieti! Ak chceš ísť viac do hĺbky, čakajú ťa výskumné kúty.'; },
  majster() { return MIESTNOSTI.slice(1).every(M => M.hlbka.every(u => this.splnena(u))); },
  popisStanovista(m, k) { return { stol: 'Sadnúť k pracovnému stolu (E)', test: 'Skúsiť test pri tabuli (E)', lab: 'Laboratórne cvičenie (E)', hlbka: this.zakladHotovy(m) || this.vsetko ? 'Výskumný kút (E)' : 'Výskumný kút je zamknutý (E)' }[k]; },
  stanoviste(m, k) {
    if (Navod.bezi && m == 1 && k == 'stol') return Stol.otvor('0.1');
    if (k == 'test') return this.testStart(m); if (k == 'hlbka' && !this.zakladHotovy(m) && !this.vsetko) return dialog({ nadpis: 'Výskumný kút', html: '<p>Otvorí sa, keď splníš všetky úlohy pri pracovnom stole. Čakajú tu záhady pre tých, čo chcú ísť viac do hĺbky.</p>', tvar: 'pohov' });
    const z = MIESTNOSTI[m][k == 'stol' ? 'zaklad' : k]; Stol.otvor(z.find(u => !this.splnena(u)) || z[0]);
  },
  spatDoBudovy() { Budova.kl = {}; Budova.kk = null; $('mapa').focus(); },
  testStart(m) {
    if (!this.stav.videne.test) { this.stav.videne.test = 1; this.uloz(); return dialog({ nadpis: 'Test pri tabuli', html: '<p>Dostaneš päť otázok a pri každej vyberieš jednu odpoveď. Po každej ti vysvetlím, prečo je to tak.</p><p>Odznak získaš aspoň za štyri správne. Test môžeš opakovať, otázky budú vždy iné.</p>', tvar: 'rad', akcie: [{ t: 'Začať test', fn: () => this.testStart(m), hlavna: 1 }] }); }
    const o = test(m); let ok = 0; const dalej = i => {
    if (i == o.length) { const vs = ok >= NA_ODZNAK; if (vs) { this.stav.test[m] = 1; this.uloz(); } return dialog({ nadpis: `Výsledok: ${ok} z ${o.length}`, html: `<p>${vs ? 'Výborne! Získavaš odznak Test za túto miestnosť.' : 'Odznak dostaneš aspoň za štyri správne odpovede. Otázky budú nabudúce iné.'}</p>`, tvar: vs ? 'hura' : 'rad', akcie: vs ? [] : [{ t: 'Skúsiť znova', fn: () => this.testStart(m), hlavna: 1 }] }); }
    const q = o[i]; dialog({ nadpis: `Otázka ${i + 1} z ${o.length}`, html: (q.svg || '') + `<p>${q.q}</p>`, tvar: 'mysli', akcie: q.o.map(x => ({ t: x, fn: () => { const d = x == q.spravna; ok += d; dialog({ nadpis: d ? 'Správne' : 'Nesprávne', html: `<p>${d ? '' : `Správna odpoveď: <b>${q.spravna}</b>.<br>`}${q.w}</p>${d ? '' : `<p>${q.l}</p>`}`, tvar: d ? 'smiech' : 'smutny', akcie: [{ t: i + 1 < o.length ? 'Ďalšia otázka' : 'Výsledok', fn: () => dalej(i + 1), hlavna: 1 }], zavri: false }); } })) });
  }; dalej(0); },
  postup() {
    const s = this.stav; dialog({ nadpis: 'Tvoj postup', tvar: 'rad', html: `${this.majster() ? '<p><b>Titul: Kremíkový majster</b></p>' : ''}<table class="post"><tr><th>Miestnosť</th><th>Hviezdy</th><th>Test</th><th>Cvičenie</th><th>Výskum</th></tr>${Array.from({ length: HOTOVE }, (_, i) => i + 1).map(m => { const M = MIESTNOSTI[m], p = a => `${a.filter(u => this.splnena(u)).length}/${a.length}`; return `<tr><th>${m}. ${NAZVY[m]}</th><td>${M.zaklad.reduce((a, u) => a + (s.hv[u] || 0), 0)}/${M.zaklad.length * 3}</td><td>${s.test[m] ? 'áno' : '–'}</td><td>${p(M.lab)}</td><td>${p(M.hlbka)}</td></tr>`; }).join('')}</table><p class="male">Postup je uložený len v tomto prehliadači.</p>`,
      akcie: [{ t: 'Zmeniť postavu', fn: () => this.vyber() }, { t: 'Vymazať postup', fn: () => dialog({ nadpis: 'Vymazať celý postup?', html: '<p>Stratíš hviezdy aj odznaky. Vrátiť sa to nedá.</p>', tvar: 'pohov', akcie: [{ t: 'Áno, vymazať', fn: () => { Object.assign(this.stav, { hv: {}, test: {}, ine: {}, videne: {} }); this.uloz(); Object.assign(Budova.ja, { x: 0, y: 60 }); Object.assign(Budova.on, { x: -70, y: 90 }); } }] }) }] });
  },
  presnost() { dialog({ nadpis: 'Ako presná je hra', tvar: 'laptop', html: '<p>Obvody sa naozaj počítajú z Kirchhoffových zákonov a z rovníc súčiastok. Niečo je však zjednodušené:</p><ul class="odr"><li>Rezistory a kondenzátory majú presné hodnoty a rezistory sa neprehrievajú.</li><li>Všetky diódy rovnakého typu sú totožné. V skutočnosti sa kus od kusu líšia.</li><li>Medze zničenia sú zvolené pre hru: LED 30 mA, dióda 3 A, Zenerova dióda 0,5 W.</li><li>Každý zdroj má vnútorný odpor 1 Ω.</li><li>Voltmeter má 10 MΩ, ampérmeter 1 Ω a poistku 0,4 A.</li><li>Tranzistory a operačné zosilňovače majú zjednodušené modely: NPN má β = 200, MOSFET prah 2 V, TL082 rýchlosť prebehu 13 V/µs a výstup do ±13,5 V.</li><li>Hradlo 7400 sa počíta z tranzistorov, 74HC04 má pevné oneskorenie 10 ns, tyristor a triak úbytok 1 V a výstup NE555 je v log. 1 o 1,5 V nižší ako napájanie.</li><li>Teplota sa mení len v úlohách, ktoré ju skúmajú. Inde je 27 °C.</li></ul>' }); },
  vyber() { dialog({ nadpis: 'Prahové napätie', tvar: 'hero', trieda: 'uvod', html: `<p>V budove zhasli laboratóriá. Zapájaj, meraj a zisťuj, prečo obvody fungujú tak, ako fungujú. Pomôžem ti otázkami, zapájať budeš ty.</p><p>Za koho hráš?</p>`, akcie: [['student', 'Študent'], ['studentka', 'Študentka']].map(([k, t]) => ({ t, hlavna: this.stav.postava == k, fn: () => { const prva = !this.stav.postava; this.stav.postava = k; this.uloz(); prva ? Navod.spusti() : $('mapa').focus(); } })), zavri: !!this.stav.postava }); }
};
function dialog({ nadpis, html, tvar = 'mysli', akcie = [], zavri = true, trieda = '' }) {
  const d = $('dlg'); if (d.open) d.close(); d.className = trieda; $('dnadpis').textContent = nadpis; $('dtext').innerHTML = html; $('dobr').src = `img/${tvar}.webp`;
  const von = f => () => { d.close(); f(); }; $('dakcie').replaceChildren(...akcie.map(a => tlac(a.t, von(a.fn), a.hlavna ? 'hlavne' : '')), ...(zavri ? [tlac('Zavrieť', () => d.close())] : []));
  Budova.kl = {}; d.showModal(); zmestiDialog(); d.scrollTop = 0; $('dnadpis').focus();
}
// Okno sa najprv rozšíri, až potom sa zmenší jeho obsah
function zmestiDialog() { const d = $('dlg'), t = d.children[1]; t.style.zoom = ''; d.classList.remove('siroky'); if (d.scrollHeight > d.clientHeight + 1) d.classList.add('siroky'); for (let z = .96; d.scrollHeight > d.clientHeight + 1 && z >= .6; z -= .04) t.style.zoom = z.toFixed(2); }
addEventListener('resize', () => $('dlg').open && zmestiDialog());
$('dlg').addEventListener('cancel', e => { if (!$('dakcie').lastChild || $('dakcie').lastChild.textContent != 'Zavrieť') e.preventDefault(); });
addEventListener('keydown', e => { if (e.key == 'Escape' && !$('dlg').open && !$('sprievod').open && !$('lab').hidden && !e.defaultPrevented) { if (Stol.prva) { Stol.prva = null; Stol.prekresli(); } else if (Stol.L.hotovo || Stol.L.P.every(p => p.pevne)) Stol.zavri(); } });
$('bpostup').onclick = () => Hra.postup(); $('bpresnost').onclick = () => Hra.presnost(); $('bmapy').onclick = () => { location.href = 'mapa.html'; }; $('bnavod').onclick = () => { Hra.stav.videne = {}; Hra.uloz(); Navod.spusti(); }; $('navodvon').onclick = () => Navod.preskoc();
Hra.nacitaj(); Hudba.priprav(); Budova.spusti(); Hra.stav.postava ? $('mapa').focus() : Hra.vyber();
