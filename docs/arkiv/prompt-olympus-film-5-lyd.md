# Prompt: Olympus Mons-filmen, lyden (den sidste del)

*Skrevet 2. januar 2027 af session 4. Brugerens go til hele filmen gælder. **Model: Opus. Effort: høj.** Lille opgave, én PR.*

**Brugerens svar 1. januar 2027:** "Ja, rolig lyd med svag vind og dybe toner". Lavet af os selv (aldrig sangen), følger lydindstillingen i AtomLab (`js/lyd.js`, `atomlabLyd`), og "Ærligt talt" siger, at den ikke er optaget på Mars.

**Spor:** Solsystemet. **Gren:** `claude/olympus-film-lyd` fra `origin/main`. Navngiv chatten "Solsystemet · Olympus-filmen 5: lyden".

**Læs først:** "Session 4" i [plan-olympus-film.md](../plan-olympus-film.md), filmen i [kode/mars.md](../kode/mars.md), [erfaringer/lyd.md](../erfaringer/lyd.md), og `js/solsystem/film.js` og `js/data/olympus-film.js` (begge korte).

## Der er en kladde
Den er skrevet, men **aldrig kørt**: `git fetch origin claude/olympus-film-lyd-kladde`, og så `git show FETCH_HEAD:kladde/filmlyd.js` og `git show FETCH_HEAD:kladde/olympus-film-lyd-data.js`. Den første skal ligge som `js/solsystem/filmlyd.js`, den anden er linjerne til enden af `js/data/olympus-film.js` (vindens styrke og de fem klange, én pr. klip). Lyden bygges ud fra sekundet i filmen (`bygLyd(c, t, rum)`), så den kan begynde hvor som helst.

## Opgaven
1. **Kobl den på `film.js`:** `klargør()` i trykket på knappen (ellers må browseren ikke spille), `spil(t)` når filmen går i gang (`playing`), `stille()` ved pause, spol, "Ærligt talt" og slut, `følg(t)` i hvert billede og `luk()` når filmen lukkes. Går filmen i stå (`waiting`), er lyden også stille.
2. **En lydknap i filmen** (tegnet ikon, 44 px), fordi filmen dækker lydknappen i toplinjen. Den bruger `skiftLyd`, og knapperne i toplinjen skal vise det samme bagefter.
3. **Mål lyden** med `OfflineAudioContext` i testbrowseren: styrken pr. sekund, den højeste top (under -6 dBFS) og hvor meget der ligger over 120 Hz. Små højttalere spiller næsten intet under. Ingen klik ved start, pause og spol.
4. **"Ærligt talt"** (`ÆRLIGT`): tilføj "Lyden er lavet på en computer og er ikke optaget på Mars."
5. **Tests** i `tests/olympus-film.mjs`, 3-4 tjek: lyden starter med filmen, stopper ved pause og luk, og er der ikke, når lyden er slået fra.

**Claude kan ikke høre.** Sig det ærligt, og lad brugeren høre den. Send gerne lyden som en fil i chatten.

**Aflevering:** lyden i programmet (status prøve, føj den til punktet om filmen i [ikke-afproevet.md](../ikke-afproevet.md)), `docs/kode/mars.md`, sporets fil, planen, denne prompt til `docs/arkiv/`, `/faerdig`, PR og merge. Kladdegrenen kan slettes, når lyden er merget. Billedgrenen `claude/olympus-film-billeder` slettes **ikke**, før brugeren har set filmen og sagt ja.
