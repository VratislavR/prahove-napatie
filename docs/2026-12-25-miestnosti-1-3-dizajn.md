# Prahové napätie: spoločné pravidlá a miestnosti 1 až 3

Stav: schválené 25. 12. 2026, prvá časť je postavená. Autor hry: Ing. Vratislav Režo, PhD.

## 1. Zámer

Webová hra pre študentov predmetu Elektronické prvky a obvody (EPO/EPON) na FEI STU. Študent si obvod sám zapojí na nepájivom poli, odmeria ho multimetrom a pochopí, prečo sa správa tak, ako sa správa. Sprievodcom je karikatúra autora: kladie otázky, vysvetľuje učivo a reaguje na chyby.

**Hra má 12 miestností podľa prednášok EPO 01 až 12** a v každej aj úlohy do hĺbky. Miestnosti 4 až 12 a všetky úlohy do hĺbky opisuje [druhá časť](2026-12-25-miestnosti-4-12-a-hlbka-dizajn.md). Stavia sa po častiach, prvá obsahuje miestnosti 1 až 3.

**Ciele**
- Každá hlavná úloha sa rieši rukami: zapojiť, nastaviť, odmerať.
- Chyba má viditeľný fyzikálny následok a vysvetlenie.
- Študent príde na skutočné cvičenie pripravený.

**Mimo rozsahu:** účty a prehľad výsledkov pre učiteľa, súperenie viacerých hráčov, kredity a obchod, zvuk, iný jazyk než slovenčina.

**Čomu sa vyhnúť:** kvízu s obrázkami namiesto hry, trestaniu za pokusy, dlhým textom pred prvou činnosťou, nepravdivej fyzike bez priznania zjednodušenia.

## 2. Zvažované prístupy

| Prístup | Prečo áno / nie |
|---|---|
| A: zákazky a budovanie impéria | motivuje, ale ekonomika odvádza od učiva |
| B: cesta vnútrom súčiastok | najlepšie vysvetľuje fyziku, ťažko pokryje obvody |
| C: budova a hľadanie porúch | drží poradie prednášok |
| **D: hexagónové laboratóriá, pohyb, nepájivé pole a multimeter** | **vybral autor**; z B preberá pohľad dovnútra priechodu PN, z C budovu a poruchy |

## 3. Budova a pohyb

- Vstupná hala v strede, okolo nej 12 šesťuholníkových miestností ako v skici `navrhy/navrh-D.html`.
- Pohyb šípkami, WASD, klikom alebo dotykom. Kláves E alebo tlačidlo použije najbližšie stanovište.
- Na začiatku si hráč vyberie študenta alebo študentku. Obe postavy sú kreslené vektorovo v štýle karikatúry.
- Karikatúra ide za hráčom. Pri stole je vedľa poľa a mení výraz podľa situácie.
- Otvorená je hala a miestnosť 1. Ďalšia sa otvorí po splnení všetkých hlavných úloh pri stole. Test ani cvičenie postup neblokujú.
- Miestnosti, ktoré ešte nie sú postavené, majú na dverách nápis „Pripravuje sa“.
- Učiteľ pridá na koniec adresy `?vsetko` a otvoria sa všetky hotové miestnosti.

## 4. Stanovištia v každej miestnosti

| Stanovište | Obsah | Odmena |
|---|---|---|
| Stôl | hlavné úlohy | 1 až 3 hviezdy za úlohu |
| Tabuľa | test: 5 náhodných otázok zo zásoby aspoň 15 | odznak „Test“ aspoň pri 4 z 5 |
| Prístroje (extra) | laboratórne cvičenie | odznak „Laborant“ |
| Výskumný kút | 2 úlohy do hĺbky, otvorí sa po splnení základu | odznak „Výskumník“ |

**Hviezdy:** jedna za splnenie, druhá bez zničenej súčiastky a poistky v danom pokuse, tretia bez nápovedy. Úlohu možno opakovať, platí najlepší výsledok.

