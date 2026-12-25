# Prahové napätie: dizajn miestností 4 až 12 a úloh do hĺbky

Stav: schválené 25. 12. 2026. Postavených je všetkých 12 miestností vrátane úloh do hĺbky. Spoločné pravidlá (pohyb, pracovný stôl, meranie, hviezdy, medze zničenia) sú v [prvej časti](2026-12-25-miestnosti-1-3-dizajn.md).

## 1. Ako je hra rozdelená

| Vrstva | Kde | Povinná? | Odmena |
|---|---|---|---|
| **Základ** podľa prednášok EPO 01 až 12 | stôl, 3 úlohy v miestnosti (miestnosť 3 má 4) | áno, otvára ďalšiu miestnosť | hviezdy |
| Test | tabuľa | nie | odznak Test |
| Laboratórne cvičenie | prístroje | nie | odznak Laborant |
| **Do hĺbky** | výskumný kút, 2 úlohy v miestnosti | nie | odznak Výskumník |

**Výskumný kút** sa otvorí po splnení základu miestnosti. Úloha má vždy rovnaký postup: záhada z praxe, vlastná predpoveď, zapojenie a meranie, vysvetlenie prečo. Predpoveď sa nehodnotí, len sa na konci porovná s výsledkom. Kto splní obe úlohy vo všetkých 12 miestnostiach, získa titul „Kremíkový majster“.

## 2. Súčiastky a modely navyše

- **NPN a PNP:** β = 200, I_S = 10⁻¹⁴ A, Earlyho napätie 100 V. V úlohách s rozptylom β 100 až 300. Zničenie nad 600 mA alebo 0,6 W. Prúdový zosilňovací činiteľ sa kontroluje podľa skutočného I_C/I_B v modeli.
- **MOSFET obohacovací:** U_T = 2 V, I_D = K(U_GS − U_T)² v saturácii, K = 1 A/V². Zničenie nad 10 A, 2 W alebo |U_GS| 20 V.
- **MOSFET ochudobňovací:** I_DSS = 2 mA, U_P = −2 V, sklon výstupných charakteristík λ = 0,01 V⁻¹, zničenie nad 30 mA.
- **Operačný zosilňovač:** zisk 2·10⁵, medzný kmitočet f_T 3 MHz, rýchlosť prebehu 13 V/µs, výstup do ±13,5 V pri napájaní ±15 V.
- **Hradlá TTL** podľa úrovní z prednášky 09; hradlá CMOS sa počítajú z tranzistorov.
- **NE555, tyristor, triak, fotodióda, solárny článok, optrón:** jednoduchý model správania. Kde sa líši od skutočnosti, napíše to stránka „Ako presná je hra“.

**Napájanie.** Od miestnosti 4 má pole aj samostatnú zemniacu koľajnicu. Každá úloha má svoje zdroje vopred pripravené na svorkách a všetky okrem optrónu a striedavého zdroja majú spoločnú zem:

| Miestnosť | Zdroje |
|---|---|
| 4 | 4.2: 5 V a výstup 3,3 V; ostatné: dva regulovateľné zdroje 0 až 12 V |
| 5 | regulovateľný zdroj 0 až 20 V a zdroj pre hradlo −5 až +10 V |
| 6 | 10 V a generátor |
| 7 | ±12 V a generátor |
| 8 | ±15 V a generátor |
| 9 | 5 V alebo 3,3 V |
| 10 | 5 V, striedavých 24 V (plávajúci zdroj) |
| 11 a 12 | 5 V; 11.3 ±15 V; optrón dva oddelené zdroje 5 V |

**Prístroje.** Osciloskop a podľa potreby generátor (sínus, obdĺžnik) sú v úlohách 6.1, 6.2, 6.3, 7.2, 8.1, 8.3, 9.3, 10.2, 12.2, v cvičeniach a v úlohách do hĺbky, kde ide o časový priebeh. Prúd 1 A sa meria na rozsahu 10 A.

**Čo sa zapája a čo je pohľad.** Na nepájivom poli alebo na hotovej doske s meraním je všetko okrem týchto úloh, ktoré majú vlastnú interaktívnu scénu:

