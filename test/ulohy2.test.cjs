// Hrá úlohy miestností 4 až 8: správne riešenia, typické omyly a hodnoty z dizajnu
const { test } = require('node:test'), assert = require('assert');
const { ULOHY, MIESTNOSTI, Lavica, DIERKY } = require('./nacitaj.cjs')(['sim.js', 'lavica.js', 'ulohy.js', 'ulohy2.js'], 'ULOHY,MIESTNOSTI,Lavica,DIERKY');
Lavica.naramok = true;
const novy = (id, r) => new Lavica(ULOHY[id], r), D = id => DIERKY.find(h => h.id == id), volna = (L, n) => DIERKY.find(h => h.n == n && !L.obsadena(h));
const daj = (L, k, a, b) => { const p = b ? L.pridaj(k, volna(L, a), volna(L, b)) : L.pridaj(k, D(a)); assert.ok(p, `${k} ${a} ${b}: ${L.sprava}`); return p; };
const hroty = (L, a, b, rez = 'V') => { L.nastavRezim(rez); L.hrotNa('r', { n: a }); L.hrotNa('b', { n: b }); return L.meranie()?.val; }, kan = (L, a, b) => { if (a) L.kanalNa(1, { n: a }); if (b) L.kanalNa(2, { n: b }); };
const c = L => L.ciele.map(Number).join(''), bl = (x, y, tol = .03) => assert.ok(Math.abs(x - y) <= Math.abs(y) * tol, `${x} nie je ${y}`);

