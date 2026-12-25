# Prompt: Introturens lyde og musik, trin 2 (ind i turen)

**Afløst 25. december 2026 af [prompt-introtur-lyd-3.md](prompt-introtur-lyd-3.md).**

*Skrevet 24. december 2026 af sessionen, der lavede lytteprøven. **Model: Opus. Effort: xhigh.** Spor: Forløb. Gren: `claude/introtur-lyd` (fortsæt på den, og merge `main` ind først). **Start først, når brugeren har hørt lytteprøven og valgt.***

**Lytteprøven:** https://claude.ai/artifact/7wxKrfMCivRug6nTgaRSzn (privat). Brugerens svar (24. december 2026 kl. ca. 23.50): **"jeg synes lyden skal være "film". lyden når molekyler støder sammen er stadig ikke helt på plads."**

**Det betyder (orkestrator 38):**
- **Musikken er "Filmen"** (Tjajkovskij, Borodin og Grieg), ikke Brahms. Forslaget til Brahms nedenfor gælder derfor ikke; del i stedet "Filmen" ved dens egne klip.
- **Sammenstødet er ikke godkendt.** Det, brugeren kalder molekyler, er nok heliumkernerne i Stjernen (`møde` og `carbon`). **Begynd med en ny lille lytteprøve:** 4-5 tydeligt forskellige bud på sammenstødet, til billederne og oven på "Filmen", og hver for sig (fx et kort, tørt slag; en dyb, blød klang; en glasagtig klang; næsten kun et lysglimt af lyd, hvor musikken bærer det). Send linket til orkestratoren, og **vent. Merg intet, før brugeren har godkendt sammenstødet.** Det øvrige i trin 2 kan bygges på grenen imens.
- **Hvad der er galt med sammenstødet (brugerens svar kl. ca. 23.55): "Lyder kunstig".** Byg derfor de nye bud af rigtige, optagede lyde, der er frie (fx pauke, stortromme, klokke, glas, sten eller torden, med kilde og licens i `KILDER.md`), og ikke af rene toner og støj. Lad højst ét af buddene være lavet i koden, til sammenligning.
- **Den nye lytteprøve er lavet (25. december 2026):** https://claude.ai/artifact/BMvCJwdXrNpB5DhAkXFPDs (privat), fem bud fra `lyd/introtur/lav_sammenstoed.py`. **Venter på brugerens valg.**
- **Ikke besvaret endnu:** om de andre nye lyde er gode, og om de stille scener skal have svage lyde.

## Prompt (kopiér)
> Navngiv chatten "Forløb · Introturen: lyde og musik 2". Læs `docs/prompt-introtur-lyd-2.md`, trin 2 og "Rør ikke" i `docs/prompt-introtur-lyd.md`, `lyd/introtur/KILDER.md`, `lyd/introtur/lav_proeve.py`, `docs/erfaringer/lyd.md`, `docs/kode/introtur.md` og `js/introtur.js`. Lav trin 2 efter brugerens valg.

## Det, der allerede findes på grenen
- `lyd/introtur/lav_lyde.py`: de nye lyde. `nul` er sekundet i filen, hvor slaget falder (sug før slaget: 0,75 s, 1,15 s og 3,2 s i supernovaen). Lyden skal altså startes **før** `møde`, `carbon` og `bum`.
- `lyd/introtur/lav_proeve.py`: `BUD` har hvert klip (fil, sekund i optagelsen, sekund i turen, overgang) og grundtonen til lydenes klang, `STYRKE` styrken af hver lyd, og `jævn()` løfter de svage steder.
- Optagelserne ligger **ikke** i repoet (100-170 MB hver) og skal hentes igen efter `KILDER.md`.
- `tests/vaerktoejer/introtur-video.mjs`: turen som film uden lyd, så lyden kan prøves til billederne.

## Det, der skal løses
- **Ventetiden skifter:** Prøven regner med 1,2 s mellem scenerne. Musikken må hverken gå i stå eller løbe fra billedet. Forslag til Brahms: ét stykke fra flammen til lige før supernovaen, ét fra paukeslaget (2:00,35 i optagelsen) og ét fra solopgangen (koralen 15:47,5). Hvert stykke begynder på sin scenes ur, og det forrige toner ud.
- **Før det merges:** Tjek Musopens licens på Wikimedia Commons eller musopen.org (se `KILDER.md`).
- **"Filmlyd":** Én ærlig linje på startkortet om, at der ingen lyd er i det tomme rum.
- Lyde og musik i alt højst ca. 3 MB (prøven er 160 kbit/s, 172 s er 3,4 MB, så brug ca. 112 kbit/s til musikken). MP3 kan spilles i alle browsere, også Safari.