| Druh scény | Úlohy |
|---|---|
| pohľad dovnútra súčiastky | 4.1, 5.1, 11.1 (prvá časť), 12.1, latch-up |
| skladanie schémy z tranzistorov | 9.1, zložené hradlo |
| priebehy a výpočet s posuvníkmi | 9.2, 9.3, MOSFET alebo IGBT, varikap, Millerov schod, družica |
| výber pre zákazku | 10.3, 12.3 |

Značenie: `UTB` teplotné napätie, `UT` prah MOSFET, `Ut` prah diódy.

## 3. Miestnosť 4: Bipolárny tranzistor (EPO 04)

**4.1 Báza na mieru.** Pohľad dovnútra: hráč volí hrúbku bázy a pomer dotácie emitora a bázy, elektróny buď preletia, alebo rekombinujú. Splnené pri β aspoň 100 a správnom pomenovaní štyroch pracovných režimov.

| Hrúbka bázy | N_E/N_B = 10 | N_E/N_B = 100 |
|---|---|---|
| 0,5 µm | 56 | 343 |
| 1 µm | 26 | 120 |
| 5 µm | 3 | 7 |

Omyl: „tranzistor sú dve diódy s drôtom medzi nimi“.

**4.2 Tranzistor ako spínač.** Výstup s 3,3 V a najviac 1 mA má rozsvietiť LED (5 V, 220 Ω). Zásobník R_B: 1 kΩ, 10 kΩ, 100 kΩ, 1 MΩ. Splnené pri U_CE pod 0,2 V a prúde bázy do 1 mA.
1 kΩ berie 2,6 mA, priveľa; **10 kΩ 0,26 mA a LED svieti naplno (13 mA)**; 100 kΩ dá len 5 mA a tranzistor ostane v aktívnom režime.
Omyl: „v saturácii platí I_C = β·I_B“.

**4.3 Zmeraj β.** Dva zdroje, pracovný bod 1 mA / 5 V. Hráč odmeria I_B a I_C a určí β s odchýlkou do 10 %. Tranzistor má pri každom pokuse iné β.

**Cvičenie 05:** výstupné charakteristiky, dva pracovné body, h21 a h22.

**Do hĺbky**
- **Séria tisíc kusov.** Rovnaký obvod má fungovať s β 100 aj 300. S jedným rezistorom do bázy (390 kΩ) je I_C 2,4 až 7,2 mA; s deličom 30 kΩ / 6,8 kΩ a R_E 200 Ω 4,5 až 5,3 mA. Splnené pri rozdiele najviac 25 %.
- **Tranzistor naopak.** Čo sa stane po zámene emitora a kolektora? Hráč najprv odhadne, potom odmeria β v inverznom režime (model 4) a z úlohy 4.1 vysvetlí, prečo je také malé.

## 4. Miestnosť 5: Unipolárny tranzistor (EPO 05)

Pred prvým chytením tranzistora si hráč nasadí uzemňovací náramok; bez neho karikatúra vysvetlí prieraz hradla výbojom.

**5.1 Vytvor kanál.** Posuvníky U_GS a U_DS, pohľad do štruktúry. Hráč vytvorí kanál, zaškrtí ho a predpovie, čo spraví prúd. Omyl: „po zaškrtení prúd prestane tiecť“.

**5.2 Vedie aj bez napätia.** Ochudobňovací MOSFET pri U_GS = 0. Hráč nájde U_GS, pri ktorom klesne prúd na 10 µA: −1,86 V. Porovná ho s U_P = −2 V z modelu a pochopí, prečo je prah vecou dohody. Omyl: „U_GS = 0 znamená vypnutý“.

**5.3 Spínač pre motor.** Záťaž 11 Ω, ktorá pri 12 V odoberá asi 1 A, ovládanie 3,3, 5 alebo 10 V. Straty musia byť do 0,2 W.

| U_GS | R_DS(on) | Strata pri 1 A |
|---|---|---|
| 3,3 V | 0,47 Ω | 0,47 W |
| 5 V | 0,17 Ω | 0,17 W |
| 10 V | 0,06 Ω | 0,06 W |

Pri 3,3 V je tranzistor blízko zaškrtenia (viac ako 1,7 A nepustí), preto je odpor väčší, než dáva jednoduchý vzorec. Omyl: „nad U_T je tranzistor úplne zopnutý“.

