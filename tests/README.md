# Automatiske tests

Testene åbner AtomLab i en browser uden skærm (Chromium via Playwright), trykker på knapperne og tjekker, at det rigtige sker. De bruger testadgangen (`?test` i adressen, se CLAUDE.md), så de kan spole tiden frem i stedet for at vente.

Spillet selv bruger ikke testene. Der er stadig ingen npm og intet byggetrin i projektet.

## Sådan kører du dem
```
node tests/koer-alle.mjs              # alle, tre ad gangen (ca. 30 minutter for 90 tests)
node tests/koer-alle.mjs --samtidig=1  # alle, én ad gangen
node tests/koer-alle.mjs --gem-tider   # alle, og gem tiden pr. test i tests/tider.json
node tests/koer-alle.mjs pause guide  # kun de nævnte
node tests/koer-alle.mjs --del=1/6 --vis  # vis de seks dele, som GitHub kører (se nedenfor)
node tests/koer-alle.mjs --ændret     # røgtesten og de tests, de ændrede filer kan påvirke
node tests/roeg.mjs                   # kun røgtesten (ca. 20 sekunder)
node tests/koer-alle.mjs --ændret --vis js/atom.js  # vis kun, hvilke tests en ændring ville køre
node tests/guide.mjs pc               # én test (nogle kan nøjes med "pc" eller "tlf")
```
**Mens man arbejder og før merge:** brug `--ændret`. Den sammenligner med det sted, grenen gik ud fra `main` (`git merge-base HEAD origin/main`, så den virker også efter push og uden upstream), og tager nye filer med. Den kører altid røgtesten (`roeg`) og følger import-linjerne fra de ændrede filer op til skærmene. Så kører den de tests, der besøger skærmen, og tests med samme navn som et fælles modul (fx `beskeder`). I `index.html` og `style.css` ser den på de ændrede linjer: En linje inde i en skærms `<section>`, eller i en CSS-regel med skærmens id eller en klasse, der kun bruges på den skærm, giver kun den skærms tests. Kan en linje ikke føres tilbage til en skærm (fx `<head>`, en dialog eller en regel for `.knap`), køres alle. Ændres `main.js`, `scene3d.js`, `lib/` eller testhjælperen, køres alle. Er kun dokumenter ændret, køres ingen. Hele samlingen køres kun som afslutning på en serie af opgaver, når fælles moduler eller data er ændret, og før et større mål.

**Hurtig tegning:** Testbrowseren tegner uden grafikkort og nåede kun 3-6 billeder i sekundet. Spillet regner højst 0,05 sekund frem pr. billede, så alle animationer kørte i slowmotion. Derfor tegner testene som standard uden glød og i lav opløsning (`TEST_HURTIG` i `js/scene3d.js`, slået til af `tests/hjaelp.mjs`). Det giver 3-8 gange flere billeder i sekundet. Tegnes der alligevel få billeder (GitHub), regner spillet flere skridt pr. billede, så det følger uret (`TEST_SKRIDT`). Testen `grafik` og billedværktøjerne tegner med fuld grafik (`chromium.launch({ args: ARGS, fuldGrafik: true })` eller `FULD_GRAFIK=1`).

**Skærmene hentes efter behov (10a):** En skærm hentes først, når den åbnes. `tests/hjaelp.mjs` venter derfor efter `goto`, `reload`, `evaluate` og `click`, til den skærm, `#` peger på, er hentet og vist (`atomlabTest.klar()`). Uden det ville `atomlabTest.fusion` være `undefined` lige efter `location.hash = '#fusion'`. `tests/skaermliste.mjs` vil se hentningen undervejs og starter browseren med `ventPåSkærme: false`. Skriv `window.atomlabTest?.…` i `waitForFunction`: En fejl i funktionen stopper ventetiden med det samme.
`koer-alle.mjs` starter selv en lille server (`python -m http.server 8765`), hvis der ikke kører en. Kører du en enkelt test, skal serveren køre i forvejen.

Hver test skriver `OK` eller `FEJL` for hvert tjek og til sidst "x OK, y fejl". Konsolfejl i browseren tæller også som fejl. Skærmbilleder havner i `tests/billeder/`, som ikke gemmes i git.