test('4.2 spínač: 10 kΩ vyhovuje, 1 kΩ a 100 kΩ nie', () => {
  for (const [rb, ok] of [['R1000', '110'], ['R10000', '111'], ['R100000', '000']]) { const L = novy('4.2'); daj(L, 'NPN', 't10.2'); daj(L, 'w', 't10', '-'); daj(L, rb, '~1', 't11'); daj(L, 'R220', '+', 't16'); daj(L, 'LED', 't16', 't12'); L.zapni(); hroty(L, 't12', 't10'); hroty(L, '~1', 't11'); assert.equal(c(L), ok, rb); }
  const L = novy('4.2'), q = daj(L, 'NPN', 't10.2'); daj(L, 'w', 't10', '-'); daj(L, 'w', '~1', 't11'); daj(L, 'R220', '+', 't12'); L.zapni(); assert.ok(q.zly || !L.on);
});
test('4.3 meranie β a protokol', () => {
  const L = novy('4.3', () => .4); daj(L, 'NPN', 't10.2'); daj(L, 'w', 't10', '-'); daj(L, 'R100000', '~1', 't11'); daj(L, 'AM', '+', 't16'); daj(L, 'R1000', 't16', 't12'); L.zapni(); L.nastavZdroj(6); for (let u = .8; u < 2.5; u += .01) { L.nastavPar('ub', u); if (L.I(L.P[0]) >= 9.9e-4) break; } hroty(L, 't12', 't10'); assert.equal(c(L), '100'); hroty(L, '~1', 't11'); assert.equal(c(L), '110'); bl(L.st.beta, 184 * 1.04, .02); L.protokol([String(L.st.beta).replace('.', ',')]); assert.ok(L.hotovo);
});
test('cvičenie 05: h21 a h22', () => {
  const L = novy('L4'); daj(L, 'NPN', 't10.2'); daj(L, 'w', 't10', '-'); daj(L, 'R100000', '~1', 't15'); daj(L, 'AM', 't15', 't11'); daj(L, 'AM', '+', 't12'); L.zapni(); hroty(L, 't12', 't10'); L.nastavPar('ub', 2); L.nastavPar('ub', 3); assert.ok(L.ciele[0]); L.nastavZdroj(11); assert.ok(L.ciele[1]); bl(L.st.h21[0], 208, .03); assert.ok(L.st.h22[0] > 20 && L.st.h22[0] < 60); L.protokol([L.st.h21[0], L.st.h22[0]]); assert.ok(L.hotovo);
});
test('do hĺbky 4: séria kusov a opačný tranzistor', () => {
  const L = novy('H4a'); for (const del of [false, true]) for (const q of ['Q100', 'Q300']) { L.P.slice().forEach(p => L.odober(p.id)); daj(L, q, 't10.2'); daj(L, 'R1000', '+', 't12'); if (del) { daj(L, 'R200', 't10', '-'); daj(L, 'R30000', '+', 't11'); daj(L, 'R6800', 't11', '-'); } else { daj(L, 'w', 't10', '-'); daj(L, 'R390000', '+', 't11'); } L.zapni(); hroty(L, '+', 't12'); }
  assert.equal(c(L), '11');
  const M = novy('H4b'), q = daj(M, 'NPN', 't10.2'); daj(M, 'w', 't10', '-'); daj(M, 'R100000', '~1', 't15'); daj(M, 'AM', 't15', 't11'); daj(M, 'AM', '+', 't12'); M.zapni(); assert.equal(c(M), '100'); M.otoc(q.id); M.zapni(); assert.equal(c(M), '110'); bl(M.st.o, 4, .1); M.protokol([String(M.st.n), '4']); assert.ok(M.hotovo);
});
test('5: bez náramku sa MOSFET nedá osadiť', () => { Lavica.naramok = false; const L = novy('5.2'); assert.equal(L.pridaj('MD', D('t10.2')), null); assert.match(L.sprava, /náramok/); Lavica.naramok = true; });
test('5.2 ochudobňovací MOSFET', () => { const L = novy('5.2'); daj(L, 'MD', 't10.2'); daj(L, 'w', '~1', 't10'); daj(L, 'AM', '+', 't11'); daj(L, 'w', 't12', '-'); L.zapni(); assert.equal(c(L), '10'); L.nastavPar('ug', -1); assert.equal(c(L), '10'); L.nastavPar('ug', -1.86); assert.equal(c(L), '11'); });
test('5.3 spínač motora podľa tabuľky', () => {
  for (const [u, P, ok] of [[3.3, .45, 0], [5, .167, 1], [10, .062, 1]]) { const L = novy('5.3'); daj(L, 'NMOS', 't10.2'); daj(L, 'w', '~1', 't10'); daj(L, 'Z11', '+', 't11'); const w = daj(L, 'w', 't12', '-'); L.nastavPar('ug', u); L.zapni(); hroty(L, 't11', 't12'); assert.equal(L.ciele[1], !!ok); bl(L.U(L.P[0]) * L.I(L.P[0]), P, .06); L.odober(w.id); L.zapni(); hroty(L, 't12', '-', 'A'); assert.ok(L.ciele[0]); }
  const L = novy('5.3'), q = daj(L, 'NMOS', 't10.2'); daj(L, 'w', '~1', 't10'); daj(L, 'Z11', '+', 't12'); daj(L, 'w', 't11', '-'); L.zapni(); assert.match(L.sprava, /parazitnú/); assert.ok(q);
});
test('cvičenie 06: gm a ro', () => { const L = novy('L5'); daj(L, 'MD', 't10.2'); daj(L, 'w', '~1', 't10'); daj(L, 'AM', '+', 't11'); daj(L, 'w', 't12', '-'); L.zapni(); L.nastavPar('ug', -.1); L.nastavPar('ug', .1); L.nastavPar('ug', 0); L.nastavZdroj(5); L.nastavZdroj(15); assert.equal(c(L), '110'); L.protokol(['2,2', '50']); assert.ok(L.hotovo); });
test('do hĺbky 5: prúdový zdroj a ochrana proti prepólovaniu', () => {
  for (const [r, ok] of [['R220', '00'], ['R560', '11'], ['R1200', '00']]) { const L = novy('H5a'); daj(L, 'MD', 't10.2'); daj(L, 'w', 't10', '-'); daj(L, 'AM', '+', 't11'); daj(L, r, 't12', '-'); L.zapni(); L.nastavZdroj(20); assert.equal(c(L), ok, r); }
  const L = novy('H5b'); const d = daj(L, 'Si', '+', 't8'); daj(L, 'Z11', 't8', '-'); L.zapni(); hroty(L, '+', 't8'); assert.equal(c(L), '100'); L.odober(d.id); daj(L, 'PMOS', 't10.2'); daj(L, 'w', 't10', '-'); daj(L, 'w', '+', 't11'); daj(L, 'w', 't12', 't8'); L.zapni(); hroty(L, 't11', 't12'); assert.equal(c(L), '110'); L.nastavPar('pol', -12); assert.equal(c(L), '111'); assert.equal(L.znicene, 0);
  const M = novy('H5b'); daj(M, 'PMOS', '!'.length ? 't10.2' : ''); daj(M, 'w', 't10', '-'); daj(M, 'w', '+', 't12'); daj(M, 'Z11', 't11', '-'); M.zapni(); M.nastavPar('pol', -12); assert.equal(M.znicene, 1); assert.match(M.sprava, /Spotrebič/);
});
test('6.1 pokojový bod', () => { const L = novy('6.1'); L.zapni(); kan(L, null, 'b19'); assert.equal(c(L), '00'); assert.match(L.sprava, /malý prúd/); L.nastavPar('r2', 10); assert.match(L.sprava, /orezaná/); L.nastavPar('r2', 6.8); assert.equal(c(L), '10'); hroty(L, 't14', 't12'); assert.ok(L.hotovo); bl(L.meranie().val, 3.93, .03); });
test('6.2 kondenzátor v emitore', () => { const L = novy('6.2'); L.zapni(); kan(L, 'b7', 'b19'); assert.equal(c(L), '100'); daj(L, 'C470u', 't12', '-'); L.zapni(); assert.equal(c(L), '110'); L.protokol(['4,4', '-168']); assert.ok(L.hotovo, L.st.bez + ' ' + L.st.s); });
test('6.3 servis: hodnoty porúch a počet meraní', () => {
  const L = novy('6.3'); L.zapni(); hroty(L, 't14', 't12'); const u = {}; for (const i of [0, 1, 2]) { L.prepni(i); u[L.st.por[i]] = L.U(L.P.find(p => p.k == 'NPN')); } bl(u.R1, 10, .01); assert.ok(u.R2 < .3); bl(u.CE, 3.93); assert.ok(L.ciele[0]);
  const S = { R1: 'prerušený R1', R2: 'prerušený R2', CE: 'odpojený kondenzátor' }; L.odpovedz(L.st.por.map(p => S[p])); assert.ok(L.hotovo); assert.equal(L.hviezdy, 3); for (let i = 0; i < 7; i++) L.u.meranie(L); assert.equal(L.znicene, 1);
});
test('cvičenie 07: návrh zosilňovača podľa nápovedy pre každé zadanie', () => {
  for (const [r, re, rc, r2, r1] of [[0, 'R750', 'R1800', 'R22000', 'R68000'], [.3, 'R510', 'R1200', 'R15000', 'R47000'], [.6, 'R390', 'R910', 'R11000', 'R36000'], [.9, 'R300', 'R680', 'R9100', 'R27000']]) {
    const L = novy('L6', () => r); daj(L, 'NPN', 't12.4'); daj(L, re, 't12', '-'); daj(L, rc, '+', 't14'); daj(L, r1, '+', 't13'); daj(L, r2, 't13', '-'); daj(L, 'C10u', 't13', 'b7'); daj(L, 'w', 'b7', '~1'); daj(L, 'C470u', 't12', '-'); daj(L, 'C10u', 't14', 'b19'); daj(L, 'Z10000', 'b19', '-'); L.zapni();
    hroty(L, '+', 't14'); hroty(L, 't14', 't12'); kan(L, '~1', 'b19'); assert.equal(c(L), '1110', `${L.st.ic} mA: ${L.st.mic} ${L.st.mu} ${L.st.ma}`); L.protokol([L.st.mic, L.st.mu, -L.st.ma].map(String)); assert.ok(L.hotovo);
  }
});
test('do hĺbky 6: presne 45 a emitorový sledovač', () => {
  for (const [r, ok] of [['R10', 0], ['R15', 1], ['R22', 0]]) { const L = novy('H6a'); const w = daj(L, 'w', 't12', 'b12'); L.zapni(); kan(L, 'b7', 'b19'); assert.equal(c(L), '10', L.sprava); const s = L.st.x[1]; L.odober(w.id); daj(L, r, 't12', 'b12'); L.zapni(); assert.equal(L.ciele[1], !!ok, r + L.st.x); assert.ok(L.st.x[1] < s / 3); }
  const L = novy('H6b'), k = daj(L, 'C470u', 't19', 't22'); daj(L, 'Z100', 't22', '-'); L.zapni(); kan(L, 'b7', 't22'); assert.equal(c(L), '10', L.sprava); L.odober(k.id); daj(L, 'NPN', 'b21.2'); daj(L, 'w', 'b22', 't19'); daj(L, 'w', 'b23', '+'); daj(L, 'R220', 'b21', '-'); daj(L, 'C470u', 'b21', 't22'); L.zapni(); assert.equal(c(L), '11', L.sprava);
});
test('7.1 delenie prúdu', () => { const L = novy('7.1'); L.zapni(); assert.equal(c(L), '0000'); L.nastavPar('u1', 120); assert.equal(c(L), '0010'); L.nastavPar('u1', 0, true); L.nastavPar('u2', 0, true); assert.equal(c(L), '0010'); L.nastavPar('u2', 0); assert.equal(c(L), '1010'); L.nastavPar('u1', 26); assert.equal(c(L), '1110'); L.odpovedz(['10 mV']); assert.ok(L.hotovo); });
test('7.2 brum podľa tabuľky', () => { for (const [k, p, ok] of [['R11000', 2.1, '10'], ['IZ0', 19, '00'], ['IZ100', 90, '01'], ['IZ220', 165, '01']]) { const L = novy('7.2'); assert.ok(L.pridaj(k, D('t20.3'), D('b20.0'))); L.zapni(); kan(L, null, 't15'); bl(L.st.x[0] / L.st.x[1], p, .1); assert.equal(c(L), ok, k); } });
test('7.3 prúdové zrkadlo', () => {
  const L = novy('7.3'); daj(L, 'NPN', 't10.2'); daj(L, 'NPN', 't16.2'); daj(L, 'w', 't10', '-'); daj(L, 'w', 't16', '-'); daj(L, 'w', 't11', 't17'); daj(L, 'w', 't11', 't12'); daj(L, 'R11000', '+', 't12'); daj(L, 'AM', 't22', 't18'); const z = daj(L, 'Z10000', '+', 't22'); L.zapni(); assert.equal(c(L), '10', L.sprava); L.odober(z.id); daj(L, 'Z1000', '+', 't22'); L.zapni(); assert.equal(c(L), '11', L.sprava);
  const M = novy('7.3'); daj(M, 'R11000', '+', 't8'); daj(M, 'Z1000', 't8', 't9'); daj(M, 'AM', 't9', '-'); M.zapni(); assert.equal(c(M), '00');
});
test('meranie CMRR', () => { const L = novy('L7'); L.zapni(); hroty(L, 't15', '-'); for (const [a, b] of [[10, -10], [-10, 10], [500, 500], [-500, -500]]) { L.nastavPar('u1', a, true); L.nastavPar('u2', b); } assert.equal(c(L), '110'); bl(L.st.ad, 90, .08); bl(L.st.ac, .45, .05); L.protokol([L.st.ad, L.st.ac, L.st.ad / L.st.ac].map(String)); assert.ok(L.hotovo); });
test('do hĺbky 7: teplé zrkadlo a aktívna záťaž', () => {
  const L = novy('H7a'); const a = daj(L, 'w', 't10', '-'), b = daj(L, 'w', 't14', '-'); L.zapni(); assert.equal(c(L), '10', L.sprava); L.odober(a.id); L.odober(b.id); for (const [r, ok] of [['R100', 0], ['R1000', 0], ['R220', 1]]) { const x = daj(L, r, 't10', '-'), y = daj(L, r, 't14', '-'); L.zapni(); assert.equal(L.ciele[1], !!ok, r + L.sprava); L.odober(x.id); L.odober(y.id); }
  const M = novy('H7b'), x = daj(M, 'R10000', '+', 't6'), y = daj(M, 'R10000', '+', 't12'); M.zapni(); kan(M, null, 't12'); assert.equal(c(M), '10', M.sprava); M.odober(x.id); M.odober(y.id); daj(M, 'PNP', 'b2.2'); daj(M, 'PNP', 'b14.2'); daj(M, 'w', 'b2', '+'); daj(M, 'w', 'b14', '+'); daj(M, 'w', 'b3', 'b15'); daj(M, 'w', 'b3', 'b4'); daj(M, 'w', 'b4', 't6'); daj(M, 'w', 'b16', 't12'); M.zapni(); assert.equal(c(M), '11', M.sprava);
});
const oz = (id, r) => { const L = novy(id, r); daj(L, 'OZ', 'b10.0'); daj(L, 'w', 't10', '+'); daj(L, 'w', 'b13', '~1'); return L; };
test('8.1 predloha, orezanie, zámena vstupov a chýbajúce napájanie', () => {
  const L = oz('8.1'); daj(L, 'w', 'b12', '-'); const a = daj(L, 'R10000', '~2', 'b11'), b = daj(L, 'R20000', 'b11', 'b10'); L.zapni(); kan(L, '~2', 'b10'); assert.equal(c(L), '100', L.sprava); L.odober(a.id); L.odober(b.id); daj(L, 'R20000', '~2', 'b11'); daj(L, 'R100000', 'b11', 'b10'); L.zapni(); assert.equal(c(L), '110'); L.nastavPar('a', 4); assert.ok(L.hotovo);
  const M = novy('8.1'); daj(M, 'OZ', 'b10.0'); daj(M, 'w', 'b12', '-'); daj(M, 'R10000', '~2', 'b11'); daj(M, 'R20000', 'b11', 'b10'); M.zapni(); assert.match(M.sprava, /napájanie/);
  const N = oz('8.1'); daj(N, 'w', 'b11', '-'); daj(N, 'R10000', '~2', 'b12'); daj(N, 'R20000', 'b12', 'b10'); N.zapni(); kan(N, null, 'b10'); assert.equal(c(N), '000'); assert.match(N.sprava, /doraz/);
});
test('8.1 funguje aj druhý zosilňovač v puzdre', () => { const L = oz('8.1'); daj(L, 'w', 't13', '-'); daj(L, 'R10000', '~2', 't12'); daj(L, 'R20000', 't12', 't11'); L.zapni(); kan(L, null, 't11'); assert.equal(c(L), '100', L.sprava); });
test('8.2 senzor s veľkým odporom', () => { const L = oz('8.2'); daj(L, 'w', 'b12', '-'); daj(L, 'R10000', '~2', 'b11'); daj(L, 'R100000', 'b11', 'b10'); L.zapni(); hroty(L, 'b10', '-'); assert.equal(c(L), '00'); assert.match(L.sprava, /zaťažuje/); const M = oz('8.2'); daj(M, 'w', '~2', 'b12'); daj(M, 'R10000', 'b11', '-'); daj(M, 'R91000', 'b11', 'b10'); M.zapni(); hroty(M, 'b10', '-'); assert.equal(c(M), '01'); hroty(M, '~2', '-'); assert.equal(c(M), '11'); });
test('8.3 hysterézia', () => { for (const [r, ok] of [[null, '10'], ['R1000000', '00'], ['R100000', '01'], ['R10000', '00']]) { const L = oz('8.3'); daj(L, 'w', '~2', 'b11'); if (r) { daj(L, 'R10000', 'b12', '-'); daj(L, r, 'b12', 'b10'); } else daj(L, 'w', 'b12', '-'); L.zapni(); kan(L, '~2', 'b10'); assert.equal(c(L), ok, r + ' ' + L.st.n1); } });
test('cvičenia 09 a 10', () => {
  const L = oz('L8a'); daj(L, 'w', 'b12', '-'); daj(L, 'R10000', '~2', 'b11'); daj(L, 'R20000', 'b11', 'b10'); L.zapni(); hroty(L, 'b10', '-'); for (const u of [-4, 2, 5, 8]) L.nastavPar('ui', u); assert.equal(c(L), '110'); L.protokol(['-2', '13,5']); assert.ok(L.hotovo);
  const M = oz('L8b'); daj(M, 'w', 'b12', '-'); daj(M, 'R20000', '~2', 'b11'); daj(M, 'R2200000', 'b11', 'b10'); M.zapni(); kan(M, '~2', 'b10'); assert.equal(c(M), '100', M.sprava); M.nastavPar('f', 27); assert.equal(c(M), '110', M.sprava); M.protokol(['-110', '27', '3']); assert.ok(M.hotovo);
});
test('do hĺbky 8: rýchlosť prebehu a presnosť rezistorov', () => {
  const L = novy('H8a'); L.zapni(); kan(L, 'b12', 'b18'); assert.equal(c(L), '100', L.sprava); L.nastavPar('a', 2); assert.equal(c(L), '100'); L.nastavPar('a', 4.1); assert.equal(c(L), '110', L.sprava); L.protokol(['12,9']); assert.ok(L.hotovo);
  const M = novy('H8b'); M.zapni(); kan(M, null, 'b18'); assert.equal(c(M), '10', M.sprava); bl(M.st.x[1], .2, .03); bl(M.st.x[0], .1, .11); M.nastavPar('tol', .1); assert.equal(c(M), '10'); M.nastavPar('tol', 1); assert.equal(c(M), '11'); bl(M.st.x[1], .036, .06);
});
test('nič sa nesplní na nedotknutom stole a výpočet je svižný', () => { for (const m of [4, 5, 6, 7, 8]) for (const id of Object.values(MIESTNOSTI[m]).flat()) if (!ULOHY[id].scena) { const L = novy(id), t = performance.now(); L.zapni(); kan(L, '+', '-'); hroty(L, '+', '-'); assert.ok(!L.hotovo, id); assert.ok(performance.now() - t < 500, id + ' ' + (performance.now() - t)); } });

