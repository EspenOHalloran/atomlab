# Prompt: Olympus Mons-filmen, session 4 af 4: samlingen og pladsen ved Olympus Mons

**Kørt 2. januar 2027:** filmen og pladsen er lavet. Lyden (punkt 6) blev delt ud i [sin egen prompt](../prompt-olympus-film-5-lyd.md), fordi samtalen blev for stor.

*Skrevet 1. januar 2027 af session 3b. Brugerens go til hele filmen, én session ad gangen, gælder. **Model: Opus. Effort: høj.** Alle fem klip er regnet, og der skal ikke regnes i Blender.*

**Brugerens svar 1. januar 2027 om pladsen:** "Ja, læg den ved Olympus Mons på Mars", med en knap, man selv trykker på, så filmen først hentes, når man vil se den.
**Brugerens svar 1. januar 2027 om lyden:** "Ja, rolig lyd med svag vind og dybe toner". Den laves af os selv (aldrig sangen), følger lydindstillingen i AtomLab (`js/lyd.js`, `atomlabLyd`), og "Ærligt talt" skal sige, at den ikke er optaget på Mars. Prompten venter derfor ikke på noget.

**Spor:** Solsystemet. **Gren:** `claude/olympus-film-4` fra `origin/main`. Navngiv chatten "Solsystemet · Olympus-filmen 4: samlingen".

**Læs først:** I [plan-olympus-film.md](../plan-olympus-film.md): "Session 3", "Udkast til hele filmen" (med faktatjekket) og "Kilder og licens". [erfaringer/blender-film.md](../erfaringer/blender-film.md) om striber og farvestandarden. [stilguide.md](../stilguide.md), [kode/mars.md](../kode/mars.md) (stoppene og menuen "Steder") og tjekliste D og F. `js/kosmos/mars.js` er lang: brug `grep`.

## Klippene (grenen `claude/olympus-film-billeder`, 24 billeder i sekundet, 1920 × 1080)
Hvert klip har et halvt sekund ekstra i hver ende til overgangene. Fire overgange på 1 sekund giver 45 sekunder: 9 + 10 + 10 + 9 + 11 - 4.

| Nr. | Mappe på grenen | Billeder | Tid i filmen | Klip |
|---|---|---|---|---|
| 1 | `aabning_klip/` | 216 | 0-8 s | Åbningen |
| 2 | `skraent_klip/slette/` | 240 | 8-17 s | Sletten |
| 3 | `skraent_klip/op/` | 240 | 17-26 s | Op over skrænten |
| 4 | `siden_klip/` | 216 | 26-34 s | Op ad siden |
| 5 | `kant_klip/` | 264 | 34-45 s | Over kanten og ned langs væggen |

**Saml altid fra billederne,** ikke fra de færdige klip: Klippet fra session 1 og prøverne mangler farvestandarden, og to gange kompression giver striber. Hent kun mapperne fra grenen (fx `git worktree` i scratchpad), og læg dem aldrig på `main`.

## Rækkefølgen
1. **Overgangene** med `ffmpeg` (`xfade`, 1 sekund, blød). Begynd fra sort og slut i sort. Se hver overgang i fuld størrelse: Lyset må ikke springe. Sidste billede i siden (0215) mangler bevægelsessløring, fordi banen slutter dér. Det ligger i overgangen til klip 5 og må ikke stå alene.
2. **Underteksterne** står i planens udkast. Læg dem som tekst over filmen i programmet (en `.vtt`-fil eller et lag i HTML), ikke brændt ind i billedet: Så er de skarpe på tabletten og kan rettes. Kør `/faktatjek` på dem. To er rettet undervejs (åbningen og skrænten), så brug dem, der står i planen nu. En titel kan stå på den sorte himmel i de første sekunder.
3. **Størrelsen:** Filmen skal hentes på en tablet. Mål ca. 30 MB i 1080p (se efter striber i himlen). **Det bliver svært:** De fem klip fylder ca. 45 MB tilsammen med den kompression, de har nu (16-20), og siden alene 22,4 MB med 16 og 13,9 MB med 19. Kompressionen må gerne være forskellig fra klip til klip. Prøv fx 20-23 med `-preset slow` og `aq-mode=3`, som giver himlen flere bits (ikke prøvet), og en udgave i 1280 × 720 til `LAV_KVALITET`. Bliver den større, så sig det, før den lægges ind. Filen skal have en plads, der ikke hentes ved start (fx `billeder/solsystem/film/`).
4. **Pladsen:** En knap ved stoppet Olympus Mons på Mars ("Se filmen", med længden og størrelsen). Filmen må først hentes ved tryk. Scenen bagved skal stå stille imens (den må ikke tegne videre, ydelse på Tab A11), og man skal kunne lukke med knap, Escape og tilbage. Ved fejl i hentningen: en kort dansk besked. `ROLIG` må ikke starte filmen af sig selv.
5. **Ærligheden:** En kort tekst ved filmen: Højderne og formerne er målt fra rumsonder, men småsten, klippelag, farver og dis er lagt til, og farten er meget højere end en fugls. Solen står op ca. 250 gange for hurtigt i åbningen. Lyden er lavet af os og ikke optaget på Mars. Detaljerne står i planen under "Målt og tilføjet".
6. **Lyden:** Svag vind og dybe toner, lavet i koden som de andre lyde (se `js/lyd.js`), ikke lagt ind i filmfilen. Den skal følge filmen (pause, spol, slut) og tone blødt ud. Er lyden slået fra i AtomLab, er filmen stille.
7. **Kilden ved filmen:** NASA/JPL-Caltech/MSSS (CTX), NASA/JPL-Caltech/UArizona (HiRISE), NASA/GSFC (MOLA) og NASA/JPL/USGS (Viking), alt behandlet af os. Ingen HRSC i de fem klip. Åbningen bruger USGS' samlede CTX-fotokort i 100 m (Robbins, Kirchoff og Hoover 2023), og dets licens er ikke fundet skrevet ud (se "Data" i prøve 2, del A). Find den, før filmen lægges ind.
8. **Tests:** 5-8 tjek (lyden følger indstillingen, knappen findes kun ved Olympus Mons, intet hentes før tryk, filmen lukker, scenen går i gang igen). Playwrights Chromium kan muligvis ikke afspille H.264: prøv det først, og test ellers kun, at filen hentes, og at knapperne virker.

**Aflevering:** filmen i programmet med status prøve (linje i [ikke-afproevet.md](../ikke-afproevet.md)), koden beskrevet i `docs/kode/mars.md`, linjen i `docs/lige-nu/solsystemet.md`, `KILDER.md`, planen til "færdig, venter på prøven", denne prompt til `docs/arkiv/`, `/faerdig`, PR og merge. Skriv til orkestratoren, når det er merget. Billedgrenen slettes ikke, før brugeren har set filmen og sagt ja.
