const { test } = require('node:test'), assert = require('assert');
const { dc, tran, ac } = require('./nacitaj.cjs')(['sim.js'], 'dc,tran,ac');
const bl = (x, y, tol = .01) => assert.ok(Math.abs(x - y) <= Math.abs(y) * tol + 1e-9, `${x} nie je ${y} ±${tol * 100} %`);
const R = (a, b, r) => ({ t: 'R', a, b, r }), C = (a, b, c) => ({ t: 'C', a, b, c }), D = (a, b, is = 1e-14, vt = .02585) => ({ t: 'D', a, b, is, vt }), V = (u, a = '+', b = '-') => ({ t: 'V', a, b, u, r: 1 });
const Z = (a, b, rz = .5) => ({ t: 'Z', a, b, uz: 5.1, rz });

test('delič naprázdno a so záťažou', () => {
  for (const [a, b, u0, uz] of [[2e4, 1e4, 3, 1.8], [2e3, 1e3, 3, 2.81], [200, 100, 2.99, 2.97]]) {
    const E = [V(9), R('+', 'x', a), R('x', '-', b)]; bl(dc(E).U('x'), u0); bl(dc([...E, R('x', '-', 1e4)]).U('x'), uz);
  }
});
test('LED s rezistorom a Kirchhoffov zákon', () => {
  for (const [r, i] of [[220, 31.4], [560, 12.46], [1e3, 7.01]]) {
    const v = V(9), l = D('x', '-', 1.6e-19, .0517), q = R('+', 'x', r), s = dc([v, q, l]);
    bl(s.I(l) * 1e3, i); bl(s.I(q), s.I(l), 1e-4); bl(s.I(v), s.I(l), 1e-4);
  }
  const naopak = D('-', 'x', 1.6e-19, .0517); assert.ok(Math.abs(dc([V(9), R('+', 'x', 560), naopak]).I(naopak)) < 1e-6);
  const holá = D('+', '-', 1.6e-19, .0517); assert.ok(dc([V(9), holá]).I(holá) > 1);
});
test('kremíková a Schottkyho dióda', () => {
  for (const [is, u] of [[1e-14, [.595, .655, .714]], [1e-8, [.238, .298, .357]]]) [1e-4, 1e-3, 1e-2].forEach((i, k) => {
    const d = D('x', '-', is), s = dc([V(u[k] + i * 1001), R('+', 'x', 1e3), d]); bl(s.U('x'), u[k], .005); bl(s.I(d), i, .02);
  });
});
test('Zenerov stabilizátor podľa tabuľky 3.4', () => {
  for (const [r, i9, p12] of [[100, 33.5, 348], [220, 12.5, 159], [330, 6.7, 106]]) {
    let z = Z('-', 'x'), s = dc([V(9), R('+', 'x', r), z, R('x', '-', 1e3)]); bl(-s.I(z) * 1e3, i9, .02);
    z = Z('-', 'x'); s = dc([V(12), R('+', 'x', r), z]); bl(-s.I(z) * s.U('x') * 1e3, p12, .02);
  }
  const z = Z('-', 'x'), s = dc([V(9), R('+', 'x', 1e3), z, R('x', '-', 1e3)]); assert.ok(-s.I(z) < 1e-5); bl(s.U('x'), 4.5);
  const n = Z('x', '-'); bl(dc([V(9), R('+', 'x', 220), n]).U('x'), .75, .05);
  const h = Z('-', '+'); assert.ok(-dc([V(12), h]).I(h) > 1);
});
test('nabíjanie RC: čas do 5,7 V', () => {
  for (const [c, t] of [[47e-6, .472], [100e-6, 1.003], [220e-6, 2.207]]) { const r = tran([V(9), R('+', 'x', 1e4), C('x', '-', c)], { T: 4, dt: 2e-3 }); bl(r.u('x', t), 5.7, .01); }
});
test('filter podľa tabuľky 1.3', () => {
  for (const [r, c, a, b] of [[1e3, 1e-8, 1, .623], [1e3, 1e-7, .992, .079], [1e4, 1e-8, .992, .079], [1e4, 1e-7, .623, .008]]) {
    const E = [V(1), R('+', 'x', r), C('x', '-', c)]; bl(Math.hypot(...ac(E, 200)('x')), a, .01); bl(Math.hypot(...ac(E, 2e4)('x')), b, .02);
  }
  const [re, im] = ac([V(1), R('+', 'x', 1e4), C('x', '-', 1e-8)], 1591.5)('x'); bl(Math.atan2(im, re) * 180 / Math.PI, -45, .01);
});
test('mostík s kondenzátorom podľa tabuľky 3.3', () => {
  for (const [c, zv, sp] of [[0, 8.5, 0], [10, 4.06, .03], [100, .68, .3], [220, .32, .63], [470, .15, 1.23], [4700, .02, 5.2]]) {
    const d = [D('~1', '+'), D('~2', '+'), D('-', '~1'), D('-', '~2')], E = [V(t => 10 * Math.sin(314.159 * t), '~1', '~2'), ...d, R('+', '-', 1e3), ...c ? [C('+', '-', c * 1e-6)] : []];
    const r = tran(E, { T: .3, dt: 5e-5, okno: .06 }); let a = 99, b = -99; for (let t = 0; t <= .06; t += 1e-4) { a = Math.min(a, r.u('+', t)); b = Math.max(b, r.u('+', t)); }
    if (c) { assert.ok(Math.abs(b - a - zv) < zv * .08 + .005); bl(Math.max(...d.map(x => r.Imax(x))), sp, .1); } else { bl(b, 8.6, .02); assert.ok(a > -.1); }
  }
});
test('nedokončené obvody riešič nezhodia', () => {
  for (const E of [[V(9)], [V(9), R('+', 'x', 100)], [V(9), R('x', 'y', 100)], [V(9), D('x', 'y')], [V(9), C('+', 'x', 1e-6)]]) { assert.ok(Number.isFinite(dc(E).U('x'))); assert.ok(Number.isFinite(tran(E, { T: .01, dt: 1e-4 }).U('x'))); }
});
