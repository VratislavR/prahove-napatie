// Hudba v pozadí. Nie je to nahrávka: tóny počíta prehliadač a melódiu vyberá posuvný register so spätnou väzbou (LFSR), obvod z klopných obvodov a hradiel XOR.
const posun = r => r & 1 ? r >> 1 ^ 0xB400 : r >> 1; // 16 bitov, zopakuje sa až po 65 535 krokoch
// basový tón a tóny akordu ako čísla MIDI, každý akord trvá dva takty
const AKORDY = [[38, 62, 65, 69, 72, 76], [34, 62, 65, 69, 70, 74], [41, 60, 64, 65, 69, 72], [36, 60, 64, 67, 69, 74], [31, 58, 62, 65, 69, 70], [34, 62, 65, 69, 70, 77], [38, 60, 65, 69, 74, 76], [33, 60, 64, 67, 69, 72]];
const Hudba = {
  ac: null, r: 0xACE1, s: 0, cas: 0, OSMINA: 60 / 78 / 2,
  retaz(ac) { const vstup = ac.createGain(), echo = ac.createDelay(1), sp = ac.createGain(), k = ac.createDynamicsCompressor(), von = ac.createGain(); echo.delayTime.value = this.OSMINA * 1.5; sp.gain.value = .38; vstup.connect(k); echo.connect(sp); sp.connect(echo); sp.connect(vstup); k.connect(von); von.connect(ac.destination); return { vstup, echo, von }; },
  ton(ac, kam, typ, m, t, nabeh, drz, hlas, filter, rozlad = 0) {
    const o = ac.createOscillator(), g = ac.createGain(), f = ac.createBiquadFilter(); o.type = typ; o.frequency.value = 440 * 2 ** ((m - 69) / 12); o.detune.value = rozlad; f.frequency.value = filter;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(hlas, t + nabeh); g.gain.setTargetAtTime(0, t + nabeh + drz, .18 + nabeh / 3); o.connect(f); f.connect(g); for (const c of kam) g.connect(c); o.start(t); o.stop(t + nabeh + drz + 1.2 + nabeh * 2);
  },
  // jedna osmina skladby; pri pracovnom stole je pokojnejšia a bez bicích
  krok(ac, K, t, stol) {
    const s = this.s++, [bas, ...A] = AKORDY[Math.floor(s / 16) % AKORDY.length], O = this.OSMINA; for (let i = 0; i < 5; i++) this.r = posun(this.r); const r = this.r;
    if (s % 16 == 0) { for (const m of A.slice(0, 4)) for (const d of [-6, 6]) this.ton(ac, [K.vstup], 'sawtooth', m - 12, t, 1.1, O * 12, .02, 620, d); this.ton(ac, [K.vstup], 'triangle', bas, t, .03, O * 6, .17, 400); }
    if (s % 16 == 10) this.ton(ac, [K.vstup], 'triangle', bas + 7, t, .02, O * 2, .12, 400);
    if (r & 3) { const m = A[(r >> 2 & 15) % A.length] + (r >> 6 & 1 ? 12 : 0); this.ton(ac, [K.vstup, K.echo], 'triangle', m, t, .006, .05, stol ? .035 : .06, 2600); }
    if (stol) return;
    if (s % 8 == 0 || s % 8 == 5) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(105, t); o.frequency.exponentialRampToValueAtTime(44, t + .1); g.gain.setValueAtTime(s % 8 ? .12 : .2, t); g.gain.exponentialRampToValueAtTime(.001, t + .26); o.connect(g); g.connect(K.vstup); o.start(t); o.stop(t + .3); }
    if (s % 2) this.ton(ac, [K.vstup], 'square', 118, t, .001, .004, .008, 9000); // cvaknutie relé
  },
  zapni() {
    if (!this.ac) { this.ac = new AudioContext(); this.K = this.retaz(this.ac); this.K.von.gain.value = 0; }
    clearTimeout(this.stop); this.ac.resume(); this.K.von.gain.setTargetAtTime(.5, this.ac.currentTime, .6); clearInterval(this.hod);
    this.hod = setInterval(() => { const t = this.ac.currentTime; if (this.ac.state != 'running') return; if (this.cas < t) this.cas = t + .06; for (; this.cas < t + .5; this.cas += this.OSMINA) this.krok(this.ac, this.K, this.cas, !$('lab').hidden); }, 150);
  },
  vypni() { if (!this.ac) return; this.K.von.gain.setTargetAtTime(0, this.ac.currentTime, .08); this.stop = setTimeout(() => { clearInterval(this.hod); this.ac.suspend(); }, 400); },
  ma: () => typeof AudioContext != 'undefined',
  tlacidla() { document.querySelectorAll('.hudba').forEach(b => { b.hidden = !this.ma(); b.textContent = Hra.stav.hudba ? 'Hudba: zapnutá' : 'Hudba: vypnutá'; }); },
  prepni() { Hra.stav.hudba = !Hra.stav.hudba; Hra.uloz(); this.tlacidla(); Hra.stav.hudba ? this.zapni() : this.vypni(); },
  // prehliadač dovolí zvuk až po prvom kliknutí alebo klávese
  priprav() {
    this.tlacidla(); if (!this.ma()) return; document.querySelectorAll('.hudba').forEach(b => b.onclick = () => this.prepni());
    const prve = e => { removeEventListener('pointerup', prve); removeEventListener('keydown', prve); if (Hra.stav.hudba && !e.target.closest?.('.hudba')) this.zapni(); }; addEventListener('pointerup', prve); addEventListener('keydown', prve);
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.vypni(); else if (this.ac && Hra.stav.hudba) this.zapni(); });
  }
};
