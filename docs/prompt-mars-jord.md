# Prompt og plan: Jorden tæt på Mars (Jezero først, så Gale)

*Skrevet 24. december 2026 af den første session (Opus xhigh), som så på begge steder, vurderede Blender og lagde planen. Go er givet af orkestrator 31 (24. december 2026), medmindre planen ændrer fakta, landskabets form eller sletter noget. Rækkefølgen: Jezeros jord (lavet), Gale (lavet), stenene fra Blender.*

## Status (24. december 2026)
**Jezeros jord er lavet** (del 1): flisen, klippepladerne, stenene i 3D efter formel, farven, tabletten og landingen ved randen kl. 15.30 ([før og efter](mars-jord/efter-jezero.jpg), koden i `docs/kode/mars-jorden.md` under "Jezero tæt på"). **Gale (PR 2) er også lavet** ([før og efter](mars-jord/efter-gale.jpg), "Gale tæt på" i `docs/kode/mars-jorden.md`). **Stenene fra Blender er lavet ved Jezero** (del 2): seks sten ([før og efter](mars-jord/efter-sten.jpg), "Stenene fra Blender i Jezero" i `docs/kode/mars-jorden.md`). **Ikke lavet:** Gales flade skiver fra Blender (heller ikke prøvet), se "Prompt til del 3".

## Prompt til del 3 (kun hvis I vil have det): "Solsystemet · Gales skiver fra Blender" (Opus, effort høj)
> Prøv, om Gales flade skiver bliver bedre fra Blender. Gren `claude/mars-gale-sten` fra origin/main. Læs `docs/kode/mars-jorden.md` ("Stenene fra Blender i Jezero" og "Gale tæt på") og `STEN` i `billeder/solsystem/lav_sten.py`. Lav først ÉN skive (flad, tynde lag på siderne, skarpe brud) med `fold` og filerne som ved Jezero, sæt `blender: true` på `gale`, og sammenlign før og efter ved Naukluft og Hos Curiosity i samme side med `stenTest({ sten })`. `lag` i shaderen tegner allerede lag på siderne, så forskellen er måske lille: Kan den ikke tydeligt ses, så stop, og skriv det. Filnavnene i `landskab.js` er skrevet fast til jezero og skal følge krateret. Højst seks former og 0,6 MB. Slut med `--ændret`, /faerdig, PR og merge.

## Prompt til del 2 (lavet 24. december 2026): "Solsystemet · Jorden tæt på Mars: stenene fra Blender" (Opus, effort xhigh)
> Lav stenene fra Blender til Jezero efter `docs/prompt-mars-jord.md` (afsnittene "Blender" og "Stenene fra Blender"). Gren `claude/mars-jord-sten` fra origin/main. Du har go. Læs kun denne fil, `docs/kode/mars-jorden.md`, "Mars ved Jezero" i `docs/erfaringer/maaner-jorden.md` og `docs/erfaringer/blender.md` ("Genbrug det her" og "Faldgruber"). I koden kun `lavForm`, `lavBlokke` og `BLOKKE.jezero` i `js/maaner/blokke.js` (find dem med `grep -n`, og læs ikke resten). Slut med før og efter i `docs/mars-jord/`, `--ændret`, /faerdig, PR og merge, og skriv til orkestratoren. Kør aldrig `node tests/koer-alle.mjs --help`.

### Stenene fra Blender (del 2)
- **Se først, om det betaler sig:** Tæt på er stenene nu 3-22 cm, og på Normal bruger 1.923 af 2.000 det groveste net (80 trekanter). Lav én sten i Blender, og sammenlign den med formlens fra 2-4 m afstand og med kikkerten. Er forskellen lille, så sig det, og stop dér. Gales flade skiver (`skive` i `lavForm`) har tynde lag tegnet i shaderen: Prøv også én af dem.
- **Kobl ind** i stedet for `lavForm` for `jezero`: formerne har `position`, `normal`, `aGlat`, `aFlade` og et indeks, bunden i 0 og højden 1. Kan filen ikke hentes, bruges formlen som nu. Stenenes egne normaler og kroge kræver et billede i stenenes shader (den har plads), ikke i jordens.
- **Hentes kun, når `BLOKKE_TRIN().til`.** Tabletten henter den ikke.

