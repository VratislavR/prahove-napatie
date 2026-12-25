// Tranzistory a operačné zosilňovače: hodnoty z dizajnu miestností 4 až 8
const { test } = require('node:test'), assert = require('assert');
const { dc, tran } = require('./nacitaj.cjs')(['sim.js'], 'dc,tran');
const bl = (x, y, tol = .03) => assert.ok(Math.abs(x - y) <= Math.abs(y) * tol + 1e-9, `${x} nie je ${y} ±${tol * 100} %`);
const R = (a, b, r) => ({ t: 'R', a, b, r }), C = (a, b, c) => ({ t: 'C', a, b, c }), V = (a, u, r = 1) => ({ t: 'V', a, b: '-', u, r }), D = (a, b) => ({ t: 'D', a, b, is: 1.6e-19, vt: .0517 });
const Q = (c, b, e, x) => ({ t: 'Q', c, b, e, ...x }), M = (d, g, s, x) => ({ t: 'M', d, g, s, ut: 2, k: 1, ...x }), O = (p, m, o) => ({ t: 'O', p, m, o });
const rozk = (v, n) => { let a = 1 / 0, b = -1 / 0; for (let i = 0; i <= 2000; i++) { const u = v.u(n, v.T * i / 2000); a = Math.min(a, u); b = Math.max(b, u); } return (b - a) / 2; };

