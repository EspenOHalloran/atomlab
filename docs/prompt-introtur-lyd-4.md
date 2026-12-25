# Prompt: Introturens lyde og musik, del 4 (sammenstødet, licensen og PR'en)

*Skrevet 25. december 2026 af sessionen, der byggede lyden ind. **Model: Opus. Effort: medium.** Spor: Forløb. Gren: `claude/introtur-lyd`. **Startes først, når brugeren har valgt sammenstødet.***

## Prompt (kopiér)
> Navngiv chatten "Forløb · Introturen: lyde og musik 4". Fortsæt på grenen `claude/introtur-lyd`, og merge `origin/main` ind. Læs `docs/prompt-introtur-lyd-4.md` og afsnittet "Lyden" i `docs/kode/introtur.md`. Brugeren har valgt sammenstødet: **[navnet, og om det skal være kraftigere eller svagere]**. Gør de tre ting i prompten, og merge så med `/faerdig`.

**Færdig 25. december 2026:** Glasset er sat ind, licensen er bekræftet, og brugeren har hørt [hele turen](https://claude.ai/artifact/MVXhhPSJytDvTMqqWhFs3b) og sagt ja til at merge den, som den er. Kun lydknappen (spørgsmål 3) er ikke besvaret.

## Det, der mangler
1. **Sammenstødet.** Er det Gongen, så spring dette over. Ellers: Hent VCSL ([KILDER.md](../lyd/introtur/KILDER.md)), kør `lav_filer.py <arbejdsmappe> <VCSL> <bud> kun`, og gør som i "Skift sammenstødet" i `docs/kode/introtur.md`. Kraftigere eller svagere er kun tallet `dB`.
2. **Licensen for Tjajkovskij.** Ét kald til Wikimedia Commons (den sagde fra 25. december): Find 1. sats af symfoni nr. 6 fra Musopen, og sammenlign størrelsen med 147.106.209 byte. Siger Commons stadig fra, så bed om adgang til `musopen.org` med `update_environment`. Kan den ikke bekræftes, så spørg brugeren, om archive.org er nok, før der merges.
3. **PR og merge** med `/faerdig`. `--ændret` vælger alle tests på grund af et afsnit i `index.html`. Listen, der blev kørt i stedet, er tests for de ændrede js-filer og `karrusel`.

## Spørgsmål, der venter på brugeren
1. ~~Hvilket sammenstød?~~ Glasset. Styrken bliver, som den er.
2. (Besvaret: de bliver.) Skal de stille scener (det sorte hul, Enceladus og hylden) have svage lyde? De er med nu og fjernes ved at slette deres linje i `LYDE`.
3. **Forslag:** En lydknap ved siden af pause, mens turen kører. Nu kan lyden kun slukkes på startkortet. Anbefaling: ja, det er en lille ting.
