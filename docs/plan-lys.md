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

## Prompt til resten af PR 2
> Spor Lys og farver, PR 2 "Solens kant", anden session. Navngiv chatten "Lys og farver · PR 2: Solens kant (2)". Grenen `claude/lys-2` er pushet og har trin 4 færdigt i koden. Læs kun: docs/lige-nu/lys.md, dette afsnit, `git diff origin/main...claude/lys-2`, trin 4 i js/data/forloeb/lys.js og drejebogens afsnit 8 (docs/drejebog-lys.md, linjerne om helium). Læs ikke hele retningen, stilguiden og tjeklisterne igen: Planen er allerede holdt op mod dem. Orkestratorens rammer (ejerskab, prøve nr. 28, ingen rettelser i js/data/forloeb/ andre filer eller js/gaader/) gælder stadig. Opus, xhigh. Lav i rækkefølge:
> 1. **`/faktatjek`** (under 15 påstande, tjek selv) af trin 4 og opsamlingen: "Det troede astronomerne også først" (natrium), at hydrogens fire linjer er i Solens kant, "Mange tvivlede", Lockyer i 1868 uden formørkelse (20. oktober), at han foreslog grundstoffet, helios på græsk, fundet i et mineral i 1895, 27 år, og ballonerne. Er "Mange tvivlede" ikke til at finde, så slet det. Fælderne: docs/erfaringer/fakta-faelder/straom-lys-ild-venus.md.
> 2. **Links ind** (få linjer hver): Solen (js/kosmos/solen.js) og Formørkelser (js/kosmos/formoerkelser.js) "Hvordan ved vi, hvad Solen er lavet af?" og helium i Det periodiske system (js/data/grundstoflag.js, som hydrogen gør i PR 1). Linket skal helst starte turen (`data-forloeb` eller `åbnForløb('lys', 'stregkode')`). Og en vej ud fra turen, fx til Solen, hvis der er plads (højst fire knapper).
> 3. **"Ærligt talt" i #lys** (index.html): formørkelsen varede kun få minutter, flammerne er tegnet større, luppen strækker skalaen, stregerne ses i virkeligheden gennem et spektroskop, og ingen så dem alle fem på samme måde i 1868.
> 4. **Se efter på skærmbilleder** (`node tests/vaerktoejer/lys.mjs <størrelse> glimt sol lup`): tablet på langs, telefon på højkant, "Det så du" oven på Solen, og laboratoriet lige efter turen (væggen lukket igen, kameraet tilbage). Wow-runden: billeder før og efter, mindst én forbedring.
> 5. **Tests:** Kortene trukket med en finger på tablet, "‹" fra trin 4 til trin 3 (væggen lukker), og et skærmskift midt i trin 4. `node tests/koer-alle.mjs --ændret` (kør `--vis` først). Solens egen korona må ikke være ændret (`hvid` er valgfri i js/kosmos/korona.js).
> 6. **Ydelsen** i trin 4 mod trin 2 (billeder/s, samme måde som i docs/kode/lys.md).
> 7. **Til sidst** merge main og ret dokumenterne: docs/kode/lys.md (solkant.js, `sol()` og `lægKode` i testadgangen, `drejKamera`), docs/kode/solen.md (`hvid`), docs/lige-nu.md, sporets fil, planen (✓ og "Prompt til PR 3"), prøve nr. 28 i docs/ikke-afproevet.md og docs/proeveliste.md, tests/docs/ og erfaringen: Knapper, der lægges i `.vindue`, skal have `pointer-events: auto`, ellers rammer fingeren 3D-billedet (fundet af testen, fordi den klikkede rigtigt). `/faerdig`, PR og merge.
