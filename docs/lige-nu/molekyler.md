# Lige nu: Molekyler

*Spor i [oversigten](../lige-nu.md). Kun én session ad gangen skriver her. Det forrige "Senest lavet" flyttes øverst i [arkiv/historik/molekyler.md](../arkiv/historik/molekyler.md). Højst ca. 5 KB. Sidst opdateret: 2. december 2026 (Ild 2, PR 1).*

**Senest lavet (2. december 2026): Ild 2 "Flammens form og farve", PR 1: turen (Opus xhigh, jeres go 2. december med alle anbefalingerne, svarene står i [plan-ild-2.md](../plan-ild-2.md)).** Tre trin ved bordet: (1) skeen i den gule del bliver sort af sod og glider ud af flammen, så det sorte ses, (2) gasbrænderen: "Mere luft" tre gange (eller tryk på luftringen) gør flammen blå, med "Luftringen: lukket … helt åben" øverst i scenen, og (3) rumstationen: Flammen synker langsomt (ca. 3 s) sammen til en blå halvkugle med "Ingen op og ned …" øverst. "Det så du" med opsamlingen (røgalarmerne på rumstationen sidder ved luftens filtre). Ordbogen fik `sod`. Ild 1's vej 2 er nu "Næste tur: Flammens form og farve ›". Faktatjek: [fakta-ild/faktatjek-forloeb2.md](../fakta-ild/faktatjek-forloeb2.md). Kode: [kode/ild.md](../kode/ild.md). Test: `ild-forloeb2` (10 tjek). **Valgt af Opus (kan ændres):** Ild 2 starter af sig selv, når Ild 1 er taget. Kortet `ildGul` står ikke i laboratoriet (et fjerde spørgsmål i panelet, der siger det samme som panelerne "Sod" og "Luft nok"). Knappen hedder "Mere luft".

**Jeres fund i Begyndelsen (pc, 3. december 2026, trin 1 i Millers kolbe):** "Det kunne være lidt mere tydeligt, hvad der sker, når lynet slår ned, og mere tydeligt, hvilke molekyler der er hvad i forvejen. Teksten med molekylernes navne står et lidt mærkeligt sted" (nøglen `#begNøgle` nederst til venstre, langt fra kolben). **Jeres svar samme dag:** en kort plan (Opus, effort xhigh), skrevet efter Ild 2 PR 2 og Luk-rettelsen, og go til planen før noget bygges. Forslaget: Et molekyle i lynets vej brækker synligt i stykker, og stykkerne samler sig og synker ned i vandet (langsomt, B10), små skilte på ét molekyle af hver slags, og nøglen nederst forsvinder (B14).

**Valgt af orkestratoren 2026-11-18, kan ændres af jer:** tre PR'er (1: Kemi og bordet, 2: turen, 3: knaldgassen flytter til Ild), hele laboratoriet nu, ingen ★-udfordringer før prøven, NASA's billede af rumflammen først i forløb 2. **Valgt af Opus (kan ændres):** Gasbrænderens panel viser luften og soden, ikke temperaturer (kilderne er uenige). Ordbogens `plasma` fik ikke spørgsmålet "Er ild plasma?" (svaret bor ét sted: kortet i Ild).

**Til jer (valgt af Opus, kan ændres):** Begyndelsen har ingen ★-opgave. Anbefaling: Lad det være, til prøven har vist, om laboratoriet bliver brugt. Vil I have én, er forslaget "Prøv kuldioxid og nitrogen uden og med kalk".

*Noten til sessionen med forløbet som sti (17. november 2026, hvad Liv bruger af klodsen) står nu øverst i [arkiv/historik/molekyler.md](../arkiv/historik/molekyler.md). Begyndelsen behøvede ingen ændring i `js/forloeb.js`.*

**Status "prøve":** "Når atomer mødes", Livs ture 1, 2, 3 ("Kopien") og 4 ("Fejlen, der hjalp", 17. november 2026) delen "Begyndelsen" kortet "Hvor sikkert er et spor?" (18. november 2026) delen Ild med turen "Hvad brænder egentlig?" (18.-19. november 2026, prøvet 28. november og 1. december, rettelserne er lavet) og turen "Flammens form og farve" (Ild 2, PR 1 2. december 2026, PR 2 mangler) venter på prøven med sønnen (drejebogernes "Prøven", linjerne i [ikke-afproevet.md](../ikke-afproevet.md)).

**Jeres svar (9. november 2026):** Skærmbilledet af stigen blev godkendt: udseendet som nu, basernes farver A grøn, T rød, G gul og C blå, og resten af L1 blev lavet i samme session.

**Næste (venter på jeres go):**
- **Molekyler (Serie 1 nr. 3) er bygget** (14. november 2026). Det næste er prøven med sønnen. Idéen om et kort forløb "Vand af en gnist" (knaldgassen) og et om vandets form står i drejebogens afsnit 3.
1. **Ild 2, PR 2 "Luftstrømmen og fotoet"** (go givet 2. december 2026): ny session med prompten i [plan-ild-2.md](../plan-ild-2.md) afsnit 6 (Opus, høj effort, xhigh er tilladt). Det, PR 1 har lavet, og som PR 2 skal vide: Trin 3 `op` sættes ind i `ILD_2.trin` før `rum` (så bliver `rum` trin 4, og `om` og hjælpens "tre korte trin" skal sige fire). `rum`'s `så` og `mere` kan så bygge på prikkerne (planens tekst "prikkerne står næsten stille"). `DEL_2` i `js/ild.js` har allerede `fokus`, skiltene, `#ildSkift` og den langsomme tyngde (`RUM_FART`), og vejene er "Leg med flammen" og "Er ild plasma?" (kortet om kulilte bliver vej 3, højst tre veje). Testen `ild-forloeb2` tjekker 3 trin og skal rettes til 4.
2. Idéen "Rumfærgens blanding" (for meget hydrogen) i knaldgassen står i [ideer.md](../ideer.md).

**Lukket (artefaktet opdateres ikke mere, jeres ønske 22. november 2026):** Artefaktet "AtomLab Overblik" (https://claude.ai/artifact/XvHst1oGt3vZJ5ijsh8mpe) skal vise, at Molekyler M1-M4 er færdige. 8. november 2026 (M3) kunne det læses, men det er delt fra en anden organisation, så sessionen kan ikke rette i det. Det skal opdateres fra den konto, der ejer det.

**Jeres svar om testene (8. november 2026):** Testreglen bliver, som den er (`--ændret` vælger stadig alle tests, når en fælles fil er ændret). M2b blev merget, da de berørte tests var grønne efter den sidste merge af main (`byg-molekyler`, `vaerksted`, `byttebors`, `lag`, `ordbog`, `karrusel` og `molekyler`), uden at vente på en fjerde fuld kørsel.

Prøv gerne knaldgassen og "Del elektroner" på tabletten (listen i [ikke-afproevet.md](../ikke-afproevet.md)).

Prøv gerne Liv (også L2) på tabletten (listen i [ikke-afproevet.md](../ikke-afproevet.md)).
