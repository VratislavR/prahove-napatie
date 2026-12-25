// Budova z 13 šesťuholníkov, pohyb a postavy
const NAZVY = ['Vstupná hala', 'Pasívne prvky', 'PN priechod', 'Diódy v obvode', 'Bipolárny tranzistor', 'MOSFET', 'Zapojenia s tranzistormi', 'Diferenčný zosilňovač', 'Operačné zosilňovače', 'Číslicové obvody', 'Tyristor a triak', 'Optoelektronika', 'HEMT, HBT a 555'];
const HOTOVE = 3; // miestnosti, ktoré sú už postavené
const POLOMER = 210, OSI = [[0, 0], [1, -1], [1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [2, -1], [2, 0], [1, 1], [-2, 1], [-2, 0], [-1, -1]];
const STREDY = OSI.map(([q, r]) => ({ x: POLOMER * 1.732 * (q + r / 2), y: POLOMER * 1.5 * r }));
const DVERE = []; STREDY.forEach((a, i) => STREDY.forEach((b, j) => { if (i < j && Math.hypot(a.x - b.x, a.y - b.y) < POLOMER * 1.8) DVERE.push([i, j]); }));
const STANOVISTIA = [{ x: 0, y: -55, k: 'stol' }, { x: -106, y: 40, k: 'test' }, { x: 106, y: 40, k: 'lab' }, { x: 0, y: 112, k: 'hlbka' }];
const vHexe = (p, c, m) => { const x = Math.abs(p.x - c.x), y = Math.abs(p.y - c.y), r = POLOMER - m; return x <= r * .866 && y <= r - x * .577; };
const Budova = {
  ja: { x: 0, y: 60 }, on: { x: -70, y: 90, d: 1, f: 0 }, kl: {}, ciel: null, cesta: [], kam: { x: 0, y: 0 }, z: 1, t: 0, blizko: null, bezi: false,
  miestnost(p = this.ja) { return STREDY.findIndex(c => vHexe(p, c, 0)); },
  volno(p) {
    const ot = Hra.otvorene();
    if (STREDY.some((c, i) => i <= ot && vHexe(p, c, 26) && !(i && ((Math.abs(p.x - c.x) < 74 && p.y > c.y - 92 && p.y < c.y - 22) || (Math.abs(p.x - c.x) < 44 && p.y > c.y + 100))))) return true;
    return DVERE.some(([i, j]) => { if (j > ot) return false; const a = STREDY[i], b = STREDY[j], l = Math.hypot(b.x - a.x, b.y - a.y), u = (b.x - a.x) / l, w = (b.y - a.y) / l, s = (p.x - a.x) * u + (p.y - a.y) * w, q = Math.abs((p.x - a.x) * w - (p.y - a.y) * u); return q < 24 && Math.abs(s - l / 2) < 45; });
  },
  chod(p) { // hľadanie cesty po mriežke 12 px, potom vyrovnanie zákrut
    const G = 12, k = (a, b) => a + ',' + b, s = [Math.round(this.ja.x / G), Math.round(this.ja.y / G)], z = { [k(...s)]: null }, q = [s]; let naj = s, bd = 1 / 0;
    for (let i = 0; i < q.length; i++) { const c = q[i], d = Math.hypot(c[0] * G - p.x, c[1] * G - p.y); if (d < bd) { bd = d; naj = c; if (d < G * .8) break; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c[0] + a, c[1] + b]; if (!(k(...n) in z) && this.volno({ x: n[0] * G, y: n[1] * G })) { z[k(...n)] = c; q.push(n); } } }
    const P = []; for (let c = naj; c; c = z[k(...c)]) P.unshift({ x: c[0] * G, y: c[1] * G });
    const vidi = (a, b) => { const n = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 4); for (let t = 0; t <= n; t++) if (!this.volno({ x: a.x + (b.x - a.x) * t / n, y: a.y + (b.y - a.y) * t / n })) return false; return true; };
    this.cesta = []; let e = 0; while (e < P.length - 1) { let m = P.length - 1; while (m > e + 1 && !vidi(P[e], P[m])) m--; this.cesta.push(P[m]); e = m; } this.ciel = this.cesta.shift() || null;
  },
  krok() {
    this.t++; const me = this.ja, pal = this.on, k = this.kl; let dx = (k.r || 0) - (k.l || 0), dy = (k.d || 0) - (k.u || 0);
    if (this.ciel) { dx = this.ciel.x - me.x; dy = this.ciel.y - me.y; if (Math.hypot(dx, dy) < 6) { this.ciel = this.cesta.shift() || null; dx = dy = 0; } }
    const l = Math.hypot(dx, dy); me.ide = false;
    if (l) { dx *= 4 / l; dy *= 4 / l; const x = me.x, y = me.y; if (this.volno({ x: x + dx, y: y + dy })) { me.x += dx; me.y += dy; } else if (this.volno({ x: x + dx, y })) me.x += dx; else if (this.volno({ x, y: y + dy })) me.y += dy; me.ide = x != me.x || y != me.y; if (!me.ide) { this.ciel = null; this.cesta = []; } }
    const px = me.x - pal.x, py = me.y - pal.y, q = Math.hypot(px, py); pal.ide = q > 88; if (pal.ide) { pal.x += px / q * 4; pal.y += py / q * 4; pal.f += .14; if (Math.abs(px) > 4) pal.d = Math.sign(px); }
    const r = this.miestnost(), naj = r > 0 && r <= HOTOVE ? STANOVISTIA.map(s => [Math.hypot(me.x - STREDY[r].x - s.x, me.y - STREDY[r].y - s.y), s]).filter(s => s[0] < 90).sort((a, b) => a[0] - b[0])[0]?.[1] : null, kk = naj ? r + naj.k : '';
    if (this.kk !== kk) { this.kk = kk; const b = $('vstup'); b.hidden = !naj; if (naj) { b.textContent = Hra.popisStanovista(r, naj.k); b.onclick = () => Hra.stanoviste(r, naj.k); } }
    const kde = r > 0 ? `Laboratórium ${r}: ${NAZVY[r]}` : 'Vstupná hala. Choď šípkami, WASD alebo klikni na podlahu.'; if (this.kde != kde) $('kde').textContent = this.kde = kde;
  },
  spusti() {
    const cv = $('mapa'), g = cv.getContext('2d'), wk = new Image(); wk.src = 'img/chodza.webp'; let posl = performance.now(), zas = 0;
    const KL = { ArrowUp: 'u', KeyW: 'u', ArrowDown: 'd', KeyS: 'd', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' }, volny = () => $('lab').hidden && !$('dlg').open;
    addEventListener('keydown', e => { if (!volny()) return; if (KL[e.code] && !e.target.closest('button')) { this.kl[KL[e.code]] = 1; this.ciel = null; this.cesta = []; e.preventDefault(); } if (e.code == 'KeyE' && !$('vstup').hidden) $('vstup').click(); });
    addEventListener('keyup', e => { if (KL[e.code]) this.kl[KL[e.code]] = 0; }); addEventListener('blur', () => this.kl = {});
    cv.onpointerdown = e => this.chod({ x: (e.clientX - innerWidth / 2) / this.z + this.kam.x, y: (e.clientY - innerHeight / 2) / this.z + this.kam.y });
    const snimka = () => { const now = performance.now(); zas = Math.min(zas + now - posl, 200); posl = now; if ($('lab').hidden) { const d = devicePixelRatio || 1; if (cv.width != Math.round(innerWidth * d) || cv.height != Math.round(innerHeight * d)) { cv.width = Math.round(innerWidth * d); cv.height = Math.round(innerHeight * d); } for (; zas >= 16; zas -= 16) if (volny()) this.krok(); this.maluj(g, d, wk); } requestAnimationFrame(snimka); }; snimka();
  },
  maluj(g, d, wk) {
    const me = this.ja, k = this.kam, z = this.z = Math.min(1.15, Math.max(.62, innerWidth / 1150)), ot = Hra.otvorene(); if (pokojne()) { k.x = me.x; k.y = me.y - 40; } else { k.x += (me.x - k.x) * .1; k.y += (me.y - 40 - k.y) * .1; }
    g.setTransform(d * z, 0, 0, d * z, d * (innerWidth / 2 - k.x * z), d * (innerHeight / 2 - k.y * z)); g.clearRect(k.x - 4e3, k.y - 4e3, 8e3, 8e3); g.textAlign = 'center';
    const hex = (c, r) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i - 30); g.lineTo(c.x + r * Math.cos(a), c.y + r * Math.sin(a)); } g.closePath(); };
    STREDY.forEach((c, i) => { const on = i <= ot; hex(c, POLOMER - 6); g.fillStyle = on ? (!i || Hra.zakladHotovy(i) ? '#ffe2a0' : '#aeb9dc') : '#1b2247'; g.fill(); g.lineWidth = 12; g.strokeStyle = on ? '#4a5590' : '#2a3363'; g.stroke(); if (on) { hex(c, POLOMER - 26); g.lineWidth = 2; g.strokeStyle = '#10141d22'; g.stroke(); } });
    DVERE.forEach(([i, j]) => { const a = STREDY[i], b = STREDY[j], on = j <= ot; g.save(); g.translate((a.x + b.x) / 2, (a.y + b.y) / 2); g.rotate(Math.atan2(b.y - a.y, b.x - a.x)); g.fillStyle = on ? '#e6c680' : '#3a4478'; g.fillRect(-17, -30, 34, 60); if (!on) { g.fillStyle = '#c8322b'; g.fillRect(-4, -30, 8, 60); } g.restore(); });
    STREDY.forEach((c, i) => { const on = i <= ot; g.fillStyle = on ? '#1b2130' : '#a9b3de'; g.font = '800 21px "Bricolage Grotesque",sans-serif'; g.fillText(i ? i + '. ' + NAZVY[i] : NAZVY[0], c.x, c.y + (i ? -112 : -100), POLOMER * 1.3); if (!i) this.hala(g, c); else if (i > HOTOVE) { g.font = '600 17px "Bricolage Grotesque",sans-serif'; g.fillText('Pripravuje sa', c.x, c.y - 86); } else { if (!on) { g.font = '600 17px "Bricolage Grotesque",sans-serif'; g.fillText('Otvorí sa po miestnosti ' + (i - 1), c.x, c.y - 134 + 160); } else this.nabytok(g, c, i); } });
    const stud = () => this.student(g, me.x, me.y, me.ide), kar = () => { if (!wk.complete || !wk.naturalWidth) return; const p = this.on, f = p.ide ? Math.floor(p.f) % 5 : 4; g.save(); g.translate(p.x, p.y); g.scale(p.d, 1); g.drawImage(wk, f * 110, 0, 110, 180, -40, -126, 80, 131); g.restore(); };
    [[me.y, stud], [this.on.y, kar]].sort((a, b) => a[0] - b[0]).forEach(x => x[1]());
  },
  hala(g, c) { g.save(); g.translate(c.x, c.y); g.strokeStyle = '#b98a2a'; g.lineWidth = 5; g.beginPath(); g.moveTo(-70, -30); g.lineTo(-26, -30); g.moveTo(26, -30); g.lineTo(70, -30); g.moveTo(-26, -56); g.lineTo(-26, -4); g.lineTo(18, -30); g.closePath(); g.moveTo(20, -56); g.lineTo(20, -4); g.stroke(); g.restore(); },
  nabytok(g, c, i) {
    g.save(); g.translate(c.x, c.y - 55); g.lineWidth = 4; g.strokeStyle = '#10141d'; const b = (x, y, w, h, f, r = 4) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = f; g.fill(); g.stroke(); }, pop = (t, x, y) => { g.fillStyle = '#1b2130'; g.font = '600 15px "Bricolage Grotesque",sans-serif'; g.fillText(t, x, y); }, s = Hra.stav;
    b(-68, -24, 136, 50, '#b98a5a'); b(-60, -14, 58, 26, '#f8f6ee'); b(10, -36, 46, 34, '#3b4252'); g.strokeStyle = '#8ee6b0'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= 34; x++) g.lineTo(16 + x, -19 + (i == 3 ? -Math.abs(Math.sin(x / 5.5)) : i == 1 ? Math.sin(x / 5.5) : 1 - Math.exp(x / 9) / 22) * 8); g.stroke(); g.strokeStyle = '#10141d'; g.lineWidth = 4;
    const hv = MIESTNOSTI[i].zaklad.reduce((a, u) => a + (s.hv[u] || 0), 0); pop(`${hv} z ${MIESTNOSTI[i].zaklad.length * 3} hviezd`, 0, 46);
    b(-138, 72, 64, 44, '#24513f'); g.fillStyle = '#f2f7ea'; g.font = '800 24px "Bricolage Grotesque",sans-serif'; g.fillText(s.test[i] ? '✓' : '?', -106, 102); pop('Test', -106, 134);
    b(74, 72, 62, 44, '#8b93a8'); b(82, 80, 28, 18, '#c9d6b8', 2); g.beginPath(); g.arc(122, 89, 6, 0, 7); g.fillStyle = '#c8322b'; g.fill(); g.stroke(); pop(MIESTNOSTI[i].lab.every(u => Hra.splnena(u)) ? 'Cvičenie ✓' : 'Cvičenie', 106, 134);
    const ok = Hra.zakladHotovy(i) || Hra.vsetko; g.globalAlpha = ok ? 1 : .4; b(-38, 176, 76, 32, '#6b4c8f'); g.beginPath(); g.arc(-12, 170, 11, 0, 7); g.fillStyle = '#d6ecf5'; g.fill(); g.stroke(); g.beginPath(); g.moveTo(-4, 178); g.lineTo(8, 188); g.stroke(); g.globalAlpha = 1; pop(ok ? (MIESTNOSTI[i].hlbka.every(u => Hra.splnena(u)) ? 'Výskum ✓' : 'Výskumný kút') : 'Výskum je zamknutý', 0, 226 - 72); g.restore();
  },
  student(g, x, y, ide) {
    const s = ide ? Math.sin(this.t / 5) * 7 : 0, zena = Hra.stav.postava == 'studentka'; g.save(); g.translate(x, y); g.lineWidth = 4; g.strokeStyle = '#10141d'; g.lineJoin = 'round'; const b = (c, f) => { g.fillStyle = c; g.beginPath(); f(); g.fill(); g.stroke(); };
    g.fillStyle = '#0003'; g.beginPath(); g.ellipse(0, 2, 24, 7, 0, 0, 7); g.fill(); if (zena) b('#3a2016', () => g.roundRect(-23, -96, 46, 52, 18));
    b('#3b4252', () => g.roundRect(-13 + s / 2, -26, 11, 27, 4)); b('#3b4252', () => g.roundRect(2 - s / 2, -26, 11, 27, 4)); b(zena ? '#2a8f86' : '#e08a1e', () => g.roundRect(-18, -62, 36, 40, 11)); b('#f3c39a', () => g.arc(0, -80, 20, 0, 7));
    b(zena ? '#3a2016' : '#5a2e1c', () => { g.arc(0, -84, 21, Math.PI, 0); zena ? g.quadraticCurveTo(12, -98, -2, -92) : g.quadraticCurveTo(8, -92, -4, -88); g.quadraticCurveTo(-14, -88, -21, -84); }); g.fillStyle = '#10141d'; g.beginPath(); g.arc(-7, -77, 2.6, 0, 7); g.arc(7, -77, 2.6, 0, 7); g.fill(); g.restore();
  }
};