## Testene på GitHub
Hele samlingen kører på GitHubs maskiner efter hver merge af kode til `main` (`.github/workflows/tests.yml`, en prøve fra 22. december 2026). Er kun dokumenter ændret (`docs/**` og `*.md`), kører den ikke. Den er delt i seks job, der kører samtidig, med to tests ad gangen: `koer-alle.mjs --del=1/6` til `6/6` deler testene lige efter tiderne i `tests/tider.json` (en ny test uden tid regnes for 60 s) og stopper med en fejl, hvis delene ikke giver hele `ALLE`, eller en testfil ikke står dér. Et nyt push med kode afbryder kørslen af det forrige. Den rører ikke udgivelsen på GitHub Pages.

**Forskellen fra her:** Med `--streng` er jobbet rødt, også når en test kun fejlede første gang og bestod alene bagefter ("rød, bestod alene"). Så bliver en ustabil test set.

**Læs en kørsel** (kun `gh api` virker):
```
R=repos/EspenOHalloran/atomlab
gh api "$R/actions/workflows/tests.yml/runs?branch=main&per_page=5" --jq '.workflow_runs[]|[.id,.status,.conclusion,.head_sha[0:7],.created_at]|@tsv'
gh api $R/actions/runs/<id>/jobs --jq '.jobs[]|[.id,.name,.conclusion]|@tsv'
gh api $R/check-runs/<job-id>/annotations --jq '.[]|select(.annotation_level=="failure")|.title,.message'   # de røde tests og tjek
gh api $R/actions/jobs/<job-id>/logs | grep -E "FEJL|OBS|bestod|fejlede"                                      # hele loggen
```
`cancelled` betyder, at et nyere push tog over: Se på den nyeste kørsel.

**Kan en rød test ikke genskabes her,** så prøv med langsomme billeder, som på GitHub: `LANGSOMME_BILLEDER=300 node tests/<test>.mjs`. Rettes med `toBilleder(page)` fra `tests/hjaelp.mjs`.

**Er den rød:**
1. Læs, hvilken test og hvilket tjek det er, og kør testen alene her (`node tests/koer-alle.mjs <test>`) på den samme `main`.
2. Er den også rød her, er det en rigtig fejl fra en af de seneste merges: Find den, og ret den i det spor, den hører til.
3. Er den kun rød nogle gange, så find årsagen (tilfældighed, en fast ventetid, en grænse tæt på det målte), og ret testen eller koden. Slå den ikke fra, hæv ikke en grænse uden at spørge, og læg ikke gentagelser ind. Kan den ikke rettes med det samme, så skriv den i `docs/lige-nu/aabne-punkter.md`.
4. Er alle seks røde før "Testene" (hentning af Playwright eller GitHub selv), er det ikke koden: Kør de røde job igen med `gh api -X POST $R/actions/runs/<id>/rerun-failed-jobs`.

Playwrights version står i workflowfilen og skal følge den, der er i udviklingsmiljøet.

## Det skal du bruge
- **Node.js** (version 18 eller nyere).
- **Playwright med Chromium.** I Claudes udviklingsmiljø er det installeret i forvejen. På din egen computer kan du fx installere det i en mappe uden for projektet (`npm install playwright` og `npx playwright install chromium`) og pege på det med `PLAYWRIGHT=/sti/til/node_modules/playwright/index.mjs`.
- **Python** til den lille server.

Andre adresser end `http://localhost:8765` kan vælges med `ADRESSE=...`.

## Testene
Hvad hver test tjekker, står i filerne i `tests/docs/`, delt efter emne. Læs kun den, du skal bruge, eller søg: `grep -rn "navnet" tests/docs/`. Ingen af dem bør vokse over ca. 20 KB.

