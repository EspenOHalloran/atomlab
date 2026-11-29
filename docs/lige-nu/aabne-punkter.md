# Åbne punkter

*Spor i [oversigten](../lige-nu.md). Alle sessioner må skrive her. Filen merges med `merge=union`, så to sessioners nye linjer begge bliver beholdt.*
*Ét punkt pr. problem (ryddet op 29. november 2026, den gamle liste med alle testlogs står i [arkiv/aabne-punkter-nov-2026.md](../arkiv/aabne-punkter-nov-2026.md)). Fejler en test, der allerede står her, så skriv ikke en ny "Set under …"-linje: Ret tallet og datoen i dens linje ("set N gange, senest …"). Står linjen to gange efter en merge, så behold den nyeste. Et løst punkt flyttes til arkivet med datoen.*

## Fejl i programmet
- **Rejsen ind i Solen springer fase 0 over, når det første billede er langsomt** (Stjerneovnen, set 8. november 2026 under belastning): `startRejse` i `js/fusion.js` regner tiden med `performance.now()` fra starten, så tager det første billede over 3,2 s (shaderne laves), ses underteksten om Solen aldrig. Næppe et problem på tabletten. Ret: start rejsens ur ved det første billede (Småting).
- **Kortkøen lukker ikke et billede, der frigives, mens det venter** (16. november 2026, tjekket igen 29. november): I `trin` i `js/solsystem/kortkoe.js` lukkes ImageBitmap'et kun, hvis et stort kort er halvt lagt ind (`strimler?.nr > 0`). Ellers fjernes det bare fra køen. Kun hukommelse, til browseren rydder op. Sporet Solsystemet.
- **Lange stop inde i Gåderne på pc** (20. november 2026, jeres måling på Iris Xe): 183 ms og 611 ms i `opdater` og 339-456 ms uden kendt årsag. Ikke målt igen. Find gåden med `?maal#gaader` (hver gåde for sig), og se, om noget bygges ved et tryk.
- **Højdekortet over Jezero-krateret** har to tynde, lige streger fra sømmene mellem striberne. Fejlen er i kilden (se plan-mars.md).

## Røde eller ustabile tests
- **`maaner-underisen`**, laboratoriet: "Enceladus i bjælken flyver til Enceladus i modlys …": fejler under belastning, bestod alene. Set 4 gange, senest 29. november 2026 (trin 2 blev rettet 22. november). Se, om testen venter på flyvningen med `waitForFunction`. **29. november 2026 (De røde tests):** Fokus og modlys læses nu i samme kald som `kameraFrem`, og testen venter på billedet, hvor Europa skjules (`europa.gruppe.visible` sættes først i fænomenets `opdater`, et billede efter klikket). Fejlbeskeden skriver det, testen så. Bestod 3 af 3 under belastning (3 tests og 3 CPU-løkker), men den gamle udgave fejlede heller ikke i prøven. Fejler den igen, så se på beskeden.
- **`stjerneovn-mus`** "tiden går langsomt, mens man sigter" og klikkene (undefined/undefined): fejler under belastning, 28. november én gang også alene. Set 5 gange, senest 28. november 2026. **29. november 2026 (De røde tests):** Ikke genskabt (3 af 3 OK under belastning). Gæt: "Vis mig" eller rejsen kører stadig (så går tiden ikke langsomt, og `sigteFaktor` bliver 0,99), eller listen af protoner er tom (undefined). Linjen "Statistik" skriver nu `fejl` og tilstanden før (`rejse`, `demo`, `pause`, antal protoner, guiden).
- **`venus`** "om natten gløder sletten mere end Maxwell Montes": rettet 21. november, men fejlede under belastning 22. og 29. november og bestod alene.
- **`maaler`** "pc: kald for hele billedet" (`{"kald":6,"trekanter":4}`): fejler under belastning, bestod alene. Set 4 gange, senest 17. november 2026. Gæt: billedet måles, før overblikkets kugler er tegnet. **29. november 2026 (De røde tests):** Testen venter nu på et billede med kugler (`kald > 2` og `trekanter > 100`, højst 30 s), før tallene læses. Bestod 3 af 3 under belastning, men den gamle udgave blev ikke prøvet. Kan lukkes, hvis den ikke fejler igen.
- **Set én eller to gange under belastning, bestod alene:** `henter` (8. november), `stjerneovn` "for koldt" (7. november, testen skriver nu skuddene), `landskab` (12. og 14. november), `grafik` (dynamisk opløsning, 13. november), `reaktor` (nødstop, 19. november), `guide` (Reaktorens kædereaktion, 22. november), `begyndelsen` (19. november) og `kosmos-nye` ("Hvid dværg …": 105 dage, 22. november).
- **Mars-testene er lidt over 300 s to ad gangen** (16. november 2026: 175, 386 og 328 s, grænsen er 900 s). Ingen fejl. Skal de ned, kan `mars-steder` deles ved månerne.

## Venter på en måling eller prøve hos jer
- **Grenen `claude/vigilant-fermat-rbhzr6`** er merget og kan slettes under Branches på GitHub (jeres go). De andre gamle grene er væk.
- **Faktatjek, der mangler:** sidetallet for Sagans tekst og CCCBDB (domænet er lukket i miljøet).
- **Fanen frøs ved Stå på Mars ved Jezero** (13. november 2026, Iris Xe, pc'en var presset): Se på teksturerne i grafikkortet (MB) i måleren ved næste måling.
- **Lavet, venter på jeres prøve** (står i [Ikke afprøvet](../ikke-afproevet.md)): Gåderne skarpere og det sorte hul, Antistofs læsetid, Huygens' hemmelighed og Venus' tur ned med bladring.
