# Prompt: Strøm og magneter PR 3, Resten af laboratoriet

**Brugt 23. december 2026.** Delt i to: 3a Dynamoen er lavet. Næste er [PR 3b](prompt-strom-3b.md).

*Skrevet 23. december 2026 af sessionen PR 2b. Kræver et go fra jer eller orkestratoren. Tag helst prøven af turen (nr. 48 og 50 i [Ikke afprøvet](arkiv/ikke-afproevet-25-dec-2026.md)) først, for den kan ændre trin 4 og 5.*

> Spor Strøm og magneter, PR 3 "Resten af laboratoriet". Navngiv chatten "Strøm og magneter · PR 3: Laboratoriet". Ny gren fra `main`. Opus, xhigh. Er det for meget til én session, så del den: 3a Dynamoen (det meste er bygget), 3b Elektromagneten og udfordringerne.
>
> **Læs:** docs/lige-nu/strom.md, docs/plan-strom.md, docs/kode/strom.md, docs/drejebog-strom.md afsnit 4-6, docs/fakta-strom-og-lys.md afsnit 3 og 5, docs/stilguide.md B7, B8, B16 og B19, og fælderne i docs/erfaringer/fakta-faelder/straom-lys-ild-venus.md. Af koden: `js/strom.js` (`visBord`, `ting`, `navneNu`, `panel`, `slut`), `js/data/strom.js` og `#strom` i `index.html`. `spole.js`, `moelle.js` og `bord.js` med `grep`. Læs ikke hele tjeklisterne og drejebogen: Sessionen før brugte 200.000 tokens på at læse.
>
> **Byg:**
> 1. **Tre borde i venstre panel:** "Nålen", "Elektromagneten" og "Dynamoen". Højst fem valg i alt i panelet (skyderen "Strøm" og "Magnetfelt" kun, hvor de virker). Stien i toplinjen siger bordet (`visSti`), og kameraet glider mellem bordene.
> 2. **Dynamoen:** spolen fra trin 4 og vindmøllen fra trin 5, med et skift mellem dem. Fysikken og trækkene er der allerede (`lavSpole`, `lavMoelle`). Panelet viser spændingen (roligt tal, stilguiden A10) og, hvad man ser. Efter turen skal "Leg med strømmen" åbne det bord, man slap på, så stilguiden B7 er opfyldt.
> 3. **Elektromagneten:** en spole om et søm af jern, skyderen "Strøm" og clips, der hænger på og falder af. Flere ringe eller mere strøm løfter flere. Slå op, før teksten skrives: hvad jernet gør, og hvorfor magnetismen forsvinder, når der slukkes (William Sturgeon 1824 står i fakta).
> 4. **Kortene:** "Hvorfor kun, mens magneten bevæger sig?" og "Hvor hurtigt løber elektronerne?". "Vil du vide mere?" får Lenz' lov, vekselstrøm og Faraday 1831. Højst fire kort pr. bord.
> 5. **Udfordringer** (stilguiden B16): Løft ti clips. Få nålen til at stå stille med strømmen tændt (ledningen på tværs, `udslag({ drejet: 90 })` er klar). Hold lampen tændt i ti sekunder.
> 6. **Ordene** elektromagnet, induktion og vekselstrøm i Ordbogen (`js/data/ordbog.js` og `ordbogliste.js`). `/faktatjek` på alle nye tekster.
> 7. **`tests/strom.mjs`:** 5-8 nye tjek (et bordskift midt i et træk, clips mod strøm, udfordringerne, turens slutning åbner det rigtige bord). Nye filer i `js/strom/` skal ind i listen i `tests/koer-alle.mjs`.
>
> **Pas på:** Lampen må højst blinke tre gange i sekundet (`MØLLE.mest`). Et bord, der ikke er fremme, må ikke røre lampens lys (spolen og møllen deles om ét). Linjen og panelet på 844×390. `js/data/ordbog.js` og `js/skaerme.js` får `--ændret` til at køre næsten hele samlingen (ca. 30 min), så saml de rettelser, og kør den én gang til sidst.
>
> **Til sidst:** docs/kode/strom.md, sporets fil, prøvelisten, og prompten til PR 4 (links begge veje, drejebogens afsnit 7, alle størrelser og ydelsen). `/faerdig`, PR og merge.
