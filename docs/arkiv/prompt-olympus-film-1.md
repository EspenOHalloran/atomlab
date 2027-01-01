# Prompt: Olympus Mons-filmen, session 1 af 4: ned langs klippevæggen

*Skrevet 1. januar 2027 af orkestrator (58). Brugerens go samme dag til hele filmen, én session ad gangen: "Kan den laves 1 session ad gangen? Så må du gerne fortsætte." **Model: Opus. Effort: xhigh.***

**Spor:** Solsystemet. **Gren:** `claude/olympus-film-1` fra `origin/main`. Navngiv chatten "Solsystemet · Olympus-filmen 1: klippevæggen". Ret kun `docs/` og `billeder/solsystem/`. Intet i programmet (`js/`, `index.html`, `style.css`).

**Læs først:** [plan-olympus-film.md](../plan-olympus-film.md): "Filmen, én session ad gangen", "Prøve 3", "Udkast til hele filmen" og "Sådan laves det igen". Koden i `olympus_film_kant.py` og `olympus_film_hirise.py`, og det, de bruger. [erfaringer/blender.md](../erfaringer/blender.md) kun med `grep`.

**Mål:** Filmens sidste klip (ca. 34-45 s, altså ca. 11 sekunder, 1920 × 1080, 24 billeder i sekundet) færdigt i den kvalitet, der skal med i filmen: lavt over stenene, ud over kanten og **ned langs klippevæggen, tæt på**, til turen ender nede i calderaen. Begyndelsen fra prøve 3 genbruges.

**Det, der skal løses:**
1. **Klippevæggen tæt på** (det svageste i prøve 3). Den ligner udtværede striber. Den skal have skarpe klippetrin, lag, revner, blokke og ur for foden. Form kun, hvor det ses, så hukommelsen holder (scenen bruger allerede ca. 9,4 GB).
2. **De sidste sekunder ligner hinanden.** Banen skal fortsætte tættere på væggen, så der hele tiden sker noget, og ende roligt. Stadig blød som en fugl, uden ryk.
3. **HRSC skiftes ud med MOLA** i `grund()`, så alt er frit (anbefalingen i planen, valgt af orkestratoren, kan ændres af brugeren). Bliver landskabet tydeligt dårligere, så behold HRSC, og skriv hvorfor.

**Rækkefølgen:** (1) Hent data i baggrunden med det samme. (2) Væggen som stillbilleder, til den er god: mindst ét tæt på og ét på afstand. (3) Banen i lille størrelse. (4) Tre stillbilleder i fuld størrelse fra hver sin del af klippet. (5) Regn klippet, når 2-4 er gode. Bliver væggen ikke god nok efter tre ordentlige forsøg, så regn ikke klippet: Skriv en ærlig dom, og spørg orkestratoren.

**Regningen:** højst ca. 3,5 timer. Ét billede ad gangen i hver sin fil, i baggrunden. **Push koden, før den starter.** Lukker containeren, er billederne væk, så gem de færdige undervejs på en særskilt gren, `claude/olympus-film-billeder`, der aldrig merges (ca. 1,3 MB pr. billede, fx for hver 40 billeder). Vent på beskeden om, at den er færdig, ikke med `sleep`.

**Ærligt:** Højderne må ikke gøres større. Skriv, hvad der er målt, og hvad der er tilføjet, især på væggen. Nye påstande faktatjekkes.

**Aflevering:** klippet i `docs/blender-proeve/` (højst ca. 15 MB) med to billeder, "Session 1" i planen (dom, målinger, hvad session 2 skal vide), en linje i `docs/lige-nu/solsystemet.md`, prompten til session 2 (`docs/prompt-olympus-film-2.md`), PR og merge. Flyt denne prompt til `docs/arkiv/`. Skriv til orkestratoren med et link til klippet og dommen på højst fem linjer. Arbejd kun på session 1.
