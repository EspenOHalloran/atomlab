# Prompt: Newton N5b, "Om Newton" og linkene

**Brugt og færdig 23. december 2026.**

*Skrevet 23. december 2026 efter N5a (spor Videnskabsfolkene). Mellemstor opgave, mest tekst og faktatjek. Den forrige prompt: [arkiv/prompt-newton-5.md](prompt-newton-5.md).*

**Model og effort:** Opus, effort høj. **Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene.

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Newton N5b: Om Newton". Tjek først i `origin/main`, at det ikke er lavet (`git grep -n "export const OM = " origin/main -- js/data/opdagelser/newton.js`). Gren: `claude/newton-n5b`.
>
> Byg det sidste opslag i Newtons bog, "Om Newton", fra `docs/drejebog-newton.md` afsnit 8 og 9, og linkene begge veje. Forsiden, turen, gåden og "Bogen fra 1687" er lavet (N1-N5a).
>
> Læs kun: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 8, 9, 13 og de sidste linjer i afsnit 14 ("Tjekkes i N5"), `docs/fakta-videnskabsfolk/newton-tekster.md`, Newton i `docs/erfaringer/fakta-faelder-videnskabsfolk.md`, og `OM` i `js/data/opdagelser/galilei.js` (fra linjen "Om Galilei") som mønster. Læs ikke hele drejebogen, faktafilen eller de andre bøger.
>
> Det, der skal laves:
> 1. **`OM`** i `js/data/opdagelser/newton.js` og `{ id: 'om', slags: 'om', titel: 'Om Newton' }` sidst i `OPSLAG`: tallene, højst tre sætninger, de fire spørgsmål, "Vil du vide mere?" og "Ærligt talt". Testen kræver højst to tal, tre sætninger og fire spørgsmål. `omHTML` i `js/bog.js` viser knapper i `nørd` og `ærligt` (`{ tekst, gaa, knap }`), men ikke i spørgsmålene, så "Læs Einsteins bog ›" (`opdagelser:einstein:tyngden`) skal stå under "Vil du vide mere?", eller også skal `visHvorfor` kunne tage et link (se efter, om den kan).
> 2. **"Ærligt talt" skal passe til det, der er bygget:** Skiltet i turens trin 4 siger, at Månen og dens vej er tegnet for små (N3b), og i gådens del 2 er kun stregernes ender vist (N4b). Skriv også, at ingen, der er uddannet i latin, har læst oversættelsen.
> 3. **`BOGEN.sidst: 'Men hvad betød det?'`**, så den sidste side fører til "Om Newton".
> 4. **Gør det selv:** Knappen "Se planeterne falde rundt om Solen" (`solsystem:overblik`) med linjen i drejebogens afsnit 9. Tjek på skærmen, at overblikket åbner, at tidsskyderen er fremme, og at turen "Rundt om Solen" ikke starter oven i.
> 5. **Links tilbage:** "Læs Newtons bog ›" (`opdagelser:newton`) i `js/data/sider/overblik.js` ved Keplers 3. lov og i `js/kosmos/rumtid.js`, hvor Newton nævnes i 1713. Tjek først, at ingen anden session retter i dem.
> 6. **Tests** i `tests/opdagelser.mjs`: `OPSLAG` er `forside,fortaelling,gaaden,bogen,om`, budgettet, Gør det selv åbner overblikket uden at turen starter, og linkene tilbage til bogen virker (se Galileis test "Bogen fra 1610" som mønster).
> 7. **`/faktatjek`** på det hele, skrevet nederst i `newton-tekster.md`: især "næsten ingen købte" fiskebogen, "man bruger stadig Newtons regel til rumskibe" (NASA), Månens 356.000-407.000 km (NASA) og Hookes brev.
>
> Afslut med `/faerdig`: N5b i `docs/kode/opdagelser-newton.md`, kryds i drejebogens afsnit 15 og i `docs/plan-videnskabsfolk.md`, status i sporets fil, Newton i oversigten `docs/lige-nu.md`, og ret nr. 46 i "Ikke afprøvet" til hele bogen med spørgsmålene i drejebogens afsnit 13. Så har Newton status "prøve", og Ørsted venter på et go. Commit, PR og merge.

## Husk
- Skriv **stenen**, aldrig kanonen (undtagen den ene linje i "Ærligt talt"). Der er ingen formel og intet G i *Principia*. Skriv altid, hvilken kalender en engelsk dato før 1752 står i.
- **60 eller 60,3?** På s. 407 skriver Newton selv, at regnestykket lader, som om Jorden står stille, og at afstanden ellers er 60½. Det kan være et punkt i "Vil du vide mere?".
- CSS uden `#opdagelser` får `--ændret` til at køre alle tests ([erfaringen](../erfaringer/testvaerktoejet.md)).
