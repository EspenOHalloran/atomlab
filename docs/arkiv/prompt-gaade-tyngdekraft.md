# Prompt: Gåden "Hvordan virker tyngdekraften i det allermindste?", byg kortet og scenen

> **VENTER PÅ BRUGERENS GO. Start ikke denne session, før brugeren har sagt ja til at bygge** (spørgsmål 1 i [drejebogen](../drejebog-gaade-tyngdekraft.md)). Go'et fra 23. december 2026 gælder kun fakta og drejebog.

*Skrevet 23. december 2026. Model: Opus. Effort: xhigh til trin 1 (magneten skal føles rigtig), ellers høj. Faktagrundlaget og drejebogen med alle tekster ligger på `main`.*

> Spor: Gåderne. Navngiv chatten "Gåderne · Tyngdekraften (byg)". Arbejd på en ny gren, `claude/gaade-tyngdekraft-byg`, fra `origin/main`, én PR. Push efter hvert byggetrin, og hold samtalen under 250.000 tokens. Læs brugerens svar på "Spørgsmål til jer" i drejebogen, og ret drejebogen, hvis de har valgt noget andet.
>
> **Læs kun:** docs/lige-nu/gaaderne.md, docs/drejebog-gaade-tyngdekraft.md og docs/fakta-gaader-tyngdekraft.md (hele), docs/erfaringer/gaader.md, i docs/kode/gaader.md kun punkterne om `js/gaader/scene.js`, `streg.js`, `lys.js` og "Færre gæt" (`grep`, linjerne er lange), i docs/kode/gaader-scener.md kun `grundstof119.js` og `moerktstof.js`, stilguiden (A1, A6, A7, A10, B4, B9, B13, B14, B18, C1, C3), tjekliste E's første 12 punkter, og i js/data/gaader.js kommentaren øverst og kortet `foerbigbang`. Skabeloner i koden: trækket med fingeren (`ned`, `træk`, `op`) i js/gaader/moerktstof.js, kugler med lys i js/gaader/kerne.js, Jordens tekstur i js/gaader/liv.js og levende tal i js/data/levende-tal.js.
>
> **Først fakta:** Bed om adgang til `www.nature.com` og `idp.nature.com` (`update_environment`), og læs doi 10.1038/s41467-026-78187-4 (nr. 4 i faktafilen). Slå resten af "Tjek igen" op: Er der målt tyngdekraft fra noget lettere end 7,6 mg, og er diamant-forsøget bygget? Ret trin 2, trin 3 og `TRÆKKER`, hvis rekorden er slået.
>
> **Byg** efter "Byggetrin" i drejebogen:
> 1. `js/data/tyngdekraft.js` (uden Three.js: `BORD`, `faldSammen`, `TRÆKKER`) og kortet `tyngdekraft` sidst i `GÅDER`.
> 2. js/gaader/tyngdekraft.js (en linje i `SCENER` i scene.js). **Begynd med magneten og clipsen,** og se den på telefon og pc, før resten bygges. Så flyvningen til Jorden og "Tag Jorden væk", så trin 2 og trin 3.
> 3. Lyset (clipsen i neon) og farven i js/gaader/lys.js, og linkene i drejebogen. js/kosmos/rumtid.js hører til sporet Solsystemet og Kosmos: Se efter, at ingen anden session er i gang dér.
> 4. De otte tjek i drejebogen i tests/gaader.mjs (rækkefølgen og antallet af gåder skal rettes til 11).
> 5. Wow-runden (C1) med billeder før og efter, `/faktatjek` af linjerne i scenen, `node tests/koer-alle.mjs --ændret` i baggrunden, skærmbilleder på telefon (på højkant og på langs), tablet på højkant og pc, `/faerdig`, og prøven som det næste ledige nummer i docs/ikke-afproevet.md. Ret docs/plan-gaader-3d.md, docs/kode/gaader.md, gaader-scener.md (over 19 KB: del filen, hvis den går over 20), docs/kode/data.md, docs/lige-nu/gaaderne.md (det forrige "Senest lavet" til docs/arkiv/historik/gaaderne.md), oversigterne og en linje "Bygget med disse ændringer" i drejebogen. Flyt denne prompt til docs/arkiv/. Status "prøve".
>
> **Husk:** Ingen nye objekter i løkkerne, `dt` fra `opdater`, `ROLIG` og `LAV_KVALITET`. Højst to knapper ad gangen. Navne i shaderkode kun med ASCII-tegn. Bliver det for stort efter "Tag Jorden væk", så push, og byg trin 2 og 3 i en ny session: Trin 2 og 3 kan stå med lyset fra lys.js imens.
>
> **Åbne domæner:** arxiv.org (og export.arxiv.org), en.wikipedia.org (tåler kun få kald i minuttet), plato.stanford.edu og physics.nist.gov. pubmed viser kun en "Checking your browser"-side.
>
> Du ejer js/gaader.js, js/gaader/, js/data/gaader.js, js/data/tyngdekraft.js og tests/gaader.mjs. I index.html, style.css og js/data/ordbog.js kun i din egen blok eller på alfabetets plads. PR og merge med `gh api`, og meld færdig.
