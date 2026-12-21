# Prompt: Automatisk advarsel om tokens

*Skrevet af orkestratoren 21. december 2026 efter jeres go samme dag. Spor: Småting. Model: Opus. Effort: medium.*

Byg et lille hook, der siger til, når samtalen er blevet stor. Reglerne, det skal følge, står i CLAUDE.md under "Tokens" og i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 6.

**Filer:** et script i `.claude/hooks/` (Node, ingen pakker) og `hooks` i `.claude/settings.json`. Behold `permissions`, som de er. Rør ikke andet end dokumenterne nedenfor.

**Sådan:**
- Kør ved `PostToolUse` og `UserPromptSubmit`. Hook'et får `transcript_path` og `session_id` på stdin.
- Størrelsen er den sidste `usage` fra hovedsamtalen i loggen: `input_tokens + cache_read_input_tokens + cache_creation_input_tokens`. Linjer fra hjælpeagenter (`isSidechain`) tæller ikke med. Læs kun slutningen af filen, så det er hurtigt.
- Skriv beskeden, så modellen ser den (`hookSpecificOutput.additionalContext`), **én gang pr. grænse pr. session**. Husk det i en lille fil uden for repoet (fx i `os.tmpdir()`). Falder størrelsen under en grænse igen (samtalen er pakket sammen), må den advare igen.
- Beskederne siger størrelsen og begge regler, så hook'et ikke skal gætte, hvilken slags session det er:
  - **200.000:** Orkestrator: forbered skiftet. Arbejdssession: fortsæt.
  - **250.000:** Orkestrator: skift i denne tur. Arbejdssession: gør delopgaven færdig, push, og fortsæt så i en ny session.
  - **350.000:** Arbejdssession: stop ved det første sted, hvor arbejdet kan pushes, skriv status, og fortsæt i en ny session.
- **Må aldrig forstyrre arbejdet:** Ved enhver fejl (ingen log, ukendt format) skriver det intet og slutter med kode 0. Det blokerer aldrig.

**Afprøv:** med små lavede logfiler (under 200.000, over hver grænse, samme grænse to gange, en hjælpeagents linje til sidst, en ødelagt fil) og med sessionens egen log. Mål, hvor lang tid det tager. Virker det først i nye sessioner, så skriv det.

**Dokumenter:** en linje i `docs/erfaringer/netsider-og-arbejdsgang.md` og i `docs/lige-nu/smaating.md`. PR og merge som normalt, og skriv til orkestratoren.
