# Prompt: Orkestrator (62)

*Forberedt af orkestrator (61), session_01VDmQu9g77TwkVR6ViAbYqJ, 2. januar 2027 kl. 02.50. **Model: Opus. Effort: medium.** (61) er led 6 af 8. (62) startes, når (61) når 250.000 tokens, og er led 7.*

Navngiv chatten "Orkestrator (62)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. I [prompt-orkestrator-1jan-60.md](prompt-orkestrator-1jan-60.md) læses kun "Venter på brugeren", "Spørgsmål til senere", "Oversigterne" og "Regler, der er lette at glemme". Læs ikke lige-nu.md og køreplanen hele: brug `grep` og `cut`.

**Led 7 er vigtigt:** Led 8 kan ikke bestille tjek (`send_later` afvises). Når (62) nærmer sig 250.000 tokens, skal brugeren bedes starte en ny orkestrator selv, og (62) beholder sine tjek, til det er sket.

**Ved overtagelsen:** Bestil et tjek (højst 50 minutter frem) og to sikkerhedstjek, send dit id til de kørende sessioner og til (61). Brugeren vil have ét spørgsmål ad gangen med en anbefaling.

**Git:** Hent kun grene ved navn (`git fetch origin main`). `git fetch origin` uden navn henter hele historikken og tager mange minutter. Enkelte filer og PR'er slås hurtigst op med `gh api`.

## Kører (2. januar kl. 02.50)
- **Solsystemet · Olympus-filmen 5: lyden** (session_01VDmQu8L3anTJCSqoa86MbE, startet 02.43). Ingen Claude kan høre lyden, så brugeren skal selv bedømme den. Slet ikke grenen `claude/olympus-film-billeder`, før brugeren har set filmen og sagt ja.
- **To pladser er frie.** Anbefalet som den første (Småting, høj): **`opdagelser`, linje 1462** i [åbne punkter](lige-nu/aabne-punkter.md). Trykket på et gæt i trin 2 af Galileis bog blev ikke til noget tre gange (29. december og to gange 2. januar). Det kan være en rigtig fejl for brugeren og ikke kun testen. Find årsagen, før hele samlingen køres søndag. Derefter andre kendte fejl.

## Merget i nat (fortæl brugeren det om morgenen)
- **Volt 4a** (#1269, #1270): bordet "Derhjemme" med oplader, spilcomputer, elkedel og sluk. **Volt 4b** (#1271): kortslutningen, to kort og ordet i Ordbogen.
- **Batteriet** (#1272): skiltene om køen kan læses på telefonen.
- **Under isen** (#1273, #1275): Cassinis og Galileos lamper giver ikke nye shadere midt i turen mere. Længste pause ca. 320-340 → 120-130 ms i testbrowseren.
- **Volt 4c** (#1277): de tre udfordringer i laboratoriet. Kun PR 5 mangler i Volt ([prompten](arkiv/prompt-volt-5.md)).
- **Filmen over Olympus Mons** (#1274 og #1278): hele filmen, 45 sekunder, med undertekster og knappen "Se filmen" ved Olympus Mons på Mars. 33,6 MB i 1080p og 16,9 MB til touch. Lyden mangler. Ingen session har set den i bevægelse. Brugeren har fået filmen som fil i chatten hos (61).
- **Hele testsamlingen** er kørt to gange i nat: 119 af 120 (Volt 4c, `opdagelser`) og 121 af 121 (filmen, tre af dem først efter en genkørsel alene). Den skal stadig køres søndag til sidst.
- **Ikke prøvet på en rigtig tablet eller telefon:** det hele.

## Valgt i nat, kan ændres af brugeren
1. På telefonen vises skiltene om køen kun i Batteriets trin 3 og i laboratoriet, ikke i trin 1 og 2.
2. Volt 4b (valgt af sessionen): Tråden smelter ved 2,2 ampere (regnet, ikke målt), advarslen hedder "Pas på kortslutning", og der står ingen grader, fordi kilderne kun er set som søgeresultater.
3. Opgaverne Batteriet, Cassini og Galileo er valgt af orkestratoren som kendte fejl.
4. Lyskanten i åbningen af filmen rettes ikke, før brugeren har set hele filmen (ca. 1,6 timers regning).

## Spørgsmål til brugeren, ét ad gangen, først om morgenen
1. Kernesætningen i "Pilen på kuglen" ændres til "... finder svaret ved at få bølgerne til at slukke hinanden ved de forkerte svar" (anbefaling: ja, [eftersynet](eftersyn-omstridt-2027-01.md)).
2. Go til Volt PR 5, links og eftersyn (anbefaling: ja, så er delen hel).
3. En linje om kvantemetoden mod gitrene fra 30. november 2026 (anbefaling: vent på en uafhængig vurdering. Metoden er fra Anthropic, som laver Claude, så sig det).
4. Filmen: Er bevægelsen rolig, og skal lyskanten ca. 6 sekunder inde rettes? (Anbefaling: kun hvis den generer.)

## Køen: weekendpakken
Rækkefølgen står i [koereplan.md](koereplan.md). Nr. 1, 3 (Volt 4a-4c) og 4 er færdige, og 2 (filmen) mangler kun lyden. Nr. 5, mørkt stof, hører til samme spor som filmen: først når lyden er merget, og kun hvis der er usage tilovers. Nr. 6, hele testsamlingen, søndag til sidst. Højst tre sessioner og én pr. spor. Fra mandag 4. januar startes kun nyt, hvis brugeren beder om det.

## Forbrug
- 5-timers-grænsen nulstilles kl. 05.20. Ingen session er stoppet af den i nat.
- Brugerens skærmbillede 1. januar kl. 22.53: 15 % af ugen (nulstilles torsdag kl. 22), og appen advarede om, at ugen løber tør tirsdag nat. 2x gælder til og med 3. januar. Bed om et nyt skærmbillede søndag.
