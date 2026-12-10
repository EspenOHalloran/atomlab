# Prompt: Grafiktrinene (Tablet, Normal, Høj) og jorden tæt på

*Skrevet om af orkestratoren 8. december 2026 efter jeres ønske samme dag: ét trin, der udnytter Tab A11 næsten fuldt, ét til jeres Iris Xe og ét til jeres søns RTX 4060-laptop, og et landskab på Europa, Enceladus og Titan (og Mars: Jezero og Gale), der ser realistisk ud de første 30-50 m. Jeres go: "ja - go". **Startes, når ugegrænsen er nulstillet** (jeres ønske 8. december). To sessioner, i rækkefølge, hver med Opus. Den første afløser den tidligere prompt til "Høj" (session_01VDmQuAS3YnMg1ji65ZLSHP nåede ikke at lave noget og arkiveres).*

---

## Session 1: "Småting · Grafiktrinene" (Opus, effort høj)
**Lavet 10. december 2026** (koden i [kode/grafiktrin.md](kode/grafiktrin.md), status i [lige-nu/smaating.md](lige-nu/smaating.md)). Jeres tre målinger står i Ikke afprøvet. Mars er ikke med endnu.

Læs CLAUDE.md-læsekortet, `docs/retning.md` (budget og ydelse), tjekliste E, `docs/kode/` om `scene3d.js` (`LAV_KVALITET`, `TEST_HURTIG`) og `docs/kode/maaner-staa.md`.

**Tre trin, valgt ud fra målinger, ikke ud fra grafikkortets navn:**

| Trin | Mål | Udgangspunkt |
|---|---|---|
| **Tablet** | Tab A11 næsten fuldt | I dag `LAV_KVALITET` (fast, forsigtigt). Skal kunne skrue op, så langt den kan holde ca. 30-60 billeder/s. |
| **Normal** | jeres Iris Xe næsten fuldt | Det, pc'en får i dag. Målt til 10-12 ms pr. billede (se målingerne nederst), så her er kun lidt luft. |
| **Høj** | RTX 4060-laptop | Skygger i højere opløsning og blødere (PCF), mere detalje i landskabet tæt på, flere partikler (fontæner, regn, asteroider), skygger i kroge (SSAO), højere pixelRatio. |

- Programmet måler de første ca. 3 sekunder på en skærm, vælger trin og går selv ned igen, hvis det hakker. En kontakt (Automatisk, Tablet, Normal, Høj) gemmes i localStorage (`docs/kode/gemte-data.md`).
- Ærligt i hjælpen: browserens grafik (WebGL) bruger ikke strålesporing; Høj giver "mere af alt", ikke et spil. WebGPU er ikke en del af opgaven.
- Lav shaderne på forhånd (under toningen), så rykkene ved indlæsning bliver mindre (målingerne viser 25-66 ms for nye shadere).
- Første scene: Stå på månerne (Europa, Enceladus, Titan). Mars bagefter, hvis det er billigt. Titans kant ved Vid Flumina med mere dybde og detalje med Høj.
- Krav: mål med `?maal` på alle tre trin i testbrowseren, skærmbilleder før og efter, 5-10 tjek (kontakten, at trinet går ned igen, at Tablet ikke bliver tungere end i dag uden måling), en guide i `docs/ikke-afproevet.md` til jeres tre målinger (Tab A11, Iris Xe, RTX 4060, ca. 5 min pr. maskine), `/faerdig`, PR og merge.

## Session 2: "Måner · Jorden tæt på" (Opus, effort xhigh: nye shadere, og det er det største løft for "wow")
Startes, når session 1 er merget, og helst efter jeres tre målinger. Læs drejebogens afsnit 6 og 9 (`docs/drejebog-maaner-landing.md`), `docs/kode/maaner-staa.md`, `docs/kode/maaner-huygens.md` og tjekliste E.

**Hvorfor det ser kedeligt ud nu:** Kortene fra rumsonderne er i bedste fald nogle meter til hundreder af meter pr. punkt. De første 30-50 m foran kameraet er derfor strakt ud og bliver bløde (Europa lignede sand). Ingen sonde har set Europa eller Enceladus tættere på, så detaljen tæt på skal **laves**, men laves troværdigt og ærligt.

