# Åbne punkter

*Spor i [oversigten](../lige-nu.md). Alle sessioner må skrive her. Filen merges med `merge=union`, så to sessioners nye linjer begge bliver beholdt.*
*Ét punkt pr. problem (ryddet op 29. november 2026, den gamle liste med alle testlogs står i [arkiv/aabne-punkter-nov-2026.md](../arkiv/aabne-punkter-nov-2026.md)). Fejler en test, der allerede står her, så skriv ikke en ny "Set under …"-linje: Ret tallet og datoen i dens linje ("set N gange, senest …"). Står linjen to gange efter en merge, så behold den nyeste. Et løst punkt flyttes til arkivet med datoen.*

## Fejl i programmet
- **Rejsen ind i Solen springer fase 0 over, når det første billede er langsomt** (Stjerneovnen, set 8. november 2026 under belastning): `startRejse` i `js/fusion.js` regner tiden med `performance.now()` fra starten, så tager det første billede over 3,2 s (shaderne laves), ses underteksten om Solen aldrig. Næppe et problem på tabletten. Ret: start rejsens ur ved det første billede (Småting).
- **Kortkøen lukker ikke et billede, der frigives, mens det venter** (16. november 2026, tjekket igen 29. november): I `trin` i `js/solsystem/kortkoe.js` lukkes ImageBitmap'et kun, hvis et stort kort er halvt lagt ind (`strimler?.nr > 0`). Ellers fjernes det bare fra køen. Kun hukommelse, til browseren rydder op. Sporet Solsystemet.
- **Lange stop inde i Gåderne på pc** (20. november 2026, jeres måling på Iris Xe): 183 ms og 611 ms i `opdater` og 339-456 ms uden kendt årsag. Ikke målt igen. Find gåden med `?maal#gaader` (hver gåde for sig), og se, om noget bygges ved et tryk.
- **Højdekortet over Jezero-krateret** har to tynde, lige streger fra sømmene mellem striberne. Fejlen er i kilden (se plan-mars.md).

## Røde eller ustabile tests
- **`hentning` er rød, også alene og på `main`** (set 10. og 20. november 2026, testen er ikke ændret siden 6. november): "Stå på Mars: bjælken viser landskabet og MB" og de tre tjek om Jordens kort ("tonet ind", "bjælken er væk igen", "anden gang: ses med det samme"). Kørt igen alene 29. november: 12 OK, 4 fejl (`{"jorden":[0],"måne":[1]}`). Måske er kortene i cachen eller hentes for hurtigt i miljøet, men det kan også være en ægte fejl (Jorden tones ikke ind). Se efter i en browser først. Sporet Solsystemet.
- **`overblik`** "⏩ tre gange: ti år i sekundet" (11-12 år, grænsen er 9-11): fejler under belastning, af og til også alene. Set ca. 10 gange, senest 22. november 2026. Tidsmålet ligger på grænsen, når maskinen er presset. Ret: spol i ét kald, som i `merkur` og `pluto`.
- **`gaader`** "Næste gåde ›" flyver ud og ind i den næste større gåde (mørkt stof), før også `TimeoutError`: fejler under belastning, bestod alene. Set ca. 8 gange, senest 28. november 2026.
- **`maaner-underisen`**, laboratoriet: "Enceladus i bjælken flyver til Enceladus i modlys …": fejler under belastning, bestod alene. Set 4 gange, senest 29. november 2026 (trin 2 blev rettet 22. november). Se, om testen venter på flyvningen med `waitForFunction`.
- **`stjerneovn-mus`** "tiden går langsomt, mens man sigter" og klikkene (undefined/undefined): fejler under belastning, 28. november én gang også alene. Set 5 gange, senest 28. november 2026.
- **`venus`** "om natten gløder sletten mere end Maxwell Montes": rettet 21. november, men fejlede under belastning 22. og 29. november og bestod alene.
- **`maaler`** "pc: kald for hele billedet" (`{"kald":6,"trekanter":4}`): fejler under belastning, bestod alene. Set 4 gange, senest 17. november 2026. Gæt: billedet måles, før overblikkets kugler er tegnet.
- **`kvante-forloeb`** "trin 6: ingen prik lander, før pakken er nået frem" (29. november 2026, én gang under belastning): Spillets tid går mellem testens kald. Ret: pause, mens testen spoler.
- **Set én eller to gange under belastning, bestod alene:** `henter` (8. november), `stjerneovn` "for koldt" (7. november, testen skriver nu skuddene), `landskab` (12. og 14. november), `grafik` (dynamisk opløsning, 13. november), `reaktor` (nødstop, 19. november), `guide` (Reaktorens kædereaktion, 22. november), `begyndelsen` (19. november) og `kosmos-nye` ("Hvid dværg …": 105 dage, 22. november).
- **Testværktøjet `--ændret` kører alle tests for meget:** En ændret linje i en hjælpedialog uden for skærmens `<section>` (fx `#hjælpKvante`) og en selektor med `:is(a, b)` i `style.css` (værktøjet deler ved kommaet). `skærmIHtml` i `tests/koer-alle.mjs` kunne lære dialogerne `hjælp<Skærm>`.
- **Mars-testene er lidt over 300 s to ad gangen** (16. november 2026: 175, 386 og 328 s, grænsen er 900 s). Ingen fejl. Skal de ned, kan `mars-steder` deles ved månerne.

## Venter på en måling eller prøve hos jer
- **Grenen `claude/vigilant-fermat-rbhzr6`** er merget og kan slettes under Branches på GitHub (jeres go). De andre gamle grene er væk.
- **Faktatjek, der mangler:** sidetallet for Sagans tekst og CCCBDB (domænet er lukket i miljøet).
- **Fanen frøs ved Stå på Mars ved Jezero** (13. november 2026, Iris Xe, pc'en var presset): Se på teksturerne i grafikkortet (MB) i måleren ved næste måling.
- **Lavet, venter på jeres prøve** (står i [Ikke afprøvet](../ikke-afproevet.md)): Gåderne skarpere og det sorte hul, Antistofs læsetid, Huygens' hemmelighed og Venus' tur ned med bladring.
