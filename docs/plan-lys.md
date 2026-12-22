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
| **4. "Elektronens trin" og eftersyn** | "Hvorfor?"-kortet med trappen (`js/kvante/trappe.js`, kun hydrogen), resten af links begge veje, "For nørder", ydelse og wow-runde (Opus xhigh i stedet for Fable) | det samme, `js/data/hvorfor.js` |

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

## Prompt til PR 4
> Spor Lys og farver, PR 4 "Elektronens trin og eftersyn". Navngiv chatten "Lys og farver · PR 4: Elektronens trin". Læs: docs/lige-nu/lys.md, docs/plan-lys.md, docs/kode/lys.md, docs/drejebog-lys.md afsnit 6 og 7, afsnittet om `js/kvante/trappe.js` i docs/kode/kvante-2.md (find det med `grep`), fælderne i docs/erfaringer/fakta-faelder/straom-lys-ild-venus.md (de første 17 linjer), docs/retning.md og docs/stilguide.md (kun A, B14, B16 og B18). I koden: js/lys.js, js/data/lys.js og js/kvante/trappe.js, og kun `grep` i js/lys/bord.js. Opus, xhigh (i stedet for Fable). Du ejer js/lys.js, js/lys/, js/data/lys.js, #lys i index.html og style.css og tests/lys.mjs. Ret kun i js/kvante/trappe.js, hvis det er nødvendigt, og kør så også testene for Kvantefysik.
> Byg i denne rækkefølge, og push efter hver:
> 1. **"Elektronens trin":** Kortet "Hvorfor har hvert grundstof sine egne streger?" (`lysHvorfor` i `KORT`) får en knap "Se det ske". Røret med hydrogen stilles frem, man trykker på en af de fire streger, og kameraet dykker ind til ét atom tegnet som en trappe (`lavTrappe()`). Elektronen løftes og falder til trin 2, og et glimt i stregens farve lander på stregen på væggen. Kun hydrogen. Linket til Atomets toner bliver.
> 2. **Links begge veje** (drejebogens afsnit 7): Tjek med `grep`, hvilke der mangler. Rubidium og cæsium i Det periodiske system kan pege på delen ("fundet med lys").
> 3. **Eftersynet:** Se hele delen igennem mod tjekliste D og E: panelets budget, "Vil du vide mere?" og "Ærligt talt" (den er blevet lang), én opfordring ad gangen (A1), alle fem størrelser, og ydelsen med neon, Solens lys og en udfordring i gang. Skal en af turens tre veje i slutkortet pege på udfordringerne eller Stjerneovnen (valg 8)? Giv en anbefaling.
> 4. **Wow-runden** med billeder før og efter (`node tests/vaerktoejer/lys.mjs`, start selv en server på port 8765).
> Faktatjek før teksterne skrives færdige, `--ændret`, dokumenterne, en linje i docs/plan-fable.md under "Kan tjekkes af Fable senere", prøven i docs/ikke-afproevet.md, PR og merge. Derefter er delen hel: Skriv i sporets fil, at Strøm og magneter ([drejebog-strom.md](drejebog-strom.md)) er det næste, og at det venter på et go.
