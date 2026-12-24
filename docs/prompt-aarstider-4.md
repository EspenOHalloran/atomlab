# Prompt: "Stå i Danmark" (Årstiderne B1)

*Skrevet 24. december 2026, da turen (B2) var færdig. Brugerens valg 23. december: "Tur først, så Stå i Danmark" ([review-aarstider.md](review-aarstider.md)). **Model: Opus. Effort: xhigh.** Spor: Solsystemet. To PR'er i hver sin session. **Første skridt er et stillbillede af juni og december, som brugeren ser, før resten bygges.***

**Session 1 er lavet 24. december 2026** ([drejebogen og billederne](drejebog-staa-i-danmark.md)). Session 2 startes med [prompt-aarstider-5.md](prompt-aarstider-5.md), når brugeren har set billederne.

## Prompt til session 1 (kopiér)
> Navngiv chatten "Solsystemet · Årstiderne: Stå i Danmark, stillbilledet (B1)". Gren: `claude/aarstider-danmark-1`, fra `origin/main`. Læs `docs/prompt-aarstider-4.md` (hele), B1 i `docs/review-aarstider.md`, `docs/erfaringer/blender.md`, punktet om Årstiderne i `docs/kode/kosmos-2.md` og tjekliste E og E3. Skriv en kort drejebog (billedet, hvad fingeren gør, og hvad man ser), byg huset og haven i Blender, og lav stillbilledet af juni og december. Stop, og vis det. Byg ikke skyderen og trinet i turen endnu.

## Jeres krav (23. december 2026)
- "stå i Danmark skal være flot. Håber bare det var en primitiv skitse". Skitsen i reviewet viser kun idéen.
- Stedet: **"Bare et almindeligt dansk hus med have".**
- Hus, træ, barn og have formes i Blender med rigtige materialer. Årstiden kan ses: løv og græs i juni, bare grene og lavt, varmt lys i december.

## Kernesætningen og wow'et
"Efter fem minutter kan brugeren sige: Om vinteren er min skygge ved middag otte gange så lang, fordi Solen står så lavt." **Wow'et:** Man trækker i datoen, og Solens bue synker, mens barnets skygge vokser hen over græsset. Man kan gå ud og måle det selv (men aldrig kigge på Solen).

## Tallene (regnes af `js/data/solbane.js`, København, middag)
- 21. juni: Solen 57,8° oppe, skyggen af et barn på 1,6 m er ca. 1,0 m. 21. december: 10,9°, ca. 8,3 m.
- Solen står op i nordøst og går ned i nordvest i juni, og i sydøst og sydvest i december. Buen regnes af breddegraden og deklinationen, den tegnes ikke på øjemål.

## Det, skitsen lærte os
- Inde fra jorden bliver Solens bue i juni skåret af og ligner et smil. Vis stykket Danmark lidt udefra, under en glaskuppel, så begge buer er hele.
- Lyset må ikke bages i Blender, for Solen flytter sig. Skyggerne laves i browseren. Filen er højst ca. 0,3 MB (husk filerne til tablet, se blender.md).

## Sådan passer det ind i turen (session 2)
- Turen "Sommer til jul" har fem trin og højst plads til seks. "Stå i Danmark" bliver et trin mere: et objekt i `trin` i `js/data/forloeb/aarstider.js` og et trin med samme id i `DEL.trin` i `js/kosmos/aarstider-forloeb.js`. Klodsen, teksterne og testen læser antallet af data. Testen får en linje i `PRØV` i `tests/aarstider-forloeb.mjs`.
- **Overvej pladsen:** efter `vinter` (før `lige`) følger skyggen lige efter det smurte lys. Som sidste trin slutter turen hjemme i haven. Skriv valget i drejebogen.
- Scenen er sit eget modul (fx `js/kosmos/staa-i-danmark.js`), der hentes med `import()`, når trinet nås, og kan åbnes i laboratoriet bagefter med en knap i bjælken ("Stå i Danmark") ved siden af "21. juni" og "21. december".
- Datoen er kortets skyder. `forfra(id, scene, vis, mål)` stiller kortet: `vis: 'danmark'` og `mål: [172, 355]` giver gule ringe. `læsDato` lader datoen glide det sidste stykke inden for 8 dage.
- Kortet "Det så du" og opsamlingen står i `opsamling`. Skriv ikke trinets pointe dér.

## Rør ikke
`js/data/solbane.js`, `js/scene3d.js`, `js/forloeb.js` og `js/lys/`.

## Bagefter
Prøvelisten (Kan han sige, hvorfor skyggen er lang om vinteren? Kører den glat på Tab A11?), sporets fil, historikken og `docs/kode/kosmos-2.md`.
