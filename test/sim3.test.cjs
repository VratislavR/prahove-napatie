// Hradlá, tyristor, triak, 555, solárny článok a optrón: hodnoty z dizajnu miestností 9 až 12
const { test } = require('node:test'), assert = require('assert');
const { dc, tran } = require('./nacitaj.cjs')(['sim.js'], 'dc,tran');
const bl = (x, y, tol = .03) => assert.ok(Math.abs(x - y) <= Math.abs(y) * tol + 1e-9, `${x} nie je ${y} ±${tol * 100} %`);
const R = (a, b, r) => ({ t: 'R', a, b, r }), C = (a, b, c) => ({ t: 'C', a, b, c }), V = (a, u, r = 1) => ({ t: 'V', a, b: '-', u, r }), Q = (c, b, e, x) => ({ t: 'Q', c, b, e, ...x }), D = (a, b, is = 1e-14) => ({ t: 'D', a, b, is, vt: .02585 }), M = (d, g, s, x) => ({ t: 'M', d, g, s, ut: 1, k: 2e-3, ...x });

test('9.3 príkon CMOS podľa C·U²·f', () => { for (const [U, f, P] of [[5, 1e7, 12.5], [3.3, 1e7, 5.44], [5, 5e6, 6.25]]) { const am = R('v', 'w', 1), p = 1 / f, v = tran([V('v', U), am, V('i', t => U / 2 * (1 + Math.tanh(20 * Math.sin(2 * Math.PI * f * t)))), M('y', 'i', 'w', { pmos: true, k: 5e-3 }), M('y', 'i', '-', { k: 5e-3 }), C('y', '-', 5e-11)], { T: 4 * p, dt: p / 500, okno: 2 * p, odDC: true }); bl(v.I(am) * U * 1e3, P); } });
test('kruhový oscilátor kmitá len s nepárnym počtom invertorov', () => { for (const [N, f] of [[2, 0], [3, 16.7], [4, 0], [5, 10]]) { const E = [V('v', 5)]; for (let i = 0; i < N; i++) E.push({ t: 'H', i: 'n' + i, o: 'n' + (i + 1) % N, v: 'v', g: '-', td: 1e-8, x0: i % 2 ? 5 : 0 }); const v = tran(E, { T: 1.5e-6, dt: 2e-10, okno: 1e-6 }); let n = 0, p = v.u('n0', 0) > 2.5; for (let i = 1; i <= 1e4; i++) { const u = v.u('n0', v.T * i / 1e4) > 2.5; if (u && !p) n++; p = u; } f ? bl(n, f, .08) : assert.equal(n, 0); } });
test('triak: 75, 50 a 25 % plného výkonu pri 66°, 90° a 114°', () => {
  const P = a => { const w = 314.15927, al = a / 180 * Math.PI, v = tran([V('+', t => 34 * Math.sin(w * t)), R('+', 'm', 24), { t: 'T', a: 'm', k: '-', g: 'g', triak: true, ig: 5e-3, ih: .01 }, R('s', 'g', 330), V('s', t => { const f = (w * t) % Math.PI; return f > al && f < al + .1 ? 5 : 0; })], { T: .04, dt: 2e-5, okno: .02 }); let s = 0; for (let i = 0; i < 2000; i++) s += (v.u('+', v.T * i / 2000) - v.u('m', v.T * i / 2000)) ** 2; return s; }, p0 = P(4);
  for (const [a, p] of [[66, .75], [90, .5], [114, .25]]) bl(P(a) / p0, p, .035);
});
test('tyristor drží po impulze a zhasne pri malom prúde', () => {
  const stav = { on: false }, obv = (u, g) => { const T = { t: 'T', a: 'a', k: '-', g: 'g', ig: 5e-3, ih: .01, stav }, s = dc([V('+', u), R('+', 'a', 100), V('h', g), R('h', 'g', 330), T]); return s.I(T); };
  assert.ok(obv(5, 0) < 1e-6); bl(obv(5, 5), .0396, .02); bl(obv(5, 0), .0396, .02); assert.ok(obv(2.2, 0) > .01); assert.ok(obv(1.9, 0) < 1e-6); assert.ok(obv(5, 0) < 1e-6);
});
test('555: kmitočet, strieda a medze napätia', () => {
  const o555 = (r1, r2, c, x = []) => [V('+', 5), R('+', 'd', r1), R('d', 'h', r2), C('h', '-', c), ...x, { t: 'N', g: '-', tr: 'h', o: 'o', r: '+', c: 'c', h: 'h', d: 'd', v: '+' }];
  const mer = (E, T) => { const v = tran(E, { T, dt: T / 5000 }); let h = [], p = false, hi = -9, lo = 9; for (let i = 0; i <= 5000; i++) { const t = T * i / 5000, u = v.u('o', t) > 1.5; if (u != p) h.push(t); p = u; if (h.length > 2) { hi = Math.max(hi, v.u('h', t)); lo = Math.min(lo, v.u('h', t)); } } const P = h[4] - h[2]; return { f: 1 / P, D: (h[3] - h[2]) / P, hi, lo }; };
  for (const [c, f, T] of [[1.5e-6, 45.8, .1], [1e-5, 6.87, 1], [4.7e-5, 1.46, 3]]) { const m = mer(o555(1e3, 1e4, c), T); bl(m.f, f, .02); bl(m.D, .524, .02); bl(m.hi, 3.33, .01); bl(m.lo, 1.67, .01); }
  bl(mer(o555(1e4, 1e4, 1e-5, [D('d', 'h')]), 1).D, .576, .02); bl(mer(o555(7500, 1e4, 1e-5, [D('d', 'h')]), 1).D, .505, .02);
});
test('solárny článok: bod maximálneho výkonu', () => { for (const [r, P] of [[4.7, 4.23], [18, 15.4], [22, 14.9], [47, 7.89]]) { const s = dc([{ t: 'I', a: '-', b: 'p', i: .03, ro: 1e6 }, D('p', '-', 1e-12), R('p', '-', r)]); bl(s.U('p') ** 2 / r * 1e3, P, .02); } });
