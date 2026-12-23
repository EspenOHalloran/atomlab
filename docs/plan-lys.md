# Plan: Lys og farver (spor Lys og farver)

*Skrevet 22. december 2026 efter jeres go samme dag ("Byg løs. Vi må teste senere. Start evt på lys og magnetisme …"). Drejebogen er [drejebog-lys.md](drejebog-lys.md) (besvaret 14. november 2026), fakta står i [fakta-strom-og-lys.md](fakta-strom-og-lys.md) afsnit 7 og 9, og status i [lige-nu/lys.md](lige-nu/lys.md). Delen har status "prøve".*

**Kernesætningen:** "Hvert grundstof sender sine egne farver ud, som en stregkode. Derfor kan vi se, hvad Solen er lavet af, uden at rejse derhen."
**Det første wow:** Lampens hvide lys folder sig ud som en vifte af farver i det mørke rum, og så bliver hele den gule flamme til én smal streg.

## PR'erne (én pr. session)
| PR | Indhold | Ejer |
|---|---|---|
| **1. Bordet og turens trin 1-3** (✓ 22. december 2026) | Den nye del i Elektricitet, scenen (bordet, brænderen, skålene, lampen, røret, sprækken, prismet, viften og væggen), turen "Flammens stregkode" med tre trin og et lille laboratorium (lampen, flammen med tre salte og røret med hydrogen) | `js/lys.js`, `js/lys/`, `js/data/lys.js`, `js/data/forloeb/lys.js`, `#lys` i `index.html` og `style.css`, `tests/lys.mjs` |
| **2. Solens kant** (✓ 22. december 2026) | Trin 4 (solformørkelsen 1868, stregkoderne lægges oven på Solens linjer, luppen ved den gule linje, helium) og ny opsamling, så turen får hele kernesætningen. Links fra Solen, Formørkelser og Det periodiske system (helium) | det samme og `js/lys/solkant.js` |
| **3a. Laboratoriet** (✓ 22. december 2026) | Helium og neon i røret, fyrværkeriets salte med brede bånd, "Sammenlign" og raketten | det samme, `js/lys/striber.js` og `js/lys/fyrvaerkeri.js` |
| **3b. De mørke linjer** (✓ 22. december 2026) | Lampen bag flammen, Solens lys med et spejl, "Sammenlign" med de mørke streger og det fjerde spørgsmål | `js/lys.js`, `js/lys/`, `js/data/lys.js` |
| **3c. Udfordringerne** (✓ 22. december 2026) | Det blandede salt, den lilla flamme og natrium i sollyset (delt fra 3b, fordi sessionen blev for stor) | det samme |
| **4a. "Elektronens trin"** (✓ 22. december 2026) | Kortet dykker ind i røret med hydrogen til ét atom med trappen, og hvert fald tænder sin streg på væggen. Neon og kobber i Det periodiske system peger på delen | det samme, `js/lys/trin.js` og `js/data/grundstoflag.js` |
| **4b. Eftersyn** (✓ 23. december 2026) | "Vil du vide mere?" og "Ærligt talt" viser kun det, der står foran sprækken. Slutkortet fører til en udfordring, vejen til Atomets toner ligger i feltet i scenen, Værkstedet har "Dets lys", og alle fem størrelser og ydelsen er set efter (Opus xhigh i stedet for Fable) | det samme og én række i `js/vaerksted.js` |
| **4c. Wow-runden** | Et større atom og en sværm af atomer i dykket i "Elektronens trin" (delt fra 4b, fordi sessionen blev for stor) | det samme |

Strøm og magneter ([drejebog-strom.md](drejebog-strom.md)) kommer bagefter i sit eget spor.