**Nápoveda** má tri stupne: otázka, ktorá navedie; vzorec; ďalší konkrétny krok. Karikatúra sa sama ozve len po chybe alebo na začiatku úlohy, najviac tromi vetami.

**Teória:** tlačidlo „Vysvetli“ otvorí krátke učivo k úlohe so vzorcom, obrázkom a číslom prednášky.

## 5. Pracovný stôl

- **Nepájivé pole:** 25 stĺpcov, dve päťdierkové polovice, koľajnice + a −. Dierky jedného stĺpca sa po ukázaní zvýraznia.
- **Osadenie:** vybrať súčiastku, kliknúť na dve dierky. Súčiastka sa dá odobrať a otočiť. Každý krok sa dá vrátiť.
- **Vypínač:** súčiastky sa menia len pri vypnutom zdroji, rovnako ako v laboratóriu. Pri pokuse o zmenu pod napätím hra zdroj vypne a karikatúra pripomenie prečo. Hroty multimetra sa presúvajú aj pri zapnutom zdroji.
- **Zásobník:** úloha určuje typy a hodnoty. Kde by jeden multimeter nestačil, je v ňom aj ampérmeter s vlastným displejom (1 Ω, poistka 0,4 A).
- **Multimeter:** dva hroty na ťahanie, režimy V a mA. V režime V má odpor 10 MΩ, v režime mA 1 Ω. Rozsah volí sám: rozlíšenie 0,1 mV do 1 V, inak 10 mV; 0,1 µA do 200 µA, 1 µA do 2 mA, inak 10 µA. Samostatný rozsah 10 A má odpor 0,01 Ω a rozlíšenie 10 mA. Pri premenlivom napätí ukáže strednú hodnotu. Nad 400 mA sa prepáli poistka, vymení sa tlačidlom.
- **Zdroj:** podľa úlohy batéria 9 V, regulovateľný zdroj 0 až 12 V s krokom 1 V a jemným krokom 10 mV alebo striedavý zdroj. Striedavý zdroj má vlastné dve svorky, nie je spojený s koľajnicami. Vnútorný odpor je vždy 1 Ω.
- **Osciloskop:** dva kanály proti zemi (koľajnica −), mierky V/dielik a čas/dielik, posun nuly, väzba DC/AC, dva kurzory s odčítaním rozdielu napätia a času. Periodický priebeh ukazuje ako stojaci obraz, jednorazový dej (1.2) zaznamená v reálnom čase od stlačenia tlačidla. V prvých troch miestnostiach je v úlohách 1.2, 1.3, 3.2, 3.3, v cvičeniach, kde je uvedený, a v úlohách do hĺbky s časovým priebehom.
- **Uznanie úlohy:** nestačí správne zapojenie. Hráč musí každú požadovanú veličinu naozaj odmerať hrotmi alebo kurzorom; hra meranie zapíše do zoznamu pri stole. Prúd možno určiť aj z úbytku na známom rezistore.
- **Medze zničenia:**

| Súčiastka | Medza | Následok |
|---|---|---|
| LED | 30 mA | zhorí |
| kremíková a Schottkyho dióda | 3 A | zhorí |
| Zenerova dióda | nad 250 mW varovanie, úloha sa neuzná; nad 500 mW | zhorí |
| elektrolyt | opačné napätie nad 1 V | nafúkne sa |
| poistka multimetra | 400 mA | prepáli sa |
| zdroj pri skrate drôtom | 3 A | vypne sa, hviezda sa nestráca |

Rezistory sa v prvej verzii neničia.
- **Klávesnica:** šípky presúvajú výber po dierkach, Enter osadí alebo položí hrot, Delete odoberie.
- **Mobil:** od šírky 360 px. Pole sa dá priblížiť a posúvať, hrot je pri ťahaní nad prstom.

Značenie je slovenské: U, I, R; dióda má anódu a katódu. Desatinná čiarka. Návody označujú prahové napätie `UP` a teplotné `UT`; hra to pri prvom použití spomenie. Prahové napätie diódy je `Ut`, teplotné napätie `UTB`, rovnako ako v prednáškach.

