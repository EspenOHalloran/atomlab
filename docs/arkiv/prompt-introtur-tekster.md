# Prompt: Introturen, skiltene og den nye skrift

**Status: bygget 25. december 2026** ([kode/introtur.md](../kode/introtur.md)).

*Skrevet 25. december 2026 efter skitsen. **Model: Opus. Effort: høj.** Spor: Forløb. Ny gren fra `origin/main`. **Startes først, når (1) lyden (`claude/introtur-lyd`) er merget, og (2) brugeren har valgt skrift og tekster.** Skitsen er en privat side med billeder: https://claude.ai/artifact/JVTCQJA3J7jwhyCjnyBC4F.*

**Brugerens ord (25. december 2026):** "Kunne der stå en lille tekst til hver sekvens? Altså eksempelvis "se livet opstå i bla bla bla", se "en stjerne eksponere i...", læs de store forskeres teorier i opdagrlserne" etc. […] Fonten til den øvrige tekst kan vi måske også gøre mere elegant."

**Brugerens valg (25. december 2026):** "Brug skrift c, byg de nye skilte og alle ændringerne." Altså **C, Cormorant Garamond** (ikke anbefalingen A nedenfor), de nye skilte (bøgerne: "Åbn forskernes bøger, og gør dem kunsten efter") og **alle** ændringerne i historien, også de mindre. C var den sværeste at læse på den lyse is og på telefon: Brug tykkelse 500, størrelsen 1,18 og den bløde skygge, og se især Enceladus og en lille telefon efter. Kan det ikke læses let, så prøv 600 eller lidt større på telefon, og skriv det til orkestratoren. Skift ikke skrift uden brugeren.

## Prompt (kopiér)
> Navngiv chatten "Forløb · Introturen: skilte og skrift". Læs `docs/prompt-introtur-tekster.md` (brugerens valg står øverst), `docs/kode/introtur.md`, `js/data/introtur.js` og `introtur.css`, og kun de steder i `js/introtur.js`, der nævnes i prompten. Tjek først, at lyden er merget. Byg skriften, skiltene og de valgte sætninger, tag billeder, og send dem med en ærlig vurdering til orkestratoren, før der merges.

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
| `stjernen` | Stjerneovnen | Smelt atomkerner sammen | 14 (3 s efter svaret, se afsnit 3) |
| `supernova` | Kosmos | Få en stjerne til at eksplodere | 9 |
| `sorthul` | Kosmos | Kom tæt på et sort hul | 5 |
| `nystjerne` | Kosmos | Se en stjerne blive født | 8,5 (den tænder ved 7,4) |
| `saturn` | Solsystemet | Besøg planeterne | 6 |
| `enceladus` | Solsystemet | Land på en måne / dækket af is | 6 |
| `boegerne` | Opdagelserne | Åbn forskernes bøger, / og gør dem kunsten efter | 7,8 (sætningen går ved 7,2) |
| `solopgang` | (intet) | | |

**Ændret fra det første udkast** (brugeren skal sige ja):
- "læs i opskriften", for man læser et stykke gen og ikke det hele.
- "Få en stjerne til at eksplodere", for man trykker selv på "Lad stjernen eksplodere", og turen har lige vist den. "Se en stjerne eksplodere" passer også.
- "dækket af is", for kun skallen er is. Under den er der et hav og en stenkerne (`docs/fakta-solsystemet/del1-saturn-og-maanerne.md`).
- Bøgerne: "Løs de gåder, forskerne selv stod med" kan forveksles med delen Gåderne, som får sin egen scene ([prompt-introtur-6.md](../prompt-introtur-6.md)). "Opdagelse" står allerede i den store sætning, så skiltet siger det ikke igen.

**Udseende og plads** (målt i skitsen på 1280 × 720 og 360 × 640):
- Øverst til venstre: `left: max(24px, 3.4vw); top: max(22px, 5vh)`, plus `env(safe-area-inset-*)`. Tekst `clamp(17px, 1.85vmax, 28px)`, navnet 1,32 gange større, en tynd streg på 1,9em under navnet, `white-space: pre-line`, højst 18em bred, og den samme bløde skygge bag. Ingen kant (stilguiden A4: en kant betyder "tryk her").
- **Bøgerne** står nederst til højre (`right: max(24px, 3.4vw); bottom: max(20px, 4vh)`), for øverst til venstre lå skiltet oven på bogsiden. På højkant nederst til venstre (`left: 24px; bottom: max(11vh, 84px)`), over knapperne.
- **DNA på telefon på højkant** er det svageste sted: Molekylet fylder hele billedet, så skiltet ligger oven på toppen af det. Prøv, om det bliver bedre, hvis skiltet kommer tidligere dér.
- Knappen "Skjul teksten" (`uden-tekst`), pausen og slutkortet gælder også skiltet. Det toner som `.intro-tekst`, og `prefers-reduced-motion` gælder.
- Nye scener (stregkoden, gåderne og carbonatomet) skal også have et skilt.

