# Prompt: Introturen, del 2: stregkoden, bøgerne og gåderne

*Skrevet 24. december 2026. **Model: Opus. Effort: xhigh.** Spor: Forløb. Ny gren: `claude/introtur-3` fra `origin/main`. Én PR. Første del ([prompt-introtur-4.md](prompt-introtur-4.md), session 1, punkt 1, 3 og en del af 4) er lavet: den røde tråd, grafikvalget, den nye stjerne, Saturn og "Hvor vil du hen?".*

## Prompt (kopiér)
> Navngiv chatten "Forløb · Introturen: stregkoden, bøgerne og gåderne". Gren: `claude/introtur-3` fra `origin/main`. Læs `docs/prompt-introtur-5.md`, `docs/kode/introtur.md`, `js/data/introtur.js` og i `docs/drejebog-introtur.md` kun "Scenerne: den røde tråd" og "Fakta". Læs `js/introtur.js` kun, hvis motoren skal ændres. Byg scenerne i rækkefølge, og push efter hver. Brugerens ord (øverst i `docs/prompt-introtur-4.md`): "jeg synes ikke vi kommer hele vejen rundt. Eksempelvis ingen opdagelser."

## Det, der skal bygges (i rækkefølge)
Scenerne sættes ind i `HEL` mellem Enceladus og solopgangen. Teksterne står i drejebogen.

1. **13. Bøgerne (16 s), vigtigst,** for det var dem, brugeren savnede. Hylden og bogen er HTML og skjult i turen (`introtur.css`), så scenen bygges i 3D i sin egen fil (fx `js/bog/intro-hylde.js`), og døren `tilIntro` ligger i `js/opdagelser.js` (den er kort og har ingen dør i dag). Forslag:
   - Bøgerne som kasser på en planke i varmt lys. Omslagene tegnes på et lærred efter `BØGER` i `js/data/opdagelser.js` (portrættet på 600 × 750, titlen og farverne `stil.ryg` og `stil.rygKant`).
   - Kameraet glider langs dem, og **Huygens' bog åbner sig** om ryggen. På siden drejer Saturn med ringen: `tegnSaturn(g, x, y, R, B)` i `js/bog/huygens.js` på et lærred som tekstur. Det er den Saturn, man lige har set.
   - Hold hylden (planken og bøgerne) i én funktion, så den fra Blender kan skiftes ind bagefter.
2. **12. Stregkoden (16 s).** Dør i `js/lys.js`: vent på `bord.klar()`, så `vælgKilde('roer')` (røret med hydrogen). Kameraet følger lyset fra `KILDE` (-4,2, 1,9, 0) langs +x gennem prismet i midten og langs `TIL` til stregerne på væggen (`VÆG`, `vægPunkt(nm)` i `js/lys/bord.js`, 380-780 nm). Målt før: skiftet gav 1,1 s ryk, som kopien dækker.
3. **14. Gåderne (12 s).** Dør i `js/gaader.js`. Skinnen (`js/gaader/skinne.js`) styrer selv kameraet i `stilKamera()` efter `pos`, så den skal have en vej, turen kan bestemme (fx `pos` fra 0 til sidste gåde på 12 s). Pas på `PLADS_NEDERST`, som gør plads til knapper, der ikke er der.
4. **Solopgangens tekst** bliver til to stykker, når 14 er med: `tekst: undefined, tekster: [[3, 'Én ting ved vi …'], [8, 'Du er lavet af stjerner.']]`. Motoren kan det allerede.
5. **5. Carbonatomet (12 s),** hvis der er plads. Uden den er verdenen Atomer kun med som knappen "Byg et atom". Ellers hører den til session 3 sammen med 2 og 3 (cellen og kernen).

## Færdig
- `LISTE=hel` er standard i `introtur-ark.mjs` og `introtur-kig.mjs`. Kør `introtur-kig.mjs <scene> lille 3,11` for flere scener samtidig (ca. et minut). Billeder i 4K (`fire`) lykkes ikke for de tunge scener uden grafikkort: De er ikke klar inden 30 s og springes over (værktøjet siger det).
- Testen `introtur` tager selv de nye scener med (den læser listen). Giv hver ny dør højst ét tjek.
- `/faktatjek` på "Vi ved, hvad stjerner er lavet af, fordi hvert stof har sin egen stregkode af lys", "Det fandt nysgerrige mennesker ud af, én opdagelse ad gangen" og "Men der er gåder, som ingen har løst endnu". De andre er tjekket.
- `/faerdig`, PR og merge. Skriv prompten til session 3 (scene 2, 3 og 5 og finpudsning efter brugerens ord).

## Pas på
- **Rør ikke** `js/kosmos/linse.js` og `js/kosmos/sorthul.js` (egen session).
- `scene3d.js`, `main.js` og `grafiktrin.js` behøver ikke ændres. Så er `--ændret` langt kortere end i del 1.
- En scene, der har sin egen tid, skal stå stille, til den vises: `opdater(dt, t)` får `t = 0`, mens der ventes (den nye stjerne nåede at tænde bag kopien, før `holdt` kom).
- Det, der først laves midt i en scene, giver et ryk. Lav det skjult i døren.
- **Det sorte huls Høj-trin** (`claude/sorthul-4k`) vælges, når linsen bygges. I turen bygges fænomenet først i sin egen scene, så startkortets "Høj" er sat inden (læst i koden, ikke prøvet sammen). **Tjek det, når begge dele er på `main`:** Vælg Høj på startkortet, gå til hullet, og se, at linsen har Høj-trinnet, i 3840 × 2160 og i 1280 × 720 med `deviceScaleFactor: 3`. Hentes eller varmes hullet nogensinde op på forhånd, skal det ske efter valget.