## Valgt af sessionen (kan ændres af jer)
1. **Ét gæt i PR 1** (trin 2: Hvad bliver det gule lys til?). Trin 1 og 3 fortæller, efter "Færre gæt". Trin 4 (PR 2) får turens andet gæt. Drejebogens "En gul plet" er lavet om til "Et bredt, gult bånd", så præcis ét svar er rigtigt.
2. **Turen er hel uden trin 4:** Opsamlingen siger, at stregkoderne også bruges på Solen og stjernerne, men helium nævnes ikke, så overraskelsen er gemt til PR 2. Intet på skærmen lover mere.
3. **Lampen viser regnbuen først** i trin 2 (den folder sig ud af sig selv), og så trækker man flammen hen foran sprækken.
4. **Væggen har en jævn skala fra 380 til 780 nm** med violet til venstre og rødt til højre. Viften er spredt langt mere, end et rigtigt prisme gør. Begge dele står i "Ærligt talt".
5. **Stregkoderne samles på en tavle øverst til venstre,** under hinanden og med samme skala, så de kan sammenlignes (og lægges på Solens linjer i PR 2).
6. **Kaliums stregkode er med i laboratoriet, men ikke i turen:** Den stærkeste linje ligger lige ved kanten af det, øjet kan se.
7. **PR 2: Linkene fra Solen og Formørkelser står under "Gå videre"** og ikke som et nyt spørgsmål, for begge sider har allerede fem spørgsmål (Retningen siger højst fire).
8. **PR 2: Ingen ny vej ud fra turen.** Slutkortet har fire knapper (tre veje og "Næste tur"). "Se Solen lave helium" (Stjerneovnen) kan bytte plads med en af dem i PR 4.
9. **PR 2: Solens fem streger er hydrogens fire og den gule.** Astronomerne i 1868 så forskellige antal, og det står i "Ærligt talt".

10. **PR 3a: Stofferne er foldet ind i "Alle salte og gasser"** i venstre panel, og de vælges ellers i scenen. Så er der fire valg og en fold (og plads til Solen i PR 3b).
11. **PR 3a: Tavlen viser de fire seneste stregkoder.** Resten findes med ‹ og › i "Sammenlign". Den øverste er altid det, der lyser nu, og det forrige rykker selv ned.
12. **PR 3a: En raket i flammens farve** springer over bordet, første gang man finder et af fyrværkeriets salte (wow-øjeblikket i laboratoriet).
13. **PR 3a: Lampen kan også sammenlignes,** så man ser alle farver over et grundstofs få.
**Valgt af orkestratoren 2026-12-22 (PR 3b), kan ændres af jer:**

14. **Lampen stiller sig selv bag flammen,** når man trækker eller trykker på den, mens natrium, lithium eller kalium brænder foran sprækken. "Lampen" i venstre panel giver altid lampen alene. Fyrværkeriets salte giver ingen mørk streg her, så dér kommer lampen frem alene.
15. **Regnbuen kommer først, og så brænder den mørke streg sig ind** (wow-øjeblikket). Et mærke på væggen siger, hvad der mangler. Kun de linjer, der begynder på atomets laveste trin, bliver mørke, så lithiums orange streg gør ikke.
16. **Solens lys kommer som en stråle ned til et lille spejl.** Panelet siger "find to af grundstofferne" og ikke hvilke, så den tredje udfordring i PR 3c ikke er røbet.
17. **Helium og Solen i "Sammenlign":** "Helium passer ikke her. Dets streger lyser ved Solens kant", så ingen tror, at Solen er uden helium.

**Valgt af orkestratoren 2026-12-22 (PR 3c), kan ændres af jer:**

18. **Udfordringerne foregår i "Sammenlign",** som åbner af sig selv: spørgsmålet over stregkoderne og tre svar under dem. Så er der én boks øverst og ikke to, også på telefonen. De startes fra folden "Udfordringer" i venstre panel.
19. **Det ukendte salt er rubidium** og ikke kalium, for kalium står allerede på bordet. Rubidium og cæsium findes kun som kort, man bladrer i med ‹ og ›.
20. **Man må gætte med det samme.** Et forkert svar siger, hvad der ikke passer. Et rigtigt svar viser altid beviset på væggen og i "Sammenlign", før kortet med "✓" kommer.
21. **En raket i grundstoffets farve** springer, når svaret er rigtigt (den samme som ved fyrværkeriets salte).
22. **"✓" ved de klarede udfordringer gemmes ikke.** De ryddes af "Forfra", når turen startes, og når man forlader delen, ligesom stregkoderne.

**Valgt af orkestratoren 2026-12-22 (PR 4a), kan ændres af jer:**

