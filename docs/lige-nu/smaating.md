# Lige nu: Småting

**Orkestratoren:** status, køen og natten til 19. november står i [orkestrator-status.md](../orkestrator-status.md).

*Spor i [oversigten](../lige-nu.md) til små rettelser på tværs, tests, dokumenterne og arbejdsgangen. Kun én session ad gangen skriver her. Det forrige "Senest lavet" flyttes øverst i [arkiv/historik/smaating.md](../arkiv/historik/smaating.md). Højst ca. 5 KB. Sidst opdateret: 23. december 2026 (Forsiden B, PR 1).*

**Senest lavet (23. december 2026): Forsiden B, PR 1 "ringen og vinduerne"** (jeres go samme dag, status prøve, nr. 71 i [Ikke afprøvet](../ikke-afproevet.md)). Hver verden er et rundt vindue med et billede, og verdenen forrest har navn, en kort linje og sine dele som knapper under ringen. Fem vinduer fra 1600 px, ellers tre. Glaskortene, underteksten, "atomkernen … universet" og portalen er væk. Alt er målt i otte størrelser ([billede og tal](../review-karrusel.md)), og koden står i [menu.md](../kode/menu.md). Hele samlingen er kørt 24. december 2026: 97 af 98 bestod, og den sidste (`solsystem`) målte det gamle menukort og er rettet. To fejl, testene fandt undervejs, står i [navigation.md](../erfaringer/navigation.md).

**Forsiden, næste:** PR 2 "Ture" ([prompten](../prompt-forsiden-b-byg.md), rettet efter PR 1, ny session, Opus xhigh): turenes 30 billeder beskæres til vinduet, og "Overrask mig" får sin finpudsning.

**Venter på jeres prøve:** plasmaet og glimtene (nr. 14 i [Ikke afprøvet](../ikke-afproevet.md)), himlen og ankomsten til Jorden (nr. 11) og himlen fra rigtige data (nr. 19). Er de gode, kan Big Bang få det samme plasma (3D-reviewets nr. 7), og Mars, Jupiter og Saturn himlen.

**Næste i grafik: Høj som ægte Høj** ([plan-hoej-2.md](../plan-hoej-2.md), jeres go 14. december 2026: "Go med dine anbefalinger", glatte skyggekanter, ikke blødere). **PR 1 er lavet 14. december 2026:** Høj tegner højst ca. 5 mio. pixel (3440×1440 i skærmens egen opløsning, 1920×1080 stadig 1,5) og får MSAA 4× med SMAA, `REGLER` 3, og kontakter i måleren ([koden](../kode/grafiktrin.md)). Jeres måling 12 (14. december 2026): det nye Høj 4,0 ms, ×1,5 med MSAA 9,4 ms, og jeres øjne: "MSAA giver mest, men høj kan også ses". **PR 2:** pixelloftet 8 mio., så 3440×1440 får ×1,25 med MSAA (6,3 ms, valgt af orkestratoren 2026-12-14, kan ændres af jer), og bakkerne 30-1.000 m væk får detaljer. **PR 2 er lavet (#690).** PR 3 (skyggekanterne, ca. 1 ms) er i bero: Den takkede kant kunne ikke genskabes i testbrowseren, så den venter på jeres billede fra RTX'en (Ikke afprøvet). Mistanke: lag 0 har 0,5 m pr. punkt, og fire opslag i lag 0 ville glatte kanten tæt på. Bekræftes den, tager "Måner · Skyggerne hopper" den med ([planen](../plan-hoej-2.md)). Resten holdes som luft, og 9 mio. pixel (×1,35) kommer kun, hvis Enceladus har over 2 ms luft efter PR 2 og 3 (valgt af orkestratoren 2026-12-14, kan ændres af jer). Resten i prompterne ([prompt-maalinger-rettelser.md](../prompt-maalinger-rettelser.md)).

**Næste fra Måner L5 (17. december 2026, ét punkt, valgt af orkestratoren, kan ændres af jer):** Fælles for Solsystemet og Kosmos, så ikke rettet kun i månerne: toplinjens knapper (28-32 px) og tidsknappen (30×28) på telefonen bryder A4 (44 px), begge paneler på tablet på langs giver en scene på ca. 436 px (B19 gælder kun telefonen, `FOLD_LAVT`), og emoji i bjælken (🧍, 🧩, 🌑 …) bryder A7. `tests/vaerktoejer/maane-eftersyn.mjs` finder de små knapper.

**Derefter i grafik:** Resten af 3D-reviewet i [køreplanens](../koereplan.md) rækkefølge (G3 del 2 er dermed Stjerneovnen, som er lavet).

**Gåderne** har fået sit eget spor 22. december 2026: [gaaderne.md](gaaderne.md).

## Venter på jer
**Gættene (jeres input 4. december 2026):** "Nogle gange er det uklart, om flere af svarene er rigtige … jeg synes ikke, det er helt smidigt, at man skal svare på de spørgsmål." Optalt: 83 af 102 trin i turene har et gæt, 10 af dem med et svar som "Delvist", og alle 21 trin i Gåderne kræver et gæt. **Forslag (ikke besluttet, drøftes med jer):** et gæt bliver kun, hvor (a) svaret overrasker, (b) kun ét svar er rigtigt, og (c) man bagefter ser svaret i scenen, typisk 1-2 pr. tur. De andre trin fortæller i stedet (Så og "Hvorfor …?" som nu), og Gåderne får "Næste ›" uden gæt (B2). En regel i stilguiden B4, og en gennemgang af alle ture, én del pr. PR.