test('4.2 tranzistor ako spínač', () => {
  for (const [r, ib, ic, sat] of [[1e3, 2.58, 13.3, 1], [1e4, .26, 13.2, 1], [1e5, .026, 5.4, 0]]) { const q = Q('c', 'b', '-'), s = dc([V('+', 5), V('p', 3.3), R('p', 'b', r), R('+', 'l', 220), D('l', 'c'), q]); bl(s.I2(q) * 1e3, ib); bl(s.I(q) * 1e3, ic, .04); assert.equal(s.U('c') < .2, !!sat); }
});
test('4 rozptyl beta: jeden rezistor proti deliču', () => {
  for (const [b, a, d] of [[100, 2.4, 4.5], [300, 7.4, 5.3]]) { let q = Q('c', 'b', '-', { bf: b }); bl(dc([V('+', 10), R('+', 'b', 39e4), R('+', 'c', 1e3), q]).I(q) * 1e3, a, .08); q = Q('c', 'b', 'e', { bf: b }); bl(dc([V('+', 10), R('+', 'b', 3e4), R('b', '-', 6800), R('+', 'c', 1e3), R('e', '-', 200), q]).I(q) * 1e3, d, .04); }
  const q = Q('-', 'b', 'e'), s = dc([V('+', 5), V('p', 5), R('p', 'b', 1e5), R('+', 'e', 1e3), q]); bl(Math.abs(s.I(q) + s.I2(q)) / s.I2(q), 4, .1);
});
test('5 MOSFET: spínač, ochudobňovací typ, prúdový zdroj, P-kanál', () => {
  for (const [g, r] of [[3.3, .47], [5, .17], [10, .0627]]) { const m = M('d', 'g', '-'), s = dc([V('+', 12), V('g', g), R('+', 'd', 11), m]); bl(s.U('d') / s.I(m), r, .04); }
  const md = { ut: -2, k: 5e-4, la: .01 }; let m = M('d', 'g', '-', md); bl(dc([V('d', 10), V('g', 0), m]).I(m) * 1e3, 2.2); bl(dc([V('d', 10), V('g', -1.865), m]).I(m) * 1e6, 10, .03);
  for (const [u, i] of [[5, 1.045], [20, 1.123]]) { m = M('d', '-', 's', md); bl(dc([V('d', u), R('s', '-', 560), m]).I(m) * 1e3, i, .01); }
  m = M('+', '-', 's', { ut: 2, pmos: true }); const s = dc([V('+', 12), R('s', '-', 11), m, { t: 'D', a: '+', b: 's', is: 1e-14, vt: .02585 }]); bl(s.U('+') - s.U('s'), .055, .03);
  assert.ok(Math.abs(dc([V('+', -12), R('s', '-', 11), m, { t: 'D', a: '+', b: 's', is: 1e-14, vt: .02585 }]).U('s')) < .01);
});
test('6 zosilňovač: pracovný bod a zosilnenie', () => {
  const z = (ce, re1 = 0, rl = 1e4) => [V('+', 10), V('g', t => .005 * Math.sin(6283.185 * t), 50), C('g', 'b', 1e-5), R('+', 'b', 3e4), R('b', '-', 6800), R('+', 'c', 1e3), R('e', 'f', re1 || .01), R('f', '-', 200 - re1), ...ce ? [C('f', '-', 47e-5)] : [], C('c', 'o', 1e-5), R('o', '-', rl), Q('c', 'b', 'e')];
  const s = dc(z(1)); bl(s.U('c') - s.U('e'), 3.9, .04);
  for (const [a, A, tol] of [[z(1), 169, .06], [z(0), 4.4, .05], [z(1, 15), 45, .06], [z(1, 0, 100), 17.5, .08]]) bl(rozk(tran(a, { T: 5e-3, dt: 2e-6, okno: 2e-3, odDC: true }), 'o') / .005, A, tol);
});
test('7 diferenčný stupeň a prúdové zrkadlo', () => {
  const par = (a, b, ch) => [V('+', 12), V('n', -12), V('1', a), V('2', b), R('+', 'c1', 1e4), R('+', 'c2', 1e4), Q('c1', '1', 'e'), Q('c2', '2', 'e'), ch];
  const I = ro => ({ t: 'I', a: 'e', b: 'n', i: 1e-3 - 11.4 / ro, ro });
  for (const [u, p] of [[0, 50], [.02585, 73], [.1034, 98.2]]) { const E = par(u / 2, -u / 2, I(1e5)), s = dc(E), a = s.I(E[6]), b = s.I(E[7]); bl(100 * a / (a + b), p, .01); }
  const acm = ch => Math.abs(dc(par(.5, .5, ch)).U('c2') - dc(par(-.5, -.5, ch)).U('c2')); bl(acm(R('e', 'n', 11e3)), .45, .05); bl(acm(I(1e5)), .05, .1); bl(acm(I(881e3)), .0057, .1);
  const zrk = (rl, x) => { const q = Q('c', 'b', x?.re ? 'e2' : '-', x), E = [V('+', 12), R('+', 'b', 11e3), Q('b', 'b', x?.re ? 'e1' : '-'), q, R('+', 'c', rl), ...x?.re ? [R('e1', '-', x.re), R('e2', '-', x.re)] : []], s = dc(E); return [s.I(q) * 1e3, s.I(q) / s.I(E[1])]; };
  bl(zrk(1e4)[0], 1.03, .01); bl(zrk(1e3)[0], 1.126, .01); for (const [re, p] of [[0, 1.47], [100, 1.08], [220, 1.04], [1000, 1.01]]) bl(zrk(4700, { is: 1.47e-14, va: 1000, re })[1], p, .015);
  const akt = [V('+', 12), V('n', -12), V('1', t => 1e-4 * Math.sin(6283.185 * t)), V('2', t => -1e-4 * Math.sin(6283.185 * t)), Q('c1', 'c1', '+', { pnp: true }), Q('c2', 'c1', '+', { pnp: true }), Q('c1', '1', 'e'), Q('c2', '2', 'e'), I(881e3)];
  bl(rozk(tran(akt, { T: 2e-3, dt: 4e-6, odDC: true }), 'c2') / 2e-4, 1900, .08);
});
test('8 operačný zosilňovač: zisk, orezanie, hysterézia, prebeh, medzný kmitočet', () => {
  const inv = (a, b, u) => [V('i', u), R('i', 'm', a), R('m', 'o', b), O('-', 'm', 'o'), R('o', '-', 1e4)];
  bl(dc(inv(1e4, 2e4, 2)).U('o'), -4, .002); bl(dc(inv(1e4, 5e4, 5)).U('o'), -13.5, .01);
  bl(dc([V('i', .1, 1e6), R('i', 'm', 1e4), R('m', 'o', 1e5), O('-', 'm', 'o')]).U('o'), -.0099, .05); bl(dc([V('i', .1, 1e6), R('-', 'm', 1e4), R('m', 'o', 91e3), O('i', 'm', 'o')]).U('o'), 1.01, .01);
  const s = f => t => Math.sin(2 * Math.PI * f * t); bl(rozk(tran(inv(2e4, 2.2e6, t => .1 * s(27e3)(t)), { T: 8 / 27e3, dt: 1 / 27e3 / 300, okno: 2 / 27e3, odDC: true }), 'o'), 7.8, .05);
  const sl = a => rozk(tran([V('i', t => a * s(5e5)(t)), O('i', 'o', 'o'), R('o', '-', 1e4)], { T: 16e-6, dt: 5e-9, okno: 4e-6, odDC: true }), 'o') / a; assert.ok(sl(3.5) > .95); assert.ok(sl(8) < .85);
  for (const [r2, prekl] of [[null, 9], [1e6, 5], [1e5, 2], [1e4, 0]]) {
    const E = [V('i', t => 3 * s(100)(t) + .2 * Math.sin(14451.33 * t + 3.3) + .15 * Math.sin(23247.79 * t + 5.9) + .15 * Math.sin(32044.25 * t + 6.1)), O(r2 ? 'p' : '-', 'i', 'o'), R('o', '-', 1e4), ...r2 ? [R('p', '-', 1e4), R('o', 'p', r2)] : []], v = tran(E, { T: 25e-3, dt: 5e-6, okno: 1e-2, odDC: true });
    let n = 0, z = Math.sign(v.u('o', 0)); for (let i = 1; i <= 4000; i++) { const u = v.u('o', v.T * i / 4000); if (Math.abs(u) > 5 && Math.sign(u) != z) { n++; z = -z; } } prekl == 9 || prekl == 5 ? assert.ok(n > 2, `${r2}: ${n}`) : assert.equal(n, prekl, `${r2}: ${n}`);
  }
});