23. **Linket til Atomets toner er flyttet fra kortet** til "Elektronens trin" selv: "Hvorfor er der trin? ›" i højre panel og i kortet med "✓". Kortet har kun plads til ét link, og spørgsmålet melder sig først, når man har set trappen. **PR 4b:** Knappen er flyttet fra højre panel ned i feltet i scenen og kommer frem, når det første fald er landet, så den kan ses i alle størrelser.
24. **Man vælger stregen med fire knapper i scenen eller på selve væggen.** Violet og blå står for tæt på væggen til en finger på en telefon.
25. **Prismet og resten af bordet er væk inde ved atomet,** så man kan se glimtet flyve fra atomet til sin streg. "Ærligt talt" siger det.
26. **De fire streger er svage, til deres glimt lander.** Så samler man dem selv, og efter den fjerde kommer kortet "Fire fald, fire farver ✓".
27. **Elektronen falder til sidst helt ned til trin 1,** og navnet ved atomet siger "Ned til trin 1: lys, øjet ikke kan se". Faldet tegnes som en grå, stiplet ring, som i Atomets toner.

**Valgt af orkestratoren 2026-12-22 (PR 4b), kan ændres af jer:**

28. **"Vil du vide mere?" og "Ærligt talt" viser kun det, der hører til det, der står foran sprækken nu.** Skalaen og stregernes bredde er altid med. Solens kant står ved helium, og det blandede salt røber ikke svaret.
29. **Slutkortet får vejen "Prøv en udfordring: Det blandede salt ›"** i stedet for "Hvordan fandt man ud af det?" (orkestratorens svar A). Spørgsmålet bliver i højre panel og får linket "Se Solen lave helium ›" til Stjerneovnen. "Leg med stregkoderne" er stadig den fyldte, og kortet har højst tre veje ud over "Næste tur".

**Valgt af orkestratoren 2026-12-23 (PR 4b, del 2), kan ændres af jer:**

30. **"Dets lys" i Værkstedet:** I fanen Fakta er rækken "Ved stuetemperatur" byttet ud med "Dets lys: Find dets stregkode ›" for hydrogen, helium, lithium, natrium og kalium. Tilstanden står stadig øverst på kortet, så panelet er ikke blevet højere.
31. **Intet link for rubidium og cæsium:** De står ikke på bordet, og et link fra rubidium ville røbe svaret på "Den lilla flamme".
32. **Udfordringen fra slutkortet åbner selv folden "Udfordringer",** så man kan se, hvor de andre to bor.

## Prompt til PR 4c, wow-runden
> Spor Lys og farver, PR 4c "Wow-runden på Elektronens trin". Navngiv chatten "Lys og farver · PR 4c: Wow-runden". Ny gren fra main. Opus, xhigh (i stedet for Fable). Læs: docs/lige-nu/lys.md, i docs/plan-lys.md valg 23-32 og denne prompt, i docs/kode/lys.md punkterne om "Elektronens trin", og docs/stilguide.md kun B15-B18. Læs i koden kun `js/lys/trin.js`, afsnittet "Elektronens trin" i `js/lys.js` og `lavTrappe` i `js/kvante/trappe.js` (kan skaleres udefra, ret den ikke). Du ejer js/lys.js, js/lys/, js/data/lys.js, #lys i index.html og style.css og tests/lys.mjs.
> 1. **Atomet større i det høje billede:** På tabletten på langs fylder atomet kun ca. 60 af scenens 430 px, og der er ca. 150 px tomt gulv over feltet. Gør atomet ca. halvanden gang større (`stil(ved)` i js/lys/trin.js, og ret `kanter()` og `punkt()` med). Navnene må ikke ramme hinanden (testen "trinene, telefon på højkant" og B18).
> 2. **Dykket:** Lad en sværm af små, lyserøde atomer suse forbi kameraet, når man kommer ind i røret (færre på touch, ingen med `ROLIG`). Det passer med teksten "så mange atomer". Brug `dt`, ikke `performance.now()`.
> 3. **Billeder før og efter** med tests/vaerktoejer/lys.mjs (`trin-op` og `trin-kort`, tablet og telefon-hoej, ca. et minut pr. billede). `trin-glimt` og `trin-rød` tages, før kameraet er på plads, så trappen står bag panelet på dem. Det er ikke en fejl. Mål ydelsen før og efter (se "Ydelsen" i docs/kode/lys.md).
> Så `--ændret`, dokumenterne, nr. 37 i docs/ikke-afproevet.md, PR og merge. Derefter er delen hel: Skriv en prompt til PR 1 i Strøm og magneter ([drejebog-strom.md](drejebog-strom.md)) i docs/lige-nu/lys.md. Brugeren har givet go til den 22. december 2026, men start den ikke selv.
