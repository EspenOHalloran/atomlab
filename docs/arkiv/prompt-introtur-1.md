# Prompt: Introturen (1), drejebogen

*Skrevet 24. december 2026 af orkestrator (30). **Jeres go 24. december kl. ca. 08.38: "Ja, start drejebogen med 'Du er lavet af stjerner'"**. **Model: Opus. Effort: xhigh** (drejebog). Spor: Forløb. Kun dokumenter og billeder, ingen kode i programmet. Én PR.*

## Jeres ord (24. december 2026)
- "Hvis jeg gerne vil vise atomlab til min familie og måske generelt lave en intro-rundtur der viser noget fra alle dele af atomlab. Gerne de mest imponerende steder. Kan vi lave sådan en intro rundtur med fuld wow?"
- "Den skal på sigt kunne fungere som en trailer eller teaser for alle nye. Men det er ok at den første udgave er lavet til mig og min familie. Er der nogle steder der skal løftes med blender, så gør vi det."

## Rammen
**Fortællingen "Du er lavet af stjerner" er valgt af brugeren.** Længden og scenerne er orkestratorens forslag og må gerne laves bedre: ca. 3-4 minutter, cellen og DNA'et, molekylerne og atomet, Stjerneovnen, stjernen der eksploderer, det sorte hul og hjem gennem Solsystemet, stjernernes stregkoder, bøgerne og gåderne, og til sidst "Hvor vil du hen?" med en knap til hvert sted. Den kører selv, med pause, næste og stop.

## Prompt (kopiér)
> Navngiv chatten "Forløb · Introturen: drejebogen". Gren: `claude/introtur-drejebog`, fra `origin/main`. Læs denne fil (`docs/prompt-introtur-1.md`), `docs/retning.md`, `docs/stilguide.md`, `docs/kode/forloeb.md`, `docs/erfaringer/forloeb.md`, `docs/erfaringer/blender.md` og `docs/plan-grafisk-loeft.md` (køen). Ret ikke i koden.
>
> 1. **Vælg stederne ved at se dem:** Tag skærmbilleder af 2-3 kandidater fra hver af de syv verdener (kun kandidaterne, i pc-størrelse, og de valgte også som tablet). Vælg efter, hvad der ser flottest ud, og ikke efter beskrivelserne i dokumenterne. Skriv ærligt, hvad der ikke er flot nok endnu.
> 2. **Skriv `docs/drejebog-introtur.md`:** kernesætningen, scenerne (sted, kameraets vej, sekunder, højst én kort sætning på skærmen), overgangene mellem dem, slutningen "Hvor vil du hen?" og en kort udgave på 45-60 sekunder, der senere kan være trailer for alle nye. Sig, hvilke dele der ikke er med, og hvorfor. Fakta efter `/faktatjek`.
> 3. **Teknikken:** Find ud af i koden, om skærmene kan hentes på forhånd og skiftes uden ventetid (`js/main.js`, `js/skaerme.js`, `js/gaa.js`, `js/scene3d.js`), og hvad det koster i hukommelse på Tab A11. Kan det ikke lade sig gøre, så foreslå en overgang, der skjuler det. Sig også, om Forløb-klodsen kan bruges, eller om turen skal have sin egen.
> 4. **Blender:** Brugeren har sagt ja til at løfte steder, der trænger. Vurdér hvert valgt sted efter listen i `docs/erfaringer/blender.md`, og lav en liste i rækkefølge efter, hvor meget turen vinder. Kun det, der ses tydeligt i turen. Én model ad gangen, og hver model får sin egen session. Tjek, hvad der allerede er lavet eller i gang.
> 5. **Byggetrin:** Del arbejdet op i små PR'er, så den første udgave til familien kan vises tidligt, også før Blender-løftene er færdige.
> 6. **Spørgsmål til brugeren:** højst fem, med anbefalingen først. Byg intet. Brugeren skal se drejebogen og billederne først. Læg et samlet billede af de valgte steder i `docs/introtur/`.
> 7. Commit, PR og merge, og skriv til orkestratoren med de vigtigste valg og spørgsmålene.