**Cvičenie 06:** štyri body v okolí pracovného bodu ochudobňovacieho tranzistora, z nich g_m a r_o. Celé charakteristiky sa merajú v skutočnom laboratóriu.

**Do hĺbky**
- **Prúdový zdroj z dvoch súčiastok.** Ochudobňovací MOSFET a rezistor v emitore majú dať 0,9 až 1,15 mA pri 5 aj 20 V. **560 Ω dá 1,05 a 1,12 mA**, 220 Ω je priveľa a 1,2 kΩ primálo prúdu. Samotný rezistor by pri rovnakej zmene napätia zmenil prúd štvornásobne.
- **Ochrana proti prepólovaniu.** Porovnať diódu a P-MOSFET pri 1 A: dióda stratí asi 0,8 W, MOSFET (0,05 Ω) 0,05 W. Hráč musí nájsť správnu orientáciu vrátane parazitnej diódy.

## 5. Miestnosť 6: Zapojenia s tranzistormi (EPO 06)

Základný obvod: U_CC 10 V, R1 30 kΩ, R2 6,8 kΩ, R_C 1 kΩ, R_E 200 Ω, záťaž 10 kΩ.

**6.1 Pokojový bod.** Ťahaním R2 posúvať bod po zaťažovacej priamke, kým sa sínus na výstupe neoreže zhora ani zdola. Správny obvod má I_C 5,0 mA a U_CE 4,0 V. Omyl: „väčší prúd znamená lepší zosilňovač“.

**6.2 Kam zmizlo zosilnenie?** S kondenzátorom C_E je zosilnenie −169, bez neho −4,4. Hráč zmeria oboje na osciloskope pri vstupe 1 kHz, 5 mV a vysvetlí úlohu C_E.

**6.3 Servis.** Tri zosilňovače, tri poruchy: prerušený R2 (saturácia, U_CE takmer 0), prerušený R1 (zatvorený, U_CE = 10 V), odpojený C_E (jednosmerne v poriadku, malý zisk). Hráč určí poruchu len meraním, najviac šiestimi meraniami.

**Cvičenie 07:** celý návrh zosilňovača podľa postupu z návodu vrátane zaokrúhlenia do radu E24 a kontroly odchýlky I_B.

**Do hĺbky**
- **Presne 45-krát.** Rozdeliť R_E tak, aby zosilnenie bolo 40 až 50 a menej záviselo od tranzistora. Neblokovaných 10 Ω dá 60, **15 Ω dá 45**, 22 Ω dá 34. Hráč porovná skreslenie pred úpravou a po nej.
- **Reproduktor to nezvládne.** Záťaž 100 Ω priamo na kolektore zníži zosilnenie zo 169 na 18. Hráč pridá emitorový sledovač a zosilnenie vráti aspoň na 120.

## 6. Miestnosť 7: Diferenčný zosilňovač (EPO 07)

**7.1 Hojdačka prúdu.** Hráč mení rozdiel vstupných napätí a sleduje, ako sa prúd prelieva: 0 mV 50 %, 26 mV 73 %, 103 mV 98 %. Nájde oblasť, kde je zosilnenie ešte takmer lineárne.

**7.2 Signál v brume.** Užitočný rozdiel 10 mV, spoločné rušenie 1 V, 50 Hz, napájanie ±12 V, R_C 10 kΩ. Signál na výstupe je asi 0,97 V. Splnené, keď je aspoň 50-krát väčší ako brum. Prúdový zdroj dostane hráč ako hotový blok s nastaviteľným R_E; jeho vnútro postaví v 7.3.

| V spoločnom emitore | Brum | Signál / brum |
|---|---|---|
| rezistor 11 kΩ | 0,45 V | 2 |
| prúdový zdroj bez R_E | 50 mV | 19 |
| prúdový zdroj, R_E 100 Ω | asi 10 mV | asi 90 |
| prúdový zdroj, R_E 220 Ω | asi 5 mV | asi 170 |

 Omyl: „diferenčný zosilňovač zosilňuje každé vstupné napätie“.

**7.3 Prúdové zrkadlo.** Nastaviť 1 mA (±5 %) do záťaže 10 kΩ pri 12 V: 11 kΩ dá 1,03 mA. Potom záťaž zmenšiť až na 1 kΩ: prúd stúpne len na 1,13 mA, hoci sa záťaž zmenila desaťnásobne. Hráč z toho určí vplyv Earlyho javu.

