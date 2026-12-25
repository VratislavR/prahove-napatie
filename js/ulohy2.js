// Miestnosti 4 až 8: tranzistory a operačné zosilňovače
const tranz = L => druh(L, 'tranzistor'), sin = (A, f) => t => A * Math.sin(2 * Math.PI * f * t);
const medzi = (L, a, b) => { const m = L.meranie(); return m?.rezim == 'V' && ((m.a == a && m.b == b) || (m.a == b && m.b == a)) ? Math.abs(m.val) : null; };
// Zložka so zadaným kmitočtom v uzle n: [amplitúda, sínusová časť so znamienkom]. Okno musí mať celý počet periód.
const zlozka = (L, n, f) => { let a = 0, b = 0; const N = 2000; for (let i = 0; i < N; i++) { const t = L.v.T * i / N, u = L.v.u(n, t); a += u * Math.sin(2 * Math.PI * f * t); b += u * Math.cos(2 * Math.PI * f * t); } return [Math.hypot(a, b) * 2 / N, a * 2 / N]; };
const skreslenie = (L, n, f) => Math.hypot(...[2, 3, 4, 5].map(k => zlozka(L, n, f * k)[0])) / zlozka(L, n, f)[0] * 100;
const uz = (L, n) => L.uzol(n), naKanali = (L, k, n) => !!L.kanal[k] && L.uzol(L.kanal[k]) == n;
// Vedie z uzla a do uzla b cesta cez rezistory a ampérmetre, ktorá nejde cez iný zdroj?
const cesta = (L, a, b) => { const q = [L.uzol(a)], bol = new Set(q); while (q.length) { const n = q.shift(); if (n == b) return true; if (n != L.uzol(a) && /^[-+~]/.test(n)) continue; for (const p of L.P) if (!p.zly && /^(R|AM|zat)$/.test(p.def.druh)) for (const [x, y] of [[p.a, p.b], [p.b, p.a]]) if (x == n && !bol.has(y)) { bol.add(y); q.push(y); } } return false; };
const naraz = (L, x) => { const k = [L.zdroj, JSON.stringify(L.par)].join(); if (L._nk != k) { L._nk = k; L.log = {}; } return Object.assign(L.log, x); }; // čo je známe pri jednom nastavení zdrojov
const mA = (x, d = 2) => cis(x * 1e3, d) + ' mA', zisk = x => cis(x, x < 20 ? 1 : 0);
const ZLE_KAN = 'Kanál 1 patrí na vstup (stĺpec 7 dole) a kanál 2 na výstup (stĺpec 19 dole).';
const GEN = { T: 5e-3, dt: 2.5e-6, okno: 2e-3 };

// Zosilňovač v zapojení so spoločným emitorom. b = t7/t13, e = t12, c = t14/t19, vstup b7, výstup b19.
const ZOS = [['w', '~1.2', 'b7.4'], ['C10u', 't7.4', 'b7.0', 'C1'], ['R30000', '+4', 't7.0', 'R1'], ['R6800', 't7.1', '-10', 'R2'], ['w', 't7.2', 't13.1'], ['NPN', 't12.4'], ['R1000', '+19', 't19.0', 'RC'], ['w', 't14.1', 't19.1']];
const ZOS_RE = ['R200', 't12.0', '-12', 'RE'], ZOS_CE = ['C470u', 't12.1', '-16', 'CE'], ZOS_VYST = [['C10u', 't19.4', 'b19.0', 'C2'], ['Z10000', 'b19.2', 'b23.2'], ['w', 'b23.0', '-24']];
const GEN6 = A => ({ typ: 'gen', u: 10, dalsie: [{ a: '~1', r: 50, u: () => sin(A, 1e3) }], cas: () => GEN }), SV6 = [{ n: '~1', txt: 'generátor' }];
// Diferenčný stupeň: bázy t7 a t11, emitory t8/t10/t20, kolektory t6 a t12, emitorová vetva t20–b20
const PAR = [['NPN', '!t6.2'], ['NPN', 't10.2'], ['w', 't8.3', 't10.3'], ['w', '~1.4', 'b7.4'], ['w', 'b7.0', 't7.4'], ['w', '~2.3', 'b11.4'], ['w', 'b11.0', 't11.4'], ['w', 't10.4', 't20.4'], ['w', 'b20.4', '~4.0']];
const PAR_RC = [['R10000', '+3', 't3.0'], ['w', 't3.3', 't6.3'], ['R10000', '+16', 't15.0'], ['w', 't15.3', 't12.3']];
const SV7 = [{ n: '~1', txt: 'vstup 1' }, { n: '~2', txt: 'vstup 2' }, { n: '~4', txt: '−12 V' }], KOL = L => [uz(L, 't6'), uz(L, 't12')];
const izKus = k => ({ IZ0: prudovyZdroj(1e5, 'Zdroj 1 mA, bez R_E'), IZ100: prudovyZdroj(4.71e5, 'Zdroj 1 mA, R_E 100 Ω'), IZ220: prudovyZdroj(8.81e5, 'Zdroj 1 mA, R_E 220 Ω') })[k];
const SV8 = [{ n: '~1', txt: '−15 V' }, { n: '~2', txt: 'vstup' }], OZ8 = (u, r) => [{ a: '~1', u: -15 }, { a: '~2', r: r || 1, u }];
const vystupOZ = L => { const p = druh(L, 'oz')[0]; if (!p?.napaj) return null; return [p.uz('o1'), p.uz('o2')]; };
const PIN = '<p class="male">TL082: 1 výstup, 2 invertujúci vstup (−), 3 neinvertujúci vstup (+), 4 napájanie −15 V, 8 napájanie +15 V. Výrez je vľavo, vývod 1 vľavo dole. Vývody 5 až 7 patria druhému zosilňovaču.</p>';
// Dlhá tabuľka sa rozdelí vedľa seba, aby sa zmestila na obrazovku
const riadky = (hl, r) => { const n = Math.max(6, Math.ceil(r.length / 3)); return r.length <= 6 ? jednaTab(hl, r) : `<div class="vedla">${[0, 1, 2].map(i => r.slice(i * n, i * n + n)).filter(x => x.length).map(x => jednaTab(hl, x)).join('')}</div>`; };
const jednaTab = (hl, r) => `<table class="post"><tr>${hl.map(h => `<th>${h}</th>`).join('')}</tr>${r.map(x => `<tr>${x.map(y => `<td>${y}</td>`).join('')}</tr>`).join('') || `<tr><td colspan="${hl.length}">Zatiaľ bez merania</td></tr>`}</table>`;

