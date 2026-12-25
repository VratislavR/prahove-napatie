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

Hudba nie je nahrávka, tóny počíta prehliadač (`js/hudba.js`) a melódiu vyberá 16-bitový posuvný register so spätnou väzbou. Vypína sa tlačidlom **Hudba**, voľba sa zapamätá.

## Testy

```
node --test test/
```

Testy hrajú všetky úlohy pri stole ako študent a overujú hodnoty z dizajnu.

## Dokumenty

- [Spoločné pravidlá a miestnosti 1 až 3](docs/2026-12-25-miestnosti-1-3-dizajn.md)
- [Miestnosti 4 až 12 a úlohy do hĺbky](docs/2026-12-25-miestnosti-4-12-a-hlbka-dizajn.md)
- [Miesta v podkladoch na kontrolu](docs/chyby-v-podkladoch.md)
- `navrhy/`: pôvodné skice

© 2026 Ing. Vratislav Režo, PhD. Všetky práva vyhradené.
