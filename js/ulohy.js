// Zadania miestností 1 až 3. Každá úloha pre stôl: zásobník, zdroj, ciele a kontrola toho, čo hráč naozaj odmeral.
const druh = (L, d) => L.P.filter(p => !p.zly && p.def.druh == d);
const ohmy = L => L.P.filter(p => p.def.druh == 'R').map(p => p.def.r).sort((a, b) => a - b).join();
const vedla = (p, m) => (m.a == p.a && m.b == p.b) || (m.a == p.b && m.b == p.a);
const naPrvku = (L, p) => { const m = L.meranie(); return m && m.rezim == 'V' && vedla(p, m) ? Math.abs(m.val) : null; };
// Prúd I je známy, ak ho ukazuje multimeter či ampérmeter v sérii, alebo úbytok na známom rezistore.
const prudZnamy = (L, I) => {
  I = Math.abs(I); const ok = x => I > 1e-7 && Math.abs(Math.abs(x) - I) < I * .03 + 1e-7, m = L.meranie();
  if (druh(L, 'AM').some(p => ok(L.I(p)))) return true; if (!m) return false;
  if (m.rezim == 'A') return ok(Math.round(m.val * 100) / 100); // rozsah 10 A ukazuje len stotiny ampéra
  return m.rezim == 'mA' ? ok(m.val) : L.P.some(p => (p.def.druh == 'R' || p.def.druh == 'zat') && !p.zly && vedla(p, m) && ok(L.I(p)));
};
// Zapíše U a I diódy pri jednom nastavení zdroja, aj keď ich hráč odmeral po sebe. Vráti bod, keď sú známe obe.
const bod = (L, p) => {
  if (p.def.t == 'D' && L.U(p) <= 0) return null;
  const k = [p.k, L.zdroj, ohmy(L)].join('|'), z = L.log[k] ||= {}, U = naPrvku(L, p), I = Math.abs(L.I(p));
  if (U != null) z.U = U; if (prudZnamy(L, I)) z.I = I;
  return z.U != null && z.I != null ? z : null;
};
const zapisBod = (L, kde, body, z, tol) => { // priradí bod k najbližšiemu predpísanému prúdu
  let naj = null; body.forEach((b, i) => { const o = Math.abs(z.I / b - 1); if (o <= (Array.isArray(tol) ? tol[i] : tol) && (naj == null || o < naj.o)) naj = { b, o }; });
  if (!naj) return false; const s = kde[naj.b]; if (!s || Math.abs(s.I / naj.b - 1) >= naj.o - 1e-9) kde[naj.b] = { U: z.U, I: z.I }; return !s;
};
const rozkmit = (L, n) => { let a = 1 / 0, b = -1 / 0; for (let i = 0; i <= 600; i++) { const u = L.v.u(n, L.v.T * i / 600); a = Math.min(a, u); b = Math.max(b, u); } return [a, b]; };
const kanaly = (L, n) => [1, 2].filter(k => L.kanal[k] && L.uzol(L.kanal[k]) == n);
const tecie = (L, p) => Math.abs(L.I(p)) > 1e-6;
const plusZataze = p => p.b == '-' ? p.a : p.a == '-' ? p.b : null;
const OBR_SUB = t => t.replace(/([A-Za-z])_(\w+)/g, '$1<sub>$2</sub>'); // U_CE → U s dolným indexom
const U_ = x => `U<sub>${x}</sub>`, I_ = x => `I<sub>${x}</sub>`, R_ = x => `R<sub>${x}</sub>`;
const MOSTIK = [['w', '~1.2', 't8.4'], ['w', '~2.2', 't14.4'], ['Si', 't8.0', '+6'], ['Si', 't14.0', '+16'], ['Si', '-10', 't8.2'], ['Si', '-12', 't14.2'], ['w', '+20', 't20.0'], ['Z1000', 't20.3', 't24.3'], ['w', 't24.0', '-24']];

