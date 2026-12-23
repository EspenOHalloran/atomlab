# Prompt: Ørsted Ø5, de fire sider fra 1820

*Færdig 23. december 2026.*

*Skrevet 23. december 2026 efter Ø4 (spor Videnskabsfolkene). Kilden selv: hele skriftet, side for side. Mellemstor opgave, én PR.*

**Model og effort:** Opus, **effort høj**. **Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene. Jeres go 23. december 2026: "Det er fine valg, byg bare videre på Ørsted".

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Ørsted Ø5: De fire sider". Tjek først i `origin/main`, at det ikke er lavet (`git grep -n "id: 'bogen'" origin/main -- js/data/opdagelser/oersted.js` må ikke give noget). Gren: `claude/oersted-o5`.
>
> Byg opslaget med de fire sider (`docs/drejebog-oersted.md` afsnit 7). Ikke "Om Ørsted" (Ø6).
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 7, 11 og 15, faktafilens afsnit 1, 2, 6, 7 og 8 (`docs/fakta-videnskabsfolk/oersted.md`), afsnittet om Ø4 i `docs/kode/opdagelser-oersted.md`, N5a i `docs/kode/opdagelser-newton.md` og tjekliste B, D og F. Se `BOGEN` i `js/data/opdagelser/newton.js` og Newton i `billeder/biblioteket/lav_bogsider.py`, og brug den samme klods (`slags: 'sider'`). Søg med grep, og læs ikke `js/bog.js` eller `tests/opdagelser.mjs` hele.
>
> Det, der skal laves:
> 1. **Billederne:** fire webp (ca. 190 KB hver) med `lav_bogsider.py` og kilden i `KILDER.md`. Er et domæne lukket, så spørg med `update_environment`.
> 2. **`BOGEN`:** linjen øverst, fire faner og ni glødende steder med latin og dansk. Felterne skal ramme.
> 3. **"Linje for linje"** til alle fire sider. Side 1 og 3 læses som billeder. Teksterne lægges i en ny `docs/fakta-videnskabsfolk/oersted-tekster.md`. `/faktatjek`.
> 4. **Hentning:** intet hentes, før opslaget åbnes.
> 5. **Gåden:** `GÅDE.videre: 'Se det i bogen fra 1820'` ind, `GÅDE.påVej` ud, og `VEJE.sætning` siger kun, at "Om Ørsted" er på vej. Testen kræver i dag `!GÅDE.videre`: ret den.
> 6. **Tests:** Node: ni steder, latin og dansk, og at felterne er på siden. Browser: fra gåden til bogen, fanerne, og at intet hentes før.
>
> Afslut med `/faerdig`, Ø5 i `docs/kode/opdagelser-oersted.md`, kryds i drejebogens afsnit 15, status i sporets fil og `docs/prompt-oersted-7.md` (Ø6, "Om Ørsted"). Flyt denne prompt til `docs/arkiv/`. Commit, PR og merge.

## Husk
- Wikimedia svarer 429, når flere sider hentes lige efter hinanden. Vent mindst 10 sekunder, og tjek, at filen ikke er en fejlside på 3.352 bytes.
- Skriv "ringen om tråden", ikke "magnetfeltet", og sig, hvor minus sidder.
- Knappen "Se ringen i 3D ›" ved sted 8 går til Strøm og magneter. Ret ikke i `js/strom/` eller `js/data/strom.js`, hvis en anden session ejer dem.
- Kommer der en `.tg-videre` i gåden, skjuler `style.css` selv "Næste side" dér.
- `docs/kode/opdagelser-oersted.md` er ca. 14 KB. Kommer den over 20, så flyt Ø1-Ø3b til en egen fil.
