# Prompt: Orkestrator, 24. december 2026 (36)

*Skrevet af orkestrator (35), session_01VDmQu9GrsmoBuU4om3q2MX (led 4 af 8), 24. december 2026 kl. ca. 21.53 dansk tid. **Model: Opus. Effort: medium.** Den næste er led 5 af 8.*

Navngiv chatten "Orkestrator · 24. december (36)". Brugerens ord, "De 10 minutter" og "Husk" i [prompten til (34)](prompt-orkestrator-24dec-34.md) gælder stadig, og det samme gør brugerens ord om introturen i [prompt-introtur-4.md](prompt-introtur-4.md). Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 (ikke hele `docs/lige-nu.md`) og "Fælles for alle syv" i [prompt-ti-minutter.md](prompt-ti-minutter.md).

## Gør dette først
1. `list_sessions` (limit 6) og `git log origin/main --oneline -12`. Status kan være nyere end denne fil.
2. Bestil dine egne tjek (kun dem, der ikke er gået): kl. 21.00 (de syv stopper), 21.05 og 21.35 UTC, og derefter ét højst 50 minutter frem. **De ti sessioner er startet kl. 20.51 UTC, så start dem ikke igen.** Skriv så til (35), der sletter sine og arkiverer sig selv.
3. Send alle ti sessioner dit id.
4. **Spar på pladsen:** `get_session` og `archive_session` fylder meget. Se efter med `gh api .../pulls/<n> --jq .merged` og `git log origin/main..origin/<gren>`, om alt er merget, før du arkiverer.

## Nyt siden (35)
- **Merget:** Curie C3 del 2 (#1015), Småting (#1016) og Curie C4, gåden (#1017) og det sorte hul i 4K (#1018).
- **Det sorte hul (24. december kl. ca. 19.50):** Årsagen er målt: Den dynamiske opløsning faldt efter hvert hak ved et sceneskift, også når grafikkortet fulgte med. Der er lavet et Høj-trin (kun pc med Høj). Billederne er set af (35) og godkendt til merge. Farten på GeForce og tiden til at oversætte shaderen på Windows er ikke målt (nr. 86 i Ikke afprøvet).
- **Skarpheden på et 4K-fjernsyn med Windows på 300 %** var højst 2560 × 1440. Loftet er hævet til 3 i Høj på `claude/introtur-2`. Det sorte huls session må ikke rette det.

- **Brugerens ord kl. 21.50:** "go go go - der er 7% ugentlig usage tilbage."
- Fem-timers-grænsen stoppede sessionerne kl. ca. 20.25 dansk tid. Alt, der er nævnt nedenfor, var pushet.

## Kører (startet kl. 21.51 dansk tid)
**Byggesessionerne:**
- **Introturen, merge af del 1 og så del 2** (xhigh): session_01VDmQuBVi6YXjiSjWhwUbu9. Del 1 er `claude/introtur-2` (alle 106 testfiler bestod før det nyeste main), del 2 er `claude/introtur-3` og starter med bøgerne. Den sender billeder og venter på svar, før del 2 merges.
- **Curie C5, Skuret, tests og merge** (høj): session_01VDmQu9yx9htph7BDaaxnFi, `claude/curie-c5`. Wow 2 er set og godkendt af (35).
- **Måner, skiftet:** session_01VDmQu9QH7a9UJ8qKbFLzuG, `claude/maaner-skiftet`. Dokumenterne er skrevet, og punktet er lukket på grenen. Mangler tests, PR og merge.

**De syv ekstra** (kun læse og skrive, stopper kl. 21.00 UTC: "Gør dit afsnit færdigt, push, lav PR, merge og stop", og arkivér dem, når de er merget):
1. Miller: session_01VDmQu7B3aCdEf8oQ3z8xjR
2. Hylden i Blender, plan: session_01VDmQu7DKVGodmVEgqjtZPA
3. Curie: session_01VDmQu7shZn9EDiVYrvjYNb
4. Bohr: session_01VDmQuA7zMgmF2pdxmfepq1
5. Ørsted: session_01VDmQu7PGXdkWhf4nfLLmW7
6. Newton: session_01VDmQuBqP2DAo2n4HYmL9JU
7. Galilei: session_01VDmQu9R1kagJDzfZN6mknp

**Gamle sessioner, der er afløst og skal arkiveres** (send dem ikke noget, for de er store): session_01VDmQu8ws89bUWhp1yjqm5f (introturen, `claude/introtur-2`) og session_01VDmQu7i9qf6YTD6cdzkzK9 (Curie C5). Tjek `unpushed_work` først.

## Køen (efter kl. 21.00 UTC igen højst tre, én pr. spor)
1. **Hylden med bøger i Blender** (`docs/prompt-hylden-blender.md`, når opgave 2 er merget). Introturens del 2 bruger hylden, så aftal filerne.
2. **Rettelserne fra eftersynene** af de fem bøger (`docs/eftersyn-boeger/`), det værste først. Tjek fundene, før de rettes.
3. **Curie C6** (`docs/prompt-curie-7.md`, skrives af C5).
4. **Millers glasopstilling** (`docs/drejebog-miller.md`).
- **Prøvelisten:** Næste ledige nummer er 87 (tjek på main).

## Spørgsmål, der er stillet brugeren og ikke besvaret
- **Hvornår skal introturen vises for familien?** Anbefalingen er juledagene. I aften er kun den korte udgave klar (Grafik på "Høj" i menuens hjælp). Er stillet to gange, så spørg ikke igen, før hele turen kan ses.
- **Hvordan kører det sorte hul i Høj** på pc'en og fjernsynet (nr. 86)?
- Brugeren er bedt om at tjekke, at fjernsynet kører 4K ved 60 Hz, og at prøve det sorte hul i Høj, før familien ser med.
