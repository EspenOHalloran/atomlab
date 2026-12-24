# Prompt: Årstiderne, turen med ét gæt (B2)

*Skrevet 24. december 2026, da del A var færdig. Brugerens valg 23. december: "Tur først, så Stå i Danmark" ([review-aarstider.md](review-aarstider.md)), så B2 kræver ikke et nyt go. **Model: Opus. Effort: high.** Spor: Solsystemet. Én PR.*

## Prompt (kopiér)
> Navngiv chatten "Solsystemet · Årstiderne: turen (B2)". Gren: `claude/aarstider-tur`, fra `origin/main`. Læs `docs/prompt-aarstider-3.md` (hele), punktet om Årstiderne i `docs/kode/kosmos-2.md`, `js/kosmos/aarstider.js`, stilguidens B, tjekliste B, D og F, og `js/solsystem/overblik-forloeb.js` som mønster. Byg turen, kør `/faktatjek` på de nye tekster og `/faerdig` til sidst. Byg ikke "Stå i Danmark" (B1).

## Kernesætningen
"Efter fem minutter kan brugeren sige: Det er sommer, når vores halvdel hælder mod Solen, for så står Solen højt, og dagen er lang."

## Turen: fem trin (udkast, faktatjekkes)
| Trin | Scenen | Handling | Så (pointen) |
|---|---|---|---|
| 1 Afstanden (**det eneste gæt**) | Overblikket. **Afstandene på skiltene er skjult, til der er svaret**, ellers står svaret i scenen | Gæt: "Hvornår er Jorden tættest på Solen?" Midt om sommeren · Omkring nytår (rigtigt, ca. 3. januar) · Altid lige tæt. Kør så Jorden rundt | De to afstande kommer frem (152 og 147 mio. km). Vi er tættest på midt om vinteren, så afstanden kan ikke være forklaringen |
| 2 Aksen | Overblikket, de fire kloder | Træk Jorden et år rundt med datoen | Aksen peger samme vej hele året. Derfor hælder vores halvdel mod Solen i juni og væk i december |
| 3 Sommer | Tæt på, lysbundtet i juni | Træk til 21. juni (tæt på tæller) | Solen står 58° oppe. Bundtet rammer et lille stykke jord |
| 4 Vinter | Tæt på, bundtet bliver smurt ud (turens wow) | Træk til 21. december | Det samme lys på 4½ gange så meget jord, og dagen er 7 timer i stedet for 17½ |
| 5 Lige lange dage | Tæt på eller overblikket | Find en dag, hvor Danmark og Australien har næsten lige lange dage | Omkring 20. marts og 23. september hælder ingen af polerne mod Solen: jævndøgn |

Så kommer opsamlingen (`opsamling: { hvorfor, betydning }`): kernesætningen, og hvorfor de har sommer i Australien til jul.

**Turen er hel uden B1, men B1 skal kunne sættes på som trin 6 senere** (højst seks trin i skabelonen):
- Hvert trin er selvstændigt i data og i delen. Trin 5 må ikke hedde eller opføre sig som "det sidste", og opsamlingen står kun i `opsamling` og `slutTekst`, ikke i trin 5's Så.
- Trinenes antal og rækkefølge læses af data, også i testen. Skriv ikke "fem" i en tekst, der ses.
- "Stå i Danmark" bliver sit eget modul, der hentes med `import()`, når trinet nås. Lav ingen tom plads og ingen "kommer senere" (stilguiden A9).
- B1's krav (flot, "Bare et almindeligt dansk hus med have", Blender, Opus xhigh, et stillbillede først) står i reviewet.

## Sådan bygges det
- **Teksterne** i `js/data/forloeb/aarstider.js`, **scenen** i en ny `js/kosmos/aarstider-forloeb.js` (som `overblik-forloeb.js`), og turen ind i `js/data/forloeb/liste.js`. Klodsen er beskrevet i `docs/kode/forloeb.md`.
- **De seks trin i bjælken:** Turen afløser dem, for der må kun være én stemme (stilguiden A1). Efter turen er alt legetøjet fremme: datoen i kortet, "Tæt på Jorden", lysbundtet og panelet.
- **Genbrug** `aarstider-dele.js`: `lavLysbundt`, `lavKloder`, `lavSkilt` og `pasIRude`. Kameraet passer selv scenen ind, når linjen eller kortet skifter størrelse, men se turens linje efter på 892×412 og 412×800, for den er højere end underteksten.
- **Kortet** bruges i turen (klassen `fl-vis`), men viser kun det, trinet bruger. I trin 1 skal datoen kunne ses, uden at afstanden gør.
- **Datoen er let at ramme:** Inden for ca. 8 dage tæller, og Jorden glider selv det sidste stykke (stilguiden B5).
- **Filer, du ejer:** de nævnte, `tests/aarstider.mjs` og en ny `tests/aarstider-forloeb.mjs` (også i `ALLE` og `EGEN_TEST` i `koer-alle.mjs`). **Rør ikke** `js/data/solbane.js`, `js/scene3d.js`, `js/forloeb.js`, `js/karrusel.js` og `js/lys/`.
- **Blender:** nej til B2. Kloder, lys og akser hører til i koden.

## Tests (5-10)
Turen starter første gang og ikke anden gang. Afstandene er skjult, til der er svaret. Der er præcis ét rigtigt gæt. Hvert trins handling virker med skyderen og med "Næste ›" (Vis mig). 23. september tæller i trin 5, og 21. juni gør ikke. Opsamlingen kommer. Efter turen virker datoen frit. `forloeb-plads` består på telefonen.

## Bagefter
Sporets fil, historikken, et punkt på prøvelisten (Kan han sige kernesætningen med egne ord? Overraskede svaret i trin 1?), prompten til B1 (`docs/prompt-aarstider-4.md`, Opus xhigh, første skridt er et stillbillede af juni og december) og besked til orkestratoren.
