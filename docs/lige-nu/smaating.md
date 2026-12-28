# Lige nu: Småting

**Orkestratoren:** status, køen og natten til 19. november står i [orkestrator-status.md](../orkestrator-status.md).

*Spor i [oversigten](../lige-nu.md) til små rettelser på tværs, tests, dokumenterne og arbejdsgangen. Kun én session ad gangen skriver her. Det forrige "Senest lavet" flyttes øverst i [arkiv/historik/smaating.md](../arkiv/historik/smaating.md). Højst ca. 5 KB. Sidst opdateret: 28. december 2026 (Hakkene).*

**Senest lavet (28. december 2026): Hakkene på månerne og Mars** (punkt 1 og 2 i [prompt-hak.md](../prompt-hak.md)). *Ikke målt på Tab A11 endnu, så det er ikke løst, før I har målt (punkt S i [Ikke afprøvet](../ikke-afproevet.md)).* **Månerne:** De tre store hak (377, 334 og 230 ms) ligger bag det sorte tæppe. De ca. 30 ryk efter "Næste >" passer med puslespillet: Dér gik skarpheden op fra 1 til 1,5 igen. Nu bliver den lave skarphed, og puslespillets billede tegnes kun om, når det ændrer sig. **Mars:** Landskabets net og shadere blev lavet midt i flyvningen ned, og nu sker det, når kameraet står stille. Hjalp den lave skarphed før, sættes den bag tæppet før landingen. Første gang på en ny tablet ses skiftet stadig én gang. Resten (punkt 3-6) står i [prompt-hak-2.md](../prompt-hak-2.md).

**Venter på jeres prøve:** "▶ Se introen" på forsiden (punkt A).

**Venter på jeres måling:** månerne og Mars (punkt S) og hakkene ved boghylden i introturen (nr. 87 i arkivet).

**Forsiden B, næste:** begge PR'er er lavet, og jeres prøve mangler (punkt B). Reglerne for et nyt turbillede står i [KILDER.md](../../billeder/ture/KILDER.md).

**Venter på jeres prøve:** plasmaet og glimtene (nr. 14 i [Ikke afprøvet](../arkiv/ikke-afproevet-25-dec-2026.md)), himlen og ankomsten til Jorden (nr. 11) og himlen fra rigtige data (nr. 19). Er de gode, kan Big Bang få det samme plasma (3D-reviewets nr. 7), og Mars, Jupiter og Saturn himlen.

**Næste i grafik: Høj som ægte Høj** ([plan-hoej-2.md](../plan-hoej-2.md), jeres go 14. december 2026: "Go med dine anbefalinger", glatte skyggekanter, ikke blødere). **PR 1 er lavet 14. december 2026:** Høj tegner højst ca. 5 mio. pixel (3440×1440 i skærmens egen opløsning, 1920×1080 stadig 1,5) og får MSAA 4× med SMAA, `REGLER` 3, og kontakter i måleren ([koden](../kode/grafiktrin.md)). Jeres måling 12 (14. december 2026): det nye Høj 4,0 ms, ×1,5 med MSAA 9,4 ms, og jeres øjne: "MSAA giver mest, men høj kan også ses". **PR 2:** pixelloftet 8 mio., så 3440×1440 får ×1,25 med MSAA (6,3 ms, valgt af orkestratoren 2026-12-14, kan ændres af jer), og bakkerne 30-1.000 m væk får detaljer. **PR 2 er lavet (#690).** PR 3 (skyggekanterne, ca. 1 ms) er i bero: Den takkede kant kunne ikke genskabes i testbrowseren, så den venter på jeres billede fra RTX'en (Ikke afprøvet). Mistanke: lag 0 har 0,5 m pr. punkt, og fire opslag i lag 0 ville glatte kanten tæt på. Bekræftes den, tager "Måner · Skyggerne hopper" den med ([planen](../plan-hoej-2.md)). Resten holdes som luft, og 9 mio. pixel (×1,35) kommer kun, hvis Enceladus har over 2 ms luft efter PR 2 og 3 (valgt af orkestratoren 2026-12-14, kan ændres af jer). Resten i prompterne ([prompt-maalinger-rettelser.md](../prompt-maalinger-rettelser.md)).

**Næste fra Måner L5 (17. december 2026, ét punkt, valgt af orkestratoren, kan ændres af jer):** Fælles for Solsystemet og Kosmos, så ikke rettet kun i månerne: toplinjens knapper (28-32 px) og tidsknappen (30×28) på telefonen bryder A4 (44 px), begge paneler på tablet på langs giver en scene på ca. 436 px (B19 gælder kun telefonen, `FOLD_LAVT`), og emoji i bjælken (🧍, 🧩, 🌑 …) bryder A7. `tests/vaerktoejer/maane-eftersyn.mjs` finder de små knapper.

**Derefter i grafik:** Resten af 3D-reviewet i [køreplanens](../koereplan.md) rækkefølge (G3 del 2 er dermed Stjerneovnen, som er lavet).

**Gåderne** har fået sit eget spor 22. december 2026: [gaaderne.md](gaaderne.md).

## Venter på jer
**Gættene (jeres input 4. december 2026):** "Nogle gange er det uklart, om flere af svarene er rigtige … jeg synes ikke, det er helt smidigt, at man skal svare på de spørgsmål." Optalt: 83 af 102 trin i turene har et gæt, 10 af dem med et svar som "Delvist", og alle 21 trin i Gåderne kræver et gæt. **Forslag (ikke besluttet, drøftes med jer):** et gæt bliver kun, hvor (a) svaret overrasker, (b) kun ét svar er rigtigt, og (c) man bagefter ser svaret i scenen, typisk 1-2 pr. tur. De andre trin fortæller i stedet (Så og "Hvorfor …?" som nu), og Gåderne får "Næste ›" uden gæt (B2). En regel i stilguiden B4, og en gennemgang af alle ture, én del pr. PR.
