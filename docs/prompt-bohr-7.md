# Prompt: Bohrs bog, B6 Svarsedlerne

*Skrevet 24. december 2026 efter B5 (spor Videnskabsfolkene). Sjette af otte byggetrin (B1-B8, [drejebogens](drejebog-bohr.md) afsnit 15). Mellemstor til stor opgave, én PR. **Model: Opus. Effort: xhigh** (den er omstridt og bogens wow).*

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene.

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Bohr B6: Svarsedlerne". Tjek først i `origin/main`, at B6 ikke er lavet (`git ls-tree origin/main js/bog/bohr-sedler.js js/data/bell.js`). Ny gren `claude/bohr-b6` fra `main`.
>
> Byg B6 fra `docs/drejebog-bohr.md` afsnit 8: opslaget "Svarsedlerne" (Bells spil). Ikke papirerne (B7) eller "Om Bohr" (B8).
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 2, 3, 8, 12, 13 og 15, faktafilens afsnit 3, 7 og 8 (`docs/fakta-videnskabsfolk/bohr.md`), B4 og B5 i `docs/kode/opdagelser-bohr.md`, `docs/stilguide.md` A, B og C og tjekliste B, C, D og F.
>
> Det, der skal laves:
> 1. **`js/data/bell.js`** (uden DOM, så Kvantefysik kan bruge den): de tre spørgsmål, de otte sedler, hvor tit en seddel giver samme svar på to forskellige spørgsmål (1 eller 3 ud af 3), og lyspartiklernes svar (altid ens ved samme spørgsmål, ens i 1 ud af 4 ved 60°) med en tilfældighed, testen kan styre.
> 2. **`js/bog/bohr-sedler.js`:** forordet (1964), del 1 (udfyld sedlen, måleren, alle otte sedler efter tre forsøg) og del 2 (400 par, måleren synker under stregen, "Ingen seddel kan det her"). Mus, tryk og tastatur. ROLIG: måleren i fire trin.
> 3. **Linjen til den, man holdt med:** `holderMed()` fra `js/bog/bohr-ven.js` giver `'einstein'`, `'bohr'`, `'vedikke'` eller `null` (så vises ingen linje). De tre linjer står i drejebogen.
> 4. **`hvorfor`-kortet "Taler partiklerne sammen?"** og `/faktatjek` på alle tekster. *Sammenfiltret* står ikke i Ordbogen endnu: Forklar det første gang her, og overvej et ord i `js/data/ordbog.js`.
> 5. **Vejene:** `OPSLAG` får opslaget efter `vennen`, og valget i B5 ("Og du?") får knappen "Kan man afgøre det? ›" (`VEN.valg`). Knappen skal også virke uden et valg.
> 6. **Tests** (`tests/opdagelser.mjs`): Node (alle otte sedler, mindst 1/3, 1/4 ved 60°, samme spørgsmål giver altid samme svar) og i browseren med mus, tryk og ROLIG på 844×390 og 360×640. Listen over opslag i "Bohrs tur: tre trin og to gæt" skal rettes.
>
> **Rør ikke** `js/kvante/`, `js/scene3d.js` og Einsteins bog. Kun læsning.
>
> Afslut med `/faerdig`, B6 i `docs/kode/opdagelser-bohr.md`, kryds i drejebogens afsnit 15, status i sporets fil, prøvelistens nr. 75 (samme prøve) og `docs/prompt-bohr-8.md` (B7, papirerne). Commit, PR og merge.

## Husk
- Skriv ikke, at Bohr vandt, eller at Einstein tog fejl. Forsøgene udelukker aftalte svar *sammen med*, at den ene måling ikke påvirker den anden.
- Tilfældet må ikke snyde: mindst 400 par, og måleren viser først tal efter 50.
- Regel 1 skal føles som en regel i en leg. Det er drejebogens mest usikre punkt.
- Den nemmeste måde at teste på: Kopiér Bohrs blokke fra `tests/opdagelser.mjs` til en midlertidig fil med starten og slutningen af testen (ca. 1 minut), og slet den igen. `tests/vaerktoejer/bohr-ven-billeder.mjs` kræver en server på port 8765 (`python3 -m http.server 8765`), som skal stoppes før `koer-alle.mjs`.
- På en telefon på langs er feltet kun ca. 210 px højt. B5 lægger tegningen på fotoets plads og ordene ved siden af.
