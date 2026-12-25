// Hrá úlohy ako študent: ukladá diely, zapína zdroj, prikladá hroty. Overuje aj hodnoty z tabuliek dizajnu.
const { test } = require('node:test'), assert = require('assert');
const { ULOHY, Lavica, DIERKY } = require('./nacitaj.cjs')(['sim.js', 'lavica.js', 'ulohy.js'], 'ULOHY,Lavica,DIERKY');
const bl = (x, y, tol = .02) => assert.ok(Math.abs(x - y) <= Math.abs(y) * tol + 1e-9, `${x} nie je ${y}`);
const novy = (id, r) => new Lavica(ULOHY[id], r);
const volna = (L, n) => DIERKY.find(h => h.n == n && !L.obsadena(h));
const daj = (L, k, a, b) => { const p = L.pridaj(k, volna(L, a), volna(L, b)); assert.ok(p, `diel ${k} sa nedá osadiť`); return p; };
const hroty = (L, a, b, rezim = 'V') => { L.nastavRezim(rezim); L.hrotNa('r', { n: a }); L.hrotNa('b', { n: b }); return L.meranie()?.val; };
const kanal = (L, k, n) => L.kanalNa(k, { n });

test('1.1 mäkký delič: tabuľka a obe zlé riešenia', () => {
  for (const [a, b, u, ciele] of [['R20000', 'R10000', 1.8, '100'], ['R2000', 'R1000', 2.81, '111'], ['R200', 'R100', 2.98, '110']]) {
    const L = novy('1.1'); daj(L, 'AM', '+', 't3'); daj(L, a, 't3', 't8'); daj(L, b, 't8', '-'); L.zapni(); hroty(L, 't8', '-');
    daj(L, 'SEN', 't8', '-'); assert.equal(L.on, false); L.zapni(); bl(hroty(L, 't8', '-'), u); assert.equal(L.ciele.map(Number).join(''), ciele);
    if (ciele == '111') assert.equal(L.hviezdy, 3);
  }
});
test('1.1 cieľ z jedného deliča neplatí pre iný', () => {
  const L = novy('1.1'); daj(L, 'R20000', '+', 't8'); daj(L, 'R10000', 't8', '-'); L.zapni(); hroty(L, 't8', '-'); assert.ok(L.ciele[0]);
  L.P.slice().forEach(p => L.odober(p.id)); daj(L, 'R200', '+', 't8'); daj(L, 'R100', 't8', '-'); L.hrotNa('r', null); L.zapni(); assert.ok(!L.ciele[0]);
});
test('1.2 trpezlivý kondenzátor: časy a prepólovanie', () => {
  for (const [c, t, ok] of [['C47u', .472, false], ['C100u', 1.003, true], ['C220u', 2.207, false]]) {
    const L = novy('1.2'); daj(L, 'R10000', '+', 't8'); daj(L, c, 't8', '-'); L.zapni(); kanal(L, 1, 't8'); L.kurzor(0, t / 4); bl(L.citaj(0)[1], 5.7); assert.equal(L.hotovo, ok);
  }
  const L = novy('1.2'); daj(L, 'R10000', '+', 't8'); const c = daj(L, 'C100u', '-', 't8'); L.zapni(); assert.ok(c.zly); assert.match(L.sprava, /Prásk/);
});
test('1.3 filter: štyri kombinácie a horná priepust', () => {
  for (const [r, c, ok] of [['R1000', 'C10n', false], ['R1000', 'C100n', true], ['R10000', 'C10n', true], ['R10000', 'C100n', false]]) {
    const L = novy('1.3'); daj(L, r, '+', 't8'); daj(L, c, 't8', '-'); L.zapni(); kanal(L, 1, '+'); kanal(L, 2, 't8'); assert.equal(L.hotovo, ok);
  }
  const L = novy('1.3'); daj(L, 'C100n', '+', 't8'); daj(L, 'R1000', 't8', '-'); L.zapni(); kanal(L, 1, '+'); kanal(L, 2, 't8'); assert.ok(!L.hotovo); assert.match(L.sprava, /horná priepust/);
});
test('2.2 krivky diód ampérmetrom aj cez úbytok na rezistore', () => {
  for (const r of [.1, .9]) for (const am of [true, false]) {
    const L = novy('2.2', () => r), sch = L.st.sch;
    for (const k of ['A', 'B']) {
      am ? daj(L, 'AM', '+', 't3') : daj(L, 'w', '+', 't3'); daj(L, 'R1000', 't3', 't8'); daj(L, k, 't8', '-'); L.zapni();
      const u0 = k == sch ? [.34, 1.3, 10.37] : [.7, 1.66, 10.72];
      for (const u of u0) { L.nastavZdroj(u); hroty(L, 't8', '-'); if (!am) hroty(L, 't3', 't8'); }
      L.P.slice().forEach(p => L.odober(p.id)); L.nastavZdroj(0);
    }
    assert.ok(L.ciele[0] && L.ciele[1]); bl(L.st.body[sch][.01].U, .357, .03); L.odpovedz([sch]); assert.ok(L.hotovo); assert.equal(L.hviezdy, 3);
  }
});
test('2.3 triedič: hodnoty a triedenie', () => {
  const L = novy('2.3'); L.st.stav.forEach((s, i) => {
    daj(L, 'R1000', '+', 't8'); const d = daj(L, 'D' + (i + 1), 't8', '-'); L.zapni(); const u = hroty(L, 't8', '-'); L.otoc(d.id); L.zapni(); const z = hroty(L, 't8', '-');
    if (s == 'dobrá') { bl(u, .711); bl(z, 9); } if (s == 'skrat') { assert.ok(u < .01 && z < .01); } if (s == 'prerušená') { bl(u, 9); bl(z, 9); }
    L.P.slice().forEach(p => L.odober(p.id));
  });
  assert.ok(L.ciele[0]); L.odpovedz(['dobrá', 'dobrá', 'dobrá', 'dobrá', 'dobrá']); assert.ok(!L.hotovo); L.odpovedz(L.st.stav); assert.ok(L.hotovo); assert.equal(L.hviezdy, 2);
});
test('3.1 LED: riešenie, zhorenie, otočenie, poistka', () => {
  const L = novy('3.1'); daj(L, 'R560', '+', 't8'); daj(L, 'LED', 't8', 't12'); const w = daj(L, 'w', 't12', '-'); L.zapni(); bl(hroty(L, 't8', 't12'), 2.01); L.odober(w.id); L.zapni(); bl(hroty(L, 't12', '-', 'mA'), .01244); assert.ok(L.hotovo); assert.equal(L.hviezdy, 3);
  const M = novy('3.1'); daj(M, 'R220', '+', 't8'); const l = daj(M, 'LED', 't8', '-'); M.zapni(); assert.ok(l.zly); assert.match(M.sprava, /31 mA/);
  const N = novy('3.1'); daj(N, 'R560', '+', 't8'); daj(N, 'LED', '-', 't8'); N.zapni(); assert.match(N.sprava, /naopak/);
  hroty(N, '+', '-', 'mA'); assert.equal(N.poistka, false); assert.equal(N.displej(), 'POISTKA'); N.vymenPoistku(); assert.equal(N.poistka, false); N.nastavRezim('V'); N.vymenPoistku(); assert.ok(N.poistka);
});
const mostik = (L, zle) => { daj(L, 'Si', '~1', '+'); daj(L, 'Si', '~2', '+'); zle ? daj(L, 'Si', '~1', '-') : daj(L, 'Si', '-', '~1'); daj(L, 'Si', '-', '~2'); };
test('3.2 mostík: riešenie, skrat a polovičné riešenie', () => {
  const L = novy('3.2'); mostik(L); daj(L, 'Z1000', '+', '-'); L.zapni(); kanal(L, 1, '+'); assert.ok(L.ciele[0]); L.kurzor(0, .005 / .04); assert.ok(L.hotovo);
  const M = novy('3.2'); mostik(M, true); daj(M, 'Z1000', '+', '-'); M.zapni(); assert.ok(M.znicene > 0); assert.match(M.sprava, /Dióda zhorela/);
  const N = novy('3.2'); daj(N, 'Si', '~1', '+'); daj(N, 'w', '~2', '-'); daj(N, 'Z1000', '+', '-'); N.zapni(); kanal(N, 1, '+'); assert.ok(!N.ciele[0]); assert.match(N.sprava, /druhá polvlna/);
});
test('3.3 kondenzátor za mostíkom', () => {
  for (const [c, ok, zle] of [['C10u', false], ['C100u', false], ['C220u', true], ['C470u', true], ['C4700u', false, true]]) {
    const L = novy('3.3'); daj(L, c, '+', '-'); L.zapni(); kanal(L, 1, '+'); assert.equal(L.znicene > 0, !!zle, c); if (zle) continue;
    let a = 0, b = 0; for (let i = 0; i <= 1000; i++) { const u = L.stopa(1, i / 1000 * .04); if (u < L.stopa(1, a * .04)) a = i / 1000; if (u > L.stopa(1, b * .04)) b = i / 1000; }
    L.kurzor(0, a); L.kurzor(1, b); assert.equal(L.hotovo, ok, c);
  }
  const L = novy('3.3'), c = daj(L, 'C220u', '-', '+'); L.zapni(); assert.ok(c.zly);
});
test('3.4 stabilizátor: tabuľka, chýbajúci rezistor, otočená dióda', () => {
  for (const [r, c9, c12] of [['R100', 1, 0], ['R220', 1, 1], ['R330', 1, 1], ['R1000', 0, 1]]) {
    const L = novy('3.4'); daj(L, r, '+', 't8'); daj(L, 'ZD', 't12', 't8'); daj(L, 'AM', 't12', '-'); const z = daj(L, 'Z1000', 't8', '-'); L.zapni(); L.odober(z.id); L.zapni(); L.nastavZdroj(12);
    assert.deepEqual(L.ciele.map(Number), [c9, c12], r); assert.equal(L.znicene, 0);
  }
  const L = novy('3.4'), d = daj(L, 'ZD', '-', '+'); L.zapni(); assert.ok(d.zly); const M = novy('3.4'); daj(M, 'R220', '+', 't8'); daj(M, 'ZD', 't8', '-'); M.zapni(); assert.match(M.sprava, /priepustnom/);
});
test('cvičenie 01: V-A metóda a protokol s čiarkou', () => {
  const L = novy('L1a', () => .3); daj(L, 'AM', '+', 't3'); daj(L, 'RX', 't3', '-'); L.zapni(); hroty(L, 't3', '-'); for (const u of [1, 2, 4, 6, 8]) L.nastavZdroj(u); assert.ok(L.ciele[0]);
  assert.deepEqual(L.protokol(['100']), [false]); assert.deepEqual(L.protokol(['']), [false]); assert.deepEqual(L.protokol([' 960,0 ']), [true]); assert.ok(L.hotovo);
});
test('cvičenie 02: medzný kmitočet', () => {
  const L = novy('L1b'); daj(L, 'R10000', '+', 't8'); daj(L, 'C10n', 't8', '-'); L.zapni(); kanal(L, 1, '+'); kanal(L, 2, 't8'); assert.ok(!L.ciele[0]); assert.deepEqual(L.protokol(['1,59', '-45']), [null, null]); L.nastavF(1600); assert.ok(L.ciele[0]); L.protokol(['1,59', '−45']); assert.ok(L.hotovo);
});
test('cvičenie 03: charakteristiky a dynamický odpor', () => {
  const L = novy('L2');
  for (const [k, us] of [['Si', [.54, .68, 1.48, 8.93, 10.58]], ['Sch', [.19, .32, 1.12, 8.58, 10.23]]]) { daj(L, 'AM', '+', 't3'); daj(L, 'R820', 't3', 't8'); daj(L, k, 't8', '-'); L.zapni(); hroty(L, 't8', '-'); us.forEach(u => L.nastavZdroj(u)); L.P.slice().forEach(p => L.odober(p.id)); L.nastavZdroj(0); }
  assert.ok(L.ciele[0] && L.ciele[1], JSON.stringify(L.st.body)); assert.deepEqual(L.protokol(['71,4', '2,36', '35,7', '2,36']), [true, true, true, true]);
});
test('cvičenie 03: jednocestný usmerňovač', () => {
  const L = novy('L3a'); daj(L, 'Si', '+', 't8'); daj(L, 'Z10000', 't8', '-'); kanal(L, 1, 't8'); for (const c of ['C1u', 'C10u', 'C47u']) { const p = daj(L, c, 't8', '-'); L.zapni(); L.odober(p.id); }
  assert.ok(L.ciele[0]); L.protokol(['115', '14,8', '3,2']); assert.ok(L.hotovo, JSON.stringify(L.st.r));
});
test('cvičenie 04: činiteľ stabilizácie', () => {
  const L = novy('L3b'); daj(L, 'R220', '+', 't8'); daj(L, 'ZDr', '-', 't8'); daj(L, 'Z1000', 't8', '-'); L.zapni(); bl(hroty(L, 't8', '-'), 5.17, .003); L.nastavZdroj(12); bl(L.meranie().val, 5.3, .003); L.protokol(['5,17', '5.30', '13,3']); assert.ok(L.hotovo);
  assert.deepEqual(L.protokol(['5,17', '5,30', '23']), [true, true, false]);
});
test('do hĺbky: skrytý odpor', () => {
  const L = novy('H2b'); daj(L, 'AM', '+', 't3'); daj(L, 'R100', 't3', 't8'); daj(L, 'Drs', 't8', '-'); L.zapni(); hroty(L, 't8', '-'); L.nastavZdroj(.76); L.nastavZdroj(10.97); assert.ok(L.ciele[0]);
  const a = L.st.body.Drs[1e-3], b = L.st.body.Drs[.1]; bl(((b.U - a.U) - .02585 * Math.log(b.I / a.I)) / (b.I - a.I), 1); L.protokol(['1']); assert.ok(L.hotovo);
});
test('do hĺbky: relé bez diódy, s diódou a s otočenou diódou', () => {
  const L = novy('H3a'), s = daj(L, 'SP', 't8', '-'); L.zapni(); assert.ok(s.zly && L.ciele[0]); assert.match(L.sprava, /prerazil/); L.odober(s.id); daj(L, 'SP', 't8', '-'); const d = daj(L, 'Si', 't8', '+'); L.zapni(); assert.ok(L.ciele[1], L.sprava); kanal(L, 1, 't8'); L.kurzor(0, .0104 / .04); assert.ok(L.hotovo);
  L.otoc(d.id); L.zapni(); assert.ok(d.zly);
});
test('do hĺbky: zdvojovač', () => {
  const L = novy('H3b'); daj(L, 'Si', '~1', '+'); daj(L, 'Si', '-', '~1'); daj(L, 'C100u', '+', 't8'); daj(L, 'C100u', 't8', '-'); daj(L, 'w', '~2', 't8'); L.zapni(); bl(hroty(L, '+', '-'), 18.7); assert.ok(L.ciele[0]); daj(L, 'Z1000', '+', '-'); L.zapni(); assert.ok(L.hotovo); assert.ok(L.meranie().val > 13 && L.meranie().val < 18, L.meranie().val);
});
test('drôty spájajú uzly: riešenie s premostením sa uzná', () => {
  const L = novy('3.2'); mostik(L); daj(L, 'Z1000', 't20', 't22'); daj(L, 'w', '+', 't20'); daj(L, 'w', 't22', 'b22'); daj(L, 'w', 'b22', '-'); L.zapni(); kanal(L, 1, 't20'); L.kurzor(0, .005 / .04); assert.ok(L.hotovo, L.sprava);
  const M = novy('1.1'); daj(M, 'R2000', '+', 't8'); daj(M, 'w', 't8', 'b8'); daj(M, 'R1000', 'b8', 'b9'); daj(M, 'w', 'b9', '-'); daj(M, 'SEN', 't8', 't12'); daj(M, 'w', 't12', 'b9'); M.zapni(); bl(hroty(M, 'b8', '-'), 2.81); assert.ok(M.ciele[1]); hroty(M, '+', 'b8'); assert.ok(M.ciele[2]);
});
test('stôl: zmena pod napätím, krok späť, skrat drôtom, prázdne pole', () => {
  const L = novy('1.1'); L.zapni(); assert.equal(L.meranie(), null); const p = daj(L, 'w', '+', '-'); assert.ok(!L.on); L.zapni(); assert.ok(!L.on); assert.equal(L.znicene, 0); assert.match(L.sprava, /skratované/);
  L.spat(); assert.equal(L.P.length, 0); assert.equal(L.pridaj('R100', DIERKY[2], DIERKY.find(h => h != DIERKY[2] && h.n == DIERKY[2].n)), null); assert.ok(p);
});
test('žiadna úloha sa nesplní sama na prázdnom stole', () => { for (const id in ULOHY) if (!ULOHY[id].scena) { const L = novy(id); L.zapni(); hroty(L, '+', '-'); kanal(L, 1, '+'); kanal(L, 2, '-'); assert.ok(!L.hotovo, id); } });

