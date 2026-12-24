# Prompt: "Stå i Danmark", session 2 (Årstiderne B1)

*Skrevet 24. december 2026. **Brugeren har sagt ja 24. december 2026: "Ja stillbilleder er flot nok"** (se "Jeres svar" i [drejebogen](drejebog-staa-i-danmark.md)). **Model: Opus. Effort: xhigh.** Spor: Solsystemet. Én PR.*

**Session 2 er lavet 24. december 2026.** Fortsæt med [prompt-aarstider-6.md](prompt-aarstider-6.md).

## Prompten (kopiér)
> Navngiv chatten "Solsystemet · Årstiderne: Stå i Danmark, trinet og skyderen (B1)". Gren: `claude/aarstider-danmark-2`, lavet fra `origin/claude/aarstider-danmark-1`, og merge så `origin/main` ind. Læs `docs/prompt-aarstider-5.md` og `docs/drejebog-staa-i-danmark.md` (hele, også brugerens svar), punkterne om Årstiderne i `docs/kode/kosmos-2.md`, "Sådan passer det ind i turen" og "Rør ikke" i `docs/prompt-aarstider-4.md`, `docs/stilguide.md` og tjekliste D, E og E3. Tjek, at brugeren har sagt ja til billederne. Byg så trinet, skyderen og knappen "Stå i Danmark".

## Det, der er færdigt på grenen
Modellen, lyset, skyggerne, buerne og målebåndet, som på billederne. `lavDanmark(renderer)` giver `gruppe`, `sæt(dag)` (giver himlens lys til `scene.environment`) og `måltSkygge(dag)`. `lavBane(R)` giver buerne med sin egen `sæt(dag)`.

## Det, der mangler
1. **Datoen skal glide.** `sæt(dag)` skifter i dag brat mellem sommer og vinter (`løvPå(dag) > 0.5`). Lav løvet om, så bladene bliver gule og falder lidt efter lidt (`uSommer`, og en grænse i shaderen for hvert blad), og lad blomster, flag og tøj skifte hver for sig.
2. **`sæt(dag)` er for dyr at kalde hvert billede.** Himlens lys (`PMREMGenerator`) laves forfra hver gang, og tagets farver skrives igen. Regn det højst ca. hver tredje dag på skyderen, eller bland to færdige. Skyggekortet skal tegnes, når datoen ændrer sig. Mål det.
3. **Buerne laves om hver gang** (`bue` laver nye former uden at frigive de gamle). Lav de to faste buer én gang, og flyt kun den, der følger datoen.
4. **Frigivelse:** Former, billeder, skyggekort og himlens lys skal frigives, når Årstiderne forlades. `renderer.shadowMap.enabled` og scenens fælles lys skal stilles tilbage (se `js/kvante/lampe.js`).
5. **Hentning og nødløsning:** `lavHentModel` i `js/blender/hent.js`. Shaderne laves, før haven ses (`lavShadereFørst`).
6. **Dykket fra kloden,** "Tæt på barnet" og grænserne for zoom og drejning (kameraet må ikke komme under jorden eller ind i huset).
7. **Trinet i turen:** sidst, efter `lige`, medmindre brugeren har valgt andet. Data i `js/data/forloeb/aarstider.js`, scenen i `DEL.trin` i `js/kosmos/aarstider-forloeb.js`, og knappen i bjælken bagefter.
8. **Skiltene:** På højkant går "Solen: 10,9° oppe" helt ud til kanten. Hold det inde i billedet (`findPlads`).
9. **Tests:** 5-10 tjek: Solens højde og skyggens længde på fire datoer, skyggens spids på modellen (`måltSkygge`), buens ender i nordøst og sydøst, løvet på fire datoer, og at alt er frigivet bagefter. En linje i `PRØV` i `tests/aarstider-forloeb.mjs`.
10. **Faktatjek** af alt, der kommer på skærmen (bøgehækken, rimen, sammenligningen med en bil).
11. **Tab A11:** Skriv i "Ikke afprøvet", at der skal måles med `?maal`, mens man trækker i datoen. Er den for tung: færre totter (`ANTAL`), et mindre skyggekort og skygger hver anden gang.

## Rør ikke
`js/data/solbane.js`, `js/scene3d.js`, `js/forloeb.js` og `js/lys/`.
