# Introturens to nye scener: færdige og på `main`

*Skrevet 25. december 2026. Grenen er `claude/introtur-4`. Merget 25. december 2026 før demoen med brugerens ja (#1128 og #1129). Resten står i [prompt-introtur-8.md](arkiv/prompt-introtur-8.md).*

- **Billeder:** [de to scener, skiftene og tablet](introtur/stregkoden-gaaderne.jpg), [hele turen på pc](introtur/hele-turen-pc.jpg) og i fuld 4K [stregkoden](introtur/stregkoden-4k.jpg) og [gåderne](introtur/gaaderne-4k.jpg).
- **Længden:** 174 s med slutkortet (før 146 s).
- **Tests:** `--ændret`, 11 tests. `introtur` fejlede først sammen med andre (en scene på 1,2 s var forbi, før den blev målt). Testen er rettet, og den gav derefter 26 OK, 0 fejl både sammen med `opdagelser` og alene. De andre ti bestod.
- **Skiftene** fra Enceladus til solopgangen er filmet med fuld grafik: jævne toninger og ingen blink. Mellem scenerne er skærmen sort, til den næste er klar.
- **`/faktatjek`:** Intet skulle rettes (kilderne står i drejebogens "Fakta").

## Målt i testbrowseren (intet grafikkort, uden glød, 320 × 180, ikke Tab A11 og ikke 4K)
Main og grenen med den samme nye hylde, målt lige efter hinanden:
| Scene | Skift ind, før → nu | Midterste og længste billede nu | Ryk nu | Nye shadere og teksturer i scenen |
|---|---|---|---|---|
| **Stregkoden** | ny: 2,4 s | 17 og 52 ms | 1 (52 ms, da røret tændes) | 0 og 0 |
| Bøgerne | 3,1 → 2,4 s | 63 og 176 ms (før 64 og 256) | 1 (det var der også før) | 0 og 0 |
| **Gåderne** | ny: 3,3 s | 17 og 24 ms | 0 | 0 og 0 |
| Solopgangen | 1,5 → 1,4 s | 17 og 28 ms | 0 | 0 og 0 |

Farten i 4K på et rigtigt grafikkort er ikke målt.

## Vurderingen
- **Bedst:** Vejen af lys i Gåderne og de fire streger på væggen. "Du er lavet af stjerner" kommer, lige når Solen bryder frem.
- **Svageste sted:** Prismet. Tæt på ligner det tynde streger mere end glas. Et prisme fra Blender ville være bedre, men det er nyt at se på og kræver et ja.
- **Mindre ting:** Mælkevejen har en flad, grå plet bag Gåderne omkring 4 sekunder inde. Den hører til himlens eget kort og er der også uden for turen. Gådernes neonrør har små perler, når de ses skråt i 4K.
- **Ikke hørt af nogen:** Overgangen fra steppen til Morgenstemning (6,5 s inde i stregkoden). Lydfilerne fylder 3,4 MB (før 3,0).

## Sådan ser brugeren scenerne
Siden viser dem først, når der er merget. Indtil da er billederne vejen. Efter merge: https://espenohalloran.github.io/atomlab/#introtur, tryk Start, og tryk så på højre piletast otte gange for at komme til stregkoden (ti gange til gåderne).