const ULOHY = {
  '1.1': {
    nazov: 'Mäkký delič', zdroj: { typ: 'dc', u: 9 }, zasobnik: ['w', 'R100', 'R200', 'R1000', 'R2000', 'R10000', 'R20000', { k: 'SEN', n: 1 }, { k: 'AM', n: 1 }],
    uvod: 'Senzor potrebuje asi 3 V, máš však 9 V batériu. Postav delič z dvoch rezistorov, zapni zdroj a odmeraj výstup ešte bez senzora.',
    ciele: ['Výstup naprázdno je 2,7 až 3,3 V, odmeraný', 'Senzor pripojený, na ňom 2,7 až 3,15 V, odmerané', 'Prúd z batérie je najviac 5 mA, odmeraný'],
    podpis: ohmy,
    napoveda: ['Akú časť z 9 V potrebuješ? Výstupné napätie ostáva na rezistore, ktorý je pri mínuse.', `${U_('O')} = ${U_('N')} · R2 / (R1 + R2). Senzor 10 kΩ sa k R2 pripojí paralelne.`, 'Daj R1 = 2 kΩ od + do stĺpca, R2 = 1 kΩ z toho istého stĺpca do −. Senzor patrí paralelne k R2 a ampérmeter medzi + a R1.'],
    ucivo: { p: 'EPO 01, delič napätia', svg: () => OBR.delic('R1', 'R2'), html: `<p>Rovnaký prúd tečie oboma rezistormi, napätie sa teda rozdelí v pomere ich odporov: <b>${U_('O')} = ${U_('N')} · R2 / (R1 + R2)</b>.</p><p>Záťaž sa pripojí paralelne k R2 a jeho odpor zmenší. Aby výstup neklesol, má byť R2 aspoň desaťkrát menší ako záťaž. Príliš malé rezistory však zbytočne vybíjajú batériu.</p>` },
    zaver: 'Delič 20 kΩ / 10 kΩ dá naprázdno tiež 3 V, no so senzorom len 1,8 V. <b>Výstup deliča závisí od záťaže.</b> Dobrý delič je kompromis medzi tvrdosťou a spotrebou.',
    skontroluj(L) {
      const s = druh(L, 'zat').find(p => tecie(L, p)), m = L.meranie();
      if (!s) {
        if (m?.rezim != 'V' || (m.a != '-' && m.b != '-') || m.a == '+' || m.b == '+' || druh(L, 'R').length < 2) return;
        const u = Math.abs(m.val); if (u >= 2.7 && u <= 3.3) L.ciel(0, `Naprázdno ${cis(u)} V. Teraz vypni zdroj, pripoj senzor k výstupu a odmeraj napätie znova. Zmení sa?`); else if (u > .01) L.povedz(`Na výstupe je ${cis(u)} V, potrebuješ asi 3 V. V akom pomere majú byť rezistory?`); return;
      }
      const u = naPrvku(L, s), I = L.odber();
      if (u != null) { if (u >= 2.7 && u <= 3.15) L.ciel(1, `Aj so senzorom je na výstupe ${cis(u)} V. Zisti ešte, koľko prúdu berie celý obvod z batérie.`); else if (u > .01) L.povedz(u < 2.7 ? `Po pripojení senzora ostalo len ${cis(u)} V. Senzor si berie prúd cez R1. Aké rezistory by to zmiernili?` : `${cis(u)} V je pre senzor priveľa.`, 'och'); }
      if (prudZnamy(L, I) && L.ciele[1]) I <= .005 ? L.ciel(2, `Obvod berie ${cis(I * 1e3, 1)} mA. Batéria vydrží dlho a napätie je stabilné.`, 'hura') : L.povedz(`Napätie je výborné, ale obvod berie ${cis(I * 1e3, 0)} mA. Batéria by bola rýchlo prázdna.`, 'och');
    }
  },
  '1.2': {
    nazov: 'Trpezlivý kondenzátor', zdroj: { typ: 'skok', u: 9, T: 4, dt: 2e-3 }, osc: { cas: .4, zv: 2, posun: -3 }, zasobnik: ['w', 'R10000', 'C47u', 'C100u', 'C220u'],
    uvod: 'Relé zopne, keď napätie na kondenzátore dosiahne 5,7 V. Má sa to stať sekundu po zapnutí. Zapoj rezistor a kondenzátor do série a sleduj nabíjanie na osciloskope.',
    ciele: ['Nabíjanie kondenzátora je na osciloskope', 'Kurzor ukazuje 5,7 V v čase 0,9 až 1,1 s'],
    podpis: L => druh(L, 'elko').map(p => p.k).sort() + '|' + ohmy(L),
    napoveda: ['Čo spraví väčší kondenzátor s rýchlosťou nabíjania?', 'Časová konštanta je τ = R · C. Za jedno τ sa kondenzátor nabije na 63 % napätia zdroja.', '63 % z 9 V je 5,7 V. Potrebuješ teda τ = 1 s, čo je 10 kΩ a 100 µF. Prvá dierka elektrolytu je plus.'],
    ucivo: { p: 'EPO 01, RC článok', svg: () => OBR.graf([t => 100 - 100 * Math.exp(-t)], { x: [0, 5], y: [0, 110], osi: ['čas t v násobkoch τ', 'U / U_N (%)'], body: [[1, 63.2, '63 %'], [3, 95, '95 %'], [5, 99.3, '99 %']] }), html: '<p>Kondenzátor sa nabíja najprv rýchlo, potom čoraz pomalšie, lebo na rezistore ostáva menej napätia. Rýchlosť určuje <b>τ = R · C</b>.</p><p>Po 1 τ je nabitý na 63 %, po 3 τ na 95 % a po 5 τ na 99 %. Pri vybíjaní po 1 τ ostane 37 %.</p>' },
    zaver: 'Kondenzátor sa nenabije hneď a ani za jedno τ úplne. <b>Za jedno τ dosiahne 63 %</b>, prakticky nabitý je až po piatich.',
    skontroluj(L) {
      const c = druh(L, 'elko').find(p => p.b == '-'); if (!c) return druh(L, 'elko').length && L.povedz('Osciloskop meria voči koľajnici −. Pripoj k nej mínusový vývod kondenzátora.');
      const k = kanaly(L, c.a)[0]; if (!k || c.a == '+' || L.v.u(c.a, 4) < 3) return;
      L.ciel(0, 'Vidíš, ako nabíjanie postupne spomaľuje. Nastav kurzor na 5,7 V a odčítaj čas.');
      for (const i of [0, 1]) { const q = L.citaj(i); if (q[k] != null && Math.abs(q[k] - 5.7) <= .1) { if (q.t >= .9 && q.t <= 1.1) L.ciel(1, `${cis(q.t)} s. Je to práve jedno τ = R · C, za ktoré sa kondenzátor nabije na 63 % z 9 V.`, 'hura'); else L.povedz(`5,7 V dosiahne už za ${cis(q.t)} s. Potrebuješ 1 s, zmeň kondenzátor.`.replace('už za', q.t > 1 ? 'až za' : 'už za')); } }
    }
  },
  '1.3': {
    nazov: 'Ticho v signáli', zdroj: { typ: 'ac', f: [200, 2e4], amp: 1 }, osc: { cas: 1e-3, zv: 1 }, stlpce: true, zasobnik: ['w', 'R1000', 'R10000', 'C10n', 'C100n'],
    uvod: 'Užitočný signál 200 Hz ruší pískanie 20 kHz. Vstup je na koľajnici +. Postav filter, na kanál 1 daj vstup a na kanál 2 výstup.',
    ciele: ['Kanál 1 je na vstupe a kanál 2 na výstupe filtra', '200 Hz prejde aspoň na 90 %, 20 kHz najviac na 10 %'],
    podpis: L => L.P.map(p => p.k).sort().join(),
    napoveda: ['Ktorá súčiastka prepúšťa vysoké kmitočty ľahšie? Kam ich treba odviesť?', 'f<sub>c</sub> = 1 / (2π · R · C). Medzný kmitočet má ležať medzi 200 Hz a 20 kHz.', 'Rezistor 1 kΩ medzi + a výstup, kondenzátor 100 nF z výstupu do −. Medzný kmitočet je 1,6 kHz.'],
    ucivo: { p: 'EPO 01, RC filtre', svg: () => OBR.graf([x => -10 * Math.log10(1 + 10 ** (2 * x))], { x: [-2, 2], y: [-40, 5], log: 1, osi: ['kmitočet v násobkoch f_c', 'prenos (dB)'], body: [[0, -3, '−3 dB', 1]] }), html: '<p>V dolnej priepusti je rezistor v sérii a kondenzátor na zem. Pri vysokých kmitočtoch má kondenzátor malý odpor a signál zvedie na zem.</p><p>Medzný kmitočet <b>f<sub>c</sub> = 1 / (2πRC)</b>. Pri ňom klesne amplitúda na 71 % (−3 dB) a výstup sa oneskorí o 45°. Vyššie klesá desaťkrát na každú dekádu.</p>' },
    zaver: 'Filter nad medzným kmitočtom signál neodreže, len ho čoraz viac zoslabuje. <b>Pri f<sub>c</sub> prejde ešte 71 %.</b>',
    skontroluj(L) {
      L.st.stlpce = null; const n = L.kanal[2] && L.uzol(L.kanal[2]); if (!n || n == '-' || !druh(L, 'C').length) return;
      const [a, b] = L.v.H(n).map(h => Math.hypot(...h)); L.st.stlpce = [a, b]; if (!kanaly(L, '+').includes(1) || n == '+') return;
      if (a > .01 || b > .01) L.ciel(0);
      if (a >= .9 && b <= .1) L.ciel(1, 'Pískanie zmizlo a signál ostal. Medzný kmitočet leží medzi oboma.', 'hura');
      else L.povedz(a < b ? 'Prešlo pískanie a signál sa stratil. To je horná priepust. Čo keď R a C vymeníš?' : a >= .9 ? `Signál prešiel, ale ${cis(b * 100, 0)} % pískania tiež. Zníž medzný kmitočet.` : `Pískanie je preč, ale signálu ostalo len ${cis(a * 100, 0)} %. Medzný kmitočet je príliš nízky.`);
    }
  },
  '2.1': { nazov: 'Nahliadni dovnútra', scena: 'priechod', ciele: ['Priepustný smer', 'Záverný smer', 'Vplyv teploty'], uvod: 'Toto je vnútro diódy. Najprv vždy odhadni, čo sa stane, potom to vyskúšaj.',
    napoveda: ['V strede je ochudobnená oblasť bez voľných nosičov. Čo ju môže zúžiť?', 'I = I<sub>S</sub> · [exp(U / U<sub>TB</sub>) − 1], kde U<sub>TB</sub> = kT/q je 26 mV pri 27 °C.', 'Pre priepustný smer nastav aspoň +0,65 V, pre záverný aspoň −3 V. Pri teplote najprv prepni na stály prúd 1 mA.'],
    ucivo: { p: 'EPO 02, priechod PN', svg: () => OBR.graf([u => 1e-14 * (Math.exp(u / UTB) - 1) * 1e3], { x: [0, .8], y: [0, 20], osi: ['U_D (V)', 'I_D (mA)'] }), html: '<p>Na rozhraní P a N sa elektróny a diery spoja a vznikne <b>ochudobnená oblasť</b> s vnútorným poľom. Kladné napätie na P pole zoslabí a oblasť zúži, záporné ju rozšíri.</p><p>Prúd rastie exponenciálne, približne desaťkrát na každých 60 mV. „0,7 V“ je len pohodlná pomôcka. S teplotou úbytok klesá asi o 2 mV na stupeň.</p>' },
    zaver: 'Dióda sa pri 0,7 V <b>nezapne skokom</b>. Prúd rastie plynulo a exponenciálne, len na bežnej mierke to ako skok vyzerá.' },
  '2.2': {
    nazov: 'Dve diódy, dve krivky', zdroj: { typ: 'reg', u: 0, max: 12 }, vach: { body: [1e-4, 1e-3, 1e-2], kusy: ['A', 'B'] }, zasobnik: ['w', 'R1000', { k: 'A', n: 1 }, { k: 'B', n: 1 }, { k: 'AM', n: 1 }],
    priprav: r => ({ sch: r() < .5 ? 'A' : 'B', body: { A: {}, B: {} } }),
    kus: (k, st) => k == 'A' || k == 'B' ? { ...kus(k == st.sch ? 'Sch' : 'Si'), nazov: 'Dióda ' + k } : null,
    uvod: 'Jedna dióda je kremíková, druhá Schottkyho, popis sa zotrel. Každej odmeraj napätie pri 0,1, 1 a 10 mA a podľa krivky ich rozlíš.',
    ciele: ['Tri body diódy A', 'Tri body diódy B', 'Diódy správne pomenované'],
    volby: [{ txt: 'Schottkyho je', moznosti: ['A', 'B'] }],
    odpoved(L, [x]) { if (!L.ciele[0] || !L.ciele[1]) return L.povedz('Najprv odmeraj obe krivky, hádať netreba.', 'pohov'); if (x == L.st.sch) L.ciel(2, 'Áno. Schottkyho dióda má pri rovnakom prúde asi o 0,36 V menší úbytok.', 'hura'); else { L.znicene++; L.povedz('Naopak. Schottkyho dióda sa otvára skôr, pri 0,2 až 0,3 V.', 'nevie'); } },
    napoveda: ['Čo obmedzí prúd, keď zvýšiš napätie zdroja?', 'Prúd diódou zistíš aj z úbytku na rezistore: I = U<sub>R</sub> / 1 kΩ.', 'Do série daj ampérmeter, 1 kΩ a diódu. Hroty daj na diódu. Pre 0,1 mA skús 0,3 až 0,7 V, pre 1 mA 1,3 až 1,7 V, pre 10 mA okolo 10,5 V.'],
    ucivo: { p: 'EPO 02, VA charakteristika', svg: () => OBR.graf([u => 1e-14 * Math.exp(u / UTB) * 1e3, u => 1e-8 * Math.exp(u / UTB) * 1e3], { x: [0, .8], y: [0, 12], osi: ['U_D (V)', 'I_D (mA)'], popis: ['Si', 'Schottky'] }), html: '<p>Schottkyho dióda má namiesto priechodu PN styk kovu s polovodičom. Otvára sa pri nižšom napätí, v závernom smere však prepúšťa väčší prúd.</p><p><b>Statický odpor</b> R<sub>st</sub> = U/I je sklon spojnice s počiatkom. <b>Dynamický odpor</b> r<sub>d</sub> = ΔU/ΔI ≈ U<sub>TB</sub>/I je sklon dotyčnice.</p><p>Značenie: v prednáškach je prahové napätie U<sub>t</sub> a teplotné U<sub>TB</sub>, v návodoch na cvičenia U<sub>P</sub> a U<sub>T</sub>.</p>' },
    zaverSvg: () => OBR.graf([u => 1e-14 * Math.exp(u / UTB) * 1e3, u => u / .0714, u => (u - .6883) / .00259], { x: [0, .8], y: [0, 20], osi: ['U_D (V)', 'I_D (mA)'], body: [[.7143, 10, 'P']], popis: ['dióda', 'spojnica: R', 'dotyčnica: r'] }),
    zaver: 'Pri 10 mA má kremíková dióda statický odpor 71 Ω, ale dynamický len 2,6 Ω. <b>Nie je to to isté:</b> prvý hovorí o pracovnom bode, druhý o malých zmenách okolo neho.',
    skontroluj(L) {
      ['A', 'B'].forEach((k, i) => { const d = L.P.find(p => p.k == k && !p.zly); if (!d) return; const z = bod(L, d); if (!z) return;
        if (zapisBod(L, L.st.body[k], [1e-4, 1e-3, 1e-2], z, .1)) L.povedz(`Zapísané: dióda ${k}, ${Lavica.prud(z.I)} pri ${cis(z.U * 1e3, 0)} mV.`, 'laptop');
        if (Object.keys(L.st.body[k]).length == 3) L.ciel(i, `Krivka diódy ${k} je hotová. ` + (L.ciele[1 - i] ? 'Ktorá z nich je Schottkyho? Vyber ju pod poľom.' : 'Vymeň diódu a odmeraj druhú.')); });
    }
  },
  '2.3': {
    nazov: 'Triedič diód', zdroj: { typ: 'dc', u: 9 }, zasobnik: ['w', 'R1000', ...[1, 2, 3, 4, 5].map(i => ({ k: 'D' + i, n: 1 }))],
    priprav: r => { const s = ['dobrá', 'dobrá', 'dobrá', 'skrat', 'prerušená']; for (let i = 4; i > 0; i--) { const j = Math.floor(r() * (i + 1));[s[i], s[j]] = [s[j], s[i]]; } return { stav: s, videne: {} }; },
    kus: (k, st) => { const m = /^D(\d)$/.exec(k); if (!m) return null; const s = st.stav[m[1] - 1], z = { ...kus('Si'), nazov: 'Dióda ' + m[1] }; return s == 'dobrá' ? z : { ...z, t: 'R', r: s == 'skrat' ? .05 : 1e12, Imax: null }; },
    uvod: 'V krabičke je päť diód. Jedna je skratovaná, jedna prerušená, ostatné sú dobré. Zapoj ich postupne do série s 1 kΩ a meraj napätie na dióde.',
    ciele: ['Všetkých päť diód odmeraných', 'Diódy správne roztriedené'],
    volby: [1, 2, 3, 4, 5].map(i => ({ txt: 'Dióda ' + i, moznosti: ['dobrá', 'skrat', 'prerušená'] })),
    odpoved(L, x) { if (!L.ciele[0]) return L.povedz('Ešte nemáš odmerané všetky diódy.', 'pohov'); if (x.every((v, i) => v == L.st.stav[i])) L.ciel(1, 'Roztriedené bez chyby. Takto sa diódy naozaj skúšajú.', 'hura'); else { L.znicene++; L.povedz('Niečo nesedí. Dióda, na ktorej je 9 V, môže byť len otočená. Skontroluj ju v oboch smeroch.', 'nevie'); } },
    napoveda: ['Aké napätie čakáš na dobrej dióde v priepustnom smere?', 'Dobrá dióda: 0,7 V jedným smerom, takmer 9 V druhým. Skrat: 0 V v oboch smeroch. Prerušená: takmer 9 V v oboch smeroch.', 'Keď nameriaš 9 V, vyber nástroj Otočiť, klikni na diódu a odmeraj ju znova.'],
    ucivo: { p: 'EPO 02, diagnostika diódy', svg: () => OBR.graf([u => 1e-14 * (Math.exp(u / UTB) - 1) * 1e3], { x: [-1, .8], y: [-2, 12], osi: ['U_D (V)', 'I_D (mA)'] }), html: '<p>V závernom smere tečie len nepatrný prúd, preto na rezistore nie je takmer žiadny úbytok a celé napätie zdroja ostane na dióde.</p><p>Rovnako vyzerá aj prerušená dióda. Rozlíši ich až <b>meranie v oboch smeroch</b>.</p>' },
    zaver: '<b>9 V na dióde ešte neznamená poruchu.</b> Môže byť len v závernom smere, preto ju vždy odmeraj aj opačne.',
    skontroluj(L) {
      for (const p of L.P) { const m = /^D(\d)$/.exec(p.k), u = m && naPrvku(L, p); if (!m || u == null || !druh(L, 'R').length) continue;
        if (L.odber() < 1e-6 && u < 5) { L.povedz('Obvodom netečie prúd. Je dióda s rezistorom naozaj zapojená od plusu až k mínusu?', 'nevie'); continue; }
        const smer = L.U(p) >= 0 ? 'p' : 'z'; (L.st.videne[m[1]] ||= {})[smer] = u;
        L.povedz(u > 5 ? `Na dióde ${m[1]} je ${cis(u)} V. Je v závernom smere, alebo prerušená? Otoč ju a uvidíš.` : u > .1 ? `Na dióde ${m[1]} je ${cis(u)} V.` : `Na dióde ${m[1]} nie je takmer žiadne napätie, hoci ňou tečie prúd.`);
        if (Object.keys(L.st.videne).length == 5) L.ciel(0, 'Všetky sú odmerané. Vyplň stav každej diódy a skontroluj ho.'); }
    }
  },
  '3.1': {
    nazov: 'Prvé svetlo', zdroj: { typ: 'dc', u: 9 }, zasobnik: ['w', 'R220', 'R560', 'R1000', 'LED'],
    uvod: 'Rozsvieť LED tak, aby ňou tieklo 10 až 15 mA. Prvá dierka LED je anóda, teda plus.',
    ciele: ['LED svieti prúdom 10 až 15 mA', 'Odmeraný úbytok na LED', 'Odmeraný prúd cez LED'], podpis: ohmy,
    napoveda: ['Koľko voltov ostane na rezistore, keď si LED nechá asi 2 V?', 'R = (U<sub>N</sub> − U<sub>LED</sub>) / I', '(9 − 2) V / 12,5 mA = 560 Ω. Na meranie prúdu odober drôt, nechaj medzeru a hroty daj na jej konce v režime mA.'],
    ucivo: { p: 'EPO 03, dióda v obvode', svg: () => OBR.graf([u => 1.6e-19 * Math.exp(u / .0517) * 1e3, u => (9 - u) / .56], { x: [0, 9], y: [0, 20], osi: ['U_D (V)', 'I_D (mA)'], body: [[2.01, 12.46, 'pracovný bod', 1]], popis: ['LED', 'zaťažovacia priamka 560 Ω'] }), html: '<p>LED drží približne stále napätie, červená asi 2 V. Zvyšok musí ostať na rezistore, ktorý tým určí prúd: <b>I = (U<sub>N</sub> − U<sub>LED</sub>) / R</b>.</p><p>Voltmeter sa pripája paralelne, <b>ampérmeter do série</b>, lebo má takmer nulový odpor.</p>' },
    zaver: 'Prúd určuje rezistor, nie LED. <b>Ampérmeter patrí do série:</b> paralelne by bol skratom a prepálil by poistku.',
    skontroluj(L) {
      const d = druh(L, 'LED')[0]; if (!d) return; const I = L.I(d), m = L.meranie();
      if (L.U(d) < -3) return L.povedz('LED je otočená naopak. Prúd vedie iba od anódy ku katóde.', 'nevie');
      if (I > .0005 && I < .01) L.povedz(`Svieti slabo, tečie len ${cis(I * 1e3, 1)} mA. Aký odpor to zlepší?`); else if (I > .015) L.povedz(`Svieti, ale ${cis(I * 1e3, 1)} mA je nad zadaním.`, 'och');
      if (I < .01 || I > .015) return;
      L.ciel(0, 'Svieti tak, ako má. Teraz odmeraj napätie na LED.', 'hura');
      if (naPrvku(L, d) != null) L.ciel(1, 'Na LED sú približne 2 V. Zvyšných 7 V je na rezistore. Ešte odmeraj prúd.');
      if (m && prudZnamy(L, I)) L.ciel(2, m.rezim == 'V' ? `Dobrý spôsob: prúd vyjde z úbytku na rezistore, ${cis(Math.abs(m.val))} V / 560 Ω. Skús ho odmerať aj ampérmetrom v sérii.` : 'Správne, prístroj je v sérii a prúd tečie cez neho.', 'rad');
    }
  },
  '3.2': {
    nazov: 'Mostík', zdroj: { typ: 'sin', f: 50, amp: 10, plav: true }, osc: { cas: 4e-3, zv: 5 }, zasobnik: ['w', { k: 'Si', n: 4 }, { k: 'Z1000', n: 1 }],
    uvod: 'Dolné svorky ~1 a ~2 dávajú striedavé napätie s amplitúdou 10 V. Zo štyroch diód postav mostík. Koľajnice + a − sú voľné, použi ich ako výstup pre záťaž.',
    ciele: ['Na záťaži sú obe polvlny kladné, vidno ich na osciloskope', 'Kurzorom odčítaná špička výstupu'],
    napoveda: ['Prúd má záťažou tiecť vždy rovnakým smerom, nech je kladná ktorákoľvek svorka.', 'Z každej striedavej svorky vedie jedna dióda k + (anóda pri svorke) a jedna od − (katóda pri svorke). Špička je U<sub>max</sub> − 2 · 0,7 V.', 'Diódy: ~1 → +, ~2 → +, − → ~1, − → ~2. Prvá dierka je anóda. Záťaž daj medzi + a −, kanál 1 na +.'],
    ucivo: { p: 'EPO 03, usmerňovače', svg: () => OBR.graf([t => Math.max(0, Math.abs(10 * Math.sin(OM * t)) - 1.4), t => 10 * Math.sin(OM * t)], { x: [0, 40], y: [-11, 11], osi: ['t (ms)', 'u (V)'], popis: ['výstup', 'vstup'] }), html: '<p>V kladnej polvlne vedie jedna dvojica diód, v zápornej druhá. Záťažou preto tečie prúd stále rovnakým smerom.</p><p>Prúd prechádza vždy <b>dvoma diódami</b>, preto je špička výstupu asi o 1,4 V nižšia. Jednocestný usmerňovač má len jednu diódu, ale každú druhú polvlnu stratí.</p>' },
    zaver: 'V mostíku tečie prúd vždy cez <b>dve diódy</b>, preto sa stratí asi 1,4 V, nie 0,7 V.',
    skontroluj(L) {
      const z = druh(L, 'zat')[0]; if (!z || druh(L, 'dioda').length < 1) return; const n = plusZataze(z);
      if (!n) { if (z.a != '-' && z.b != '-') L.povedz('Osciloskop meria voči koľajnici −. Pripoj k nej záporný výstup mostíka.'); return; }
      const ks = kanaly(L, n); if (!ks.length) return; const [a, b] = rozkmit(L, n), P = 1 / 50, h1 = L.v.u(n, P / 4), h2 = L.v.u(n, 3 * P / 4);
      if (b < 1 && a < -5) return L.povedz('Výstup je záporný. Všetky diódy sú otočené opačne, než potrebuješ.'); if (a < -.1) return L.povedz('Výstup klesá pod nulu, niektorá cesta ešte nie je usmernená.');
      if (h1 < 7 || h2 < 7) return b > 5 ? L.povedz('Každá druhá polvlna chýba. Kadiaľ má tiecť prúd, keď je kladná druhá svorka?') : 0;
      L.ciel(0, 'Obe polvlny sú kladné. Nastav kurzor na vrchol a odčítaj špičku. Prečo to nie je 10 V?');
      for (const i of [0, 1]) for (const k of ks) { const u = L.citaj(i)[k]; if (u >= 8.3 && u <= 8.9) L.ciel(1, `Špička je ${cis(u)} V. Chýba asi 1,4 V, teda dva úbytky po 0,7 V.`, 'hura'); }
    }
  },
  '3.3': {
    nazov: 'Vyhladiť, ale s mierou', zdroj: { typ: 'sin', f: 50, amp: 10, plav: true }, osc: { cas: 4e-3, zv: 2, posun: -3 }, start: MOSTIK, zasobnik: ['w', 'C10u', 'C100u', 'C220u', 'C470u', 'C4700u'],
    uvod: 'Mostík už stojí. Pridaj kondenzátor, aby zvlnenie na záťaži kleslo najviac na 0,5 V. Pozor na polaritu a na diódy, ktoré znesú 3 A.',
    ciele: ['Vyhladené napätie je na osciloskope', 'Zvlnenie najviac 0,5 V, odčítané dvoma kurzormi'], podpis: L => druh(L, 'elko').map(p => p.k).sort().join(),
    napoveda: ['Kondenzátor musí záťaž živiť medzi dvoma vrcholmi. Čo ak je príliš malý?', 'Približne ΔU = I / (2 · f · C). Pri zapnutí sa prázdny kondenzátor správa ako skrat.', 'Pripoj 220 µF alebo 470 µF plusom na +. Zapni väzbu AC, zmenši mierku a kurzory daj na najvyššie a najnižšie miesto.'],
    ucivo: { p: 'EPO 03, filtrácia', svg: () => OBR.graf([t => Math.max(8.6 * Math.abs(Math.sin(OM * t)), t < 5 ? 0 : 8.6 * Math.exp(-((t + 5) % 10) / 29))], { x: [0, 40], y: [0, 10], osi: ['t (ms)', 'u_O (V)'] }), html: '<p>Kondenzátor sa na vrchole nabije a medzi vrcholmi napája záťaž. Zvlnenie je približne <b>ΔU = I / (2fC)</b>.</p><p>Väčší kondenzátor vyhladí viac, ale pri zapnutí si cez diódy vypýta veľký prúdový náraz. Medza 3 A platí pre diódy v tejto hre.</p>' },
    zaver: '<b>Väčší kondenzátor nie je vždy lepší.</b> So 4700 µF by zvlnenie takmer zmizlo, no prúdový náraz vyše 5 A by zničil diódy.',
    skontroluj(L) {
      const c = druh(L, 'elko').find(p => p.a == '+' && p.b == '-'), ks = kanaly(L, '+'); if (!ks.length) return; if (!c) return L.povedz('Bez kondenzátora klesá napätie stokrát za sekundu až k nule.');
      const [a, b] = rozkmit(L, '+'), dv = b - a; if (a + b < 10) return L.povedz('Na výstupe takmer nič nie je. Skontroluj, či mostík pracuje.', 'nevie');
      L.ciel(0, 'Kondenzátor pracuje. Zapni väzbu AC a zmenši mierku, aby bolo zvlnenie dobre vidieť. Potom ho odčítaj kurzormi.');
      for (const k of ks) { const x = L.citaj(0)[k], y = L.citaj(1)[k]; if (x == null || y == null) continue; const d = Math.abs(x - y); if (Math.abs(d - dv) < dv * .15 + .005) { if (dv <= .5) L.ciel(1, `Zvlnenie je ${cis(d)} V a diódy náraz pri zapnutí vydržali.`, 'hura'); else L.povedz(`Zvlnenie je ${cis(d)} V, to je ešte veľa. Čo zmeníš?`); } }
    }
  },
  '3.4': {
    nazov: 'Skrotiť napätie', zdroj: { typ: 'reg', u: 9, max: 12 }, zasobnik: ['w', 'R100', 'R220', 'R330', 'R1000', { k: 'ZD', n: 1 }, { k: 'Z1000', n: 1 }, { k: 'AM', n: 1 }],
    uvod: 'Zdroj kolíše od 9 do 12 V a záťaž sa môže odpojiť. Zenerova dióda má udržať 5,1 V. Zvoľ predradný rezistor a over oba krajné stavy.',
    ciele: ['Pri 9 V so záťažou tečie Zenerovou diódou aspoň 5 mA, odmerané', 'Pri 12 V bez záťaže má výkon najviac 250 mW, prúd odmeraný'], podpis: ohmy,
    napoveda: ['V ktorom krajnom stave dostane dióda najmenej prúdu a v ktorom najviac?', 'I<sub>Z</sub> = (U<sub>i</sub> − 5,1 V) / R<sub>P</sub> − I<sub>L</sub> a P = 5,1 V · I<sub>Z</sub>. Zenerova dióda pracuje v závernom smere.', 'R<sub>P</sub> = 220 Ω z + do stĺpca. Zenerova dióda katódou (pásikom) na ten istý stĺpec, medzi jej anódu a − daj ampérmeter. Potom 9 V so záťažou a 12 V bez nej.'],
    ucivo: { p: 'EPO 03, stabilizátor', svg: () => OBR.graf([u => u > -5.05 ? 0 : (u + 5.05) * 400], { x: [-6, 1], y: [-60, 10], osi: ['U_D (V)', 'I_D (mA)'], body: [[-5.1, -20, 'pracovná oblasť']] }), html: '<p>Zenerova dióda drží v prieraze takmer stále napätie. Musí ňou však tiecť aspoň niekoľko mA a nesmie sa prehriať.</p><p>Najmenej prúdu má pri <b>najnižšom vstupe a plnej záťaži</b>, najviac pri <b>najvyššom vstupe bez záťaže</b>. Rezistor R<sub>P</sub> musí vyhovieť obom prípadom.</p>' },
    zaver: '<b>Bez predradného rezistora Zenerova dióda nestabilizuje, ale zhorí.</b> Rozdiel napätí musí niekde ostať a je to práve na R<sub>P</sub>.',
    skontroluj(L) {
      const d = druh(L, 'zener')[0]; if (!d) return; const I = -L.I(d), P = I * -L.U(d), zs = druh(L, 'zat').filter(p => tecie(L, p)), z = zs.find(p => Math.abs(Math.abs(L.U(p)) - Math.abs(L.U(d))) < .15), u = L.zdroj;
      if (L.U(d) > .5) return L.povedz('Dióda je v priepustnom smere a drží len 0,7 až 0,8 V. V stabilizátore pracuje v závernom smere, otoč ju.', 'nevie');
      if (P > .25) L.povedz(`Dióda sa prehrieva, mení na teplo ${cis(P * 1e3, 0)} mW. Limit je 250 mW.`, 'och');
      if (zs.length && !z) return L.povedz('Záťaž nie je na výstupe stabilizátora. Má mať rovnaké napätie ako Zenerova dióda.', 'nevie');
      if (!prudZnamy(L, I)) return;
      if (z && Math.abs(u - 9) < .06) I >= .005 ? L.ciel(0, `Pri 9 V tečie diódou ${cis(I * 1e3, 1)} mA, stabilizátor má rezervu. Teraz odpoj záťaž a nastav 12 V.`) : L.povedz(`Pri 9 V diódou tečie len ${cis(I * 1e3, 2)} mA. To na stabilizáciu nestačí.`, 'och');
      if (!zs.length && Math.abs(u - 12) < .06 && P <= .25) L.ciel(1, `Výkon je ${cis(P * 1e3, 0)} mW, dióda to vydrží.`, 'hura');
    }
  },

  // ---------- laboratórne cvičenia ----------
  'L1a': {
    lab: 1, nazov: 'Cvičenie 01: V-A metóda', zdroj: { typ: 'reg', u: 0, max: 12 }, vach: { kusy: ['RX'] }, zasobnik: ['w', { k: 'RX', n: 1 }, { k: 'AM', n: 1 }],
    priprav: r => ({ rx: Math.round(900 + r() * 200), body: { RX: {} } }), kus: (k, st) => k == 'RX' ? { r: st.rx } : null,
    uvod: 'Urči odpor neznámeho rezistora z VA charakteristiky. Odmeraj aspoň päť bodov v rozsahu 0,5 až 9 mA.',
    ciele: ['Päť bodov charakteristiky', 'Protokol'], protokol: [{ txt: 'Odpor rezistora', jedn: 'Ω', tol: .05, spravne: L => L.st.rx }],
    napoveda: ['Ampérmeter patrí do série, voltmeter paralelne.', 'R = ΔU / ΔI, teda sklon priamky.', 'Zdroj – ampérmeter – rezistor – mínus. Hroty multimetra na rezistor, potom postupne 1, 2, 4, 6 a 8 V.'],
    zaver: 'Všetky body ležia na priamke cez počiatok, rezistor je lineárny. Bod U = I = 0 do priemeru odporov nezaraď, podiel 0/0 nič nehovorí.',
    skontroluj(L) { const p = L.P.find(p => p.k == 'RX'); if (!p) return; const z = bod(L, p); if (!z || z.I < 4.9e-4 || z.I > 9.1e-3) return; const B = L.st.body.RX, k = Math.round(z.I * 2e3) / 2; if (!B[k]) { B[k] = { ...z }; L.povedz(`Zapísané: ${cis(z.U)} V, ${Lavica.prud(z.I)}.`, 'laptop'); } if (Object.keys(B).length >= 5) L.ciel(0, 'Bodov je dosť. Vypočítaj odpor zo sklonu a zapíš ho do protokolu.'); }
  },
  'L1b': {
    lab: 1, nazov: 'Cvičenie 02: dolná priepust', zdroj: { typ: 'ac', amp: 3, f0: 300, ladit: [100, 1e5] }, priprav: () => ({}), osc: { cas: 1e-3, zv: 1 }, zasobnik: ['w', 'R10000', 'C10n'],
    uvod: 'Postav dolnú priepust z 10 kΩ a 10 nF. Vstup má amplitúdu 3 V. Nájdi kmitočet, pri ktorom výstup klesne na 2,1 V.',
    ciele: ['Výstup (kanál 2) má amplitúdu 2,1 V a vstup je na kanáli 1', 'Protokol'],
    protokol: [{ txt: 'Medzný kmitočet', jedn: 'kHz', tol: .1, spravne: L => L.ciele[0] ? L.st.f / 1e3 : null }, { txt: 'Fázový posun výstupu', jedn: '°', tol: .1, spravne: L => L.ciele[0] ? L.st.fi : null }],
    napoveda: ['Čím vyšší kmitočet, tým menší výstup.', 'f<sub>c</sub> = 1/(2πRC), φ = −360° · f · Δt', 'f<sub>c</sub> vyjde 1,59 kHz. Výstup sa oneskorí o osminu periódy, teda −45°.'],
    zaver: '3 V · 0,707 = 2,1 V. Pokles o 3 dB a posun −45° patria vždy k medznému kmitočtu.',
    skontroluj(L) { const n = L.kanal[2] && L.uzol(L.kanal[2]); if (!n || !kanaly(L, '+').includes(1)) return; const [h] = L.v.H(n), a = Math.hypot(...h) * 3, fi = Math.atan2(h[1], h[0]); if (a < .01) return; if (fi > .05) return L.povedz('Výstup vstup predbieha, to je horná priepust. Vymeň R a C.'); if (a >= 2.05 && a <= 2.19 && n != '+') { L.st.f = L.f; L.st.fi = fi * 180 / Math.PI; L.ciel(0, 'Si na medznom kmitočte. Kurzormi odčítaj časový posun a vypočítaj fázu.'); } }
  },
  'L2': {
    lab: 2, nazov: 'Cvičenie 03: charakteristiky diód', zdroj: { typ: 'reg', u: 0, max: 12 }, vach: { body: [1e-5, 1e-4, 1e-3, 1e-2, 1.2e-2], kusy: ['Si', 'Sch'] }, zasobnik: ['w', 'R820', { k: 'Si', n: 1 }, { k: 'Sch', n: 1 }, { k: 'AM', n: 1 }],
    priprav: () => ({ body: { Si: {}, Sch: {} } }),
    uvod: 'Odmeraj obe diódy pri 0,01, 0,1, 1, 10 a 12 mA. Potom vypočítaj statický odpor pri 10 mA a dynamický medzi 10 a 12 mA.',
    ciele: ['Päť bodov kremíkovej diódy', 'Päť bodov Schottkyho diódy', 'Protokol'],
    protokol: ['Si', 'Sch'].flatMap(k => [{ txt: `R_st, ${k == 'Si' ? 'kremíková' : 'Schottkyho'}`, jedn: 'Ω', tol: .1, spravne: L => { const a = L.st.body[k][.01]; return a ? a.U / a.I : null; } }, { txt: `r_d, ${k == 'Si' ? 'kremíková' : 'Schottkyho'}`, jedn: 'Ω', tol: .1, spravne: L => { const a = L.st.body[k][.01], b = L.st.body[k][.012]; return a && b ? (b.U - a.U) / (b.I - a.I) : null; } }]),
    napoveda: ['Prúd nastavuješ napätím zdroja, jemne po 0,01 V.', 'R<sub>st</sub> = U/I, r<sub>d</sub> = ΔU/ΔI', 'Pri 10 mA nastav zdroj asi na 8,9 V (Si) alebo 8,6 V (Schottky), pri 12 mA asi o 1,65 V viac. Napätia čítaj v desatinách mV.'],
    zaver: 'Dynamický odpor je pri rovnakom prúde pre obe diódy takmer rovnaký, r<sub>d</sub> ≈ U<sub>TB</sub>/I. V návode je U<sub>TB</sub> označené U<sub>T</sub>.',
    skontroluj(L) { ['Si', 'Sch'].forEach((k, i) => { const d = L.P.find(p => p.k == k && !p.zly), z = d && bod(L, d); if (!z || L.U(d) < 0) return; if (zapisBod(L, L.st.body[k], [1e-5, 1e-4, 1e-3, 1e-2, 1.2e-2], z, [.2, .1, .1, .05, .05])) L.povedz(`Zapísané: ${Lavica.prud(z.I)} pri ${cis(z.U * 1e3, 1)} mV.`, 'laptop'); if (Object.keys(L.st.body[k]).length == 5) L.ciel(i, 'Táto krivka je hotová.'); }); }
  },
  'L3a': {
    lab: 3, nazov: 'Cvičenie 03: jednocestný usmerňovač', zdroj: { typ: 'sin', f: 60, amp: 3 }, osc: { cas: 4e-3, zv: 1 }, zasobnik: ['w', { k: 'Si', n: 1 }, { k: 'Z10000', n: 1 }, 'C1u', 'C10u', 'C47u'],
    priprav: () => ({ r: {} }),
    uvod: 'Generátor na koľajnici + dáva 60 Hz s amplitúdou 3 V. Usmerni ho jednou diódou pre záťaž 10 kΩ a porovnaj filtráciu troch kondenzátorov.',
    ciele: ['Zobrazený výstup s 1, 10 a 47 µF', 'Protokol'],
    protokol: [[1, '1 µF'], [10, '10 µF'], [47, '47 µF']].map(([c, t]) => ({ txt: 'Faktor filtrácie r, ' + t, jedn: '%', tol: .15, spravne: L => L.st.r[c] ?? null })),
    napoveda: ['Kondenzátor patrí paralelne k záťaži.', 'U<sub>Z</sub> = U<sub>max</sub> − U<sub>min</sub>, U<sub>DC</sub> = (U<sub>max</sub> + U<sub>min</sub>)/2, r = U<sub>Z</sub>/U<sub>DC</sub> · 100 %', 'Jeden kurzor na maximum, druhý na minimum. S 10 µF vyjde r asi 15 %.'],
    zaver: 'Čím väčší je súčin R<sub>L</sub> · C oproti perióde, tým menšie je zvlnenie.',
    skontroluj(L) { const z = druh(L, 'zat')[0], n = z && plusZataze(z); if (!n || n == '+' || !kanaly(L, n).length) return; const c = L.P.filter(p => p.def.t == 'C' && !p.zly && vedla(p, { a: n, b: '-' })); if (c.length != 1) return; const [a, b] = rozkmit(L, n); if (b < 1.5) return L.povedz('Výstup je takmer nulový alebo záporný. Skontroluj smer diódy.'); const uF = Math.round(c[0].def.c * 1e6); if (!(uF in L.st.r)) L.povedz(`S ${uF} µF je výstup zobrazený. Odčítaj maximum a minimum a poznač si ich.`, 'laptop'); L.st.r[uF] = (b - a) / ((a + b) / 2) * 100; if ([1, 10, 47].every(x => x in L.st.r)) L.ciel(0); }
  },
  'L3b': {
    lab: 3, nazov: 'Cvičenie 04: činiteľ stabilizácie', zdroj: { typ: 'reg', u: 9, max: 12 }, zasobnik: ['w', 'R220', { k: 'ZDr', n: 1 }, { k: 'Z1000', n: 1 }, { k: 'AM', n: 1 }], priprav: () => ({}),
    uvod: 'Postav stabilizátor s 220 Ω a záťažou 1 kΩ. Odmeraj výstup pri 9 V a 12 V a vypočítaj činiteľ stabilizácie. Dióda má teraz dynamický odpor 10 Ω.',
    ciele: ['Výstup odmeraný pri 9 V aj 12 V', 'Protokol'],
    protokol: [{ txt: 'Výstup pri 9 V', jedn: 'V', tol: .005, spravne: L => L.st.u9 }, { txt: 'Výstup pri 12 V', jedn: 'V', tol: .005, spravne: L => L.st.u12 }, { txt: 'Činiteľ stabilizácie', jedn: '', tol: .13, spravne: L => L.st.u12 ? 12.5 : null }],
    napoveda: ['Zmeň vstup a sleduj, o koľko sa pohne výstup.', 'k<sub>st</sub> = (ΔU<sub>i</sub>/U<sub>i</sub>) / (ΔU<sub>o</sub>/U<sub>o</sub>)', '(3/9) / (0,13/5,17) ≈ 13. K stredným hodnotám vyjde asi 12, uznám oboje.'],
    zaver: 'Vstup sa zmenil o tretinu, výstup len asi o 2,5 %. Jednoduché stabilizátory majú k<sub>st</sub> 10 až 100.',
    skontroluj(L) { const z = druh(L, 'zat')[0], u = z && naPrvku(L, z); if (u == null || !druh(L, 'zener').length || u < 4.9 || u > 5.6) return; if (Math.abs(L.zdroj - 9) < .006) L.st.u9 = u; if (Math.abs(L.zdroj - 12) < .006) L.st.u12 = u; if (L.st.u9 && L.st.u12) L.ciel(0, 'Obe hodnoty máš, doplň protokol.'); }
  },

  // ---------- úlohy do hĺbky ----------
  'H1a': { hlbka: 1, nazov: 'Sonda, ktorá klame', scena: 'sonda', ciele: ['Sonda vyvážená'], uvod: 'Kalibračný signál je čistý obdĺžnik, no osciloskop ukazuje niečo iné. Otáčaj trimrom na sonde.',
    predpoved: ['Prečo sonda 10 : 1 skresľuje hrany obdĺžnika?', ['Je v nej pokazený kábel', 'Rezistory a kapacity delia napätie v rôznom pomere', 'Osciloskop má malé napájanie'], 1],
    napoveda: ['Pomalé napätie delia rezistory, rýchle hrany kondenzátory.', 'Vyváženie: R1 · C1 = R2 · C2', '9 MΩ · C1 = 1 MΩ · 20 pF, teda C1 = 2,2 pF.'],
    zaver: 'Delič musí mať rovnaký pomer pre pomalé aj rýchle zmeny: R1 · C1 = R2 · C2. Preto sa sonda pred meraním kompenzuje na skúšobnom výstupe osciloskopu.' },
  'H1b': { hlbka: 1, nazov: 'Družica nesmie zlyhať', scena: 'druzica', ciele: ['Spoľahlivosť aspoň 98 %'], uvod: 'Družica potrebuje zdroj aj vysielač. Každý kus prežije misiu s pravdepodobnosťou 90 %. Odniesť môžeš najviac štyri kusy.',
    predpoved: ['Aká je spoľahlivosť bez zálohy, keď musia fungovať oba diely?', ['90 %', '81 %', '99 %'], 1],
    napoveda: ['Čo sa stane, keď sa pokazí jeden zdroj v prvej družici a vysielač v druhej?', 'Séria: R = R1 · R2. Záloha: F = F1 · F2, kde F = 1 − R.', 'Zálohuj každý diel zvlášť: (1 − 0,1²)² = 98 %. Dve celé družice dajú len 96 %.'],
    zaver: 'Rovnaké štyri kusy, iný výsledok. <b>Záloha jednotlivých dielov</b> (98,0 %) je lepšia ako záloha celej družice (96,4 %), lebo znesie viac kombinácií porúch.' },
  'H2a': { hlbka: 2, nazov: 'Teplomer z obyčajnej diódy', scena: 'teplomer', priprav: r => ({ T: Math.round(5 + r() * 70), q: .3 + 2.7 * r() }), ciele: ['Teplota určená s presnosťou 2 °C'], uvod: 'Dióda je v komore s neznámou teplotou a nepoznáš jej saturačný prúd. Máš dva prúdové zdroje, 1 mA a 0,1 mA, a voltmeter.',
    predpoved: ['Dá sa teplota určiť, aj keď nepoznáš saturačný prúd diódy?', ['Nie, saturačný prúd treba poznať', 'Áno, z rozdielu dvoch napätí', 'Áno, stačí jedno napätie'], 1],
    napoveda: ['Napíš si rovnicu diódy pre oba prúdy a odčítaj ich.', 'ΔU = (kT/q) · ln(I1/I2), k/q = 86,17 µV/K', 'T = ΔU / (86,17 µV/K · ln 10) = ΔU / 0,1984 mV. Od výsledku v kelvinoch odčítaj 273,15.'],
    zaver: 'Rozdiel napätí pri dvoch prúdoch závisí iba od teploty a známych konštánt. Presne tak merajú teplotu senzory priamo v procesoroch.' },
  'H2b': {
    hlbka: 2, nazov: 'Skrytý odpor', zdroj: { typ: 'reg', u: 0, max: 12 }, vach: { body: [1e-3, .1], kusy: ['Drs'] }, zasobnik: ['w', 'R100', { k: 'Drs', n: 1 }, { k: 'AM', n: 1 }], priprav: () => ({ body: { Drs: {} } }),
    uvod: 'Skutočná dióda má v sebe aj malý sériový odpor prívodov a kryštálu. Nájdi ho z dvoch bodov: 1 mA a 100 mA.',
    predpoved: ['Pri ktorom prúde sa sériový odpor prejaví najviac?', ['Pri malom', 'Pri veľkom', 'Vždy rovnako'], 1],
    ciele: ['Body pri 1 mA a 100 mA', 'Protokol'], protokol: [{ txt: 'Sériový odpor R_S', jedn: 'Ω', tol: .1, spravne: L => L.ciele[0] ? 1 : null }],
    napoveda: ['Koľko by stúplo napätie ideálnej diódy, keby prúd vzrástol stonásobne?', 'R<sub>S</sub> = [(U2 − U1) − U<sub>TB</sub> · ln(I2/I1)] / (I2 − I1), U<sub>TB</sub> = 25,85 mV', 'Ideálna dióda: 25,85 mV · ln 100 = 119 mV. Všetko navyše je úbytok na R<sub>S</sub>.'],
    zaver: 'Pri 1 mA je úbytok na R<sub>S</sub> len 1 mV, pri 100 mA už 100 mV. Preto sa skutočná charakteristika pri veľkých prúdoch narovnáva.',
    skontroluj(L) { const d = L.P.find(p => p.k == 'Drs' && !p.zly), z = d && bod(L, d); if (!z || L.U(d) < 0) return; if (zapisBod(L, L.st.body.Drs, [1e-3, .1], z, .1)) L.povedz(`Zapísané: ${Lavica.prud(z.I)} pri ${cis(z.U * 1e3, 1)} mV.`, 'laptop'); if (Object.keys(L.st.body.Drs).length == 2) L.ciel(0, 'Oba body máš. Koľko z rozdielu patrí ideálnej dióde a koľko odporu?'); }
  },
  'H3a': {
    hlbka: 3, nazov: 'Relé sa bráni', zdroj: { typ: 'skok', u: 12, T: .04, dt: 4e-6 }, osc: { cas: 4e-3, zv: 5, posun: -1 }, start: [['RELE', '+8', 't8.1']], zasobnik: ['w', { k: 'SP', n: 1 }, { k: 'Si', n: 1 }],
    uvod: 'Spínač medzi cievkou relé a mínusom po 10 ms cievku vypne. Zapoj ho najprv bez ochrany a pozri, čo sa stane.',
    predpoved: ['Aké napätie sa objaví na spínači, keď cievku s prúdom 100 mA náhle vypneš?', ['Najviac 12 V, viac zdroj nemá', 'Nula', 'Stovky voltov'], 2],
    ciele: ['Vypnutie bez ochrany', 'Napätie na spínači po vypnutí ostane pod 20 V', 'Kurzorom odčítané napätie na spínači tesne po vypnutí'],
    napoveda: ['Cievka sa bráni zmene prúdu. Kadiaľ môže prúd po vypnutí ešte tiecť?', 'U = L · ΔI/Δt. Nulová dióda dá prúdu cestu späť cez cievku.', 'Diódu pripoj paralelne k cievke, anódou k spínaču a katódou k +. Kanál 1 daj na spoločný bod cievky a spínača.'],
    zaver: 'Prúd cievkou sa nemôže zmeniť skokom. Nulová dióda mu dá bezpečnú cestu, no prúd dobieha dlhšie, preto relé s diódou odpadne neskôr.',
    priSkode(L, s) { if (s.p?.def.druh == 'spinac') L.ciel(0); },
    skontroluj(L) {
      const s = druh(L, 'spinac')[0], d = druh(L, 'dioda')[0], n = s && plusZataze(s); if (!n || !L.P.some(p => p.def.druh == 'rele' && (p.a == n || p.b == n))) return; if (!d) return; let t = .01; const r = L.E.get(L.P.find(p => p.def.druh == 'rele')); while (t < .04 && Math.abs(L.v.i(r, t)) > .04) t += 1e-4;
      if (Math.abs(L.v.i(r, .0099)) < .05) return;
      L.ciel(1, `Dióda prúd zachytila. Relé odpadne asi ${cis((t - .01) * 1e3, 1)} ms po vypnutí, bez diódy by to bolo takmer okamžite. Odčítaj napätie na spínači tesne po vypnutí.`);
      for (const k of kanaly(L, n)) for (const i of [0, 1]) { const q = L.citaj(i); if (L.ciele[0] && q.t > .0101 && q[k] > 12.4 && q[k] < 13.2) L.ciel(2, `${cis(q[k])} V, teda napätie zdroja a úbytok na dióde.`, 'hura'); }
    }
  },
  'H3b': {
    hlbka: 3, nazov: 'Dvojnásobok z ničoho', zdroj: { typ: 'sin', f: 50, amp: 10, plav: true }, zasobnik: ['w', { k: 'Si', n: 2 }, { k: 'C100u', n: 2 }, { k: 'Z1000', n: 1 }],
    uvod: 'Zo svoriek ~1 a ~2 s amplitúdou 10 V získaj takmer 19 V jednosmerných. Máš dve diódy a dva kondenzátory.',
    predpoved: ['Môže usmerňovač dať väčšie napätie, ako je amplitúda zdroja?', ['Nie, porušil by zákon zachovania energie', 'Áno, ak sa napätia kondenzátorov sčítajú', 'Áno, ale len s transformátorom'], 1],
    ciele: ['Naprázdno aspoň 18 V, odmerané', 'So záťažou 1 kΩ, napätie odmerané'],
    napoveda: ['Nabi jeden kondenzátor kladnou polvlnou a druhý zápornou.', 'Dva kondenzátory v sérii, každý nabitý asi na 9,4 V, dajú spolu 18,7 V.', '~2 pripoj na stred medzi kondenzátormi. Horný C: + na koľajnicu +, dolný C: mínus na koľajnicu −. Diódy: ~1 → + a − → ~1.'],
    zaver: 'Energia sa nestratila ani nepribudla: napätie je dvojnásobné, ale odoberať sa dá menší prúd. So záťažou preto napätie rýchlo klesá a vlní sa.',
    skontroluj(L) { const m = L.meranie(), z = druh(L, 'zat')[0]; if (m?.rezim != 'V') return; const u = Math.abs(m.val); if (!z && u >= 18 && u < 21) L.ciel(0, `${cis(u, 1)} V z amplitúdy 10 V! Teraz pripoj záťaž a odmeraj napätie znova.`); if (z && naPrvku(L, z) >= 13) L.ciel(1, `So záťažou ostalo v priemere ${cis(u, 1)} V. Kondenzátory sa medzi vrcholmi stíhajú vybíjať.`, 'hura'); }
  }
};
const dopln = () => { for (const id in ULOHY) { const u = ULOHY[id]; u.id = id; u.zdroj ||= { typ: 'ziadny' }; u.zasobnik ||= []; u.skontroluj ||= () => {}; } };
dopln();
const MIESTNOSTI = [null, { zaklad: ['1.1', '1.2', '1.3'], lab: ['L1a', 'L1b'], hlbka: ['H1a', 'H1b'] }, { zaklad: ['2.1', '2.2', '2.3'], lab: ['L2'], hlbka: ['H2a', 'H2b'] }, { zaklad: ['3.1', '3.2', '3.3', '3.4'], lab: ['L3a', 'L3b'], hlbka: ['H3a', 'H3b'] }];
