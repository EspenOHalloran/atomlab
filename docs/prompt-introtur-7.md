# Prompt: Introturens to nye scener, det sidste før brugerens ja

*Skrevet 25. december 2026 af sessionen, der byggede stregkoden og gåderne (den nåede grænsen på 350.000 tokens). **Model: Opus. Effort: høj.** Spor: Forløb. Gren: `claude/introtur-4` (findes, fortsæt på den).*

## Prompt (kopiér)
> Navngiv chatten "Forløb · Introturen: arket af de nye scener". Fortsæt på grenen `claude/introtur-4`. Læs `docs/prompt-introtur-7.md` og gør det, der står. Læs ikke koden igen, medmindre noget skal rettes. **Lav IKKE PR eller merge:** Brugeren er lovet, at introen er uændret, til brugeren har set billederne og sagt ja. Send resultatet til orkestratoren med send_message, og vent.

## Status
- **Bygget og pushet:** Stregkoden (16 s, før bøgerne), Gåderne (12 s, efter bøgerne), solopgangens to sætninger, skiltene og musikken til den længere tur. Den korte tur er ikke rørt. Main med den nye hylde er merget ind.
- **Turen er nu 174 s** med slutkortet (før 146 s), ca. 3 minutter på startkortet. Med ventetiden mellem scenerne kommer slutkortet efter ca. 183 s.
- **`tests/introtur.mjs`: 26 OK, 0 fejl, og `tests/introtur-hylde.mjs`: 5 OK, 0 fejl** (begge efter at main med den nye hylde blev merget ind). `--ændret` er ikke kørt endnu.
- **`/faktatjek` er gjort** (kilderne står i drejebogens "Fakta"). Intet skulle rettes.

## Målt i testbrowseren (intet grafikkort, uden glød, 320 × 180. Det er ikke Tab A11)
| | Skift ind | Scenens midterste og længste billede | Ryk | Nye shadere og teksturer i scenen |
|---|---|---|---|---|
| Før (main): bøgerne | 2,4-2,5 s | 53-58 og 158-203 ms | 1 (2,9 s inde) | 0 og 0 |
| Før: solopgangen | 1,8 s | 19 og 36 ms | 0 | 0 og 0 |
| **Stregkoden** | 2,7 s (første scene i målingen) | 17 og 47 ms | 0 (før rettelsen 1 på 56 ms, da røret tændte) | 0 og 0 |
| Bøgerne bagefter | 2,4-2,7 s | 49-62 og 179 ms | 1 (det samme som før, 2,9 s inde) | 0 og 0 |
| **Gåderne** | 3,2 s | 17 og 29 ms | 0 | 0 og 0 |
| Solopgangen bagefter | 1,4 s | 17 og 27 ms | 0 | 0 og 0 |

Målt før den nye hylde kom ind i grenen. Med fuld grafik i testbrowseren tager det 17-20 s at gøre Gåderne klar (grænsen er 30 s), fordi der dér kun laves ét program pr. billede. En almindelig browser laver dem i baggrunden.

## Testet 25. december 2026 på 31a205b6 (før demoen kl. 15.30)
- `--ændret` og `introtur-hylde`: alle 12 tests består. Ryk på pc med den nye hylde: 0 i de to nye scener, 0 nye shadere og teksturer, bøgerne det samme ene som før.
- Skiftene enceladus → stregkoden → bøgerne → gåderne → solopgangen er filmet med fuld grafik: jævne toninger og ingen blink. Mellem scenerne er skærmen sort, til den næste er klar.
- 4K i Høj: [stregkoden](introtur/stregkoden-4k.jpg) og [gåderne](introtur/gaaderne-4k.jpg). Farten i 4K kan ikke måles i testbrowseren.
- Punkt 2 mangler tablet og main med den nye hylde. Punkt 3 (arket) laver orkestratoren.

## Mangler (i rækkefølge)
1. Start serverne: `python3 -m http.server 8765` i grenen og en kopi af `origin/main` på 8766 (`git worktree`).
2. **Mål igen med den nye hylde, main og grenen hver for sig, intet andet samtidig:** `ADRESSE=http://localhost:8766 node tests/vaerktoejer/introtur-ryk.mjs enceladus solopgang 3 pc` og det samme uden `ADRESSE`. Det samme med `tablet` til sidst.
3. **Arket:** `introtur-kig.mjs stregkoden|gaaderne pc|tablet` (fx 1.9,4.2,8.5,15.4 og 0.4,3.4,6.5,9.6,11.6), skiftene ind og ud (tag et billede midt i skiftet, `introtur-film.mjs` viser hvordan) og hele turen med `introtur-ark.mjs pc`. Gem dem som `docs/introtur/stregkoden-gaaderne.jpg` og `docs/introtur/hele-turen-pc.jpg`. Se dem igennem.
4. `node tests/koer-alle.mjs --ændret --vis`, så `--ændret` i baggrunden og `/faerdig`. `js/blender/bagt.js` har fået én ny eksport, så testene af bordene fra Blender kan komme med.
5. Ret dette dokument og sporets fil, push, og send orkestratoren: stien til arkene, vurderingen, testresultaterne, tallene, længden og vejledningen nedenfor.

## Min vurdering indtil nu
- **Bedst:** Vejen af lys i Gåderne og viften af farver, der ender som fire streger på væggen. "Du er lavet af stjerner" kommer nu, lige når Solen bryder frem.
- **Svageste sted:** Prismet. Tæt på ses det mest som tynde hvide streger og ikke som glas (de er dæmpet i turen). Et prisme fra Blender ville være bedre, men det er nyt at se på og kræver et ja.
- **Ikke hørt af nogen:** Den nye overgang fra steppen til Morgenstemning (6,5 s inde i stregkoden). Den er valgt efter målinger. Lydfilerne fylder nu 3,4 MB (før 3,0, målet var ca. 3).

## Sådan ser brugeren scenerne
Siden viser dem først, når der er merget. Indtil da er billederne vejen. Efter merge: https://espenohalloran.github.io/atomlab/#introtur, tryk Start, og tryk så på højre piletast otte gange for at komme til stregkoden (ti gange til gåderne).
