# Plan: Lys og farver (spor Lys og farver)

*Skrevet 22. december 2026 efter jeres go samme dag ("Byg løs. Vi må teste senere. Start evt på lys og magnetisme …"). Drejebogen er [drejebog-lys.md](drejebog-lys.md) (besvaret 14. november 2026), fakta står i [fakta-strom-og-lys.md](fakta-strom-og-lys.md) afsnit 7 og 9, og status i [lige-nu/lys.md](lige-nu/lys.md). Delen har status "prøve".*

**Kernesætningen:** "Hvert grundstof sender sine egne farver ud, som en stregkode. Derfor kan vi se, hvad Solen er lavet af, uden at rejse derhen."
**Det første wow:** Lampens hvide lys folder sig ud som en vifte af farver i det mørke rum, og så bliver hele den gule flamme til én smal streg.

## PR'erne (én pr. session)
| PR | Indhold | Ejer |
|---|---|---|
| **1. Bordet og turens trin 1-3** (✓ 22. december 2026) | Den nye del i Elektricitet, scenen (bordet, brænderen, skålene, lampen, røret, sprækken, prismet, viften og væggen), turen "Flammens stregkode" med tre trin og et lille laboratorium (lampen, flammen med tre salte og røret med hydrogen) | `js/lys.js`, `js/lys/`, `js/data/lys.js`, `js/data/forloeb/lys.js`, `#lys` i `index.html` og `style.css`, `tests/lys.mjs` |
| **2. Solens kant** | Trin 4 (solformørkelsen 1868, stregkoderne lægges oven på Solens linjer, luppen ved den gule linje, helium) og ny opsamling, så turen får hele kernesætningen. Links fra Solen, Formørkelser og Det periodiske system (helium) | det samme og `js/lys/solkant.js` |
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

## Prompt til PR 2
> Spor Lys og farver, PR 2 "Solens kant" i docs/plan-lys.md. Navngiv chatten "Lys og farver · PR 2: Solens kant". Læs docs/lige-nu/lys.md, docs/plan-lys.md, docs/kode/lys.md og drejebogens trin 4 og afsnit 8 (docs/drejebog-lys.md). Byg trin 4: Væggen åbner sig til den totale solformørkelse 18. august 1868 (koronaen fra Formørkelser, `js/kosmos/korona.js`) med røde flammer på Solens kant, og kanten viser fem lyse linjer: hydrogens fire og den gule ved 587,56 nm. Gættet er "Natrium / Hydrogen / Et grundstof, ingen kendte" om den gule linje. Man trækker sine stregkoder fra tavlen hen på Solens linjer, og en lup viser, at natriums streg ligger 1,4 nm ved siden af. Ret kernesætningen og opsamlingen, så turen slutter med helium, og lav links ind fra Solen, Formørkelser og helium i Det periodiske system. Fælderne om helium står i docs/erfaringer/fakta-faelder/straom-lys-ild-venus.md. `/faktatjek`, `node tests/koer-alle.mjs --ændret`, skærmbilleder og `/faerdig`. Opus, xhigh.
