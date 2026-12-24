# Prompt: Årstiderne, løftet (A)

*Skrevet 23. december 2026 af reviewet ([review-aarstider.md](../review-aarstider.md)). **Model: Opus. Effort: high.** Spor: Solsystemet. Én PR. Brugeren har ønsket løftet, så A kræver ikke et nyt go. **B bygges ikke her** (venter på brugerens valg).*

## Prompt (kopiér)
> Navngiv chatten "Solsystemet · Årstiderne: løftet (A)". Gren: `claude/aarstider-loeft`, fra `origin/main`. Læs `docs/prompt-aarstider-2.md` (hele), `docs/review-aarstider.md` med billederne `1-i-dag.jpg` og `3-skitse-a.jpg`, `js/kosmos/aarstider.js`, stilguidens A og B9-B14, tjekliste D, E, E2 og F, og `docs/lige-nu/solsystemet.md`. Byg punkt 1-9 i afsnittet "Det, der skal bygges". Tag billeder før og efter fra samme vinkel, og læg dem i `docs/review-aarstider/`. Kør `/faktatjek` på de nye tekster og `/faerdig` til sidst.

## Filer
- **Ejer:** `js/kosmos/aarstider.js`, blokken `.aarstid-kort` og `.kosmos-toplag` i `style.css` (ca. linje 2552-2576), `tests/aarstider.mjs`.
- **Rør ikke:** `js/data/solbane.js` (tallene), `js/scene3d.js`, `js/karrusel.js`, `js/lys/`, `js/kvante/`. `js/kosmos/jorden.js` og `js/faenomenskaerm.js` behøver ikke at ændres. Bliver det nødvendigt, skal Formørkelser og Jorden se ens ud som før.

## Det, der skal bygges
1. **Lysbundtet i trin 3 og 5.** Erstat de ni pile med 3-4 tynde stråler, der når kloden, og ét bredt bundt (fast bredde, ca. 0,3) mod Danmark kl. middag. I Danmark ligger en kort, lys linje (jordens overflade, vinkelret på retningen ud fra midten), og den gule plet på den har længden `bredde / sin(solhøjden)`. Regn solhøjden med `middagshøjde(55.68, dag)`, så pletten også passer, når man trækker i datoen. Skilt: "Danmark kl. middag: Solen 58° oppe". Kameraet i juni og december ser vinkelret på Solens retning, så vinklen ses i sin rigtige størrelse ved kanten af kloden. Behold den retning.
2. **Middag i Danmark.** I trin 3 og 5 (og når man selv trækker i datoen tæt på) drejer Jorden hen til middag i Danmark, står der ca. 5 s og tager så en omgang. Bundtet toner ind og ud. Drejningen til middag: længden 12,57° skal pege mod Solen (juni: `rotation.y = -længde`, december: `π - længde`, ellers efter Jordens plads i banen). Brug `dt`, så pausen virker.
3. **Datoen i scenen.** Flyt skyderen fra `styring` til kortet i `toplag()`: hele kortets bredde, mindst 44 px høj at ramme, med fire mærker (20. marts, 21. juni, 23. september, 21. december). `.kosmos-toplag` har `pointer-events: none`, så skyderen skal have `auto`. Skyderen følger med i trin 1. "Tæt på Jorden" bliver i Indstillinger.
4. **Kortet.** Datoen, Danmark og Australien, hver med årstid, en bjælke på 24 timer (nat, dag, nat) og "17 t 32 min lys · Solen 58° over horisonten kl. middag" (levende tal står stille, A10). De fire steder bliver i højre panel. På telefonen vises kun datoen, skyderen og Danmark. Fjern `display: none` for dette kort, men behold det for andre fænomener. Kortet må ikke ligge oven i Jorden, linjen eller "Indstillinger" på 892×412, 412×800, 800×1160 og 1280×700.
5. **Overblikket (trin 1 og 6): fire kloder på banen.** `lavJorden` fire gange (de deler billederne) med `sætDato` for hver dato. Den Jord, der kører, er lidt større, eller de fire er dæmpede, så man kan kende forskel. En tyk akse med en pil i nord på dem alle. Skilte under hver klode: dato og "sommer i Danmark". Ved 21. juni og 21. december står også afstanden (152 og 147 mio. km, fra `afstand()`). Ingen stednavne i overblikket. Kameraet passer hele banen ind mellem kortet og linjen i alle størrelser. **Tjek:** bjælken "Henter Jorden …" kommer frem og forsvinder kun én gang.
6. **Ro i billedet.** Banen skjules (eller dæmpes til 0,1) tæt på Jorden. Hvide skilte og N får en dæmpet farve (fx `#c8d4f0`), og prikkerne ganges højst med 1, så de ikke gløder til en tåge. Kun Danmark og Australien har navn i scenen.
7. **Teksterne** (udkast, højst ca. 95 tegn, faktatjekkes):
   - 1 Jorden og Solen: "Er det varmt i juni, fordi vi er tæt på Solen? Se på de to afstande."
   - 2 Forår: "Det er ikke afstanden. Det er aksen: I marts hælder ingen af polerne mod Solen (forårsjævndøgn)."
   - 3 Sommer: "Nordpolen hælder mod Solen. Lyset rammer Danmark stejlt og samler sig på et lille stykke jord."
   - 4 Efterår: "Aksen peger stadig samme vej, og igen hælder ingen af polerne mod Solen: efterårsjævndøgn."
   - 5 Vinter: "Nordpolen hælder væk fra Solen. Det samme lys spredes ud over 4½ gange så meget jord."
   - 6 Prøv selv: "Træk i datoen. Kan du finde en dag, hvor Danmark og Australien har næsten lige lange dage?"
   - Ret "under Styr" i `side.kort` og i trin 6, og fjern teksten "Du vælger selv datoen … (på telefonen: …)".
   - "Ærligt talt" får en sætning: stykket jord i Danmark er tegnet kæmpestort, og lyset kommer i virkeligheden overalt på dagsiden.
8. **Wow-runden (C1):** "Det første wow er: det samme bundt lys bliver smurt ud over 4½ gange så meget jord." Lad pletten vokse blødt, mens Jorden glider fra juni til december.
9. **`LAV_KVALITET` og `ROLIG`:** Kloderne i overblikket er små og må have færre punkter, hvis det kan gøres uden at ændre `jorden.js`. Med `ROLIG` skifter bundtet uden toning.

**Blender:** nej (kloder, lys og akser hører til i koden).

## Tests
`aarstider`, `formoerkelser`, `jorden` og `node tests/koer-alle.mjs --ændret`. I `aarstider` skal disse tjek rettes, fordi det, de måler, flytter sig: Styr-boksens indhold, skyderen (`#solsystemStyr input[type=range]`), tabellens rækker (`tr`) og "telefon: tabellen er skjult". Tallene i dem må ikke ændres. Nye tjek (5-8): pletten er 4,4-4,6 gange så lang i december som i juni, strålerne ender på overfladen, Danmark vender mod Solen i pausen, skyderen er mindst 44 px høj, kortet ses på telefonen og dækker ikke linjen, og afstandene står ved juni og december i trin 1.

## Bagefter
Status i sporets fil, et punkt i `docs/ikke-afproevet.md` (kig efter: Kan man med egne ord sige, hvorfor det er koldt om vinteren? Er datoen let at trække med en finger?), og skriv til orkestratoren, at B (B1 "Stå i Danmark", B2 turen) venter på brugerens valg.
