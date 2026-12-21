# Prompt: Orkestrator natten til 22. december 2026

> **Afløst samme aften af [prompt-orkestrator-22dec.md](prompt-orkestrator-22dec.md).** Brug den.

*Skrevet af orkestratoren session_01VDmQu9194xgh5kHiEDCuGT ved ca. 250.000 tokens. **Model: Opus. Effort: medium.** Orkestratoren bygger ikke selv.*

Navngiv chatten "Orkestrator · natten til 22. december". Læs [orkestrator-status.md](orkestrator-status.md) og [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7. Tjek din egen størrelse i hver tur: `context_usage` viser tit 0, så læs den sidste `usage` i din egen log (`~/.claude/projects/*/*.jsonl`: `input_tokens + cache_creation_input_tokens + cache_read_input_tokens`). Forbered ved 200.000, skift ved 250.000. Bestil det første tjek med det samme (højst 50 minutter frem).

## Kører (`children: true` viser dem ikke, brug id'erne)
1. **Galilei G3** (session_01VDmQu7iQihtV8oDtGd4WV1, gren `claude/galilei-g3`): bygget, venter på tests, merger selv. Er på ca. 570.000 tokens: giv den intet nyt, arkivér den, når den er merget.
2. **Småting · Tre små rester** (session_01VDmQu7XbpsuqzsPpwuqkHy): pakken med fire punkter er pushet, testene kører, merger selv. Ca. 382.000 tokens: giv den intet nyt, arkivér efter merge.
3. **Måner · Europas skygger** (session_01VDmQu8x8joaNGYoiUGCLCh, xhigh): har fået go til plan A (retning på lyset i skyggen), ellers B (ton ned). Krav: kl. 10 må ikke blive dårligere, Enceladus og Titan uændrede. Den skal melde, præcis hvor brugeren skal stå. Først løst, når brugeren har set det.

## Natplanen (brugeren bad om en plan for natten 21. december). Højst to sessioner ad gangen
**Go er givet, i rækkefølge:**
1. **Advarslen om tokens** (Småting, Opus medium), når Småting er merget: start med `source_revision: claude/token-advarsel`, så hook'et er aktivt i den nye session. [Prompten](prompt-token-advarsel.md). Mangler: se beskeden komme frem i en rigtig session (evt. med en midlertidigt lav grænse, der ikke merges), dokumentlinjerne, merge main ind, PR og merge.
2. **Galileis oversættelse** (Opus høj), når G3 er merget: [prompten](prompt-galilei-oversaettelse.md).
3. **Oprydningen** af `docs/ikke-afproevet.md` og `tests/README.md` (Småting, Opus medium), når alle tre ovenfor og nr. 1 er færdige.
4. **Asteroidebæltet A3** (Solsystemet, Opus xhigh, [drejebogens afsnit 17](drejebog-asteroidebaeltet.md)), når højst én anden session kører. Nattens hovedopgave: start den så tidligt, reglen tillader, også før nr. 3. Mind den om grænserne for tokens og om at dele i flere PR'er, hvis den bliver for stor.

**Go givet 21. december ("Go til alle tre"), efter nr. 1-4 og på samme betingelser:**
- **Først: Eftersyn af turenes plads og UX/UI** (Forløb, Opus xhigh, kun et dokument, [prompten](prompt-eftersyn-ture-ux.md)): jeres go 21. december, skal køre før A4.
5. **Reaktorens ustabile pladstjek** (Småting, Opus medium): fejlet tre gange i hele samlingen, består alene ([aabne-punkter.md](lige-nu/aabne-punkter.md)). Find årsagen, slap ikke bare grænsen.
6. **Plan for færre gæt i turene** (Forløb, Opus høj, kun et dokument): alle gæt i turene med et forslag til, hvilke 1-2 pr. tur der bliver. Brugeren vælger bagefter.
7. **Asteroidebæltet A4** (Opus xhigh), kun hvis A3 er merget og ser godt ud, og der er forbrug tilbage.

Forbrugsgrænsen for 5 timer nulstilles kl. 02.30 dansk tid (01:30 UTC). Stoppes en session af den, så følg afsnit 3 punkt 4.

**Om morgenen:** skriv én kort status til brugeren: hvad der er merget, hvad der skal ses (først Europas skygger: måne, sted, klokken, retning), og hvad der venter på et valg. Opdatér artefaktet "AtomLab Overblik" (https://claude.ai/artifact/XvHst1oGt3vZJ5ijsh8mpe) med det, der blev færdigt i nat: læs det først, og behold designet og krydsenes nøgler (r21a-r21j).
