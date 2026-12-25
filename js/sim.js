// Riešič obvodov: uzlová analýza + Newton. Uzol '-' je zem.
// Prvky: R{a,b,r} (drot: true = spojenie uzlov) C{a,b,c} L{a,b,l,rs} D{a,b,is,vt} Z{a,b,uz,rz} (a = anóda) V{a,b,u|t=>u,r} S{a,b,r:t=>r}
// I{a,b,i,ro} prúd z a do b, Q{c,b,e,bf,br,va,is,pnp} bipolárny, M{d,g,s,ut,k,la,pmos} unipolárny,
// O{p,m,o} operačný zosilňovač (zisk 2e5, fT 3 MHz, 13 V/µs, ±13,5 V)
// P{a,b,led,ctr} výstup optróna riadený prúdom LED (prvok led z toho istého zoznamu)
// Prvky s pamäťou: T{a,k,g,triak,ig,ih,stav} tyristor alebo triak, N{g,tr,o,r,c,h,d,v} časovač 555,
// H{i,o,v,g,td,x0} invertor CMOS s oneskorením td
const UTB = .02585, GMIN = 1e-12, GZEM = 1e-9; // GZEM drží plávajúce uzly pri zemi
const _exp = x => Math.exp(Math.min(x, 80));
const _sp = (x, s) => x / s > 40 ? x : s * Math.log1p(Math.exp(x / s)); // hladká náhrada max(x,0)

