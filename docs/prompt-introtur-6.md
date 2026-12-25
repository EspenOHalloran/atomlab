# Prompt: Introturens carbonatom (det sidste af del 2)

*Skrevet 24. december 2026, rettet 25. december: Stregkoden, gåderne og solopgangens to sætninger er bygget (grenen `claude/introtur-4`). **Kun carbonatomet står tilbage, og det venter på jeres go.** Model: Opus. Effort: xhigh. Spor: Forløb. Ny gren fra `origin/main`.*

## Prompt (kopiér)
> Navngiv chatten "Forløb · Introturen: carbonatomet". Læs `docs/prompt-introtur-6.md`, `docs/kode/introtur.md`, `js/data/introtur.js` og i `docs/drejebog-introtur.md` kun "Scenerne: den røde tråd" og "Fakta". Byg scenen, push, og send billeder og en ærlig vurdering til orkestratoren, før der merges.

## Det, der skal bygges
**5. Carbonatomet (12 s), lige efter `DNA` i `HEL`.** Teksten: "Carbon er i jer begge, men hvor kommer det fra?" Dør i `js/vaerksted.js`: fra elektronerne og ind til de 6 protoner og 6 neutroner. Når den er med, siger scene 6 bare: "Det blev til inde i gamle stjerner." (Scene 6 stiller selv spørgsmålet i `tekster` nu. Fjern det dér.) Scenen skal have `skilt` og `skiltFra`. Testen kræver det.

## Færdig
Et kort ark af hele turen (`introtur-ark.mjs pc`), højst ét tjek i `tests/introtur.mjs`, `introtur-ryk.mjs` før og efter, `--ændret` og `/faerdig`.

## Pas på
- **Musikken:** 12 sekunder mere flytter alt efter DNA. Chokket følger selv med (`ved`), men `musik-lys` skal være 13,2 s længere ([kode/introtur.md](kode/introtur.md), "Lyden", og `STYKKER` i `lyd/introtur/lav_filer.py`).
- **Ikke gjort endnu:** Det sorte huls Høj-trin sammen med startkortet i 3840 × 2160: `node tests/vaerktoejer/sorthul-4k.mjs tur 4k3 hoej`. Startkortets Høj skal være sat, før hullet bygges.
- **Mange materialer = lang ventetid.** En dør kan selv lave sine shadere og svare `egneShadere: true` (se bøgerne og gåderne).
- En scene med sin egen tid skal stå stille, til den vises: `opdater(dt, t)` får `t = 0`, mens der ventes.
- Rør ikke `js/kosmos/linse.js` og `js/kosmos/sorthul.js`.
