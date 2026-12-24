# Prompt: Curies bog, C3 del 2 Laboratoriet med 12 prøver

*Skrevet 24. december 2026 efter C3 del 1 (spor Videnskabsfolkene). Turen er hel (trin 1-3 og "Det så du"). Det, der mangler i C3, er laboratoriet med 12 prøver. Lille til mellemstor opgave, én PR. **Model: Opus. Effort: høj.***

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene.

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Curie C3 del 2: Laboratoriet". Tjek først i `origin/main`, at det ikke er lavet (`git grep -n "begblende" origin/main -- js/data/opdagelser/curie.js`). Ny gren `claude/curie-c3-lab` fra `main`.
>
> Byg laboratoriet i Curies bog: 12 prøver fra Maries tabel på hendes måler. Turen må ikke ændre sig.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, `docs/kode/opdagelser-curie.md` (C2 og C3), faktafilens afsnit 1 (`docs/fakta-videnskabsfolk/curie.md`), `docs/stilguide.md` C3 og tjekliste F. I koden: `js/bog/curie-maaler.js` og `js/data/opdagelser/curie.js` helt.
>
> Det, der skal laves:
> 1. **Prøverne:** Gult uransalt 7, uransyre 6, grønt uranoxid 18, sort uranoxid 27, uran 24, thoriumoxid i tyndt lag 22 og i tykt lag 53, begblende fra Johanngeorgenstadt 83, fra Joachimsthal 67 og fra Cornwall 16, den grønne sten fra bjerget 52 og Maries egen 9 (`STEN_BJERG` og `STEN_EGEN` findes). De tre i trin 2 får et mærke (fx `tur: true`), for `PRØVER` bruges også af trin 2 og testen.
> 2. **Loddet:** `TOP` er 26, og 83 kan ikke være der. Forslag: et tungere lod til de stærke prøver (`vægt` 1 op til 26, 2 op til 53, 4 derover). Målingen kører med `tal / vægt`, så hånden føles som i trin 2, loddet tegnes større, og skiltet siger "Loddet ×2". Søjlen får sin egen akse. Marie brugte selv lodder, men at de var præcis 2 og 4 gange så tunge, er vores.
> 3. **Søjlerne:** 12 søjler er 8 px brede på en telefon. Forslag: smalle søjler uden navne på lærredet (tal på alle, når der er mindst 22 px til hver, ellers kun på den valgte), stregen ved rent uran, og navnet og tallet på knapperne.
> 4. **Knapperne:** et gitter med korte navne (4 i bredden på en telefon på højkant, 6 på pc). Prøv 375×667 og 844×390 først. På langs er kolonnen smal.
> 5. **Teksterne:** en kort linje til hver prøve, når den er målt. "Begblende" forklares ("en sort, tung malm med uran i"). **Det sorte oxid slår rent uran, og ingen tekst siger det eller forklarer det** (noget, man selv finder). Cirklen med uranets del vises kun, hvor formlen er kendt (thorium har ingen uran, de to grønne sten har den samme, 51 %).
> 6. **Tests** i `tests/opdagelser.mjs`: Node: de 12 tal er tabellens, alle hænder får det rigtige tal også med det tunge lod, og trin 2 har stadig kun 7, 18 og 24. Browser: de 12 prøver på 844×390 og 375×667, og én stærk prøve målt med fingeren.
>
> **Rør ikke** `js/bog/curie-sten.js` (undtagen ved en fejl), `js/vaerksted.js`, `js/reaktor.js`, `js/lys.js`, `js/data/fakta.js`, `js/data/hvorfor.js`, `js/data/citater.js` og `js/scene3d.js`. I `style.css` kun Opdagelsernes blok.
>
> Afslut med `/faerdig` og `/faktatjek`, `docs/kode/opdagelser-curie.md`, kryds ved C3 i drejebogens afsnit 15, status i sporets fil, prøven i "Ikke afprøvet" (Curies punkt 85) og `docs/prompt-curie-5.md` (C4 Følg strålingen). Commit, PR og merge.

## Husk
- Den sorte oxids formel er ikke slået op i tabellen. Alle uranets sorte oxider er 85-88 % uran, så cirklen er næsten fuld uanset hvad.
- Billeder af trin 3: `tests/vaerktoejer/curie-sten-billeder.mjs` (fire størrelser på 20 sekunder). Laboratoriet: `curie-billeder.mjs` (id `lab`).
