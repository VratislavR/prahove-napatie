# Mapa podzemnej vody: zdroje

Stiahnuté 28. 12. 2026.

| Čo | Odkiaľ | Kde v repozitári |
|---|---|---|
| 34 máp a legendy | [služba Atlas_PV](https://ags.geology.sk/arcgis/rest/services/Atlasy/Atlas_PV/MapServer) | `img/voda/*.webp`, `VODA.mapy` |
| 16 359 vzoriek | tá istá služba, vrstva 65 | `VODA.vzorky` |
| Okresy a obce | [AdministrativneClenenie](https://ags.geology.sk/arcgis/rest/services/Geofond/AdministrativneClenenie/MapServer) | `img/voda/okresy.webp`, `VODA.okresy`, `VODA.obce` |
| Triedy tvrdosti | [Valovičová, ÚVZ SR, 2019](https://fns.uniba.sk/fileadmin/prif/envi/kge/LifeWater/PDF/Valovicova_W2019.pdf), s. 9 | `TRIEDY` v `js/mapa-vody.js` |

Pôvodné dielo: Rapant, S., Vrana, K., Bodiš, D.: Geochemický atlas Slovenska, časť I: Podzemné vody. 1996. [Textová časť](https://app.geology.sk/mapportal/img/pdf/atlasy/PV_text.pdf).

## Podmienky použitia

Obe služby uvádzajú: „Služba je verejnosti prístupná bezplatne. Využitie údajov sprístupnených službou predpokladá začlenenie ochranných znakov (copyright ŠGÚDŠ).“ Označenie © ŠGÚDŠ preto musí na mape ostať. Otvorenú licenciu (napríklad CC BY) služba neuvádza.

## Úpravy

- Súradnice S-JTSK (EPSG:5514) sú prepočítané na body obrázka 1732 × 832, jeden bod je 250 m. Ľavý horný roh je −595 000, −1 130 000.
- Okres vzorky je určený podľa polohy v hraniciach zjednodušených na 80 m, pri hranici sa môže líšiť.
- Tvrdosť v °dH je Ca + Mg × 5,6. Stĺpec °N zo služby sa nepoužíva, pri 1 771 vzorkách nesedí s Ca + Mg.
- Vynechané sú dátum odberu, meno odberateľa, prietok, teploty, dusitany a ďalšie stĺpce, ktoré nemajú v atlase mapu.
- Stupeň znečistenia má mapu, ale pri vzorke sa neukazuje: význam stĺpca v službe nie je opísaný.