## Sådan ser det ud i dag (set 24. december 2026, fuld grafik på pc, 900 × 560)
Rovernes egne fotos ligger allerede i programmet i den rigtige retning, så de er facit fra **præcis det samme sted**: [Jezero, landingsstedet](mars-jord/foer-landing.jpg) og [Gale, Naukluft](mars-jord/foer-naukluft.jpg) (til venstre tegnet, til højre roverens foto).

| Sted | I dag | På roverens foto |
|---|---|---|
| **Jezero** | Lyse, helt flade sekskanter, der ligner papir. Sorte pyramider med 4-5 flader. Glat, orange jord med et synligt gitter i støjen. Få og store sten. | Tusindvis af småsten på nogle få cm og kun få store. Mørkere grus og sand i bløde bølger. Lave, revnede klippeplader med sand i revnerne. |
| **Gale** | Glat, brun jord med få, spredte, sekskantede plader med ens kant. | Næsten hele jorden er lys, revnet klippe i tynde lag med trin og kanter, skarpe brudstykker i bunker og mørkt sand i lavningerne. |

- **Hvor det ses:** Ved Landingsstedet og Naukluft er fotoet standard, så den tegnede jord ses, når tiden går, eller fotoet er slået fra (og i fotoets huller, se Naukluft). **Ved randen og Hos Curiosity har intet foto**, så dér ses den hele tiden. Prøv alle fire.
- **[Ved randen og Hos Curiosity i dag](mars-jord/foer-randen-curiosity.jpg):** De samme fejl. Hos Curiosity er jorden næsten helt glat med få sten med en tegnet, sort kant.
- *(Løst: landingen er kl. 15.30.)* **Ved randen lå jorden foran én i skygge** (landingen kl. 16.30, set mod øst): Den er næsten sort, så ingen detaljer kan ses, som ved Europa før stedet blev flyttet (`docs/erfaringer/maaner-jorden.md`, første punkt). **Løs det først i PR 1:** Regn i højdekortet, hvornår jorden 2-20 m foran er i solen, og land lidt tidligere, hvis Solen stadig står bag én (anbefalet), eller flyt stedet nogle få meter. Årsagen er ikke undersøgt endnu (bakken bagved, eller at skrænten hælder væk fra Solen).
- *(Set og lavet ved Jezero.)* **Tablet var ikke set** (kun pc). Den bygger uden `STEN_FULD`, altså uden mellemlaget og de små sten. Tag billeder af den, før der bygges.

## Blender: ja til stenene, nej til jorden
- **Ja til stenene:** Faste ting af sten, som ses tæt på (blender.md). Stenene på månerne er lavet af en formel, og brugeren har haft to fund på dem ("lignede slebne ædelsten" og "stadig for kantede", 14. december). Rigtige sten har brud, huller og lag, som en formel med bløde snit ikke giver. Højst seks former pr. krater, lavet af et script (`billeder/solsystem/lav_sten.py` med `billeder/blender_faelles.py`): høj opløsning med forskydning og brud, forenklet til 3 niveauer (ca. 1.500, 400 og 120 trekanter), med normaler og kroge (AO) bagt i ét fælles billede. Samlet højst ca. 0,6 MB. **Tabletten henter den ikke.**
- **Bag intet sollys:** Solen flytter sig. Kun normaler og AO.
- **Nej til jorden:** Den følger højdekortet og går i ét, så den laves med fliser og støj som på månerne.
- **Nødløsning:** Kan filen ikke hentes, bruges formlen fra `lavForm` ("kantet").

