# AtomLab: indhold og plan

AtomLab skal lære en 13-årig om protoner, neutroner og elektroner, om grundstofferne og om kernereaktioner (fusion og fission). Det er et **laboratorium med opgaver**: man kan eksperimentere frit, men der er også opgaver, som giver stjerner og låser ting op. Alt er i 3D med glød og partikler.

## Lige nu
**Status til næste session står i [docs/lige-nu.md](docs/lige-nu.md)** (en kort oversigt) og i én fil pr. spor i `docs/lige-nu/` (7. november 2026). Rammer du en merge-konflikt i `docs/lige-nu.md`, fordi en session, der startede før opdelingen, har skrevet i det gamle "Lige nu", så flyt teksten over i filen for sporet.

Resten af planen i andre filer: [Ikke afprøvet](docs/ikke-afproevet.md) (til jeres runde på tabletten), [Køreplanen](docs/koereplan.md) (det besluttede i rækkefølge), [Idéer til senere](docs/ideer.md) (det løse) og [Før vi deler AtomLab med andre](docs/foer-vi-deler.md).

## Sådan arbejder vi (jeres svar)
- Få et "go", før et større stykke arbejde går i gang, og spørg, når noget er uklart. I vil have ærlige svar, ikke at blive talt efter munden. **Orkestratoren** (fra 17. november 2026) må give go og vælge på jeres vegne efter anbefalingen; valget skrives ind som "valgt af orkestratoren, kan ændres af jer". Prøven, tabletten, smag og retningsvalg er stadig jeres ([uddrag](docs/erfaringer/design-uddrag.md)).
- Én PR for hvert færdigt punkt. Opus merger den selv til `main`, når testene er grønne (se nedenfor), så det kommer på GitHub Pages med det samme (https://espenohalloran.github.io/atomlab/). Bagefter startes arbejdsgrenen forfra fra `main`.
- Beslutninger og jeres svar skrives ind her med det samme, ikke kun i chatten.
- **Når et punkt er færdigt (jeres ønske 7. november 2026):** Skriv altid, hvordan næste punkt bedst startes: ny session eller samme, hvilken prompt (en fil i `docs/prompt-*.md` eller en tekst til at kopiere), og hvilken model og effort. Standard er en ny session til hver delopgave (se "Tokens" i CLAUDE.md).
- **Når I skal beslutte noget (gælder altid):** Præsentér sagen kort, giv min anbefaling, og lad jer vælge mellem et par muligheder, anbefalingen først. Brug dialogen med valgmuligheder (`AskUserQuestion`); kun hvis spørgsmålet ikke passer ind i formatet (fx et tal, en dag eller en lang forklaring fra jer), stilles det i teksten.
- **Parallelle sessioner (jeres svar 7. november 2026):** I kører ofte flere sessioner samtidig. Hver session hører til ét spor og skriver sin status i sporets egen fil i `docs/lige-nu/`. Reglerne står under "Parallelle sessioner" i CLAUDE.md.
- **Artefaktet "AtomLab Overblik"** opdateres ikke mere (22. november 2026).
- **Efter eftersynet med Fable (jeres go 11. november 2026, [retning.md](docs/retning.md); citater og detaljer i [design-uddrag](docs/erfaringer/design-uddrag.md)):
  - **Prøv før næste:** En ny stor del eller et nyt forløb har status "prøve", til et barn på 12-14 år har prøvet det i ti minutter uden hjælp, og en voksen bagefter kan sige kernesætningen med egne ord. Prøven er en fast aften om ugen ([guide-proeven.md](docs/guide-proeven.md)). Der må bygges videre imens, men højst én ny stor del ad gangen ud over Solsystemet. "Ikke afprøvet" holdes under ca. 10 punkter, og resten flyttes til arkivet.
  - **Fra rettelse til regel (28. november 2026):** Når et forløb rettes efter en prøve, spørger sessionen for hver rettelse, om den gælder alle forløb. Er svaret ja, skrives den kort i [stilguiden](docs/stilguide.md) (eller som et tjek i tjekliste D/E) med en henvisning til prøven.
  - **Saml op, og sig hvorfor det er interessant (28. november 2026):** Hvert forløb slutter med en kort, letforståelig opsamling: hvad vi så, hvorfor det er interessant, og hvad det har betydet for, hvordan vi forstår verden, i det små og det store. Som minimum skal fremgå, hvorfor noget er interessant. Kun hvor det er relevant. Gælder nye forløb og rettes ind i de eksisterende (køreplanen nr. 16).
  - **Mindre på skærmen ad gangen (28. november 2026):** Scenen skal have pladsen: tæt nok zoom til, at det vigtige kan ses, og det, der ikke bruges lige nu (fx panelet i højre side), tones ned eller trækkes væk. Det skal altid være tydeligt, hvornår en øvelse er slut. Planen er køreplanen nr. 15.
  - **Én sætning før planen:** Hver ny del starter med "Efter fem minutter kan brugeren sige: …". Jeres go gælder den sætning før og resultatet på tabletten efter, ikke planens detaljer.
  - **Træk fra, når I lægger til:** Lægger en opgave noget i et panel, siger den også, hvad der flytter ned i et lag eller ud. Budgettet for lag 1 står i Retningen.
- Det er kun jer, der bruger AtomLab indtil videre, så prototyper må ligge i den almindelige udgave. Før andre får linket, kommer der to udgaver: en stabil og en prøveudgave med `?lab` (køreplanen, Serie 3). Frigivet er AtomLab, når 3-5 børn og en lærer har brugt det uden hjælp (11. november 2026).
- Tabletten bruges lige meget på langs og på højkant. Lyd: ingen baggrundsmusik, de små lyde bliver. Undtagelse: introturen må få musik (jeres go 24. december 2026), og filmen over Olympus Mons har rolig lyd (jeres svar 1. januar 2027).
- **Tests (jeres svar 24. oktober 2026):** Test, når det giver mening i forhold til prisen. I tester selv på den rigtige tablet. Derfor:
  - Mens der arbejdes og før merge: kun `node tests/koer-alle.mjs --ændret`. Den kører altid røgtesten (ca. 20 sekunder) og de tests, ændringen kan påvirke. Ændringer i `index.html` og `style.css` giver kun testene for de skærme, de ændrede linjer hører til. Hele samlingen køres kun som afslutning på en serie af opgaver, når fælles moduler eller data er ændret, og før et større mål (fx at dele AtomLab med andre).
  - **Mindre test for pengene (8. november 2026):** Testene er en billig sikring mod, at noget går i stykker igen. En ny funktion får 5-10 tjek af det vigtigste. Præcise kameravinkler, pixel og tekstlængder tjekkes kun, når de er fakta. En test, der kun fejler sammen med andre og består alene, skrives under "Åbne punkter", og arbejdet går videre. Se mere i [design-uddrag](docs/erfaringer/design-uddrag.md).
  - Skærmbilleder koster flest tokens: kun af det, der er ændret, og kun de størrelser, hvor layoutet kan gå galt.
  - Hvordan det føles med fingre, om det kører glat, og hvordan det ser ud på den rigtige skærm, tester I selv. Skriv i "Ikke afprøvet" ([docs/ikke-afproevet.md](docs/ikke-afproevet.md)), hvad I skal kigge efter.
  - Nye tests tjekker logik og tal (fx retninger, pladser og tekster), ikke hvert billede.
- **Tokens bruges med omhu (24. oktober 2026, faste regler under "Tokens" i CLAUDE.md):** Samme eller bedre kvalitet for færre tokens. Sig det med det samme, når noget koster unødigt mange tokens.
- **Spørg om adgang først (29. oktober 2026):** Skal en opgave bruge et domæne, der ikke står på listen over åbne domæner, så spørg om adgang, *før* arbejdet går i gang. **Altid som en anmodning, I bare kan godkende (12. november 2026):** Brug `update_environment`, sig i én sætning hvilke domæner og hvorfor, og spørg ikke i chatten først.
- **Blokeret adgang (24. oktober 2026):** Er en netside eller et værktøj blokeret i miljøet, så sæt udviklingen på pause, og bed jer om adgang (navngiv domænet). Gå ikke videre med en nødløsning uden at spørge først.
- **Værktøjer (24. oktober 2026):** Billedværktøjerne må bruge Python-pakker (fx `rasterio`). Bed altid om værktøjer (eller adgang til netsider), når noget kan gøre arbejdet hurtigere, billigere eller bedre.

**Jeres mål for Solsystemet:** Man skal få oplevelsen af at besøge planeterne, også deres måner, så flot og imponerende som muligt. "Det hele skal med" gælder det, der er bygget; det kommende får en lille udgave (kloden, tre-fire steder og flyby), medmindre I vælger andet (E2, 11. november 2026). Baggrunden (det ydre rum) skal se realistisk ud uden at være modelleret. Fotos af grundstofferne kommer efter teksterne i lag, fra Wikimedia Commons med navn og licens. Ordene og svarene i fuld længde: [design-uddrag](docs/erfaringer/design-uddrag.md).

## Grundregler
- Dansk tekst i et enkelt sprog. Fagord forklares. Højst to nye fagord pr. trin i det, der altid er fremme (11. november 2026).
- **Retningen** ([docs/retning.md](docs/retning.md)) læses, før en ny del planlægges: én kernesætning, forløbet først, budgettet for lagene, én udgave af hver klods og grænserne for ydelsen.
- **Stilguiden** ([docs/stilguide.md](docs/stilguide.md), 16. november 2026): logisk, intuitivt, elegant, flot, og fuldt af glæde og undring. Én stemme, én sti i toplinjen, og forløb, der foreslår i stedet for at spærre. Læses før alt nyt, der kan ses eller trykkes på.
- Tæt på den rigtige fysik. Forenklinger siges ærligt.
- **Dybde i lag** (jeres princip, 23. oktober 2026): Man skal ikke bombarderes med informationer, men de skal være lette at nå for den nysgerrige, fx med et klik. AtomLab skal have stor dybde, men føles let, og man bestemmer selv, hvor dybt man vil bore. Hver oplysning står ét sted ad gangen, og der er tre lag (altid fremme, "Hvorfor?" og "Vil du vide mere?").
- Virker på pc (mus og tastatur) og tablet (fingre).
- Man åbner det via et link (GitHub Pages).

## Trin
*Alle trin med detaljer står i [docs/arkiv/trin.md](docs/arkiv/trin.md). Nye trin skrives her med et kryds, når de er færdige, og flyttes til arkivet, når de er gamle.*

- [x] **Trin 1-20** (Atomværkstedet, Det periodiske system, Stjerneovnen, Reaktoren, Batteriet, Kosmos, telefon og tablet, Saturn og den nye opbygning af Solsystemet og Kosmos). Trin 11 (rettelser efter den store gennemgang) er kun delvist lavet, se nedenfor.
- [ ] **Solsystemet:** Mars, Jupiter, Uranus og Neptun er færdige. Så de andre planeter og overblikket ([docs/plan-solsystemet.md](docs/plan-solsystemet.md), status i [docs/lige-nu/solsystemet.md](docs/lige-nu/solsystemet.md)).

**Ikke lavet fra de gamle trin** (fra Trin 11, delvist lavet senere, tjekkes, før de tages op):
- Links mellem delene ("Se også"). Fremgangen i menuen er lavet (Trin 18).
- En kort guide i værkstedet. Batteriet har fået guide, "Næste skridt" og "Vis mig" (Trin 18).
- Tilgængelighed og app: dialoger, tastatur, en app på hjemmeskærmen og mindre download.
