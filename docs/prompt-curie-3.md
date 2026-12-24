# Prompt: Curies bog, C2 Turen, trin 1-2

## Status 24. december 2026 (halvfærdig på grenen `claude/curie-c2`, ingen PR)
*En session skrev koden og stoppede, fordi samtalen var blevet for stor. Den næste session bygger videre på grenen (`git fetch origin claude/curie-c2`), ikke forfra. Prompten nedenfor gælder stadig, men skriv ikke det, der allerede er lavet, igen.*

**Skrevet:**
- `js/data/opdagelser/curie.js`: `PRØVER` (7, 18 og 24, og hvor stor en del der er uran), målingen uden DOM (`nyMåling`, `målSkridt`, `roligHånd`, `pletFart`), `OPSLAG` med turen, `VEJE` og `FRI`. `påVej` er slettet. Titlen hentes med `bogMed('curie').titel` (ingen ring i importen).
- `js/data/forloeb/curie.js` (`STENEN`, id `stenen-der-straalede`), sat ind i `liste.js` mellem Ørsted og Einstein. `forløb` og `scene` står i `js/data/opdagelser.js`.
- `js/bog/curie.js` (rammen, de fælles klodser og laboratoriet), `js/bog/curie-skuffe.js` (trin 1) og `js/bog/curie-maaler.js` (trin 2).
- `style.css`: to linjer efter Bohrs (`.cu-raekke`, `.cu-proeve`, `.cu-naeste`, `.cu-saenk`).
- `tests/vaerktoejer/curie-billeder.mjs`: billeder af alle trin, hvor en styret mus trækker i loddet.

**Afprøvet:** Kun målingen i Node med simulerede hænder. Rolig, langsom, rystende, jævn, et hårdt ryk og knappen låser alle på 7, 18 og 24 efter 2,7-5,4 s, og rører man ikke loddet, låser den aldrig. Scriptet lå uden for repoet, så lav det om til en Node-test.

**Ikke afprøvet:** Tegningen er **aldrig kørt i en browser**. De tre filer i `js/bog/` har kun bestået `node --check`. Ingen skærmbilleder er taget, billedværktøjet er ikke kørt, og ingen af testene er kørt efter ændringerne.

**Mangler:**
1. Kør billedværktøjet (server på port 8765) på 1024×768, 844×390, 375×667 og med `rolig`. Ret fejlene, og lav wow-runden på billedet, der vokser frem.
2. Prøv loddet med styret mus på en lille skærm, med finger og med tastatur (hold Enter eller mellemrum på "Sænk loddet").
3. Tests i `tests/opdagelser.mjs` (punkt 7 i prompten). Antallet af ture går fra 33 til 34 (`ANTAL_TURE` i `tests/karrusel.mjs`) og bøger med en tur fra 8 til 9 (`tests/karrusel.mjs` linje 294 og `tests/opdagelser.mjs` linje 80). Tjekket af "på vej" på Curies forside i test 8 (ca. linje 3816) skal rettes, for linjen er væk.
4. Turens billede til forsiden: `billeder/ture/stenen-der-straalede.jpg` med en linje i `T` i `lav_ture.py` og i `KILDER.md`. `karrusel` kræver et billede til hver tur.
5. `/faktatjek`, `/faerdig`, dokumenterne og `docs/prompt-curie-4.md`, som prompten siger. Ingen af dem er begyndt.

**Lært og valgt undervejs:**
- **Loddets dybde er tallet.** Pletten er pulverets skub minus loddets dybde (`x = fart · t − d`), og uret går én omgang på 4 s. Søjlen er lige så høj, som loddet er sunket. Trækker man for langsomt, venter uret. Trækker man for hårdt, holder loddet igen. Efter 2 s tæt på nul gør loddet resten selv. Derfor er reserveplanen (pletten finder selv nul efter slip) ikke bygget.
- **Snyd til "Ærligt talt" (C8):** Hos Marie tyngede loddet mere og mere uden at synke ret meget, og uret ventede ikke.
- **Farven** (`STRÅL`, grøn) kommer først på saltet, når pladen har vist det, og på pulveret, når måleren har vist det.
- **"Rent uran"** kommer først, når uran er målt. Den lille cirkel under søjlen viser, hvor meget af pulveret der er uran (47 %, 85 % og 100 %, regnet af formlerne). At uransaltet er uranylnitrat med 6 H₂O, er vores antagelse: Tabellen siger kun "azotate d'uranyle". Tjek det i `/faktatjek`.
- **Teksterne** er lidt kortere end i drejebogen af hensyn til telefonen, og `om`, kernesætningen og opsamlingen er foreløbige, til C3 har stenen med.

