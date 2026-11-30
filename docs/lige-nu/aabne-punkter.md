# Åbne punkter

*Spor i [oversigten](../lige-nu.md). Alle sessioner må skrive her. Filen merges med `merge=union`, så to sessioners nye linjer begge bliver beholdt.*
*Ét punkt pr. problem (ryddet op 29. november 2026, den gamle liste med alle testlogs står i [arkiv/aabne-punkter-nov-2026.md](../arkiv/aabne-punkter-nov-2026.md)). Fejler en test, der allerede står her, så skriv ikke en ny "Set under …"-linje: Ret tallet og datoen i dens linje ("set N gange, senest …"). Står linjen to gange efter en merge, så behold den nyeste. Et løst punkt flyttes til arkivet med datoen.*

## Fejl i programmet
- **Lange stop inde i Gåderne på pc** (20. november 2026, jeres måling på Iris Xe): 183 ms og 611 ms i `opdater` og 339-456 ms uden kendt årsag. Ikke målt igen. Find gåden med `?maal#gaader` (hver gåde for sig), og se, om noget bygges ved et tryk.
- **Højdekortet over Jezero-krateret** har to tynde, lige streger fra sømmene mellem striberne. Fejlen er i kilden (se plan-mars.md).

## Røde eller ustabile tests
- **`stjerneovn-mus`** "tiden går langsomt, mens man sigter" og klikkene (undefined/undefined): fejler under belastning, 28. november én gang også alene. Set 6 gange, senest 29. november 2026. **29. november 2026 (Ustabile tests):** Ikke genskabt, men to tilfældige huller i statistikken er lukket (en kerne, der smelter sammen under sigtet, og et mål, der forsvinder, se [tests-under-belastning.md](../erfaringer/tests-under-belastning.md)). Bestod 3 af 3 runder under belastning. Tjekket "et langsomt første billede" (nyt samme dag) læste uret i to kald og er rettet. Fejler den igen, så se linjen "Statistik" (`fejl`, `før`, `pVæk`, `qVæk`).
- **Set én eller to gange under belastning, bestod alene:** `henter` (8. november), `stjerneovn` "for koldt" (7. november, testen skriver nu skuddene), `landskab` (12. og 14. november), `grafik` (dynamisk opløsning, 13. november), `reaktor` (nødstop, 19. november), `guide` (Reaktorens kædereaktion, 22. november), `begyndelsen` (19. november) og `kosmos-nye` ("Hvid dværg …": 105 dage, 22. november).
- **Mars-testene er lidt over 300 s to ad gangen** (16. november 2026: 175, 386 og 328 s, grænsen er 900 s). Ingen fejl. Skal de ned, kan `mars-steder` deles ved månerne.

## Venter på en måling eller prøve hos jer
- **Grenen `claude/vigilant-fermat-rbhzr6`** er merget og kan slettes under Branches på GitHub (jeres go). De andre gamle grene er væk.
- **Faktatjek, der mangler:** sidetallet for Sagans tekst (jeres opgave). CCCBDB og resten af E13 afsnit 4 er tjekket 29. november 2026 ([E13-faktatjek.md](../fable/E13-faktatjek.md) afsnit 4). Stadig kun søgeresultater: IEA's 70 % for ammoniak (iea.org svarer 403) og selve teksten i Adriani m.fl. 2018 (betalingsmur).
- **"Massen bliver til energi"** (fælden fra B20, 30. november 2026): står stadig i Ordbogens fusion ("Den manglende masse bliver til energi", `js/data/ordbog.js`) og i regnestykket i Einsteins opslag "energien" ("… bliver til energi:", `js/data/opdagelser/einstein.js`). Tag det i Småting eller Videnskabsfolkene (fx "Forskellen er sendt ud som energi").
- **Fanen frøs ved Stå på Mars ved Jezero** (13. november 2026, Iris Xe, pc'en var presset): Se på teksturerne i grafikkortet (MB) i måleren ved næste måling. **Kortkøen (rettet 29. november 2026):** Et billede, der blev frigivet, mens det ventede i kortkøen, blev ikke lukket, før browseren ryddede op (et 8k-kort er ca. 128 MB som ImageBitmap). Det kan have bidraget, hvis man skiftede sted eller lettede, mens kortene ventede, men det er ikke målt og ikke sandsynliggjort. Punktet venter stadig på en måling.
- **Lavet, venter på jeres prøve** (står i [Ikke afprøvet](../ikke-afproevet.md)): Gåderne skarpere og det sorte hul, Antistofs læsetid, Huygens' hemmelighed og Venus' tur ned med bladring.