Object.assign(ULOHY, {
  // ================= 4 bipolárny tranzistor =================
  '4.1': { nazov: 'Báza na mieru', scena: 'baza', ciele: ['Zosilňovací činiteľ β aspoň 100', 'Všetky štyri pracovné režimy'], uvod: 'Nahliadni do tranzistora NPN. Elektróny z emitora majú preletieť bázou do kolektora. Navrhni bázu tak, aby sa ich po ceste stratilo čo najmenej.',
    napoveda: ['Čo sa stane s elektrónom, ktorý sa v báze zdrží príliš dlho?', 'β = α / (1 − α). Tenká báza znižuje rekombináciu, veľký pomer dotácií N<sub>E</sub>/N<sub>B</sub> bráni dieram tiecť do emitora.', 'Zvoľ hrúbku 1 µm alebo 0,5 µm a pomer dotácií 100. Režimy: aktívny má BE priepustne a BC záverne, saturácia oba priepustne.'],
    ucivo: { p: 'EPO 04, bipolárny tranzistor', svg: () => OBR.bjt('R_B', 'R_C'), html: '<p>Emitor je dotovaný najviac, báza menej a je veľmi tenká, kolektor má prímesí najmenej. Väčšina elektrónov z emitora preto preletí cez bázu do kolektora.</p><p><b>I<sub>C</sub> = β · I<sub>B</sub></b> platí v aktívnom režime, keď je priechod BE otvorený a BC zatvorený. Ak sú otvorené oba, tranzistor je v saturácii.</p>' },
    zaver: 'Tranzistor <b>nie sú dve diódy s drôtom medzi nimi</b>. Zosilňuje len preto, že báza je tenšia ako dráha, ktorú elektrón preletí, kým rekombinuje.' },
  '4.2': {
    nazov: 'Tranzistor ako spínač', zdroj: { typ: 'dc', u: 5, dalsie: [{ a: '~1', u: 3.3 }] }, svorky: [{ n: '~1', txt: 'výstup 3,3 V' }], zasobnik: ['w', 'NPN', 'LED', 'R220', 'R1000', 'R10000', 'R100000', 'R1000000', { k: 'AM', n: 1 }], podpis: ohmy,
    uvod: 'Výstup mikropočítača má 3,3 V a zvládne len 1 mA. Rozsvieť ním LED z 5 V zdroja cez rezistor 220 Ω pomocou tranzistora. Aký rezistor patrí do bázy?',
    ciele: ['LED svieti prúdom aspoň 12 mA', 'U_CE odmerané, menej ako 0,2 V', 'Prúd bázy najviac 1 mA, odmeraný'],
    napoveda: ['LED zapojíš medzi + a kolektor. Emitor patrí na mínus.', 'I<sub>B</sub> = (3,3 V − 0,7 V) / R<sub>B</sub>. Aby bol spínač naplno zopnutý, daj báze aspoň trojnásobok prúdu I<sub>C</sub>/β.', 'R<sub>B</sub> = 10 kΩ dá 0,26 mA. Cesta: + → 220 Ω → LED → kolektor, emitor → −, svorka 3,3 V → 10 kΩ → báza. Prúd bázy vypočítaš z napätia na 10 kΩ.'],
    ucivo: { p: 'EPO 04, tranzistor ako spínač', svg: () => OBR.bjt('R_B', '220 Ω + LED'), html: '<p>V saturácii prúd kolektora neurčuje tranzistor, ale zvyšok obvodu. Úbytok U<sub>CE</sub> je len asi 0,1 V, tranzistor sa preto takmer nehreje.</p><p>Na spoľahlivé zopnutie sa báze dáva niekoľkonásobne viac prúdu, než by vyšlo z I<sub>C</sub>/β.</p>' },
    zaver: '<b>V saturácii neplatí I<sub>C</sub> = β · I<sub>B</sub>.</b> S 10 kΩ by to bolo 52 mA, v skutočnosti tečie len 13 mA, viac obvod LED nedovolí.',
    skontroluj(L) {
      const q = tranz(L)[0], d = druh(L, 'LED')[0]; if (!q || !d) return; const ib = L.Ib(q), i = L.I(d), u = L.U(q);
      if (i < 1e-4) return L.povedz(u < 0 ? 'Kolektor je na nižšom napätí ako emitor, tranzistor je otočený.' : 'LED nesvieti. Dostáva báza prúd a je emitor na mínuse?', 'nevie');
      if (ib > .001) L.povedz(`Báza berie ${mA(ib, 1)}. Výstup zvládne najviac 1 mA, zväčši rezistor.`, 'och'); else if (i < .012) L.povedz(`LED svieti slabo, tečie ňou ${mA(i, 1)}. Tranzistor nie je naplno otvorený. Dostáva báza dosť prúdu?`);
      if (!cesta(L, '~1', q.uz('b'))) return L.povedz('Tranzistor má ovládať výstup 3,3 V. Bázu pripoj cez rezistor k jeho svorke.', 'pohov'); if (Math.abs(L.I(q) / i - 1) > .05) return L.povedz('LED svieti, ale jej prúd netečie cez tranzistor. Takto ju výstup nevypne.', 'nevie');
      if (i < .012) return; L.ciel(0, ib > .001 ? null : 'LED svieti naplno. Over, že tranzistor je v saturácii: odmeraj U<sub>CE</sub>.');
      const m = naPrvku(L, q); if (m != null && u < .2) L.ciel(1, `U<sub>CE</sub> je len ${cis(u * 1e3, 0)} mV, spínač je zopnutý. Ešte over prúd bázy.`);
      if (ib <= .001 && prudZnamy(L, ib)) L.ciel(2, `Báze stačí ${mA(ib)} a tranzistor spína ${mA(i, 1)}.`, 'hura');
    }
  },
  '4.3': {
    nazov: 'Zmeraj β', zdroj: { typ: 'reg', u: 0, max: 12, dalsie: [{ a: '~1', u: L => L.par.ub }] }, svorky: [{ n: '~1', txt: 'zdroj bázy' }], par: [{ k: 'ub', txt: 'Zdroj bázy', jedn: 'V', u: 0, min: 0, max: 12, kroky: [1, .1, .01] }],
    zasobnik: ['w', { k: 'NPN', n: 1 }, 'R1000', 'R100000', { k: 'AM', n: 1 }], priprav: r => ({ b: Math.round(120 + r() * 160) }), kus: (k, st) => k == 'NPN' ? { bf: st.b } : null,
    uvod: 'Každý kus tranzistora má iné β. Nastav pracovný bod I<sub>C</sub> = 1 mA a U<sub>CE</sub> = 5 V, odmeraj oba prúdy a vypočítaj β.',
    ciele: ['Pracovný bod 1 mA (±10 %) a 5 V (±5 %), oboje odmerané', 'Prúd bázy odmeraný v tomto bode', 'Protokol'], protokol: [{ txt: 'Zosilňovací činiteľ β', jedn: '', tol: .1, spravne: L => L.st.beta }],
    napoveda: ['Jeden zdroj nastavuje prúd bázy, druhý napätie na kolektore. Po zmene jedného skontroluj aj druhý.', 'β = I<sub>C</sub> / I<sub>B</sub>. Prúd bázy je napätie na 100 kΩ delené 100 kΩ.', 'Zdroj bázy cez 100 kΩ do bázy, + cez ampérmeter a 1 kΩ na kolektor. Skús zdroj bázy 1,2 V a zdroj + 6 V, potom dolaď.'],
    ucivo: { p: 'EPO 04, prúdový zosilňovací činiteľ', svg: () => OBR.graf([20, 40, 60].map(i => u => .2 * i * (1 - Math.exp(-u / .12)) * (1 + u / 100)), { x: [0, 10], y: [0, 14], osi: ['U_CE (V)', 'I_C (mA)'], popis: ['I_B = 20 µA', '40 µA', '60 µA'] }), html: '<p>Mimo saturácie je I<sub>C</sub> takmer nezávislý od U<sub>CE</sub> a určuje ho prúd bázy: <b>β = I<sub>C</sub>/I<sub>B</sub></b>. Mierny sklon kriviek spôsobuje Earlyho jav.</p><p>β rovnakého typu sa kus od kusu líši aj trojnásobne.</p>' },
    zaver: 'β je vlastnosť konkrétneho kusu, nie typu. Dobrý obvod preto nesmie od presnej hodnoty β závisieť.',
    skontroluj(L) {
      const q = tranz(L)[0]; if (!q) return; const ic = L.I(q), ib = L.Ib(q), u = L.U(q); if (ic < 1e-6) return;
      const z = naraz(L, { ...(prudZnamy(L, ic) && { ic }), ...(naPrvku(L, q) != null && { u }), ...(prudZnamy(L, ib) && { ib }) }), dobre = Math.abs(ic / 1e-3 - 1) <= .1 && Math.abs(u / 5 - 1) <= .05;
      if (!dobre) return z.ic != null || z.u != null ? L.povedz(`${z.ic != null ? 'I<sub>C</sub> = ' + mA(ic) + '. ' : ''}${z.u != null ? 'U<sub>CE</sub> = ' + cis(u) + ' V. ' : ''}Cieľ je 1 mA a 5 V.`) : 0;
      if (z.ic != null && z.u != null) L.ciel(0, 'Pracovný bod je nastavený. Bez zmeny zdrojov odmeraj ešte prúd bázy.');
      if (L.ciele[0] && z.ib != null) { L.st.beta = ic / ib; L.ciel(1, 'Máš oba prúdy, vypočítaj β a zapíš ho do protokolu.'); }
    }
  },
  'L4': {
    lab: 4, nazov: 'Cvičenie 05: bipolárny tranzistor', zdroj: { typ: 'reg', u: 5, max: 12, dalsie: [{ a: '~1', u: L => L.par.ub }] }, svorky: [{ n: '~1', txt: 'zdroj bázy' }], par: [{ k: 'ub', txt: 'Zdroj bázy', jedn: 'V', u: 1, min: 0, max: 12, kroky: [1, .1, .01] }],
    zasobnik: ['w', { k: 'NPN', n: 1 }, 'R100000', { k: 'AM', n: 2 }], priprav: () => ({ r: {} }),
    uvod: 'Odmeraj výstupné charakteristiky a urči h<sub>21</sub> a h<sub>22</sub>. Jeden ampérmeter daj do bázy, druhý do kolektora a voltmeter na U<sub>CE</sub>.',
    ciele: ['Dva body s U_CE = 5 V a rôznym prúdom bázy', 'Dva body s rovnakým prúdom bázy a U_CE líšiacim sa aspoň o 3 V', 'Protokol'],
    protokol: [{ txt: 'h_21 = ΔI<sub>C</sub>/ΔI<sub>B</sub>', jedn: '', tol: .1, spravne: L => L.st.h21 || null }, { txt: 'h_22 = ΔI<sub>C</sub>/ΔU<sub>CE</sub>', jedn: 'µS', tol: .2, spravne: L => L.st.h22 || null }],
    napoveda: ['Pre h<sub>21</sub> drž stále U<sub>CE</sub>, pre h<sub>22</sub> drž stály I<sub>B</sub>.', 'h<sub>21</sub> = ΔI<sub>C</sub>/ΔI<sub>B</sub>, h<sub>22</sub> = ΔI<sub>C</sub>/ΔU<sub>CE</sub>', 'Zdroj + nechaj na 5 V a zdroj bázy nastav na 2 V a 3 V. Potom nechaj 3 V a zdroj + zmeň na 11 V. h<sub>22</sub> vyjde rádovo 10 až 50 µS.'],
    panel: L => riadky(['I_B (µA)', 'U_CE (V)', 'I_C (mA)'].map(OBR_SUB), Object.values(L.st.r).map(x => [cis(x.ib * 1e6, 1), cis(x.u), cis(x.ic * 1e3, x.ic < 2e-3 ? 3 : 2)])),
    zaver: 'h<sub>21</sub> je dynamický zosilňovací činiteľ, h<sub>22</sub> sklon výstupnej charakteristiky. Prevrátená hodnota h<sub>22</sub> je výstupný odpor tranzistora.',
    skontroluj(L) {
      const q = tranz(L)[0]; if (!q || naPrvku(L, q) == null) return; const ic = L.I(q), ib = L.Ib(q), u = L.U(q); if (ib < 5e-7 || u < 1 || !prudZnamy(L, ic) || !prudZnamy(L, ib)) return;
      L.st.r[Math.round(ib * 2e6) + '|' + Math.round(u * 5)] = { ib, ic, u }; const R = Object.values(L.st.r), a = [], b = [];
      for (const x of R) for (const y of R) { if (Math.abs(x.u - 5) < .25 && Math.abs(y.u - 5) < .25 && y.ib > x.ib * 1.15) a.push((y.ic - x.ic) / (y.ib - x.ib)); if (Math.abs(y.ib / x.ib - 1) < .015 && y.u - x.u >= 3) b.push((y.ic - x.ic) / (y.u - x.u) * 1e6); }
      if (a.length) { L.st.h21 = a; L.ciel(0, 'Body pre h<sub>21</sub> máš. Teraz nechaj prúd bázy a zmeň U<sub>CE</sub>.'); } if (b.length) { L.st.h22 = b; L.ciel(1, 'Body pre h<sub>22</sub> máš.'); }
      if (!a.length && !b.length) L.povedz('Bod je zapísaný v tabuľke. Zmeň jednu veličinu a druhú nechaj stálu.', 'laptop');
    }
  },
  'H4a': {
    hlbka: 4, nazov: 'Séria tisíc kusov', zdroj: { typ: 'dc', u: 10 }, zasobnik: ['w', { k: 'Q100', n: 1 }, { k: 'Q300', n: 1 }, 'R200', 'R1000', 'R6800', 'R30000', 'R390000', { k: 'AM', n: 1 }], priprav: () => ({ m: {} }),
    uvod: 'Tisíc výrobkov, tisíc tranzistorov s β od 100 do 300. Prúd kolektora má byť vo všetkých takmer rovnaký. Skús najprv jediný rezistor 390 kΩ do bázy, potom niečo lepšie.',
    predpoved: ['Ako sa zmení I_C, keď vymeníš tranzistor s β = 100 za kus s β = 300 a bázu napája len jeden rezistor?', ['Takmer vôbec', 'Asi trojnásobne', 'Asi o 20 %'], 1],
    ciele: ['Oba tranzistory odmerané v obvode, kde sa I_C líši viac ako 1,5-krát', 'Oba tranzistory v obvode, kde sa I_C líši najviac o 25 %'],
    napoveda: ['Čo keby sa pri raste prúdu samo znížilo napätie medzi bázou a emitorom?', 'Rezistor v emitore zavedie zápornú spätnú väzbu. Delič musí dať báze stabilné napätie.', 'Delič 30 kΩ a 6,8 kΩ do bázy, 200 Ω z emitora na mínus, 1 kΩ do kolektora. Prúd I<sub>C</sub> vypočítaš z napätia na 1 kΩ.'],
    zaver: 'Rezistor v emitore prúd sám dorovnáva: keď stúpne, zdvihne emitor a zmenší U<sub>BE</sub>. Preto sa takmer všetky zosilňovače napájajú deličom s R<sub>E</sub>.',
    skontroluj(L) {
      const q = tranz(L)[0]; if (!q || tranz(L).length > 1) return; const i = L.I(q); if (i < 5e-4 || !prudZnamy(L, i)) return; if (L.U(q) < 1) return L.povedz('Tranzistor je v saturácii, prúd už neurčuje on, ale kolektorový rezistor. V zosilňovači potrebuješ U<sub>CE</sub> aspoň 1 V.', 'nevie'); const m = L.st.m[ohmy(L)] ||= {}; m[q.k] = i; const a = m.Q100, b = m.Q300;
      if (!a || !b) return L.povedz(`S β = ${q.def.bf} tečie ${mA(i)}. Vymeň tranzistor za druhý kus a nič iné nemeň.`, 'laptop'); const p = Math.max(a, b) / Math.min(a, b);
      if (p > 1.5) L.ciel(0, `Prúd sa zmenil z ${mA(a)} na ${mA(b)}. Takto sa sériovo vyrábať nedá. Navrhni lepšie napájanie bázy.`, 'och'); else if (p <= 1.25) L.ciel(1, `${mA(a)} a ${mA(b)}, rozdiel len ${cis((p - 1) * 100, 0)} %. Obvod znesie každý kus.`, 'hura');
    }
  },
  'H4b': {
    hlbka: 4, nazov: 'Tranzistor naopak', zdroj: { typ: 'reg', u: 5, max: 5, dalsie: [{ a: '~1', u: L => L.par.ub }] }, svorky: [{ n: '~1', txt: 'zdroj bázy' }], par: [{ k: 'ub', txt: 'Zdroj bázy', jedn: 'V', u: 3, min: 0, max: 5, kroky: [1, .1, .01] }],
    zasobnik: ['w', { k: 'NPN', n: 1 }, 'R100000', { k: 'AM', n: 2 }], priprav: () => ({}),
    uvod: 'Emitor aj kolektor sú typu N. Bude tranzistor fungovať aj naopak? Odmeraj β najprv správne a potom so zameneným emitorom a kolektorom.',
    predpoved: ['Čo spraví tranzistor so zameneným emitorom a kolektorom?', ['Funguje rovnako, je symetrický', 'Funguje, ale s oveľa menším β', 'Vôbec nevedie'], 1],
    ciele: ['Oba prúdy v správnom zapojení, odmerané', 'Oba prúdy po zámene emitora a kolektora, odmerané', 'Protokol'], protokol: [{ txt: 'β v správnom zapojení', jedn: '', tol: .1, spravne: L => L.st.n }, { txt: 'β v opačnom zapojení', jedn: '', tol: .15, spravne: L => L.st.o }],
    napoveda: ['Použi nástroj Otočiť diel, vývody sa prehodia.', 'β je prúd z hlavného zdroja delený prúdom bázy.', 'Ampérmeter medzi + a kolektor, druhý medzi 100 kΩ a bázu. Po otočení vyjde β len asi 4.'],
    zaver: 'Emitor je dotovaný najviac, kolektor najmenej. V opačnom zapojení preto málo dotovaný kolektor posiela do bázy málo elektrónov a β je len niekoľko jednotiek. Zmenili sa roly, nie materiál.',
    skontroluj(L) {
      const q = tranz(L)[0]; if (!q) return; const ib = L.Ib(q), op = L.U(q) < 0, i = op ? Math.abs(L.I(q) + ib) : L.I(q); if (ib < 1e-6 || Math.abs(L.U(q)) < 1 || !prudZnamy(L, i) || !prudZnamy(L, ib)) return;
      if (op) { L.st.o = i / ib; L.ciel(1, 'Prúd je oveľa menší, no tranzistor predsa zosilňuje. Vypočítaj obe β.'); } else { L.st.n = i / ib; L.ciel(0, 'Správne zapojenie je odmerané. Teraz tranzistor otoč.'); }
    }
  },

  // ================= 5 unipolárny tranzistor =================
  '5.1': { nazov: 'Vytvor kanál', scena: 'kanal', ciele: ['Kanál vytvorený', 'Kanál zaškrtený pri kolektore', 'Čo robí prúd po zaškrtení'], uvod: 'Rez obohacovacím N-MOSFETom. Medzi emitorom a kolektorom zatiaľ nie je cesta. Vytvor ju napätím na hradle.',
    napoveda: ['Kladné hradlo priťahuje elektróny. Koľko napätia treba, aby ich bolo dosť na súvislý kanál?', 'Kanál vznikne pri U<sub>GS</sub> &gt; U<sub>T</sub>, zaškrtí sa pri U<sub>DS</sub> = U<sub>GS</sub> − U<sub>T</sub>.', 'U<sub>T</sub> je 2 V. Nastav U<sub>GS</sub> = 5 V a potom zvyšuj U<sub>DS</sub> nad 3 V.'],
    ucivo: { p: 'EPO 05, MOSFET', svg: () => OBR.graf([3, 4, 5].map(g => u => { const o = g - 2; return .5 * (u < o ? 2 * o * u - u * u : o * o); }), { x: [0, 10], y: [0, 5], osi: ['U_DS (V)', 'I_D (mA)'], popis: ['U_GS = 3 V', '4 V', '5 V'] }), html: '<p>V odporovej oblasti (malé U<sub>DS</sub>) sa MOSFET správa ako rezistor riadený napätím. Keď U<sub>DS</sub> dosiahne U<sub>GS</sub> − U<sub>T</sub>, kanál sa pri kolektore zaškrtí a prúd sa ustáli na <b>I<sub>D</sub> = K · (U<sub>GS</sub> − U<sub>T</sub>)²</b>.</p>' },
    zaver: 'Po zaškrtení <b>prúd neprestane tiecť</b>, len prestane rásť. Elektróny, ktoré dôjdu ku koncu kanála, pole vtiahne do kolektora.' },
  '5.2': {
    nazov: 'Vedie aj bez napätia', zdroj: { typ: 'reg', u: 10, max: 20, dalsie: [{ a: '~1', u: L => L.par.ug }] }, svorky: [{ n: '~1', txt: 'zdroj hradla' }], par: [{ k: 'ug', txt: 'Zdroj hradla', jedn: 'V', u: 0, min: -5, max: 5, kroky: [1, .1, .01] }],
    zasobnik: ['w', { k: 'MD', n: 1 }, { k: 'AM', n: 1 }],
    uvod: 'Tento MOSFET má kanál vyrobený už od výroby. Odmeraj prúd pri U<sub>GS</sub> = 0 V a potom nájdi napätie hradla, pri ktorom prúd klesne na 10 µA.',
    ciele: ['Prúd I_D pri U_GS = 0 V odmeraný', 'U_GS, pri ktorom tečie 10 µA (±12 %), odmeraný prúd'],
    napoveda: ['Ktorým smerom musíš meniť napätie hradla, aby kanál zúžilo?', 'I<sub>D</sub> = I<sub>DSS</sub> · (1 − U<sub>GS</sub>/U<sub>P</sub>)²', 'Emitor na mínus, hradlo na zdroj hradla, + cez ampérmeter na kolektor. Hľadaj okolo −1,86 V, jemne po 0,01 V.'],
    ucivo: { p: 'EPO 05, ochudobňovací typ', svg: () => OBR.graf([u => u < -2 ? 0 : .5 * (u + 2) ** 2, u => u < 2 ? 0 : .5 * (u - 2) ** 2], { x: [-4, 5], y: [0, 5], osi: ['U_GS (V)', 'I_D (mA)'], popis: ['ochudobňovací', 'obohacovací'] }), html: '<p>Ochudobňovací typ vedie pri U<sub>GS</sub> = 0 prúdom I<sub>DSS</sub> a záporné napätie hradla ho zatvára. Obohacovací typ treba najprv kladným napätím otvoriť.</p><p>Prahové napätie sa v praxi meria dohodou: je to U<sub>GS</sub>, pri ktorom tečie 10 µA.</p>' },
    zaver: '<b>U<sub>GS</sub> = 0 neznamená vypnutý.</b> Pri 10 µA je U<sub>GS</sub> = −1,86 V, hoci v rovnici je U<sub>P</sub> = −2 V. Prah je vec dohody, prúd nezmizne skokom.',
    skontroluj(L) {
      const q = druh(L, 'fet')[0]; if (!q) return; const i = L.I(q), g = L.v.U(q.uz('g')) - L.v.U(q.uz('s')); if (L.U(q) < 3) return L.U(q) < -1 ? L.povedz('Kolektor je na nižšom napätí ako emitor, tranzistor je otočený.', 'nevie') : 0; if (!prudZnamy(L, i)) return;
      if (Math.abs(g) < .006) L.ciel(0, `Pri nulovom napätí hradla tečie ${mA(i)}. Zatvor kanál záporným napätím.`); else if (Math.abs(i / 1e-5 - 1) <= .12) L.ciel(1, `Pri ${cis(g)} V tečie ${Lavica.prud(i)}. Podľa dohody je toto prahové napätie.`, 'hura'); else if (!L.ciele[1]) L.povedz(`Pri U<sub>GS</sub> = ${cis(g)} V tečie ${Lavica.prud(i)}.`, 'meria');
    }
  },
  '5.3': {
    nazov: 'Spínač pre motor', zdroj: { typ: 'dc', u: 12, dalsie: [{ a: '~1', u: L => L.par.ug }] }, svorky: [{ n: '~1', txt: 'budič hradla' }], par: [{ k: 'ug', txt: 'Napätie budiča', jedn: 'V', u: 3.3, hodnoty: [3.3, 5, 10] }],
    zasobnik: ['w', { k: 'NMOS', n: 1 }, { k: 'Z11', n: 1 }], kus: k => k == 'Z11' ? { nazov: 'Motor 11 Ω' } : null,
    uvod: 'MOSFET má spínať motor, ktorý z 12 V berie asi 1 A. Na tranzistore sa smie stratiť najviac 0,2 W. Zapoj ho medzi motor a mínus a zvoľ napätie budiča.',
    ciele: ['Prúd motora aspoň 0,9 A, odmeraný na rozsahu 10 A', 'Strata na tranzistore najviac 0,2 W, U_DS odmerané'],
    napoveda: ['Tranzistor je otvorený už nad 2 V. Je však otvorený naplno?', 'P = U<sub>DS</sub> · I<sub>D</sub>. Čím väčšie U<sub>GS</sub>, tým menší odpor kanála.', '+ → motor → kolektor (D), emitor (S) → mínus, budič → hradlo (G). Prúd meraj na rozsahu 10 A v sérii, U<sub>DS</sub> medzi D a S. Vyhovie 5 V aj 10 V.'],
    ucivo: { p: 'EPO 05, MOSFET ako spínač', svg: () => OBR.graf([g => { const o = g - 2; return o > 1.05 ? (o - Math.sqrt(o * o - 1)) : NaN; }], { x: [3, 10], y: [0, .8], osi: ['U_GS (V)', 'R_DS pri 1 A (Ω)'] }), html: '<p>Zopnutý MOSFET je v <b>odporovej oblasti</b>. Odpor kanála klesá s napätím hradla, približne R<sub>DS</sub> ≈ 1 / [2K(U<sub>GS</sub> − U<sub>T</sub>)].</p><p>V statickom stave hradlo neodoberá prúd, spínač preto stačí ovládať napätím.</p>' },
    zaver: '<b>Prahové napätie nie je napätie, pri ktorom je tranzistor naplno zopnutý.</b> Pri 3,3 V sa na ňom stratí takmer 0,5 W, pri 10 V len 0,06 W.',
    skontroluj(L) {
      const q = druh(L, 'fet')[0], z = druh(L, 'zat')[0]; if (!q || !z) return; const i = L.I(q), P = i * L.U(q); if (L.U(q) < 0) return L.povedz('Prúd tečie opačne cez parazitnú diódu, motor beží stále. Otoč tranzistor.', 'nevie'); if (i < .05) return;
      if (i >= .9 && prudZnamy(L, i)) L.ciel(0, `Motor beží, tečie ním ${cis(i)} A. Odmeraj ešte U<sub>DS</sub>.`);
      if (!cesta(L, '~1', q.uz('g'))) return L.povedz('Hradlo má ovládať budič, pripoj ho k jeho svorke.', 'pohov');
      if (naPrvku(L, q) != null) P <= .2 ? L.ciel(1, `Na tranzistore je ${cis(L.U(q) * 1e3, 0)} mV, strata len ${cis(P, 2)} W.`, 'hura') : L.povedz(`Na tranzistore je ${cis(L.U(q) * 1e3, 0)} mV, mení na teplo ${cis(P, 2)} W. Limit je 0,2 W, čo zmeníš?`, 'och');
    }
  },
  'L5': {
    lab: 5, nazov: 'Cvičenie 06: unipolárny tranzistor', zdroj: { typ: 'reg', u: 10, max: 20, dalsie: [{ a: '~1', u: L => L.par.ug }] }, svorky: [{ n: '~1', txt: 'zdroj hradla' }], par: [{ k: 'ug', txt: 'Zdroj hradla', jedn: 'V', u: 0, min: -5, max: 5, kroky: [1, .1, .01] }],
    zasobnik: ['w', { k: 'MD', n: 1 }, { k: 'AM', n: 1 }], priprav: () => ({ r: {} }),
    uvod: 'Odmeraj body, z ktorých určíš strmosť g<sub>m</sub> a výstupný odpor r<sub>o</sub> ochudobňovacieho MOSFETu v okolí U<sub>GS</sub> = 0 V a U<sub>DS</sub> = 10 V.',
    ciele: ['I_D pri U_GS −0,1 V a +0,1 V, U_DS = 10 V', 'I_D pri U_DS 5 V a 15 V, U_GS = 0 V', 'Protokol'],
    protokol: [{ txt: 'g_m = ΔI<sub>D</sub>/ΔU<sub>GS</sub>', jedn: 'mS', tol: .1, spravne: L => { const a = L.st.r['-0.1|10'], b = L.st.r['0.1|10']; return a && b ? (b.i - a.i) / .2 * 1e3 : null; } }, { txt: 'r_o = ΔU<sub>DS</sub>/ΔI<sub>D</sub>', jedn: 'kΩ', tol: .15, spravne: L => { const a = L.st.r['0|5'], b = L.st.r['0|15']; return a && b ? 10 / (b.i - a.i) / 1e3 : null; } }],
    napoveda: ['Meň vždy len jedno napätie.', 'g<sub>m</sub> = ΔI<sub>D</sub>/ΔU<sub>GS</sub> pri stálom U<sub>DS</sub>, r<sub>o</sub> = ΔU<sub>DS</sub>/ΔI<sub>D</sub> pri stálom U<sub>GS</sub>', 'Ampérmeter do kolektora. Štyri nastavenia: (−0,1 V; 10 V), (+0,1 V; 10 V), (0 V; 5 V), (0 V; 15 V). g<sub>m</sub> vyjde asi 2,2 mS, r<sub>o</sub> asi 50 kΩ.'],
    panel: L => riadky(['U_GS (V)', 'U_DS (V)', 'I_D (mA)'].map(OBR_SUB), Object.values(L.st.r).map(x => [cis(x.g), cis(x.u, 1), cis(x.i * 1e3, x.i < 2e-3 ? 3 : 2)])),
    zaver: 'Strmosť hovorí, ako silno hradlo riadi prúd. Výstupný odpor hovorí, ako málo prúd závisí od napätia na kolektore.',
    skontroluj(L) {
      const q = druh(L, 'fet')[0]; if (!q) return; const i = L.I(q); if (!prudZnamy(L, i) || L.U(q) < .5) return; const g = Math.round((L.v.U(q.uz('g')) - L.v.U(q.uz('s'))) * 100) / 100 || 0, u = Math.round(L.U(q) * 5) / 5; if (Math.abs(g - L.par.ug) > .02) return L.povedz('Napätie medzi hradlom a emitorom nie je napätie zdroja hradla. Pripoj hradlo k zdroju a emitor na mínus.', 'nevie'); L.st.r[g + '|' + u] = { g, u, i };
      if (L.st.r['-0.1|10'] && L.st.r['0.1|10']) L.ciel(0, 'Body pre strmosť máš.'); if (L.st.r['0|5'] && L.st.r['0|15']) L.ciel(1, 'Body pre výstupný odpor máš.');
    }
  },
  'H5a': {
    hlbka: 5, nazov: 'Prúdový zdroj z dvoch súčiastok', zdroj: { typ: 'reg', u: 5, max: 20 }, zasobnik: ['w', { k: 'MD', n: 1 }, 'R220', 'R560', 'R1200', { k: 'AM', n: 1 }], podpis: ohmy,
    uvod: 'Z ochudobňovacieho MOSFETu a jedného rezistora postav zdroj prúdu 1 mA, ktorému nezáleží na napätí. Vyskúšaj ho pri 5 V aj pri 20 V.',
    predpoved: ['Napätie zdroja stúpne z 5 na 20 V. O koľko stúpne prúd tohto zapojenia?', ['Štvornásobne, podľa Ohmovho zákona', 'Asi o 10 %', 'Klesne na nulu'], 1],
    ciele: ['Prúd 0,9 až 1,15 mA pri 5 V, odmeraný', 'Prúd 0,9 až 1,15 mA pri 20 V, odmeraný'],
    napoveda: ['Ako dostaneš na hradlo napätie nižšie, než má emitor, bez ďalšieho zdroja?', 'Úbytok na rezistore v emitore je −U<sub>GS</sub>. Pre 1 mA treba U<sub>GS</sub> = −0,59 V.', '+ → ampérmeter → kolektor, emitor → 560 Ω → mínus, hradlo priamo na mínus.'],
    zaver: 'Keď prúd stúpne, stúpne aj úbytok na rezistore a hradlo tranzistor priškrtí. Takto sa napájajú LED, senzory aj vnútro operačných zosilňovačov.',
    skontroluj(L) {
      const q = druh(L, 'fet')[0]; if (!q) return; const i = L.I(q); if (L.U(q) < -.5) return L.povedz('Kolektor je na nižšom napätí ako emitor, tranzistor je otočený.', 'nevie'); if (i < 1e-5 || !prudZnamy(L, i)) return; const ok = i >= 9e-4 && i <= 1.15e-3, u = L.zdroj;
      if (!ok) return L.povedz(`Tečie ${mA(i)}, cieľ je 1 mA. ${i > .001 ? 'Úbytok na rezistore má byť väčší.' : 'Rezistor hradlo priveľmi zatvára.'}`); if (Math.abs(u - 5) < .06) L.ciel(0, `${mA(i)} pri 5 V. Teraz zvýš napätie na 20 V.`); if (Math.abs(u - 20) < .06) L.ciel(1, `Štvornásobné napätie a prúd je stále ${mA(i)}.`, 'hura');
    }
  },
  'H5b': {
    hlbka: 5, nazov: 'Ochrana proti prepólovaniu', zdroj: { typ: 'dc', u: L => L.par.pol, }, par: [{ k: 'pol', txt: 'Batéria', jedn: 'V', u: 12, hodnoty: [12, -12] }], zasobnik: ['w', { k: 'Si', n: 1 }, { k: 'PMOS', n: 1 }, { k: 'Z11', n: 1 }], kus: k => k == 'Z11' ? { nazov: 'Spotrebič 1 A', pol: true, citlivy: true } : null,
    uvod: 'Niekto raz vloží batériu opačne. Ochráň spotrebič najprv diódou a potom P-MOSFETom a porovnaj straty. Až potom skús batériu prepólovať.',
    predpoved: ['Ktorým smerom patrí P-MOSFET do kladnej vetvy, aby chránil proti prepólovaniu?', ['Emitorom k batérii, ako bežný spínač', 'Kolektorom k batérii', 'Na smere nezáleží'], 1],
    ciele: ['Úbytok na dióde pri prúde 1 A odmeraný', 'Úbytok na MOSFETe pod 0,1 V, odmeraný', 'Pri prepólovaní je spotrebič s MOSFETom v bezpečí'],
    napoveda: ['V MOSFETe je parazitná dióda. Ktorým smerom vedie pri prepólovaní?', 'Parazitná dióda P-MOSFETu vedie z kolektora do emitora. Pri správnej polarite má viesť, pri opačnej nie.', 'Kolektor (D) na +, emitor (S) na spotrebič, hradlo (G) na mínus. Spotrebič plusom k emitoru.'],
    zaver: 'Dióda pri 1 A premení na teplo asi 0,8 W, MOSFET 0,05 W. Pri zapnutí najprv vedie parazitná dióda, tým vznikne U<sub>GS</sub> a otvorí sa kanál. Pri prepólovaní je hradlo aj emitor na rovnakom napätí a tranzistor ostane zatvorený.',
    skontroluj(L) {
      const z = druh(L, 'zat')[0], d = druh(L, 'dioda')[0], q = druh(L, 'fet')[0]; if (!z) return; const i = L.I(z), r = L.par.pol < 0;
      if (!r && d && !q && i > .8 && naPrvku(L, d) != null) L.ciel(0, `Na dióde je ${cis(L.U(d))} V, pri 1 A je to ${cis(L.U(d) * i, 1)} W tepla. MOSFET to zvládne lepšie.`);
      if (!r && q && !d && i > .8 && naPrvku(L, q) != null) Math.abs(L.U(q)) < .1 ? L.ciel(1, `Len ${cis(Math.abs(L.U(q)) * 1e3, 0)} mV. Teraz skús batériu prepólovať. Je tranzistor správnym smerom?`) : L.povedz(`Na MOSFETe je ${cis(Math.abs(L.U(q)))} V. Vedie iba parazitná dióda, kanál je zatvorený. Kam patrí hradlo?`);
      if (r && q && !d && L.ciele[1] && (plusZataze(z) != q.uz('s') || q.uz('d') != '+')) return L.povedz('Spotrebič musí ostať pripojený za tranzistorom, inak skúška nič nedokazuje.', 'pohov');
      if (r && q && !d && Math.abs(i) < 1e-3 && L.ciele[1]) L.ciel(2, 'Batéria je opačne a spotrebičom netečie nič.', 'hura');
    }
  },

  // ================= 6 zapojenia s tranzistormi =================
  '6.1': {
    nazov: 'Pokojový bod', zdroj: GEN6(.01), svorky: SV6, osc: { cas: 2e-4, zv: [.01, .5] }, par: [{ k: 'r2', txt: 'Rezistor R2', jedn: 'kΩ', u: 3.5, min: 3, max: 12, krok: .1, rad: true }], start: [...ZOS.map(z => z[3] == 'R2' ? ['R2V', z[1], z[2], 'R2'] : z), ZOS_RE, ZOS_CE, ...ZOS_VYST], zasobnik: [],
    kus: (k, st, par) => k == 'R2V' ? kus('R' + Math.round(par.r2 * 1e3)) : null,
    uvod: 'Zosilňovač je zapojený, len jeho pokojový bod je zle nastavený. Kanál 2 daj na výstup (stĺpec 19 dole) a posúvaj R2, kým nebude výstup veľký a neorezaný. Potom odmeraj U<sub>CE</sub>.',
    ciele: ['Výstup aspoň 1,3 V amplitúdy a bez orezania, na osciloskope', 'Pokojové napätie U_CE odmerané'],
    napoveda: ['Kolektorové napätie sa má mať kam hýbať hore aj dole.', 'I<sub>C</sub> ≈ (U<sub>B</sub> − 0,7 V) / R<sub>E</sub>, U<sub>CE</sub> = 10 V − I<sub>C</sub> · (R<sub>C</sub> + R<sub>E</sub>)', 'Skús R2 okolo 6,8 kΩ: I<sub>C</sub> je 5 mA a U<sub>CE</sub> asi 4 V. Hroty multimetra daj na stĺpce 14 a 12.'],
    ucivo: { p: 'EPO 06, pracovný bod', svg: () => OBR.graf([u => (10 - u) / 1.2], { x: [0, 10], y: [0, 10], osi: ['U_CE (V)', 'I_C (mA)'], body: [[4, 5, 'pokojový bod', 1]] }), html: '<p>Bez signálu má byť tranzistor približne v strede zaťažovacej priamky. Ak je I<sub>C</sub> veľký, výstup narazí na saturáciu. Ak je malý, zosilnenie je malé a tranzistor sa ľahko zatvorí.</p>' },
    panel: L => { const q = tranz(L)[0]; return L.v && q ? `<p>Pokojový prúd kolektora podľa modelu: <b>${mA(L.I(q))}</b></p>` : '<p>Zapni zdroj a pripoj kanál 2 na výstup.</p>'; },
    zaver: '<b>Väčší prúd neznamená lepší zosilňovač.</b> Pokojový bod musí nechať výstupu miesto na obe strany.',
    skontroluj(L) {
      const q = tranz(L)[0], c = q.uz('c'), e = q.uz('e'), n = [uz(L, 'b19'), c].find(n => naKanali(L, 2, n) || naKanali(L, 1, n)); if (!n) return; let m = 99; for (let i = 0; i <= 500; i++) { const t = L.v.T * i / 500; m = Math.min(m, L.v.u(c, t) - L.v.u(e, t)); } const [a] = zlozka(L, n, 1e3);
      if (m < .45) return L.povedz('Spodná časť priebehu je orezaná, tranzistor sa dostáva do saturácie. Zmenši prúd.', 'och'); if (a < 1.3) return L.povedz(`Výstup má len ${cis(a, 1)} V. Tranzistorom tečie malý prúd, preto málo zosilňuje.`);
      L.ciel(0, `Výstup má ${cis(a, 1)} V a nie je orezaný. Odmeraj ešte pokojové U<sub>CE</sub>.`); if (naPrvku(L, q) != null) L.ciel(1, `U<sub>CE</sub> je ${cis(L.U(q))} V, teda blízko stredu priamky.`, 'hura');
    }
  },
  '6.2': {
    nazov: 'Kam zmizlo zosilnenie?', zdroj: GEN6(.005), svorky: SV6, osc: { cas: 2e-4, zv: [.005, .01] }, start: [...ZOS, ZOS_RE, ...ZOS_VYST], zasobnik: ['w', { k: 'C470u', n: 1 }], priprav: () => ({}),
    uvod: 'Zosilňovač má správny pokojový bod, no takmer nezosilňuje. Porovnaj vstup a výstup, potom pripoj kondenzátor 470 µF paralelne k rezistoru v emitore (stĺpec 12) a porovnaj ich znova.',
    ciele: ['Vstup (kanál 1) a výstup (kanál 2) bez kondenzátora', 'Vstup a výstup s kondenzátorom', 'Protokol'],
    protokol: [{ txt: 'Zosilnenie bez kondenzátora', jedn: '', tol: .12, abs: true, spravne: L => L.st.bez }, { txt: 'Zosilnenie s kondenzátorom', jedn: '', tol: .12, abs: true, spravne: L => L.st.s }],
    napoveda: ['Čo robí emitor, keď sa napätie bázy zvýši a v emitore je rezistor?', 'Bez C<sub>E</sub>: A ≈ −R<sub>C</sub>/R<sub>E</sub>. S C<sub>E</sub>: A = −S · R<sub>C</sub>, kde S = I<sub>C</sub>/26 mV.', 'Kanál 1 na stĺpec 7 dole, kanál 2 na stĺpec 19 dole. Kurzormi odčítaj rozkmit vstupu a výstupu a vydeľ ich. Vyjde asi 4,4 a 170.'],
    ucivo: { p: 'EPO 06, spätná väzba v emitore', svg: () => OBR.bjt('delič', 'R_C'), html: '<p>Rezistor R<sub>E</sub> stabilizuje pokojový bod, no rovnakým spôsobom potláča aj signál. Kondenzátor C<sub>E</sub> ho pre striedavý signál premostí.</p><p>Záporné znamienko znamená, že výstup je oproti vstupu otočený: keď vstup rastie, napätie kolektora klesá.</p>' },
    zaver: 'Kondenzátor C<sub>E</sub> oddelí dve úlohy rezistora: pre jednosmerný prúd stabilizuje, signálu neprekáža. Zosilnenie stúpne asi štyridsaťkrát.',
    skontroluj(L) {
      const i = uz(L, 'b7'), o = uz(L, 'b19'); if (!naKanali(L, 1, i) || !(naKanali(L, 2, o) || naKanali(L, 2, uz(L, 't19')))) return L.kanal[1] && L.kanal[2] ? L.povedz(ZLE_KAN) : 0; const pridany = L.P.some(p => p.k == 'C470u' && !p.zly), a = zlozka(L, L.uzol(L.kanal[2]), 1e3)[0] / zlozka(L, i, 1e3)[0], ce = L.P.some(p => p.k == 'C470u' && !p.zly && ['-', '+'].some(b => vedla(p, { a: uz(L, 't12'), b })));
      if (pridany && !ce) return L.povedz('Kondenzátor nie je paralelne k rezistoru v emitore. Patrí medzi stĺpec 12 a mínus.', 'nevie');
      if (ce) { L.st.s = a; L.ciel(1, 'Výstup vyrástol. Prepni mierku kanála 2 a odčítaj ho. Obe zosilnenia zapíš do protokolu.'); } else { L.st.bez = a; L.ciel(0, 'Odčítaj rozkmit vstupu a výstupu a poznač si ich. Potom pridaj kondenzátor.'); }
    }
  },
  '6.3': {
    nazov: 'Servis', zdroj: GEN6(.005), svorky: SV6, osc: { cas: 2e-4, zv: [.005, .2] }, start: [...ZOS, ZOS_RE, ZOS_CE, ...ZOS_VYST], zasobnik: [], dosky: 3,
    priprav: r => { const p = ['R1', 'R2', 'CE']; for (let i = 2; i > 0; i--) { const j = Math.floor(r() * (i + 1));[p[i], p[j]] = [p[j], p[i]]; } return { i: 0, por: p, n: [0, 0, 0], videne: {} }; },
    kus: (k, st, par, meno) => !meno || meno != st.por[st.i] ? null : meno == 'CE' ? { c: 1e-15 } : { r: 1e12 },
    uvod: 'Tri rovnaké zosilňovače, tri rôzne poruchy. Bez rozoberania zisti meraním, čo sa kde pokazilo. Na každú dosku máš šesť meraní.',
    ciele: ['Každá doska aspoň raz odmeraná', 'Poruchy správne určené'],
    volby: [1, 2, 3].map(i => ({ txt: 'Doska ' + i, moznosti: ['prerušený R1', 'prerušený R2', 'odpojený kondenzátor'] })),
    odpoved(L, x) { if (!L.ciele[0]) return L.povedz('Najprv odmeraj všetky tri dosky.', 'pohov'); const S = { R1: 'prerušený R1', R2: 'prerušený R2', CE: 'odpojený kondenzátor' }; if (x.every((v, i) => v == S[L.st.por[i]])) L.ciel(1, 'Všetky tri poruchy sú určené správne.', 'hura'); else { L.znicene++; L.povedz('Aspoň jedna porucha nesedí. Porovnaj U<sub>CE</sub> každej dosky so zdravou hodnotou 4 V.', 'nevie'); } },
    meranie(L) { if (++L.st.n[L.st.i] == 7) { L.znicene++; L.povedz('Na túto dosku pripadlo už viac ako šesť meraní. Skúsený technik si vyberá, čo odmeria ako prvé.', 'pohov'); } },
    napoveda: ['Jedno meranie povie najviac. Ktoré napätie ukáže, či tranzistor vedie, nevedie, alebo je v saturácii?', 'Zdravá doska: U<sub>CE</sub> asi 4 V. Bez prúdu bázy je U<sub>CE</sub> = 10 V, s priveľkým prúdom takmer 0 V.', 'U<sub>CE</sub> meraj medzi stĺpcami 14 a 12. 10 V: prerušený R1. Takmer 0 V: prerušený R2. Asi 4 V a malý výstup: odpojený C<sub>E</sub>.'],
    ucivo: { p: 'EPO 06, diagnostika', svg: () => OBR.bjt('R1, R2', 'R_C'), html: '<p>Najprv sa merajú jednosmerné napätia, až potom signál. R1 privádza báze prúd, R2 jeho časť odvádza na zem.</p><p>Kondenzátory jednosmerné napätia neovplyvnia, ich poruchu preto ukáže len signál.</p>' },
    zaver: 'Jediné meranie U<sub>CE</sub> rozlíši takmer všetko. <b>Najprv jednosmerné napätia, potom signál.</b>',
    skontroluj(L) { const m = L.meranie(); if ((m?.rezim == 'V' && Math.abs(m.val) > .001) || L.kanal[1] || L.kanal[2]) L.st.videne[L.st.i] = 1; const q = tranz(L)[0]; if (naPrvku(L, q) != null) L.povedz(`U<sub>CE</sub> na doske ${L.st.i + 1} je ${cis(L.U(q))} V. Čo to hovorí o prúde bázy?`, 'meria'); if (Object.keys(L.st.videne).length == 3) L.ciel(0, 'Každá doska je odmeraná. Vyber poruchy a nechaj ich skontrolovať.'); }
  },
  'L6': {
    lab: 6, nazov: 'Cvičenie 07: návrh zosilňovača', zdroj: GEN6(.005), svorky: SV6, osc: { cas: 2e-4, zv: [.005, .2] }, zasobnik: ['w', { k: 'E24' }, { k: 'NPN', n: 1 }, { k: 'C10u', n: 2 }, { k: 'C470u', n: 1 }, { k: 'Z10000', n: 1 }, { k: 'AM', n: 1 }],
    priprav: r => ({ ic: 2 + Math.floor(r() * 4) }), podpis: ohmy,
    uvod: st => `Navrhni a postav celý zosilňovač so spoločným emitorom pre I<sub>C</sub> = ${st.ic} mA a U<sub>CE</sub> = 5 V. Napájanie je 10 V, generátor dáva 5 mV. Rezistory vyberáš z radu E24.`,
    ciele: ['I_C podľa zadania (±15 %), odmeraný', 'U_CE 4 až 6 V, odmerané', 'Zosilnenie aspoň 60, vstup na kanáli 1 a výstup na kanáli 2', 'Protokol'],
    panel: L => `<p>Zadanie: <b>I<sub>C</sub> = ${L.st.ic} mA</b>, U<sub>CE</sub> = 5 V, U<sub>CC</sub> = 10 V, β ≈ 200, R<sub>L</sub> = 10 kΩ. Postup: U<sub>RE</sub> asi 1 až 2 V → R<sub>E</sub>, R<sub>C</sub> → prúd deličom 10 · I<sub>B</sub> → R1, R2.</p>`,
    protokol: [{ txt: 'I_C', jedn: 'mA', tol: .1, spravne: L => L.st.mic }, { txt: 'U_CE', jedn: 'V', tol: .05, spravne: L => L.st.mu }, { txt: 'Zosilnenie', jedn: '', tol: .12, abs: true, spravne: L => L.st.ma }],
    napoveda: ['Začni od emitora: zvoľ U<sub>RE</sub> a z neho R<sub>E</sub>. Kolektoru ostane 10 V − 5 V − U<sub>RE</sub>.', 'R<sub>E</sub> = U<sub>RE</sub>/I<sub>C</sub>, R<sub>C</sub> = (10 − U<sub>CE</sub> − U<sub>RE</sub>)/I<sub>C</sub>, R2 = (U<sub>RE</sub> + 0,7)/(10 I<sub>B</sub>), R1 = (10 − U<sub>RE</sub> − 0,7)/(11 I<sub>B</sub>)', 'Príklad pre 5 mA a U<sub>RE</sub> = 1,5 V: R<sub>E</sub> 300 Ω, R<sub>C</sub> 680 Ω, R2 9,1 kΩ, R1 27 kΩ. Kondenzátory: 10 µF na vstup a výstup, 470 µF paralelne k R<sub>E</sub>. Plus elektrolytu patrí k vyššiemu napätiu.'],
    zaver: 'Zaokrúhlenie do radu E24 bod trochu posunie, preto sa po ňom návrh vždy prepočíta a odmeria.',
    skontroluj(L) {
      const q = tranz(L)[0]; if (!q) return; const i = L.I(q), u = L.U(q); if (i < 1e-5) return L.povedz('Tranzistorom netečie prúd. Má báza napätie aspoň 0,7 V nad emitorom?', 'nevie');
      if (prudZnamy(L, i)) { L.st.mic = i * 1e3; Math.abs(i * 1e3 / L.st.ic - 1) <= .15 ? L.ciel(0, 'Prúd kolektora sedí.') : L.povedz(`Tečie ${mA(i)}, zadanie je ${L.st.ic} mA. Uprav R<sub>E</sub> alebo delič.`); } if (naPrvku(L, q) != null) { L.st.mu = u; u >= 4 && u <= 6 ? L.ciel(1, `U<sub>CE</sub> = ${cis(u)} V je v poriadku.`) : L.povedz(`U<sub>CE</sub> je ${cis(u)} V, má byť 4 až 6 V. Uprav R<sub>C</sub>.`); }
      const v = '~1', z = druh(L, 'zat')[0], o = z && plusZataze(z), vst = L.uzol(v); if (o && naKanali(L, 1, vst) && naKanali(L, 2, o)) { const a = zlozka(L, o, 1e3)[0] / zlozka(L, vst, 1e3)[0]; L.st.ma = a; a >= 60 ? L.ciel(2, 'Zosilnenie je dostatočné.') : a > .01 && L.povedz(`Zosilnenie je len ${zisk(a)}. Je R<sub>E</sub> pre signál premostený kondenzátorom?`); }
    }
  },
  'H6a': {
    hlbka: 6, nazov: 'Presne 45-krát', zdroj: GEN6(.01), svorky: SV6, osc: { cas: 2e-4, zv: [.01, .5] }, start: [...ZOS, ['R180', 'b12.2', 'b16.2', 'RE'], ['C470u', 'b12.4', 'b16.4', 'CE'], ['w', 'b16.0', '-17'], ...ZOS_VYST], zasobnik: ['w', 'R10', 'R15', 'R22', 'R47'],
    uvod: 'Zosilnenie 170 závisí od teploty aj od kusu tranzistora. Medzi emitor (stĺpec 12 hore) a blokovaný rezistor (stĺpec 12 dole) daj najprv drôt a pozri skreslenie. Potom ho nahraď malým rezistorom.',
    predpoved: ['Čo sa stane so skreslením, keď časť R_E necháš bez kondenzátora?', ['Zväčší sa, lebo výstup je menší', 'Výrazne klesne', 'Nezmení sa'], 1],
    ciele: ['Skreslenie s drôtom, vstup na kanáli 1 a výstup na kanáli 2', 'Zosilnenie 40 až 50'],
    panel: L => { const s = L.st.x; return s ? `<p>Zosilnenie <b>${zisk(s[0])}</b>, skreslenie <b>${cis(s[1], 1)} %</b></p>` : '<p>Kanál 1 daj na vstup (stĺpec 7 dole) a kanál 2 na výstup (stĺpec 19 dole).</p>'; }, priprav: () => ({}),
    napoveda: ['Neblokovaný rezistor zavedie spätnú väzbu aj pre signál.', 'A ≈ −R<sub>C</sub>/(R<sub>E1</sub> + 1/S), kde 1/S = 26 mV / 5 mA ≈ 5 Ω', '910 Ω / (15 Ω + 5 Ω) ≈ 45. Použi 15 Ω.'],
    zaver: 'Časť zosilnenia sa vymenila za presnosť. Zosilnenie teraz určuje pomer rezistorov, nie tranzistor, a skreslenie kleslo mnohonásobne. Rovnaká myšlienka stojí za operačným zosilňovačom.',
    skontroluj(L) {
      L.st.x = null; const i = uz(L, 'b7'), o = uz(L, 'b19'); if (!naKanali(L, 1, i) || !naKanali(L, 2, o)) return L.kanal[1] && L.kanal[2] ? L.povedz(ZLE_KAN) : 0; if (L.I(tranz(L)[0]) < 1e-3) return L.povedz('Tranzistorom netečie prúd. Spoj stĺpec 12 hore so stĺpcom 12 dole.'); const a = zlozka(L, o, 1e3)[0] / zlozka(L, i, 1e3)[0], s = skreslenie(L, o, 1e3); L.st.x = [a, s];
      if (uz(L, 't12') == uz(L, 'b12')) L.ciel(0, `Zosilnenie ${zisk(a)}, no skreslenie ${cis(s, 1)} %. Horná a dolná polvlna nie sú rovnaké.`); else if (a >= 40 && a <= 50) L.ciel(1, `Zosilnenie ${zisk(a)} a skreslenie len ${cis(s, 1)} %.`, 'hura'); else L.povedz(`Zosilnenie je ${zisk(a)}, cieľ je 40 až 50.`);
    }
  },
  'H6b': {
    hlbka: 6, nazov: 'Reproduktor to nezvládne', zdroj: GEN6(.005), svorky: SV6, osc: { cas: 2e-4, zv: [.005, .2] }, start: [...ZOS, ZOS_RE, ZOS_CE], zasobnik: ['w', { k: 'NPN', n: 1 }, 'R220', { k: 'C470u', n: 1 }, { k: 'Z100', n: 1 }],
    uvod: 'Na výstup zosilňovača treba pripojiť záťaž 100 Ω. Najprv ju pripoj cez kondenzátor priamo na kolektor (stĺpec 19). Potom pridaj tranzistor, ktorý zosilňovač od záťaže oddelí.',
    predpoved: ['Čo sa stane so zosilnením 170, keď na kolektor pripojíš záťaž 100 Ω?', ['Nič, kondenzátor ju oddelí', 'Klesne asi na 18', 'Klesne na polovicu'], 1],
    ciele: ['Záťaž priamo na kolektore: zosilnenie pod 25, kanál 2 na záťaži', 'Zosilnenie aspoň 120 na záťaži 100 Ω'],
    napoveda: ['Potrebuješ stupeň, ktorý napätie nezosilní, ale dodá prúd.', 'Emitorový sledovač: báza na kolektor prvého tranzistora, kolektor na +, výstup z emitora.', 'Báza druhého tranzistora na stĺpec 19, kolektor na +, emitor cez 220 Ω na mínus. Kondenzátor plusom na emitor, z neho záťaž na mínus. Kanál 1 je na stĺpci 7 dole.'],
    zaver: 'Emitorový sledovač má zosilnenie takmer 1, ale prúd zosilní β-krát. Záťaž 100 Ω sa prvému stupňu javí ako vyše 10 kΩ.',
    skontroluj(L) {
      const z = druh(L, 'zat')[0], n = z && plusZataze(z), i = uz(L, 'b7'); if (!n || !naKanali(L, 1, i) || !naKanali(L, 2, n)) return n && L.kanal[1] && L.kanal[2] ? L.povedz('Kanál 1 patrí na vstup (stĺpec 7 dole) a kanál 2 na plusový vývod záťaže.') : 0; const a = zlozka(L, n, 1e3)[0] / zlozka(L, i, 1e3)[0];
      if (tranz(L).length < 2) { if (a > 1 && a < 25) L.ciel(0, `Zo 170 ostalo ${zisk(a)}. Kolektorový odpor 1 kΩ záťaž neutiahne.`, 'och'); } else if (a >= 120) L.ciel(1, `Zosilnenie ${zisk(a)} aj so záťažou 100 Ω.`, 'hura'); else L.povedz(`So sledovačom je zosilnenie ${zisk(a)}. Je jeho kolektor na + a tečie ním dosť prúdu?`);
    }
  },

  // ================= 7 diferenčný zosilňovač =================
  '7.1': {
    nazov: 'Hojdačka prúdu', zdroj: { typ: 'dc', u: 12, dalsie: [{ a: '~1', u: L => L.par.u1 / 1e3 }, { a: '~2', u: L => L.par.u2 / 1e3 }, { a: '~4', u: -12 }] }, svorky: SV7, zasobnik: [], kus: izKus, priprav: () => ({}),
    par: [['u1', 'Vstup 1', 40], ['u2', 'Vstup 2', 0]].map(([k, txt, u]) => ({ k, txt, jedn: 'mV', u, min: -150, max: 150, krok: 1, rad: true })), start: [...PAR, ['R10000', '+3', 't3.0'], ['AM', 't3.3', 't6.3'], ['R10000', '+16', 't15.0'], ['AM', 't15.3', 't12.3'], ['IZ220', 't20.3', 'b20.0']],
    uvod: 'Dva tranzistory sa delia o spoločný prúd 1 mA. Jeho rozdelenie mení len rozdiel vstupných napätí. Zapni zdroj a nájdi rozdiely, pri ktorých sa prúd delí tak, ako treba.',
    ciele: ['Rovnováha: oboma vetvami tečie rovnaký prúd', 'Jedným tranzistorom tečie 73 % prúdu (72 až 74,5 %)', 'Jedným tranzistorom tečie aspoň 97 % prúdu', 'Otázka pod poľom'],
    volby: [{ txt: 'Delenie prúdu je takmer lineárne pri rozdiele vstupov do', moznosti: ['1 V', '100 mV', '10 mV'] }], odpoved(L, [x]) { if (!L.ciele[2]) return L.povedz('Najprv prejdi celý rozsah rozdielov.', 'pohov'); x == '10 mV' ? L.ciel(3, 'Áno. Lineárny je len malý úsek okolo nuly, menší ako U<sub>TB</sub> = 26 mV.', 'hura') : (L.znicene++, L.povedz('Pri 100 mV už takmer všetok prúd tečie jednou stranou, tam lineárny nie je.', 'nevie')); },
    panel: L => { if (!L.v) return '<p>Zapni zdroj a posúvaj vstupy.</p>'; const [a, b] = tranz(L).map(q => L.I(q)), p = a / (a + b) * 100; return `<p>Rozdiel vstupov: <b>${cis(L.par.u1 - L.par.u2, 0)} mV</b></p><div class="delba" role="img" aria-label="Ľavý tranzistor ${cis(p, 0)} %, pravý ${cis(100 - p, 0)} %"><i style="width:${p}%">${cis(p, 1)} %</i><u>${cis(100 - p, 1)} %</u></div>`; },
    napoveda: ['Záleží na oboch napätiach, alebo len na ich rozdiele?', 'I<sub>C1</sub>/I = 1 / (1 + exp(−U<sub>D</sub>/U<sub>TB</sub>)), U<sub>TB</sub> = 26 mV', 'Rovnováha: rovnaké vstupy. 73 %: rozdiel 26 mV. Viac ako 97 %: rozdiel nad 90 mV.'],
    ucivo: { p: 'EPO 07, diferenčný zosilňovač', svg: () => OBR.graf([u => 100 / (1 + Math.exp(-u / 25.85)), u => 100 / (1 + Math.exp(u / 25.85))], { x: [-150, 150], y: [0, 100], osi: ['U_D (mV)', 'podiel prúdu (%)'], popis: ['I_C1', 'I_C2'] }), html: '<p>Súčet prúdov je stály. Rozdiel vstupov U<sub>D</sub> určuje len to, ako sa rozdelí. Spoločné napätie oboch vstupov na delení nič nezmení.</p>' },
    zaver: 'Zosilňuje sa <b>rozdiel</b> vstupov, nie vstupy samotné. Rovnaké napätie na oboch vstupoch nechá prúdy na pokoji.',
    skontroluj(L) { const [a, b] = tranz(L).map(q => L.I(q)), p = Math.max(a, b) / (a + b) * 100; if (p < 50.7) L.ciel(0, 'Rovnováha. Skús posunúť oba vstupy rovnakým smerom, prúdy sa nezmenia.'); else if (p >= 72 && p <= 74.5) L.ciel(1, 'Pri rozdiele 26 mV, teda jednom U<sub>TB</sub>, je pomer 73 ku 27.'); else if (p >= 97) L.ciel(2, 'Takmer všetok prúd tečie jednou stranou. Odpovedz ešte na otázku pod poľom.'); }
  },
  '7.2': {
    nazov: 'Signál v brume', zdroj: { typ: 'gen', u: 12, dalsie: [{ a: '~1', u: () => t => Math.sin(314.15927 * t) + .005 * Math.sin(6283.1853 * t) }, { a: '~2', u: () => t => Math.sin(314.15927 * t) - .005 * Math.sin(6283.1853 * t) }, { a: '~4', u: -12 }], cas: () => ({ T: .02, dt: 1e-5, okno: .02 }) },
    svorky: SV7, osc: { cas: 2e-3, zv: [.5, .5], posun: 0, ac: true }, start: [...PAR, ...PAR_RC], zasobnik: ['w', { k: 'R11000', n: 1 }, { k: 'IZ0', n: 1 }, { k: 'IZ100', n: 1 }, { k: 'IZ220', n: 1 }], kus: izKus, priprav: () => ({}),
    uvod: 'Medzi vstupmi je užitočný signál 10 mV, na oboch však zároveň sieťový brum 1 V. Do emitorovej vetvy (stĺpec 20 cez drážku) daj najprv rezistor 11 kΩ a pozri výstup na kolektore.',
    ciele: ['Výstup s rezistorom 11 kΩ na osciloskope', 'Signál na výstupe aspoň 50-krát väčší ako brum'],
    panel: L => { const x = L.st.x; return x ? `<p>Na výstupe: signál 1 kHz <b>${cis(x[0] * 1e3, 0)} mV</b>, brum 50 Hz <b>${cis(x[1] * 1e3, x[1] < .02 ? 1 : 0)} mV</b>, pomer <b>${cis(x[0] / x[1], x[0] / x[1] < 10 ? 1 : 0)}</b></p>` : '<p>Pripoj kanál na kolektor, teda na stĺpec 3 alebo 15.</p>'; },
    napoveda: ['Brum hýbe oboma bázami naraz. Zmení sa pritom prúd emitorovou vetvou?', 'Zosilnenie spoločného signálu je R<sub>C</sub>/(2 · r<sub>K</sub>), kde r<sub>K</sub> je odpor emitorovej vetvy.', 'Nahraď 11 kΩ prúdovým zdrojom s R<sub>E</sub> 100 alebo 220 Ω. Prúd musí tiecť zhora nadol, prvá dierka je hore.'],
    ucivo: { p: 'EPO 07, potlačenie súhlasného signálu', svg: () => OBR.graf([x => .967 / (1e4 / (2 * 10 ** x))], { x: [4, 6], y: [0, 200], log: 1, osi: ['r_K (Ω)', 'signál / brum v násobkoch'] }), html: '<p>Pre rozdielový signál je spoločný emitor pokojný bod. Pre spoločný signál sa hýbe a zmenu prúdu brzdí len odpor vetvy r<sub>K</sub>.</p><p>Pomer zosilnení <b>CMRR = A<sub>D</sub>/A<sub>CM</sub></b> preto rastie s r<sub>K</sub>. Prúdový zdroj má veľký r<sub>K</sub> aj pri malom úbytku napätia.</p>' },
    zaver: 'Diferenčný zosilňovač <b>nezosilňuje každé vstupné napätie</b>. Čím lepší je zdroj prúdu v emitoroch, tým menej prejde to, čo majú vstupy spoločné.',
    skontroluj(L) {
      L.st.x = null; const n = KOL(L).find(n => naKanali(L, 1, n) || naKanali(L, 2, n)), k = L.P.find(p => !p.zly && !p.pevne && p.def.druh != 'w' && vedla(p, { a: uz(L, 't20'), b: uz(L, 'b20') })); if (k?.def.druh == 'IZ' && k.a != uz(L, 't20')) return L.povedz('Prúdový zdroj je obrátený. Šípka má smerovať nadol, k −12 V.', 'nevie'); if (!n || !k || L.I(tranz(L)[0]) < 1e-5) return; const s = zlozka(L, n, 1e3)[0], b = zlozka(L, n, 50)[0]; L.st.x = [s, b];
      if (k.k == 'R11000') return L.ciel(0, `Signál ${cis(s * 1e3, 0)} mV sa stráca v brume ${cis(b * 1e3, 0)} mV. Čím nahradíš rezistor?`, 'och'); s / b >= 50 ? L.ciel(1, `Signál je ${cis(s / b, 0)}-krát väčší ako brum.`, 'hura') : L.povedz(`Signál je ${cis(s / b, 0)}-krát väčší ako brum. Treba aspoň 50-krát, potrebuješ zdroj s väčším výstupným odporom.`);
    }
  },
  '7.3': {
    nazov: 'Prúdové zrkadlo', zdroj: { typ: 'dc', u: 12 }, zasobnik: ['w', { k: 'NPN', n: 2 }, 'R5600', 'R11000', 'R22000', { k: 'Z10000', n: 1 }, { k: 'Z1000', n: 1 }, { k: 'AM', n: 1 }], podpis: ohmy, priprav: () => ({}),
    uvod: 'Postav obvod, ktorý prúd z jednej vetvy skopíruje do druhej. Záťažou 10 kΩ má tiecť 1 mA. Potom záťaž vymeň za 1 kΩ a sleduj, či sa prúd zmení.',
    ciele: ['Záťažou 10 kΩ tečie 1 mA (±5 %), odmerané', 'Prúd so záťažou 1 kΩ odmeraný'],
    napoveda: ['Dva rovnaké tranzistory s rovnakým U<sub>BE</sub> vedú rovnaký prúd. Ako zariadiš rovnaké U<sub>BE</sub>?', 'Prvý tranzistor má spojenú bázu s kolektorom. I = (12 − 0,65) V / R', 'Oba emitory na mínus, bázy spolu. Prvý: kolektor spojený s bázou a cez 11 kΩ na +. Druhý: kolektor cez ampérmeter a záťaž na +.'],
    ucivo: { p: 'EPO 07, prúdové zrkadlo', svg: () => OBR.zrkadlo(), html: '<p>Prvý tranzistor premení prúd na napätie U<sub>BE</sub>, druhý ho premení späť na rovnaký prúd. Podmienkou sú rovnaké tranzistory pri rovnakej teplote.</p><p>Malú zmenu prúdu s napätím kolektora spôsobuje Earlyho jav.</p>' },
    zaver: 'Záťaž sa zmenšila desaťnásobne a prúd stúpol len o desatinu. Zrkadlo sa správa ako <b>zdroj prúdu</b>, nie ako zdroj napätia.',
    skontroluj(L) {
      const Q = tranz(L), r = Q.find(q => q.uz('b') == q.uz('c')), q = Q.find(x => x != r && r && x.uz('b') == r.uz('b')), z = druh(L, 'zat').find(p => tecie(L, p)); if (!z) return; if (!q || !r) return L.povedz('Toto ešte nie je zrkadlo. Bázy majú byť spojené a jeden tranzistor má bázu spojenú s kolektorom.'); const i = L.I(q), m = L.meranie(), U = new Set([z.a, z.b, q.uz('c')]); U.delete('+'); if (Math.abs(Math.abs(L.I(z)) / i - 1) > .02) return;
      const vetva = x => U.has(x.a) || U.has(x.b); if (!prudZnamy(L, i) || !(naPrvku(L, z) != null || druh(L, 'AM').some(vetva) || (m?.rezim == 'mA' && vetva(m)))) return m ? L.povedz('Zmeraj prúd vo vetve so záťažou, nie v tej, ktorá ho nastavuje.') : 0; // napätie na známej záťaži tiež stačí
      if (z.k == 'Z10000') { if (Math.abs(i / 1e-3 - 1) <= .05) { L.st.i = i; L.ciel(0, `Záťažou tečie ${mA(i)}. Vymeň ju za 1 kΩ. Koľko prúdu čakáš?`); } else L.povedz(`Tečie ${mA(i)}, potrebuješ 1 mA. Prúd nastavuje rezistor pri prvom tranzistore.`); } else if (L.ciele[0]) L.ciel(1, `So záťažou 1 kΩ tečie ${mA(i)}, teda len o ${cis((i / L.st.i - 1) * 100, 0)} % viac.`, 'hura');
    }
  },
  'L7': {
    lab: 7, nazov: 'Meranie: potlačenie súhlasného signálu', zdroj: { typ: 'dc', u: 12, dalsie: [{ a: '~1', u: L => L.par.u1 / 1e3 }, { a: '~2', u: L => L.par.u2 / 1e3 }, { a: '~4', u: -12 }] }, svorky: SV7, zasobnik: [], priprav: () => ({ r: {} }),
    par: [['u1', 'Vstup 1'], ['u2', 'Vstup 2']].map(([k, txt]) => ({ k, txt, jedn: 'mV', u: 0, min: -1000, max: 1000, kroky: [500, 10, 1] })), start: [...PAR, ...PAR_RC, ['R11000', 't20.3', 'b20.0']],
    uvod: 'K tejto téme kurz nemá vlastné cvičenie. Odmeraj napätie pravého kolektora (stĺpec 15) voči zemi a urči zosilnenie rozdielu, zosilnenie spoločného signálu a ich pomer CMRR.',
    ciele: ['Dva body s opačnými vstupmi, najviac ±10 mV', 'Dva body s rovnakými vstupmi, aspoň 1 V od seba', 'Protokol'],
    protokol: [{ txt: 'A_D = ΔU<sub>o</sub>/Δ(U1 − U2)', jedn: '', tol: .12, abs: true, spravne: L => L.st.ad }, { txt: 'A_CM = ΔU<sub>o</sub>/ΔU<sub>spoločné</sub>', jedn: '', tol: .12, abs: true, spravne: L => L.st.ac }, { txt: 'CMRR = A<sub>D</sub>/A<sub>CM</sub>', jedn: '', tol: .2, abs: true, spravne: L => L.st.ad && L.st.ac ? L.st.ad / L.st.ac : null }],
    panel: L => riadky(['Vstup 1 (mV)', 'Vstup 2 (mV)', 'U_o (V)'].map(OBR_SUB), Object.values(L.st.r).map(x => [cis(x.a, 0), cis(x.b, 0), cis(x.o)])),
    napoveda: ['Pre rozdiel nastav napríklad +10 a −10 mV, pre spoločný signál +500 a +500 mV.', 'A<sub>D</sub> = ΔU<sub>o</sub>/ΔU<sub>D</sub>, A<sub>CM</sub> = ΔU<sub>o</sub>/ΔU<sub>CM</sub>', 'Body: (+10; −10), (−10; +10), (+500; +500), (−500; −500). Rozdiel U<sub>D</sub> medzi prvými dvoma je 40 mV. A<sub>D</sub> vyjde asi 90, A<sub>CM</sub> asi 0,45.'],
    zaver: 'S rezistorom v emitoroch je CMRR len okolo 200, teda 46 dB. S prúdovým zdrojom z úlohy 7.2 by stúpol na tisíce.',
    skontroluj(L) {
      const o = uz(L, 't12'); if (medzi(L, uz(L, 't6'), '-') != null) return L.povedz('Toto je ľavý kolektor. Meraj na pravom, teda na stĺpci 15.'); if (medzi(L, o, '-') == null) return; const { u1: a, u2: b } = L.par; L.st.r[a + '|' + b] = { a, b, o: L.v.U(o) }; const R = Object.values(L.st.r), d = R.filter(x => x.a == -x.b && Math.abs(x.a) <= 10).sort((x, y) => x.a - y.a), s = R.filter(x => x.a == x.b).sort((x, y) => x.a - y.a);
      if (d.length > 1 && d.at(-1).a - d[0].a >= 5) { L.st.ad = Math.abs((d.at(-1).o - d[0].o) / (d.at(-1).a - d[0].a) / 2 * 1e3); L.ciel(0, 'Rozdielové body máš. Teraz nastav na oba vstupy rovnaké napätie.'); } if (s.length > 1 && s.at(-1).a - s[0].a >= 1000) { L.st.ac = Math.abs((s.at(-1).o - s[0].o) / (s.at(-1).a - s[0].a) * 1e3); L.ciel(1, 'Aj spoločné body máš. Doplň protokol.'); }
    }
  },
  'H7a': {
    hlbka: 7, nazov: 'Teplé zrkadlo', zdroj: { typ: 'dc', u: 12 }, zasobnik: ['w', 'R100', 'R220', 'R1000'], kus: (k, st, par, meno) => k == 'NPN' ? { va: 1000, is: meno == 'T2' ? 1.47e-14 : 1e-14 } : null, priprav: () => ({}),
    start: [['R11000', '+5', 't5.0'], ['AM', 't5.3', 't8.3'], ['w', 't8.4', 't9.4'], ['NPN', '!t8.2', null, 'T1'], ['w', 't9.3', 't15.3'], ['NPN', 't14.2', null, 'T2'], ['AM', 't20.3', 't16.3'], ['Z4700', '+20', 't20.0']],
    uvod: 'Pravý tranzistor je o 5 °C teplejší ako ľavý. Spoj oba emitory (stĺpce 10 a 14) s mínusom najprv drôtmi a porovnaj ampérmetre. Potom do oboch emitorov skús rezistory.',
    predpoved: ['O koľko sa budú prúdy líšiť pri rozdiele teplôt 5 °C?', ['Asi o 2 %', 'Asi o 10 %', 'Asi o 50 %'], 2],
    ciele: ['Chyba zrkadla s drôtmi v emitoroch, viac ako 40 %', 'Chyba najviac 5 % a úbytok na rezistore najviac 0,5 V'],
    panel: L => { const [a, b] = tranz(L).map(q => L.I(q)); return L.v && a > 1e-5 ? `<p>Prúd vpravo je o <b>${cis((b / a - 1) * 100, 1)} %</b> väčší ako vľavo.</p>` : '<p>Uzavri obvod emitorov na mínus a zapni zdroj.</p>'; },
    napoveda: ['Teplejší tranzistor potrebuje na rovnaký prúd menšie U<sub>BE</sub>, asi o 2 mV na stupeň.', 'Chyba s rezistorom ≈ ΔU<sub>BE</sub> / (U<sub>TB</sub> + I · R<sub>E</sub>)', 'Do oboch emitorov daj 220 Ω: chyba 4 %, úbytok 0,22 V. 100 Ω nestačí a 1 kΩ stojí 1 V.'],
    zaver: '10 mV rozdielu v U<sub>BE</sub> stačí na chybu 47 %, lebo závislosť je exponenciálna. Rezistory v emitoroch ju zmenia na takmer lineárnu. V integrovanom obvode ležia tranzistory tesne vedľa seba práve preto, aby mali rovnakú teplotu.',
    skontroluj(L) {
      const [a, b] = tranz(L), i = L.I(a), j = L.I(b); if (i < 1e-4 || j < 1e-4) return; const e = (j / i - 1) * 100, ue = Math.max(L.v.U(a.uz('e')), L.v.U(b.uz('e'))), R = druh(L, 'R').filter(p => !p.pevne);
      if (a.uz('e') == '-' && b.uz('e') == '-') return e > 40 && L.ciel(0, `Vľavo ${mA(i)}, vpravo ${mA(j)}. Päť stupňov spôsobilo chybu ${cis(e, 0)} %.`, 'och'); if (R.length < 2) return L.povedz('Rezistor patrí do oboch emitorov, inak nie sú vetvy rovnaké.');
      if (Math.abs(e) <= 5 && ue <= .5) L.ciel(1, `Chyba klesla na ${cis(e, 1)} % za cenu ${cis(ue * 1e3, 0)} mV.`, 'hura'); else L.povedz(ue > .5 ? `Chyba je ${cis(e, 1)} %, ale na rezistoroch sa stratí ${cis(ue, 1)} V. To je priveľa.` : `Chyba je ešte ${cis(e, 1)} %, treba najviac 5 %.`);
    }
  },
  'H7b': {
    hlbka: 7, nazov: 'Zosilňovač bez rezistora', zdroj: { typ: 'gen', u: 12, dalsie: [{ a: '~1', u: () => sin(1e-4, 1e3) }, { a: '~2', u: () => sin(-1e-4, 1e3) }, { a: '~4', u: -12 }], cas: () => ({ T: 2e-3, dt: 4e-6, okno: 2e-3 }) }, svorky: SV7, osc: { cas: 2e-4, zv: [.005, .005], ac: true }, start: [...PAR, ['IZ220', 't20.3', 'b20.0']], kus: izKus, priprav: () => ({}),
    zasobnik: ['w', { k: 'R10000', n: 2 }, { k: 'PNP', n: 2 }],
    uvod: 'Vstupný rozdiel má len 0,2 mV. Najprv daj do oboch kolektorov (stĺpce 6 a 12) rezistory 10 kΩ na + a pozri výstup na stĺpci 12. Potom ich nahraď prúdovým zrkadlom z tranzistorov PNP.',
    predpoved: ['Čím nahradiť kolektorový rezistor, aby bolo zosilnenie čo najväčšie, ale úbytok napätia malý?', ['Ešte väčším rezistorom', 'Prúdovým zdrojom, ktorý má veľký dynamický odpor', 'Drôtom'], 1],
    ciele: ['Zosilnenie s rezistormi 10 kΩ, výstup na osciloskope', 'Zosilnenie aspoň 1500 s prúdovým zrkadlom'],
    panel: L => L.st.x ? `<p>Zosilnenie rozdielu vstupov: <b>${zisk(L.st.x)}</b></p>` : '<p>Pripoj kanál na pravý kolektor, stĺpec 12.</p>',
    napoveda: ['Zosilnenie je strmosť krát odpor v kolektore. Čo má veľký odpor pre zmeny, no malý úbytok?', 'A = S · (r<sub>o1</sub> ‖ r<sub>o2</sub>), kde r<sub>o</sub> = 100 V / 0,5 mA = 200 kΩ', 'Emitory oboch PNP na +, bázy spolu a na kolektor stĺpca 6, kde je aj kolektor prvého PNP. Kolektor druhého PNP na stĺpec 12. Zmeň mierku kanála na 0,2 V.'],
    zaver: 'Zosilnenie stúpolo dvadsaťnásobne a zmizli veľké rezistory, ktoré by na čipe zaberali najviac miesta. Presne takto vyzerá vstup operačného zosilňovača, ktorý ťa čaká v ďalšej miestnosti.',
    skontroluj(L) {
      L.st.x = null; const o = uz(L, 't12'), n = tranz(L).filter(q => q.def.pnp).length, R = druh(L, 'R').filter(p => p.a == '+' || p.b == '+').length; if (!naKanali(L, 1, o) && !naKanali(L, 2, o)) return; const a = zlozka(L, o, 1e3)[0] / 2e-4; if (a < 5) return; L.st.x = a;
      if (!n && R == 2) L.ciel(0, `Zosilnenie je ${zisk(a)}. Väčší rezistor by pomohol, ale zobral by priveľa napätia.`); else if (n == 2 && a >= 1500) L.ciel(1, `Zosilnenie ${zisk(a)} z jediného stupňa.`, 'hura'); else if (n) L.povedz(`Zosilnenie je ${zisk(a)}. Tvoria tranzistory PNP naozaj zrkadlo?`);
    }
  },

  // ================= 8 operačné zosilňovače =================
  '8.1': {
    nazov: 'Podľa predlohy', zdroj: { typ: 'gen', u: 15, dalsie: OZ8(L => sin(L.par.a, 1e3)), cas: () => ({ T: 2e-3, dt: 2e-6, okno: 2e-3 }) }, svorky: SV8, osc: { cas: 2e-4, zv: [1, 2] }, par: [{ k: 'a', txt: 'Amplitúda vstupu', jedn: 'V', u: 1, min: .5, max: 5, krok: .5, rad: true }],
    zasobnik: ['w', { k: 'OZ', n: 1 }, 'R10000', 'R20000', 'R51000', 'R100000'], priprav: () => ({}), predloha: (L, t) => (L.ciele[0] ? -5 : -2) * L.par.a * Math.sin(6283.1853 * t),
    uvod: 'Postav invertujúci zosilňovač, ktorého výstup prekryje čiarkovanú predlohu na osciloskope. Najprv zosilnenie −2, potom −5. Kanál 2 patrí na výstup.',
    ciele: ['Výstup sa zhoduje s predlohou, zosilnenie −2', 'Výstup sa zhoduje s predlohou, zosilnenie −5', 'Orezaný výstup na osciloskope'], panel: () => PIN,
    napoveda: ['Neinvertujúci vstup patrí na zem. Druhý rezistor vedie z výstupu späť na invertujúci vstup.', 'A = −R2/R1, kde R1 je medzi signálom a vývodom 2, R2 medzi vývodmi 1 a 2.', 'Vývod 8 na +, vývod 4 na −15 V, vývod 3 na mínus (zem). R1 = 10 kΩ, R2 = 20 kΩ. Potom R1 = 20 kΩ a R2 = 100 kΩ. Orezanie: zvýš amplitúdu vstupu na 4 V.'],
    ucivo: { p: 'EPO 08, invertujúci zosilňovač', svg: () => OBR.oz('R1', 'R2'), html: '<p>Operačný zosilňovač drží oba vstupy na rovnakom napätí, kým má zápornú spätnú väzbu a výstup nie je na doraz. Vývod 2 je preto <b>virtuálna nula</b> a prúd z R1 musí celý tiecť cez R2.</p><p>Z toho vyplýva <b>A = −R2/R1</b>.</p>' },
    zaver: 'Operačný zosilňovač <b>nedá akékoľvek napätie</b>. Pri napájaní ±15 V sa výstup zastaví asi na ±13,5 V.',
    skontroluj(L) {
      const O = vystupOZ(L), n = O?.find(n => naKanali(L, 2, n)); if (!n) return O?.some(n => naKanali(L, 1, n)) ? L.povedz('Výstup je na kanáli 1. S predlohou sa porovnáva kanál 2.') : 0; const [, s] = zlozka(L, n, 1e3), A = s / L.par.a, [lo, hi] = rozkmit(L, n), orez = hi > 13.3 || lo < -13.3, ciel = L.ciele[0] ? -5 : -2;
      if (orez) { if (L.ciele[1] && hi > 13.3 && lo < -13.3 && Math.abs(A) > .5) return L.ciel(2, 'Výstup narazil na ±13,5 V, viac napájanie nedovolí.', 'hura'); return Math.abs(A) < .3 || Math.abs(hi - lo) < 1 ? L.povedz('Výstup je stále na doraz. Je spätná väzba z výstupu na vývod 2 a vývod 3 na zemi?', 'nevie') : L.povedz('Výstup je orezaný. Zmenši amplitúdu vstupu.'); }
      if (Math.abs(A / ciel - 1) <= .03) { L.ciele[0] ? L.ciel(1, 'Aj druhá predloha sedí. Teraz zvyšuj amplitúdu vstupu, kým sa výstup neoreže.') : L.ciel(0, 'Prvá predloha sedí. Predloha sa zmenila, teraz má zosilnenie −5.'); } else if (Math.abs(A) > .05) L.povedz(A > 0 ? `Zosilnenie je +${cis(A, 1)}, výstup nie je otočený. Predloha je opačná ako vstup.` : `Zosilnenie je ${cis(A, 1)}, predloha má ${ciel}.`.replace('-', '−'));
    }
  },
  '8.2': {
    nazov: 'Hanblivý senzor', zdroj: { typ: 'dc', u: 15, dalsie: OZ8(.1, 1e6) }, svorky: [{ n: '~1', txt: '−15 V' }, { n: '~2', txt: 'senzor 1 MΩ' }], zasobnik: ['w', { k: 'OZ', n: 1 }, 'R10000', 'R91000', 'R100000'],
    uvod: 'Senzor dáva 100 mV, ale má vnútorný odpor 1 MΩ. Najprv ho odmeraj multimetrom, potom postav zosilňovač, ktorý z neho spraví 1 V.',
    ciele: ['Napätie senzora odmerané priamo multimetrom', 'Výstup zosilňovača 0,95 až 1,1 V, odmerané'], panel: () => PIN,
    napoveda: ['Koľko prúdu smie zosilňovač zo senzora odobrať, aby jeho napätie nekleslo?', 'Invertujúci zosilňovač má vstupný odpor R1. Neinvertujúci takmer nekonečný a zosilnenie A = 1 + R2/R1.', 'Senzor priamo na vývod 3. Z vývodu 2 daj 10 kΩ na zem a 91 kΩ na vývod 1. A = 10,1.'],
    ucivo: { p: 'EPO 08, neinvertujúci zosilňovač', svg: () => OBR.oz('R1', 'R2', true), html: '<p>Signál ide priamo na neinvertujúci vstup, ktorý neodoberá prakticky žiadny prúd. Zosilnenie je <b>A = 1 + R2/R1</b>.</p><p>Aj multimeter s odporom 10 MΩ je pre zdroj s odporom 1 MΩ záťaž a ukáže o 9 % menej.</p>' },
    zaver: 'Invertujúci zosilňovač s R1 = 10 kΩ by senzor zaťažil a na výstupe by bola stotina voltu. <b>Vstupný odpor zosilňovača je rovnako dôležitý ako zosilnenie.</b>',
    skontroluj(L) {
      const s = uz(L, '~2'), m = medzi(L, s, '-'); if (m != null && m > .08) L.ciel(0, `Multimeter ukazuje ${cis(m * 1e3, 1)} mV, hoci senzor dáva 100 mV. Už 10 MΩ je preň citeľná záťaž.`);
      const n = vystupOZ(L)?.find(n => medzi(L, n, '-') != null); if (!n) return; const u = L.v.U(n); if (u >= .95 && u <= 1.1) L.ciel(1, `Na výstupe je ${cis(u)} V a senzor o zosilňovači ani nevie.`, 'hura'); else L.povedz(Math.abs(u) > 13 ? 'Výstup je na doraz. Skontroluj spätnú väzbu na vývod 2.' : Math.abs(u) < .05 ? `Na výstupe je len ${cis(u * 1e3, 1)} mV. Zosilňovač senzor zaťažuje, jeho napätie takmer zmizlo.` : `Na výstupe je ${cis(u)} V, treba 1 V.`, 'och');
    }
  },
  '8.3': {
    nazov: 'Väzba na druhú stranu', zdroj: { typ: 'gen', u: 15, dalsie: OZ8(() => t => 3 * Math.sin(628.3185 * t) + .2 * Math.sin(14451.33 * t + 3.3) + .15 * Math.sin(23247.79 * t + 5.9) + .15 * Math.sin(32044.25 * t + 6.1)), cas: () => ({ T: .015, dt: 5e-6, okno: .01 }) }, svorky: SV8, osc: { cas: 1e-3, zv: [2, 5] },
    zasobnik: ['w', { k: 'OZ', n: 1 }, 'R10000', 'R100000', 'R1000000'],
    uvod: 'Zo zašumeného sínusu treba spraviť čistý obdĺžnik. Signál priveď na vývod 2 a vývod 3 daj najprv na zem. Pozri si výstup, potom z výstupu na vývod 3 zaveď spätnú väzbu.',
    ciele: ['Bez spätnej väzby: výstup sa preklápa viac ako dvakrát za periódu', 'So spätnou väzbou: presne dve preklopenia za periódu'], panel: L => (L.st.n1 != null ? `<p>Preklopení výstupu za periódu: <b>${L.st.n1}</b></p>` : '') + PIN, priprav: () => ({}),
    napoveda: ['Šum prehodí výstup zakaždým, keď signál prekročí nulu. Čo keby sa hranica po preklopení posunula?', 'Hysterézia je ±13,5 V · R1/(R1 + R2). Má byť väčšia ako šum 0,5 V, no menšia ako signál 3 V.', '10 kΩ z vývodu 3 na zem a 100 kΩ z vývodu 3 na vývod 1. Hranice sú ±1,2 V.'],
    ucivo: { p: 'EPO 08, kladná spätná väzba', svg: () => OBR.graf([u => u < 1.23 ? 13.5 : -13.5, u => u < -1.23 ? 13.5 : -13.5], { x: [-4, 4], y: [-15, 15], osi: ['U_I (V)', 'U_O (V)'], popis: ['vstup rastie', 'vstup klesá'] }), html: '<p>S kladnou spätnou väzbou výstup vždy skončí na jednom z dorazov a zlaté pravidlá neplatia. Prahy preklopenia sú dva, ich vzdialenosť je <b>hysterézia</b>.</p>' },
    zaver: '<b>Zlaté pravidlá platia len pri zápornej spätnej väzbe.</b> S kladnou vznikne preklápací obvod, ktorý drobný šum ignoruje.',
    skontroluj(L) {
      const O = vystupOZ(L), n = O?.find(n => naKanali(L, 1, n) || naKanali(L, 2, n)); L.st.n1 = null; if (!n) return; const p = druh(L, 'oz')[0], i = O.indexOf(n) + 1, vb = p.uz('p' + i); let k = 0, z = Math.sign(L.v.u(n, 0)) || 1; for (let j = 1; j <= 4000; j++) { const u = L.v.u(n, L.v.T * j / 4000); if (Math.abs(u) > 5 && Math.sign(u) != z) { k++; z = -z; } } L.st.n1 = k;
      const vaz = vb != '-' && cesta(L, n, vb); if (!vaz) return k > 2 ? L.ciel(0, `Výstup sa preklopil ${k}-krát namiesto dvakrát. Pri nule ho prehadzuje šum.`, 'och') : k == 0 ? L.povedz('Výstup sa nepreklápa. Je signál na vývode 2 a vývod 3 na zemi?', 'nevie') : 0;
      if (k == 2) L.ciel(1, 'Čistý obdĺžnik, dve preklopenia za periódu.', 'hura'); else L.povedz(k > 2 ? `Ešte ${k} preklopení. Hysterézia je menšia ako šum.` : 'Výstup sa nepreklopí vôbec. Hysterézia je väčšia ako signál.');
    }
  },
  'L8a': {
    lab: 8, nazov: 'Cvičenie 09: prevodová charakteristika', zdroj: { typ: 'dc', u: 15, dalsie: OZ8(L => L.par.ui) }, svorky: SV8, par: [{ k: 'ui', txt: 'Vstupné napätie', jedn: 'V', u: 1, min: -12, max: 12, kroky: [2, 1, .1] }], zasobnik: ['w', { k: 'OZ', n: 1 }, 'R10000', 'R20000', 'R51000'], podpis: ohmy, priprav: () => ({ r: {} }),
    uvod: 'Postav invertujúci zosilňovač so zosilnením −2 a odmeraj jeho výstup pre rôzne vstupné napätia. Nájdi aj oblasť, kde prestane zosilňovať.',
    ciele: ['Tri body v lineárnej oblasti', 'Bod v nasýtení', 'Protokol'], protokol: [{ txt: 'Zosilnenie', jedn: '', tol: .03, spravne: L => L.st.A }, { txt: 'Najväčšie výstupné napätie', jedn: 'V', tol: .02, abs: true, spravne: L => L.st.um }],
    panel: L => riadky(['U_i (V)', 'U_o (V)'].map(OBR_SUB), Object.values(L.st.r).sort((a, b) => a.i - b.i).map(x => [cis(x.i, 1), cis(x.o)])) + PIN,
    napoveda: ['Výstup meraj medzi vývodom 1 a zemou.', 'A = ΔU<sub>o</sub>/ΔU<sub>i</sub>', 'R1 = 10 kΩ, R2 = 20 kΩ. Vstupy −4, 2 a 5 V sú lineárne, 8 V je už v nasýtení.'],
    zaver: 'Lineárna oblasť siaha len po ±6,75 V na vstupe. Za ňou sa výstup drží na ±13,5 V a zlaté pravidlá neplatia.',
    skontroluj(L) {
      const n = vystupOZ(L)?.find(n => medzi(L, n, '-') != null); if (!n) return; const i = L.par.ui, o = L.v.U(n); if (Math.abs(i) < .05) return; if (Math.abs(o) < 13.3 && Math.abs(o / i + 2) > .1) return L.povedz(`Zosilnenie je ${cis(o / i, 1)}, má byť −2.`); if (Math.abs(o) >= 13.3 && Math.abs(i) < 6.5) return L.povedz('Výstup je na doraz už pri malom vstupe. Skontroluj spätnú väzbu.', 'nevie');
      if (L._r != L.podpis) { L._r = L.podpis; L.st.r = {}; } L.st.r[i] = { i, o }; const R = Object.values(L.st.r), l = R.filter(x => Math.abs(x.o) < 13.3), s = R.filter(x => Math.abs(x.o) >= 13.3); if (l.length >= 3) { L.st.A = (l[2].o - l[0].o) / (l[2].i - l[0].i); L.ciel(0, 'Lineárna oblasť je odmeraná. Zvyšuj vstup, kým výstup prestane rásť.'); } if (s.length) { L.st.um = Math.abs(s[0].o); L.ciel(1, 'Toto je nasýtenie.'); }
    }
  },
  'L8b': {
    lab: 8, nazov: 'Cvičenie 10: frekvenčná charakteristika', zdroj: { typ: 'gen', u: 15, dalsie: OZ8(L => sin(.1, L.par.f * 1e3)), cas: L => { const P = 1 / (L.par.f * 1e3); return { T: Math.max(6 * P, 6e-5 + 2 * P), dt: Math.max(P / 200, 6e-5 / 3000), okno: 2 * P }; } }, svorky: SV8, osc: { cas: 2e-4, zv: [.05, 5] },
    par: [{ k: 'f', txt: 'Kmitočet generátora', jedn: 'kHz', u: 1, min: .1, max: 300, log: true, rad: true }], autoCas: L => .2 / (L.par.f * 1e3), zasobnik: ['w', { k: 'OZ', n: 1 }, 'R20000', 'R2200000'], priprav: () => ({}),
    uvod: 'Zosilňovač s rezistormi 20 kΩ a 2,2 MΩ má zosilnenie −110. Zisti, po aký kmitočet ho udrží. Vstup má amplitúdu 0,1 V, časovú mierku osciloskop nastavuje sám.',
    ciele: ['Výstup pri kmitočte do 1 kHz, vstup na kanáli 1 a výstup na kanáli 2', 'Kmitočet, pri ktorom výstup klesol na 7,8 V (7,5 až 8,1 V)', 'Protokol'],
    protokol: [{ txt: 'Zosilnenie pri nízkom kmitočte', jedn: '', tol: .05, abs: true, spravne: L => L.st.a }, { txt: 'Medzný kmitočet', jedn: 'kHz', tol: .1, spravne: L => L.st.f }, { txt: 'Súčin zosilnenia a medzného kmitočtu', jedn: 'MHz', tol: .12, spravne: L => L.st.a && L.st.f ? L.st.a * L.st.f / 1e3 : null }],
    panel: () => PIN, napoveda: ['Medzný kmitočet je tam, kde výstup klesne na 71 %.', 'f<sub>c</sub> ≈ f<sub>T</sub> / (1 + R2/R1)', 'Nízky kmitočet dá 11 V. 7,8 V bude pri 27 kHz. Súčin vyjde asi 3 MHz.'],
    zaver: 'Súčin zosilnenia a šírky pásma je pre daný operačný zosilňovač takmer stály. Desaťkrát väčšie zosilnenie znamená desaťkrát užšie pásmo.',
    skontroluj(L) { const n = vystupOZ(L)?.find(n => naKanali(L, 2, n)); if (!n || !naKanali(L, 1, uz(L, '~2'))) return; const a = zlozka(L, n, L.par.f * 1e3)[0], [lo, hi] = rozkmit(L, n); if (hi > 13.3 || lo < -13.3) return L.povedz('Výstup je na doraz, skontroluj spätnú väzbu.', 'nevie'); if (L.par.f <= 1 && a > 9 && a < 12) { L.st.a = a / .1; L.ciel(0, `Výstup má ${cis(a, 1)} V. Zvyšuj kmitočet, kým neklesne na 7,8 V.`); } else if (a >= 7.5 && a <= 8.1 && L.ciele[0]) { L.st.f = L.par.f; L.ciel(1, 'Toto je medzný kmitočet. Doplň protokol.'); } }
  },
  'H8a': {
    hlbka: 8, nazov: 'Prečo je zo sínusu trojuholník?', zdroj: { typ: 'gen', u: 15, dalsie: OZ8(L => sin(L.par.a, 5e5)), cas: () => ({ T: 16e-6, dt: 5e-9, okno: 4e-6 }) }, svorky: SV8, osc: { cas: 4e-7, zv: [2, 2] }, par: [{ k: 'a', txt: 'Amplitúda vstupu', jedn: 'V', u: 8, min: .5, max: 10, krok: .1, rad: true }],
    start: [['OZ', 'b10.0'], ['w', 't10.0', '+10'], ['w', 'b13.4', '~1.4'], ['w', '~2.2', 'b12.4'], ['w', 'b10.2', 'b11.2'], ['w', 'b10.1', 'b18.1'], ['Z10000', 'b18.3', 'b22.3'], ['w', 'b22.0', '-23']], zasobnik: [], priprav: () => ({}),
    uvod: 'Sledovač má zosilnenie presne 1, a predsa pri 500 kHz nedá na výstup to, čo má na vstupe. Kanál 1 daj na vstup (stĺpec 12 dole), kanál 2 na výstup (stĺpec 18 dole).',
    predpoved: ['Prečo sa z veľkého sínusu 500 kHz stane trojuholník?', ['Napájanie je príliš nízke', 'Výstup sa nevie meniť rýchlejšie než daný počet voltov za mikrosekundu', 'Zosilňovač má malú šírku pásma'], 1],
    ciele: ['Skreslený výstup na osciloskope', 'Najväčšia amplitúda, pri ktorej je výstup ešte neskreslený (±10 %)', 'Protokol'], protokol: [{ txt: 'Rýchlosť prebehu', jedn: 'V/µs', tol: .12, spravne: L => L.ciele[1] ? 13 : null }],
    napoveda: ['Kde sa sínus mení najrýchlejšie a od čoho to závisí?', 'Najväčšia strmosť sínusu je 2π · f · U. Nesmie prekročiť rýchlosť prebehu SR.', 'Hľadaj amplitúdu okolo 4 V. SR = 2π · 500 kHz · 4,1 V = 13 V/µs.'],
    zaver: 'Obmedzenie nie je v zosilnení ani v napájaní, ale v prúde, ktorým sa vnútri nabíja malý kondenzátor. Pri malej amplitúde ten istý obvod prenesie aj vyšší kmitočet.',
    skontroluj(L) {
      const n = uz(L, 'b18'); if (!naKanali(L, 1, uz(L, 'b12')) || !naKanali(L, 2, n)) return; const [lo, hi] = rozkmit(L, n), p = (hi - lo) / 2 / L.par.a, a = L.par.a;
      if (p < .85) { L.ciel(0, 'Výstup je trojuholník a je menší ako vstup. Zmenšuj amplitúdu, kým sa skreslenie nestratí.', 'och') || L.povedz('Výstup je stále skreslený.'); } else if (a >= 3.7 && a <= 4.25 && L.ciele[0]) L.ciel(1, `Pri ${cis(a, 1)} V je to tesne na hranici. Vypočítaj z toho rýchlosť prebehu.`); else if (a < 3.7) L.povedz('Výstup je čistý, no amplitúda môže byť ešte väčšia.'); else L.povedz('Ešte trochu skresľuje, porovnaj strmosť vstupu a výstupu.');
    }
  },
  'H8b': {
    hlbka: 8, nazov: 'Jedno percento', zdroj: { typ: 'gen', u: 15, dalsie: [{ a: '~1', u: -15 }, { a: '~2', u: () => t => Math.sin(314.15927 * t) - .005 * Math.sin(6283.1853 * t) }, { a: '~3', u: () => t => Math.sin(314.15927 * t) + .005 * Math.sin(6283.1853 * t) }], cas: () => ({ T: .02, dt: 1e-5, okno: .02 }) },
    svorky: [{ n: '~1', txt: '−15 V' }, { n: '~2', txt: 'signál −' }, { n: '~3', txt: 'signál +' }], osc: { cas: 2e-3, zv: [.1, .1] }, par: [{ k: 'tol', txt: 'Presnosť rezistorov', jedn: '%', u: 5, hodnoty: [5, 1, .1] }], zasobnik: [], priprav: () => ({}),
    kus: (k, st, par, meno) => { const z = { R1: -1, R2: 1, R3: 1, R4: -1 }[meno]; return z ? { r: kus(k).r * (1 + z * par.tol / 100) } : null; },
    start: [['OZ', 'b10.0'], ['w', 't10.0', '+10'], ['w', 'b13.4', '~1.4'], ['w', '~2.0', 'b7.4'], ['R10000', 'b7.1', 'b11.1', 'R1'], ['R100000', 'b11.2', 'b18.2', 'R2'], ['w', 'b10.4', 'b18.4'], ['w', '~3.4', 'b20.4'], ['R10000', 'b20.3', 'b12.3', 'R3'], ['R100000', 'b12.1', 'b24.1', 'R4'], ['w', 'b24.3', '-25']],
    uvod: 'Rozdielový zosilňovač má zosilniť rozdiel 10 mV desaťkrát a potlačiť brum 1 V, ktorý je na oboch vstupoch. Rezistory majú najhoršiu možnú odchýlku. Ktorú presnosť treba kúpiť, aby brum neprekročil 50 mV?',
    predpoved: ['Operačný zosilňovač je takmer dokonalý. Odkiaľ sa na výstupe berie brum?', ['Zo zlého napájania', 'Z nepresných pomerov rezistorov', 'Z malého vstupného odporu'], 1],
    ciele: ['Brum s rezistormi 5 % na osciloskope (stĺpec 18 dole)', 'Najlacnejšie rezistory s brumom do 50 mV'],
    panel: L => `<p>Cena štyroch rezistorov: <b>${{ 5: '0,04 €', 1: '0,12 €', .1: '2,40 €' }[L.par.tol]}</b>${L.st.x ? `. Na výstupe: signál <b>${cis(L.st.x[0] * 1e3, 0)} mV</b>, brum <b>${cis(L.st.x[1] * 1e3, 1)} mV</b>` : ''}</p>`,
    napoveda: ['Brum sa odčíta úplne len vtedy, keď sú pomery R2/R1 a R4/R3 rovnaké.', 'Najhorší prípad: A<sub>CM</sub> ≈ 4 · δ · A / (1 + A)', 'S 5 % je to 0,2, s 1 % 0,036 a s 0,1 % 0,0036. Pri brume 1 V stačí 1 %.'],
    zaver: 'O potlačení brumu nerozhoduje operačný zosilňovač, ale zhoda rezistorov. Preto sa vyrábajú prístrojové zosilňovače s rezistormi priamo na čipe. A preto sa nekupuje presnejšia súčiastka, než treba.',
    skontroluj(L) { const n = uz(L, 'b18'); L.st.x = null; if (!naKanali(L, 1, n) && !naKanali(L, 2, n)) return; const s = zlozka(L, n, 1e3)[0], b = zlozka(L, n, 50)[0], t = L.par.tol; L.st.x = [s, b]; if (t == 5) L.ciel(0, `Signál má ${cis(s * 1e3, 0)} mV, brum ${cis(b * 1e3, 0)} mV. Skús presnejšie rezistory.`, 'och'); else if (t == 1 && L.ciele[0]) L.ciel(1, `Brum klesol na ${cis(b * 1e3, 0)} mV a rezistory stoja len pár centov.`, 'hura'); else if (t == .1) L.povedz('Brum je zanedbateľný, no rezistory sú dvadsaťkrát drahšie. Treba to?'); }
  }
});
dopln();
MIESTNOSTI.push(...[4, 5, 6, 7, 8].map(m => ({ zaklad: [1, 2, 3].map(i => m + '.' + i), lab: m == 8 ? ['L8a', 'L8b'] : ['L' + m], hlbka: [`H${m}a`, `H${m}b`] })));
