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
| **3b. De mørke linjer** | De mørke linjer (natriumflammen foran lampen, Solens lys) og de tre udfordringer | `js/lys.js`, `js/lys/`, `js/data/lys.js` |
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

## Prompt til PR 3b
> Spor Lys og farver, PR 3b "De mørke linjer og udfordringerne". Navngiv chatten "Lys og farver · PR 3b: De mørke linjer". Læs: docs/lige-nu/lys.md, docs/plan-lys.md, docs/kode/lys.md, docs/drejebog-lys.md afsnit 5 og 8, docs/fakta-strom-og-lys.md afsnit 7 (Wollaston, Fraunhofer, Kirchhoff og natriums D-linjer) og fælderne i docs/erfaringer/fakta-faelder/straom-lys-ild-venus.md (de første 13 linjer), docs/retning.md og docs/stilguide.md (kun "Skærmen", A og B16). Opus, xhigh. Du ejer js/lys.js, js/lys/, js/data/lys.js, #lys i index.html og style.css og tests/lys.mjs. Turen (js/data/forloeb/lys.js) ændres ikke.
> Byg i denne rækkefølge, og push ved hver delopgave:
> 1. **Den mørke streg:** Natriumflammen mellem lampen og sprækken, og den gule streg bliver mørk i regnbuen. Lampen skal stå længere tilbage på strålens linje (x < -4,2), så der er plads til begge. I `spektrum()` i js/lys/bord.js ganges regnbuen ned ved de mørke linjer (en ny uniform), og viften og støvet får en lille mørk sprække samme sted. Stregkoden (`kodeHtml`) skal kunne tegne mørke streger på et fuldt spektrum.
> 2. **Solen som kilde** (den femte og sidste i venstre panel): Solens lys med natriums (589,0 og 589,6) og hydrogens fire mørke linjer. Helium tegnes **ikke** som mørk linje i sollyset. "Sammenlign" med natrium og hydrogen viser, at de passer: Ret `sammenlign()`, så den siger det.
> 3. **Spørgsmålet "Hvorfor er der mørke linjer i sollyset?"** (det fjerde og sidste i højre panel).
> 4. **De tre udfordringer** (drejebogens afsnit 5): det blandede salt (natrium skjuler lithium), den lilla flamme (kalium, rubidium eller cæsium, linjerne står i afsnit 8) og natrium i sollysets mørke linjer. En øvelse slutter med "✓" midt i scenen (B16). Venstre panel er fyldt, så de skal bo i en fold eller i scenen.
> Faktatjek før teksterne skrives færdige, wow-runde med billeder før og efter (`node tests/vaerktoejer/lys.mjs`, start selv en server på port 8765), `--ændret`, dokumenterne, prøven i docs/ikke-afproevet.md, PR og merge. Skriv prompten til PR 4 her.
