// Stav pracovného stola bez kreslenia. Kreslí ho stol.js, testy ho používajú priamo.
const cis = (v, d = 2) => (Math.abs(v) < .5 * 10 ** -d ? 0 : v).toLocaleString('sk-SK', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
const ohm = r => r >= 1e6 ? cis(r / 1e6, r % 1e6 ? 1 : 0) + ' MΩ' : r >= 1e3 ? cis(r / 1e3, r % 1e3 ? 1 : 0) + ' kΩ' : cis(r, 0) + ' Ω';

// Dierky poľa: riadok 0 = koľajnica +, 1 = koľajnica −, 2–6 horná a 7–11 dolná polovica, 12 = svorky ďalších zdrojov (~1 až ~4)
const DIERKY = [];
for (let c = 1; c <= 25; c++) {
  const x = 24 + c * 24;
  DIERKY.push({ id: '+' + c, n: '+', x, y: 28, c, r: 0 }, { id: '-' + c, n: '-', x, y: 52, c, r: 1 });
  for (let r = 0; r < 5; r++) DIERKY.push({ id: `t${c}.${r}`, n: 't' + c, x, y: 96 + r * 22, c, r: 2 + r }, { id: `b${c}.${r}`, n: 'b' + c, x, y: 232 + r * 22, c, r: 7 + r });
}
for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) DIERKY.push({ id: `~${i + 1}.${k}`, n: '~' + (i + 1), x: 24 + (2 + 6 * i + k) * 24, y: 366, c: 2 + 6 * i + k, r: 12 });
const dierka = id => DIERKY.find(h => h.id == id);

