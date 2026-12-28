// Mapa podzemnej vody: výber mapy, najbližšia vzorka a hľadanie obce
const PRVY = 6; // stĺpec vzorky, v ktorom sa začínajú hodnoty máp
const TRIEDY = [[.7, 'veľmi mäkká'], [1.25, 'mäkká'], [2.51, 'stredne tvrdá'], [3.76, 'tvrdá'], [1 / 0, 'veľmi tvrdá']]; // ÚVZ SR
const trieda = t => TRIEDY.find(([h], i) => i ? t <= h : t < h)[1];
const najblizsia = (x, y) => VODA.vzorky.reduce((n, v) => { const d = Math.hypot(v[0] - x, v[1] - y); return d < n.d ? { v, d } : n; }, { d: 1 / 0 });
const bezDlznov = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const popisObce = ([n, o]) => `${n} (${VODA.okresy[o]})`;
const najdiObec = s => { const h = bezDlznov(s), k = f => VODA.obce.find(o => f(bezDlznov(popisObce(o)))); return h ? k(p => p == h) || k(p => p.startsWith(h + ' (')) || k(p => p.startsWith(h)) : undefined; };
const median = a => { a.sort((x, y) => x - y); const i = a.length >> 1; return a.length % 2 ? a[i] : (a[i - 1] + a[i]) / 2; };
if (typeof document != 'undefined') {
  const $ = id => document.getElementById(id), cislo = (x, n = 3) => x.toLocaleString('sk', { maximumFractionDigits: n });
  const prvok = (t, text) => { const e = document.createElement(t); e.textContent = text; return e; };
  let sirka = 1, posledna = null;
  const mapa = () => VODA.mapy[$('vyber').selectedIndex];
  const riadok = (n, h) => { const r = document.createElement('tr'), th = prvok('th', n); th.scope = 'row'; r.append(th, prvok('td', h)); return r; };
  const tabulka = r => { const t = document.createElement('table'); t.append(...r); return t; };
  const kresli = () => {
    const m = mapa(); $('vrstva').setAttribute('href', `img/voda/${m.id}.webp`); $('vody').setAttribute('aria-label', `Mapa Slovenska: ${m.n}`);
    $('lnadpis').textContent = m.n + (m.j ? ` [${m.j}]` : '');
    $('legenda').replaceChildren(...m.leg.map(([t, o]) => { const li = document.createElement('li'), i = new Image(); i.src = 'data:image/png;base64,' + o; i.alt = ''; li.append(i, t); return li; }));
    if (posledna) ukaz(...posledna);
  };
  const ukaz = (x, y, obec) => {
    posledna = [x, y, obec]; const { v, d } = najblizsia(x, y), [vx, vy, o, miesto, zdroj, vod] = v, hod = VODA.mapy.map((m, i) => [m, v[PRVY + i]]).filter(h => h[1] != null);
    const tv = v[PRVY], r = ([m, h]) => riadok(m.n, `${cislo(h)} ${m.j}`), i = VODA.mapy.indexOf(mapa());
    const okr = VODA.vzorky.filter(w => w[2] == o).map(w => w[PRVY]), det = document.createElement('details');
    det.open = !!$('rozbor').querySelector('details')?.open; det.append(prvok('summary', 'Celý rozbor'), tabulka(hod.map(r)));
    $('rozbor').replaceChildren(prvok('h2', obec ? `Najbližšia vzorka: ${obec}` : 'Najbližšia vzorka'), prvok('p', `${miesto}. Okres ${VODA.okresy[o]}, ${zdroj}, ${cislo(d * VODA.mierka, 1)} km od zvoleného miesta.`),
      tabulka([riadok('Tvrdosť', `${cislo(tv, 2)} mmol/l = ${cislo(tv * 5.6, 1)} °dH`), riadok('Hodnotenie', trieda(tv)), riadok('Vodivosť', `${cislo(vod)} µS/cm`), ...(i > 0 && hod.some(h => h[0] == mapa()) ? [r([mapa(), v[PRVY + i]])] : [])]),
      prvok('p', `Stredná hodnota (medián) tvrdosti v okrese ${VODA.okresy[o]}: ${cislo(median(okr), 2)} mmol/l, počet vzoriek: ${okr.length}.`), det);
    $('bod').setAttribute('cx', vx); $('bod').setAttribute('cy', vy); $('bod').removeAttribute('hidden');
  };
  const zvacsi = k => { const r = $('ram'), sx = (r.scrollLeft + r.clientWidth / 2) / r.scrollWidth, sy = (r.scrollTop + r.clientHeight / 2) / r.scrollHeight; sirka = Math.min(8, Math.max(1, sirka * k)); $('vody').style.width = sirka * 100 + '%'; r.scrollLeft = sx * r.scrollWidth - r.clientWidth / 2; r.scrollTop = sy * r.scrollHeight - r.clientHeight / 2; $('mensie').disabled = sirka == 1; $('vacsie').disabled = sirka == 8; };
  $('vyber').append(...VODA.mapy.map(m => new Option(m.n))); $('vyber').onchange = kresli;
  $('obce').append(...VODA.obce.map(o => new Option('', popisObce(o))));
  $('mesta').innerHTML = ['Bratislava - Staré Mesto', 'Trnava', 'Trenčín', 'Nitra', 'Žilina', 'Banská Bystrica', 'Prešov', 'Košice - Staré Mesto'].map(n => VODA.obce.find(o => o[0] == n)).filter(Boolean).map(([n, , x, y]) => `<text x="${x}" y="${y}">${n.replace(/^(Bratislava|Košice).*/, '$1')}</text>`).join('');
  $('vody').onclick = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform($('vody').getScreenCTM().inverse()); ukaz(p.x, p.y); };
  $('obec').oninput = () => $('obec').setCustomValidity('');
  $('hladaj').onsubmit = e => { e.preventDefault(); const o = najdiObec($('obec').value); if (!o) { $('obec').setCustomValidity('Takú obec v zozname nemám. Skús jej celý názov.'); return $('obec').reportValidity(); } $('obec').value = popisObce(o); ukaz(o[2], o[3], popisObce(o)); const r = $('ram'); r.scrollTo(o[2] / 1732 * r.scrollWidth - r.clientWidth / 2, o[3] / 832 * r.scrollHeight - r.clientHeight / 2); };
  $('mensie').onclick = () => zvacsi(.5); $('vacsie').onclick = () => zvacsi(2); zvacsi(1); kresli();
}
