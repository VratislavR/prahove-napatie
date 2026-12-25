// Riešič obvodov: uzlová analýza + Newton. Uzol '-' je zem.
// Prvky: R{a,b,r} (drot: true = spojenie uzlov) C{a,b,c} L{a,b,l,rs} D{a,b,is,vt} Z{a,b,uz,rz} (a = anóda) V{a,b,u|t=>u,r} S{a,b,r:t=>r}
const UTB = .02585, GMIN = 1e-12, GZEM = 1e-9; // GZEM drží plávajúce uzly pri zemi
const _exp = x => Math.exp(Math.min(x, 80));
const _sp = (x, s) => x / s > 40 ? x : s * Math.log1p(Math.exp(x / s)); // hladká náhrada max(x,0)

function _siet(prvky) {
  const kam = {}, k = n => { while (n in kam) n = kam[n]; return n; }; // drôt spája dva uzly do jedného
  for (const e of prvky) if (e.drot) { const a = k(e.a), b = k(e.b); if (a != b) a == '-' ? kam[b] = a : kam[a] = b; }
  prvky = prvky.filter(e => !e.drot);
  const uzly = [...new Set(prvky.flatMap(e => [k(e.a), k(e.b)]))].filter(n => n != '-');
  const cisla = new Map(uzly.map((n, i) => [n, i])); cisla.set('-', -1);
  const ix = { get: n => cisla.get(k(n)), has: n => cisla.has(k(n)) };
  return { uzly, ix, n: uzly.length, E: prvky.map(e => ({ e, a: ix.get(e.a), b: ix.get(e.b), vd: 0, ic: 0, uc: 0 })) };
}
// prúd a vodivosť nelineárneho prvku pri napätí v
function _nel(e, v) {
  if (e.t == 'D') { const q = _exp(v / e.vt); return [e.is * (q - 1), e.is / e.vt * q + GMIN]; }
  const q = _exp(v / UTB), s = .01, x = -v - (e.uz - .005 * e.rz); // prieraz: 5 mA pri U_Z
  return [1e-14 * (q - 1) - _sp(x, s) / e.rz, 1e-14 / UTB * q + 1 / (1 + Math.exp(-Math.max(-700, Math.min(700, x / s)))) / e.rz + GMIN];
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
function _krok(S, t, dt, x) {
  const { n, E } = S, U = i => i < 0 ? 0 : x[i];
  for (let it = 0; it < 200; it++) {
    const A = []; for (let i = 0; i < n; i++) { A.push(new Float64Array(n + 1)); A[i][i] = GZEM; }
    const st = (a, b, g, i) => { // vodivosť g a prúd i tečúci z a do b
      if (a >= 0) { A[a][a] += g; A[a][n] -= i; if (b >= 0) A[a][b] -= g; }
      if (b >= 0) { A[b][b] += g; A[b][n] += i; if (a >= 0) A[b][a] -= g; }
    };
    for (const k of E) {
      const e = k.e;
      if (e.t == 'R') st(k.a, k.b, 1 / e.r, 0);
      else if (e.t == 'S') st(k.a, k.b, 1 / e.r(t), 0);
      else if (e.t == 'V') st(k.a, k.b, 1 / e.r, -(typeof e.u == 'function' ? e.u(t) : e.u) / e.r);
      else if (e.t == 'C') { if (dt) st(k.a, k.b, e.c / dt, -e.c / dt * k.uc); }
      else if (e.t == 'L') { const g = 1 / (e.rs + (dt ? e.l / dt : 0)); st(k.a, k.b, g, dt ? g * e.l / dt * k.ic : 0); }
      else { const [i, g] = _nel(e, k.vd); st(k.a, k.b, g, i - g * k.vd); }
    }
    x = _gauss(A, n);
    let d = 0, nel = false;
    for (const k of E) if (k.e.t == 'D' || k.e.t == 'Z') { nel = true; const w = U(k.a) - U(k.b), v = _obmedz(k.e, w, k.vd); d = Math.max(d, Math.abs(w - k.vd)); k.vd = v; }
    if (!nel || d < 1e-6) break;
  }
  for (const k of E) {
    const e = k.e, u = U(k.a) - U(k.b);
    if (e.t == 'R') k.i = u / e.r; else if (e.t == 'S') k.i = u / e.r(t);
    else if (e.t == 'V') k.i = ((typeof e.u == 'function' ? e.u(t) : e.u) - u) / e.r; // prúd dodávaný zdrojom
    else if (e.t == 'C') { k.i = dt ? e.c * (u - k.uc) / dt : 0; k.uc = u; }
    else if (e.t == 'L') { k.i = (u + (dt ? e.l / dt * k.ic : 0)) / (e.rs + (dt ? e.l / dt : 0)); k.ic = k.i; }
    else k.i = _nel(e, u)[0];
  }
  return x;
}
function dc(prvky) {
  const S = _siet(prvky), x = _krok(S, 0, 0, new Float64Array(S.n));
  return { U: n => S.ix.has(n) && S.ix.get(n) >= 0 ? x[S.ix.get(n)] : 0, I: e => S.E.find(k => k.e === e)?.i ?? 0 };
}
// Časový priebeh od nuly s vybitými kondenzátormi. Zaznamená posledných `okno` sekúnd.
function tran(prvky, { T, dt, okno = T }) {
  const S = _siet(prvky), N = Math.round(T / dt), od = N - Math.round(okno / dt), M = N - od;
  const u = S.uzly.map(() => new Float32Array(M + 1)), ii = S.E.map(() => new Float32Array(M + 1));
  const max = S.E.map(() => 0), kedy = S.E.map(() => 0), minU = S.E.map(() => 0), kedyU = S.E.map(() => 0);
  let x = new Float64Array(S.n);
  for (let s = 0; s <= N; s++) {
    if (s) x = _krok(S, s * dt, dt, x);
    S.E.forEach((k, j) => {
      const i = Math.abs(k.i || 0), v = (k.a < 0 ? 0 : x[k.a]) - (k.b < 0 ? 0 : x[k.b]);
      if (i > max[j]) { max[j] = i; kedy[j] = s * dt; } if (v < minU[j]) { minU[j] = v; kedyU[j] = s * dt; }
    });
    if (s >= od) { x.forEach((v, j) => u[j][s - od] = v); S.E.forEach((k, j) => ii[j][s - od] = k.i || 0); }
  }
  const vz = (p, t) => { const q = Math.max(0, Math.min(M, t / dt)), i = Math.floor(q); return i >= M ? p[M] : p[i] + (p[i + 1] - p[i]) * (q - i); };
  const pr = p => { let s = 0; for (let i = 1; i <= M; i++) s += p[i]; return s / M; };
  const J = e => S.E.findIndex(k => k.e === e), K = n => S.ix.get(n) ?? -1;
  return {
    T: okno, U: n => K(n) < 0 ? 0 : pr(u[K(n)]), I: e => J(e) < 0 ? 0 : pr(ii[J(e)]),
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
