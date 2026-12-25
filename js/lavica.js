// Stav pracovného stola bez kreslenia. Kreslí ho stol.js, testy ho používajú priamo.
const cis = (v, d = 2) => (Math.abs(v) < .5 * 10 ** -d ? 0 : v).toLocaleString('sk-SK', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '−');
const ohm = r => r >= 1e6 ? cis(r / 1e6, r % 1e6 ? 1 : 0) + ' MΩ' : r >= 1e3 ? cis(r / 1e3, r % 1e3 ? 1 : 0) + ' kΩ' : cis(r, 0) + ' Ω';

// Dierky poľa: riadok 0 = koľajnica +, 1 = koľajnica −, 2–6 horná a 7–11 dolná polovica, 12 = svorky striedavého zdroja
const DIERKY = [];
for (let c = 1; c <= 25; c++) {
  const x = 24 + c * 24;
  DIERKY.push({ id: '+' + c, n: '+', x, y: 28, c, r: 0 }, { id: '-' + c, n: '-', x, y: 52, c, r: 1 });
  for (let r = 0; r < 5; r++) DIERKY.push({ id: `t${c}.${r}`, n: 't' + c, x, y: 96 + r * 22, c, r: 2 + r }, { id: `b${c}.${r}`, n: 'b' + c, x, y: 232 + r * 22, c, r: 7 + r });
}
for (const [n, c0] of [['~1', 2], ['~2', 9]]) for (let k = 0; k < 5; k++) DIERKY.push({ id: `${n}.${k}`, n, x: 24 + (c0 + k) * 24, y: 372, c: c0 + k, r: 12 });
const dierka = id => DIERKY.find(h => h.id == id);