const VYVODY = { Q: ['c', 'b', 'e'], M: ['d', 'g', 's'], O: ['p', 'm', 'o'], T: ['a', 'k', 'g'], H: ['i', 'o', 'v', 'g'], N: ['g', 'tr', 'o', 'r', 'c', 'h', 'd', 'v'] };
const OZ = { a0: 2e5, w: 2 * Math.PI * 3e6, sr: 13e6, um: 13.5, os: 1e-4, ro: 50 };
function _siet(prvky) {
  const kam = {}, k = n => { while (n in kam) n = kam[n]; return n; }; // drôt spája dva uzly do jedného
  for (const e of prvky) if (e.drot) { const a = k(e.a), b = k(e.b); if (a != b) a == '-' ? kam[b] = a : kam[a] = b; }
  prvky = prvky.filter(e => !e.drot);
  const vyv = e => VYVODY[e.t]?.map(n => e[n]) || [e.a, e.b];
  const uzly = [...new Set(prvky.flatMap(e => vyv(e).map(k)))].filter(n => n != '-');
  const cisla = new Map(uzly.map((n, i) => [n, i])); cisla.set('-', -1);
  const ix = { get: n => cisla.get(k(n)), has: n => cisla.has(k(n)) };
  return { uzly, ix, n: uzly.length, sk: 1, E: prvky.map(e => ({ e, a: ix.get(vyv(e)[0]), b: ix.get(vyv(e)[1]), c: ix.get(vyv(e)[2]), x: vyv(e).map(n => ix.get(n)), st: e.stav || { on: false }, q: false, vx: e.x0 ?? 0, uv: 0, vd: 0, v2: 0, vo: 0, von: 0, ic: 0, uc: 0 })) }; 
}
// prúd a vodivosť nelineárneho prvku pri napätí v
function _nel(e, v) {
  if (e.t == 'D') { const q = _exp(v / e.vt); return [e.is * (q - 1), e.is / e.vt * q + GMIN]; }
  const q = _exp(v / UTB), s = .01, x = -v - (e.uz - .005 * e.rz); // prieraz: 5 mA pri U_Z
  return [1e-14 * (q - 1) - _sp(x, s) / e.rz, 1e-14 / UTB * q + 1 / (1 + Math.exp(-Math.max(-700, Math.min(700, x / s)))) / e.rz + GMIN];
}
// Bipolárny tranzistor (Ebersov-Mollov model s Earlyho javom): [Ic, Ib] a ich derivácie podľa Ube, Ubc
function _bjt(e, be, bc) {
  const I = e.is ?? 1e-14, f = _exp(be / UTB), r = _exp(bc / UTB), q = Math.max(.1, 1 - bc / (e.va ?? 100)), dq = q > .1 ? -1 / (e.va ?? 100) : 0, bf = e.bf ?? 200, br = e.br ?? 4;
  return { ic: I * (f - r) * q - I / br * (r - 1), ib: I / bf * (f - 1) + I / br * (r - 1), cf: I / UTB * f * q, cr: -I / UTB * r * q + I * (f - r) * dq - I / br / UTB * r, bf: I / bf / UTB * f + GMIN, br: I / br / UTB * r + GMIN };
}
// Unipolárny tranzistor: [Id, dId/dUgs, dId/dUds]
function _fet(e, gs, ds) {
  if (ds < 0) { const [i, gm, gd] = _fet(e, gs - ds, -ds); return [-i, -gm, gm + gd]; }
  const o = gs - e.ut, l = 1 + (e.la || 0) * ds; if (o <= 0) return [0, 0, GMIN];
  return ds >= o ? [e.k * o * o * l, 2 * e.k * o * l, e.k * o * o * (e.la || 0) + GMIN] : [e.k * (2 * o * ds - ds * ds) * l, 2 * e.k * ds * l, e.k * (2 * o - 2 * ds) * l + e.k * (2 * o * ds - ds * ds) * (e.la || 0) + GMIN];
}
function _obmedz(e, w, o) { // ako pnjlim zo SPICE: brzdí skok napätia, aby exponenciála nepretiekla
  const vt = e.vt || UTB, is = e.is || 1e-14, vc = vt * Math.log(vt / (Math.SQRT2 * is));
  if (w > vc && Math.abs(w - o) > 2 * vt) return o > 0 ? (1 + (w - o) / vt > 0 ? o + vt * Math.log(1 + (w - o) / vt) : vc) : vt * Math.log(w / vt);
  if (e.t == 'Z' && w < -e.uz - 1 && w < o - 5) return o - 5;
  return w;
}
function _gauss(A, n) {
  for (let i = 0; i < n; i++) {
    let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
    const t = A[i]; A[i] = A[p]; A[p] = t; const P = A[i];
    for (let r = i + 1; r < n; r++) { const f = A[r][i] / P[i]; if (f) for (let c = i; c <= n; c++) A[r][c] -= f * P[c]; }
  }
  const x = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) { let s = A[i][n]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; }
  return x;
}
// Prúd a vodivosť výstupu optróna pri napätí u
function _opt(S, k, u) { k.led ||= S.E.find(q => q.e === k.e.led); const I = k.e.ctr * Math.max(0, _nel(k.led.e, k.led.vd)[0]), h = Math.tanh(u / .1); return [I * h, I * 10 * (1 - h * h) + 1e-9]; }
// Jeden výpočet Newtonovou metódou. gp priťahuje uzly k napätiam xp, čím spomalí prudké preklopenie.
function _newton(S, t, dt, x, dtO, gp = 0, xp = x) {
  const { n, E } = S, U = i => i < 0 ? 0 : x[i], zdr = e => S.sk * (typeof e.u == 'function' ? e.u(t) : e.u); S.konv = false;
  for (let it = 0; it < 200; it++) {
    const A = []; for (let i = 0; i < n; i++) { A.push(new Float64Array(n + 1)); A[i][i] = GZEM + gp; A[i][n] = gp * xp[i]; }
    const st = (a, b, g, i) => { // vodivosť g a prúd i tečúci z a do b
      if (a >= 0) { A[a][a] += g; A[a][n] -= i; if (b >= 0) A[a][b] -= g; }
      if (b >= 0) { A[b][b] += g; A[b][n] += i; if (a >= 0) A[b][a] -= g; }
    };
    const g3 = (r, c, g) => { if (r >= 0 && c >= 0) A[r][c] += g; }, pr = (r, i) => { if (r >= 0) A[r][n] += i; };
    for (const k of E) {
      const e = k.e;
      if (e.t == 'Q') {
        const z = e.pnp ? -1 : 1, q = _bjt(e, k.vd, k.v2), { a: c, b, c: em } = k;
        for (const [r, i, f, v] of [[c, q.ic, q.cf, q.cr], [b, q.ib, q.bf, q.br]]) for (const [u, w] of [[r, 1], [em, -1]]) { g3(u, b, w * (f + v)); g3(u, em, -w * f); g3(u, c, -w * v); pr(u, -w * z * (i - f * k.vd - v * k.v2)); }
      } else if (e.t == 'M') {
        const z = e.pmos ? -1 : 1, [i, gm, gd] = _fet(e, k.vd, k.v2), { a: d, b: g, c: s } = k;
        for (const [u, w] of [[d, 1], [s, -1]]) { g3(u, g, w * gm); g3(u, d, w * gd); g3(u, s, -w * (gm + gd)); pr(u, -w * z * (i - gm * k.vd - gd * k.v2)); }
      } else if (e.t == 'O') {
        const m = 1 + dtO * OZ.w / OZ.a0; let v = (k.vo + dtO * OZ.w * (k.vd + OZ.os)) / m, sl = dtO * OZ.w / m; const sr = OZ.sr * dtO;
        if (Math.abs(v - k.vo) > sr) { v = k.vo + Math.sign(v - k.vo) * sr; sl = 0; } if (Math.abs(v) > OZ.um) { v = Math.sign(v) * OZ.um; sl = 0; }
        k.von = v; const g = 1 / OZ.ro; g3(k.c, k.c, g); g3(k.c, k.a, -g * sl); g3(k.c, k.b, g * sl); pr(k.c, g * (v - sl * k.vd));
      } else if (e.t == 'T') { st(k.c, k.b, 1 / 150, 0); k.st.on ? st(k.a, k.b, 10, -10 * k.st.s) : st(k.a, k.b, 1e-9, 0); } // otvorený: 1 V a 0,1 Ω
      else if (e.t == 'N') { // výstup v log. 1 je o 1,5 V nižší ako napájanie, vývod 7 v log. 0 vybíja
        const [g, , o, , c, , d, v] = k.x; st(v, c, 1 / 5e3, 0); st(c, g, 1 / 1e4, 0); st(o, g, .1, -.1 * (k.q ? Math.max(0, k.uv - 1.5) : .1)); st(d, g, k.q ? 1e-9 : .1, 0); st(v, g, 1e-3, 0);
      } else if (e.t == 'H') { const u = k.uv, y = Math.max(0, Math.min(u, (k.vx - u / 2) * 8 + u / 2)); st(k.x[1], k.x[3], .02, -.02 * y); }
      else if (e.t == 'P') { const [i, g] = _opt(S, k, k.vd); st(k.a, k.b, g, i - g * k.vd); }
      else if (e.t == 'I') st(k.a, k.b, 1 / e.ro, S.sk * e.i);
      else if (e.t == 'R') st(k.a, k.b, 1 / e.r, 0);
      else if (e.t == 'S') st(k.a, k.b, 1 / e.r(t), 0);
      else if (e.t == 'V') st(k.a, k.b, 1 / e.r, -zdr(e) / e.r);
      else if (e.t == 'C') { if (dt) st(k.a, k.b, e.c / dt, -e.c / dt * k.uc); }
      else if (e.t == 'L') { const g = 1 / (e.rs + (dt ? e.l / dt : 0)); st(k.a, k.b, g, dt ? g * e.l / dt * k.ic : 0); }
      else { const [i, g] = _nel(e, k.vd); st(k.a, k.b, g, i - g * k.vd); }
    }
    x = _gauss(A, n);
    let d = 0, nel = false;
    for (const k of E) if (k.e.t == 'D' || k.e.t == 'Z') { nel = true; const w = U(k.a) - U(k.b), v = _obmedz(k.e, w, k.vd); d = Math.max(d, Math.abs(w - k.vd)); k.vd = v; }
    for (const k of E) {
      const e = k.e, blok = it > 40 ? .5 : 1; let a, b;
      if (e.t == 'Q') { const z = e.pnp ? -1 : 1; a = z * (U(k.b) - U(k.c)); b = z * (U(k.b) - U(k.a)); d = Math.max(d, Math.abs(a - k.vd), Math.abs(b - k.v2)); k.vd = _obmedz(e, a, k.vd); k.v2 = _obmedz(e, b, k.v2); }
      else if (e.t == 'M') { const z = e.pmos ? -1 : 1, l = (w, o) => o + Math.max(-3, Math.min(3, w - o)) * blok; a = z * (U(k.b) - U(k.c)); b = z * (U(k.a) - U(k.c)); d = Math.max(d, Math.abs(a - k.vd), Math.abs(b - k.v2)); k.vd = l(a, k.vd); k.v2 = l(b, k.v2); }
      else if (e.t == 'P') { a = U(k.a) - U(k.b); d = Math.max(d, Math.abs(a - k.vd)); k.vd += Math.max(-1, Math.min(1, a - k.vd)) * blok; }
      else if (e.t == 'O') { a = U(k.a) - U(k.b); d = Math.max(d, Math.abs(a - k.vd)); k.vd += (a - k.vd) * blok; }
      else continue; nel = true;
    }
    if (!nel || d < 1e-6) { S.konv = true; break; }
  }
  return x;
}
function _krok(S, t, dt, x, dtO = dt) {
  const { E } = S, x0 = x, uloz = () => E.map(k => [k.vd, k.v2, k.von]), vrat = z => E.forEach((k, i) => [k.vd, k.v2, k.von] = z[i]), z0 = uloz(); x = _newton(S, t, dt, x, dtO);
  if (!S.konv && !E.some(k => k.e.t == 'O')) { // pomyselný čas: uzly sa k riešeniu posúvajú postupne, ako v skutočnom obvode s kapacitami
    vrat(z0); let xm = x0, z = z0, g = 1e-2, hotovo = false; for (let j = 0; j < 400 && !hotovo; j++) { const y = _newton(S, t, dt, xm, dtO, g, xm); if (S.konv) { const d = Math.max(...y.map((v, i) => Math.abs(v - xm[i]))); xm = y; z = uloz(); if (d < .3) g /= 3; if (g < 1e-11) hotovo = true; } else { vrat(z); g *= 5; } }
    x = _newton(S, t, dt, xm, dtO); if (!S.konv) { vrat(z); x = xm; }
  }
  const U = i => i < 0 ? 0 : x[i], zdr = e => S.sk * (typeof e.u == 'function' ? e.u(t) : e.u);
  for (const k of E) {
    const e = k.e, u = U(k.a) - U(k.b);
    if (e.t == 'Q') { const z = e.pnp ? -1 : 1, q = _bjt(e, z * (U(k.b) - U(k.c)), z * (U(k.b) - U(k.a))); k.i = z * q.ic; k.i2 = z * q.ib; }
    else if (e.t == 'M') { const z = e.pmos ? -1 : 1; k.i = z * _fet(e, z * (U(k.b) - U(k.c)), z * (U(k.a) - U(k.c)))[0]; }
    else if (e.t == 'T') { const v = U(k.a) - U(k.b); k.i = k.st.on ? 10 * (v - k.st.s) : v * 1e-9; k.ig = (U(k.c) - U(k.b)) / 150; k.uak = v; }
    else if (e.t == 'N' || e.t == 'H') k.i = 0;
    else if (e.t == 'P') k.i = _opt(S, k, u)[0];
    else if (e.t == 'O') { k.vo = k.von; k.i = (k.vo - U(k.c)) / OZ.ro; }
    else if (e.t == 'I') k.i = S.sk * e.i + u / e.ro;
    else if (e.t == 'R') k.i = u / e.r; else if (e.t == 'S') k.i = u / e.r(t);
    else if (e.t == 'V') k.i = (zdr(e) - u) / e.r; // prúd dodávaný zdrojom
    else if (e.t == 'C') { k.i = dt ? e.c * (u - k.uc) / dt : 0; k.uc = u; }
    else if (e.t == 'L') { k.i = (u + (dt ? e.l / dt * k.ic : 0)) / (e.rs + (dt ? e.l / dt : 0)); k.ic = k.i; }
    else k.i = _nel(e, u)[0];
  }
  return x;
}
// Zmena stavu prvkov s pamäťou po vyriešenom kroku. Vráti true, ak sa niečo preklopilo.
function _pamat(S, x, dt) {
  let zmena = false; const U = i => i < 0 ? 0 : x[i];
  for (const k of S.E) {
    const e = k.e;
    if (e.t == 'T') {
      const s = k.st; if (!s.on) { if ((e.triak ? Math.abs(k.ig) : k.ig) >= e.ig && (e.triak ? Math.abs(k.uak) : k.uak) > 1.2) { s.on = zmena = true; s.s = Math.sign(k.uak); } } else if (k.i * s.s < e.ih) { s.on = false; zmena = true; }
    } else if (e.t == 'N') {
      const [g, t, , r, c, h, , v] = k.x, z = U(g), uv = U(v) - z, p = k.q; if (Math.abs(uv - k.uv) > .01) zmena = true; k.uv = uv;
      if (uv < 3 || U(r) - z < .7) k.q = false; else if (U(t) - z < (U(c) - z) / 2) k.q = true; else if (U(h) - z > U(c) - z) k.q = false; if (p != k.q) zmena = true;
    } else if (e.t == 'H') {
      const u = U(k.x[2]) - U(k.x[3]); if (Math.abs(u - k.uv) > .01) zmena = true; k.uv = u; const ciel = U(k.x[0]) - U(k.x[3]) < u / 2 ? u : 0, p = k.vx;
      k.vx = dt ? p + Math.max(-1, Math.min(1, (ciel - p) / 1e-9)) * Math.min(Math.abs(ciel - p), u / 2 / e.td * dt) : ciel; if (!dt && p != ciel) zmena = true;
    }
  }
  return zmena;
}
// Ustálený jednosmerný stav. Ak Newton nekonverguje, zdroje sa nabehnú postupne. Operačné zosilňovače sa ustália v pomyselnom čase.
function _ustal(S) {
  let x = _ustal1(S); if (S.E.some(k => /[TNH]/.test(k.e.t))) for (let i = 0; i < 12 && _pamat(S, x, 0); i++) x = _krok(S, 0, 0, x); return x;
}
function _ustal1(S) {
  let x = new Float64Array(S.n);
  if (S.E.some(k => k.e.t == 'O')) { for (let j = 0, h = 5e-8; j < 260; j++, h *= 1.1) { const p = S.E.map(k => k.vo); x = _krok(S, 0, 0, x, h); if (j > 70 && S.E.every((k, i) => Math.abs(k.vo - p[i]) < 1e-9)) break; } return x; }
  x = _krok(S, 0, 0, x); if (S.konv) return x;
  for (const k of S.E) k.vd = k.v2 = 0; for (let q = 1; q <= 20; q++) { S.sk = q / 20; x = _krok(S, 0, 0, x); } return x;
}
function dc(prvky) {
  const S = _siet(prvky), x = _ustal(S);
  return { U: n => S.ix.has(n) && S.ix.get(n) >= 0 ? x[S.ix.get(n)] : 0, I: e => S.E.find(k => k.e === e)?.i ?? 0, I2: e => S.E.find(k => k.e === e)?.i2 ?? 0, konv: S.konv };
}
// Časový priebeh od nuly s vybitými kondenzátormi. Zaznamená posledných `okno` sekúnd.
// odDC: začne z ustáleného stavu (nabité kondenzátory), nie od nuly
function tran(prvky, { T, dt, okno = T, odDC }) {
  const S = _siet(prvky), N = Math.round(T / dt), od = N - Math.round(okno / dt), M = N - od;
  const u = S.uzly.map(() => new Float32Array(M + 1)), i2 = S.E.map(k => k.e.t == 'Q' ? new Float32Array(M + 1) : null), ii = S.E.map(() => new Float32Array(M + 1));
  const max = S.E.map(() => 0), kedy = S.E.map(() => 0), minU = S.E.map(() => 0), kedyU = S.E.map(() => 0);
  const pam = S.E.some(k => /[TNH]/.test(k.e.t)); let x = odDC ? _ustal(S) : new Float64Array(S.n);
  for (let s = 0; s <= N; s++) {
    if (s) { x = _krok(S, s * dt, dt, x); if (pam) _pamat(S, x, dt); }
    S.E.forEach((k, j) => {
      const i = Math.abs(k.i || 0), v = (k.a < 0 ? 0 : x[k.a]) - (k.b < 0 ? 0 : x[k.b]);
      if (i > max[j]) { max[j] = i; kedy[j] = s * dt; } if (v < minU[j]) { minU[j] = v; kedyU[j] = s * dt; }
    });
    if (s >= od) { x.forEach((v, j) => u[j][s - od] = v); S.E.forEach((k, j) => { ii[j][s - od] = k.i || 0; if (i2[j]) i2[j][s - od] = k.i2 || 0; }); }
  }
  const vz = (p, t) => { const q = Math.max(0, Math.min(M, t / dt)), i = Math.floor(q); return i >= M ? p[M] : p[i] + (p[i + 1] - p[i]) * (q - i); };
  const pr = p => { let s = 0; for (let i = 1; i <= M; i++) s += p[i]; return s / M; };
  const J = e => S.E.findIndex(k => k.e === e), K = n => S.ix.get(n) ?? -1;
  return {
    T: okno, U: n => K(n) < 0 ? 0 : pr(u[K(n)]), I: e => J(e) < 0 ? 0 : pr(ii[J(e)]), I2: e => i2[J(e)] ? pr(i2[J(e)]) : 0,
    u: (n, t) => K(n) < 0 ? 0 : vz(u[K(n)], t), i: (e, t) => J(e) < 0 ? 0 : vz(ii[J(e)], t),
    Imax: e => J(e) < 0 ? 0 : max[J(e)], kedyI: e => kedy[J(e)] ?? 0, Umin: e => J(e) < 0 ? 0 : minU[J(e)], kedyU: e => kedyU[J(e)] ?? 0
  };
}
// Lineárny obvod pri kmitočte f: vráti prenos [re, im] z jednotkového zdroja do uzla
function ac(prvky, f) {
  const S = _siet(prvky), n = S.n, N = 2 * n, w = 2 * Math.PI * f, A = []; // reálna sústava 2n × 2n
  for (let i = 0; i < N; i++) { A.push(new Float64Array(N + 1)); A[i][i] = GZEM; }
  const st = (a, b, g, h) => { for (const [p, q, s] of [[a, a, 1], [b, b, 1], [a, b, -1], [b, a, -1]]) if (p >= 0 && q >= 0) { A[p][q] += s * g; A[p + n][q + n] += s * g; A[p][q + n] -= s * h; A[p + n][q] += s * h; } };
  for (const { e, a, b } of S.E) {
    if (e.t == 'R') st(a, b, 1 / e.r, 0); else if (e.t == 'C') st(a, b, 0, w * e.c);
    else if (e.t == 'V') { st(a, b, 1 / e.r, 0); if (a >= 0) A[a][N] += 1 / e.r; if (b >= 0) A[b][N] -= 1 / e.r; }
  }
  const x = _gauss(A, N), k = m => S.ix.get(m) ?? -1;
  return m => k(m) < 0 ? [0, 0] : [x[k(m)], x[k(m) + n]];
}
