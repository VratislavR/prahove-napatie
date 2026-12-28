# Prahové napätie

Vzdelávacia hra k predmetu Elektronické prvky a obvody (EPO/EPON). Hráč chodí po hexagónových laboratóriách, zapája obvody na nepájivom poli a meria ich multimetrom a osciloskopom.

**Autor:** Ing. Vratislav Režo, PhD.

## Spustenie

Otvor `index.html` v prehliadači (Edge, Chrome, Firefox), priečinky `js` a `img` musia ostať vedľa neho. Nič netreba inštalovať. Písmo sa načíta z Google Fonts, bez internetu sa použije systémové.

Pre učiteľa: `index.html?vsetko` otvorí všetky hotové miestnosti.

## Čo je hotové

Všetkých 12 miestností: 37 základných úloh, 24 úloh do hĺbky, 15 laboratórnych cvičení a testy zo 181 otázok.

## Tutoriál a hudba

Pri prvom spustení hráča prevedie tutoriál: prejde do laboratória 1, zapojí LED a odmeria na nej napätie. Dá sa preskočiť a kedykoľvek znova spustiť tlačidlom **Ako hrať**.

Pri prvej úlohe každého druhu (zapájanie, osciloskop, protokol, pokus bez zapájania, výskumný kút a ďalšie) postavička v oknách vysvetlí, čo je na stole a ako sa to používa. Okná k úlohe znova otvorí tlačidlo **Ako na to**, ich texty sú v `js/sprievod.js`.

Celá úloha sa zmestí na jednu obrazovku bez skrolovania. Na počítači sa záložkami prepína prístroj a protokol, na telefóne všetky časti stola.

Hudba nie je nahrávka, tóny počíta prehliadač (`js/hudba.js`) a melódiu vyberá 16-bitový posuvný register so spätnou väzbou. Vypína sa tlačidlom **Hudba**, voľba sa zapamätá.

## Mapy Slovenska

Tlačidlo **Mapy Slovenska** otvorí tri stránky. Všetky dáta sú v repozitári, fungujú aj bez internetu.

- `mapa.html`, podzemná voda: 34 máp z Geochemického atlasu Slovenska (tvrdosť, mineralizácia, dusičnany, kovy a ďalšie), hľadanie obce a rozbor najbližšej zo 16 359 vzoriek. Údaje sú © ŠGÚDŠ, [pôvod a úpravy](docs/mapa-vody-zdroje.md).
- `mapa-kriminalita.html`: päť máp ministerstva vnútra za rok 2025 a počty podľa krajov.
- `mapa-poruchy.html`: neplánované prerušenia elektriny podľa distribučiek 2020 až 2025 a miesta, ktoré distribučky označili za najporuchovejšie. [Pôvod oboch máp](docs/mapy-kriminalita-poruchy-zdroje.md).

## Testy

```
node --test test/
```

Testy hrajú všetky úlohy pri stole ako študent a overujú hodnoty z dizajnu.

## Dokumenty

- [Spoločné pravidlá a miestnosti 1 až 3](docs/2026-12-25-miestnosti-1-3-dizajn.md)
- [Miestnosti 4 až 12 a úlohy do hĺbky](docs/2026-12-25-miestnosti-4-12-a-hlbka-dizajn.md)
- [Opravy k podkladom](docs/chyby-v-podkladoch.md)
- [Kontrola vyváženia a výkonu](docs/2026-12-26-kontrola-hry.md)
- [Hárok na skúšku so študentmi](docs/skuska-so-studentmi.md)
- `navrhy/`: pôvodné skice

© 2026 Ing. Vratislav Režo, PhD. Všetky práva vyhradené.
