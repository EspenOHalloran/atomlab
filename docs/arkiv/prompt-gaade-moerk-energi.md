# Prompt: Gåden om mørk energi, byg kortet og scenen (Opus, høj)

*Skrevet 23. december 2026 af sessionen "Gåderne · Mørk energi", da den nåede ca. 240.000 tokens. Faktagrundlaget og drejebogen med alle tekster er færdige og ligger på grenen.*

> Spor: Gåderne. Navngiv chatten "Gåderne · Mørk energi (byg)". Fortsæt på grenen `claude/gaade-moerk-energi` (merge `origin/main` ind først), én PR. Brugerens go 22. december 2026: "Byg løs. Vi må teste senere." Push efter hvert punkt.
>
> **Læs kun:** docs/lige-nu/gaaderne.md, docs/drejebog-gaade-moerk-energi.md og docs/fakta-gaader-moerk-energi.md (hele), i docs/kode/gaader.md kun punkterne om `js/gaader/scene.js`, `streg.js`, `lys.js` og "Færre gæt", i docs/kode/gaader-scener.md kun `planet9.js`, stilguiden (`A6`, `B4`, `B7`, `B9`, `B14`, `B18`, `B20`, `C1`), tjekliste E's første 12 punkter, og i js/data/gaader.js kommentaren øverst og kortet `planet9`. Skabelonen for koden er js/gaader/planet9.js (372 linjer), `ctx` står øverst i js/gaader/scene.js. Læs ikke de andre scener. `grep` resten.
>
> **Byg:**
> 1. `js/data/moerkenergi.js` (uden Three.js) med `målt(T)`, `kunTyngde(T)` og `svagere(T)` efter formlerne i faktafilen, og kortet `moerkenergi` sidst i `GÅDER` med drejebogens tekster. `om` er højst ca. 240 tegn.
> 2. Scenen js/gaader/moerkenergi.js (en linje i `SCENER` i scene.js), trin for trin efter drejebogen, og lyset og farven i js/gaader/lys.js. Galakserne har fast størrelse, kun afstanden vokser. Ingen nye objekter i løkkerne, `dt` fra `opdater`, `ROLIG` og `LAV_KVALITET`.
> 3. Linkene nederst i drejebogen.
> 4. tests/gaader.mjs tæller otte gåder (linje 25) og har rækkefølgen på skinnen (linje 197): ret dem til ni, og `moerkenergi` sidst. Lav 5-10 nye tjek: tabellen i faktafilen (a = 1 ved 13,8, kun tyngdekraft 0,862, 40 mia. år 4,76, 1,75 og 2,98), farten falder før ca. 7,7 mia. år og stiger bagefter, "spor" og ikke "fund" i teksterne, intet "4,2" som det nyeste tal, de hvide prikker er bagud ved "i dag", galakserne har samme størrelse, de stiplede ringe kun efter svaret, og de to knapper skifter fremtiden. Skinnen har nu ni gåder (`LUKKES_VED` er 12): Se den sidste plads og "Flere gåder er på vej" på et billede.
> 5. `/faktatjek`. Åbent fra drejebogen: årstallet 1917 for Einsteins konstant, "de fleste er ikke overbevist" om mindretallet (række 15), og 150 milliarder år. Slå "Tjek igen" i faktafilen op, hvis der er gået mere end et par dage.
> 6. Wow-runden (C1) med billeder før og efter, `node tests/koer-alle.mjs --ændret` i baggrunden, skærmbilleder på telefon, tablet på højkant og pc, `/faerdig`, og prøven som nr. 40 i docs/ikke-afproevet.md. Ret docs/plan-gaader-3d.md (tabellen og punktet "Senere"), docs/kode/gaader.md, gaader-scener.md, docs/kode/data.md, docs/lige-nu/gaaderne.md (det forrige "Senest lavet" til docs/arkiv/historik/gaaderne.md) og oversigterne. Status "prøve".
>
> **Lukkede domæner** (send ingen anmodning om natten): newscenter.lbl.gov, desi.lbl.gov, phys.org, nature.com, noirlab.edu, rubinobservatory.org. Åbne: arxiv.org, en.wikipedia.org, nobelprize.org, science.nasa.gov og esa.int.
>
> Du ejer js/gaader.js, js/gaader/, js/data/gaader.js, js/data/moerkenergi.js og tests/gaader.mjs. Rør ikke Kvante, Batteri og deres forløbstekster, Newtons filer eller Lys og farver. I index.html, style.css og js/data/ordbog.js kun i din egen blok eller på alfabetets plads. PR og merge med `gh api` efter orkestratorens regler, og meld med `send_message`.
