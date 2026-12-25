const { test } = require('node:test'), assert = require('assert');
const { OTAZKY, kviz, ULOHY, OBR } = require('./nacitaj.cjs')(['sim.js', 'lavica.js', 'ulohy.js', 'otazky.js', 'ulohy2.js', 'otazky2.js', 'ulohy3.js', 'otazky3.js'], 'OTAZKY,kviz:test,ULOHY,OBR');
test('aspoň 15 otázok v miestnosti, odpovede sú rôzne a obrázky bez chýb', () => {
  for (const m of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) { assert.ok(OTAZKY[m].length >= 15); OTAZKY[m].forEach((f, i) => { for (let k = 0; k < 60; k++) { const o = f(Math.random), t = JSON.stringify(o); assert.equal(new Set(o.o).size, 4, `${m}/${i}: ${o.o}`); assert.ok(o.w && o.l && o.q); assert.doesNotMatch(t, /NaN|undefined|Infinity/, `${m}/${i}`); } }); }
});
test('test má päť rôznych otázok a správna odpoveď je medzi možnosťami', () => { for (let k = 0; k < 60; k++) { const t = kviz(1 + k % 12); assert.equal(t.length, 5); for (const o of t) assert.ok(o.o.includes(o.spravna)); } });
test('každá úloha má úvod, nápovedy, záver a základné aj učivo', () => {
  for (const u of Object.values(ULOHY)) { assert.ok(u.uvod && u.zaver && u.ciele.length, u.id); assert.equal(u.napoveda.length, 3, u.id); if (!u.lab && !u.hlbka) { assert.ok(u.ucivo.html); globalThis.OBR = OBR; assert.doesNotMatch(u.ucivo.svg(), /NaN|undefined/, u.id); } if (u.hlbka) assert.equal(u.predpoved[1].length, 3); }
});
test('každý graf má na oboch osiach veličinu s jednotkou a aspoň tri dieliky s číslami', () => {
  const svg = [...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].flatMap(m => OTAZKY[m].map(f => f(Math.random).svg)), ...Object.values(ULOHY).flatMap(u => [u.ucivo?.svg(), u.zaverSvg?.()])].filter(x => x?.includes('aria-label="Graf'));
  assert.ok(svg.length > 15);
  for (const g of svg) {
    const [, x, y] = /Vodorovná os: (.*?), zvislá os: (.*?)"/.exec(g); for (const o of [x, y]) assert.match(o, /\(.+\)|v násobkoch/, o);
    for (const k of ['middle', 'end']) assert.ok((g.match(new RegExp('text-anchor="' + k + '">−?[\\d ,\\u00a0]+</text>', 'g')) || []).length >= 3, x + ' / ' + y);
  }
});
