// Úlohy bez nepájivého poľa. Každá scéna dostane prázdny prvok a L (ciele, správy) a zavolá zmena() po každom kroku.
const K_Q = 8.617e-5; // V/K
const isat = T => 1e-14 * (T / 300) ** 3 * Math.exp(-1.12 / K_Q * (1 / T - 1 / 300));
// Prepíše obsah otázky a vráti doň kurzor klávesnice, ak v ňom bol
const obnov = (d, fn) => { const mal = d.contains(document.activeElement) && document.activeElement != d; fn(); if (mal) { d.tabIndex = -1; (d.querySelector('button') || d).focus(); } };
const pokojne = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const SCENY = {
  priechod(el, L, zmena) {
    const OT = [['Zvýšiš napätie v priepustnom smere (+ na P). Čo sa stane?', ['Oblasť sa zúži a prúd porastie', 'Oblasť sa rozšíri a prúd porastie', 'Nič, kým nebude presne 0,7 V'], 0, 'Skús to: nastav aspoň +0,65 V a sleduj prúd po celej ceste.'],
      ['Teraz polaritu otočíš (− na P). Čo čakáš?', ['Prúd potečie rovnako, len opačne', 'Oblasť sa rozšíri a prúd takmer zanikne', 'Dióda sa hneď zničí'], 1, 'Skús to: nastav −3 V alebo menej.'],
      ['Diódou tečie stály prúd 1 mA a zohreješ ju. Čo spraví napätie?', ['Stúpne', 'Nezmení sa', 'Klesne'], 2, 'Skús to: prepni na stály prúd a odmeraj napätie pri 0 °C aj 60 °C.']];
    let krok = 0, volba = null, U = 0, C = 27, drz = 'U', videne = new Set(), t = 0;
    el.innerHTML = `<div class="otazka" aria-live="polite"></div><svg viewBox="0 0 640 230" class="krystal" role="img" aria-label="Rez priechodom PN"></svg>
      <fieldset class="ovl"><legend>Ovládanie</legend><label class="siroke">Napätie <output></output><input type="range" min="-5" max="0.75" step="0.01" value="0"></label>
      <div class="skup" role="group" aria-label="Teplota">${[0, 27, 60].map(c => `<button data-c="${c}">${c} °C</button>`).join('')}</div><div class="skup" role="group" aria-label="Čo ostáva stále"><button data-d="U">Držať napätie</button><button data-d="I">Držať prúd 1 mA</button></div></fieldset><div class="udaje"></div>`;
    const $ = s => el.querySelector(s), r = $('input'), body = Array.from({ length: 46 }, (_, i) => ({ x: (.5 + i * .7549) % 1, y: (.5 + i * .5698) % 1 }));
    const prud = () => { const T = C + 273.15; return drz == 'I' ? 1e-3 : isat(T) * (Math.exp(U / (K_Q * T)) - 1); };
    const nap = () => { const T = C + 273.15; return drz == 'I' ? K_Q * T * Math.log(1e-3 / isat(T) + 1) : U; };
    const otazka = () => obnov($('.otazka'), _otazka), _otazka = () => {
      const o = OT[krok], d = $('.otazka'); $('fieldset').disabled = volba == null && krok < 3; if (!o) { d.innerHTML = '<b>Hotovo.</b> Skúšaj ďalej, ako dlho chceš.'; return; }
      if (volba == null) { d.innerHTML = `<b>${o[0]}</b><div class="skup"></div>`; o[1].forEach((m, i) => { const b = document.createElement('button'); b.textContent = m; b.onclick = () => { volba = i; L.povedz((i == o[2] ? 'Dobrý odhad. ' : 'Uvidíme, či máš pravdu. ') + o[3]); otazka(); krok != 2 && ((drz = 'U'), (C = 27)); kresli(); zmena(); }; d.lastChild.append(b); }); }
      else d.innerHTML = `<b>${o[0]}</b><p>Tvoj odhad: ${o[1][volba]}. ${o[3]}</p>`;
    };
    const splnil = (i, s) => { const dobre = volba == OT[i][2]; volba = null; krok++; L.ciel(i, (dobre ? 'Tvoj odhad bol správny. ' : 'Odhad nesedel, ale teraz to vieš. ') + s, dobre ? 'rad' : 'napad'); otazka(); zmena(); };
    const skus = () => {
      if (volba != null) {
        if (krok == 0 && U >= .65 && drz == 'U') splnil(0, `Pri 0,55 V tieklo asi ${Lavica.prud(1e-14 * Math.exp(.55 / UTB))}, pri 0,65 V už ${Lavica.prud(1e-14 * Math.exp(.65 / UTB))}. Žiadny skok, len strmý rast.`);
        else if (krok == 1 && U <= -3 && drz == 'U') splnil(1, 'Oblasť je široká a tečie len nepatrný záverný prúd.');
        else if (krok == 2 && drz == 'I') { videne.add(C); if (videne.has(0) && videne.has(60)) splnil(2, 'Od 0 do 60 °C kleslo napätie asi o 108 mV, teda takmer 2 mV na stupeň.'); }
      } kresli();
    };
    const kresli = () => {
      const u = nap(), I = prud(), w = 38 * Math.sqrt(Math.max(.03, (.82 - u) / .82)), rych = I > 1e-9 ? Math.min(3, .25 * Math.log10(I / 1e-9)) : 0;
      let o = `<rect x="10" y="30" width="310" height="150" fill="#f6d5cf"/><rect x="320" y="30" width="310" height="150" fill="#cfe0f5"/><rect x="${320 - w}" y="30" width="${2 * w}" height="150" fill="#fff7df" stroke="#b8860b" stroke-width="2" stroke-dasharray="6 4"/>`;
      for (let y = 48; y < 180; y += 26) for (let x = 14; x < w; x += 24) o += `<text x="${320 - x}" y="${y + 5}" class="ion">−</text><text x="${320 + x}" y="${y + 5}" class="ion">+</text>`;
      const s = 300 - w; for (const b of body) { const x = (b.x + t * rych * .004) % 1, y = 42 + b.y * 126; o += `<circle cx="${18 + x * s}" cy="${y}" r="6" fill="#fff" stroke="#b3261e" stroke-width="3"/><circle cx="${622 - x * s}" cy="${y}" r="6" fill="#22548f"/>`; }
      o += `<g class="pop"><text x="20" y="20">P: diery</text><text x="620" y="20" text-anchor="end">N: elektróny</text><text x="320" y="20" text-anchor="middle">ochudobnená oblasť</text></g>`;
      if (I > 1e-7) { const h = Math.min(12, 2 + Math.log10(I / 1e-7) * 2); o += `<path d="M180 206H440" stroke="#c8322b" stroke-width="${h}"/><path d="M440 ${206 - h - 5}l22 ${h + 5}l-22 ${h + 5}z" fill="#c8322b"/><text x="170" y="211" text-anchor="end" class="pop">prúd</text>`; } else o += '<text x="320" y="211" text-anchor="middle" class="pop">prúd takmer netečie</text>';
      $('svg').innerHTML = o; $('output').textContent = cis(u, 2) + ' V'; r.disabled = drz == 'I'; if (drz == 'U') r.value = U; r.setAttribute('aria-valuetext', cis(u, 2) + ' V');
      const q = Math.abs(I); $('.udaje').innerHTML = `<span>U = <b>${cis(u * 1e3, 0)} mV</b></span><span>I = <b>${q < 1e-9 ? 'menej ako 1 nA' : q < 1e-6 ? cis(I * 1e9, 1) + ' nA' : Lavica.prud(I)}</b></span><span>Teplota <b>${C} °C</b></span>`;
      el.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c == C)); el.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-pressed', b.dataset.d == drz));
    };
    r.oninput = () => { U = +r.value; kresli(); }; r.onchange = skus;
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { C = +b.dataset.c; skus(); }); el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { drz = b.dataset.d; skus(); });
    otazka(); kresli(); if (!pokojne()) { const beh = () => { if (!el.isConnected) return; if (++t % 2 == 0 && prud() > 1e-9) kresli(); requestAnimationFrame(beh); }; requestAnimationFrame(beh); }
  },
  sonda(el, L, zmena) {
    let C = 6;
    el.innerHTML = '<div class="obraz"></div><label class="siroke">Trimer sondy: <output></output><input type="range" min="0.5" max="10" step="0.05" value="6"></label><p>Sonda: 9 MΩ a trimer paralelne. Vstup osciloskopu: 1 MΩ a 20 pF paralelne.</p>';
    const r = el.querySelector('input'), kresli = () => {
      const k = C / (C + 20), tau = .9 * (C + 20), P = 250; // µs
      el.querySelector('.obraz').innerHTML = OBR.graf([t => { const n = Math.floor(t / P); return (n % 2 ? -1 : 1) * (.1 + 2 * (k - .1) * Math.exp(-(t - n * P) / tau)) * 10; }, t => Math.floor(t / P) % 2 ? -1 : 1], { x: [0, 1000], y: [-5, 5], osi: ['t (µs)', 'u (V)'], popis: ['obraz', 'skutočnosť'] });
      el.querySelector('output').textContent = cis(C, 2) + ' pF';
    };
    r.oninput = () => { C = +r.value; kresli(); };
    r.onchange = () => { const e = C / (C + 20) / .1 - 1; if (Math.abs(e) < .02) L.ciel(0, 'Hrany sú rovné. Sonda teraz delí desiatimi pri každom kmitočte.', 'hura'); else L.povedz(e > 0 ? 'Hrany prestreľujú, trimer má priveľkú kapacitu.' : 'Hrany sú oblé, trimer má primalú kapacitu.'); zmena(); };
    kresli();
  },
  druzica(el, L, zmena) {
    const n = { z: 1, v: 1, s: 1 }; let sp = 'd';
    el.innerHTML = `<div class="skup" role="group" aria-label="Spôsob zálohovania"><button data-s="d">Zálohovať diely</button><button data-s="c">Zálohovať celé družice</button></div><div class="stavba"></div><p class="pocet" aria-live="polite"></p><button class="hlavne" id="misie">Vypustiť 1000 misií</button><canvas width="500" height="200" role="img" aria-label="Výsledok misií"></canvas><p class="vysl" aria-live="polite"></p>`;
    const R = () => sp == 'd' ? (1 - .1 ** n.z) * (1 - .1 ** n.v) : 1 - (1 - .81) ** n.s, ks = () => sp == 'd' ? n.z + n.v : 2 * n.s;
    const rad = (k, t) => `<div class="rad"><span>${t}</span><button data-k="${k}" data-o="-1" aria-label="${t}: ubrať">−</button><b>${n[k]}×</b><button data-k="${k}" data-o="1" aria-label="${t}: pridať">+</button><span class="diely" aria-hidden="true">${'<i></i>'.repeat(n[k] * (k == 's' ? 2 : 1))}</span></div>`;
    const kresli = () => {
      el.querySelector('.stavba').innerHTML = sp == 'd' ? rad('z', 'Zdroj') + rad('v', 'Vysielač') : rad('s', 'Celá družica'); el.querySelector('.pocet').textContent = `Kusov: ${ks()} zo 4`;
      el.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', b.dataset.s == sp));
      el.querySelectorAll('[data-k]').forEach(b => { const o = +b.dataset.o, k = b.dataset.k; b.disabled = n[k] + o < 1 || ks() + o * (k == 's' ? 2 : 1) > 4; b.onclick = () => { n[k] += o; kresli(); el.querySelector(`[data-k="${k}"][data-o="${o}"]:not(:disabled)`)?.focus(); }; });
    };
    el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { sp = b.dataset.s; kresli(); });
    el.querySelector('#misie').onclick = () => {
      const g = el.querySelector('canvas').getContext('2d'); let ok = 0; g.clearRect(0, 0, 500, 200); for (let i = 0; i < 1000; i++) { const d = Math.random() < R(); ok += d; g.fillStyle = d ? '#2f7d4f' : '#c8322b'; const x = i % 50 * 10, y = Math.floor(i / 50) * 10; d ? g.fillRect(x + 1, y + 1, 8, 8) : g.fillRect(x + 1, y + 4, 8, 3); }
      el.querySelector('.vysl').innerHTML = `Uspelo <b>${ok}</b> misií z 1000 (plný štvorec = úspech, čiarka = porucha). Výpočet: <b>${cis(R() * 100, 1)} %</b>.`;
      if (R() >= .98) L.ciel(0, 'Cieľ splnený štyrmi kusmi. Porovnaj to so zálohou celých družíc.', 'hura'); else L.povedz(`Spoľahlivosť je ${cis(R() * 100, 1)} %, treba 98 %. ${ks() < 4 ? 'Ešte máš voľné kusy.' : 'Všetky kusy sú použité, zmeň ich usporiadanie.'}`); zmena();
    };
    kresli();
  },
  teplomer(el, L, zmena) {
    const T = L.st.T + 273.15, U = I => K_Q * T * Math.log(I / (isat(T) * L.st.q)); let I = 1e-3;
    el.innerHTML = `<div class="skup" role="group" aria-label="Prúdový zdroj"><button data-i="1e-3">1 mA</button><button data-i="1e-4">0,1 mA</button></div><div class="lcd" aria-live="polite"></div><p>k/q = 86,17 µV/K, ln 10 = 2,303</p><form><label>Teplota komory v °C <input type="text" inputmode="decimal" autocomplete="off" size="6"></label> <button class="hlavne">Skontrolovať</button></form>`;
    const kresli = () => { el.querySelector('.lcd').textContent = cis(U(I) * 1e3, 1) + ' mV'; el.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i == I)); };
    el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { I = +b.dataset.i; kresli(); });
    el.querySelector('form').onsubmit = e => { e.preventDefault(); const x = parseFloat(el.querySelector('input').value.replace(',', '.').replace('−', '-')); if (Math.abs(x - L.st.T) <= 2) L.ciel(0, `Áno, v komore je ${L.st.T} °C. Saturačný prúd vôbec netreba poznať.`, 'hura'); else L.povedz(Math.abs(x - T) <= 2 ? 'To je v kelvinoch, odčítaj 273,15.' : Number.isFinite(x) ? 'Nesedí. Odčítaj obe napätia a rozdiel vydeľ hodnotou 0,1984 mV/K.' : 'Zadaj číslo.'); zmena(); };
    kresli();
  }
};
