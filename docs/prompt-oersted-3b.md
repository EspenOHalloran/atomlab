# Prompt: Ørsted Ø2b, gør Ø2 færdig (test, dokumenter og merge)

*Skrevet 23. december 2026, da sessionen til Ø2 nåede 350.000 tokens. Lille opgave. Koden, testene, billedet og `docs/kode/opdagelser-oersted.md` ligger på grenen `claude/oersted-o2` (pushet, ingen PR endnu).*

**Model og effort:** Opus, effort medium. Kan ikke køre samtidig med en anden session i sporet Videnskabsfolkene.

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Ørsted Ø2b: Test og merge". Hent grenen: `git fetch origin claude/oersted-o2 main && git checkout claude/oersted-o2`, og merge `origin/main` ind. Læs Ø2 i `docs/kode/opdagelser-oersted.md` og `js/bog/oersted.js`.
>
> 1. **Den lille telefon (360×640):** Kompasset er kun 86 px bredt i trin 2. Giv det mere plads i `geo()` (fx `bb` mindst 104, `luft` mindst 26 og `ord` 34, når `W` er under 380), og se det på et skærmbillede. Den løse ende skal stadig ligge over 60 px fra plus.
> 2. **Testene:** Kør først `node tests/koer-alle.mjs opdagelser karrusel forloeb forloeb-plads` i baggrunden. De nye Ørsted-tjek i `tests/opdagelser.mjs` (tre i Node, tre med musen på 1024×768 og ét med ROLIG på 844×390) **er aldrig kørt til ende**, så ret dem eller koden, hvis de fejler. `karrusel` havde 182 OK og 2 fejl, begge fordi billedet `billeder/ture/den-urolige-naal.jpg` ikke var lavet endnu. Det er det nu. Kør så `--ændret` (den vælger næsten alle, fordi `js/data/forloeb/liste.js` er ændret, ca. 30 min).
> 3. **Dokumenterne, der mangler:** Ø2 i linjen om Ørsted i `docs/kode.md` og i `docs/lige-nu.md`, `opdagelser` i `tests/docs/gaader-og-opdagelser.md`, "Senest lavet" i sporets fil (det gamle om Ø1 flyttes til `docs/arkiv/historik/videnskabsfolkene.md`), `docs/ikke-afproevet.md` (ret nr. 52, eller tag det næste ledige nummer i `origin/main`, status "prøve"), linjen om forsiden i `docs/proeveliste.md` og Schweiggers apparat i `docs/fakta-videnskabsfolk/oersted.md` afsnit 5 (vist i Halle 16. september 1820, kilder: National MagLab "Schweigger Multiplier" og Wikipedia "Galvanometer", kun set i et søgeresultat, så åbn en af dem først). Tilføj i `docs/erfaringer/`, at et lysskær oven på en farvet ting gør den hvid, så skæret skal ligge i to lag.
> 4. Flyt denne prompt til `docs/arkiv/`, commit, PR og merge med `gh api`, og tjek `.merged`.

## Set på skærmbilleder (uden fejl i konsollen)
1440×900, 1024×768, 768×1024, 844×390, 390×844 og 360×640: begge trin, "Det så du" og laboratoriet. Kun den lille telefon mangler en rettelse.
