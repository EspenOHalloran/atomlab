# Prompt: Omarbejd forløbet "Atomets toner" (Kvantefysik forløb 2)

*Skrevet 6. december 2026 efter prøven på tabletten ([proeven-svar-2026-12.md](proeven-svar-2026-12.md), afsnit "Kvantefysik forløb 2"). Model: Opus, effort xhigh (en fejl her er dyr: forløbet forvirrer mere, end det forklarer, og det blokerer resten af Kvantefysik). Spor: Kvantefysik.*

---

Spor Kvantefysik · Omarbejd "Atomets toner". Læs først CLAUDE.md, `docs/lige-nu.md`, `docs/lige-nu/kvantefysik.md`, DESIGN.md, `docs/stilguide.md`, `docs/retning.md`, tjekliste D og E, `docs/plan-kvante-forloeb-2-3.md` (afsnit 1-4 og 7), `docs/guide-proeven.md`, `docs/erfaringer/fakta-faelder.md` og `/faktatjek`. Tjek med `git fetch origin` og `git grep`, at ingen anden session allerede har lavet det. Filer: `js/data/forloeb/kvante-toner.js`, `js/kvante.js` og dens hjælpefiler (find dem i `docs/kode/`). Fælles filer rører du kun i din egen blok.

**Hvad prøven viste (en 13-årig og hans far på Tab A11):**
1. Turen starter uden at sige, hvad "tonerne" er. De er forvirrede fra første trin.
2. De kan ikke finde tonerne, og det er uklart, hvad man skal trække i, hvorfra og hen til hvad.
3. Trin 2 ("Elektronens bølge er spærret inde af kernens træk …") lyder som volapyk.
4. De kan ikke trække farven på plads, og det er uklart, hvorfor lyset får atomet til at springe.
5. Animationen har gang i for meget på én gang.
6. Bagefter var de mere forvirrede end før. Kan han ikke sige kernesætningen, er det forløbet, der skal rettes, ikke barnet.

**Opgaven:** Lav forløbet om fra bunden, hvis det skal til. Brug samme kernesætning, hvis den kan forklares, ellers foreslå en bedre (fysikken skal være korrekt og ærligt forenklet). Principper: ét nyt begreb pr. trin, et billede før et ord, noget at gøre med fingeren, før der forklares (se stilguiden), tydelig start og slut på hver træk-bevægelse (en pil eller et mål der viser fra hvad og hen til hvad), og kun det i scenen, trinnet handler om (skjul resten). Start med en streng, han kender fra en guitar, og først derefter atomet. Forklar fagord første gang. Prøv at lade ham *opdage* et trin i stedet for at få det fortalt. Spring ikke fakta over: tjek alle nye tal og påstande med `/faktatjek`.

**Før du koder:** Skriv en kort skitse af de nye trin (højst 8) og lad brugeren godkende den ("go"), så du ikke bygger noget, der igen er forkert. Test på tablet og telefon (`node tests/koer-alle.mjs --ændret`, skærmbilleder i tablet på langs og højkant). Opdater testene, så de ikke leder efter de gamle trin. Skriv prøvespørgsmålene (plan afsnit 7) om, så de passer til de nye trin. Skriv erfaringen ind i `docs/erfaringer/` (hvorfor den første udgave var uforståelig), og ret `docs/lige-nu/kvantefysik.md` og "Ikke afprøvet".
