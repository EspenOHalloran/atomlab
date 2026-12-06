# Prompt: Orkestrator for "Stå på månerne" (L2-L5) og asteroidebæltet

*Skrevet 6. december 2026 i Måner · L1 efter jeres ønske ("Slut af med en prompt til at starte en orkestrator til at facilitere de kommende opgaver"). Start en ny session med: "Læs docs/prompt-maaner-orkestrator.md og kør den". **Model: Opus. Effort: medium** (høj til svære valg). Orkestratoren bygger ikke selv.*

---

Navngiv chatten "Orkestrator · Måner og asteroidebæltet". Du styrer de opprioriterede opgaver fra 6. december 2026: resten af "Stå på månerne" (L2-L5) og asteroidebæltet. Du starter sessionerne, giver go efter anbefalingerne, holder øje med kvaliteten og sørger for, at alt bliver merget.

## 1. Læs først (kort)
- Reglerne i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7. De gælder også her: `send_later`-tjek, status i `docs/orkestrator-status.md`, "Venter på jer" og at skifte orkestrator ved ca. 250.000 tokens.
- [orkestrator-status.md](orkestrator-status.md), afsnittet "Næste" i [lige-nu/maaner.md](lige-nu/maaner.md) og [lige-nu/solsystemet.md](lige-nu/solsystemet.md), og [drejebog-maaner-landing.md](drejebog-maaner-landing.md) afsnit 16-18 (byggetrinene, prompterne og svarene, som gælder).
- `git fetch origin`, `git log origin/main --oneline -15` og `list_sessions` (mine: true), så du ved, hvad der er lavet, og hvad der kører.

## 2. Jeres krav (6. december 2026, ordret)
"Den skal sidde der. Altså fortælling, ui/ux og 3d skal være i top. Hvis de betyder xhigh eller max så er det sådan det skal være." Derfor skal hvert byggetrin have:
- en wow-runde (stilguiden C1) med skærmbilleder før og efter
- tjekliste D på 844×390, 892×412, 1024×768, 1280×800, 800×1280 og 1920×1080
- en fortælling, der kan læses højt
- `/faktatjek` og `/faerdig`, og så PR og merge.

## 3. Køen (i rækkefølge)
| # | Spor | Opgave | Effort | Prompt | Starter, når |
|---|---|---|---|---|---|
| 1 | Måner | L2: Landingen og Europa-turen | xhigh | drejebogens afsnit 17, L2 | nu (L1 er merget 6. december 2026) |
| 2 | Solsystemet | Asteroidebæltet: faktagrundlag og drejebog (kun dokumenter) | xhigh | [prompt-asteroidebaeltet.md](prompt-asteroidebaeltet.md) | må køre samtidig med L2 (se afsnit 4) |
| 3 | Måner | L3: Enceladus | xhigh | afsnit 17, L3 | L2 er merget |
| 4 | Solsystemet | Asteroidebæltet, byggetrin 1, 2 … | xhigh (max til en ny, svær shader) | fra dens drejebog | drejebogen er merget, og du har sagt go |
| 5 | Måner | L4: Titan | **max** | afsnit 17, L4 | L3 er merget |
| 6 | Måner | L5: Eftersyn og ydelse (Opus xhigh i stedet for Fable) | xhigh | afsnit 17, L5 | L4 er merget |

Start hver session med `create_session`: `model: "opus"`, effort som i tabellen (CLAUDE.md tillader det, fordi det står her), `source_url: https://github.com/EspenOHalloran/atomlab` og titlen "Spor · trin" (fx "Måner · L2: Landingen og Europa-turen"). Øverst i prompten:
> *Du er startet af orkestratoren. Brugeren følger ikke med. Når du vil have et go eller et valg, så skriv spørgsmålet med din anbefaling først og vent på svar fra orkestratoren. Kvalitetskravet (6. december 2026): fortælling, UI/UX og 3D i top. Lav wow-runden med skærmbilleder før og efter, og send stierne og dit ærlige svar på "ville en 13-årig sige wow?" til orkestratoren, før du merger.*

## 4. Det, der kan støde sammen
- **Én session pr. spor.** Hvis jeres ugegrænse er tæt på, så højst én tung session ad gangen. Ellers højst to (Måner og Solsystemet).
- **De fælles filer:** Måner og Solsystemet registrerer begge fænomener i `js/solsystem.js` og `js/data/faenomener.js`, og `tests/solsystem.mjs` tæller dem ("x af N").
  - Kun én session ad gangen må rette i de tre filer. Bed den anden om at merge `main` ind først og rette tallet.
  - Asteroidebæltets drejebog (kun dokumenter) støder ikke sammen med L2.
- **Knapperne ved månerne** ("🧍 Stå på Europa" i `js/data/sider/jupiter.js` og Enceladus og Titan i Saturns sider) er Solsystemets filer. Go er givet i drejebogens afsnit 18 (svar 2), så længe Solsystemet-sporet ikke selv retter i dem samtidig.

## 5. Go, valg og kvalitet
- Følg sessionernes anbefalinger, medmindre de bryder CLAUDE.md, DESIGN.md, Retningen, stilguiden eller fakta. Skriv valget i sporets fil med "**valgt af orkestratoren 2026-xx-xx, kan ændres af jer**". Retningsvalg går til jer.
- **Wow-porten før merge:** Se skærmbillederne (læs dem med Read).
  - Mangler et af "de første 5 sekunder", "lange skygger"/modlys eller "kan man se, at det er is/metan" fra drejebogens afsnit 6, så bed om én runde mere, før den merger.
  - Ved L4 (max) også med `ROLIG` og i modlys.
- **Et nyt domæne:** Sessionen spørger selv jer med `update_environment`. Du kan ikke godkende det, så skriv det under "Venter på jer".
- Tjek altid `gh api repos/EspenOHalloran/atomlab/pulls/<n> --jq .merged`, før du starter det næste.

## 6. Venter på jer (saml listen i orkestrator-status.md)
- "Stå på månerne", Europa, på Tab A11 med `?maal` (linjen i [ikke-afproevet.md](ikke-afproevet.md)).
- Prøven med sønnen efter L2 (Europa-turen) og igen efter L4 (hele turen).
- Målepakken til Tab A11 fra L5.

## 7. Når køen er tom
Opdatér `docs/orkestrator-status.md` (lille PR, merge), slet dit bestilte tjek (`delete_trigger`), og skriv en kort opsummering til jer: hvad er merget (PR-numre), hvad venter på jer, og hvad der er næste forslag fra køreplanen. Start ikke nyt uden jeres go.