**Meranie navyše** (k tejto téme kurz nemá cvičenie): prevodová charakteristika a výpočet CMRR = A_D/A_CM.

**Do hĺbky**
- **Teplé zrkadlo.** Jeden tranzistor je o 5 K teplejší a prúdy sa líšia o 47 %. Rezistory 220 Ω v emitoroch znížia chybu na 4 %, 1 kΩ na 1 %. Hráč nájde kompromis medzi presnosťou a stratou napätia.
- **Zosilňovač bez rezistora.** Nahradiť kolektorový rezistor prúdovým zrkadlom: zosilnenie stúpne z 97 na približne 1900. Vysvetlenie vedie k vnútru operačného zosilňovača, teda do ďalšej miestnosti.

## 7. Miestnosť 8: Operačné zosilňovače (EPO 08)

**8.1 Podľa predlohy.** Zvoliť R1 a R2 invertujúceho zosilňovača tak, aby sa priebeh zhodoval s predlohou (A = −2, potom −5). Pri veľkom vstupe výstup narazí na ±13,5 V. Omyl: „operačný zosilňovač dá akékoľvek napätie“.

**8.2 Hanblivý senzor.** Senzor 100 mV s vnútorným odporom 1 MΩ, na výstupe má byť 1 V. Invertujúci zosilňovač 10 kΩ / 100 kΩ ho zaťaží a dá len 0,01 V, neinvertujúci so ziskom 10 dá 1 V.

**8.3 Väzba na druhú stranu.** Zašumený signál (±0,5 V) preklápa komparátor. Hráč pridá kladnú spätnú väzbu: s 10 kΩ / 1 MΩ je hysterézia ±0,13 V a málo, s **10 kΩ / 100 kΩ ±1,2 V** a stačí, s 10 kΩ / 10 kΩ ±6,8 V a signál 3 V už nepreklopí. Omyl: „zlaté pravidlá platia vždy“.

**Cvičenia 09 a 10:** prevodová charakteristika pre zisk −2 vrátane nasýtenia; frekvenčná charakteristika pri zisku −110, f_c približne 27 kHz.

**Do hĺbky**
- **Prečo je zo sínusu trojuholník?** Nájsť najväčšiu neskreslenú amplitúdu pri 500 kHz: U = SR/(2πf) = 4,1 V. Hráč rozlíši obmedzenie rýchlosťou prebehu od obmedzenia šírkou pásma.
- **Jedno percento.** Rozdielový zosilňovač so ziskom 10 a rušením 1 V. S rezistormi 5 % môže ostať až 200 mV brumu, s 1 % 36 mV, s 0,1 % 3,6 mV. Hráč zvolí najlacnejšie rezistory, ktoré splnia limit 50 mV.

## 8. Miestnosť 9: Číslicové obvody (EPO 09)

**9.1 Postav hradlo.** Zo štyroch tranzistorov NMOS a PMOS poskladať invertor, potom NAND. Hra prejde pravdivostnú tabuľku a ukáže skrat napájania alebo plávajúci výstup. Omyl: „PMOS spína rovnako ako NMOS“.

**9.2 Šum na linke.** Reťaz hradiel so šumom. TTL má zaručenú rezervu 0,4 V. Hráč zistí najväčší šum, ktorý linka znesie, a pre silnejšie rušenie zvolí CMOS 5 V. Omyl: „logická 1 je presne 5 V“.

**9.3 Koľko stojí jeden prepínaný signál?** Znížiť príkon výstupu s 50 pF pri 10 MHz pod 6 mW. Pri 5 V je 12,5 mW, pri 3,3 V 5,4 mW. Alternatívou je nižší kmitočet. Vzťah P = C·U²·f.

**Cvičenie 11:** prevodová charakteristika hradla 7400, prúdová špička pri prepínaní, šumová rezerva a logický zisk 10.

**Do hĺbky**
- **Šesť tranzistorov namiesto desiatich.** Funkciu Y = NOT(A·B + C) postaviť ako jedno zložené hradlo CMOS so 6 tranzistormi. Zo samostatných hradiel NAND, invertora a podobne ich treba 10 alebo viac.
- **Hodiny z ničoho.** Kruhový oscilátor z nepárneho počtu invertorov s oneskorením 10 ns: 3 dajú 16,7 MHz, **5 dá 10 MHz**, 7 dá 7,1 MHz. Hráč vysvetlí, prečo párny počet nekmitá.

