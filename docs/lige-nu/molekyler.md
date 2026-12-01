# Lige nu: Molekyler

*Spor i [oversigten](../lige-nu.md). Kun én session ad gangen skriver her. Det forrige "Senest lavet" flyttes øverst i [arkiv/historik/molekyler.md](../arkiv/historik/molekyler.md). Højst ca. 5 KB. Sidst opdateret: 1. december 2026 (Ild 1 trin 3: ét bytte ad gangen).*

**Senest lavet (1. december 2026): Ild 1 trin 3, partnerbyttet ét bytte ad gangen (prøven 1. december, [proeven-svar-2026-12.md](../proeven-svar-2026-12.md) afsnit 2).** Byttet sker nu i fire bytter (vand til venstre, CO₂ til venstre, vand til højre, CO₂ til højre), ca. 3,2 s hver (ca. 13 s i alt, ca. 7 s med "Reducer bevægelse"): de tre atomer, der bytter, lyser op med en gul ring ("Bytte 1 af 4"), slipper deres gamle partnere og flytter sammen, og det nye molekyle står stille med navnet, et glimt og "Varme!". "Se det igen" står i turens linje under Så (én knap) og i luppens panel ("Træk dem igen" starter forfra). "Ærligt talt" siger nu "fire bytter, ét nyt molekyle ad gangen". Står stille under pause (testet). **Knaldgassen:** eftersyn mod B20 uden ændringer (alle gæt har svar, "Hvorfor …?" på det svære trin, Så slutter med navnet, opsamlingen er der). Koden i [kode/ild.md](../kode/ild.md). **Valgt af Opus (kan ændres):** Ét bytte er ét nyt molekyle (ikke to enkelte atomer), og "Næste ›" springer ikke byttet over.

**Forslag (venter på et go):** Knaldgassen kunne pege på den lettere tur først ("Tag 'Hvad brænder egentlig?' først", som Ild 1 peger på Molekyler). Det virker ikke i dag, for linket `før` åbner delen med `location.hash`, og man er allerede i Ild. Det kræver en lille ændring i `js/gaa.js` eller `js/forloeb.js` (start forløbet direkte, når delen er den samme).

**Valgt af orkestratoren 2026-11-18, kan ændres af jer:** tre PR'er (1: Kemi og bordet, 2: turen, 3: knaldgassen flytter til Ild), hele laboratoriet nu, ingen ★-udfordringer før prøven, NASA's billede af rumflammen først i forløb 2. **Valgt af Opus (kan ændres):** Gasbrænderens panel viser luften og soden, ikke temperaturer (kilderne er uenige). Ordbogens `plasma` fik ikke spørgsmålet "Er ild plasma?" (svaret bor ét sted: kortet i Ild).

**Til jer (valgt af Opus, kan ændres):** Begyndelsen har ingen ★-opgave. Anbefaling: Lad det være, til prøven har vist, om laboratoriet bliver brugt. Vil I have én, er forslaget "Prøv kuldioxid og nitrogen uden og med kalk".

*Noten til sessionen med forløbet som sti (17. november 2026, hvad Liv bruger af klodsen) står nu øverst i [arkiv/historik/molekyler.md](../arkiv/historik/molekyler.md). Begyndelsen behøvede ingen ændring i `js/forloeb.js`.*

**Status "prøve":** "Når atomer mødes", Livs ture 1, 2, 3 ("Kopien") og 4 ("Fejlen, der hjalp", 17. november 2026) delen "Begyndelsen" kortet "Hvor sikkert er et spor?" (18. november 2026) og delen Ild med turen "Hvad brænder egentlig?" (18.-19. november 2026, prøvet 28. november og 1. december, rettelserne er lavet) venter på prøven med sønnen (drejebogernes "Prøven", linjerne i [ikke-afproevet.md](../ikke-afproevet.md)).

**Jeres svar (9. november 2026):** Skærmbilledet af stigen blev godkendt: udseendet som nu, basernes farver A grøn, T rød, G gul og C blå, og resten af L1 blev lavet i samme session.

**Næste (venter på jeres go):**
- **Molekyler (Serie 1 nr. 3) er bygget** (14. november 2026). Det næste er prøven med sønnen. Idéen om et kort forløb "Vand af en gnist" (knaldgassen) og et om vandets form står i drejebogens afsnit 3.
1. **Ild 2 "Flammens form og farve"** (de fire rettelser efter prøven er lavet 28. november 2026): Ny session, Opus, høj effort, "Læs docs/prompt-ild-2.md" ([prompt-ild-2.md](../prompt-ild-2.md)). Prøv gerne rettelserne på tabletten først ([ikke-afproevet.md](../ikke-afproevet.md)).
2. Idéen "Rumfærgens blanding" (for meget hydrogen) i knaldgassen står i [ideer.md](../ideer.md).

**Lukket (artefaktet opdateres ikke mere, jeres ønske 22. november 2026):** Artefaktet "AtomLab Overblik" (https://claude.ai/artifact/XvHst1oGt3vZJ5ijsh8mpe) skal vise, at Molekyler M1-M4 er færdige. 8. november 2026 (M3) kunne det læses, men det er delt fra en anden organisation, så sessionen kan ikke rette i det. Det skal opdateres fra den konto, der ejer det.

**Jeres svar om testene (8. november 2026):** Testreglen bliver, som den er (`--ændret` vælger stadig alle tests, når en fælles fil er ændret). M2b blev merget, da de berørte tests var grønne efter den sidste merge af main (`byg-molekyler`, `vaerksted`, `byttebors`, `lag`, `ordbog`, `karrusel` og `molekyler`), uden at vente på en fjerde fuld kørsel.

Prøv gerne knaldgassen og "Del elektroner" på tabletten (listen i [ikke-afproevet.md](../ikke-afproevet.md)).

Prøv gerne Liv (også L2) på tabletten (listen i [ikke-afproevet.md](../ikke-afproevet.md)).