// ---- nájdené pri nezávislej kontrole ----
test('3.3 zhorené diódy: cieľ sa neuzná a pevné diely sa dajú vymeniť', () => {
  const L = novy('3.3'), c = daj(L, 'C4700u', '+', '-'); L.zapni(); kanal(L, 1, '+'); L.kurzor(0, .3); assert.deepEqual(L.ciele, [false, false]); assert.ok(L.P.some(p => p.skrat));
  L.odober(c.id); L.P.filter(p => p.zly).forEach(p => L.odober(p.id)); assert.ok(!L.P.some(p => p.zly)); daj(L, 'C220u', '+', '-'); L.zapni(); assert.ok(L.ciele[0]);
});
test('2.2 bod sa nezloží z dvoch rôznych obvodov ani zo záverného smeru', () => {
  const L = novy('2.2', () => .9), d = daj(L, 'A', 't8', 't12'); daj(L, 'R1000', '+', 't8'); L.zdroj = 1.66; L.zapni(); hroty(L, 't8', 't12'); hroty(L, '+', 't8'); daj(L, 'w', 't12', '-'); L.zapni(); assert.deepEqual(L.st.body.A, {});
  L.otoc(d.id); L.zapni(); hroty(L, 't8', 't12'); hroty(L, '+', 't8'); L.otoc(d.id); L.zapni(); assert.deepEqual(L.st.body.A, {}); hroty(L, 't8', 't12'); assert.ok(Object.values(L.st.body.A)[0].U < .8);
});
test('2.3 nezapojená dióda sa nepočíta', () => { const L = novy('2.3'); daj(L, 'R1000', '+', 't8'); daj(L, 'D1', 't8', 't12'); L.zapni(); hroty(L, 't8', 't12'); assert.match(L.sprava, /netečie prúd/); assert.deepEqual(L.st.videne, {}); });
test('3.4 záťaž na zlom mieste a odpojená záťaž', () => {
  const L = novy('3.4'); daj(L, 'R330', '+', 't8'); daj(L, 'R220', 't8', 't10'); daj(L, 'ZD', 't12', 't10'); daj(L, 'AM', 't12', '-'); daj(L, 'Z1000', '+', '-'); L.zapni(); assert.ok(!L.ciele[0]);
  const M = novy('3.4'); daj(M, 'R220', '+', 't8'); daj(M, 'ZD', 't12', 't8'); daj(M, 'AM', 't12', '-'); daj(M, 'Z1000', 't8', 't15'); const w = daj(M, 'w', 't15', '-'); M.zapni(); assert.ok(M.ciele[0]); M.odober(w.id); M.zapni(); M.nastavZdroj(12); assert.ok(M.hotovo);
});
test('rozsah 10 A nestačí na miliampéry', () => { const L = novy('3.1'); daj(L, 'R560', '+', 't8'); daj(L, 'LED', 't8', 't12'); L.zapni(); hroty(L, 't12', '-', 'A'); assert.equal(L.displej(), '0,01 A'); assert.ok(!L.ciele[2]); hroty(L, 't12', '-', 'mA'); assert.ok(L.ciele[2]); });
test('cvičenie 02 prijme kmitočet, ktorý hráč naozaj nastavil', () => { for (const f of [1510, 1690]) { const L = novy('L1b'); daj(L, 'R10000', '+', 't8'); daj(L, 'C10n', 't8', '-'); L.zapni(); kanal(L, 1, '+'); kanal(L, 2, 't8'); L.nastavF(f); assert.deepEqual(L.protokol([String(f / 1000), '-45']), [true, true]); } });
test('zdvojovač funguje aj v druhom učebnicovom zapojení', () => { const L = novy('H3b'); daj(L, 'C100u', 't8', '~1'); daj(L, 'w', '~2', '-'); daj(L, 'Si', '-', 't8'); daj(L, 'Si', 't8', '+'); daj(L, 'C100u', '+', '-'); L.zapni(); bl(hroty(L, '+', '-'), 18.7); assert.ok(L.ciele[0]); });