## 9. Miestnosť 10: Tyristor a triak (EPO 10)

Pracuje sa s bezpečným striedavým napätím 24 V. Sieť 230 V sa v hre nezapája.

**10.1 Tyristor z dvoch tranzistorov.** Zo súčiastok PNP a NPN postaviť spínač s pamäťou, zopnúť ho krátkym impulzom a potom vypnúť. Splnené po zopnutí aj vypnutí prerušením prúdu. Omyl: „tyristor vypnem odpojením hradla“.

**10.2 Stmievač.** Nastaviť uhol zopnutia tak, aby odporová záťaž dostala 75, 50 a 25 % výkonu: 66°, 90° a 114° (±3°). Prekvapenie: závislosť nie je priamková.

**10.3 Vyber správny spínač.** Štyri zákazky (nabíjačka pri 100 kHz, pohon 600 V / 50 A pri 10 kHz, stmievač, usmerňovač pre veľký prúd) a štyri prvky: MOSFET, IGBT, triak, tyristor. Hráč výber zdôvodní napätím, prúdom alebo kmitočtom.

**Meranie navyše:** prídržný prúd tyristora.

**Do hĺbky**
- **MOSFET alebo IGBT?** MOSFET 0,22 Ω, IGBT s úbytkom 2 V. Pri 5 A stráca MOSFET 5,5 W a IGBT 10 W; pri 20 A 88 W a 40 W. Hráč nájde prúd, pri ktorom sú straty rovnaké: 9,1 A.
- **Čip, ktorý sa sám skratoval.** Tyristorový efekt (latch-up) v CMOS invertore: na priereze nájsť oba parazitné tranzistory, vyvolať zopnutie a potom mu zabrániť zmenšením odporu jamy a substrátu.

## 10. Miestnosť 11: Optoelektronika (EPO 11)

**11.1 Farba z kryštálu.** Zvoliť šírku zakázaného pásma a sledovať farbu: 1,97 eV červená, 2,34 eV zelená, 2,67 eV modrá. Potom k trom LED pri 5 V zvoliť rezistor pre prúd 8 až 15 mA zo zásobníka 82, 150, 220, 330 a 680 Ω. Úbytky sú 2,0, 2,2 a 3,1 V, vyhovuje **220 Ω pre všetky tri, pre červenú aj zelenú aj 330 Ω, pre modrú aj 150 Ω**. Omyl: „farbu robí plast“.

**11.2 Vyžmýkaj slnko.** Solárny článok (30 mA, naprázdno 0,62 V) a voliteľná záťaž. Najviac výkonu dá asi 19 Ω: 15,6 mW. Splnené nad 95 %: vyhovie 18 aj 22 Ω, nie 47 Ω (7,9 mW). Omyl: „najväčší výkon je pri najväčšom napätí“.

**11.3 Meranie svetla.** Fotodióda dáva 1 µA, výstup má byť 1 V. Hráč ju pripojí k operačnému zosilňovaču s rezistorom 1 MΩ v spätnej väzbe a skúsi, čo sa stane pri 20-krát silnejšom svetle.

**Meranie navyše:** voltampérová charakteristika fotodiódy v troch kvadrantoch.

**Do hĺbky**
- **Dve zeme.** Preniesť číslicový signál cez optrón medzi obvodmi s rozdielnou zemou. Prenosový pomer 50 % dá najviac 4 mA. Rezistor 330 Ω je primalý (výstup neklesne), 47 kΩ pomalý (47 µs), vyhovie 4,7 kΩ. Signál má 10 kHz.
- **Rádio bez gombíka.** Varikap v rezonančnom obvode so 100 µH: 120 pF 1,45 MHz, 60 pF 2,05 MHz, 30 pF 2,91 MHz. Hráč ladí napätím a zistí, prečo treba pre dvojnásobný kmitočet štvrtinovú kapacitu.

## 11. Miestnosť 12: Špeciálne tranzistory a 555 (EPO 12)

