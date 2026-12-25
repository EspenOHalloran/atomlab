# Prompt: Batteriet i Blender (skitse)

*Skrevet af orkestrator (45) 25. december 2026. Brugerens go er fra samme dag. Spor Batteriet. **Model: Opus. Effort: xhigh.** Én PR.*

## Prompt (kopiér)

> Spor: Batteriet. Navngiv chatten "Batteriet · Blender-skitse". Tjek først i `origin/main` og grenene, at det ikke er lavet. Ny gren `claude/batteri-blender` fra `main`.
>
> Byg en skitse i Blender af et opskåret batteri på et bord: plader af kobber og aluminium, ledninger, en rigtig afbryder og en lampe. Krystallerne, ionerne og elektronerne bliver i koden, som de er. Det er en skitse, brugeren skal se, før den bliver den, alle får.
>
> Læs: `docs/lige-nu/batteriet.md`, linjerne om `js/batteri.js` i `docs/kode/skaerme.md`, `docs/erfaringer/blender.md` (hele), `docs/plan-grafisk-loeft.md`, `docs/stilguide.md` og tjekliste D, E og F. I koden: `js/batteri.js`, `billeder/blender_faelles.py`, `js/blender/bagt.js`, `js/blender/hent.js` og et bord, der ligner (`js/strom/bord-blender.js` med `billeder/strom/lav_bord.py`). Genbrug formerne, træet, rummet og afbryderen, hvor de passer.
>
> Krav:
> 1. **Kun med en adresse:** Uden den er Batteriet præcis som før. Vælg et navn, der ligner de tidligere skitsers, og skriv den fulde adresse i din besked.
> 2. **Ionerne har blikket.** Bordet og pladerne må ikke tage opmærksomheden fra køen af ioner og elektronernes vej. Vælg træets farve og lyset efter det, og mål lysstyrken omkring ionerne før og efter.
> 3. **Ærligt:** Skriv i "Ærligt talt", at atomerne er tegnet alt for store i forhold til batteriet, og at et rigtigt batteri er rullet eller lagt i mange tynde lag. Kobber sidder ved grafitten og aluminium ved metaloxidet. Tjek det og de andre påstande med `/faktatjek`.
> 4. **Turen og laboratoriet skal virke uændret:** kameraets plads (`pasBatteri`), skiltene, grafen og knapperne i alle størrelser. Prøv et langsomt net med modulet og filen holdt tilbage hver for sig, og "Næste ›" imens.
> 5. **Tabletten** henter højst ca. 0,6 MB og får en lettere model.
> 6. **Prøv tre kameravinkler i lav opløsning på ét ark,** før detaljerne laves.
> 7. **Tests:** 5-10 af det vigtigste i `tests/batteri-blender.mjs`, og `batteri` skal stadig bestå.
> 8. **Før- og efter-billeder** fra samme vinkel på ét ark: pc og tablet, lampen tændt og slukket. Læg arket på grenen, og skriv til orkestratoren, hvor det ligger, og din egen ærlige dom: Er det bedre, og forklarer det mere?
>
> Rør kun Batteriets egne filer, din egen blok i `style.css` og nye filer. Skal noget fælles i `js/blender/` ændres, så spørg orkestratoren først.
>
> Afslut med `/faerdig`, `docs/kode/skaerme.md`, sporets fil og `docs/plan-grafisk-loeft.md`.
