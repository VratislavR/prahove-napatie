const t = require('node:test'), a = require('node:assert'), fs = require('fs'), path = require('path');
const { VODA, PRVY, trieda, najblizsia, najdiObec, median } = require('./nacitaj.cjs')(['voda.js', 'mapa-vody.js'], 'VODA,PRVY,trieda,najblizsia,najdiObec,median');
t('dáta atlasu sú úplné', () => {
  a.equal(VODA.vzorky.length, 16359); a.equal(VODA.mapy.length, 34); a.equal(VODA.okresy.length, 79); a.equal(VODA.obce.length, 2920);
  for (const m of VODA.mapy) { a.ok(m.leg.length > 1, m.n); a.ok(fs.existsSync(path.join(__dirname, `../img/voda/${m.id}.webp`)), m.n); }
  for (const v of VODA.vzorky) { a.equal(v.length, PRVY + 33); a.ok(VODA.okresy[v[2]]); a.ok(v[0] >= 0 && v[0] <= 1732 && v[1] >= 0 && v[1] <= 832); }
});
t('stĺpce sedia s atlasom', () => {
  const st = i => VODA.vzorky.map(v => v[PRVY + i]), p = st(0).reduce((x, y) => x + y) / 16359;
  a.equal(p.toFixed(2), '3.13'); a.equal(median(st(0)).toFixed(1), '2.8'); // text atlasu, s. 86
  for (const v of VODA.vzorky) a.ok(Math.abs(v[PRVY + 2] / 40.08 + v[PRVY + 3] / 24.305 - v[PRVY]) < .05); // Ca + Mg = tvrdosť
});
t('triedy tvrdosti', () => a.deepEqual([.69, .7, 1.25, 1.26, 2.51, 3.76, 3.77].map(trieda), ['veľmi mäkká', 'mäkká', 'mäkká', 'stredne tvrdá', 'stredne tvrdá', 'tvrdá', 'veľmi tvrdá']));
t('hľadanie obce a najbližšej vzorky', () => {
  a.equal(najdiObec('nitra')[0], 'Nitra'); a.equal(najdiObec('Ziar nad Hronom')[0], 'Žiar nad Hronom'); a.equal(najdiObec('  '), undefined); a.equal(najdiObec('Atlantída'), undefined);
  const v = VODA.vzorky[500], n = najblizsia(v[0], v[1]); a.equal(n.d, 0);
});
t('kriminalita a poruchy sú úplné', () => {
  const { KRIMINALITA, PORUCHY, ROKY } = require('./nacitaj.cjs')(['kriminalita.js', 'poruchy.js'], 'KRIMINALITA,PORUCHY,ROKY');
  for (const k of KRIMINALITA) { a.equal(Object.keys(k.kraje).length, 9); a.ok(fs.existsSync(path.join(__dirname, `../img/kriminalita/${k.id}.webp`))); for (const [z, o] of Object.values(k.kraje)) a.ok(o <= z); }
  a.deepEqual(KRIMINALITA[0].kraje.Slovensko, [44759, 23626]); // čísla vytlačené na mape
  for (const p of PORUCHY) { a.equal(p.saidi.length, ROKY.length); a.equal(p.saifi.length, ROKY.length); }
  a.deepEqual(PORUCHY.flatMap(p => p.okresy).sort(), [...VODA.okresy].sort());
});
