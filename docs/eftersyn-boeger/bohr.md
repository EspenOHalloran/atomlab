# Eftersyn: Bohrs bog, "Det umulige atom"

*Lavet 24. december 2026 kl. 20.51-20.57 UTC af Opus (effort xhigh) efter opgave 4 i [prompt-ti-minutter.md](../prompt-ti-minutter.md). Læst på `origin/main` ved `a9466ef0`. Intet i programmet er rettet, og ingen test er kørt. Fundene i koden er læst i koden og ikke set på en skærm.*

**Status 25. december 2026: Alle 14 fund er tjekket igen og rettet.** Ingen venter. Status står under hvert fund.

**Gennemgået:** alle tekster i `js/data/opdagelser/bohr.js` og `js/data/forloeb/bohr.js`, tallene i `js/data/bell.js`, tegningerne i `js/bog/bohr*.js` (undtagen de første 60 linjer af `bohr-sedler.js`) og fotoet af Bohr og Einstein.
**Mangler:** bogen set på en rigtig skærm. De påstande, der ikke er slået op igen, står til sidst.

**Kort:** Ingen forkerte årstal eller tal fundet. Én fejl i koden, næsten alle rammer (nr. 1), én upræcis hovedpåstand (nr. 2) og to steder, hvor svaret røbes for tidligt (nr. 3 og 4). Resten er små ting.

## Fund, det værste først

### 1. Et tryk på kassen (1930) gør ikke noget, når man har set 1927
- **Hvor:** `js/bog/bohr-ven.js:167`, `:190`, `:196` og `:203`.
- **Hvad der sker:** `visTanke` skriver `tegning.dataset.tanke = id` på selve tegningens boks, og `vis()` (linje 134-151) fjerner det ikke igen. Når man bagefter trykker på tegningen af kassen, finder `closest('button, [data-tanke]')` boksen, og klikket går til `visTanke`, som stopper, fordi året ikke er 1927. `gør()` bliver aldrig kaldt. Det samme gælder kuverten, hvis man går tilbage til 1920.
- **Hvorfor det betyder noget:** 1927 ligger lige før 1930, så næsten alle rammer det. Markøren viser, at tegningen kan trykkes på (`style.css:2455`). Man sidder ikke fast, for knappen "Slip lyset ud" virker.
- **Forslag:** `delete tegning.dataset.tanke;` i `vis()`, dér hvor `className` sættes (linje 147). Og et tjek i `tests/opdagelser.mjs`: 1927, en tanke, 1930, tryk på tegningen, `gjort` indeholder 1930.
- **Status 25. december 2026:** Rettet i `vis()` med et tjek i `tests/opdagelser.mjs`.

