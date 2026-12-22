# Prompt: Ture-kortet bygges færdigt

*Skrevet af sessionen "Forløb · Ture-kortet" 22. december 2026. Fortsætter [prompt-turlinje-2.md](prompt-turlinje-2.md) på grenen `claude/ture-kortet`. Spor Forløb, Opus **xhigh**, én PR.*

**Jeres valg 22. december 2026:** Udkast 3, **Portalen**. Ordet **"tur"** beholdes (orkestratoren foreslog også ekspedition, rejse og mission).

**Orkestratorens rettelser til udkastet:**
- Ordet "Ture" står ingen steder som navn på selve kortet. Det skal med, ligesom "Biblioteket" og "Kernerne" har deres navn.
- På tablet på højkant dækker portalen lidt af kortene ved siden af (pilene i Biblioteket og ikonerne i Kernerne). Det må den ikke.
- Før merge: billeder af kortet på telefon (højkant og på langs), tablet og pc i `docs/skitser/`. Brugeren skal se billedet på telefon, før der merges.

## Status 22. december 2026 (sessionen "Forløb · Ture-kortet (Portalen)")
**Lavet på grenen `claude/ture-kortet`:** Portalen med navn, plads i alle størrelser, 26 billeder, rouletten, Start gennem portalen, turlinjen med "Alle 26 ture" og "Din fremgang", "↺ Nulstil …" (kun turene eller alt), baggrundens fyr, tests i `karrusel` og dokumentationen ([menu.md](kode/menu.md), [gemte-data.md](kode/gemte-data.md)). Billeder: [telefon](skitser/ture-portal-tlf-22dec.jpg), [telefon på langs](skitser/ture-portal-tlf-langs-22dec.jpg), [tablet og pc](skitser/ture-portal-tablet-pc-22dec.jpg).

**Valgt af sessionen, kan ændres af jer:** "Alt" i Nulstil sletter også, hvilke guider man har set, beskederne under 🔔 og den del, man sidst var i.

**Mangler:**
1. Jeres ja til billedet på telefonen (orkestratoren spørger).
2. `node tests/koer-alle.mjs --ændret` grøn efter en merge af `main`.
3. Status i `docs/lige-nu/forloeb.md` (det forrige "Senest lavet" til historikken), en linje i `docs/ikke-afproevet.md`, arkivér denne prompt og [prompt-turlinje-2.md](prompt-turlinje-2.md), PR og merge.
