# Prompt: "Stå i Danmark", session 3 (Årstiderne B1): trinet i turen, tests og PR

**Færdig 24. december 2026.** Alt på listen er lavet. Koden står i [kode/staa-i-danmark.md](kode/staa-i-danmark.md).

*Skrevet 24. december 2026. Session 2 gjorde haven klar og koblede den på Årstiderne, men stoppede ved grænsen for samtalens størrelse. **Model: Opus. Effort: xhigh.** Spor: Solsystemet. Én PR (den første fra denne gren).*

## Prompten (kopiér)
> Navngiv chatten "Solsystemet · Årstiderne: Stå i Danmark, trinet i turen (B1)". Arbejd videre på grenen `claude/aarstider-danmark-2` (hent den, og merge `origin/main` ind). Læs `docs/prompt-aarstider-6.md`, tabellen og "Jeres svar" i `docs/drejebog-staa-i-danmark.md`, `js/kosmos/staa-i-danmark-scene.js`, `js/kosmos/aarstider-forloeb.js`, `js/data/forloeb/aarstider.js` og `tests/aarstider-forloeb.mjs`. Læs kun de steder i `js/kosmos/aarstider.js`, hvor der står `haven`. Tjekliste A, D og F. Byg trinet, ret fundene, lav testene og faktatjekket, og lav så PR'en. Nummer på prøvelisten: 79.

## Det, der er færdigt og afprøvet på grenen
| Punkt i [prompt 5](prompt-aarstider-5.md) | Sådan er det løst |
|---|---|
| 1 Datoen glider | Hvert blad har sin egen grænse (`AARSTID` i `js/kosmos/staa-i-danmark.js`): gult, falder, ligger på græsset. Hæk, blomster, flag, tøj, krans og rim skifter hver for sig. Dagene står i `js/data/staa-i-danmark.js` (ren regning). Æbletræet blomstrer i maj: det er den ting, ingen tekst fortæller om (stilguiden C3) |
| 2 Billig `sæt(dag)` | `sæt` ændrer kun tal. `tegnLys(dt)` laver skyggekortet (touch: hvert andet billede) og himlens lys (hver tredje dag, og når datoen står stille). Et hop fra juni til december gav 13 skyggekort og 12 gange himlens lys, men det er talt i testen, der spoler frem med få billeder. På en rigtig enhed bliver det flere skyggekort. **Ydelsen er ikke målt på en rigtig enhed** |
| 3 Buerne | Formes i shaderen, intet laves om |
| 4 Frigivelse | `frigiv()` i begge moduler og `stop()` i `staa-i-danmark-scene.js`. **Ikke testet endnu** |
| 5 Hentning og nødløsning | Bygges i småbidder (`forbered`), skyen venter, og efter 6 s kommer enkle former (`enkleFormer`). `js/blender/hent.js` er ikke brugt, for haven bygges over flere billeder |
| 6 Dykket, "Tæt på barnet", grænserne | `lavHaven` i `js/kosmos/staa-i-danmark-scene.js`. Man lander ved barnet, og kameraet trækker sig ud. Et tryk på barnet gør det samme som knappen |
| Knapperne | "Stå i Danmark" (den vigtige), "Tæt på barnet", "Hele haven" og "Tilbage til Jorden" i bjælken |

Værktøjer: `node tests/vaerktoejer/danmark-dyk.mjs <mappe> 1024 768 touch` (hele vejen i programmet, ca. 1 minut) og `danmark.mjs <mappe> lille --dage=172,295,312,355` (kun haven). Tallene passer med drejebogen: skyggen er målt til 1,02 m og 8,26 m på modellen.

## Det, der mangler
1. **Trinet `danmark`, sidst efter `lige`.** Data i `js/data/forloeb/aarstider.js`, scenen i `DEL.trin`: `forfra('danmark', { dag: JUNI, tæt: true, bundt: false, have: true }, 'danmark', [DEC])` (`have: true` dykker, og de andre trin går selv op igen). `færdig`: `påPlads() && haven.inde() && !haven.dykker()`. `læsDato` skal have `danmark: [DEC]`. Trinets knap: "Tæt på barnet" (`haven.sætNær`). Kald `haven.forbered()`, når trinet `vinter` starter, så haven er klar. Prøv "‹" midt i dykket og fra haven.
   **Udkast til teksterne (skal faktatjekkes):**
   - spørg: "Nu står du i en have i Danmark. Det er 21. juni, og Solen står højt. Hvad sker der med din skygge, når det bliver vinter?"
   - gør: "Træk datoen til 21. december, og hold øje med skyggen."
   - så: "Din skygge er 8 gange så lang som i juni, for Solen står så lavt. Den er næsten lige så lang som to biler."
   - mereSpørg: "Hvordan måler jeg min egen skygge?" mere: "Gå ud, når Solen står højest: ca. kl. 12 om vinteren og ca. kl. 13 om sommeren. Mål fra dine fødder til skyggens spids, og gør det igen om en måned. Kig aldrig på Solen."
2. **Fund, der skal rettes:**
   - Tablet på højkant (768 × 1024) i laboratoriet: Solens skilt i december er skåret af i højre kant, og kuplen er lille (kortet tager pladsen til venstre). På langs passer det hele. Se `ting()` i `staa-i-danmark-scene.js`.
   - Telefonen er slet ikke set endnu (844 × 390 og på højkant).
   - "Tilbage til Jorden" er lyseblå lige efter skiftet, fordi musen eller fingeren står der. Se, om det ligner en vigtig knap.
3. **"Ærligt talt"** i `aarstider.js`: Solen er tegnet stor og tæt på, decemberlyset er skruet op, lyset i vinduerne er pynt, og løvet kan springe ud og falde et par uger før eller efter.
4. **Tests (5-10):** i Node: Solens højde og skyggens længde på fire datoer, `solopgang` i nordøst og sydøst, løvet på fire datoer. I browseren: en linje `danmark` i `PRØV` (spidsen med `haven().målt`, `uniforms`), nødløsningen med filen holdt tilbage (`page.route`), og at `renderer.info.memory`, skygger og lampernes styrke er som før, når Årstiderne er forladt.
5. **Faktatjek:** bøgehækken beholder de brune blade, rim uden sne, "næsten to biler" (8,3 m), middag ca. 12.08 og 13.11, æbletræets blomstring og løvfald.
6. **Skærmbilleder** af trinet på 1024 × 768, 768 × 1024 og 844 × 390, juni og december. Wow-runden (stilguiden C1).
7. **Dokumenterne:** `docs/kode/kosmos-2.md` (de fire nye filer), `testadgang`, sporets fil, historikken, drejebogens status, "Ikke afprøvet" nr. 79 (`?maal`, mens man trækker i datoen på Tab A11. Er den for tung: færre totter (`ANTAL`), et mindre skyggekort) og `docs/erfaringer/blender.md`. Peg prompt 5 hertil.

## Rør ikke
`js/data/solbane.js`, `js/scene3d.js`, `js/forloeb.js`, `js/lys/` og de fælles filer i `js/blender/` (Huygens-sonden bruger dem).
