# Prompt: Newton N3b, turens trin 4 "To ure"

*Skrevet 22. december 2026 efter N3 trin 3 (spor Videnskabsfolkene). N3 blev delt i to, fordi samtalen nåede grænsen på 250.000 tokens. Mellemstor opgave. Den gamle prompt til hele N3: [arkiv/prompt-newton-3.md](arkiv/prompt-newton-3.md).*

**Model og effort:** Opus, effort høj (xhigh, hvis prøven siger, at trinet er svært at forstå). **Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene eller PR 7 i [plan-faerre-gaet.md](plan-faerre-gaet.md).

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Newton N3b: To ure". Tjek først i `origin/main`, at trin 4 ikke er lavet (`git show origin/main:js/data/forloeb/newton.js | grep "id: '"`), og se i sporets fil, om svaret om de to gæt er ændret. Gren: `claude/newton-n3b`.
>
> Byg turens trin 4 "To ure" (trin-id `ure`) og kapitlet "To ure" i laboratoriet fra `docs/drejebog-newton.md` afsnit 5 (tabellen, svarene på gættet, "Hvorfor et minut og et sekund?" og "Scenen i hvert trin"). Ikke gåden (N4) eller siderne (N5).
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 5 og 15, `docs/kode/opdagelser-newton.md` (N2 og N3) og `docs/stilguide.md` med `grep` efter A10, B4, B13, B14 og B17. Læs hovedet af `js/bog/newton-ud.js` (mønstret: et trin i sin egen fil med `klods`) og de steder i `js/bog/newton.js`, hvor `s.trin === 'ud'` står. `js/bog/newton.js` skal ikke læses hel.
>
> Det, der skal laves:
> 1. **`js/bog/newton-ure.js`** efter samme mønster som `newton-ud.js` (`start`, `slut`, `vis`, `glid`, `tegn`, `færdig`, `visMig`, `tilstand`). To billeder **ved siden af hinanden i alle størrelser** (lærredet er kun 335 × 271 px på en lille telefon, så over hinanden bliver stregerne for korte, og to streger ved siden af hinanden er lettere at sammenligne). Venstre: tårnet, stenen og et ur på ét sekund. Højre: Månen på sin bane, den stiplede lige linje og et ur på ét minut. Begge er stille under gættet, og højre side har "?" i stedet for tallet (tjekliste D).
> 2. **"Slip begge"** (trinets knap): 3 sekunder, begge streger vokser som tiden i anden og stopper på samme længde. Så glider de sammen midt i scenen og passer. Mærket hele vejen: "Månens fald er tegnet meget for stort".
> 3. **Tallene som rene funktioner** i `js/data/opdagelser/newton.js`: stenens fald på 1 sekund (½ · 9,81 = 4,905 m) og Månens fald på 60 sekunder regnet ud fra *banen* (2π² · 384.400 km · t² / T², T = 27,32 døgn: 4,90 m), ikke ud fra tyngden, for så er det Newtons test. Begge vises som 4,9 m.
> 4. **`js/data/forloeb/newton.js`:** trin 4 med gættet (udgave A) som ren tekst for sig (som `GÆT_8`), og Så, `mereSpørg` og `mere` fra drejebogen. Læs opsamlingen igen, nu hvor alle fire trin er der.
> 5. **Laboratoriet:** "To ure" i `FRI.kapitler` med knappen "Slip begge". "Kast" er stadig standard. På en telefon på langs er der 195 px til højre: Tre kapitler giver måske en række mere, så mål det.
> 6. **Tests** (`tests/opdagelser.mjs`, find blokkene med `grep -n "Newton"`): tallet i Node (4,9 m begge steder), de to streger er lige lange, scenen står stille under gættet, ROLIG på 844×390 og lærredets plads (`'ud'` er sidste trin i de to løkker nu). Testen "tre trin med kapitel" skal sige fire, og turen har så to gæt.
>
> Afslut med `/faerdig`: N3b i `docs/kode/opdagelser-newton.md`, kryds i drejebogens afsnit 15, status i sporets fil og `docs/prompt-newton-4.md` (Månetesten). Commit, PR og merge.

## Husk
- Skriv **stenen**, aldrig kanonen. Ingen tekst nævner, hvad der sker ved 9-11 km/s (C3).
- Trinet er en pointe i tal og ikke et billede, der overrasker af sig selv (drejebogens afsnit 15). Wow'et er, at de to streger glider sammen og passer: Brug tid på det øjeblik (glimt, lyd, mærket "4,9 m = 4,9 m").
- `ord: ['tyngdekraft']` virker i trinets linje (ordet står i Ordbogen).
- `node tests/koer-alle.mjs --ændret` valgte næsten alle tests i N3, fordi `js/data/ordbog.js` var ændret. N3b rører den ikke, så der er kun få.
