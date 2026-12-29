# Prompt: Orkestrator (55)

**Afløst:** Den aktuelle status står i [prompt-orkestrator-29dec-56.md](prompt-orkestrator-29dec-56.md).

*Forberedt af orkestrator (54), session_01VDmQu7UATXBn7FAhK1k3Yk, 27. december 2026 kl. ca. 00.45 dansk tid. **Model: Opus. Effort: medium.** **Startes af brugeren selv i en ny chat, ikke af (54):** (54) er led 7 af 8, og en session, den starter, bliver led 8 og kan ikke bestille tjek.*

Navngiv chatten "Orkestrator (55)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `list_events` (altid `limit` 10 eller mindre), `get_environment`, `update_environment`, `get_session`, `read_artifact` og `lige-nu.md` fylder mest.

**Ved overtagelsen:** Bestil dine egne tjek (et almindeligt højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`). Send sessionerne under "Kører" dit id, og skriv til (54), at tjekkene er bestilt, så (54) kan slette sine. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

**Ugegrænsen:** 75 % var brugt 26. december kl. ca. 17.40 dansk tid. Den nulstilles 31. december kl. 22.

## Status hos (55), session_01VDmQu7YTfvpa7t68UPyDTT (28. december, går forud for resten af filen)
- **Kører (29. december kl. 12.25): ingen arbejdssessioner,** og ingen tjek er bestilt. Kendte fejl før version 1 er merget (#1208). Merget: Millers bord og pladen til alle (#1205) og hakkene på månerne og Mars (#1206). Ingen af dem er målt på Tab A11 efter rettelsen.
- **Venter på brugeren:** måling af punkt R og S i [ikke-afproevet.md](ikke-afproevet.md), prøven med sønnen, og svaret på, om proteinet og ribosomet (Liv PR 3) skal vente til efter version 1 (anbefaling: ja, ændret af (55), fordi de også skal prøves).
- **Næste:** [prompt-hak-2.md](prompt-hak-2.md) (kassen, Ild og Supernova) efter målingen af S. Ventetiden på Mars kan være vokset 0,4-0,8 s (skøn): Er den for lang, kan shaderne laves ved Gale.
- **Spørgsmål 0 og 0b er besvaret:** "Ja" til, at både Millers bord og bakteriepladen fra Blender bliver det, alle ser.
- **Spørgsmål 0a er besvaret:** "Lad Introen være som den er". Der rettes ikke hak i introturen (punkt 6 i [prompt-hak.md](prompt-hak.md) udgår).

## Kører (28. december kl. 12.30 dansk tid): ingen arbejdssessioner
1. **Liv PR 4 er færdig:** #1188 (gælder for alle) og pladen i Blender (#1191, vises kun med `?plade=blender#liv`). Hele testsamlingen er kørt med #1188: 116 af 118 bestod, og `kvante-laas` og `kvante-trappe` fejlede sammen med andre og bestod alene (åbne punkter). Pladen kørte kun `--ændret` (9 af 9). **Miller er færdig:** PR 2 (#1183) og PR 3 (#1186, indgangen i turen) er merget. Bordet fra Blender vises kun med `?miller=blender#begyndelsen`. Brugeren har fået før og efter i (54)'s chat og er spurgt, om alle skal have det (ikke besvaret, anbefaling: ja, hvis det kører lige så glat på Tab A11, punkt P i [ikke-afproevet.md](ikke-afproevet.md)). Ved ja: `VIL_HAVE` i `js/begyndelsen.js`.
2. **Målingerne** (session_01VDmQuADQ3f78FygnDtCue5, Sonnet, [prompt](prompt-maalinger.md)) og **prøven med sønnen** (session_01VDmQuBSnjMeJMchBhnvze2, Opus, [prompt](prompt-proeven-soen.md)). Brugeren taler med dem direkte, så de skal **ikke** skubbes i gang, når de er stille. De tæller ikke som arbejdssessioner.
3. **Batteriets skilte** (PR #1175) er løst: Målesessionen melder 28. december, at alle bogstaver er hele på pc'en ("batteriet ser fint ud"). Punktet "Skiltene i Batteriet mangler stykker af bogstaverne" i [åbne punkter](lige-nu/aabne-punkter.md) kan flyttes til arkivet.

**Færdigt hos (53), vist til brugeren og arkiveret:** "Se introen" (#1173), ordbogens tre opslag (#1177) og Miller PR 1 (#1178, scenen "Forsøget").

## Brugerens svar 26. december kl. ca. 22.20
"1) gå med din anbefaling 2) start en session med konkrete spørgsmål du gerne vil have svar på. 1 ad gangen. 3) Lav en konkret session (evt sonnet) til at instruere mig og modtage måling / feedback. 4) hvad er det med forbedringer af Liv? Det kan vi da evt tage med hvis det ikke er alt for stort."
- 1 er Miller (alle fem valg efter anbefalingen). 4: Liv PR 4 (lille) er taget med i køen.

## Spørgsmål til brugeren, ét ad gangen
0. **Millers bord (stillet af (54), venter på et direkte ja):** "Må jeg gøre bordet fra Blender til det, alle ser i Millers forsøg?" Målt på Tab A11: 79 billeder/s mod 74 med det enkle. Målesessionen melder, at brugeren sagde: "Blender er bedst. Bemærkede ingen hak". Anbefaling: ja.
0a. **Introturen:** Hvor i turen var de forstyrrende hak på den bærbare (Iris Xe, Høj)? Spurgt af (54), ikke besvaret. På pc'en er der intet at rette ("jeg mærkede ikke stop. intet at bemærke", meldt af målesessionen).
0b. **Bakteriepladen fra Blender (ikke stillet endnu, kun nævnt):** Skal alle have den? (anbefaling: ja, hvis den kører glat på Tab A11, punkt R i [ikke-afproevet.md](ikke-afproevet.md)). Ved ja: `VIL_HAVE` i `js/liv/plade.js`, og en faktatjekket sætning i "Ærligt talt" (forslaget står i [lige-nu/molekyler.md](lige-nu/molekyler.md)). Millers bord og pladen kan skiftes i samme session. **Målt på Tab A11 28. december:** Blender 67 billeder/s (95 % under 22 ms), den gamle 72 (95 % under 19 ms), et stop på 218 ms, når pladen hentes, og 1.754 billeder lagt i grafikkortet mod 75 (106 ms i alt, årsagen er ikke undersøgt: sandsynligvis det lille billede med bakterierne, der opdateres, mens de vokser). Skal ses efter i koden, før den bliver standard. **Målesessionen melder (#1201), at brugeren synes, pladen fra Blender er bedst, ligesom Millers bord.** Bed om ét direkte ja til begge i samme spørgsmål, og lav så begge skift i én session (spor Molekyler).
1. **Stillet 26. december kl. ca. 22.25:** "Skal proteinet og ribosomet (Liv PR 3) bygges efter 31. december, eller skal de vente til efter version 1?" (anbefaling: efter 31. december). Ved ja: skriv prompten efter [review-liv.md](review-liv.md) PR 3 (Opus xhigh).
2. Filmen over Olympus Mons: stillet kl. 20.10, ikke besvaret. Anbefalingen er at vente, til version 1 er prøvet ([planen](plan-olympus-film.md)). Der er ikke ja til mere end prøve 1 og 2. Spørg først igen, når version 1 er prøvet.
3. Adgang til `www.nsa.gov` til én sætning i Låsens "Ærligt talt".

**Valgene, der skal fortælles brugeren,** står i [prompten til (50)](prompt-orkestrator-26dec-50.md) under "Valgt af sessionerne eller orkestratoren".

## Køen
1. Miller er færdig, på nær svaret om bordet fra Blender.
2. Liv PR 4 er færdig, på nær svaret om pladen fra Blender.
3. Rettelser fra prøverne og målingerne. De går forud for Liv. **Fundet indtil nu på Tab A11** (tallene står i `docs/maalinger/version-1-2026-12.md`, måske stadig på grenen `claude/maalinger-2026-12-26`):
   - **Først: Stå på månerne** (kl. 22.50 dansk tid): 70 billeder/s i snit, men 53 ryk på 235 s. 377, 334 og 230 ms, når Europa, Enceladus og Titan hentes (nye shadere), og ca. 30 ryk på 50-124 ms på Europa efter "Næste >" (årsagen er ikke undersøgt). Målesessionen melder, at brugeren mærkede hakkene, så de vejer tungere end Kvantefysik.
   - **Derefter: Stå på Mars (Naukluft):** 53 billeder/s, 48 ryk på 68 s, de største 325 ms (ny shader), 201 ms (når skarpheden skifter) og 184 ms (filer hentes). Målesessionen melder, at brugeren også mærkede hakkene her.
   - **Ild** (27. december): 70 billeder/s, men 498 ms stop ved start (435 ms nye shadere) og 206, 121 og 92 ms senere. **Supernovaen:** 65 billeder/s, 487 ms ved start (heraf shaderen "kaempestjerne" 434 ms) og 189, 121, 101 og 100 ms. Om brugeren mærkede dem, er ikke besvaret.
   - **Introturen på den bærbare (Iris Xe, Høj, 27. december,** [rådata](maalinger/introtur-iris-2026-12-27.md)**):** 34 billeder/s, 487 ryk, de største 1.244 ms (Enceladus, "skyggerne regnes"), 1.242 ms (stregkoden, shadere) og 784 ms (bøgerne, heraf `huygens-s48.webp` 532 ms). De fleste kan ligge bag den sorte pause. 355 og 230 ms efter solopgangen har ingen kendt årsag. Brugeren: "kører faktisk fint det meste af tiden, men fps er selvfølgelig ikke så høj. nogle enkelte forstyrrende hak." (53) har spurgt, hvor i turen hakkene var, og svaret ventes i orkestratorens chat. **På pc'en (RTX 4060, 3440 × 1440, Høj, 28. december):** 94 billeder/s, 31 ryk, de største 591, 451 og 421 ms (mest nye shadere).
   - Kvantefysik "Pilen på kuglen": 75 billeder/s, men ryk på 220 ms, når kassen kommer frem, og 107 ms ved turens start. Låsen: ryk på 78-154 ms. Nye shadere laves først, når de skal vises, og kan måske forvarmes. Brugeren: "det hakkede kun lidt der hvor kassen flytter sig til et nyt sted. tastaturet var ok." Haster ikke. Brugeren er lovet én samlet rettelse, når resten af målingerne er kommet.
   - Liv: 76-90 billeder/s, fint.
   - Batteriet: turens boks dækker skiltet "Metaloxid +" i trin 1 og 2 på pc (1440 × 900).
4. Låsen L3 (eftersyn af begge kvanteture), når sønnen har prøvet dem.
   - Testen `kvante-trappe` (fejlet tre gange sammen med andre, venter fast 400 ms) rettes i Småting, fx sammen med hakkene.
5. Liv PR 3, kun ved ja.

**Et ja, der sendes videre, tæller ikke** i en session, hvor tilladelsessystemet har afvist noget. Brugeren skal svare direkte i den chat. Afvises en merge, så gå ikke uden om det.

**Lovet brugeren:** Hakkene på månerne og Mars rettes samlet. Målingerne til det er nu kommet, og prompten er klar: **[prompt-hak.md](prompt-hak.md) (Opus xhigh, spor Småting). Start den som det første,** den kræver ikke et nyt svar. Målelisten er færdig og merget (28. december). Målesessionen (session_01VDmQuADQ3f78FygnDtCue5) kan arkiveres, når brugeren har svaret på det sidste dér.

## Oversigterne
- **Burn down** ([Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`): 24 af 26 færdige. Ret `OPGAVER`, `LOG` og `OPDATERET` med `edit_version`. De færdige rækker skal stå først.
- **Linksamlingen** ([AtomLab: links](https://claude.ai/artifact/HdAReRJAfiqrX8yJJPEp1V), et Claude Doc) mangler Curies bog, Låsen og Atomets toner.

## Version 1
Der er lukket for nye emner ([køreplanen](koereplan.md)). Når køen er tom, kommer resten af prøverne og [Før vi deler](foer-vi-deler.md). **Spørg, når version 1 er færdig:** Skal det store 3D-forløb om sammenfiltring bygges?

**Brugerens regler:** Blender er standard for ny grafik (skriv det i hver prompt). Lad intet stå stille på et svar om natten: vælg det forsigtige, skriv "valgt af orkestratoren, kan ændres af jer", og saml valgene til om morgenen. Nye spor, nye bøger og en ny Blender-model som standard venter altid på brugeren.
