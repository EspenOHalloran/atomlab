# Plan: Lys og farver (spor Lys og farver)

*Skrevet 22. december 2026 efter jeres go samme dag ("Byg løs. Vi må teste senere. Start evt på lys og magnetisme …"). Drejebogen er [drejebog-lys.md](drejebog-lys.md) (besvaret 14. november 2026), fakta står i [fakta-strom-og-lys.md](fakta-strom-og-lys.md) afsnit 7 og 9, og status i [lige-nu/lys.md](lige-nu/lys.md). Delen har status "prøve".*

**Kernesætningen:** "Hvert grundstof sender sine egne farver ud, som en stregkode. Derfor kan vi se, hvad Solen er lavet af, uden at rejse derhen."
**Det første wow:** Lampens hvide lys folder sig ud som en vifte af farver i det mørke rum, og så bliver hele den gule flamme til én smal streg.

## PR'erne (én pr. session)
| PR | Indhold | Ejer |
|---|---|---|
| **1. Bordet og turens trin 1-3** (✓ 22. december 2026) | Den nye del i Elektricitet, scenen (bordet, brænderen, skålene, lampen, røret, sprækken, prismet, viften og væggen), turen "Flammens stregkode" med tre trin og et lille laboratorium (lampen, flammen med tre salte og røret med hydrogen) | `js/lys.js`, `js/lys/`, `js/data/lys.js`, `js/data/forloeb/lys.js`, `#lys` i `index.html` og `style.css`, `tests/lys.mjs` |
| **2. Solens kant** (✓ 22. december 2026) | Trin 4 (solformørkelsen 1868, stregkoderne lægges oven på Solens linjer, luppen ved den gule linje, helium) og ny opsamling, så turen får hele kernesætningen. Links fra Solen, Formørkelser og Det periodiske system (helium) | det samme og `js/lys/solkant.js` |
| **3. Laboratoriet** | Helium og neon i røret, fyrværkeriets salte med brede bånd, "Sammenlign", de mørke linjer (natriumflammen foran lampen, Solens lys) og de tre udfordringer | `js/lys.js`, `js/lys/`, `js/data/lys.js` |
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

## Prompt til PR 3
> Spor Lys og farver, PR 3 "Laboratoriet". Navngiv chatten "Lys og farver · PR 3: Laboratoriet". Læs: docs/lige-nu/lys.md, docs/plan-lys.md, docs/kode/lys.md, docs/drejebog-lys.md afsnit 5 og 8, docs/fakta-strom-og-lys.md afsnit 7 (grep efter helium, neon, strontium, barium, kobber og Fraunhofer), fælderne i docs/erfaringer/fakta-faelder/straom-lys-ild-venus.md (de første 12 linjer), docs/retning.md og docs/stilguide.md. Opus, xhigh. Du ejer js/lys.js, js/lys/, js/data/lys.js, #lys i index.html og style.css og tests/lys.mjs. Turen (js/data/forloeb/lys.js) ændres ikke.
> Byg i denne rækkefølge, og push ved hver delopgave:
> 1. **Rørene:** helium og neon ud over hydrogen, med linjerne fra NIST. Kun de stærkeste, og sig det i "Ærligt talt".
> 2. **Fyrværkeriets salte:** strontium, barium og kobber. De giver brede bånd fra molekyler og ikke kun smalle streger. Spørgsmålet "Hvorfor er fyrværkeriets streger brede?".
> 3. **"Sammenlign":** to stregkoder over hinanden på samme skala. Genbrug stribe-klodsen fra trin 4 (`stregHtml()` og `.lys-sol-felt`), så den bliver én klods.
> 4. **De mørke linjer:** natriumflammen foran lampen (den gule streg bliver mørk) og Solens lys som kilde med natriums og hydrogens mørke linjer. Helium tegnes **ikke** som mørk linje i sollyset.
> 5. **De tre udfordringer** (drejebogens afsnit 5).
> Budgettet for lag 1 gælder: Venstre panel har højst fem valg, og højre panel højst fire spørgsmål, så sig, hvad der flytter ned. Er det for meget til én session, så del efter punkt 3, push, og skriv prompten til resten her. Faktatjek før teksterne skrives færdige, wow-runde med billeder før og efter, `--ændret`, dokumenterne, prøven i docs/ikke-afproevet.md, PR og merge.