**Det, der skal til (i den rækkefølge, de giver mest):**
1. **Detaljeteksturer og -normalkort**, der tones ind tæt på kameraet (0-50 m) og ud igen længere væk: is med revner, korn og rim (Europa), fin, frisk sne (Enceladus), våd, mørk jord med rundede småsten (Titan). Fri licens eller lavet med støj i shaderen. Uden synlige gentagelser (blandet i to skalaer og drejet).
2. **Små genstande** spredt tæt på (instanser): isblokke og flager med kanter (Europa), snedriver og blokke (Enceladus), rundede isstene på 5-15 cm (Titan). Fast frø, kun inden for ca. 50 m.
3. **Lyset på den lille skala:** glimt på is (spekulært), mørkere i fordybninger (lokal skygge i kroge) og lange skygger fra stenene i lavt sollys.
4. **Med Høj:** finere geometri tæt på (flere trekanter og forskydning) og skarpere skygger fra småtingene.

**Det, vi ved, og det, vi laver (ærligt i "Ærligt talt"):**
- **Titan:** Huygens landede 14. januar 2005 og tog rigtige billeder af jorden: rundede "sten" af is på ca. 10-15 cm og en orange, diset himmel (tjek tallene, `/faktatjek`). Brug dem som forbillede. Det er det tætteste, nogen har set en flade så langt væk.
- **Europa og Enceladus:** Ingen billeder tættere på end ca. nogle meter pr. punkt. Detaljen tæt på er lavet ud fra, hvad forskerne mener (is, salte, frost, måske isspir), og det skal stå.

**Også Mars (jeres ønske 8. december 2026): Jezero og Gale i Stå på Mars, og andre steder, hvor man står på jorden** (spor Solsystemet, `docs/kode/staa-paa-mars.md`, `docs/erfaringer/staa-paa-mars.md`). Her er der meget mere at gå efter: rovernes egne billeder (Perseverance i Jezero, Curiosity i Gale) viser sten, sand, grus og lagdelt klippe tæt på, og HiRISE-kortene er ca. 25 cm-1 m pr. punkt. Brug dem som forbillede (fri licens fra NASA/JPL). Kan tages som en egen session ("Solsystemet · Jorden tæt på Mars") efter månerne, så Mars' billeder og tests kan måles uændrede før og efter i hver sin PR. Spørg orkestratoren, hvilke andre steder det giver mening (fx Huygens' landingssted).

**Krav:** skærmbilleder før og efter af de første 30-50 m på alle tre måner på Normal og Høj, med lavt sollys og i modlys, ydelsen på Normal må højst stige ca. 2 ms pr. billede (Iris Xe), Tablet-trinet skal have en let udgave, wow-runde med det ærlige svar på "ville en 13-årig sige wow?", `/faktatjek`, `/faerdig`, PR og merge.

## Jeres målinger på Iris Xe (laptop, 1536×864, devicePixelRatio 1,25, lærred 1920×1080)
- **Stå på Enceladus, 7. december 2026:** 60 billeder/s, grafikkortet 10 ms pr. billede, værst 28 ms, teksturer højst 190 MB, 10 ryk over 50 ms (alle ved indlæsning: enceladus-8k.jpg 604 ms, nye shadere).
- **Titan med "Ned til søen" og regn, 8. december 2026:** 60 billeder/s, grafikkortet 12 ms pr. billede, værst 31 ms, 99 % under 22 ms, teksturer 70 MB nu og højst 232 MB, 3 ryk over 50 ms (alle ved indlæsning: nye shadere 28 og 25 ms).
- **Det betyder:** Iris Xe har ca. 4-6 ms luft pr. billede (af 16,7). Den er tæt på sit loft på "Normal", så den bør blive trinet "Normal" (jeres ønske 8. december: tre trin, Tablet til Tab A11, Normal til Iris Xe og Høj til en RTX 4060-laptop). Rykkene ved indlæsning kan gøres mindre ved at lave shaderne på forhånd (fx under toningen).