## 6. Miestnosť 1: Pasívne prvky (prednáška EPO 01)

### 1.1 Mäkký delič
Senzor potrebuje približne 3 V z batérie 9 V a jeho vstup sa správa ako 10 kΩ.
- **Zásobník:** 100 Ω, 200 Ω, 1 kΩ, 2 kΩ, 10 kΩ, 20 kΩ, záťaž 10 kΩ, drôt.
- **Priebeh:** hráč postaví delič, odmeria výstup naprázdno, pripojí záťaž a odmeria znova.
- **Splnené:** napätie na záťaži 2,7 až 3,15 V, prúd z batérie najviac 5 mA, odmerané bez záťaže aj s ňou.

| R1 / R2 | Naprázdno | So záťažou | Záver |
|---|---|---|---|
| 20 kΩ / 10 kΩ | 3,0 V | 1,8 V | mäkký delič, nevyhovuje |
| 2 kΩ / 1 kΩ | 3,0 V | 2,81 V | vyhovuje |
| 200 Ω / 100 Ω | 3,0 V | 2,98 V | odoberá 30 mA, nevyhovuje |

- **Omyl:** „výstup deliča nezávisí od záťaže“.

### 1.2 Trpezlivý kondenzátor
Relé čaká, kým napätie na kondenzátore dosiahne 5,7 V. Má to byť 1 s po stlačení tlačidla.
- **Zásobník:** 10 kΩ, elektrolyty 47, 100, 220 µF. Záznam sa spustí zapnutím zdroja, vypnutím sa kondenzátor vybije.
- **Splnené:** 5,7 V v čase 0,9 až 1,1 s, čas odčítaný kurzorom osciloskopu.
- **Výsledok:** 47 µF 0,47 s; **100 µF 1,00 s**; 220 µF 2,21 s. Karikatúra ukáže, že je to τ = RC a 63 %.
- **Chyba s následkom:** prepólovaný elektrolyt sa nafúkne a zničí.
- **Omyl:** „kondenzátor sa nabije hneď“ alebo „za jedno τ úplne“.

### 1.3 Ticho v signáli
Užitočný signál 200 Hz ruší 20 kHz. Oba majú amplitúdu 1 V.
- **Zásobník:** 1 kΩ, 10 kΩ, 10 nF, 100 nF. Osciloskop ukazuje vstup aj výstup.
- **Splnené:** signál 200 Hz aspoň 90 %, rušenie 20 kHz najviac 10 % pôvodnej amplitúdy. Pomery vypočíta hra a zobrazí ich ako dva stĺpce.

| R | C | f_c | 200 Hz | 20 kHz | Záver |
|---|---|---|---|---|---|
| 1 kΩ | 10 nF | 15,9 kHz | 100 % | 62 % | šum prejde |
| 1 kΩ | 100 nF | 1,59 kHz | 99 % | 8 % | vyhovuje |
| 10 kΩ | 10 nF | 1,59 kHz | 99 % | 8 % | vyhovuje |
| 10 kΩ | 100 nF | 159 Hz | 62 % | 1 % | zoslabí aj signál |

- **Omyl:** „nad f_c filter všetko odreže“ a zámena dolnej a hornej priepuste.

### Extra: cvičenia 01 a 02
1. V-A metóda: v rozsahu do 9 mA odmerať päť bodov I(U) neznámeho rezistora 1 kΩ, ±5 %, a určiť R zo sklonu.
2. Dolná priepust 10 kΩ, 10 nF, vstup sínus s amplitúdou 3 V: naladiť frekvenciu tak, aby výstup klesol na 2,1 V. Očakávané f_c ≈ 1,6 kHz a fázový posun −45°.

## 7. Miestnosť 2: PN priechod (prednáška EPO 02)