*Skrevet 24. december 2026 efter C1 (spor Videnskabsfolkene). Andet af otte byggetrin (C1-C8, [drejebogens](drejebog-curie.md) afsnit 15). Mellemstor opgave, én PR. **Model: Opus. Effort: xhigh** (målingen skal føles rigtig første gang).*

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene. Byggeriet venter ikke på valgene i drejebogens afsnit 16: Uden et svar gælder anbefalingen.

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Curie C2: Turen, trin 1-2". Tjek først i `origin/main`, at C2 ikke er lavet (`git ls-tree origin/main js/bog/curie.js`). Ny gren `claude/curie-c2` fra `main`.
>
> Byg C2 fra `docs/drejebog-curie.md`: skuffen (wow 1) og måleren med loddet. Ikke trin 3 og laboratoriet (C3), gåden (C4) eller resten.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 1-3, 5, 12, 14, 15 og 16, `docs/kode/opdagelser-curie.md`, B2 i `docs/kode/opdagelser-bohr.md` (forbilledet for en halv tur), faktafilens afsnit 1 og 10 (`docs/fakta-videnskabsfolk/curie.md`), `docs/stilguide.md` A og B og tjekliste D, E og F. Se på `js/bog/bohr.js` med `grep` efter `lavFortælling`, `geo` og `fri`, ikke hele filen.
>
> Det, der skal laves:
> 1. **`js/bog/curie.js`:** `lavFortælling` med tynde, sorte streger. Kun det, der stråler, får farve, og først når pladen eller måleren viser det. Strålerne tegnes aldrig som pile uden mærket fra afsnit 3. Det, man kan trykke på, er lyseblåt (A7).
> 2. **Tallene uden DOM** i `js/data/opdagelser/curie.js`: uransalt 7, grønt uranoxid 18 og uran 24 (faktafilens tabel, aldrig OCR-teksten), og hvor hurtigt pletten løber ved hvert tal. Så kan Node regne efter, og C3 kan lægge de andre prøver til.
> 3. **Trin 1, skuffen:** gættet, skyerne og nætterne (ca. 3 s), mørkekammeret, og billedet, der vokser frem på ca. 4 s. "Vis mig". Med `ROLIG` tre stille billeder.
> 4. **Trin 2, måleren:** de tre pulvere, lyspletten, loddet (træk eller knappen "Sænk"), søjlerne og stregen "rent uran" ved 24. Målet er rundt (B5): Efter to sekunder tæt på nul hjælper det selv. Bliver det drilsk, så lad pletten finde nul af sig selv, når loddet er sluppet.
> 5. **`js/data/forloeb/curie.js`** (i `liste.js`) med teksterne fra afsnit 5. "Det så du" siger kun det, trin 1-2 har vist, og siger ærligt, at resten er på vej, til C3 er lavet. Tallene 52 og 9 og svaret må ikke røbes.
> 6. **`js/data/opdagelser.js`:** `forløb` og `scene`, og `OPSLAG` får fortællingen. Slet `påVej`. Så kommer "Begynd" af sig selv. Turen hedder det samme som bogen: Hent navnet fra `bogMed('curie').titel`, hvis det kan lade sig gøre uden ring i importen, ellers skriv ved begge, at de hører sammen.
> 7. **Tests** (`tests/opdagelser.mjs`): Node: tallene er tabellens, og trin 1-2 røber ikke svaret. Browser: loddet med mus, finger og tastatur, "Vis mig", `ROLIG` og telefon på langs. Brug `ståStille(page)` i stedet for faste pauser. Ret antallet af ture og bøger med en tur (`grep -rn "ture'" tests`).
>
> **Rør ikke** `js/vaerksted.js`, `js/reaktor.js`, `js/lys.js`, `js/data/fakta.js`, `js/data/hvorfor.js`, `js/data/citater.js` og `js/scene3d.js`.
>
> Afslut med `/faerdig` og `/faktatjek`, C2 i `docs/kode/opdagelser-curie.md`, kryds i drejebogens afsnit 15, status i sporets fil, prøven i "Ikke afprøvet" og `docs/prompt-curie-4.md` (C3, effort høj). Commit, PR og merge.

## Husk
- **Det mest usikre:** loddet. Det må ikke blive en prøve i fingerfærdighed. Prøv det selv med styret mus i en lille skærm, før resten bygges færdig.
- Becquerel opdagede strålingen, ikke Marie. Skuffen i trin 1 er hans, i Paris i 1896.
- Forsidens måler har en viser og siger selv, at Maries så anderledes ud. I trin 2 er det en lysplet.
- "Elektrometer" og "piezoelektrisk" bruges ikke (afsnit 12). "Radioaktiv" kommer først i "Det så du".
