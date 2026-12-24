# Prompt: Bohrs bog, B8 Om Bohr

*Skrevet 24. december 2026 efter B7 (spor Videnskabsfolkene). Sidste af otte byggetrin (B1-B8, [drejebogens](../drejebog-bohr.md) afsnit 15). Mellemstor opgave, én PR. **Model: Opus. Effort: høj.***

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene. Den retter én linje i flere andre dele (se nedenfor), så spørg orkestratoren, hvilke filer andre sessioner har fat i.

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Bohr B8: Om Bohr". Tjek først i `origin/main`, at B8 ikke er lavet (`git grep -n "export const OM" origin/main -- js/data/opdagelser/bohr.js`). Ny gren `claude/bohr-b8` fra `main`.
>
> Byg B8 fra `docs/drejebog-bohr.md` afsnit 10: opslaget "Om Bohr" (klodsen `om` i `js/bog.js`), linkene begge veje og et eftersyn af hele bogen.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 1, 2, 10, 13 og 15, faktafilens afsnit 1-4 og 7 (`docs/fakta-videnskabsfolk/bohr.md`), linjerne "Snyd" i `docs/kode/opdagelser-bohr.md` (de skal med i "Ærligt talt"), B7 samme sted, Ø6 i `docs/kode/opdagelser-oersted.md` (det seneste "Om"-opslag), `docs/stilguide.md` A, B og C og tjekliste B, D og F.
>
> Det, der skal laves:
> 1. **`OM`** i `js/data/opdagelser/bohr.js` efter drejebogens tekster: to tal, tre sætninger, den vigtige knap "Hvorfor er der trin? ›" (Atomets toner i Kvantefysik), fire spørgsmål, "Vil du vide mere?" og "Ærligt talt". `OPSLAG` får `om` til sidst.
> 2. **Kilderne først:** Find Bohrs egen fortælling om sporvognen, eller slet den (spørgsmål 3). Tjek hafnium og de tal, der ikke står som "Sikker".
> 3. **Vejen hertil:** `BOGEN.sidst` i "Artiklen fra 1913" får "Hvem fik så ret?", og på ark 2 kommer "Byg neon, som vi gør i dag ›" til Værkstedet.
> 4. **Links begge veje** efter tabellen i afsnit 10, én linje hvert sted. Kun til det, der findes (stilguiden A9).
> 5. **Eftersyn:** Læs hele bogen fra ende til anden som en 13-årig. Er der gentagelser mellem siderne, eller noget, "Om" siger, som et opslag allerede har sagt?
> 6. **Tests** i `tests/opdagelser.mjs`: "Om" (budgettet tjekkes allerede), linkene begge veje, og 844×390 og 360×640. Listen over opslag i "Bohrs tur: tre trin og to gæt" skal rettes.
>
> **Rør ikke** `js/kvante/`, `js/scene3d.js` og de andre bøger ud over den ene linje med linket.
>
> Afslut med `/faerdig` og `/faktatjek`, B8 i `docs/kode/opdagelser-bohr.md` (bliver filen over 20 KB, så del den op), kryds i drejebogens afsnit 15, status i sporets fil (bogen er hel, status "prøve"), prøvelistens nr. 75 og oversigten i `docs/lige-nu.md`. Commit, PR og merge.

## Husk
- Ingen af dem "vandt": Forsøgene udelukker kun aftalte svar sammen med, at intet virker på afstand (faktafilen afsnit 7).
- Ark 3 og 4 (brevene) mangler stadig originalen. Citér dem ikke.
- Skemaet over ringene står på s. 497 og ikke 496 (rettet i B7).
- Test kun Bohr: Kopiér starten, Bohrs blokke og slutningen af `tests/opdagelser.mjs` til en midlertidig fil i `tests/` (ca. 25 sekunder), og slet den igen.
- Billedværktøjerne `tests/vaerktoejer/bohr-*-billeder.mjs` kræver en server på port 8765, som skal stoppes før `koer-alle.mjs`.
- I `style.css` skal den sidste regel på hver linje have `#opdagelser`, ellers køres alle tests.
