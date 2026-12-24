# Huygens-sonden i Blender: status efter session 1 og prompten til session 2

*Færdig og merget 24. december 2026: Listen "Mangler" er lavet ([dommen](../plan-grafisk-loeft.md#huygens-sonden-dommen-24-december-2026)). Tegningen herunder gælder stadig. Folien og rækkefølgen foran disen er lavet om siden (se [koden](../kode/maaner-huygens.md)).*

*Skrevet 24. december 2026 af session 1 (Opus xhigh), kun på grenen `claude/huygens-blender`. Opgaven og kravene står i [prompt-huygens-blender-1.md](prompt-huygens-blender-1.md).*

## Prompt til session 2 (kopiér)
> Navngiv chatten "Måner · Huygens-sonden fra Blender (2)". Model: Opus, effort xhigh. Arbejd videre på grenen `claude/huygens-blender`, og merge `origin/main` ind først. Læs denne fil (`docs/prompt-huygens-blender-2.md`) og "Prompt til session 2", "Lyset" og "Grænser" i `docs/prompt-huygens-blender-1.md`. Læs `js/maaner/huygens-blender.js` (kort), og find resten med `grep -n "ny?\|klæd" js/maaner/nedtur.js js/maaner/landhuygens.js`. Kildetjek, model, bagning og visning er lavet. Start med listen "Mangler" her. Kun `?huygens=blender` må vise den nye sonde, til brugeren har valgt.

## Lavet
- **Kildetjek:** [billeder/huygens/KILDER.md](../../billeder/huygens/KILDER.md), også det, der ikke blev fundet, og de fire lukkede domæner.
- **Modellen:** `billeder/huygens/lav_sonde.py` (`model`, 2-3 sekunder, også uden `--hurtig`) → `huygens.glb` og `huygens-lille.glb`. Den rigtige bagning er allerede kørt.
- **Visningen:** `js/maaner/huygens-blender.js`. `nedtur.js` har fået `vis`, `klæd` og `ny` på sonden, og `landhuygens.js` henter modulet med `import()`, kun med adressen. Intet i `js/blender/`, `billeder/blender_faelles.py` eller `js/scene3d.js` er ændret.
- **Nyt i forhold til i dag:** Folien er gylden i rummet og brænder væk på vej ind, så fliserne på skjoldet kommer frem (ESA). Tre liner går fra beslagene til faldskærmen, også når den falder sammen. Lampen sidder i kameraets hoved i kanten og drejer med. Faldskærmen er ikke lavet i Blender: Den er en tynd, enkel form, og farverne er ikke fundet.
- **Prøvet:** Uden adressen hentes intet. Tabletten henter kun `-lille`. Mangler filen, kommer den gamle sonde frem (lampen og landingen virker). Ingen fejl i konsollen ud over advarslen om den manglende fil. Testen `maaner-huygens` består (30 af 30, uden adressen, altså med den gamle sonde).

## Tegningen
1 er modulets radius (0,65 m), ganget med `R` = 0,35 (`huygens.r`). Origo er som i dag, bunden er −0,43 (`BUND`).

| Del (net i filen) | Mål | Bagt | I koden |
|---|---|---|---|
| `modul_metal`, `modul_lak`: kuppel, ring, side med 32 ribber og nitter, topplade, kasse, dåse, 2 antenner, 3 beslag, 36 vinger, 3 mekanismer, 4 radarantenner, følere, kamera | 1,3 m bredt, fra −0,43 til 0,80 | tone og udsyn i hvert punkt | disens spejling, lampens skær |
| `bomme_metal`: HASI's to bomme | 0,5 ud over ringen | samme | |
| `skjold_lak` | 2,7 m, 60 grader, næsens radius 1,25 m, 110 fliser | samme | |
| `daeksel_lak` | 1,40 i radius, op til 1,065 | samme | |
| `folie_metal`, `vindue_lak` | 0,022 uden på det hele, vinduet 0,17 m² | samme | krøllerne og `brænd(0-1)` |

I rummet tegnes kun skjoldet, dækslet og folien (de lukker om modulet), og i faldskærmen kun modulet og bommene.

## Tallene indtil nu (testbrowseren, 1440 × 900)
| | I dag | Blender |
|---|---|---|
| Hentes | 0 | pc 494 KB, tablet 274 KB (rammen: 700 og 300 KB) |
| Sondens trekanter, faldskærmen | 644 | 13.626 (tablet ikke målt) |
| Sondens trekanter, rummet | 716 | 8.404 |
| Tegnekald tæt på i faldskærmen, hele billedet | 9 | 9 |

Sonden er ca. 95 pixel bred i det almindelige billede i faldskærmen og ca. 350 helt tæt på (pc).

**Foreløbigt indtryk (ikke dommen):** Størst gevinst ved Cassini og på vej ind, hvor sonden i dag er en hvid, glødende klat, og tæt på i faldskærmen og på jorden. I det almindelige billede i faldskærmen er gevinsten lille, for sonden er lille.

## Mangler
1. Punkterne i "Prompt til session 2": hele turen på pc, tablet og telefon (kun pc er set), hukommelsen, sammenligningen i `docs/blender-proeve/`, dommen, en ny test, dokumenterne, nr. 78, PR og merge.
2. **Set, men ikke vurderet færdigt:** Folien ligner lidt camouflage tæt på (`krolle` i `huygens-blender.js`). Skjoldet og dækslet er gråhvide lige efter folien er brændt væk, for Titans dis ligger foran. Skjoldets fliser forfra er ikke set på et billede.
3. **Ikke prøvet:** et langsomt net (sonden er skjult, mens "Henter Huygens …" står der, højst 6 sekunder; hvad ser man, hvis man trykker "Slip Huygens" imens?), `ROLIG`, og at folien er hel igen, når man går tilbage til Cassini.
4. Nørd-teksten ("Ærligt talt", `js/data/maaner/landhuygens.js`) siger, at Huygens er tegnet af os. Det passer stadig. Tilføj evt. det, der ikke blev fundet (fliserne, dækslets farve), når brugeren har valgt den nye.
5. **Fundet, men ikke vores:** Under ca. 500 km på vej ind dækker Titans dis sonden helt, også i dag. Og Cassinis parabol og stang gløder hvidt. Begge kan nævnes for brugeren.

## Værktøjet
`node tests/vaerktoejer/huygens-billeder.mjs pc cassini slip folie brand taet jordtaet` (i dag til venstre, Blender til højre, samme vinkel). `LILLE=1` giver små, hurtige billeder, `KUN=blender` kun den nye, `TAL=1` tallene. Tag højst fire vinkler ad gangen: Testbrowseren har intet grafikkort.

## Erfaringer (skriv dem i docs/erfaringer/blender.md til sidst)
- **Metal, der spejler et billede, vi selv laver:** Billedet skal være mindst 64 bredt. Med 32 × 16 gav `PMREMGenerator` en tom spejling uden fejl, og alt lodret metal blev sort.
- **Metal i dis eller mørke skal have noget at spejle.** I turen ned er scenens lys og spejling slukket, og det gamle, gyldne bånd var derfor næsten sort. En lille udgave af disen (128 × 64) gav de rigtige farver med det samme.
- **Et loft over lyset, der holder farven** (gang alle tre farver ned sammen), giver ingen glød og ingen gulhvide pletter.
- **Åbne flader (fliser)** skal vendes rigtigt i scriptet. Vender de forkert, bliver udsynet 0, og de er usynlige. Et tal for udsynet pr. retning (flader, der vender op, ned og ud) finder fejlen hurtigere end billeder.
- **Er lyset kun udsyn i hvert punkt,** tager hele bagningen 2 sekunder. `--hurtig` er ikke nødvendig.
- **Spol turen frem i små skridt** (`atomlabTest.solsystem.spol(0.05)`) i billedværktøjet i stedet for at vente på den: 50 sekunder i stedet for over 2 minutter.
