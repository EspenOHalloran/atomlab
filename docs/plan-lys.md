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
| **3c. Udfordringerne** | Det blandede salt, den lilla flamme og natrium i sollyset (delt fra 3b, fordi sessionen blev for stor) | det samme |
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

## Prompt til PR 3c
> Spor Lys og farver, PR 3c "Udfordringerne". Navngiv chatten "Lys og farver · PR 3c: Udfordringerne". Læs: docs/lige-nu/lys.md, docs/plan-lys.md, docs/kode/lys.md, docs/drejebog-lys.md afsnit 5 og 8 (linjerne for lithium, rubidium og cæsium), fælderne i docs/erfaringer/fakta-faelder/straom-lys-ild-venus.md (de første 16 linjer), docs/retning.md og docs/stilguide.md (kun A og B16). I koden: js/lys.js og js/data/lys.js, og kun `grep` i js/lys/bord.js. Opus, høj. Du ejer js/lys.js, js/lys/, js/data/lys.js, #lys i index.html og style.css og tests/lys.mjs. Turen (js/data/forloeb/lys.js) ændres ikke.
> Byg de tre udfordringer (drejebogens afsnit 5), og push efter hver. Hver har ét spørgsmål, to eller tre svar, og svaret findes ved at gøre noget på bordet:
> 1. **Det blandede salt:** En skål med natrium og lithium blandet. Flammen er gul, fordi natrium skjuler lithium, men stregkoden viser begge (natriums ene og lithiums to). Hvilke to grundstoffer er der i? "Sammenlign" er værktøjet.
> 2. **Den lilla flamme:** Kalium, rubidium eller cæsium? Ét ukendt salt, og man sammenligner dets streger med tre kort. Linjerne står i drejebogens afsnit 8 (tjek dem mod NIST, og tjek flammens farve for rubidium og cæsium, før teksten skrives).
> 3. **Natrium i sollyset:** Hvilken af Solens fem mørke streger er natriums? Solens lys (`solen`), lampen bag flammen (`bagFlammen`) og "Sammenlign" findes. Panelet og mærkerne røber med vilje ikke svaret. Behold det.
> En øvelse slutter med "✓" midt i scenen og én fyldt vej videre (B16, `visFærdig` og `lukFærdig` fra js/forloeb.js, brugt i js/knaldgas.js). Venstre panel er fyldt (fire kilder og "Sammenlign"), så udfordringerne bor i en fold eller i scenen, og en ny ting på bordet skal kun være der, mens dens udfordring er i gang. Nulstil dem i "Forfra", ved turens start og i `stop`.
> Faktatjek før teksterne skrives færdige, wow-runde med billeder før og efter (`node tests/vaerktoejer/lys.mjs`, start selv en server på port 8765), `--ændret`, dokumenterne, prøven i docs/ikke-afproevet.md, PR og merge. Skriv prompten til PR 4 her.