const DIODA = { Si: { is: 1e-14, vt: UTB }, Sch: { is: 1e-8, vt: UTB }, LED: { is: 1.6e-19, vt: .0517 } };
function kus(k) {
  let m;
  if (k == 'w') return { druh: 'w', nazov: 'Drôt', t: 'R', r: .01, drot: true };
  if ((m = /^R(\d+)$/.exec(k))) return { druh: 'R', nazov: ohm(+m[1]), t: 'R', r: +m[1] };
  if ((m = /^Z(\d+)$/.exec(k))) return { druh: 'zat', nazov: 'Záťaž ' + ohm(+m[1]), t: 'R', r: +m[1] };
  if ((m = /^C([\d.]+)([pnu])$/.exec(k))) { const elko = m[2] == 'u' && +m[1] >= 10; return { druh: elko ? 'elko' : 'C', nazov: m[1].replace('.', ',') + { u: ' µF', n: ' nF', p: ' pF' }[m[2]], t: 'C', c: +m[1] * { u: 1e-6, n: 1e-9, p: 1e-12 }[m[2]], pol: elko }; }
  if ((m = /^Q(\d+)$/.exec(k))) return { druh: 'tranzistor', nazov: 'NPN, β = ' + m[1], t: 'Q', bf: +m[1], piny: ['e', 'b', 'c'], Imax: .6, Pmax: .6 };
  return {
    NPN: { druh: 'tranzistor', nazov: 'Tranzistor NPN', t: 'Q', bf: 200, piny: ['e', 'b', 'c'], Imax: .6, Pmax: .6 },
    PNP: { druh: 'tranzistor', nazov: 'Tranzistor PNP', t: 'Q', pnp: true, bf: 200, piny: ['e', 'b', 'c'], Imax: .6, Pmax: .6 },
    NMOS: { druh: 'fet', nazov: 'N-MOSFET, U_T = 2 V', t: 'M', ut: 2, k: 1, piny: ['g', 'd', 's'], Imax: 10, Pmax: 2, Ug: 20 },
    PMOS: { druh: 'fet', nazov: 'P-MOSFET, U_T = −2 V', t: 'M', pmos: true, ut: 2, k: 1, piny: ['g', 'd', 's'], Imax: 10, Pmax: 2, Ug: 20 },
    MD: { druh: 'fet', nazov: 'Ochudobňovací MOSFET', t: 'M', ut: -2, k: 5e-4, la: .01, piny: ['g', 'd', 's'], Imax: .03, Pmax: .7, Ug: 20 },
    NM: { druh: 'fet', nazov: 'NMOS', napis: 'NMOS', t: 'M', ut: 1, k: 2e-3, piny: ['g', 'd', 's'] },
    PM: { druh: 'fet', nazov: 'PMOS', napis: 'PMOS', t: 'M', pmos: true, ut: 1, k: 2e-3, piny: ['g', 'd', 's'] },
    TYR: { druh: 'tyristor', nazov: 'Tyristor', napis: 'tyristor', t: 'T', ig: 5e-3, ih: .01, piny: ['k', 'a', 'g'] },
    TRIAK: { druh: 'tyristor', nazov: 'Triak', napis: 'triak', t: 'T', triak: true, ig: 5e-3, ih: .01, piny: ['k', 'a', 'g'], popis: ['A1', 'A2', 'G'] },
    FD: { druh: 'FD', nazov: 'Fotodióda', t: 'D', is: 1e-11, vt: UTB, pol: true, ifo: 1e-6 },
    H00: { druh: 'cip', nazov: '7400, štyri hradlá NAND', napis: '7400', piny: ['a1', 'b1', 'y1', 'a2', 'b2', 'y2', 'g', 'y3', 'a3', 'b3', 'y4', 'a4', 'b4', 'v'], nap: 'Hradlo nemá napájanie. Vývod 14 patrí na + a vývod 7 na mínus.' },
    H04: { druh: 'cip', nazov: '74HC04, šesť invertorov', napis: '74HC04', piny: ['a1', 'y1', 'a2', 'y2', 'a3', 'y3', 'g', 'y4', 'a4', 'y5', 'a5', 'y6', 'a6', 'v'], nap: 'Invertory nemajú napájanie. Vývod 14 patrí na + a vývod 7 na mínus.' },
    N555: { druh: 'cip', nazov: 'Časovač NE555', napis: 'NE555', piny: ['g', 'tr', 'o', 'r', 'c', 'h', 'd', 'v'], nap: 'Časovač nemá napájanie. Vývod 8 patrí na + a vývod 1 na mínus.' },
    OPT: { druh: 'cip', nazov: 'Optrón, CTR 50 %', napis: 'optrón', piny: ['a', 'k', 'e', 'c'] },
    OZ: { druh: 'oz', nazov: 'TL082', t: 'O', piny: ['o1', 'm1', 'p1', 'n', 'p2', 'm2', 'o2', 'v'] },
    SEN: { druh: 'zat', nazov: 'Senzor (10 kΩ)', t: 'R', r: 1e4 },
    LED: { druh: 'LED', nazov: 'LED', t: 'D', ...DIODA.LED, pol: true, Imax: .03 },
    Si: { druh: 'dioda', nazov: 'Kremíková dióda', t: 'D', ...DIODA.Si, pol: true, Imax: 3 },
    Sch: { druh: 'dioda', nazov: 'Schottkyho dióda', t: 'D', ...DIODA.Sch, pol: true, Imax: 3 },
    Drs: { druh: 'dioda', nazov: 'Dióda', t: 'D', ...DIODA.Si, rs: 1, pol: true, Imax: 3 },
    ZD: { druh: 'zener', nazov: 'Zenerova dióda 5,1 V', t: 'Z', uz: 5.1, rz: .5, pol: true },
    ZDr: { druh: 'zener', nazov: 'Zenerova dióda 5,1 V', t: 'Z', uz: 5.1, rz: 10, pol: true },
    AM: { druh: 'AM', nazov: 'Ampérmeter', t: 'R', r: 1, pol: true, Imax: .4 },
    RX: { druh: 'RX', nazov: 'Neznámy rezistor', t: 'R', r: 1e3 },
    RELE: { druh: 'rele', nazov: 'Cievka relé 120 Ω', t: 'L', l: .5, rs: 120 },
    SP: { druh: 'spinac', nazov: 'Tranzistorový spínač', t: 'S', r: t => t < .01 ? .1 : 1e4, Umax: 60 }
  }[k];
}
// Prúdový zdroj 1 mA k zápornému napájaniu −12 V s daným výstupným odporom
const prudovyZdroj = (ro, nazov) => ({ druh: 'IZ', nazov, t: 'I', i: 1e-3 - 11.35 / ro, ro, pol: true });
const ZHORELO = {
  tranzistor: (I, P) => P > .6 ? `Tranzistor sa prehrial, menil na teplo ${cis(P, 1)} W. Znesie 0,6 W. Čo má obmedziť prúd bázy alebo kolektora?` : `Tranzistor zhorel, tieklo ním ${cis(I, 1)} A. Znesie 0,6 A.`,
  fet: (I, P, U) => U ? `Hradlo sa prerazilo, medzi hradlom a emitorom bolo ${cis(U, 0)} V.` : P ? `Tranzistor sa prehrial, menil na teplo ${cis(P, 1)} W.` : `Tranzistor zhorel, tieklo ním ${I > 1 ? cis(I, 1) + ' A' : cis(I * 1e3, 0) + ' mA'}. Čo má prúd obmedziť?`,
  zat: () => 'Spotrebič sa zničil, dostal napätie opačnej polarity.',
  LED: (I) => `LED zhorela, tieklo ňou ${I > 1 ? cis(I, 1) + ' A' : cis(I * 1e3, 0) + ' mA'}. Znesie najviac 30 mA. Čo v obvode obmedzuje prúd?`,
  dioda: I => `Dióda zhorela, tieklo ňou ${cis(I, 1)} A. Model znesie 3 A. Kadiaľ si prúd našiel skratku?`,
  zener: (I, P) => `Zenerova dióda zhorela, menila na teplo ${cis(P, 1)} W. Znesie pol wattu. Čo má obmedziť jej prúd?`,
  elko: () => 'Prásk! Elektrolytický kondenzátor bol zapojený opačne. Pásik so znamienkom mínus patrí k nižšiemu napätiu.',
  AM: I => `Poistka ampérmetra je prepálená, tieklo ním ${cis(I, 1)} A. Ampérmeter je takmer skrat, preto patrí vždy do série.`,
  spinac: (I, P, U) => `Spínač sa prerazil, objavilo sa na ňom ${cis(U, 0)} V! Znesie 60 V. Odkiaľ sa vzalo také napätie, keď zdroj má 12 V?`
};

