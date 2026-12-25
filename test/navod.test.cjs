// Tutoriál: hráč, ktorý len poslúcha pokyny, ho musí dokončiť. Hudba: register sa nezasekne.
const test = require('node:test'), assert = require('node:assert');
const { ULOHY, Lavica, DIERKY, navodStola, posun, AKORDY } = require('./nacitaj.cjs')(['sim.js', 'lavica.js', 'ulohy.js', 'navod.js', 'hudba.js'], 'ULOHY,Lavica,DIERKY,navodStola,posun,AKORDY');
const stol = () => ({ L: new Lavica(ULOHY['0.1']), nastroj: null, prva: null });
const klik = (S, h) => { const { L } = S, n = S.nastroj; if (!n) return; // rovnaké pravidlá ako Stol.naDierku
  if (n == 'x' || n == 'o') { const p = L.P.find(p => p.hs.includes(h)); if (p) n == 'x' ? L.odober(p.id) : L.otoc(p.id); }
  else if (n == 'r' || n == 'b') L.hrotNa(n, h);
  else if (L.obsadena(h)) return; else if (!S.prva) S.prva = h; else { if (h != S.prva) L.pridaj(n, S.prva, h); S.prva = null; if (L.zostava(n) < 1) S.nastroj = 'w'; } };
const poslusny = (S, max = 60) => { const kroky = []; for (let i = 0; i < max && !S.L.hotovo; i++) { const k = navodStola(S.L, S.nastroj, S.prva); assert.ok(k, 'pokyn chýba, hoci úloha nie je hotová: ' + S.L.sprava); kroky.push(k.i);
  if (k.dierka) klik(S, k.dierka); else if (k.ciel == '#znova') Object.assign(S, stol()); else if (k.ciel == '#vypinac') S.L.zapni(); else if (k.ciel == '#mV') S.L.nastavRezim('V'); else { assert.ok(k.ciel, JSON.stringify(k)); S.nastroj = k.ciel.match(/"(.+)"/)[1]; S.prva = null; } } return kroky; };
test('tutoriál sa dá dokončiť iba podľa pokynov, na tri hviezdy', () => { const S = stol(), k = poslusny(S); assert.ok(S.L.hotovo, S.L.sprava); assert.equal(S.L.hviezdy, 3); assert.deepEqual([...new Set(k)], [1, 2, 3, 4, 5, 6]); assert.ok(k.length < 20); });
test('tutoriál vyvedie hráča z každého náhodného začiatku', () => { let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647, vyb = a => a[Math.floor(r() * a.length)];
  for (let i = 0; i < 1500; i++) { const S = stol(); for (let j = 0; j < 1 + r() * 14; j++) { const q = r(); if (q < .35) { S.nastroj = vyb(['w', 'R1000', 'LED', 'o', 'x', 'r', 'b']); S.prva = null; if (S.L.zostava(S.nastroj) < 1 && /^[wRL]/.test(S.nastroj)) S.nastroj = 'w'; } else if (q < .4) S.L.zapni(); else if (q < .43) S.L.nastavRezim(vyb(['mA', 'A', 'V'])); else klik(S, vyb(DIERKY.filter(h => h.r < 12))); }
    poslusny(S); assert.ok(S.L.hotovo, i + ': ' + S.L.sprava); } });
test('melódia sa neopakuje a hrá len tóny akordov', () => { let r = 0xACE1, n = 0; do { r = posun(r); n++; } while (r != 0xACE1 && r && n < 1e5); assert.equal(n, 65535); for (const a of AKORDY) assert.ok(a[0] < 45 && a.slice(1).every(t => t > 55 && t < 80)); });