## Planen
1. **Flisen** (`lav_detalje.py` og `js/maaner/detalje.js`): to nye, `jezero` (sand, bløde vindbølger og kantet grus på 0,5-4 cm i pletter) og `gale` (tynde lag, revner, skarpe brudstykker og sand i revnerne). Filerne i `billeder/solsystem/landskab/`. `detaljer()` erstatter kornet (`korn`) og de små malede sten i `landskab.js`: `dG` til normalen, `dAO` på himlens lys, `dSk` på skyggen og `dB` til farven.
2. **Klippepladerne i Jezero:** I stedet for de flade sekskanter (lag 2 i løkken) et net af plader med uens form, der hænger sammen i felter, med lave kanter, revner og sand hen over. Felterne følger fotoets lysstyrke som nu.
3. **Stenene i 3D** (`js/maaner/blokke.js`, `BLOKKE.jezero` og `.gale`): mange på 3-20 cm og få over 50 cm, ud til ca. 55 m, `straale: 'glat'` (skarpe skygger), fast frø, ingen inden for 1,2 m af stedet og 2 m af roveren.
4. **Mellemlaget** (`ramLag`, de sorte pyramider) slås fra dér, hvor 3D-stenene ligger, og bliver kun længere ude. Det var +27 % af tiden mod himlen, så det betaler måske for stenene. Stenenes mørke side må ikke være sort: samme lys fra jorden som før.
5. **Trin:** Tablet får flisen i 512 i én størrelse og de store malede sten, ingen 3D-sten. Normal to størrelser og 2 skridt mod Solen. Høj 8 + 4 skridt, forskydning og dobbelt så mange sten. Mars læser ikke grafiktrinnet i dag (`efterTrin`, når landskabet bygges).
6. **PR 2, Gale:** lagdelt klippe, der følger højderne (tynde trin langs kurverne), plader og brudstykker i bunker. Ved Hos Curiosity må stenene ikke gå gennem hjulene.

## Pas på
- **16 billeder i shaderen er loftet, WebGL lover.** `landskab.js` bruger 14 i fragment-shaderen (talt i koden: fire fotos, fire skyggekort, fire AO, farven og roveren). Flisen og stenenes skyggekort giver præcis 16. Derfor ikke den bløde halvskygge (`halv`), som kræver ét mere.
- **Månerne må ikke ændre sig:** Sammenlign teksten i deres shadere før og efter (tegn for tegn) i Tablet, Normal og Høj, når `detalje.js` og `blokke.js` får de nye nøgler.
- Navne i shaderkode kun i ASCII. Stenenes skyggekort tømmes med det samme, ellers mangler landskabet under landingen.
- Frigiv sten, flise og kort i `frigivStå` (ejeren `STÅ`), og mål "Teksturer i grafikkortet".

## Filer
- **Må røres:** `js/solsystem/landskab.js`, `js/maaner/detalje.js`, `js/maaner/blokke.js`, `js/kosmos/mars.js`, `billeder/solsystem/lav_detalje.py`, `lav_sten.py` (ny), `billeder/solsystem/landskab/`, `KILDER.md` og Mars' egne tests og dokumenter.
- **Må ikke røres** (Introturen): `js/solsystem.js`, `js/kosmos/jorden.js`, `js/main.js`, `js/scene3d.js`, `js/hentning.js`. Heller ikke Bohrs filer.

## Krav
- **Ydelse:** Normal højst ca. +2 ms pr. billede på Iris Xe. Det kan ikke måles i skyen: Mål før og efter med `tests/vaerktoejer/staa-tid.mjs pc` og `tablet` i samme session med `main` i et `git worktree` på en anden port, skiftevis to gange, og skriv, at det ikke er målt på Iris Xe og Tab A11. Målingen før er ikke lavet endnu.
- **Billeder:** `node tests/vaerktoejer/landskab-lille.mjs landing 270,-14,14.75,foto 270,-40,14.75,foto` (ca. 4 minutter pr. sted, to retninger). De samme retninger ved Naukluft: `135,-14,15.7,foto 135,-40,15.7,foto`, ved randen `95,-14,16.5 95,-40,16.5` og hos Curiosity `100,-14,15 100,-40,15`. Også lav sol og modlys.
- **Ærligt talt:** Stenene står ikke, hvor de rigtige står. De er tegnet efter rovernes fotos. /faktatjek på størrelser og stentyper.
- 5-10 tjek (flisen hentet, antal sten, ingen ved roveren og stedet, tabletten uden 3D-sten, frigivet bagefter, nødløsningen), prøvelistens næste nummer (tjek på main) og kode- og erfaringsfilerne.
