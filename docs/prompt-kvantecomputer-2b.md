# Prompt: Kvantecomputeren K2, anden halvdel (turens trin 1)

**Færdig 25. december 2026.** Næste er [K3](prompt-kvantecomputer-3.md).

*Skrevet 25. december 2026 af K2's første session, som stoppede ved 350.000 tokens. Spor: Kvantefysik. **Model: Opus. Effort: høj.** Fortsæt på grenen `claude/kvantecomputer-k2` (`git fetch origin claude/kvantecomputer-k2 && git checkout claude/kvantecomputer-k2`, og merge `origin/main` ind). Én PR for hele K2.*

Navngiv chatten "Kvantefysik · Kvantecomputeren K2: Turens trin 1".

**Læs:** [prompten til K2](prompt-kvantecomputer-2.md) (kravene gælder stadig), [kode/kvante-4.md](kode/kvante-4.md) (kuglen og maskinen), [drejebogen](drejebog-kvantecomputer.md) afsnit 3 trin 1, [fælderne](erfaringer/fakta-faelder/kvantecomputer.md), temperaturerne i [kvantecomputeren.md](fakta-kvantefysik/kvantecomputeren.md), "Genbrug" og faldgruberne i [blender.md](erfaringer/blender.md), `js/kvante-kugle.js`, `js/kvante/maskine.js` og `js/blender/hent.js`. Stilguiden A6, A10, B2, B5, B9, B18 og B20 og tjekliste D, E, E3 og F.

## Lavet
- Skitsen ([billedet](blender-proeve/kvantecomputer-skitse.jpg)) har fået go af orkestratoren.
- Maskinen er bygget, bagt og set i browseren alene: `node tests/vaerktoejer/kvante-maskine.mjs pc|tablet` (8 sekunder, billeder i `tests/billeder/kvante-maskine`). De tre rettelser er lavet (runde buer, lyse qubits, ramme i ét stykke).
- **Ikke lavet:** Den er ikke koblet til turen. `js/kvante-kugle.js` og turens tekster er uændrede, og ingen tests er kørt.

## Valgt af orkestratoren 25. december 2026 (kan ændres af jer)
1. Byg i skitsens form. Guldet lige så varmt og lyset lige så stort og blødt. Bliver pladerne flade i browseren, så brug bagt lys eller skygge i teksturen, før formen gøres enklere.
2. Skiltet: grader over det koldeste, noget kan blive, med °C på de to øverste plader. Forklar det én gang, kort (det koldeste er ca. −273 °C). "ca." ved alle målte tal undtagen stuens 20 °C. "Ærligt talt" eller nørd-teksten siger, at tallene er fra én rigtig maskine, at andre afviger lidt, at 0,015 er med ledninger, og at formen er vores egen. "Kelvin" må gerne stå i nørd-teksten.
3. Kun ét sammenligningspunkt ad gangen. Send et ark fra browseren (pc og tablet), når trin 1 virker. Vent på, at orkestratoren skriver, at main er åben.

## Mangler
1. **Guldet:** Pladernes oversider er stadig lidt matte. Prøv en svag, sløret spejling af ledningerne bagt ind i `maskine-lys.webp` (`bag_plader`), og sammenlign med skitsen. `VARM_VÆG` i `maskine.js` er det, pladerne spejler. Nogle stænger er mørkebrune, fordi de spejler den mørke side.
2. **Hentningen** med `lavHentModel` ("Henter kvantecomputeren …", modulet hentes inde i `hent`) og en enkel nødløsning i koden (plader, stænger og chip som simple former). Maskinen hentes kun til trin 1.
3. **Turens trin 1 `maskine`** (forslag, ikke bygget):
   - *Spørg:* "Det her er en kvantecomputer. Normalt er den lukket inde i en stor dåse, men vi har taget den af. Det, den regner med, sidder helt nederst."
   - *Gør:* "Træk ned langs den gule pil, til du ser chippen, og hold øje med kulden."
   - *Så:* "Jo længere ned, jo koldere. Chippen er ca. 180 gange koldere end rummet mellem stjernerne, og den regner med qubits."
   - *mereSpørg:* "Hvorfor skal den være så kold?" *mere:* "Varme skubber til qubits, så de regner forkert. Derfor skal de være så kolde. Selv her laver de fejl."
   - *Pilen:* en gul skinne med en ring i scenens højre side (DOM, `role="slider"`, også piletaster), så ringen følger fingeren præcis. Et lodret træk i scenen gør det samme. Hele turen ned skal kunne nås i ét træk.
   - *Kameraet* (0-1 langs pilen): hele maskinen, så ind til øverste plade, ned gennem pladerne med en langsom drejning og til chippen. Slå `verden.styring` fra imens. Kameraets mindste afstand er 4, derfor `SKALA` 3.
   - *Til sidst* går kameraet ind i den midterste qubit (`sætQubits(1)`), et skær vokser frem, og kuglen med pilen kommer ud af det. Så er kuglen fremme i Så og i trin 2.
4. **Skiltet:** 293 · ca. 35 · ca. 3 · ca. 0,9 · ca. 0,08 · ca. 0,015 (levende tal, fast bredde). Mellem pladerne glider tallet, og ved en plade står det præcis. 20 °C og ca. −238 °C ved de to øverste. Sammenligning: "Som i stuen", "Ca. som på Pluto" (NASA: −226 til −240 °C, fundet i en søgning 25. december 2026), "Ca. som rummet mellem stjernerne", "Koldere end rummet mellem stjernerne". Tjek dem med `/faktatjek`. Boomerang-tågen er ikke slået op.
5. **Trin 2's `spørg`** bliver: "En almindelig computer regner med 0 og 1. En qubit er en pil: Op er 0, og ned er 1."
6. **Ordbogen:** qubit og kvantecomputer. "Vil du vide mere?" og "Ærligt talt" i `index.html` (kun `.kv-kun-kugle`).
7. **Testen** `kvante-kugle`: Turen har nu tre trin, og "præcis ét gæt" kigger på `trin[1]`. Nye tjek: trækket ned, tallet og sammenligningen ved hver plade, nødløsningen og modulet og filen holdt tilbage hver for sig, oprydningen ved et skærmskift midt i trækket.
8. **Slut** som i prompten til K2: `/faerdig`, arket, status, og prompten til K3. Skriv i K3-listen, at maskinen også bør kunne ses frit i laboratoriet (stilguiden B7).
