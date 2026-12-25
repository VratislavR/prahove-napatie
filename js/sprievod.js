// Vyskakovacie okná s postavičkou: pri prvej úlohe každého druhu ukážu, čo je na stole a ako sa to používa.
// Poradie určuje poradie okien. plati(u) hovorí, či sa druh v úlohe vyskytuje; krok = [prvok, nadpis, text, obrázok].
const kusy = u => u.zasobnik.map(q => (q.k || q));
const SPRIEVODCA = {
  stol: { plati: u => !u.scena && !u.navod, kroky: [
    ['#uloha', 'Tu je tvoja úloha', 'Prečítaj si, čo treba spraviť. Štvorčeky pod textom sa odškrtnú samy, keď cieľ splníš.', 'napad'],
    ['#diely', 'Zásobník', 'Klikni na súčiastku a potom na dve dierky na doske, do ktorých patria jej konce. Omyl vráti <b>Krok späť</b>.', 'spajkuje'],
    ['#bb', 'Nepájivé pole', 'Päť dierok v stĺpci pod sebou je spojených. Horná a dolná polovica spojené nie sú. Dlhé koľajnice hore sú + a −.', 'spajkuje'],
    ['#zdroj', 'Zdroj', 'Obvod najprv zapoj, až potom zapni zdroj. Pred veľkou zmenou zapojenia ho radšej vypni.', 'mysli'],
    ['#nastroje', 'Nástroje', 'Diel otočíš alebo odoberieš tak, že vyberieš nástroj a klikneš na diel. Hroty multimetra polož na dierky, alebo ich potiahni.', 'meria'],
    ['#pristroj', 'Multimeter', 'Na <b>V</b> meria napätie medzi hrotmi, hroty priložíš k súčiastke. Na <b>mA</b> meria prúd, vtedy musí byť súčasťou cesty prúdu.', 'meria'],
    ['#napoveda', 'Keď nevieš ďalej', '<b>Nápoveda</b> ťa bude stáť jednu hviezdu. <b>Vysvetli</b> ukáže teóriu a <b>Ako na to</b> otvorí znova tieto okná.', 'napad']] },
  scena: { plati: u => u.scena, kroky: [
    ['#scena', 'Pokus bez zapájania', 'Tu nič nezapájaš. Mení sa len to, čo nastavíš posuvníkom alebo tlačidlom, a obrázok hneď ukáže, čo sa stalo.', 'mysli'],
    ['#uloha', 'Čo máš zistiť', 'Najprv odhadni, potom vyskúšaj. Nesprávny odhad ti hviezdu nezoberie. Ciele sa odškrtnú samy.', 'napad']] },
  zdroj: { plati: u => !u.scena && (u.zdroj.typ == 'reg' || u.par || u.zdroj.ladit), kroky: [
    ['#zdrojpanel', 'Nastaviteľný zdroj', 'V tejto úlohe meníš aj hodnoty zdroja. Meň ich po malých krokoch a po každom sa pozri na merací prístroj.', 'meria']] },
  polovodic: { plati: (u, def) => kusy(u).some(k => /^(LED|dioda|zener)$/.test(def(k)?.druh)), kroky: [
    ['#diely', 'Záleží na smere', 'Dióda vedie len jedným smerom. Prvým kliknutím umiestniš jej plus, teda anódu. Keď je naopak, použi <b>Otočiť diel</b>.', 'mysli']] },
  nozicky: { plati: (u, def) => kusy(u).some(k => def(k)?.piny), kroky: [
    ['#diely', 'Súčiastky s viacerými vývodmi', 'Tranzistor alebo čip osadíš jedným kliknutím. Ešte predtým ti doska ukáže, do ktorých dierok zapadnú jeho vývody.', 'spajkuje']] },
  mosfet: { plati: (u, def) => kusy(u).some(k => def(k)?.druh == 'fet'), kroky: [
    ['#naramok', 'Pozor na statickú elektrinu', 'Hradlo MOSFETu zničí aj iskra, ktorú necítiš. Skôr než ho chytíš, nasaď si uzemňovací náramok.', 'mysli']] },
  dosky: { plati: u => u.dosky, kroky: [
    ['#dosky', 'Viac dosiek', 'Dosky sú už zapojené a v každej sa skrýva iné správanie. Prepínaj medzi nimi a porovnávaj, čo nameriaš.', 'mysli']] },
  osciloskop: { plati: u => u.osc, kroky: [
    ['#oscobr', 'Osciloskop', 'Kreslí, ako sa napätie mení v čase. Žltá čiara je kanál 1, modrá kanál 2. Voči zemi merajú obidva.', 'laptop'],
    ['#nastroje', 'Pripoj kanály', 'Vyber <b>Kanál 1</b> alebo <b>Kanál 2</b> a klikni na dierku, v ktorej chceš napätie vidieť.', 'meria'],
    ['#osc', 'Nastav obraz', 'Keď je priebeh príliš malý alebo utečie z obrazovky, zmeň, koľko voltov má jeden dielik (V/d). Čas na dielik ho roztiahne alebo stlačí.', 'laptop'],
    ['#odcit', 'Odčítaj hodnoty', 'Zvislé čiary A a B sú kurzory. Potiahni ich po obrazovke. Tabuľka ukáže čas a napätie v oboch miestach aj ich rozdiel.', 'meria']] },
  tabulka: { plati: u => u.vach || /riadky|tabHtml/.test(u.panel || ''), kroky: [
    ['#zapis', 'Meranie sa zapisuje samo', 'Namerané body pribúdajú v tejto tabuľke. Medzi ňou a prístrojom prepínaš hornými záložkami.', 'rad']] },
  volby: { plati: u => u.volby, kroky: [
    ['#volby', 'Nakoniec sa rozhodni', 'Keď máš namerané, vyber odpovede zo zoznamov a daj ich skontrolovať.', 'mysli']] },
  protokol: { plati: u => u.protokol, kroky: [
    ['#protokol', 'Protokol', 'Sem napíš svoje výsledky z merania. Desatinné číslo píš s čiarkou. Kontrola povie, ktorý riadok treba prerátať.', 'rad']] },
  lab: { plati: u => u.lab, kroky: [
    ['#uloha', 'Laboratórne cvičenie', 'Je navyše a hviezdy sa v ňom nedávajú, nápoveda ťa preto nič nestojí. Za splnenie získaš odznak Laborant.', 'rad']] },
  hlbka: { plati: u => u.hlbka, kroky: [
    ['#uloha', 'Výskumný kút', 'Úlohy pre tých, čo chcú ísť viac do hĺbky. Sú náročnejšie, nápoveda je zadarmo a môžeš sa k nim kedykoľvek vrátiť.', 'napad']] }
};