**12.1 Poskladaj HEMT.** Vrstvy GaN, AlN a AlGaN položiť v správnom poradí, aby vznikol dvojrozmerný elektrónový plyn. Potom porovnať pohyblivosť s kanálom plným prímesí. Omyl: „viac prímesí v kanáli znamená rýchlejší tranzistor“.

**12.2 Blikač s 555.** 5 V, R1 1 kΩ, R2 10 kΩ, kondenzátor zo zásobníka 1,5, 10, 47, 100 µF. Cieľ je 1 až 2 Hz: **47 µF dá 1,46 Hz**, 10 µF 6,9 Hz, 100 µF 0,69 Hz. Hráč na osciloskope odčíta medze 1,67 a 3,33 V.

**12.3 Výber tranzistora.** Štyri zákazky (zosilňovač 30 GHz, rýchla nabíjačka, výkonový zosilňovač do telefónu, menič elektromobilu 800 V) a prvky HEMT na InP alebo GaAs, výkonový GaN, HBT a SiC MOSFET.

**Cvičenie 12:** kmitočet a strieda pre tri kondenzátory, dvojfarebný blikač.

**Do hĺbky**
- **Presná polovica.** Strieda 555 v základnom zapojení je vždy viac ako 50 %. Hráč pridá diódu paralelne k R2 a skúsi R1 = R2 = 10 kΩ. Prekvapenie: strieda je 58 %, lebo úbytok na dióde spomalí nabíjanie. Cieľ 50 ±3 % dosiahne s R1 = 7,5 kΩ.
- **Millerov schod.** Pri 400 V, 5 A a 100 kHz rozhoduje o stratách prúd budiča. Pre náboj 20 nC: 0,2 A dá prechod 100 ns, 1 A 20 ns, 2 A 10 ns. Hráč nájde na osciloskope vodorovný úsek napätia hradla a určí z neho náboj.

## 12. Úlohy do hĺbky pre miestnosti 1 až 3

**Miestnosť 1**
- **Sonda, ktorá klame.** Sonda 10 : 1 (9 MΩ) na osciloskope s 1 MΩ a 20 pF skresľuje obdĺžnik. Hráč doladí kondenzátor sondy na 2,2 pF.
- **Družica nesmie zlyhať.** Každý diel má pravdepodobnosť poruchy 0,1. Dva v sérii fungujú na 81 %, dva paralelne na 99 %. S obmedzeným rozpočtom dielov treba dosiahnuť 98 %.

**Miestnosť 2**
- **Teplomer z obyčajnej diódy.** Rozdiel napätí pri 1 a 0,1 mA je 54,2 mV pri 0 °C, 59,5 mV pri 27 °C a 66,1 mV pri 60 °C. Hráč z neho určí neznámu teplotu a zistí, že I_S vôbec nepotrebuje.
- **Skrytý odpor.** Z napätí pri 1 a 100 mA (0,656 a 0,874 V) určiť sériový odpor diódy 1 Ω tak ako v cvičení 03. Na túto úlohu má dióda v modeli sériový odpor a zásobník obsahuje aj 100 Ω.

**Miestnosť 3**
- **Relé sa bráni.** Vypnutie cievky 100 mA bez ochrannej diódy: na odpore 10 kΩ by vzniklo 1000 V a tranzistor sa zničí. Hráč pridá nulovú diódu správnym smerom a odmeria, že relé potom vypína pomalšie.
- **Dvojnásobok z ničoho.** Z dvoch diód a dvoch kondenzátorov postaviť zdvojovač: z amplitúdy 10 V vznikne naprázdno asi 18,8 V. So záťažou 1 kΩ a kondenzátormi 100 µF klesne stredná hodnota asi na 14,5 V so zvlnením 2,4 V a hráč vysvetlí prečo.

## 13. Postup stavby

Celá hra má 37 základných úloh, 24 úloh do hĺbky, 12 testov a 12 laboratórnych staníc. Stavia sa po častiach, každá sa dá hneď hrať:

1. Budova, pohyb, pracovný stôl, prístroje a miestnosti 1 až 3 s hĺbkou.
2. Miestnosti 4 až 8: tranzistory a operačné zosilňovače.
3. Miestnosti 9 až 12: číslicové obvody, výkonové prvky, svetlo, špeciálne tranzistory.

Po každej časti prebehnú automatické testy všetkých hodnôt z dizajnu a autor môže hru vyskúšať.
