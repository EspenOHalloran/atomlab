# Prompt: Introturen, hele turen med rød tråd og Høj kvalitet

*Skrevet 24. december 2026 kl. ca. 19.15 dansk tid af orkestrator (34) efter brugerens ord om den korte udgave. **Model: Opus. Effort: xhigh.** Spor: Forløb. Afløser rækkefølgen i [prompt-introtur-3.md](prompt-introtur-3.md), men tabellen over dørene og "Pas på" dér gælder stadig.*

## Brugerens ord (24. december 2026, efter at have set `#introtur:kort`)
> "Angående intro så er den set, men jeg synes ikke vi kommer hele vejen rundt. Eksempelvis ingen opdagelser. Og jeg forstår ikke helt koblingen fra supernovaer til enceladus - der mangler lidt rød tråd. Det sorte hul lignede ikke højeste kvalitet. Kan man vælge høj kvalitet til intro? Jeg regne rmed at vise det fra geforce pc på 4k fjernsyn. Arbejd videre med det. Det må gerne være dobbelt så langt eller mere."

Det er et go til at bygge videre. Den skal vises for familien fra en pc med GeForce på et 4K-fjernsyn, så pc'en i 4K er vigtigst nu og tabletten bagefter. Der er ikke sagt noget om tempo, ventetid eller tekst, så det er ikke godkendt og ikke afvist.

**Samme aften:** "Der må gerne bruges blender og xhigh hvis du skønner det fordelagtigt". Orkestratorens skøn: xhigh til alle tre opgaver. Blender til hylden med bøger (træ, læder og guld), som er turens fladeste billede. Ikke til det sorte hul, stjernerne og skyerne, som er lys og gas og laves bedst i en shader.

## Session 1: Den røde tråd, stjernerne og valget af kvalitet (gren `claude/introtur-2`)
1. **Den røde tråd først (kun dokument, højst en halv time).** Ret afsnittet "Scenerne" i [drejebogen](drejebog-introtur.md): Hver scene skal svare på den forrige eller stille det næste spørgsmål, så man kan sige "derfor" mellem to scener. Den korte udgave sprang fra det sorte hul til Enceladus, fordi den nye stjerne og Saturn var skåret væk. Kæden er: atomer kastes ud → resten bliver til nye stjerner og planeter → sådan blev vores solsystem til → så langt kan man komme ud i det og stå på isen → hvordan ved vi alt det (stregkoden, bøgerne) → noget ved ingen endnu → tilbage til dig. Er en scene kun med, fordi den er flot, så giv den en grund i teksten, eller tag den ud. Højst én kort sætning pr. scene. Længden: ca. 3-4 minutter.
2. **Hele vejen rundt:** Alle syv verdener skal med, og Opdagelserne (hylden og en bog, der åbner sig) og Gåderne skal være der. Hylden er flad i 2D i dag. Find det flotteste, der kan vises nu (fx en af bøgernes tegninger i bevægelse), og vent ikke på hylden fra Blender. Den bygges i sin egen session, så lav scenen, så hylden kan skiftes ud bagefter.
3. **Kvalitet på startkortet:** Et lille valg af grafik med "Høj" på pc. Trinnene findes (`js/grafiktrin.js`: `vælgGrafik`, `grafiktrin`, i dag kun i menuens hjælp). Valget må gerne gælde kun, mens turen kører, så brugerens egen indstilling ikke ændres (turen gemmer intet). På touch vises valget ikke. Undgå et skift midt i turen.
4. **Byg de scener, der binder historien sammen, først:** 9 (en ny stjerne), 10 (Saturn i modlys), 13 (Opdagelserne) og 12 (stregkoden). Så 14 (Gåderne) og "Hvor vil du hen?". Merge, så snart `#introtur` er en hel historie, der kan vises, også selv om scene 2, 3 og 5 mangler. Push efter hver scene.
5. Skriv prompten til session 2 i `docs/prompt-introtur-5.md`.

## Session 2: Vejen ind i kroppen
Scene 2, 3 og 5 (cellen, kernen, carbonatomet) og carbon-øjeblikket i fuld længde. Bagefter finpudsning efter brugerens ord.

## Særskilt opgave: Det sorte hul i højeste kvalitet (spor Solsystemet og Kosmos, gren `claude/sorthul-4k`)
Ejer `js/kosmos/linse.js` og `js/kosmos/sorthul.js`. Kan køre samtidig med session 1, som ikke rører de to filer.
- **Mulig årsag, ikke målt:** `linse.js` har dynamisk opløsning. Den skruer `skala` ned (til 0,4) under 45 billeder i sekundet, og et ryk ved et sceneskift kan måske udløse det, så hullet er sløret resten af de 7 sekunder. I 4K er der også fire gange så mange pixel. `LINSE_PC` læser heller ikke grafiktrinnet Høj. Find årsagen, før noget rettes.
- Mål og billeder i 3840×2160 (`deviceScaleFactor` 1 og 2), både i turen og i Kosmos.
- Lav et trin til Høj (flere skridt, finere skive og stjerner), og hold den dynamiske opløsning fra i de første sekunder efter et skift.
- Se også, om skiven kan blive flottere (tråde, dybde og lys). Vurdér Blender ærligt (svaret er sandsynligvis nej: lysbøjningen skal regnes for hver pixel).
- Testbrowseren har intet grafikkort, så farten på GeForce kan kun brugeren måle.

## Fælles
- `/faktatjek` på alle nye sætninger. "Når kæmpestjerner dør, kaster de atomer ud i rummet", "Midten kan blive til et sort hul" og "Sådan en sky blev til vores solsystem" er ikke slået op endnu. Fælderne står i drejebogen under "Fakta".
- Den korte udgave (`KORT`) må ikke ændre sig, undtagen det sorte huls kvalitet og valget på startkortet.
- Tag arket (`introtur-ark.mjs`) i pc-størrelse, og ét billede i 4K af de nye scener. Kør kun `--ændret`, én gang til sidst.
- Brugerens ord "wow-svar før merge" gælder.