// ---- nájdené pri nezávislej kontrole ----
test('MOSFET zničený prúdom vypíše dôvod a hra nespadne', () => { const L = novy('5.2'); const q = daj(L, 'MD', 't10.2'); daj(L, 'w', '+', 't10'); daj(L, 'AM', '+', 't11'); daj(L, 'w', 't12', '-'); L.zapni(); assert.ok(q.zly); assert.match(L.sprava, /tieklo ním \d+ mA/); });
test('4.2 LED mimo tranzistora a báza z plusu sa neuznajú', () => {
  const L = novy('4.2'); daj(L, 'NPN', 't10.2'); daj(L, 'w', 't10', '-'); daj(L, 'R10000', '~1', 't11'); daj(L, 'R220', '+', 't16'); daj(L, 'LED', 't16', '-'); L.zapni(); hroty(L, 't12', 't10'); hroty(L, '~1', 't11'); assert.equal(c(L), '000');
  const M = novy('4.2'); daj(M, 'NPN', 't10.2'); daj(M, 'w', 't10', '-'); daj(M, 'R10000', '+', 't11'); daj(M, 'R220', '+', 't16'); daj(M, 'LED', 't16', 't12'); M.zapni(); hroty(M, 't12', 't10'); assert.equal(c(M), '000'); assert.match(M.sprava, /3,3 V/);
});
test('5.3 hradlo na pluse sa neuzná', () => { const L = novy('5.3'); daj(L, 'NMOS', 't10.2'); daj(L, 'w', '+', 't10'); daj(L, 'Z11', '+', 't11'); daj(L, 'w', 't12', '-'); L.zapni(); hroty(L, 't11', 't12'); assert.equal(L.ciele[1], false); });
test('H4a saturácia nie je stabilizácia', () => { const L = novy('H4a'); for (const q of ['Q100', 'Q300']) { L.P.slice().forEach(p => L.odober(p.id)); daj(L, q, 't10.2'); daj(L, 'R1000', '+', 't12'); daj(L, 'w', 't10', '-'); daj(L, 'R30000', '+', 't11'); L.zapni(); hroty(L, '+', 't12'); } assert.equal(c(L), '00'); assert.match(L.sprava, /saturácii/); });
test('6.2 zle pridaný kondenzátor neprepíše dobré meranie', () => { const L = novy('6.2'); L.zapni(); kan(L, 'b7', 'b19'); const b = L.st.bez, k = daj(L, 'C470u', 't19', '-'); L.zapni(); assert.equal(L.st.bez, b); L.odober(k.id); daj(L, 'C470u', 't12', '-'); L.zapni(); L.protokol(['4,4', '168']); assert.ok(L.hotovo); });
test('L4 prijme h22 z ktorejkoľvek platnej dvojice', () => { const L = novy('L4'); daj(L, 'NPN', 't10.2'); daj(L, 'w', 't10', '-'); daj(L, 'R100000', '~1', 't15'); daj(L, 'AM', 't15', 't11'); daj(L, 'AM', '+', 't12'); L.zapni(); hroty(L, 't12', 't10'); for (const [b, u] of [[2, 5], [2, 9], [5, 5], [5, 10]]) { L.nastavPar('ub', b); L.nastavZdroj(u); } assert.deepEqual(L.protokol(['208', '26,5']), [true, true]); });
test('H4b neskoršie nízke napätie nepokazí odmerané β', () => { const L = novy('H4b'); daj(L, 'NPN', 't10.2'); daj(L, 'w', 't10', '-'); daj(L, 'R100000', '~1', 't15'); daj(L, 'AM', 't15', 't11'); daj(L, 'AM', '+', 't12'); L.zapni(); const n = L.st.n; L.nastavZdroj(.1); L.nastavZdroj(0); assert.equal(L.st.n, n); });
test('7.3 prúd z napätia na záťaži áno, z referenčnej vetvy nie', () => { const L = novy('7.3'); daj(L, 'NPN', 't10.2'); daj(L, 'NPN', 't16.2'); daj(L, 'w', 't10', '-'); daj(L, 'w', 't16', '-'); daj(L, 'w', 't11', 't17'); daj(L, 'w', 't11', 't12'); daj(L, 'R11000', '+', 't12'); daj(L, 'Z10000', '+', 't18'); L.zapni(); hroty(L, '+', 't12'); assert.equal(c(L), '00'); hroty(L, '+', 't18'); assert.equal(c(L), '10'); });
test('8.3 spätná väzba z dvoch rezistorov v sérii', () => { const L = oz('8.3'); daj(L, 'w', '~2', 'b11'); daj(L, 'R10000', 'b12', '-'); daj(L, 'R100000', 'b12', 'b20'); daj(L, 'R100000', 'b20', 'b10'); L.zapni(); kan(L, null, 'b10'); assert.equal(c(L), '01'); });
test('L5 hradlo na mínuse sa nepočíta', () => { const L = novy('L5'); daj(L, 'MD', 't10.2'); daj(L, 'w', '-', 't10'); daj(L, 'AM', '+', 't11'); daj(L, 'w', 't12', '-'); L.zapni(); L.nastavPar('ug', -.1); L.nastavPar('ug', .1); assert.equal(c(L), '000'); });
test('H5b odpojený spotrebič nedokazuje ochranu', () => { const L = novy('H5b'); daj(L, 'PMOS', 't10.2'); daj(L, 'w', 't10', '-'); daj(L, 'w', '+', 't12'); daj(L, 'Z11', 't15', '-'); const w = daj(L, 'w', 't11', 't15'); L.zapni(); hroty(L, 't11', 't12'); assert.ok(L.ciele[1]); L.odober(w.id); L.zapni(); L.nastavPar('pol', -12); assert.equal(L.ciele[2], false); });
test('7.2 obrátený prúdový zdroj hra vysvetlí a panel po vypnutí zmizne', () => { const L = novy('7.2'); L.pridaj('IZ220', D('b20.0'), D('t20.3')); L.zapni(); kan(L, null, 't15'); assert.match(L.sprava, /obrátený/); const M = novy('7.2'); M.pridaj('IZ220', D('t20.3'), D('b20.0')); M.zapni(); kan(M, null, 't15'); assert.ok(M.st.x); M.vypni(); assert.equal(M.st.x, null); });
test('každá predpoveď má určenú správnu odpoveď', () => { for (const u of Object.values(ULOHY)) if (u.predpoved) assert.ok(u.predpoved[1][u.predpoved[2]], u.id); });