| Emne | Tests |
|---|---|
| [Fælles: skærmene, menuen, turene og grafikken](docs/faelles.md) | `roeg`, `sti`, `skaermliste`, `henter`, `hentning`, `karrusel`, `lag`, `pause`, `fuldskaerm`, `beskeder`, `beskeder-2`, `guide`, `forloeb`, `forloeb-plads`, `ordforklaring`, `ordbog`, `maaler`, `grafik` |
| [Atomer og energi](docs/atomer-og-energi.md) | `henfaldsregler`, `orbitaler`, `vaerksted`, `henfald`, `system`, `system-mobil`, `kategorier`, `stjerneovn`, `stjerneovn-mus`, `reaktor`, `batteri`, `batteri-forloeb` |
| [Kemi og liv](docs/kemi-og-liv.md) | `molekyler`, `byttebors`, `byg-molekyler`, `molekyler-forloeb`, `ild`, `ild-forloeb`, `ild-forloeb2`, `ild-forloeb3`, `ild-knaldgas`, `liv`, `liv-forloeb`, `liv-kopien`, `liv-fejlen`, `begyndelsen` |
| [Kvantefysik](docs/kvantefysik.md) | `kvante`, `kvante-forloeb`, `kvante-bakke`, `kvante-bakken`, `kvante-trappe`, `kvante-dal`, `kvante-toner` |
| [Kosmos og tid](docs/kosmos.md) | `kosmos`, `kosmos-nye`, `sorthul`, `tonekurve`, `himmel`, `tid`, `tid-forloeb`, `tidhvorfor`, `tid-forloeb2` |
| [Gåderne og Opdagelserne](docs/gaader-og-opdagelser.md) | `gaader`, `opdagelser` |
| [Solsystemet: overblikket, planeterne og Mars](docs/solsystemet.md) | `solsystem`, `overblik`, `overblik-forloeb`, `aarstider`, `formoerkelser`, `jorden`, `merkur`, `venus`, `jupiter`, `saturn`, `isgiganter`, `pluto`, `mars`, `mars-steder`, `mars-2`, `mars-pol`, `landskab`, `landskab-tablet`, `frigiv`, `strimler`, `skift-vaek` |
| [Månerne og Asteroidebæltet](docs/maaner-og-asteroider.md) | `maaner-underisen`, `maaner-staa`, `maaner-tablet`, `maaner-land`, `asteroider`, `asteroider-vesta`, `asteroider-ceres`, `asteroider-kloder` |

## Værktøjer
Værktøjerne i `tests/vaerktoejer/` tager billeder og måler. Hvad hvert af dem gør, og hvordan det køres, står i [docs/vaerktoejer.md](docs/vaerktoejer.md).

## Gode råd
- `koer-alle.mjs` kører tre tests ad gangen på mindst 4 kerner og ellers to (målt 22. december 2026 på 4 kerner, 90 tests: 32,0 og 31,1 min med tre, 44,1 og 43,8 med to). Flere end tre er ikke målt: Med tre er kun ca. 10 % af CPU'en ledig. `--samtidig=2` giver to. Start ikke to `koer-alle.mjs` på samme tid. Fejler en test, køres den igen alene, og det bliver skrevet med "OBS".
- **De længste tests startes først** efter tiderne i `tests/tider.json` (røgtesten allerførst, og en ny test uden målt tid lige efter). Tiderne er kun til rækkefølgen, så de behøver ikke passe præcist, og en ny test skal ikke skrives ind. Kun `--gem-tider` skriver i filen, så den giver ikke merge-konflikter. Brug flaget en gang imellem på hele samlingen, når den er grøn.
- **Loft over jagten på sjældne fejl (8. november 2026):** Fejler en test kun sammen med andre ("OBS") eller kun under belastning, men består alene, så skriv den i `docs/lige-nu/aabne-punkter.md` (står testen der allerede, så ret tallet og datoen i dens linje i stedet for en ny linje, 29. november 2026), og gå videre. Den undersøges kun, hvis den også fejler alene, hvis den fejler igen i en senere kørsel, eller hvis fejlen kan være en ægte fejl, man selv ville se (fx en knap, der ikke virker). Start ikke med at genskabe den under kunstig belastning.
- **Hvor meget en ny test tjekker (8. november 2026):** 5-10 tjek af det vigtigste i en ny funktion: at den åbner, at knapperne gør det, de skal, at regler og fakta er rigtige, og at der ryddes op. Præcise kameravinkler, pixel, afstande og tekstlængder tjekkes kun, når de er fakta eller har givet en fejl før. Ting, man kan se, tjekkes med skærmbilleder og af jer på den rigtige tablet.
- Testbrowseren tegner 10-35 billeder i sekundet med hurtig tegning (3-6 med fuld grafik). Spol frem med testadgangen, eller frys tiden, i stedet for at vente. Vent på en tilstand (`waitForFunction`) i stedet for en fast tid. Fejl, der kun sker ved mange billeder i sekundet, kræver spoling i små skridt (fx `atomlabTest.vaerksted.spol`).
- En test af en rettet fejl skal først fejle uden rettelsen.
- Skriv nye erfaringer ind i den rigtige fil i `docs/erfaringer/` (oversigt i [docs/erfaringer.md](../docs/erfaringer.md)), fx `tests-og-vaerktoejer.md`.
