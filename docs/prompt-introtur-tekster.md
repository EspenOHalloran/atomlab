# Prompt: Introturen, skiltene og den nye skrift

*Skrevet 25. december 2026 efter skitsen. **Model: Opus. Effort: høj.** Spor: Forløb. Ny gren fra `origin/main`. **Startes først, når (1) lyden (`claude/introtur-lyd`) er merget, og (2) brugeren har valgt skrift og tekster.** Skitsen er en privat side med billeder: https://claude.ai/artifact/JVTCQJA3J7jwhyCjnyBC4F.*

**Brugerens ord (25. december 2026):** "Kunne der stå en lille tekst til hver sekvens? Altså eksempelvis "se livet opstå i bla bla bla", se "en stjerne eksponere i...", læs de store forskeres teorier i opdagrlserne" etc. […] Fonten til den øvrige tekst kan vi måske også gøre mere elegant."

**Brugerens valg:** *(udfyldes før start: skrift A, B eller C, og ja eller nej til de fire ændrede tekster)*

## Prompt (kopiér)
> Navngiv chatten "Forløb · Introturen: skilte og skrift". Læs `docs/prompt-introtur-tekster.md` (brugerens valg står øverst), `docs/kode/introtur.md`, `js/data/introtur.js` og `introtur.css`, og kun de steder i `js/introtur.js`, der nævnes i prompten. Tjek først, at lyden er merget. Byg skriften og skiltene, tag billeder, og send dem med en ærlig vurdering til orkestratoren, før der merges.

## 1. Skriften
Anbefalet: **A, Marcellus.** Den holder på den lyse is, passer til de gamle bøger og er tydeligt tyndere end i dag (systemskrift, 600).

| | Skrift | Tykkelse | Størrelse mod i dag | Bogstavafstand | Fil i skitsen | Licens |
|---|---|---|---|---|---|---|
| A | Marcellus | 400 | 1 | 0,01em | 14,6 KB | SIL OFL 1.1, Reserved Font Name "Marcellus" (© 2012 Brian J. Bonislawsky, Astigmatic) |
| B | Jost | 400 | 0,98 | 0,015em | 9,4 KB | SIL OFL 1.1 (© 2020 The Jost Project Authors), intet Reserved Font Name |
| C | Cormorant Garamond | 500 | 1,18 (skiltet 1,22) | 0,005em | 23,3 KB | SIL OFL 1.1 (© 2015 The Cormorant Project Authors), intet Reserved Font Name |

