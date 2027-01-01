# Kode: Volt og ampere (`#volt`)

Første del i Elektricitet (31. december 2026, status prøve). Planen er [plan-volt.md](../plan-volt.md), fakta [fakta-volt-og-ampere.md](../fakta-volt-og-ampere.md). PR 2 (1. januar 2027) har turens trin 1-4 og et lille laboratorium med det samme bord.

| Fil | Hvad |
|---|---|
| `js/volt.js` | Skærmen: kameraets to steder (`STEDER`: `hele`, `ringe`, `traad`, `watt` og `firkant`), træk og tryk, mærkerne i scenen, panelet, turen (`DEL`) og `testAdgang` |
| `js/volt/bord.js` | Alt, der følger tallene: batteriernes vej, kontakten på skinnen, ledningen med elektronerne, ringene, glødetråden, pilen, den gule ring og de simple former (nødløsningen) |
| `js/volt/traad.js` | Varmetråden: klemmen, tråden i to stykker (det, strømmen løber gennem, og resten), temperaturen og gløden |
| `js/volt/firkant.js` | Firkanten: ruderne, kanterne og de fire gamle firkanter, der lægger sig ind i den nye (`fireGange`) |
| `js/volt/inde.js` | Turen ind i ledningen: atomerne, elektronerne, kameraets vej, tæppet og `forbered` (shaderen i god tid) |
| `js/volt/lys.js` | Lyset: `uPaere` (pærens farve og styrke), `uNat` (nattens kolde lys), `lavMateriale` og `medTone` |
| `js/volt/bord-blender.js`, `hent-bord.js` | Formerne fra Blender, der byttes ind i de samme grupper. `?bord=gammel` viser de simple |
| `js/data/volt.js` | Fysikken (volt, ampere, trådens temperatur og farve, kugler i sekundet) og panelets tekster. Uden Three.js |
| `js/data/forloeb/volt.js` | Turen "Skubbet, bremsen og watt" (`volt`) |
| `billeder/volt/` | `lav_bord.py` og `lav_hjem.py` (elkedlen og cyklisten til trin 5, bruges fra PR 3b) og det, der er bagt ([KILDER.md](../../billeder/volt/KILDER.md)) |

## Sådan hænger det sammen
- **Målene** (1 = 1 cm) står både i `bord.js` og `lav_bord.py`: `RØR`, `PLADS`, `LØS`, `HØJDE`, `RING` og `TRÅD`, og i `traad.js` `LÆNGDE`. Ændres et af dem, skal bordet bages igen.
- **Lyset er ikke en lampe i Three.js.** Bordet har to bagte lag: pærens lys (ganges med `uPaere`) og nattens (ganges med `uNat`). På tingene regnes pærens skær i shaderen (`SKÆR`). Batteriernes skygger ligger i hver sin kanal og tones, når et batteri flyttes.
- **`lampeSkær`** presser lysstyrken sammen. I virkeligheden giver ét batteri under 1 % af lyset fra fire.
- **`NAT`** i `lys.js` er nattelysets styrke: så lavt, at rummet er næsten sort, men så højt, at bordet kan anes.
- **Kredsen er åben, mens et batteri lægges i.** Kontakten (`LUK`) kører hen til det sidste batteri, og først da løber der strøm. Pilen og "volt" tæller kun batterier, der ligger på plads.
- **`tætPå(til)`** bruges, når kameraet går hen til ringene: Pilen tones væk, og sløret om pæren bliver mindre, så ringene står skarpt.
- **`dæk(til)`** skjuler elektronerne efter lampen, til gættet er prøvet. Ringen efter lampen viser "?" imens.
- **Kuglerne:** Én kugle er 10¹⁸ elektroner, og der er 1,25 cm mellem dem (`AFSTAND`). Ved 0,5 ampere går ca. tre gennem ringen i sekundet.
- **Den hvide pil** er grålig i koden (`0xc3cadb`). Er den lysere, brænder den ud i gløden.
- **Den gule ring** om et batteri er en oval (`gulOval`), og om en ring er den rund.
- **Rumstøvet** er slået fra i delen (`visRumstøv`), for det hører ikke til i et værelse.
- **Glødetråden dirrer,** når man trykker på pæren. Det står ingen steder i programmet (stilguiden C3).

## Varmetråden, turen ind i ledningen og firkanten (PR 2)
- **Lampen og varmetråden bytter plads** (`byt`, 1,8 sekunder): Det, der ikke er i brug, er løftet 18 cm op og skjult. Ringene glider fra 6,2 til 10,5, og der er en ledning til hver. Kredsen er åben imens. `opstil(antal, { som, ohm })` gør det med det samme.
- **Strømmen løber** fra den venstre stolpe gennem tråden til klemmen og ad skinnen til den højre. Kun stykket til venstre for klemmen bremser og gløder. `OHM` er fuld 12, start 6 og mindst 4. Kortslutningen (under 4) kommer i PR 4.
- **Gløden følger watt pr. centimeter** (`trådKelvin`), ikke watt. Det bagte lys (`traad.webp`) er fra halvdelen ved 6 ohm og bruges ved alle længder.
- **Lyset kommer fra en streg** (`uStreg`) i stedet for et punkt: Pæren er en streg uden længde. `uTraad` toner mellem de to bagte lys. Det gav ingen nye shadere. Med varmetråden er nattelyset 2,5 gange stærkere (øjet vænner sig til mørket).
- **Firkanten:** 1 volt er 1,25 cm, og 1 ampere er 7,5 cm. En rude er 2 volt høj og en halv ampere bred, altså 1 watt. Hjørnet nederst til venstre står fast.
- **Turen ind i ledningen** (ca. 8 sekunder) starter af sig selv i trin 3, hvis man ikke selv er gået i gang, og kan tages igen med "Kig ind i tråden". Et tryk i scenen eller en af knapperne fører ud. Bordet er skjult imens, og et tæppe foran kameraet toner imellem. `opdater` i `js/volt.js` standser bordet.
- **Alle atomer og elektroner er runde skiver i to tegnekald** med én shader. Den laves i trin 2 (`forbered`), mens scenen er i ro, så der er lige så mange shadere ved indlæsningen som før PR 2 (34). Elektronerne i varmetråden flyver fra atom til atom (`sigt`), og et ramt atom lyser op.
- **En varm tråd hænger i en bue,** fordi den bliver længere. Det står ingen steder i programmet.

## Tests
`atomlabTest.volt`: `tilstand()`, `ting()`, `lægI()`, `tagUd()`, `trykRing('før' | 'efter')`, `antal(n)`, `tæt(til)`, `forfra()`, `plads(id)`, `rørPlads(i)`, `blender()`, `trin()`, `spol(sek)`, `vælgDel('lampe' | 'tråd')`, `glidTil(ohm)`, `kigInd()`, `udIgen()` og `inde()`. Testen er `tests/volt.mjs`, og billederne tages med `tests/vaerktoejer/volt.mjs`.