### 2.1 Nahliadni dovnútra
Pohľad do kryštálu namiesto nepájivého poľa. Posuvník napätia od −5 do +0,75 V, prepínač teploty 0, 27 a 60 °C a prepínač „drž napätie / drž prúd 1 mA“.
- **Priebeh:** karikatúra položí tri otázky „čo sa stane, keď…“. Hráč najprv zvolí predpoveď, až potom sa posuvník odomkne.
  1. Zvýšim napätie v priepustnom smere: ochudobnená oblasť sa zúži a prúd rastie.
  2. Otočím polaritu: oblasť sa rozšíri a prúd je takmer nulový.
  3. Zohrejem diódu a držím prúd 1 mA: napätie klesne asi o 2 mV na každý stupeň (0 °C 0,70 V; 27 °C 0,65 V; 60 °C 0,60 V). Pri držanom napätí naopak prudko vzrastie prúd.
- **Splnené:** všetky tri javy vyvolané posuvníkom. Zlá predpoveď neberie hviezdu.
- **Omyl:** „dióda sa pri 0,7 V skokovo zapne“.

### 2.2 Dve diódy, dve krivky
Kremíková a Schottkyho dióda bez popisu. Treba zistiť, ktorá je ktorá.
- **Zásobník:** diódy A a B, 1 kΩ, regulovateľný zdroj 0 až 12 V.
- **Priebeh:** pri 0,1, 1 a 10 mA (±10 %) odmerať U a I. Body sa kreslia do grafu.
- **Splnené:** tri body na každej dióde a správne pomenovanie.

| I | Kremíková | Schottkyho |
|---|---|---|
| 0,1 mA | 0,60 V | 0,24 V |
| 1 mA | 0,65 V | 0,30 V |
| 10 mA | 0,71 V | 0,36 V |

- **Otázka po úlohe:** pri 10 mA je statický odpor kremíkovej diódy 71 Ω, dynamický len 2,6 Ω. Hráč to vidí ako spojnicu s počiatkom a dotyčnicu.
- **Omyl:** „statický a dynamický odpor sú to isté“.

### 2.3 Triedič diód
Päť diód, z toho jedna skratovaná a jedna prerušená, v náhodnom poradí.
- **Priebeh:** zapojiť do série s 1 kΩ na 9 V a merať napätie na dióde.
- **Splnené:** každá dióda je v správnej škatuli: dobrá, skrat, prerušená.
- **Hodnoty:** dobrá 0,71 V v priepustnom a asi 9 V v závernom smere; skrat 0 V v oboch; prerušená asi 9 V v oboch.
- **Omyl:** „9 V na dióde znamená poruchu“; najprv ju treba otočiť.

### Extra: cvičenie 03, prvá časť
VA charakteristika oboch diód v bodoch 0,01, 0,1, 1, 10 a 12 mA, sériový rezistor 820 Ω (bod 0,01 mA s odchýlkou ±20 %, ostatné ±10 %). Študent určí R_st = U/I pri 10 mA a r_d = ΔU/ΔI medzi 10 a 12 mA, tak ako v návode. Očakávané r_d je 2,4 Ω.

## 8. Miestnosť 3: Diódy v obvode (prednáška EPO 03)

### 3.1 Prvé svetlo
Úloha zo skice D: červená LED, 9 V, prúd 10 až 15 mA, potom odmerať úbytok na LED a prúd cez ňu.
- **Zásobník:** 220 Ω, 560 Ω, 1 kΩ, LED, drôt.
- **Hodnoty:** 220 Ω 31 mA (nad 30 mA LED zhorí); **560 Ω 12,5 mA**; 1 kΩ 7,0 mA. Úbytok 2,0 V.
- **Omyl:** „ampérmeter sa pripája paralelne“.

### 3.2 Mostík
Zo striedavého zdroja s amplitúdou 10 V, 50 Hz, urobiť jednosmerné napätie pre záťaž 1 kΩ. Zdroj je plávajúci a zem je záporný výstup mostíka.
- **Zásobník:** štyri modelové kremíkové diódy, 1 kΩ, drôt. Osciloskop.
- **Splnené:** výstup má dva vrcholy za periódu, nikdy neklesne pod −0,1 V a hráč odčíta špičku 8,3 až 8,9 V.
- **Chyba s následkom:** otočená dióda vytvorí skrat, prúd prekročí 3 A a dióda sa zničí. Karikatúra farebne ukáže cestu skratu.
- **Omyl:** „úbytok je 0,7 V“; prúd tečie vždy cez dve diódy.