- Lav filen med `fonts/lav_skrift.py` ud fra TTF-filen i `google/fonts` (en ny linje i `SKRIFTER`), med et nyt navn indeni ("AtomLab Film": Marcellus' navn må ikke bruges til en ændret fil). Skriv den i `fonts/KILDER.md`. Skitsen brugte `@fontsource`-pakkernes latinske filer (5.3.1). De har æ, ø, å, é, cifre og tegn.
- Skriften skal være klar, før den første sætning vises, ellers skifter den foran øjnene. Hent den sammen med turen, fx med `FontFace` som i `hentSkrift()` i `js/opdagelser.js`, og ikke med `@font-face` i `style.css`. Systemskriften er reserven.
- Kun `.intro-tekst` og `.intro-skilt`. Den korte tur får også den nye skrift til sine sætninger, men ingen skilte. Spørg, hvis brugeren har sagt andet.
- **Blød skygge bag teksten** (uden den forsvinder tynde bogstaver på isen): `.intro-tekst { isolation: isolate }` og `.intro-tekst::before { content: ""; position: absolute; z-index: -1; inset: -1.1em -6vw -1.3em; background: radial-gradient(closest-side, rgba(0,0,0,.62), rgba(0,0,0,.4) 55%, transparent) }`. Uden `isolation` ligger den bag billedet og ses ikke.

## 2. Skiltene (kun `HEL`)
Nye felter i scenerne i `HEL`: `skilt: [navn, opfordring]` og `skiltFra` (sekunder). Skiltet er fremme fra `skiltFra` til 0,5 s før scenens slutning, som teksten.

| Scene | Navn | Opfordring (linjeskift ved /) | `skiltFra` |
|---|---|---|---|
| `flammen` | Ild | Tænd lyset, / og find ud af, hvad en flamme er | 6,5 |
| `dna` | Liv | Rejs ind i en celle, / og læs i opskriften på dig | 5 |
| `stjernen` | Stjerneovnen | Smelt atomkerner sammen | 3 |
| `supernova` | Kosmos | Få en stjerne til at eksplodere | 9 |
| `sorthul` | Kosmos | Kom tæt på et sort hul | 5 |
| `nystjerne` | Kosmos | Se en stjerne blive født | 8,5 (den tænder ved 7,4) |
| `saturn` | Solsystemet | Besøg planeterne | 6 |
| `enceladus` | Solsystemet | Land på en måne / dækket af is | 6 |
| `boegerne` | Opdagelserne | Åbn forskernes bøger, / og gør opdagelserne selv | 7,8 (sætningen går ved 7,2) |
| `solopgang` | (intet) | | |

**Ændret fra det første udkast** (brugeren skal sige ja):
- "læs i opskriften", for man læser et stykke gen og ikke det hele.
- "Få en stjerne til at eksplodere", for man trykker selv på "Lad stjernen eksplodere", og turen har lige vist den. "Se en stjerne eksplodere" passer også.
- "dækket af is", for kun skallen er is. Under den er der et hav og en stenkerne (`docs/fakta-solsystemet/del1-saturn-og-maanerne.md`).
- Bøgerne: "Løs de gåder, forskerne selv stod med" kan forveksles med delen Gåderne, som får sin egen scene ([prompt-introtur-6.md](prompt-introtur-6.md)).

**Udseende og plads** (målt i skitsen på 1280 × 720 og 360 × 640):
- Øverst til venstre: `left: max(24px, 3.4vw); top: max(22px, 5vh)`, plus `env(safe-area-inset-*)`. Tekst `clamp(17px, 1.85vmax, 28px)`, navnet 1,32 gange større, en tynd streg på 1,9em under navnet, `white-space: pre-line`, højst 18em bred, og den samme bløde skygge bag. Ingen kant (stilguiden A4: en kant betyder "tryk her").
- **Bøgerne** står nederst til højre (`right: max(24px, 3.4vw); bottom: max(20px, 4vh)`), for øverst til venstre lå skiltet oven på bogsiden. På højkant nederst til venstre (`left: 24px; bottom: max(11vh, 84px)`), over knapperne.
- **DNA på telefon på højkant** er det svageste sted: Molekylet fylder hele billedet, så skiltet ligger oven på toppen af det. Prøv, om det bliver bedre, hvis skiltet kommer tidligere dér.
- Knappen "Skjul teksten" (`uden-tekst`), pausen og slutkortet gælder også skiltet. Det toner som `.intro-tekst`, og `prefers-reduced-motion` gælder.
- Nye scener (stregkoden, gåderne og carbonatomet) skal også have et skilt.

## 3. Koden
- `js/introtur.js`: et `<p class="intro-skilt">` med `<b>` og `<span>` i `lavLag()` (`textContent`, ikke HTML), `el.skilt`, og `visSkilt()` ved siden af `visTekst()` i `opdater()`, i `visSlut()` og alle de steder, `visTekst('')` kaldes. `tilstand()` får `skilt`.
- `introtur.css`: en egen blok. Lyden har også rettet i `js/introtur.js`, så merge `main` ind først.

## Færdig
- Tjek i `tests/introtur.mjs` (højst tre): skiltet er der i hele turen og ikke i den korte, det er væk med "Skjul teksten", og det overlapper ikke `.intro-tekst` i nogen scene på pc og 360 × 640.
- Billeder af alle ni scener med `introtur-kig.mjs` på pc, tablet og telefon (på højkant og på langs: `lille`, 640 × 360, er **ikke** set i skitsen).
- `docs/kode/introtur.md`, `--ændret`, `/faerdig`, billeder til orkestratoren, og merge efter svaret.
