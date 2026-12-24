# Prompt: Årstiderne, løftet del A, afslutningen

*Skrevet 23. december 2026, da den første session nåede 350.000 tokens. **Model: Opus. Effort: high.** Spor: Solsystemet. Samme gren og samme PR.*

## Prompt (kopiér)
> Navngiv chatten "Solsystemet · Årstiderne: løftet, afslutning". Hent grenen `claude/aarstider-loeft`, og merge `origin/main` ind. Læs `docs/prompt-aarstider-2-slut.md` (hele), og gør det, der mangler. Byg ikke del B.

## Bygget (punkt 1-9 i [prompt-aarstider-2.md](prompt-aarstider-2.md))
- `js/kosmos/aarstider-dele.js` (ny): `lavLysbundt`, `lavStråler`, `lavAkse`, `lavSkilt`, `lavKloder` og `pasIRude` (kameraets plads). De er lavet, så turen (B2) kan genbruge dem.
- `js/kosmos/aarstider.js`: kortet med datoen, middag i Danmark (`kørMiddag`), kameraet (`findPlads`, `kørKamera`), de fire kloder og teksterne. `style.css`: blokken `.aarstid-kort`. `tests/aarstider.mjs`: nye tjek.
- Billeder før og efter: `docs/review-aarstider/5-foer-og-efter.jpg` og `6-telefon-foer-og-efter.jpg`. Set på 1280×700, 1440×810, 892×412, 412×800 og 800×1160.

## Valg, der afviger fra prompten (skriv dem i PR'en)
- 20. marts har sit skilt ved siden af kloden, ikke under, for der ligger Solen.
- På telefonen siger skiltene kun "sommer" og korte datoer. På højkant er bjælken og tallene på to linjer, og scenen er 58vh høj i stedet for 44vh, for ellers var der kun ca. 70 px til Jorden.
- Trækker man i datoen i trin 1-5, står der "Din egen dato", og man bliver i trinnet. I trin 6 ændrer teksten sig ikke.
- To små streger og "i juni" ved pletten viser, hvor lille den var i juni. Pletten er også svagere, når den er stor (det samme lys).
- Vælger man selv dato tæt på, drejer kameraet med Solen, så lyset altid ses fra siden.

## Mangler
1. `node tests/koer-alle.mjs --ændret` (med `formoerkelser` og `jorden`). Den er **ikke kørt** endnu.
2. **Ikke set:** `ROLIG` og `LAV_KVALITET` på billeder, turen fra juni direkte til december (prikkerne), hvor det sidste stykke er wow-øjeblikket, at trække i skyderen under pause, at "Henter Jorden …" kun kommer én gang, og Indstillinger foldet ud på telefonen. Mål også, hvor lang tid `findPlads` tager (op til ca. 40 ruder × 5 vinkler i overblikket). Er det over ca. 15 ms, så prøv færre.
   - **Tag trin 5 om** til billederne før og efter: Det nuværende "efter" i december er taget, mens Jorden tog en omgang, så bundtet er slukket. Vent på `fænomen().bundt().middag === 'står'` (se `holdMiddag` i testen). "Australien" ligger også lidt under linjen der.
3. Stråler og bundt laver hver sin `BoxGeometry` i `lavLys`. Kan deles.
4. `/faktatjek` på de nye tekster (4½ gange, 147 og 152 mio. km, jævndøgn, "Ærligt talt").
5. `docs/kode/kosmos-2.md`, `docs/kode.md` (den nye fil), `tests/docs/solsystemet.md`, en erfaring om `pasIRude` (kameraet passes ind uden om kort og knapper, og skilte i fast px kræver dæmpning), sporets fil og historikken.
6. `docs/ikke-afproevet.md`: nr. 72 (tjek i `origin/main` først. 70 er Lys og farver, 71 er forsiden): Kan man med egne ord sige, hvorfor det er koldt om vinteren? Er datoen let at trække med en finger?
7. `docs/prompt-aarstider-3.md`: prompten til B2 (turen med ét gæt, [review-aarstider.md](../review-aarstider.md)). Brugeren har valgt "Tur først, så Stå i Danmark".
8. `/faerdig`, PR med `gh api`, merge, tjek `.merged`, og besked til orkestratoren. Blender: nej til del A (reviewet).