### 3.3 Vyhladiť, ale s mierou
Obvod z 3.2 je už zapojený, chýba kondenzátor. Zvlnenie má byť najviac 0,5 V.
- **Splnené:** zvlnenie U_max − U_min najviac 0,5 V, odčítané kurzormi, a žiadna dióda nad 3 A.

| C | Zvlnenie | Špička prúdu pri zapnutí | Záver |
|---|---|---|---|
| 10 µF | 4,1 V | 0,03 A | málo |
| 100 µF | 0,68 V | 0,3 A | málo |
| 220 µF | 0,32 V | 0,6 A | vyhovuje |
| 470 µF | 0,15 V | 1,2 A | vyhovuje |
| 4700 µF | 0,02 V | 5,2 A | diódy zhoria |

Zapína sa pri prechode napätia nulou a s vybitým kondenzátorom. Medza 3 A patrí modelovej dióde a hra to uvedie.
- **Omyl:** „čím väčší kondenzátor, tým lepšie“.

### 3.4 Skrotiť napätie
Zenerova dióda 5,1 V má udržať napätie pri vstupe 9 až 12 V. Záťaž 1 kΩ sa môže odpojiť.
- **Zásobník:** 100 Ω, 220 Ω, 330 Ω, 1 kΩ, Zenerova dióda, záťaž, regulovateľný zdroj.
- **Splnené:** pri 9 V so záťažou tečie diódou aspoň 5 mA, pri 12 V bez záťaže má výkon najviac 250 mW. Hráč musí v oboch krajných stavoch odmerať prúd diódou.

| R_P | I_Z pri 9 V | Výkon pri 12 V bez záťaže | Záver |
|---|---|---|---|
| 100 Ω | 33,5 mA | 348 mW | varovanie, nevyhovuje |
| 220 Ω | 12,5 mA | 159 mW | vyhovuje |
| 330 Ω | 6,7 mA | 106 mW | vyhovuje |
| 1 kΩ | nestabilizuje | 35 mW | pri 9 V nevedie |

- **Chyba s následkom:** otočená Zenerova dióda drží len asi 0,7 V. Bez R_P tečie niekoľko ampérov a dióda zhorí.
- **Omyl:** „Zenerova dióda stabilizuje aj bez predradného rezistora“.

### Extra: cvičenia 03 (druhá časť) a 04
1. Jednocestný usmerňovač 60 Hz, amplitúda 3 V, záťaž 10 kΩ: porovnať výstup bez kondenzátora a s 1, 10 a 47 µF a vypočítať faktor filtrácie r = U_Z/U_DC · 100 %, kde U_Z = U_max − U_min a U_DC = (U_max + U_min)/2, tak ako v návode.
2. Stabilizátor z 3.4 s R_P 220 Ω: pri zmene vstupu z 9 na 12 V určiť činiteľ stabilizácie v relatívnom tvare z návodu, k_st = (ΔU_I/U_I)/(ΔU_O/U_O). Záťaž 1 kΩ. Model dáva 5,17 a 5,30 V, teda k_st asi 12 (k stredným hodnotám) až 13 (k začiatočným); hra uzná 11 až 14.

Hodnoty záťaže a kondenzátorov návody neuvádzajú, sú zvolené pre hru.

**Odznak Laborant** (všetky miestnosti): hráč vyplní krátky protokol s nameranými a vypočítanými hodnotami. Hra ich porovná s hodnotou z modelu pre body, ktoré si hráč naozaj nastavil, odchýlka ±10 %, ak úloha neuvádza inú. Zlé políčko označí a dovolí opraviť.

## 9. Testy pri tabuli

