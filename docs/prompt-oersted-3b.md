# Prompt: Ørsted Ø3b, laboratoriet efter turen

*Skrevet 23. december 2026 efter Ø3 (spor Videnskabsfolkene). Punkt 5 fra [Ø3's prompt](arkiv/prompt-oersted-4.md), delt ud, så hver session er lille nok. Lille til mellemstor opgave, én PR.*

**Model og effort:** Opus, effort høj. **Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene. Jeres go 23. december 2026: "Det er fine valg, byg bare videre på Ørsted".

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Ørsted Ø3b: Laboratoriet". Tjek først i `origin/main`, at det ikke er lavet (`git show origin/main:js/data/opdagelser/oersted.js | grep -A4 "kapitler: \["`: der må kun være `traad`). Gren: `claude/oersted-o3b`.
>
> Byg laboratoriet efter turen "Den urolige nål" (`docs/drejebog-oersted.md` afsnit 5, "Laboratoriet"). Ikke gåden (Ø4) eller siderne.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 1 og 5 og afvigelserne i afsnit 15, `docs/kode/opdagelser-oersted.md` (Ø2 og Ø3), `docs/stilguide.md` B7, B8, B9, B16 og C3 og tjekliste D og F. Læs hele `js/bog/oersted.js` og `js/data/opdagelser/oersted.js`, og `fri` i `js/bog/newton.js` (kapitelknapperne).
>
> Det, der skal laves:
> 1. **Kapitelknapperne** (`hs-kapitler`) med tre kapitler i `FRI.kapitler`: "Tråden", "Ting imellem" og "Andre nåle".
> 2. **"Tråden":** Tråden kan ligge over, under, til siden og på tværs, og kasserne fra Ø2 kan stadig fyldes. Genbrug `flytTråd` og `trådCm` (til siden) og `drejet: 90` i `feltVedNål` (på tværs). **På tværs står nålen helt stille, og det er det, man selv finder: ingen tekst nævner det** (C3). Vælg selv, om det er knapper eller et greb, og sig, hvad der er valgt fra.
> 3. **"Ting imellem":** de fem ting fra trin 3 og en **jernplade**, hvor nålen bliver urolig og ikke peger, som den plejer. Skriv ikke et gradtal for jern, for det afhænger af pladen (faktafilen afsnit 7).
> 4. **"Andre nåle":** magnet, messing og glas. Kun magneten drejer (faktafilen afsnit 2, side 3).
> 5. **`VEJE`:** "Leg med kasserne" passer måske ikke mere, når der er tre kapitler. Ret `FRI.alt`, så den passer til alle tre.
> 6. **Tests:** Node: stille på tværs, og kun magneten drejer. Browser: de tre kapitler med musen, og at knapperne kan være på 844×390 og 360×640.
>
> Afslut med `/faerdig`, Ø3b i `docs/kode/opdagelser-oersted.md`, kryds i drejebogens afsnit 15, status i sporets fil og `docs/prompt-oersted-5.md` (Ø4, gåden "Fire svar", effort xhigh). Flyt denne prompt til `docs/arkiv/prompt-oersted-3b-lab.md` (navnet `prompt-oersted-3b.md` er brugt i arkivet). Commit, PR og merge.

## Husk
- **Tegn aldrig en ring om tråden,** heller ikke som glød eller et glimt: Det er gådens svar (Ø4). Vis derfor heller ikke tråden set fra enden.
- Skriv altid, hvor **minus** sidder, når nålen drejer mod vest eller øst. Skriv "kraften", ikke "magnetfeltet".
- **På tværs er der to veje, og kun den ene står stille** (regnet i Ø3 med `feltVedNål`, 1,7 A i 2 cm): Ligger minus mod øst, så feltet peger samme vej som Jordens (`drejet: 90`, 33,8 µT mod nord), eller mod vest, så det peger imod (`drejet: -90`, −0,2 µT, så nålen langsomt kan vende helt om)? Tjek selv, hvilken ende det svarer til, og hvad Ørsted skrev på side 3, før det vælges. Det enkleste er kun at have den vej, hvor nålen står stille.
- `s.trin === 'kasser'` med `lab: true` er laboratoriet nu. `imellem` og `under` har deres egen geometri uden batteriet (`geoBord`, `geoUnder`).
- På en lav skærm på langs står knapperne ved siden af tegningen (`data-oe-trin="lab"` i `style.css`).
- En ny linje i `js/data/forloeb/` får `--ændret` til at vælge næsten alle tests (ca. 30 min). Ændringer kun i `js/bog/oersted.js` og `js/data/opdagelser/oersted.js` vælger færre.