## 3. Historiens sætninger (review 25. december 2026)
**Brugerens ord:** "Lav også review af teksterne i Introen. Altså dem der fortalte historien i forvejen." Kun det, brugeren siger ja til, rettes. Alt, der ikke står her, bliver.

| Hvor | Nu | Forslag | Hvorfor |
|---|---|---|---|
| `HEL` DNA **(vigtig)** | Dit DNA er lavet af atomer, ligesom lyset. | I er begge lavet af atomer. Her er dit DNA. | "Lyset" kan læses som lys, og lys er ikke lavet af atomer. Svarer på turens spørgsmål |
| `HEL` stjernen **(vigtig)** | Carbonatomerne i jer begge blev til inde i gamle stjerner. | `tekst: undefined, tekster: [[2.5, 'Carbon er i jer begge, men hvor kommer det fra?'], [9.8, ''], [11, 'Det blev til inde i gamle stjerner.']]` | Spørgsmålet før svaret. 11 sekunder var uden tekst, og carbon var ikke nævnt før |
| `HEL` Enceladus **(vigtig)** | Derfor er isen på Saturns måne … | Selv isen på Saturns måne Enceladus er lavet af atomer, du også har i dig. | Is er hydrogen og oxygen overalt, så "Derfor" er en forkert årsag |
| `HEL` det sorte hul | Midten falder sammen og kan blive til et sort hul. | Nogle gange bliver stjernens midte til et sort hul. | "Midten" af hvad? Og den falder sammen før eksplosionen |
| `KORT` stjernen | De blev til her. | Mange af dem blev til her. | Ca. 6 af 10 atomer i kroppen er hydrogen fra Big Bang |
| `SLUT.ærligt` | Ca. 9 ud af 10 kilo af dig blev til i stjerner. … | Vejer du 50 kilo, er ca. 45 af dem lavet i stjerner. Resten er mest hydrogen fra Big Bang, og det er endnu ældre. | Lettere at se for sig. 50 × 0,905 = 45,25 |
| Startkortet (`længde()`) | Ca. 2 minutter | Ca. 2½ minut | Hele turen er 146 s og rundes ned. Rund til halve minutter |

- **Den tomme tekst imellem** (`[9.8, '']`) er nødvendig: `visTekst` skifter ordene med det samme, hvis der ikke er en pause.
- **Bygges carbonatomet som sin egen scene** ([prompt-introtur-6.md](../prompt-introtur-6.md), punkt 4), flytter spørgsmålet derhen, og stjernen beholder kun svaret.
- Rettes en sætning, så ret den også i `docs/drejebog-introtur.md` ("Scenerne" og "Den korte udgave"), i kommentaren øverst i `js/data/introtur.js` ("De blev til her") og i `tests/introtur.mjs`, hvis den står der.

## 4. Koden
- `js/introtur.js`: et `<p class="intro-skilt">` med `<b>` og `<span>` i `lavLag()` (`textContent`, ikke HTML), `el.skilt`, og `visSkilt()` ved siden af `visTekst()` i `opdater()`, i `visSlut()` og alle de steder, `visTekst('')` kaldes. `tilstand()` får `skilt`.
- `introtur.css`: en egen blok. Lyden har også rettet i `js/introtur.js`, så merge `main` ind først.

## Færdig
- Tjek i `tests/introtur.mjs` (højst tre): skiltet er der i hele turen og ikke i den korte, det er væk med "Skjul teksten", og det overlapper ikke `.intro-tekst` i nogen scene på pc og 360 × 640.
- Billeder af alle ni scener med `introtur-kig.mjs` på pc, tablet og telefon (på højkant og på langs: `lille`, 640 × 360, er **ikke** set i skitsen).
- `docs/kode/introtur.md`, `--ændret`, `/faerdig`, billeder til orkestratoren, og merge efter svaret.
