# Prompt: Ørsted Ø6, "Om Ørsted"

*Skrevet 23. december 2026 efter Ø5 (spor Videnskabsfolkene). Bogens sidste side: hvad det betød, og myten om tilfældet. Mellemstor opgave, én PR. Så er bogen hel.*

**Model og effort:** Opus, **effort høj** (mange fakta). **Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene. Jeres go 23. december 2026: "Det er fine valg, byg bare videre på Ørsted".

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Ørsted Ø6: Om Ørsted". Tjek først i `origin/main`, at det ikke er lavet (`git grep -n "export const OM" origin/main -- js/data/opdagelser/oersted.js` må ikke give noget). Gren: `claude/oersted-o6`.
>
> Byg "Om Ørsted" (`docs/drejebog-oersted.md` afsnit 8 og 9) og linkene begge veje.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 8, 9, 14 og 15, faktafilens afsnit 3, 4, 5 og 7 (`docs/fakta-videnskabsfolk/oersted.md`), `docs/fakta-videnskabsfolk/oersted-tekster.md`, `docs/kode/opdagelser-oersted.md`, N5b i `docs/kode/opdagelser-newton.md` og tjekliste B, D og F. Se `OM` i `js/data/opdagelser/newton.js`. Søg med grep, og læs ikke `js/bog.js` eller `tests/opdagelser.mjs` hele.
>
> Det, der skal laves:
> 1. **`OM`** i `js/data/opdagelser/oersted.js` efter drejebogens afsnit 8, og `om` i `OPSLAG`. `BOGEN.sidst: 'Men var det et tilfælde?'` ind, og `VEJE.sætning` må ikke længere sige "på vej".
> 2. **"Ærligt talt":** drejebogens punkter og de tre fra koden: nålens retning med jern er valgt (Ø3b), én nål er vist fire steder på samme tid, og den drejer 45° i alle fire svar (Ø4). Og at ingen, der er uddannet i latin, har læst oversættelsen (Ø5).
> 3. **Gør det selv:** "Se ringen, Ørsted aldrig så ›" til `strom:felt` (bruges allerede ved "Rundt i ring" i Ø5). Prøv, at turen "Nålen og spolen" ikke starter oven i.
> 4. **Links tilbage:** "Læs Ørsteds bog ›" på kortet `orsted` i `js/data/strom.js` og ved aluminium i `js/data/fakta.js`. Én linje hvert sted. Spørg orkestratoren, hvis en anden session ejer filerne.
> 5. **`/faktatjek`** af det hele. Det usikre står i drejebogens afsnit 14: "nordmanden Hansteen", "få uger efter" og "mange måtte prøve det selv" (udgår, hvis der ingen kilde er). Resultatet skrives i `oersted-tekster.md` som afsnit 4.
> 6. **Tests:** Node: budgettet, vejene og "Ærligt talt". Browser: fra den sidste side til "Om", og linkene begge veje. Ret testen, der i dag kræver "på vej" og `OPSLAG` uden `om`.
>
> Afslut med `/faerdig`, Ø6 i `docs/kode/opdagelser-oersted.md`, kryds i drejebogens afsnit 15 og status i sporets fil (bogen er hel, status prøve). Flyt denne prompt til `docs/arkiv/`. Commit, PR og merge.

## Husk
- **Lys og varme:** Skriv ikke bare "Det holder ikke i dag" om lyset. Lys viste sig senere at være en elektromagnetisk bølge. Brug formen fra "Linje for linje" på side 4.
- **Den danske udgave** er fra tidsskriftet *Hesperus* 1820 og blev trykt igen i 1920. Hvem der oversatte den, er ikke fundet.
- Side 1 og 2 er ikke sammenlignet med den danske udgave sætning for sætning. Svarer Wikimedia (vent 45 sekunder eller mere mellem kaldene), så hent `Side:Forsøg over den electriske Vexelkamps Indvirkning paa Magnetnaalen.pdf/1` og `/2` på da.wikisource.org, og se især efter Wleugels titel og kobberpladerne, der hælder (side 1, linje 9-10 og 23-25).
- `docs/kode/opdagelser-oersted.md` er ca. 16 KB. Kommer den over 20, så flyt Ø1-Ø3b til en egen fil.
