# Prompt: Prikker i lyset fra højdekortene (mipmaps i to bytes)

*Skrevet af orkestratoren (19) 23. december 2026. Spor: Solsystemet. **Model: Opus. Effort: høj.** En kendt fejl, valgt af orkestratoren (jeres ord 23. december: "Du er chefen").*

Navngiv chatten "Solsystemet · Prikker i højdekortene". Gren: `claude/hoejdekort-mip`.

## Læs (med `grep`, ikke hele filerne)
- Linjen "Mipmaps af højdekort i to bytes" i [åbne punkter](lige-nu/aabne-punkter.md) og rodårsagen og reglen i [rodaarsager-grafik.md](erfaringer/rodaarsager-grafik.md) (linje 30-33).
- `js/solsystem/hent.js` (`mip: false`) og rettelsen på Vesta og Ceres i `js/asteroider/klode.js` (omkring linje 158-165).
- [tjekliste E](tjeklister/) og beskrivelsen i `docs/kode/` af de filer, du rører.

## Opgaven
Højden ligger i to bytes (rød og grøn). Grafikkortet afrunder hver byte for sig i de formindskede udgaver, så højden kan springe, hvor den øverste byte skifter, og lyset får prikker eller streger.
1. **Se efter først:** Find stederne med `grep -rn "kanaler: *2" js`: Mars (kloden og de lokale net), Merkur (kloden og polerne), Venus, Pluto, Jorden, Månen, `js/solsystem/landskab.js`, `js/maaner/isverden.js`, `js/maaner/titanverden.js` og kloderne Vesta og Ceres. Forstør et billede pr. sted, og sammenlign med og uden mipmaps. Begynd med de lokale net på Mars og Merkurs poler.
2. **Ret kun dér, hvor fejlen kan ses:** `mip: false` til det, der kun ses tæt på. Ses kortet også langt fra, skal de formindskede udgaver regnes af højden selv, eller også skal kortet blive, som det er, hvis `mip: false` giver flimmer. Se efter flimmer, når kameraet flytter sig, og sig ærligt, hvad der ikke er rettet.
3. Skriv i åbne punkter, hvad der er set efter pr. sted, også dér, hvor der ingen fejl var.

Bliver det for stort til én session (ca. 250.000 tokens), så ret Mars og Merkur, merge det, og skriv resten i åbne punkter.

## Filer
Du ejer filerne nævnt i punkt 1 og `js/solsystem/hent.js`. **Rør ikke** Reaktoren, stien, Opdagelserne og Ørsted (to andre sessioner kører) eller Strøm og magneter. De fælles dokumenter rettes til sidst, lige efter en merge af `main`.

## Færdig
`/faerdig`: `node tests/koer-alle.mjs --ændret` (aldrig `--help`, den starter hele samlingen), før- og efterbilleder, status i `docs/lige-nu/solsystemet.md` og **nr. 56** på prøvelisten i `docs/ikke-afproevet.md`, kun hvis noget synligt er ændret. PR og merge i to adskilte kald. Push ofte.