// Kam dať okno veľkosti [š, v], aby nezakrylo oblasť r: vpravo, vľavo, dole, hore, inak k vzdialenejšiemu okraju
function miestoOkna(r, w, h, W, H, m = 14) {
  const cl = (x, max) => Math.max(8, Math.min(max - 8, x)), x = cl(r.left + (r.width - w) / 2, W - w), y = cl(r.top + (r.height - h) / 2, H - h);
  if (r.right + m + w <= W - 8) return [r.right + m, y]; if (r.left - m - w >= 8) return [r.left - m - w, y];
  if (r.bottom + m + h <= H - 8) return [x, r.bottom + m]; if (r.top - m - h >= 8) return [x, r.top - m - h];
  return [x, r.top + r.height / 2 < H / 2 ? cl(H - h, H - h) : 8];
}

const Sprievod = {
  kroky: [], i: 0, potom: null,
  druhy(u, znova) { return Object.keys(SPRIEVODCA).filter(k => (znova || !Hra.stav.videne[k]) && SPRIEVODCA[k].plati(u, q => Stol.L.def(q))); },
  // potom() sa zavolá po poslednom okne, alebo hneď, keď niet čo vysvetľovať
  pre(u, potom, znova) {
    const D = Navod.bezi ? [] : this.druhy(u, znova); this.potom = potom; if (!D.length) return potom?.();
    this.kroky = D.flatMap(k => SPRIEVODCA[k].kroky.filter(s => { const e = $('lab').querySelector(s[0]); return e && !e.closest('[hidden]'); }).map(s => [k, ...s])); this.i = 0; this.predtym = $('stol').dataset.ukaz; $('sprievod').showModal(); this.ukaz();
  },
  ukaz() {
    const [, ciel, nadpis, text, tvar] = this.kroky[this.i], e = $('lab').querySelector(ciel), k = e.closest('[data-karta]')?.dataset.karta;
    if (k && (Stol.uzka() || PRISTROJE.test(k))) Stol.karta(k);
    $('spkrok').textContent = `${this.i + 1} z ${this.kroky.length}`; $('spnadpis').textContent = nadpis; $('sptext').innerHTML = text; $('spobr').src = `img/${tvar}.webp`;
    const posl = this.i == this.kroky.length - 1; $('spdalej').textContent = posl ? 'Ideme na to' : 'Ďalej'; $('spspat').hidden = !this.i; $('spvon').hidden = posl; this.umiestni(); $('spdalej').focus();
  },
  umiestni() {
    const e = $('lab').querySelector(this.kroky[this.i][1]), r = e.getBoundingClientRect(), o = $('spokno'), s = $('spsvetlo').style, p = 5; Object.assign(s, { left: r.left - p + 'px', top: r.top - p + 'px', width: r.width + 2 * p + 'px', height: r.height + 2 * p + 'px' });
    const [x, y] = miestoOkna(r, o.offsetWidth, o.offsetHeight, innerWidth, innerHeight); o.style.left = x + 'px'; o.style.top = y + 'px';
  },
  posun(d) { this.i += d; this.i < this.kroky.length ? this.ukaz() : this.koniec(); },
  // Preskočené okná sa už samy neukážu, dajú sa vyvolať tlačidlom Ako na to
  koniec() { for (const [k] of this.kroky) Hra.stav.videne[k] = 1; Hra.uloz(); if ($('sprievod').open) $('sprievod').close(); if (Stol.uzka()) Stol.karta(this.predtym); else if (!Stol.L.u.scena) Stol.karta(Stol.hlavna()); $('nadpis').focus(); const f = this.potom; this.potom = null; f?.(); }
};
if (globalThis.document) {
  $('spdalej').onclick = () => Sprievod.posun(1); $('spspat').onclick = () => Sprievod.posun(-1); $('spvon').onclick = () => Sprievod.koniec();
  $('sprievod').addEventListener('cancel', e => { e.preventDefault(); Sprievod.koniec(); });
  addEventListener('resize', () => $('sprievod').open && setTimeout(() => Sprievod.umiestni()));
}
