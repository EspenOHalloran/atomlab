# Prompt: Ny orkestrator 21. december 2026

*Skrevet af orkestratoren session_01VDmQu7Hr6Dd1Sx6ZUdeHb4 ved ca. 251.000 tokens. **Model: Opus. Effort: medium.** Orkestratoren bygger ikke selv.*

---

Navngiv chatten "Orkestrator · 21. december (2)". Læs [orkestrator-status.md](orkestrator-status.md) og [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7, ikke mere, før du skal bruge det. **Slå din egen `context_usage` op i hver tur** (afsnit 6: forbered skiftet ved 200.000, skift ved 250.000).

## Kører (startet af den forrige, så `children: true` viser dem ikke: brug id'erne)
1. **"Videnskabsfolkene · Galilei G3"** (session_01VDmQu7iQihtV8oDtGd4WV1, høj). Ejer Galileis filer og `js/opdagelser.js`.
2. **"Småting · Tre små rester"** (session_01VDmQu7XbpsuqzsPpwuqkHy, medium): BepiColombo, elektronen i "Gennem bakken", linket til lysuret og Pluto (start på hjertesiden og et spørgsmål om bagsiden, ikke andet på Pluto). Ejer `js/forloeb.js`, Plutos, Merkurs, Einsteins og Kvantefysiks filer.
3. **"Måner · Europas skygger, sidste forsøg"** (session_01VDmQu8x8joaNGYoiUGCLCh, xhigh, [prompten](prompt-europa-skygger.md)). Sender først fund og plan: svar på den, før den retter. Lykkes ét ordentligt forsøg ikke, tones skyggerne ned (jeres valg). Kald det ikke løst, før brugeren har set det.

De har fået besked om at skrive til dig. Bestil et tjek højst 50 minutter frem.

## Køen (jeres go er givet)
1. **Asteroidebæltet A3 "Vesta og Ceres"** (Opus xhigh, [drejebogens afsnit 17](drejebog-asteroidebaeltet.md)), når højst én session kører. Normalt højst to ad gangen; jeres ja til tre gjaldt kun skyggerne.
2. **Oprydningen** af `docs/ikke-afproevet.md` og `tests/README.md`, når de tre er færdige (se status).
3. **Mål connectors** på den første nye session, efter brugeren siger, de er slået fra (før: ca. 97.000 tokens).

## Venter på brugerens svar
- **Automatisk advarsel om tokens** (foreslået 21. december): et lille hook i `.claude/settings.json`, der læser sessionens log og skriver en advarsel ved 200.000 og 250.000 tokens. **Go givet 21. december** ([prompten](prompt-token-advarsel.md)).
