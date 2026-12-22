# Prompt: Himlen med de rigtige stjerner, test og merge (3D-reviewet 1b)

*Skrevet 22. december 2026. Model: Opus, effort medium. Navn på chatten: "Småting · 3D-review 1b: Test og merge himlen".*

```
Spor: Småting. Opgave: gør 3D-reviewets nr. 1b færdig og merge den. Alt er bygget på grenen claude/maelkevejen-kort: Mælkevejen (NASA og Gaia) og de 2.529 klareste stjerner (Hipparcos). Vilkårene er læst (CC BY-NC 3.0 IGO, tilladt til vores brug), og orkestratoren har sagt, at den må merges, når den er testet. Byg ikke om på noget uden grund.

Læs: docs/lige-nu/smaating.md, billeder/himmel/KILDER.md, afsnittet "Himlen" i docs/kode/faelles.md, js/stjernehimmel.js og tests/himmel.mjs.

1. git fetch, tjek grenen ud, og merge origin/main ind. Sessionen om koronaen (solen.js, korona.js, tests/jorden.mjs) og sessionen om Ture-kortet ejer deres egne filer.
2. Kør hele samlingen i baggrunden (node tests/koer-alle.mjs --ændret vælger den, for scene3d.js er ændret). Den er IKKE kørt på den færdige udgave. Kun himmel, tonekurve og roeg har bestået, og roeg kun før de rigtige stjerner. Hold øje med mars, mars-2, mars-steder, maaner-staa, saturn, sorthul, frigiv og tekstlængder (ny tekst i "Hvordan går Solen ned på Mars?").
3. Se selv på billeder: Stå på Mars ved midnat med fuld grafik (Orion højt på himlen), Europa eller Enceladus om natten (ikke set endnu), det sorte hul, en planet, menuen på telefonen (undertitlen skal være let at læse) og tablet på højkant. Mælkevejens styrke står i MÆLKEVEJ i js/data/tonekurve.js.
4. /faktatjek på de nye tekster: menuens hjælp, js/data/sider/mars.js (Orion ved midnat, også i Jezero) og js/kosmos/sorthul.js.
5. Skriv i docs/ikke-afproevet.md: ?maal i menuen og Det periodiske system på Tab A11 og pc'en (må ikke være langsommere end før), om himlen er for svag eller for kraftig, og om man kan finde Orion fra Mars. Flyt nr. 1b til lavet i docs/koereplan.md, ret docs/lige-nu/smaating.md, og skriv erfaringen ind: fraÆkvator i planeter.js giver allerede programmets retninger (testen fandt, at akserne var byttet to gange).
6. /faerdig, PR og merge med gh api. Send orkestratoren "færdig" med stien docs/review-3d/1b-himmel-foer-efter.jpg.
```
