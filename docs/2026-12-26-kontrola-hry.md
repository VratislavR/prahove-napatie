# Kontrola hry: vyváženie a výkon

26. 12. 2026, verzia 9aae4ba. Postup podľa skillov `balance-check` a `perf-profile` z [Claude Code Game Studios](https://github.com/Donchitos/Claude-Code-Game-Studios) (licencia MIT).

## Vyváženie postupu: drobné výhrady

**Podklady:** pravidlá z [dizajnu](2026-12-25-miestnosti-1-3-dizajn.md), kapitoly 4 a 9, kód úloh a testov a všetky automatické testy, ktoré úlohy odohrajú.

| Čo | Zistenie | Stav |
|---|---|---|
| Uviaznutie | Každá úloha má tri nápovedy, tretia dáva konkrétny postup. Postup sa nedá zablokovať. | v poriadku |
| Hádanie odpovedí pri stole | Nesprávna voľba berie hviezdu, bez merania sa odpoveď neprijme. | v poriadku |
| Hádanie testu | Odznak náhodným klikaním vyjde asi raz zo 64 pokusov. | v poriadku |
| Nápoveda a potom odznova | Hráč si prečíta riešenie, začne odznova a má tri hviezdy. Dizajn to dovoľuje, úlohu musí naozaj postaviť. | zámer |
| **Odznak za test** | Pôvodne bolo treba 5 z 5. Kto vie 9 z 10 otázok, uspel by len v 59 % pokusov, pri 8 z 10 v 33 %. Neúspech znamená päť nových otázok. | opravené |
| **Miestnosť 2** | Úlohy 2.2 a 2.3 sa skladajú z opakovaného merania: šesť bodov a päť diód. Odhadom 90 klikov, miestnosť 1 asi 45. Príde to skoro, keď si hráč ešte len zvyká. | výhrada |
| **Úloha 9.1** | Najkratšie známe riešenie má 14 dielov a drôtov, ostatné merané základné úlohy najviac 10. Pomáha, že sa stavia na dva razy. | výhrada |
| Hviezdy | Ukazujú sa, ale nič neotvárajú. Titul Kremíkový majster závisí len od výskumných kútov. | na zváženie |

Šanca na odznak podľa toho, koľko otázok hráč vie:

| Vie | pôvodne, 5 z 5 | teraz, 4 z 5 |
|---|---|---|
| 7 z 10 | 17 % | 53 % |
| 8 z 10 | 33 % | 74 % |
| 9 z 10 | 59 % | 92 % |

**Neposúdené:** úlohy 7.2, 8.3, 11.2 a H9b, automatické testy ich neprechádzajú naraz až do konca. Ako dlho úlohy trvajú ľuďom, ukáže až skúška so študentmi.

**Zmenené 26. 12. 2026:** odznak za test sa uznáva od 4 správnych odpovedí z 5.

**Odporúčanie:** Úlohy 2.3 a 9.1 zatiaľ nemeniť a najprv ich sledovať pri skúške.

## Výkon: bez problémov

Projekt nemá stanovené medze výkonu, preto uvádzam len namerané hodnoty. Meral som na vývojovom počítači s 12 jadrami, nie na školskom ani na telefóne.

| Čo | Namerané |
|---|---|
| Najpomalší výpočet obvodu | 91 ms (úloha 3.2, prvé spustenie) |
| Prekreslenie stola | najviac 4 ms |
| Posuvník generátora v 6.1 | 20 ms na pohyb |
| Otvorenie úlohy | najviac 22 ms |
| Kreslenie budovy | 0,2 ms, najviac 1,8 ms na snímku |
| Pamäť | 9 MB |
| Veľkosť hry | 0,72 MB vrátane obrázkov |

Na počítači štyrikrát pomalšom by zapnutie zdroja v 3.2 trvalo asi 0,4 s, to je ešte prijateľné. Nič netreba zrýchľovať.
