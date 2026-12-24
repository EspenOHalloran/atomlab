# Prompt: Introturens lyde og musik

*Skrevet 24. december 2026 af orkestrator (37). **Model: Opus. Effort: xhigh.** Spor: Forløb. Ny gren: `claude/introtur-lyd` fra `origin/main`.*

**Brugerens ord:** "jeg tror generelt vi skal arbejde lidt med lydene i atomlab. de er lidt fesne. […] i introen bliver det tydeligt, eksempelvis når molekyler støder sammen, at det er fesent. i øvrigt, kan man lægge noget symfonisk musik på introen, noget uden rettigheder?" og, da de blev spurgt om introturen: **"Start lyde og musik"**. Musikken gælder kun introturen. Resten af AtomLab har stadig ingen baggrundsmusik.

## Prompt (kopiér)
> Navngiv chatten "Forløb · Introturen: lyde og musik". Læs `docs/prompt-introtur-lyd.md`, `docs/kode/introtur.md`, `js/lyd.js`, `js/introtur.js` og `js/data/introtur.js`. Lav først lytteprøven, send den til orkestratoren, og **vent på brugerens valg. Merg intet i programmet, før brugeren har hørt det og sagt ja.**

## Trin 1: Lytteprøven (stop bagefter)
1. **Find musikken.** Musopens optagelser med symfoniorkester på archive.org: `musopen-dvd-in-lossless-flac-format` og `MusopenCollectionAsFlac` (begge mærket Public Domain Mark 1.0, set 24. december 2026). Der er bl.a. Brahms' 1. symfoni (1. sats begynder med pauker, 4. sats har det store tema), Beethovens Eroica og Coriolan, Griegs "Morgenstemning" (kan passe til solopgangen) og Borodins "I Centralasiens stepper". Holsts "Planeterne" er foreslået til brugeren, men er ikke i listen over filerne i det første sæt. Er den ikke at finde frit, så sig det.
   - **Begge dele skal være fri:** værket (komponisten død for mere end 70 år siden) og selve indspilningen. Notér kilde, orkester, licens og adresse for hver fil. Er det uklart, så brug den ikke.
   - Er en side lukket, så gå ikke uden om det. Archive.org og Wikimedia Commons er åbne (Commons siger fra ved mange kald i træk).
2. **Lav tre bud** på musik til hele turen (`HEL`, ca. 2½ minut): klippet, så det passer til scenerne (stille ved flammen, kraft ved supernovaen, ro ved Enceladus, løft ved solopgangen). Klip på steder, hvor musikken selv kan bære det, og ton over.
3. **Lav introturens lyde om:** sammenstødet i Stjernen (de tre heliumkerner, `lyd.fusion` i `js/fusion.js`; det er nok det, brugeren kalder "molekyler støder sammen"), supernovaen (`lyd.opbygning`, `lyd.eksplosion`), flammen, der tændes, og det, scenerne ellers mangler. I dag er lydene enkle toner og støj uden rumklang, og flere brag ligger på 18-130 Hz, som små højttalere næsten ikke kan spille. Brug rumklang, flere lag, et tydeligt anslag og mellemtoner (ca. 150-800 Hz). Lyd i det tomme rum er filmlyd: Det skal siges ærligt ét sted, fx på startkortet eller i drejebogen.
4. **Så brugeren kan høre det:** Lav lydene færdige som filer (OfflineAudioContext eller ffmpeg), og læg dem på en privat side (artefakt) med afspillere: de gamle og de nye lyde hver for sig og hele turens lyd med hvert af de tre bud. Skriv, hvornår hver scene kommer. Skriv ærligt, at du ikke selv kan høre dem, og hvad du har målt (lydstyrke, frekvenser, forvrængning).
5. Push grenen, og send linket, dit bedste bud og grunden til orkestratoren. **Stop, og vent.**

## Trin 2: Ind i turen (efter brugerens ja)
- **Musikken følger turen, ikke omvendt:** Ventetiden mellem scenerne skifter fra pc til pc. Del musikken i stykker, der kan holdes eller tones over, så supernovaen rammer musikkens højdepunkt, også når der ventes. "Næste", pause (mellemrum), stop, slutkortet og den korte udgave (`KORT`) skal også virke.
- **Lydknappen** på startkortet og AtomLabs lydvalg styrer det hele. Musikken begynder først efter tryk på Start, og alt stopper, når turen forlades, også midt i et skift.
- **Filen** hentes kun med turen, forsinker ikke starten, og turen kører uden den, hvis den ikke kan hentes. Et format, som også Safari på iPad kan, og højst ca. 3 MB i alt. Læg en kildefil ved siden af (som `billeder/solsystem/KILDER.md`), og kreditér orkestret i "Om AtomLab".
- **De andre dele** lyder som før: Lav introturens lyde for sig selv, og ret ikke de fælles lyde i `js/lyd.js`, som resten bruger. Vil brugeren have dem i resten, er det en ny opgave.
- **Tests:** højst fem tjek i `tests/introtur.mjs` (musikken starter efter Start, lyden slukket giver stilhed, pause, stop rydder op, en manglende fil stopper ikke turen). Kør `--ændret`, `/faerdig`, PR og merge.
- Opdatér `docs/kode/introtur.md`, drejebogens "Ingen musik" og sporets fil.

## Rør ikke
- `js/bog/intro-hylde.js` (hylden får måske sin egen rettelse efter [målingen](maalinger/introtur-iris-xe-2026-12-24.md)) og Bohrs bog (`js/bog/bohr*.js`, `js/data/*/bohr.js`).
- Byg ikke stregkoden, gåderne eller carbonatomet ([prompt-introtur-6.md](prompt-introtur-6.md)). Lav dog lyden, så nye scener kan sættes ind.