class Lavica {
  static naramok = false; // uzemňovací náramok, platí pre celú hru
  constructor(u, nahoda = Math.random) {
    Object.assign(this, { u, nahoda, P: [], dalsie: 1, on: false, zdroj: typeof u.zdroj.u == 'number' ? u.zdroj.u : 0, f: u.zdroj.f0, rezim: 'V', hrot: { r: null, b: null }, kanal: { 1: null, 2: null }, poistka: true, znicene: 0, napoveda: 0, log: {}, historia: [], v: null });
    this.osc = { cas: u.osc?.cas ?? 1, posun: u.osc?.posun ?? 0, ac: !!u.osc?.ac }; this.kur = [.2, .7]; // kurzory ako podiel okna
    this.ciele = u.ciele.map(() => false); this.st = u.priprav?.(nahoda) || {};
    this.par = Object.fromEntries((u.par || []).map(p => [p.k, p.u])); this.osc.zv = [].concat(u.osc?.zv ?? 2, u.osc?.zv ?? 2).slice(0, 2);
    for (const [k, a, b, meno] of u.start || []) { const naopak = a[0] == '!', hs = this.nohy(k, dierka(a.replace('!', '')), b && dierka(b)); this._poloz(k, naopak ? hs.reverse() : hs, true, meno); }
    this.povedz(typeof u.uvod == 'function' ? u.uvod(this.st) : u.uvod, 'napad'); this.podpis = u.podpis?.(this);
  }
  povedz(sprava, tvar = 'mysli') { this.sprava = sprava; this.tvar = tvar; }
  def(k, meno) { return { ...kus(k), ...this.u.kus?.(k, this.st, this.par, meno) }; }
  svorky() { return this.u.svorky || (this.u.zdroj.plav ? [{ n: '~1', txt: '~1' }, { n: '~2', txt: '~2' }] : []); }
  maDierku(h) { return h.r < 12 || this.svorky().some(s => s.n == h.n); }
  // Dierky pre všetky vývody: dvojpól má dve zvolené, tranzistor tri vedľa seba, integrovaný obvod osem cez drážku
  nohy(k, h1, h2) {
    const n = this.def(k).piny?.length; if (!n) return [h1, h2];
    if (n == 3) return h1.r < 2 || h1.r > 11 ? null : [0, 1, 2].map(i => DIERKY.find(h => h.r == h1.r && h.c == h1.c + i)).filter(Boolean);
    const p = n / 2, c = Math.min(26 - p, h1.c), I = Array.from({ length: p }, (_, i) => i); return I.map(i => dierka(`b${c + i}.0`)).concat(I.reverse().map(i => dierka(`t${c + i}.4`)));
  }
  zostava(k) { if (/^R\d/.test(k) && this.u.zasobnik.some(z => z.k == 'E24')) return 99; const z = this.u.zasobnik.find(z => (z.k || z) == k); return z ? (z.n ?? 99) - this.P.filter(p => p.k == k && !p.pevne).length : 0; }
  obsadena(h) { return this.P.some(p => p.hs.includes(h)); }
  _poloz(k, hs, pevne, meno) {
    const p = { id: this.dalsie++, k, def: this.def(k, meno), hs, pevne, meno }, pin = n => p.hs[p.def.piny.indexOf(n)], kraj = { tranzistor: ['c', 'e'], fet: ['d', 's'], oz: ['o1', 'n'], tyristor: ['a', 'k'] };
    p.uz = n => this.uzol(pin(n).n); // uzol pomenovaného vývodu
    Object.defineProperties(p, { h1: { get: () => p.hs[0] }, h2: { get: () => p.hs[p.hs.length - 1] }, ...Object.fromEntries(['a', 'b'].map((q, i) => [q, { get: () => p.def.piny ? p.uz((kraj[p.def.druh] || p.def.piny)[i]) : this.uzol(p.hs[i].n) }])) });
    this.P.push(p); return p;
  }
  // Meno elektrického uzla: všetko, čo spájajú drôty, je jeden uzol. Koľajnice majú prednosť.
  uzol(n) {
    const kluc = this.P.map(p => p.def.druh == 'w' ? p.h1.id + p.h2.id : '').join();
    if (kluc !== this._kluc) {
      this._kluc = kluc; const m = this._kam = {}, k = x => { while (x in m) x = m[x]; return x; }, v = x => x == '-' ? 2 : x == '+' ? 1 : 0;
      for (const p of this.P) if (p.def.druh == 'w') { const a = k(p.h1.n), b = k(p.h2.n); if (a != b) v(a) > v(b) ? m[b] = a : m[a] = b; }
    }
    while (n in this._kam) n = this._kam[n]; return n;
  }
  _zmena() { this.log = {}; for (const p of this.P) p.skrat = false; this.historia.push(this.P.map(p => ({ p, hs: [...p.hs], zly: p.zly }))); if (this.on) { this.vypni(); this.povedz('Vypol som zdroj. V laboratóriu sa súčiastky prekladajú iba bez napätia. Keď skončíš, zapni ho.', 'pohov'); } }
  pridaj(k, h1, h2) {
    const hs = this.nohy(k, h1, h2), viac = this.def(k).piny; if (this.zostava(k) < 1) return null;
    if (viac && (!hs || hs.length < viac.length || hs.some(h => this.obsadena(h)))) { this.povedz(viac.length == 3 ? 'Tranzistor potrebuje tri voľné dierky vedľa seba v poli. Klikni na ľavú z nich.' : 'Integrovaný obvod patrí cez drážku a potrebuje niekoľko voľných stĺpcov vedľa seba.', 'pohov'); return null; }
    if (this.def(k).druh == 'fet' && !Lavica.naramok) { this.povedz('Stop! Hradlo MOSFETu má tenký oxid a zničí ho aj výboj z tvojej ruky. Najprv si nasaď uzemňovací náramok, tlačidlo je pod poľom.', 'och'); return null; }
    if (hs.some(h => this.obsadena(h))) return null;
    if (!viac && h1.n == h2.n) { this.povedz('Tieto dve dierky sú spojené už vnútri poľa, súčiastka by bola skratovaná. Vyber iný stĺpec.', 'nevie'); return null; }
    this._zmena(); return this._poloz(k, hs);
  }
  odober(id) { const p = this.P.find(p => p.id == id); if (!p) return;
    if (p.pevne && p.zly) { this._zmena(); p.zly = false; this.povedz('Zničený diel je vymenený za nový. Skôr než zapneš zdroj, odstráň príčinu.', 'pohov'); return; }
    if (p.pevne) { this.povedz('Táto časť obvodu je pevne zapojená, tú nechaj tak.', 'pohov'); return; } this._zmena(); this.P = this.P.filter(q => q != p); }
  otoc(id) { const p = this.P.find(p => p.id == id); if (!p || p.pevne) return; if (/oz|cip/.test(p.def.druh)) return this.povedz('Integrovaný obvod sa neotáča, výrez patrí doľava.', 'pohov'); this._zmena(); p.hs = [...p.hs].reverse(); }
  spat() { const s = this.historia.pop(); if (!s) return; this.log = {}; if (this.on) this.vypni(); this.P = s.map(z => Object.assign(z.p, { hs: [...z.hs], zly: z.zly })); }
  zapni() { this.on = true; this.prepocitaj(); }
  vypni() { this.on = false; this.st.posl = null; for (const p of this.P) p.stav = null; this.v = null; this.st.x = this.st.n1 = this.st.stlpce = null; }
  nastavZdroj(u) { this.zdroj = Math.round(Math.max(this.u.zdroj.min ?? 0, Math.min(this.u.zdroj.max, u)) * 100) / 100; this.prepocitaj(); }
  nastavPar(k, v, ticho) { this.ticho = ticho; const p = this.u.par.find(p => p.k == k); this.par[k] = p.hodnoty ? v : Math.round(Math.max(p.min, Math.min(p.max, v)) * 1e4) / 1e4; this.prepocitaj(); this.ticho = false; }
  prepni(i) { this.st.i = i; this.prepocitaj(); }
  nastavF(f) { this.f = f; this.prepocitaj(); }
  nastavRezim(m) { this.rezim = m; this.prepocitaj(); }
  vymenPoistku() { this.poistka = true; this.prepocitaj(); }
  hrotNa(k, h) { this.hrot[k] = h?.n ?? null; this.prepocitaj(this.rezim == 'V' && this.v?.casovy); }
  kanalNa(k, h) { this.kanal[k] = h?.n ?? null; this.prepocitaj(true); }
  kurzor(i, x) { this.kur[i] = Math.max(0, Math.min(1, x)); this.prepocitaj(true); }
  _meter() { const { r, b } = this.hrot; return r && b && r != b && (this.rezim != 'mA' || this.poistka) ? { t: 'R', a: r, b, r: { V: 1e7, mA: 1, A: .01 }[this.rezim] } : null; }
  prvky() {
    const E = []; this.E = new Map();
    for (const p of this.P) p.def = this.def(p.k, p.meno);
    for (const p of this.P) if (!p.zly) {
      if (p.def.piny) { this._viacpol(p, E); continue; }
      const w = p.def.druh == 'w', e = { ...p.def, a: w ? p.h1.n : p.a, b: w ? p.h2.n : p.b };
      if (p.def.rs && p.def.t == 'D') { e.b = '#' + p.id; E.push({ t: 'R', a: e.b, b: p.b, r: p.def.rs }); }
      this.E.set(p, e); E.push(e); if (p.def.ifo) E.push({ t: 'I', a: e.b, b: e.a, i: p.def.ifo, ro: 1e9 }); // fotoprúd tečie v dióde od katódy k anóde
    }
    const z = this.u.zdroj, w = 2 * Math.PI * (z.f || 0);
    this.V = z.typ == 'sin' ? { t: 'V', a: z.plav ? '~1' : '+', b: z.plav ? '~2' : '-', r: 1, u: t => z.amp * Math.sin(w * t) } : { t: 'V', a: '+', b: '-', r: z.r || 1, u: z.typ == 'ac' ? 1 : typeof z.u == 'function' ? z.u(this) : this.zdroj };
    this.Vd = (z.dalsie || []).map(d => ({ t: 'V', a: d.a, b: d.b || '-', r: d.r || 1, u: typeof d.u == 'function' ? d.u(this) : d.u, imax: d.imax }));
    return [this.V, ...this.Vd, ...(z.prvky?.(this) || []), ...E];
  }
  _viacpol(p, E) {
    const d = p.def, e = { ...d }, u = Object.fromEntries(d.piny.map(n => [n, p.uz(n)]));
    if (d.druh == 'cip') return this._cip(p, u, E);
    if (d.druh == 'tyristor') e.stav = this.u.zdroj.typ == 'gen' ? { on: false } : p.stav ||= { on: false }; // pri jednosmernom napájaní si stav pamätá
    if (d.druh != 'oz') { Object.assign(e, u); this.E.set(p, e); E.push(e); if (d.druh == 'fet') E.push({ t: 'D', a: d.pmos ? u.d : u.s, b: d.pmos ? u.s : u.d, ...DIODA.Si }); return; }
    p.volny = null; p.napaj = u.n == '~1' && u.v == '+'; if (!p.napaj) return;
    const inde = new Set(this.P.filter(q => q != p).flatMap(q => q.hs.map(h => h.n))), pin = n => p.hs[d.piny.indexOf(n)].n; // nepoužitý zosilňovač sa nepočíta
    for (const i of [1, 2]) if (['o', 'm', 'p'].some(n => inde.has(pin(n + i)))) { for (const n of ['m', 'p']) if (!inde.has(pin(n + i))) p.volny = d.piny.indexOf(n + i) + 1; const o = { t: 'O', p: u['p' + i], m: u['m' + i], o: u['o' + i] }; if (!this.E.has(p)) this.E.set(p, o); E.push(o); }
  }
  _cip(p, u, E) { // vnútro číslicových obvodov, 555 a optróna
    const inde = new Set(this.P.filter(q => q != p).flatMap(q => q.hs.map(h => h.n))), zap = n => inde.has(p.hs[p.def.piny.indexOf(n)].n), x = n => `#${p.id}.${n}`, von = [];
    if (p.k == 'H00') for (const i of [1, 2, 3, 4]) { // zapojenie TTL: spoločná báza Q1 s dvoma emitormi, Q2 a dvojčinný koncový stupeň
      if (!['a', 'b', 'y'].some(n => zap(n + i))) continue; const q = n => x(n + i), Q = (c, b, e, z) => ({ t: 'Q', c, b, e, bf: 50, ...z }), R = (a, b, r) => ({ t: 'R', a, b, r });
      von.push(R(u.v, q('b1'), 4e3), Q(q('c1'), q('b1'), u['a' + i], { br: .05 }), Q(q('c1'), q('b1'), u['b' + i], { br: .05 }), Q(q('c2'), q('c1'), q('e2')), R(u.v, q('c2'), 1600), R(q('e2'), u.g, 1e3), Q(u['y' + i], q('e2'), u.g), Q(q('c4'), q('c2'), q('e4')), R(u.v, q('c4'), 130), { t: 'D', a: q('e4'), b: u['y' + i], ...DIODA.Si });
    } else if (p.k == 'H04') { // začiatočné stavy idú po reťazi striedavo, aby sa kruh rozkmital jednou hranou
      const I = [1, 2, 3, 4, 5, 6].filter(i => zap('a' + i) || zap('y' + i)), stav = {}; for (const z of I) for (let i = z, k = 0; i && !(i in stav); i = I.find(j => u['a' + j] == u['y' + i]), k++) stav[i] = k % 2;
      for (const i of I) von.push({ t: 'H', i: u['a' + i], o: u['y' + i], v: u.v, g: u.g, td: 1e-8, x0: stav[i] ? 5 : 0 }, { t: 'R', a: u['a' + i], b: u.g, r: 1e8 });
    } else if (p.k == 'N555') von.push({ ...u, t: 'N' });
    else { const led = { t: 'D', a: u.a, b: u.k, is: 8e-13, vt: .0517 }; von.push(led, { t: 'P', a: u.c, b: u.e, led, ctr: .5 }); }
    if (von.length) { this.E.set(p, von[0]); E.push(...von); }
  }
  _ries() {
    const z = this.u.zdroj, E = this.prvky(), m = this._meter();
    if (m && (z.typ == 'reg' || z.typ == 'dc' || this.rezim != 'V')) E.push(m);
    if (z.typ == 'ac') {
      const fs = z.f || [this.f], H = fs.map(f => ac(E, f)), T = this.osc.cas * 10;
      return { casovy: true, T, U: () => 0, I: () => 0, Imax: () => 0, Umin: () => 0, H: n => H.map(h => h(n)), u: (n, t) => fs.reduce((s, f, i) => { const [re, im] = H[i](n), q = 2 * Math.PI * f * t; return s + z.amp * (re * Math.sin(q) + im * Math.cos(q)); }, 0) };
    }
    let v;
    if (z.typ == 'sin') { const P = 1 / z.f; v = tran(E, { T: 18 * P, dt: P / 400, okno: 3 * P }); v.casovy = true; }
    else if (z.typ == 'gen') { v = tran(E, { odDC: true, ...z.cas(this) }); v.casovy = true; }
    else if (z.typ == 'skok') { v = tran(E, { T: z.T, dt: z.dt }); v.casovy = true; }
    else v = dc(E);
    v.meter = m; return v;
  }
  _skoda(v) { // najviac preťažený diel, alebo null
    let naj = null, k = 1; const max = e => v.casovy ? v.Imax(e) : Math.abs(v.I(e));
    const skus = (q, co) => { if (q > k) { k = q; naj = co; } };
    for (const [p, e] of this.E) {
      const I = max(e), d = p.def;
      if (d.Imax) skus((p.def.t == 'D' ? (v.casovy ? I : v.I(e)) : I) / d.Imax, { p, I });
      if (d.t == 'Z') { const P = I * Math.abs(v.U(p.a) - v.U(p.b)); skus(P / .5, { p, I, P }); }
      if (d.druh == 'elko') { // striedavý zdroj: krátke prepólovanie pri nábehu elektrolyt znesie, rozhoduje ustálený stav
        let U = v.casovy ? v.Umin(e) : v.U(p.a) - v.U(p.b); if (/sin|gen/.test(this.u.zdroj.typ)) { U = 0; for (let i = 0; i <= 300; i++) U = Math.min(U, v.u(p.a, v.T * i / 300) - v.u(p.b, v.T * i / 300)); } skus(-U, { p, I }); }
      if (d.piny && d.Pmax) { const P = I * Math.abs(v.U(p.a) - v.U(p.b)) + (v.I2?.(e) || 0) * .7; skus(P / d.Pmax, { p, I, P }); }
      if (d.Ug) { const U = Math.abs(v.U(p.uz('g')) - v.U(p.uz('s'))); skus(U / d.Ug, { p, I, U }); }
      if (d.citlivy) skus(v.U(p.b) - v.U(p.a), { p, I });
      if (d.Umax) { const e2 = { a: p.a, b: p.b }; let U = 0; for (let t = 0; t <= v.T; t += v.T / 5000) U = Math.max(U, Math.abs(v.u(e2.a, t) - v.u(e2.b, t))); skus(U / d.Umax, { p, I, U }); }
    }
    if (v.meter && this.rezim == 'mA') skus(max(v.meter) / .4, { meter: true, I: max(v.meter) });
    return naj;
  }
  prepocitaj(lenPristroje) {
    if (!this.on) return;
    if (!lenPristroje || !this.v) {
      const p = this.u.podpis?.(this); if (p !== this.podpis) { this.podpis = p; this.ciele.fill(false); this.log = {}; }
      for (let i = 0; i < 12; i++) {
        this.v = this._ries(); const s = this._skoda(this.v); if (!s) break;
        this.znicene++; this.u.priSkode?.(this, s);
        if (s.meter) { this.poistka = false; this.povedz(`Poistka multimetra je prepálená, tieklo ním ${cis(s.I, 1)} A. V režime prúdu je prístroj takmer skrat, preto patrí iba do série. Vymeň poistku a skús to znova.`, 'och'); }
        else {
          s.p.zly = true; if (s.I > 1) for (const [p, e] of this.E) if ((this.v.casovy ? this.v.Imax(e) : Math.abs(this.v.I(e))) > 1) p.skrat = true;
          this.povedz(ZHORELO[s.p.def.druh](s.I, s.P, s.U) + (s.I > 1 && s.p.def.druh == 'dioda' ? ' Cesta veľkého prúdu je vyznačená červenou.' : '') + (s.p.pevne ? ' Zničený diel vymeníš nástrojom Odobrať diel.' : ' Diel odober a vezmi si nový.'), s.p.def.druh == 'elko' ? 'och' : 'smutny'); }
        this.skodaTeraz = true;
      }
      const pretaz = V => (this.v.casovy ? this.v.Imax(V) : Math.abs(this.v.I(V))) > (V.imax || 3);
      if (this.u.zdroj.typ != 'ac' && [this.V, ...this.Vd].some(pretaz) && !this.skodaTeraz) { this.vypni(); this.povedz('Zdroj sa sám vypol, jeho svorky sú takmer skratované. Prejdi cestu prúdu od plusu k mínusu a nájdi miesto, kde chýba súčiastka.' + (this.P.some(p => p.def.druh == 'fet') ? ' Skontroluj aj vývody D a S tranzistorov: ak sú vymenené, vedie ich parazitná dióda.' : ''), 'och'); return; }
    }
    const skoda = this.skodaTeraz; this.skodaTeraz = false;
    if (skoda) return; if (this.P.some(p => p.zly)) return this.povedz('V obvode je zničený diel. Vymeň ho a až potom meraj.', 'pohov');
    const nap = p => { const [v, g] = ['v', 'g'].map(n => p.uz(n)), u = n => this.v.casovy ? this.v.u(n, this.v.T) : this.v.U(n), zem = g == '-' || this.P.some(q => /^(AM|R)$/.test(q.def.druh) && ((q.a == g && q.b == '-') || (q.b == g && q.a == '-'))); return u(v) - u(g) < -1 ? 'Napájanie integrovaného obvodu je naopak. V skutočnosti by sa hneď zničil.' : !zem || u(v) - u(g) < 2 ? p.def.nap : null; };
    const bez = this.P.filter(p => p.def.nap).map(nap).find(Boolean); if (bez) return this.povedz(bez, 'nevie');
    if (this.P.some(p => p.def.druh == 'oz' && !p.napaj)) return this.povedz('Operačný zosilňovač nemá napájanie. Vývod 8 patrí na +15 V a vývod 4 na −15 V.', 'nevie');
    const volny = this.P.find(p => p.volny); if (volny) return this.povedz(`Vstup zosilňovača na vývode ${volny.volny} nie je nikam pripojený. Voľný vstup nemá určené napätie.`, 'nevie');
    if (!this.ticho) this.u.skontroluj(this); // pri ťahaní posuvníka sa ciele neposudzujú
  }
  // ---- čo hráč vidí ----
  I(p) { return this.v && !p.zly && this.E.has(p) ? this.v.I(this.E.get(p)) - (p.def.ifo || 0) : 0; }
  Ib(p) { return this.v && !p.zly && this.E.has(p) ? this.v.I2(this.E.get(p)) : 0; }
  U(p) { return this.v ? this.v.U(p.a) - this.v.U(p.b) : 0; }
  odber() { return this.v ? Math.abs(this.v.I(this.V)) : 0; }
  meranie() {
    const m = this._meter(); if (!this.v || !m) return null;
    return { rezim: this.rezim, a: this.uzol(m.a), b: this.uzol(m.b), val: this.rezim == 'V' ? this.v.U(m.a) - this.v.U(m.b) : this.v.meter ? this.v.I(this.v.meter) : 0 };
  }
  displej() {
    if (this.rezim == 'mA' && !this.poistka) return 'POISTKA';
    const m = this.meranie(), v = m ? m.val : 0, q = Math.abs(v);
    if (this.rezim == 'V') return q < 1 && q ? cis(v * 1e3, 1) + ' mV' : cis(v, 2) + ' V';
    if (this.rezim == 'A') return cis(v, 2) + ' A';
    return Lavica.prud(v);
  }
  static prud(v) { const q = Math.abs(v); return q && q < 2e-4 ? cis(v * 1e6, 1) + ' µA' : cis(v * 1e3, q < 2e-3 ? 3 : 2) + ' mA'; }
  okno() { return this.osc.cas * 10; }
  stopa(k, t) { const n = this.kanal[k]; return n && this.v?.casovy && t <= this.v.T ? this.v.u(n, t) - (this.u.osc.zem?.[k] ? this.v.u(this.u.osc.zem[k], t) : 0) : null; }
  citaj(i) { const t = this.kur[i] * this.okno(); return { t, 1: this.stopa(1, t), 2: this.stopa(2, t) }; }
  // ---- ciele ----
  ciel(i, sprava, tvar = 'rad') { if (this.ciele[i]) return false; this.ciele[i] = true; if (sprava) this.povedz(sprava, tvar); return true; }
  get hotovo() { return this.ciele.every(Boolean); }
  get hviezdy() { return this.hotovo ? 1 + (this.znicene == 0) + (this.napoveda == 0) : 0; }
  odpovedz(x) { this.u.odpoved(this, x); }
  protokol(texty) { // vráti stav políčok: true správne, false zle, null chýba meranie
    const r = this.u.protokol.map((p, i) => { const ok = p.spravne(this); if (ok == null || (Array.isArray(ok) ? !ok.length : !Number.isFinite(ok))) return null; const x = parseFloat(String(texty[i]).trim().replace(/\s/g, '').replace(',', '.').replace('−', '-')); return Number.isFinite(x) && [].concat(ok).some(o => Math.abs((p.abs ? Math.abs(x) : x) - o) <= Math.abs(o) * p.tol); }); // viac platných dvojíc bodov dá viac prijateľných hodnôt
    if (r.every(x => x === true) && this.ciele.slice(0, -1).every(Boolean)) this.ciel(this.ciele.length - 1, 'Protokol je správny. Toto by som ti v laboratóriu podpísal.', 'hura');
    else this.povedz(r.includes(null) || r.every(x => x === true) ? 'Najprv dokonči merania, bez nich protokol neposúdim.' : 'Označené hodnoty nesedia s meraním. Skontroluj vzorec a jednotky.', 'pohov');
    return r;
  }
}
