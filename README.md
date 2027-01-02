# AtomLab

Lær om atomer og grundstoffer i 3D:

- **Atomværkstedet:** byg atomer af protoner, neutroner og elektroner, og se kerner henfalde
- **Det periodiske system:** alle 118 grundstoffer på en buet 3D-væg med fakta, og et kort for hver kategori med et lille atom, der viser hvorfor, og et animeret forsøg (fx alkalimetal i vand)
- **Stjerneovnen:** fusion som i Solens kerne (pp-kæden) og carbon i røde kæmper
- **Reaktoren:** spalt uran og styr en kædereaktion
- **Volt og ampere:** læg batterier i et rør, se lampen gå fra glød til klart lys, og tæl elektronerne før og efter lampen
- **Batteriet:** se ioner og elektroner, når et lithium-ion-batteri (her et LiPo-batteri) lades op og aflades
- **Solsystemet:** Solen (solstorme og Solens fremtid), Jorden (årstiderne og sol- og måneformørkelser), Mars med de rigtige højder og Saturn og dens måner i den rigtige størrelse (med en flyby)
- **Kosmos:** 11 fænomener, der fortæller en historie: Big Bang, en ny stjerne, en hvid dværg, der eksploderer, supernovaer, pulsarer, kilonovaer, rumtid, tyngdebølger, sorte huller, kvasarer og ormehuller

Fagord (neutrino, isotop, plasma …) har prikker under og kan trykkes på for en kort forklaring.

**Prøv det:** https://espenohalloran.github.io/atomlab/

## Kør det på din egen computer
Programmet bruger JavaScript-moduler, så det virker ikke, hvis man bare dobbeltklikker på `index.html`. Start i stedet en lille webserver i mappen:

```
python -m http.server 8000
```

Åbn så http://localhost:8000 i browseren.

## Automatiske tests
Der er automatiske tests i [tests/](tests/README.md). De kører med `node tests/koer-alle.mjs` (ca. 30 minutter) og kræver Node.js, Playwright og Python.

## Lavet med
- Ren HTML, CSS og JavaScript uden byggetrin
- [Three.js](https://threejs.org) 0.186.1 (MIT-licens, ligger i `lib/three/`)
- Billeder, kort og 3D-modeller af planeterne og månerne, mest fra NASA, USGS og ESA. Himlen er fra NASA's Deep Star Maps (Gaia) og ESA's Hipparcos-katalog
- Musik fra Musopen, frie skrifter (Open Font License) og sider fra gamle bøger hos bl.a. Smithsonian Libraries og Bibliothèque nationale de France
- Former og lys fra Blender, lavet til AtomLab

**Kilder og licenser** til det, der kommer fra andre: [LICENSE](LICENSE) har overblikket, og detaljerne for hver fil står i `KILDER.md` i mapperne: [solsystemet](billeder/solsystem/KILDER.md), [himlen](billeder/himmel/KILDER.md), [Biblioteket](billeder/biblioteket/KILDER.md), [data](js/data/KILDER.md), [skrifterne](fonts/KILDER.md) og [musikken](lyd/introtur/KILDER.md).

## Ophavsret
© 2026 Espen O'Halloran. Alle rettigheder forbeholdes.

Du må gerne bruge AtomLab i undervisningen og dele linket. Det, der kommer fra andre, har sine egne licenser, og noget af det må kun bruges ikke-kommercielt (fx stjernerne på himlen: Hipparcos, Credit: ESA, CC BY-NC 3.0 IGO). Se [LICENSE](LICENSE).
