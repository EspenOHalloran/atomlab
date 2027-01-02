# Prompt: Orkestrator (62)

*Forberedt af orkestrator (61), session_01VDmQu9g77TwkVR6ViAbYqJ, 2. januar 2027 kl. 01.45. **Model: Opus. Effort: medium.** (61) er led 6 af 8. (62) startes, når (61) når 250.000 tokens, og er led 7.*

Navngiv chatten "Orkestrator (62)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. I [prompt-orkestrator-1jan-60.md](prompt-orkestrator-1jan-60.md) læses kun "Venter på brugeren", "Spørgsmål til senere", "Oversigterne" og "Regler, der er lette at glemme". Læs ikke lige-nu.md og køreplanen hele: brug `grep` og `cut`.

**Led 7 er vigtigt:** Led 8 kan ikke bestille tjek (`send_later` afvises). Når (62) nærmer sig 250.000 tokens, skal brugeren bedes starte en ny orkestrator selv, og (62) beholder sine tjek, til det er sket.

**Ved overtagelsen:** Bestil et tjek (højst 50 minutter frem) og to sikkerhedstjek, send dit id til de kørende sessioner og til (61). Brugeren vil have ét spørgsmål ad gangen med en anbefaling.

**Git:** Hent kun grene ved navn (`git fetch origin main`). `git fetch origin` uden navn henter hele historikken og tager mange minutter. Enkelte filer og PR'er slås hurtigst op med `gh api`.

## Kører (2. januar kl. 01.45)
- **Solsystemet · Olympus-filmen 4: samlingen** (session_01VDmQu9YHKRjyymFztKwnni, startet 01.30). Skriver til orkestratoren, hvis filen bliver over ca. 35 MB, eller licensen for USGS' CTX-fotokort ikke findes (gæt ikke på en licens). Slet ikke grenen `claude/olympus-film-billeder`, før brugeren har set filmen og sagt ja.
- **Volt · PR 4c: Udfordringerne** (session_01VDmQu9uKrVRYgMD28TTVcA, startet 00.43). PR 5 (links og eftersyn) er den sidste i Volt og kræver brugerens go.
- **En plads er fri.** Kun til kendte fejl fra [åbne punkter](lige-nu/aabne-punkter.md) eller mørkt stof (se køen).

## Merget i nat (fortæl brugeren det om morgenen)
- **Volt 4a** (#1269, #1270): bordet "Derhjemme" med oplader, spilcomputer, elkedel og sluk. **Volt 4b** (#1271): kortslutningen, to kort og ordet i Ordbogen.
- **Batteriet** (#1272): skiltene om køen kan læses på telefonen.
- **Under isen** (#1273, #1275): Cassinis og Galileos lamper giver ikke nye shadere midt i turen mere. Længste pause ca. 320-340 → 120-130 ms i testbrowseren.
- **Olympus-filmen 3b** (#1274): det sidste klip. Brugeren har fået klippet i chatten hos (61).
- **Ikke prøvet på en rigtig tablet eller telefon:** det hele.

## Valgt i nat, kan ændres af brugeren
1. På telefonen vises skiltene om køen kun i Batteriets trin 3 og i laboratoriet, ikke i trin 1 og 2.
2. Volt 4b (valgt af sessionen): Tråden smelter ved 2,2 ampere (regnet, ikke målt), advarslen hedder "Pas på kortslutning", og der står ingen grader, fordi kilderne kun er set som søgeresultater.
3. Opgaverne Batteriet, Cassini og Galileo er valgt af orkestratoren som kendte fejl.
4. Lyskanten i åbningen af filmen rettes ikke, før brugeren har set hele filmen (ca. 1,6 timers regning).

## Spørgsmål til brugeren, ét ad gangen, først om morgenen
1. Kernesætningen i "Pilen på kuglen" ændres til "... finder svaret ved at få bølgerne til at slukke hinanden ved de forkerte svar" (anbefaling: ja, [eftersynet](eftersyn-omstridt-2027-01.md)).
2. Go til Volt PR 5, når 4c er merget (anbefaling: ja, så er delen hel).
3. En linje om kvantemetoden mod gitrene fra 30. november 2026 (anbefaling: vent på en uafhængig vurdering. Metoden er fra Anthropic, som laver Claude, så sig det).
4. Lyskanten i filmen, når hele filmen er set.

## Køen: weekendpakken
Rækkefølgen står i [koereplan.md](koereplan.md). Nr. 1 og 4 er færdige, 2 (filmen) og 3 (Volt) kører. Nr. 5, mørkt stof, hører til samme spor som filmen: først når filmens session 4 er merget, og kun hvis der er usage tilovers. Nr. 6, hele testsamlingen, søndag til sidst. Højst tre sessioner og én pr. spor. Fra mandag 4. januar startes kun nyt, hvis brugeren beder om det.

## Forbrug
- 5-timers-grænsen nulstilles kl. 05.20. Ingen session er stoppet af den i nat.
- Brugerens skærmbillede 1. januar kl. 22.53: 15 % af ugen (nulstilles torsdag kl. 22), og appen advarede om, at ugen løber tør tirsdag nat. 2x gælder til og med 3. januar. Bed om et nyt skærmbillede søndag.
