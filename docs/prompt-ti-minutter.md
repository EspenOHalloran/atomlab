# Prompter: de syv ekstra opgaver kl. 21.51 (24. december 2026)

*Skrevet af orkestrator (33) efter brugerens go 24. december 2026 kl. ca. 18.30 dansk tid ("Vi tager din anbefaling"). Planen og tallene står i [prompt-orkestrator-24dec-34.md](prompt-orkestrator-24dec-34.md). Go'et gælder kun denne ene gang. Ellers er det højst tre sessioner. **Model: Opus. Effort: xhigh** til alle syv.*

**Til orkestratoren:** Start alle syv i ét kald kl. 20.51 UTC, efter at byggesessionerne er sat i gang. Prompten til hver er kun: *"Du er startet af orkestratoren (session-id: `<dit id>`). Brugeren følger ikke med. `git fetch origin`, læs `docs/prompt-ti-minutter.md` på `origin/main`, og løs opgave N efter 'Fælles for alle syv'."* Titlen står ved hver opgave. Kl. 21.00 UTC sender du dem "Gør dit afsnit færdigt, push, lav PR, merge og stop".

## Fælles for alle syv
- **Læs og skriv kun.** Ret ikke kode, tekster i programmet, andres dokumenter, sporets fil eller oversigterne. Kør ingen tests, og start ingen server. Du skriver kun i din egen nye fil, så ingen kommer i vejen for hinanden.
- **Gå direkte i gang.** Kvaliteten går forud for farten: Hellere tre afsnit, der er tjekket ordentligt, end alt halvt.
- **Push tit:** Commit og push efter hvert afsnit til din egen gren (navnet står ved opgaven, fra `origin/main`).
- **Stop ved kl. 21.00 UTC** (se `date -u`): Gør det afsnit færdigt, du er i gang med, senest kl. 21.10. Skriv øverst i filen, hvad der er gennemgået, og hvad der mangler, så en senere session kan fortsætte. Start ikke på noget nyt.
- **Så PR og merge** med `gh api` i to adskilte kald: `gh api repos/EspenOHalloran/atomlab/pulls -f title=... -f head=<gren> -f base=main`, vent et par sekunder, `gh api -X PUT repos/EspenOHalloran/atomlab/pulls/<n>/merge`, og tjek med `--jq .merged`. Afvises noget, så gå ikke uden om det. Send til sidst orkestratoren "færdig: opgave N, PR #..., de vigtigste fund" med `send_message`.
- **Er et domæne lukket,** så brug en anden kilde, og skriv det ned. Skriv altid ærligt, om du har læst hele kilden eller kun et uddrag.

## Opgave 1: Millers glasopstilling (kildetjek og drejebog)
Titel "Molekyler · Millers glasopstilling: drejebog". Gren `claude/miller-drejebog`. Fil: `docs/drejebog-miller.md`.

Millers forsøg fra 1953 som en model i Blender (nr. 5 i [plan-grafisk-loeft.md](plan-grafisk-loeft.md), se den med `grep -n "Miller"`). Læs også det om Miller i `docs/fakta-liv/begyndelsen.md`, `docs/fakta-liv.md`, `docs/kode/begyndelsen.md` og `docs/erfaringer/fakta-faelder-liv.md`, og [blender.md](erfaringer/blender.md).
1. **Kildetjek:** Hvordan opstillingen så ud (kolber, rør, elektroder, køler, fælde), hvilke gasser der var i, hvor længe den kørte, hvad der blev fundet, og hvad senere forskning siger om, hvorvidt gasserne passede til den tidlige Jord. Kilde ved hvert tal.
2. **Kort drejebog:** Hvor den skal bo i det, der allerede er bygget om Begyndelsen, hvad man ser og gør, teksterne på dansk til en 13-årig, "Ærligt talt", hvad der laves i Blender og i koden, størrelse og byggetrin.
3. Valg til brugeren til sidst, med anbefalingen først. Den bygges ikke, før orkestratoren har svaret.

## Opgave 2: Hylden med bøger i Blender (plan og prompt)
Titel "Videnskabsfolkene · Hylden i Blender: plan og prompt". Gren `claude/hylden-plan`. Fil: `docs/prompt-hylden-blender.md`.

Hylden i Opdagelserne skal løftes med Blender (linje 13 og 3 i tabellerne i [drejebog-introtur.md](drejebog-introtur.md): træ, læder og guld, der står stille, bogen, der åbner sig, i koden, højst 0,6 MB). Læs `docs/kode/opdagelser.md`, [blender.md](erfaringer/blender.md), [stilguide.md](stilguide.md) og hylden i `js/bog.js` med `grep`.
1. **Sådan er den i dag:** hvad der tegnes, hvordan navnene, trykfladerne og de smalle bredder virker, og hvilke tests der rammer den.
2. **Vurderingen:** Bliver den tydeligt bedre i Blender, også på en telefon? Sig ærligt, hvis svaret er nej, eller hvis kun noget af den gør.
3. **Planen og en færdig prompt** til byggesessionen: modellen, teksturerne, det, der bliver i koden, reserven uden modellen, størrelse, tests og før- og efter-billeder. Curies bog bygges stadig, så skriv, hvilke filer der er optaget.

## Opgave 3-7: Eftersyn og faktatjek af én bog
| Nr. | Bog | Titel | Gren | Fil |
|---|---|---|---|---|
| 3 | Curie (kun det, der er merget) | "Eftersyn · Curie" | `claude/eftersyn-curie` | `docs/eftersyn-boeger/curie.md` |
| 4 | Bohr | "Eftersyn · Bohr" | `claude/eftersyn-bohr` | `docs/eftersyn-boeger/bohr.md` |
| 5 | Ørsted | "Eftersyn · Ørsted" | `claude/eftersyn-oersted` | `docs/eftersyn-boeger/oersted.md` |
| 6 | Newton | "Eftersyn · Newton" | `claude/eftersyn-newton` | `docs/eftersyn-boeger/newton.md` |
| 7 | Galilei | "Eftersyn · Galilei" | `claude/eftersyn-galilei` | `docs/eftersyn-boeger/galilei.md` |

Læs bogen med friske øjne, som den ligger på `origin/main`: teksterne i `js/data/opdagelser/<bog>.js` og `js/data/forloeb/`, tegningen i `js/bog/<bog>*.js` og faktafilen i `docs/fakta-videnskabsfolk/`. Læs først [fælderne](erfaringer/fakta-faelder.md) og [tjekliste B](tjeklister/).
1. **Fakta:** Tjek de påstande, hvor en fejl er værst (tal, årstal, hvem der gjorde hvad først, citater og oversættelser), mod andre kilder end dem, faktafilen allerede bruger.
2. **Fysik og kode:** Viser tegningen det rigtige? Er der en fejl i regnestykkerne eller en tilstand, hvor man kan sidde fast?
3. **For en 13-årig:** Fagord uden forklaring, svære sætninger, svar, der røbes for tidligt, og ting, der siges to gange.
4. **Listen:** højst 15 fund, det værste først. Hvert fund har fil og linje, hvad der står, hvad der er galt, kilden og et forslag til rettelse. Skriv også, hvad der blev tjekket og holdt. Find ikke på fund for at fylde listen: "Ingen fejl fundet i ..." er et godt svar.
