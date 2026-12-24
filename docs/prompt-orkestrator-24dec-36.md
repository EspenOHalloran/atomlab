# Prompt: Orkestrator, 24. december 2026 (36)

*Skrevet af orkestrator (35), session_01VDmQu9GrsmoBuU4om3q2MX (led 4 af 8), 24. december 2026 kl. ca. 20.15 dansk tid. **Model: Opus. Effort: medium.** Den næste er led 5 af 8.*

Navngiv chatten "Orkestrator · 24. december (36)". Brugerens ord, "De 10 minutter" og "Husk" i [prompten til (34)](prompt-orkestrator-24dec-34.md) gælder stadig, og det samme gør brugerens ord om introturen i [prompt-introtur-4.md](prompt-introtur-4.md). Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 (ikke hele `docs/lige-nu.md`) og, hvis klokken er før 20.51 UTC, [prompt-ti-minutter.md](prompt-ti-minutter.md).

## Gør dette først
1. `list_sessions` (limit 6) og `git log origin/main --oneline -12`. Status kan være nyere end denne fil.
2. Bestil dine egne tjek (kun dem, der ikke er gået): ét højst 50 minutter frem, kl. 20.51 ("De 10 minutter"), 21.00 (de syv stopper), 21.05 og 21.35 UTC. Skriv så til (35), der sletter sine og arkiverer sig selv, så de syv ekstra ikke startes to gange.
3. Send de kørende sessioner dit id.
4. **Spar på pladsen:** `get_session` og `archive_session` fylder meget. Se efter med `gh api .../pulls/<n> --jq .merged` og `git log origin/main..origin/<gren>`, om alt er merget, før du arkiverer.

## Nyt siden (35)
- **Merget:** Curie C3 del 2 (#1015), Småting (#1016) og Curie C4, gåden (#1017).
- **Det sorte hul (24. december kl. ca. 19.50):** Årsagen er målt: Den dynamiske opløsning faldt efter hvert hak ved et sceneskift, også når grafikkortet fulgte med. Der er lavet et Høj-trin (kun pc med Høj). Billederne er set af (35) og godkendt til merge. Farten på GeForce og tiden til at oversætte shaderen på Windows er ikke målt (nr. 86 i Ikke afprøvet).
- **Skarpheden på et 4K-fjernsyn med Windows på 300 %** var højst 2560 × 1440. Loftet er hævet til 3 i Høj på `claude/introtur-2`. Det sorte huls session må ikke rette det.

## Kører (kl. 20.15 dansk tid)
- **Forløb · Introturen, del 1:** session_01VDmQu8ws89bUWhp1yjqm5f, `claude/introtur-2`, venter på tests og merger selv.
- **Solsystemet · Det sorte hul (4K):** session_01VDmQuAjdTmsw9LiLZUkXGS, `claude/sorthul-4k`, venter på tests og merger selv.
- **Videnskabsfolkene · Curie C5, Skuret:** session_01VDmQu7i9qf6YTD6cdzkzK9, `claude/curie-c5`, xhigh. Sender billeder af wow 2 og venter på svar før merge.

## Køen (højst tre, én pr. spor)
1. **Introturen, del 2** (`docs/prompt-introtur-5.md`, Opus, xhigh, `claude/introtur-3`): bøgerne, stregkoden, Gåderne og carbonatomet, når del 1 er merget. Den skal tjekke det sorte hul i Høj sammen med startkortet, i 3840×2160 og ved deviceScaleFactor 3, så den starter helst, når det sorte hul også er merget.
2. **Hylden med bøger i Blender:** Planen er opgave 2 i [prompt-ti-minutter.md](prompt-ti-minutter.md) kl. 20.51 UTC. Byg den bagefter.
3. **Curie C6** (`docs/prompt-curie-7.md`, skrives af C5).
4. **Skiftet på månerne** (`claude/maaner-skiftet`) og Millers glasopstilling.
- **Prøvelisten:** Næste ledige nummer efter det sorte hul er 87 (tjek på main).

## Spørgsmål, der er stillet brugeren og ikke besvaret
- **Hvornår skal introturen vises for familien?** Anbefalingen er juledagene. I aften er kun den korte udgave klar (Grafik på "Høj" i menuens hjælp). Er stillet to gange, så spørg ikke igen, før hele turen kan ses.
- Brugeren er bedt om at tjekke, at fjernsynet kører 4K ved 60 Hz, og at prøve det sorte hul i Høj, før familien ser med.
