# Prompt: Liv PR 1, den nye celle til alle

**Lavet 25. december 2026.** Det, der mangler, står i [prompt-liv-celle-merge.md](prompt-liv-celle-merge.md).

*Skrevet 25. december 2026 efter [reviewet](review-liv.md). **Må først startes, når brugeren har sagt ja til skitsen.** Model: Opus. Effort: xhigh. Spor: Molekyler. Gren: fortsæt på `claude/liv-review` (skitsen ligger dér og er ikke merget), og merge `origin/main` ind først.*

Navngiv chatten "Molekyler · Liv: den nye celle". Læs `docs/review-liv.md` (og brugerens svar), `docs/kode/liv.md`, `docs/erfaringer/blender.md`, tjekliste D, E, E3 og F og `docs/erfaringer/fakta-faelder-liv.md`.

1. **Ret efter brugerens svar** på de tre spørgsmål i reviewet (åbnet eller hel, farverne, for meget på).
2. **Vis den til alle:** Hent den med `lavHentModel` (`js/blender/hent.js`), så "Henter …" og den gamle celle som nødløsning virker som i de andre dele. `?celle=gammel` viser den gamle. Prøv med modulet og filen holdt tilbage hver for sig, og mens man trykker på "Næste ›" i turen.
3. **Kameraet:** Skitsen slår `styring.autoRotate` fra ved cellen, men tænder den ikke igen ved de andre trin. Det skal rettes. Tjek også zoomet ind i cellekernen (`IND`), og turens tryk på kernen i alle størrelser.
4. **Navne:** Tryk på en ting giver et lille navn og én sætning (mitokondrie, Golgi, netværket, ribosomer). Højst to nye fagord fremme. Nye ord i Ordbogen.
5. **"Ærligt talt":** Forslaget står i reviewet. `/faktatjek`, også pakkernes fart, hindens tykkelse og antallet af ribosomer, der ikke er slået op endnu.
6. **Tests:** 5-10 tjek i `tests/liv.mjs` (modellen kommer frem, nødløsningen, kernen kan trykkes på, pause, oprydning af hukommelsen, ingen fejl). `introtur` viser måske Liv: tjek det.
7. Mål på Tab A11 (linje i "Ikke afprøvet"), og opdater `docs/kode/liv.md`.

Rør ikke de andre skærme i Liv. Væsken bag dem og cellekernen er PR 2.
