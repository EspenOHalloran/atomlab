# Prompt: Eftersyn af fakta i det omstridte stof

*Skrevet af orkestrator (60) 1. januar 2027. **Model: Opus. Effort: xhigh.** Spor: Gåderne (kvanteturenes tekster er med, for ingen anden session er i sporet Kvantefysik). Gren: `claude/eftersyn-omstridt`. Navngiv chatten "Gåderne · Eftersyn af omstridt stof".*

**Brugerens go:** weekendpakken, nr. 4 ([koereplan.md](koereplan.md)): "Ja, start Liv PR 3 og kør resten af pakken".

**Formålet:** Friske øjne på de tekster, der er sværest at få rigtige, før version 1. Det er et kritisk tjek af noget, der allerede er faktatjekket én gang, så led efter det, den første gennemgang kan have overset. Find ikke fejl for at finde dem: "Den er god, som den er" er et gyldigt svar.

**Læs:** linjerne om emnet i [plan-fable.md](plan-fable.md) (dér står, hvad der skal kigges efter), `/faktatjek`, [fakta-faelderne](erfaringer/fakta-faelder.md) og kun de afsnit af faktafilerne, der hører til det, du tjekker.

**Emnerne, i denne rækkefølge**
1. **Kvantecomputeren:** `js/data/forloeb/kvante-kuglen.js` og de kort i `js/data/hvorfor.js`, der hører til.
2. **Kryptering:** `js/data/forloeb/kvante-laasen.js`, kortene og [fakta-kryptering.md](fakta-kryptering.md). NSA-nyheden er udeladt med vilje og skal ikke ind.
3. **Mørk energi** og **"Hvad var der før Big Bang?"** i `js/data/gaader.js` med [fakta-gaader-moerk-energi.md](fakta-gaader-moerk-energi.md) og [fakta-gaader-foer-big-bang.md](fakta-gaader-foer-big-bang.md). Se også, om der er kommet vigtige nye resultater, siden filerne blev skrevet.

**For hver tekst:** Er den rigtig? Er den fair over for begge sider? Kan en 13-årig misforstå den? Lover den for meget?

**Ret selv** klare fejl og misvisende ord (små ændringer, samme længde). **Foreslå kun** ændringer af trin, gæt, scener eller vinkel, og saml dem til brugeren med en anbefaling. Ingen nye emner.

**Skriv** resultatet kort i `docs/eftersyn-omstridt-2027-01.md`: hvad der er tjekket, hvad der er rettet (før, efter og kilde), hvad der ikke kunne tjekkes, og forslagene. Nye fælder skrives i den rigtige fil i `docs/erfaringer/`. Linjerne i plan-fable.md bliver stående med en note om eftersynet.

**Andre sessioner kører samtidig:** Volt PR 4 (den retter også i `js/data/hvorfor.js` og `js/data/ordbog.js`, så ret kun linjerne i dine egne kort) og filmen over Olympus Mons. Bliver det for stort (ca. 250.000 tokens), så merge det færdige, og skriv en prompt til resten.

**Færdig:** `node tests/koer-alle.mjs --ændret`, `/faerdig`, PR og merge.
