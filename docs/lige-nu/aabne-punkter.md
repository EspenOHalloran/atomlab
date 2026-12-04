# Åbne punkter

*Spor i [oversigten](../lige-nu.md). Alle sessioner må skrive her. Filen merges med `merge=union`, så to sessioners nye linjer begge bliver beholdt.*
*Ét punkt pr. problem (ryddet op 29. november 2026, den gamle liste med alle testlogs står i [arkiv/aabne-punkter-nov-2026.md](../arkiv/aabne-punkter-nov-2026.md)). Fejler en test, der allerede står her, så skriv ikke en ny "Set under …"-linje: Ret tallet og datoen i dens linje ("set N gange, senest …"). Står linjen to gange efter en merge, så behold den nyeste. Et løst punkt flyttes til arkivet med datoen.*

## Fejl i programmet
- **Lange stop inde i Gåderne på pc** (20. november 2026, jeres måling på Iris Xe): 183 ms og 611 ms i `opdater` og 339-456 ms uden kendt årsag. Ikke målt igen. Find gåden med `?maal#gaader` (hver gåde for sig), og se, om noget bygges ved et tryk.
- **Højdekortet over Jezero-krateret** har to tynde, lige streger fra sømmene mellem striberne. Fejlen er i kilden (se plan-mars.md).

- **Underteksten nederst i scenen overses** (4. december 2026, jeres input under pc-prøven, Gåden "Hvor blev antistoffet af?", gælder alle undertekster fra `js/beskeder.js`): Teksten ligger nederst, er lille og kan nå at skifte flere gange, før man opdager, at det er dér, man skal kigge. Ønske: **én fælles standard for den slags tekster, og den skal være rigtig god** (gennemtænkt UI/UX). Ikke løst, Opus kommer med forslag. Nævnt som ideer (ikke besluttet): fast plads højt i scenen, større og tydeligere skrift, bliver stående længe nok, kan findes igen, passer med Forløb-linjen (stilguiden A1, B12, B13).
- **Gådekortet "Hvor stopper kvanteverdenen?" mangler en indledning** (4. december 2026, jeres input under pc-prøven): Kortet siger "hvor stopper det", før det er forklaret, hvad kvantefysik/kvanteverdenen er, og hvorfor det er interessant at finde ud af, hvor det stopper. Kortet (`id: 'kvante'` i `js/data/gaader.js`) starter direkte med spørgsmålet "Kan noget så stort som et molekyle også give striber?". Ønsket gælder nok flere gådekort: **undersøg, om hvert kort forklarer emnet og hvorfor det er spændende, før det første gæt.** Ikke løst, Opus kommer med forslag.


## Røde eller ustabile tests
- **`stjerneovn-mus`** "tiden går langsomt, mens man sigter" og klikkene (undefined/undefined): fejler under belastning, 28. november én gang også alene. Set 6 gange, senest 29. november 2026. **29. november 2026 (Ustabile tests):** Ikke genskabt, men to tilfældige huller i statistikken er lukket (en kerne, der smelter sammen under sigtet, og et mål, der forsvinder, se [tests-under-belastning.md](../erfaringer/tests-under-belastning.md)). Bestod 3 af 3 runder under belastning. Tjekket "et langsomt første billede" (nyt samme dag) læste uret i to kald og er rettet. Fejler den igen, så se linjen "Statistik" (`fejl`, `før`, `pVæk`, `qVæk`).
- **Set én eller to gange under belastning, bestod alene:** `henter` (8. november), `stjerneovn` "for koldt" (7. november, testen skriver nu skuddene), `landskab` (12. og 14. november), `grafik` (dynamisk opløsning, 13. november), `reaktor` (nødstop, 19. november), `guide` (Reaktorens kædereaktion, 22. november), `begyndelsen` (19. november) og `kosmos-nye` ("Hvid dværg …": 105 dage, 22. november).
- **`guide` "pc: slowmotion med generationer"** fejlede én gang under belastning (Kvantefysik B2, 2.-3. december 2026) og bestod i næste kørsel. Ikke rørt af B2.
- **Mars-testene er lidt over 300 s to ad gangen** (16. november 2026: 175, 386 og 328 s, grænsen er 900 s). Ingen fejl. Skal de ned, kan `mars-steder` deles ved månerne.

## Venter på en måling eller prøve hos jer
- **Grenen `claude/vigilant-fermat-rbhzr6`** er merget og kan slettes under Branches på GitHub (jeres go). De andre gamle grene er væk.
- **Faktatjek, der mangler:** CCCBDB og resten af E13 afsnit 4 er tjekket 29. november 2026 ([E13-faktatjek.md](../fable/E13-faktatjek.md) afsnit 4). Stadig kun søgeresultater: IEA's 70 % for ammoniak (iea.org svarer 403) og selve teksten i Adriani m.fl. 2018 (betalingsmur).
- **Fanen frøs ved Stå på Mars ved Jezero** (13. november 2026, Iris Xe, pc'en var presset): Se på teksturerne i grafikkortet (MB) i måleren ved næste måling. **Kortkøen (rettet 29. november 2026):** Et billede, der blev frigivet, mens det ventede i kortkøen, blev ikke lukket, før browseren ryddede op (et 8k-kort er ca. 128 MB som ImageBitmap). Det kan have bidraget, hvis man skiftede sted eller lettede, mens kortene ventede, men det er ikke målt og ikke sandsynliggjort. Punktet venter stadig på en måling.
- **Lavet, venter på jeres prøve** (står i [Ikke afprøvet](../ikke-afproevet.md)): Gåderne skarpere og det sorte hul, Antistofs læsetid, Huygens' hemmelighed og Venus' tur ned med bladring.