const DIODA = { Si: { is: 1e-14, vt: UTB }, Sch: { is: 1e-8, vt: UTB }, LED: { is: 1.6e-19, vt: .0517 } };
function kus(k) {
  let m;
  if (k == 'w') return { druh: 'w', nazov: 'Drôt', t: 'R', r: .01, drot: true };
  if ((m = /^R(\d+)$/.exec(k))) return { druh: 'R', nazov: ohm(+m[1]), t: 'R', r: +m[1] };
  if ((m = /^Z(\d+)$/.exec(k))) return { druh: 'zat', nazov: 'Záťaž ' + ohm(+m[1]), t: 'R', r: +m[1] };
  if ((m = /^C([\d.]+)([nu])$/.exec(k))) { const elko = m[2] == 'u' && +m[1] >= 10; return { druh: elko ? 'elko' : 'C', nazov: m[1] + (m[2] == 'u' ? ' µF' : ' nF'), t: 'C', c: +m[1] * (m[2] == 'u' ? 1e-6 : 1e-9), pol: elko }; }
  return {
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
const ZHORELO = {
  LED: (I) => `LED zhorela, tieklo ňou ${I > 1 ? cis(I, 1) + ' A' : cis(I * 1e3, 0) + ' mA'}. Znesie najviac 30 mA. Čo v obvode obmedzuje prúd?`,
  dioda: I => `Dióda zhorela, tieklo ňou ${cis(I, 1)} A. Model znesie 3 A. Kadiaľ si prúd našiel skratku?`,
  zener: (I, P) => `Zenerova dióda zhorela, menila na teplo ${cis(P, 1)} W. Znesie pol wattu. Čo má obmedziť jej prúd?`,
  elko: () => 'Prásk! Elektrolytický kondenzátor bol zapojený opačne. Pásik so znamienkom mínus patrí k nižšiemu napätiu.',
  AM: I => `Poistka ampérmetra je prepálená, tieklo ním ${cis(I, 1)} A. Ampérmeter je takmer skrat, preto patrí vždy do série.`,
  spinac: (I, P, U) => `Spínač sa prerazil, objavilo sa na ňom ${cis(U, 0)} V! Znesie 60 V. Odkiaľ sa vzalo také napätie, keď zdroj má 12 V?`
};

class Lavica {
  constructor(u, nahoda = Math.random) {
    Object.assign(this, { u, nahoda, P: [], dalsie: 1, on: false, zdroj: u.zdroj.u ?? 0, f: u.zdroj.f0, rezim: 'V', hrot: { r: null, b: null }, kanal: { 1: null, 2: null }, poistka: true, znicene: 0, napoveda: 0, log: {}, historia: [], v: null });
    this.osc = { cas: u.osc?.cas ?? 1, zv: u.osc?.zv ?? 2, posun: u.osc?.posun ?? 0, ac: false }; this.kur = [.2, .7]; // kurzory ako podiel okna
    this.ciele = u.ciele.map(() => false); this.st = u.priprav?.(nahoda) || {};
    for (const [k, a, b] of u.start || []) this._poloz(k, dierka(a), dierka(b), true);
    this.povedz(u.uvod, 'napad'); this.podpis = u.podpis?.(this);
  }
  povedz(sprava, tvar = 'mysli') { this.sprava = sprava; this.tvar = tvar; }
  def(k) { return { ...kus(k), ...this.u.kus?.(k, this.st) }; }
  zostava(k) { const z = this.u.zasobnik.find(z => (z.k || z) == k); return z ? (z.n ?? 99) - this.P.filter(p => p.k == k && !p.pevne).length : 0; }
  obsadena(h) { return this.P.some(p => p.h1 == h || p.h2 == h); }
  _poloz(k, h1, h2, pevne) { const p = { id: this.dalsie++, k, def: this.def(k), h1, h2, pevne }; Object.defineProperties(p, { a: { get: () => this.uzol(p.h1.n) }, b: { get: () => this.uzol(p.h2.n) } }); this.P.push(p); return p; }
  // Meno elektrického uzla: všetko, čo spájajú drôty, je jeden uzol. Koľajnice majú prednosť.
  uzol(n) {
    const kluc = this.P.map(p => p.def.druh == 'w' ? p.h1.id + p.h2.id : '').join();
    if (kluc !== this._kluc) {
      this._kluc = kluc; const m = this._kam = {}, k = x => { while (x in m) x = m[x]; return x; }, v = x => x == '-' ? 2 : x == '+' ? 1 : 0;
      for (const p of this.P) if (p.def.druh == 'w') { const a = k(p.h1.n), b = k(p.h2.n); if (a != b) v(a) > v(b) ? m[b] = a : m[a] = b; }
    }
    while (n in this._kam) n = this._kam[n]; return n;
  }
  _zmena() { this.log = {}; for (const p of this.P) p.skrat = false; this.historia.push(this.P.map(p => ({ p, h1: p.h1, h2: p.h2, zly: p.zly }))); if (this.on) { this.vypni(); this.povedz('Vypol som zdroj. V laboratóriu sa súčiastky prekladajú iba bez napätia. Keď skončíš, zapni ho.', 'pohov'); } }
  pridaj(k, h1, h2) {
    if (this.obsadena(h1) || this.obsadena(h2) || this.zostava(k) < 1) return null;
    if (h1.n == h2.n) { this.povedz('Tieto dve dierky sú spojené už vnútri poľa, súčiastka by bola skratovaná. Vyber iný stĺpec.', 'nevie'); return null; }
    this._zmena(); return this._poloz(k, h1, h2);
  }
  odober(id) { const p = this.P.find(p => p.id == id); if (!p) return;
    if (p.pevne && p.zly) { this._zmena(); p.zly = false; this.povedz('Zničený diel je vymenený za nový. Skôr než zapneš zdroj, odstráň príčinu.', 'pohov'); return; }
    if (p.pevne) { this.povedz('Táto časť obvodu je pevne zapojená, tú nechaj tak.', 'pohov'); return; } this._zmena(); this.P = this.P.filter(q => q != p); }
  otoc(id) { const p = this.P.find(p => p.id == id); if (!p || p.pevne) return; this._zmena(); [p.h1, p.h2] = [p.h2, p.h1]; }
  spat() { const s = this.historia.pop(); if (!s) return; this.log = {}; if (this.on) this.vypni(); this.P = s.map(z => Object.assign(z.p, { h1: z.h1, h2: z.h2, zly: z.zly })); }
  zapni() { this.on = true; this.prepocitaj(); }
  vypni() { this.on = false; this.v = null; }
  nastavZdroj(u) { this.zdroj = Math.round(Math.max(this.u.zdroj.min ?? 0, Math.min(this.u.zdroj.max, u)) * 100) / 100; this.prepocitaj(); }
  nastavF(f) { this.f = f; this.prepocitaj(); }
  nastavRezim(m) { this.rezim = m; this.prepocitaj(); }
  vymenPoistku() { this.poistka = true; this.prepocitaj(); }
  hrotNa(k, h) { this.hrot[k] = h?.n ?? null; this.prepocitaj(this.rezim == 'V' && this.v?.casovy); }
  kanalNa(k, h) { this.kanal[k] = h?.n ?? null; this.prepocitaj(true); }
  kurzor(i, x) { this.kur[i] = Math.max(0, Math.min(1, x)); this.prepocitaj(true); }
  _meter() { const { r, b } = this.hrot; return r && b && r != b && (this.rezim != 'mA' || this.poistka) ? { t: 'R', a: r, b, r: { V: 1e7, mA: 1, A: .01 }[this.rezim] } : null; }
  prvky() {
    const E = []; this.E = new Map();
    for (const p of this.P) if (!p.zly) {
      const w = p.def.druh == 'w', e = { ...p.def, a: w ? p.h1.n : p.a, b: w ? p.h2.n : p.b };
      if (p.def.rs && p.def.t == 'D') { e.b = '#' + p.id; E.push({ t: 'R', a: e.b, b: p.b, r: p.def.rs }); }
      this.E.set(p, e); E.push(e);
    }
    const z = this.u.zdroj, w = 2 * Math.PI * (z.f || 0);
    this.V = z.typ == 'sin' ? { t: 'V', a: z.plav ? '~1' : '+', b: z.plav ? '~2' : '-', r: 1, u: t => z.amp * Math.sin(w * t) } : { t: 'V', a: '+', b: '-', r: 1, u: z.typ == 'ac' ? 1 : this.zdroj };
    return [this.V, ...E];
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
        let U = v.casovy ? v.Umin(e) : v.U(p.a) - v.U(p.b); if (this.u.zdroj.typ == 'sin') { U = 0; for (let i = 0; i <= 300; i++) U = Math.min(U, v.u(p.a, v.T * i / 300) - v.u(p.b, v.T * i / 300)); } skus(-U, { p, I }); }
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
      if (this.u.zdroj.typ != 'ac' && (this.v.casovy ? this.v.Imax(this.V) : Math.abs(this.v.I(this.V))) > 3 && !this.skodaTeraz) { this.vypni(); this.povedz('Zdroj sa sám vypol, jeho svorky sú takmer skratované. Prejdi cestu prúdu od plusu k mínusu a nájdi miesto, kde chýba súčiastka.', 'och'); return; }
    }
    const skoda = this.skodaTeraz; this.skodaTeraz = false;
    if (skoda) return; if (this.P.some(p => p.zly)) return this.povedz('V obvode je zničený diel. Vymeň ho a až potom meraj.', 'pohov');
    this.u.skontroluj(this);
  }
  // ---- čo hráč vidí ----
  I(p) { return this.v && !p.zly && this.E.has(p) ? this.v.I(this.E.get(p)) : 0; }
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
  stopa(k, t) { const n = this.kanal[k]; return n && this.v?.casovy && t <= this.v.T ? this.v.u(n, t) : null; }
  citaj(i) { const t = this.kur[i] * this.okno(); return { t, 1: this.stopa(1, t), 2: this.stopa(2, t) }; }
  // ---- ciele ----
  ciel(i, sprava, tvar = 'rad') { if (this.ciele[i]) return false; this.ciele[i] = true; if (sprava) this.povedz(sprava, tvar); return true; }
  get hotovo() { return this.ciele.every(Boolean); }
  get hviezdy() { return this.hotovo ? 1 + (this.znicene == 0) + (this.napoveda == 0) : 0; }
  odpovedz(x) { this.u.odpoved(this, x); }
  protokol(texty) { // vráti stav políčok: true správne, false zle, null chýba meranie
    const r = this.u.protokol.map((p, i) => { const ok = p.spravne(this); if (ok == null || !Number.isFinite(ok)) return null; const x = parseFloat(String(texty[i]).trim().replace(/\s/g, '').replace(',', '.').replace('−', '-')); return Number.isFinite(x) && Math.abs(x - ok) <= Math.abs(ok) * p.tol; });
    if (r.every(x => x === true) && this.ciele.slice(0, -1).every(Boolean)) this.ciel(this.ciele.length - 1, 'Protokol je správny. Toto by som ti v laboratóriu podpísal.', 'hura');
    else this.povedz(r.includes(null) || r.every(x => x === true) ? 'Najprv dokonči merania, bez nich protokol neposúdim.' : 'Označené hodnoty nesedia s meraním. Skontroluj vzorec a jednotky.', 'pohov');
    return r;
  }
}