### 2. "Rigtig hydrogen giver fire streger" er kun rigtigt for det lys, vi kan se
- **Hvor:** `js/data/forloeb/bohr.js:29` (kernesætningen), `:60` ("kun fire streger") og `:68` ("præcis de fire streger").
- **Hvad der er galt:** Hydrogen har mange flere streger. De fire er dem, øjet kan se. I samme serie kommer den næste ved 397 nm (hop fra ring 7 til 2), og serien fortsætter ned til ca. 365 nm. "Ærligt talt" (`js/data/opdagelser/bohr.js:446-458`) siger det heller ikke. Kun laboratoriet nævner, at hop til ring 1 ikke kan ses (`:482`).
- **Kilde:** Wikipedia, "Balmer series" (uddrag i et søgeresultat), og bogens egen formel: `hopLys(7, 2)` giver 397,0 nm.
- **Forslag:** Kernesætningen: "Rigtig hydrogen giver fire streger, vi kan se." Trin 2: "Ikke en regnbue, kun fire streger, vi kan se." Og et punkt i "Ærligt talt": "Hydrogen har flere streger end de fire, men dem kan øjet ikke se. De passer også med Bohrs regel."
- **Status 25. december 2026:** Rettet (kernesætningen, trin 2, trin 3's spørgsmål og "Ærligt talt"). Ét ord er ændret i forhold til forslaget: *næsten* alle de andre er usynlige, for stregerne ved 397 og 389 nm kan lige anes med det blotte øje.

### 3. Introduktionen giver svaret på turens første gæt
- **Hvor:** `js/data/opdagelser/bohr.js:37` og `js/data/forloeb/bohr.js:46-49`.
- **Hvad der står:** Introduktionen siger: "Efter alle kendte regler burde sådan et atom falde sammen med det samme." Lige efter spørger trin 1: "Hvad burde der så ske?", og det rigtige svar er "Den falder ind i kernen".
- **Forslag:** Lad introduktionen holde på det: "Men der er et problem: Efter alle kendte regler burde sådan et atom slet ikke kunne findes. Bohr kan ikke lade det ligge." Det passer også med titlen.
- **Status 25. december 2026:** Rettet som foreslået, også i drejebogen.

### 4. Gådens forord udelukker hydrogen, før man er begyndt
- **Hvor:** `js/data/opdagelser/bohr.js:129`.
- **Hvad der står:** Pickering mener, at stregerne "også kommer fra hydrogen. I 1913 er Niels Bohr ikke enig." Så ved man, at hydrogen er forkert, og første del bliver en bekræftelse.
- **Forslag:** Slut med: "I 1913 regner Niels Bohr efter."
- **Status 25. december 2026:** Rettet som foreslået, også i drejebogen.

### 5. "Venner hele livet", men de mødtes først i 1920
- **Hvor:** `js/data/opdagelser/bohr.js:181` mod `:189`.
- **Hvad der er galt:** Det første årstal på samme opslag siger, at de mødes for første gang i 1920. Da var Bohr 34 og Einstein 41.
- **Kilde:** Indledningen til Einsteins samlede papirer: de mødtes første gang sidst i april 1920 (uddrag i et søgeresultat).
- **Forslag:** "De var venner resten af livet, og de blev aldrig enige."
- **Status 25. december 2026:** Rettet som foreslået, også i faktafilen. Mødet i Berlin sidst i april 1920 er slået op igen (indledningerne til bd. 9 og 10 af Einsteins samlede papirer, søgeresultat).

### 6. Hafnium: Bohr var ikke den eneste, der ventede et metal som zirkonium
- **Hvor:** `js/data/forloeb/bohr.js:34` og `js/data/opdagelser/bohr.js:423`.
- **Hvad der er galt:** Det, der står, er rigtigt, men det lyder, som om kun Bohrs ringe pegede på det. Nogle kemikere ventede også, at nr. 72 ikke var en sjælden jordart, og C.R. Bury skrev om det i 1921.
- **Kilde:** Eric Scerri i Royal Society of Chemistrys podcast om hafnium og Henry Rzepas blog, Imperial College (begge kun uddrag i et søgeresultat). Slå Burys artikel op, før navnet bruges.
- **Forslag:** Én sætning i `:423`: "Nogle kemikere havde også gættet på det."
- **Status 25. december 2026:** Rettet som foreslået. Burys ord fra 1921, "would resemble zirconium", er fundet i to kilder (encyclopedia.com og Henry Rzepas blog, søgeresultater). Selve artiklen er ikke læst, så navnet står ikke i bogen.

### 7. En sætning om, hvem der fik ret, kan læses på to måder
- **Hvor:** `js/data/opdagelser/bohr.js:406`.
- **Hvad der står:** "Men de viser heller ikke, at der intet ligger bag, som Bohr mente." Det kan læses, som om Bohr mente, at der lå noget bag.
- **Forslag:** "Men de viser heller ikke, at Bohr havde ret i, at der intet ligger bag." Den form bruges allerede i `:306`.
- **Status 25. december 2026:** Rettet som foreslået, også i drejebogen.

### 8. En svær sætning om de 8 pladser
- **Hvor:** `js/data/opdagelser/bohr.js:375`.
- **Hvad der står:** "Blandt de lette grundstoffer kommer et, der ligner, igen efter 8 pladser."
- **Forslag:** "Går man 8 pladser frem blandt de lette grundstoffer, kommer der et, der ligner." Skriv også "lige så mange" i stedet for "lige mange", som kan forveksles med lige tal.
- **Status 25. december 2026:** Rettet. "Lige mange" er blevet til "det samme antal".

### 9. "Electrodynamics" er oversat til "elektricitet"
- **Hvor:** `js/data/opdagelser/bohr.js:347`.
- **Hvad der er galt:** Ordet dækker også magnetisme og lys, og det er netop reglerne for lys, Bohr bryder med.
- **Forslag:** "de almindelige idéer om elektricitet og lys".
- **Status 25. december 2026:** Rettet som foreslået, også i drejebogen.

### 10. Det samme svar gives flere gange
- **Hvor:** At ingen af dem fik ret i det hele, står i `js/data/opdagelser/bohr.js:301-308` og igen i `:406`. At Einstein mente, der lå noget bag, står i `:222`, `:232`, `:243` og `:288`.
- **Vurdering:** Det første er en rimelig opsamling. Den anden kan kortes i `:232`, der kommer lige efter 1935. Kommentaren i `:383-384` siger, at hafnium ikke står i "Om Bohr", men det gør det (`:422`), så den skal rettes.
- **Status 25. december 2026:** Rettet: Sætningen i "Og du?" er kortet, og kommentaren om hafnium passer nu. Opsamlingen efter 1935 står, som eftersynet anbefalede.

### 11. Lyset kan fryse fast i "Svarsedlerne"
- **Hvor:** `js/bog/bohr-sedler.js`, `glid()` og `betyder()` (linje 324).
- **Hvad der sker:** Når de 400 par er sendt, toner strålen ud på ca. et sekund, men kun mens `del` er 2. Trykker man på "Hvad betyder det?" inden da, bliver `del` 3, og strålen og de sidste lyspartikler står stille i billedet, til man går videre.
- **Vurdering:** Lille og kun for den hurtige. Teksten er rigtig.
- **Forslag:** Lad udtoningen køre, når `del` er 2 eller 3, eller sæt strålen til 0 og skjul lyspartiklerne i `betyder()`.
- **Status 25. december 2026:** Rettet: Strålen toner ud, også når man går hurtigt videre, og "Prøv sedlerne igen" slukker den. Et tjek i `tests/opdagelser.mjs`.

### 12. Kan lyset fra elektronen ses? (brugerens spørgsmål, go 24. december 2026)
- **Hvor:** turens første spørgsmål (`js/data/forloeb/bohr.js`, trinet med "Hvad burde der så ske?", linje 46-52).
- **Hvad:** Brugeren spurgte: "Hvad er det for noget lys elektronen udsender? Kan jeg se det med det blåtte øje?" Svaret står kun i "Om Bohr" (`js/data/opdagelser/bohr.js:447`).
- **Rettelse, sagt ja til:** en kort linje i trinet, fx "Kun noget af lyset kan ses. Resten er usynligt for øjet." Den må ikke røbe svaret på gættet, så sæt den i `så` eller `mere`. Tjek, at den passer på lave skærme.
- **Status 25. december 2026:** Rettet. Den står under "Kan man se lyset?" i trin 1, som først kommer efter gættet. Den er målt på syv skærme. Sætningen om, at atomet ville være væk, før lyset nåede en halv centimeter, er flyttet til "Ærligt talt", ellers rullede linjen på en telefon på langs.

### 13. "Men du er her endnu!" er ikke til at forstå (brugerens spørgsmål, 24. december 2026)
- **Hvor:** `js/data/forloeb/bohr.js:49`, svaret efter faldet.
- **Hvad:** Brugeren spurgte, hvad det betyder. Mellemleddet mangler: Du er lavet af atomer, så hvis de faldt sammen, fandtes du ikke.
- **Rettelse, sagt ja til (24. december 2026, "Tag begge tekster med"):** "Den faldt helt ind, og lyset gled gennem alle farver. Efter reglerne burde alle atomer falde sammen sådan. Men du er lavet af atomer, og du er her endnu. Så noget i reglerne må være forkert!" Tjek pladsen på lave skærme.
- **Status 25. december 2026:** Rettet med den tekst, brugeren sagde ja til.

### 14. "Hvad er det for et rør?" må gerne uddybes lidt (brugerens ønske, 24. december 2026)
- **Hvor:** `js/data/forloeb/bohr.js`, trinet `roer`, `mere`. Brugeren: "jeg synes dette er fint, men måske kan det uddybes lidt".
- **Rettelse, sagt ja til (24. december 2026, "Tag begge tekster med"), men skal faktatjekkes, før den kommer med:** "Det er et lukket glasrør med en lille smule hydrogen i, næsten som i et neonskilt. Når der er strøm på, farer løse elektroner gennem røret og støder ind i hydrogenatomerne. Stødet giver atomets elektron ekstra energi, og den energi kommer ud igen som lys. Du kan se flere rør i Lys og farver."
- **Pas på:** Sig ikke, at elektronen hopper mellem ringe. Det er svaret på næste trins gæt. Tjek pladsen på lave skærme.
- **Status 25. december 2026:** Rettet med den tekst, brugeren sagde ja til. Faktatjekket: Elektronerne slår også hydrogenets molekyler i stykker til atomer (chemguide.co.uk og University of California, Santa Barbara, søgeresultater). Teksten siger ikke, at elektronen hopper.

## Tjekket, og det holdt
- **Citaterne fra 1913** (s. 4, 7 og 10) står ord for ord i den maskinlæste tekst fra archive.org. Det er samme skanning, som faktafilen bruger, for Project Gutenberg og to universiteters kopier var lukket. Bohr skriver også selv, at forskellen til det målte tal er inden for målingernes usikkerhed (turens "ca. 6 %").
- **Regnestykkerne** er kørt igen: hydrogens fire streger (656,3, 486,1, 434,0 og 410,2 nm), stjernens fem, hvilke atomer der passer i gåden (3, 0 og 5 streger), farverne under faldet (rødt ved ca. 6,2 og violet ved ca. 4,1 Bohr-radier), og at Bohr ramte grundstof 1-6 og ingen af 7-11.
- **Bells spil:** 1 ud af 3 er det laveste for en seddel, og 60° giver 1 ud af 4. Teksterne siger ikke, at nogen vandt, og de siger, at computeren trækker svarene.
- **Mødet i Berlin og brevet 2. maj 1920:** Einsteins samlede papirer og American Institute of Physics (uddrag).
- **Einsteins forslag til Nobelprisen:** Heisenberg som nr. 1 og Schrödinger som nr. 2 i indstillingen for 1932 (nobelprize.org, uddrag).
- **Hafnium:** Foredraget 11. december 1922, *Nature* 20. januar 1923 og Urbains fejl (Niels Bohr Institutet og *Nature*, uddrag).
- **Evans 1913:** Fowlers svar i *Nature* bekræfter forsøget med helium uden synligt hydrogen (uddrag). Fowler var ikke helt overbevist, og det kan nævnes, men behøver det ikke.
- **Ordet København fra 1955:** Kilderne siger "apparently" og "probably" (uddrag). "Så vidt vi ved" foran ville være mere præcist i `:440`. *(Rettet 25. december 2026.)*
- **Fotoet:** Bohr sidder til venstre og Einstein til højre med armen bag hovedet, som teksten siger.
- **Fleming og Pickering:** Logbogen 29. oktober 1896, og at Pickering først skrev, at stregerne ikke passede med hydrogen, og bagefter gav dem til hydrogen (American Institute of Physics og arXiv 2402.14734, uddrag).
- **Fastlåste tilstande:** Ingen fundet i turen, laboratoriet, gåden, spillet eller "Ringene". Nr. 1 og 11 spærrer ikke for vejen videre.

## Ikke slået op igen
- Kassen fra 1930 og Ehrenfests brev (kun Bohrs og Howards udlægning i faktafilen).
- Sporvognen: Et uddrag bekræfter, at de kørte for langt og tilbage igen. Slutningen om, hvad folk tænkte, og samtalen i 1961 blev ikke bekræftet.
- Neon i Nobelforedraget fra 1922 og skemaet s. 497 (kun regnet efter mod faktafilen).
