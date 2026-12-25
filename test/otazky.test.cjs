const { test } = require('node:test'), assert = require('assert');
const { OTAZKY, kviz, ULOHY, OBR } = require('./nacitaj.cjs')(['sim.js', 'lavica.js', 'ulohy.js', 'otazky.js'], 'OTAZKY,kviz:test,ULOHY,OBR');
test('aspoň 15 otázok v miestnosti, odpovede sú rôzne a obrázky bez chýb', () => {
  for (const m of [1, 2, 3]) { assert.ok(OTAZKY[m].length >= 15); OTAZKY[m].forEach((f, i) => { for (let k = 0; k < 60; k++) { const o = f(Math.random), t = JSON.stringify(o); assert.equal(new Set(o.o).size, 4, `${m}/${i}: ${o.o}`); assert.ok(o.w && o.l && o.q); assert.doesNotMatch(t, /NaN|undefined|Infinity/, `${m}/${i}`); } }); }
});
test('test má päť rôznych otázok a správna odpoveď je medzi možnosťami', () => { for (let k = 0; k < 50; k++) { const t = kviz(1 + k % 3); assert.equal(t.length, 5); for (const o of t) assert.ok(o.o.includes(o.spravna)); } });
test('každá úloha má úvod, nápovedy, záver a základné aj učivo', () => {
  for (const u of Object.values(ULOHY)) { assert.ok(u.uvod && u.zaver && u.ciele.length, u.id); assert.equal(u.napoveda.length, 3, u.id); if (!u.lab && !u.hlbka) { assert.ok(u.ucivo.html); globalThis.OBR = OBR; assert.doesNotMatch(u.ucivo.svg(), /NaN|undefined/, u.id); } if (u.hlbka) assert.equal(u.predpoved[1].length, 3); }
});
