# Prompt: Introturen, resten af del 2: stregkoden, gåderne og carbonatomet

*Skrevet 24. december 2026. **Model: Opus. Effort: xhigh.** Spor: Forløb. Ny gren: `claude/introtur-4` fra `origin/main`. Afløser [prompt-introtur-5.md](prompt-introtur-5.md): Bøgerne (scene 13) er lavet, og resten af den prompt står her.*

## Prompt (kopiér)
> Navngiv chatten "Forløb · Introturen: stregkoden, gåderne og carbonatomet". Gren: `claude/introtur-4` fra `origin/main`, i et `git worktree`. Læs `docs/prompt-introtur-6.md`, `docs/kode/introtur.md`, `js/data/introtur.js` og i `docs/drejebog-introtur.md` kun "Scenerne: den røde tråd" og "Fakta". Læs `js/introtur.js` kun, hvis motoren skal ændres. Byg scenerne i rækkefølge, og push efter hver. Send billeder og en ærlig vurdering til orkestratoren, før der merges ("wow-svar før merge").

## Det, der skal bygges (i rækkefølge)
1. **12. Stregkoden (16 s), lige før `BOEGERNE` i `HEL`.** Teksten: "Vi ved, hvad stjerner er lavet af, fordi hvert stof har sin egen stregkode af lys." Dør i `js/lys.js`: vent på `bord.klar()`, så `vælgKilde('roer')` (røret med hydrogen). Kameraet følger lyset fra `KILDE` (-4,2, 1,9, 0) langs +x gennem prismet i midten og langs `TIL` til stregerne på væggen (`VÆG`, `vægPunkt(nm)` i `js/lys/bord.js`, 380-780 nm). Skiftet gav før et ryk på 1,1 s, som kopien dækker.
2. **14. Gåderne (12 s), lige efter `BOEGERNE`.** Teksten: "Men der er gåder, som ingen har løst endnu." Dør i `js/gaader.js`. Skinnen (`js/gaader/skinne.js`) styrer selv kameraet i `stilKamera()` efter `pos`, så den skal have en vej, turen kan bestemme (fx `pos` fra 0 til sidste gåde på 12 s). Pas på `PLADS_NEDERST`, som gør plads til knapper, der ikke er der. Overgangen: ud af mørket efter den åbne bog (`ind: 'sort'`).
3. **Solopgangens tekst** bliver så til to stykker: `tekst: undefined, tekster: [[3, 'Én ting ved vi …'], [8, 'Du er lavet af stjerner.']]`. Motoren kan det allerede.
4. **5. Carbonatomet (12 s), lige efter `DNA`.** Teksten: "Carbon er i jer begge, men hvor kommer det fra?" Dør i `js/vaerksted.js`: fra elektronerne og ind til de 6 protoner og 6 neutroner. Når den er med, siger scene 6 bare: "Det blev til inde i gamle stjerner." (Siden 25. december 2026 stiller scene 6 selv spørgsmålet i `tekster`. Fjern det dér.)
5. **Skilte:** Hver ny scene skal have `skilt` og `skiltFra` ([kode/introtur.md](kode/introtur.md), "Sætningerne og skiltene"). Testen kræver det.

## Færdig
- `/faktatjek` på "Vi ved, hvad stjerner er lavet af, fordi hvert stof har sin egen stregkode af lys" og "Men der er gåder, som ingen har løst endnu".
- Et kort ark af hele turen (`introtur-ark.mjs pc`), højst ét tjek pr. ny dør i `tests/introtur.mjs`, `--ændret`, `/faerdig`, PR og merge efter wow-svaret.
- Skriv prompten til scene 2 og 3 (cellen og kernen) og finpudsningen efter brugerens ord.

## Pas på
- **Ikke gjort endnu:** Det sorte huls Høj-trin sammen med startkortet i 3840 × 2160 (`deviceScaleFactor` 3 på 1280 × 720 er ikke målt sammen med linsen): `node tests/vaerktoejer/sorthul-4k.mjs tur 4k3 hoej`. Startkortets Høj skal være sat, før hullet bygges.
- **Mange materialer = lang ventetid.** En dør kan selv lave sine shadere og svare `egneShadere: true` (se bøgerne i `docs/kode/introtur.md`).
- En scene med sin egen tid skal stå stille, til den vises: `opdater(dt, t)` får `t = 0`, mens der ventes.
- Rør ikke `js/kosmos/linse.js` og `js/kosmos/sorthul.js`. Hylden fra Blender har sin egen plan ([prompt-hylden-blender.md](prompt-hylden-blender.md)).