Aspoň 15 otázok na miestnosť. Približne tretina výpočet s náhodnými číslami, tretina čítanie schémy alebo grafu, tretina porozumenie. Po odpovedi nasleduje vysvetlenie, pri nesprávnej aj prečo je zvolená možnosť lákavá. Otázky sú vlastné; podklady slúžia ako zdroj tém. Opravené verzie miest, kde sú v podkladoch chyby, sú v `docs/chyby-v-podkladoch.md`, autor ich schválil 25. 12. 2026.

## 10. Simulácia a presnosť

- Uzlová analýza s Newtonovou metódou zo skice D, doplnená o časový krok pre kondenzátory a striedavý zdroj.
- Kremíková dióda: I_S = 10⁻¹⁴ A, U_TB = 25,85 mV. Schottkyho: I_S = 10⁻⁸ A. LED: úbytok 2,0 V pri 12 mA. Teplotu mení len úloha 2.1, zvyšok je pri 27 °C. Pri zmene teploty sa mení aj I_S: I_S(T) = I_S(300 K)·(T/300)³·exp[−(E_g/k)(1/T − 1/300)], E_g = 1,12 eV; bez toho by napätie s teplotou rástlo.
- Zenerova dióda: 5,1 V, v prieraze zanedbateľný dynamický odpor v hlavnej úlohe; v cvičení 04 má r_Z = 10 Ω a 5,1 V pri 5 mA, inak by k_st vyšiel nekonečný.
- Zjednodušenia sú v hre vypísané na jednom mieste, „Ako presná je hra“.

## 11. Technické rozhodnutia

- Čisté HTML, CSS a JavaScript bez zostavovania a závislostí. Bežné skripty namiesto modulov, aby sa hra dala spustiť aj dvojklikom na `index.html`. Zverejnenie cez GitHub Pages.
- Kód je vlastný. Z Embedded Path (zdenekru, PolyForm Noncommercial) sa preberá len nápad.
- Postup v `localStorage`, tlačidlo na vymazanie. Žiadne údaje sa neodosielajú.
- Automatické testy (`node --test`): Kirchhoffove zákony v riešiči, každá tabuľka z kapitol 6 až 8, aspoň jedno vyhovujúce riešenie každej úlohy a každá uvedená chyba.
- Prístupnosť: ovládanie klávesnicou, kontrast 4,5 : 1, stav nikdy len farbou, rešpektovanie obmedzeného pohybu.
- Do repozitára nepatria prednášky, návody, skriptá, knihy ani heslo ku kurzu.

## 12. Kedy je prvá časť hotová

1. Tri miestnosti sa dajú prejsť od začiatku do konca na počítači aj mobile.
2. Všetky automatické testy prechádzajú.
3. Autor skontroloval texty, otázky a hodnoty.
4. Hru vyskúša aspoň päť študentov. Sleduje sa, kde uviaznu bez nápovedy a či po hre vysvetlia omyl z každej úlohy.

## 13. Ponechané na tvorcovi

Presné znenie replík, rozmiestnenie nábytku, animácie, farby v medziach skice D a vnútorné členenie súborov.

## 14. Podklady a ich miesto v hre

| Podklad | Použitie v prvej verzii | Neskôr |
|---|---|---|
| Prednášky EPO 01 až 03 a cvičenia 01 až 04 | hlavný zdroj tém, značenia a poradia | prednášky 04 až 12 pre ďalšie miestnosti |
| Real Analog (Digilent) | témy otázok do testu 1: výkon na rezistoroch, zvod elektrolytu, časová konštanta, meranie frekvenčnej charakteristiky | súmrakový spínač s fotorezistorom pre miestnosť 4 alebo 5, operačné zosilňovače pre miestnosť 8 |
| Mikroelektronika (MIKROELEK) | – | rez súčiastkou a CMOS invertor pre miestnosti 4, 5 a 9; tyristorový efekt (latch-up) pre 10; GaAs a GaN pre 12 |

Výrobný postup čipu už učí Chipmaker, preto sa tu neopakuje; miestnosti 2, 4 a 5 naň len odkážu. Real Analog je chránený autorským právom (Digilent): preberajú sa len témy, nie texty, obrázky ani zadania.
