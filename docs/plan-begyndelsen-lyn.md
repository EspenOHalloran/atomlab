# Plan: Begyndelsen, lynet og molekylerne i Millers kolbe

*Skrevet 3. december 2026 af Opus (effort xhigh) i sporet Molekyler efter jeres fund på pc samme dag. Kort plan, **ingen kode før jeres go**. Bygger på turen "Begyndelsen" (`js/data/forloeb/begyndelsen.js`, trin 1 `kolbe` og 2 `luften`), tegningen i `js/liv/begyndelsen.js` (`lavKolbe`), [fakta-liv/begyndelsen.md](fakta-liv/begyndelsen.md) afsnit 3 og stilguiden B9, B10, B14 og B18.*

## 1. Jeres fund, og hvad der sker i dag
> "Jeg synes godt, det kunne være lidt mere tydeligt, hvad der sker, når lynet slår ned, og også mere tydeligt, hvilke molekyler der er hvad i forvejen. Og så synes jeg, at teksten med molekylernes navne står et lidt mærkeligt sted." (pc, trin 1)

- **Lynet:** Et tryk på "Lyn" tegner en takket streg mellem elektroderne og et glimt i 0,35 s, og gasserne farer hurtigere rundt imens. Vandet farves langsomt bagefter. Intet molekyle går i stykker, så man ser ikke det, svaret på gættet siger: "Lynet slår molekylerne i stykker, og stykkerne sætter sig sammen på nye måder."
- **Molekylerne:** kugler i kemikernes farver (C, H, N og O fra `js/molekyle3d.js`) uden navne. Navnene står kun i nøglen.
- **Nøglen** (`#begNøgle`, `left: 10px; bottom: 10px`) står i scenens nederste venstre hjørne. På pc er det langt fra kolben, der står midt i scenen.

**Efter trin 1 kan brugeren sige:** "Lynet slår gasserne i stykker, og stykkerne bliver til nye stoffer, der havner i vandet."

## 2. Forslaget (ét trin ad gangen, ingen nye fagord i det, der altid står fremme)
1. **Lynet rammer et molekyle** (B10: et skift, trinet handler om, skal kunne følges): Ved hvert tryk bøjer lynet hen over det molekyle af metan eller ammoniak, der er tættest på gnisten. Molekylet lyser op, bindingerne forsvinder, og atomerne glider lidt fra hinanden (ca. 1 s, skiltet "Stykker"). Så samler tre af stykkerne sig til et nyt, lille molekyle (H, C og N på en linje), der langsomt synker ned i vandet (ca. 2 s, skiltet "Nyt stof") og bliver til en af de gule prikker. Resten af stykkerne bliver til hydrogen igen. Tre lyn giver tre nye molekyler, og vandet farves som nu. Gasserne farer ikke rundt efter lynet, så man kan følge stykkerne.
2. **Navne på molekylerne** (B9 og B14: navne ved tingene, mens man bruger dem): Ét molekyle af hver slags har et lille skilt, mens man gætter og prøver: "Metan CH₄", "Ammoniak NH₃", "Hydrogen H₂" og "Vand H₂O" (i trin 2 "Kuldioxid CO₂", "Nitrogen N₂" og "Vand H₂O"). De fire molekyler driver langsommere end de andre, så skiltene kan læses og ikke dækker hinanden (B18). Under Så er de væk, og "Aminosyrer" står ved prikkerne som nu.
3. **Nøglen** forsvinder i kolben (skiltene overtager). I de tre andre scener (hinden, RNA'et og trappen) flytter den fra hjørnet til midt under tegningen.
4. **"Hvad blev stykkerne til?"** (ny `mereSpørg` i trin 1, højst tre sætninger): "Først til små, nye molekyler som blåsyre (HCN) og formaldehyd. I vandet sætter de sig sammen med ammoniak og bliver til aminosyrer. Det viste Miller selv i 1957."
5. **Ærligt talt** får én linje: "Her rammer lynet ét molekyle ad gangen og laver ét nyt. I forsøget gik gnisterne i en uge, og stofferne blev til gennem mange små skridt."

## 3. Fakta, der skal tjekkes (få, byggesessionen tjekker selv)
| Påstand | Kilde | Status |
|---|---|---|
| Gnisterne laver først blåsyre (HCN) og aldehyder (fx formaldehyd) | W "Miller–Urey experiment" (Miller 1957, Biochim. Biophys. Acta 23: 480-489: "Hydrogen cyanide (HCN) and aldehydes (e.g., formaldehyde, acetaldehyde) were demonstrated to form as intermediates early on in the experiment due to the electric discharge") | **OK** (byggesessionen 3. december 2026: Wikipedias kildetekst læst igen. PubMed og Springer (Cleaves 2012) er lukket i miljøet, så Miller 1957 er ikke læst direkte) |
| I vandet bliver de til aminosyrer med ammoniak (Strecker) | W "Miller–Urey experiment" ("Strecker synthesis describes the reaction of an aldehyde, ammonia, and HCN to a simple amino acid", og "strong evidence that Strecker amino acid synthesis was occurring in the aqueous solution", kilde Miller 1957) | **OK**. Teksten siger "Det fandt Miller selv ud af i 1957" (han målte stofferne undervejs) |
| Gnisterne gik i en uge | [fakta-liv/begyndelsen.md](fakta-liv/begyndelsen.md) afsnit 3 (Lazcano og Bada: "for a whole week") | Sikker. Står allerede i "Ærligt talt" ("en uge er blevet til sekunder"), så den nye linje gentager det ikke |
| "Resten bliver til hydrogen igen" | CH₄ + NH₃ → HCN + 3 H₂: C 1 = 1, N 1 = 1, H 4 + 3 = 7 = 1 + 6 | **OK** (regnet efter). Derfor rammer lynet et molekyle metan **og** et ammoniak (se "Lavet") |

## 4. Hvad der skal bygges (én PR, én session, Opus, effort høj)
- `js/liv/begyndelsen.js`: `lyn()` vælger det nærmeste molekyle af metan eller ammoniak, bøjer stregen hen over det og sætter et lille forløb i gang (brud, stykker, nyt molekyle, ned i vandet, prik), kun med `dt` (står stille under pause), `ROLIG` kortere. Fire molekyler er "navnemolekyler" med lavere fart.
- `js/begyndelsen.js`: skiltene pr. trin (`skilte` som en funktion: navnene i `gæt` og `gør`, "Stykker" og "Nyt stof" mens det sker), nøglen skjult i kolben og flyttet i de andre scener (`.beg-nøgle` i Begyndelsens blok i `style.css`).
- `js/data/forloeb/begyndelsen.js`: `mereSpørg` og `mere` i trin 1. `index.html`: linjen i "Ærligt talt".
- Test `begyndelsen`: Et lyn bryder et molekyle (antallet af bindinger falder og kommer igen), det nye molekyle når vandet, og prikkerne vokser. Skiltene står i trin 1 og 2 inden for scenen og ikke oven i hinanden. Nøglen er skjult i kolben. Skærmbilleder af trin 1 på pc, 892×412 og tablet på højkant.

## 5. Spørgsmål til jer (min anbefaling står først)
1. **Det nye molekyle:** (a) Skiltet siger "Nyt stof", og navnene (blåsyre og formaldehyd) står under "Hvad blev stykkerne til?". (b) Skiltet siger "Blåsyre (HCN)". Blåsyre er giftigt, og det er et ord mere at forstå, mens det sker.
2. **Navnene på gasserne:** (a) Skilte på ét molekyle af hver slags, mens man gætter og prøver. (b) Skilte hele tiden, også under Så. (c) Kun når man trykker på et molekyle.
3. **Nøglen i de andre scener:** (a) Midt under tegningen. (b) Som nu i hjørnet.

## Jeres svar (3. december 2026)
**Go til planen med alle anbefalingerne:** (1a) skiltet ved det nye molekyle siger "Nyt stof", og navnene står under "Hvad blev stykkerne til?", (2a) skilte på ét molekyle af hver slags, mens man gætter og prøver, (3a) nøglen midt under tegningen i de tre andre scener, og (4) byggeriet i en ny session.

## Lavet (3. december 2026, byggesessionen, Opus)
Afsnit 2 og 4 er bygget i én PR. **Valgt af Opus (kan ændres):**
- **Lynet rammer to molekyler, ikke ét:** Det nye stof (H, C og N) kræver C fra metan og N fra ammoniak. Lynet bøjer derfor hen over det molekyle metan og det ammoniak, der er tættest på gnisten, og de seks andre H bliver til tre hydrogen. Kolben har nu fire metan og fire ammoniak, så tre lyn rammer molekyler uden skilt. "Ærligt talt" siger: "Her rammer lynet ét molekyle metan og ét ammoniak og laver ét nyt (tegnet som blåsyre, HCN). I forsøget ramte gnisterne et utal af molekyler, og stofferne blev til gennem mange små skridt, som ikke er tegnet."
- **Nøglen står i laboratoriet også i kolben** (midt under tegningen med gassernes navne): Klodsens skilte findes kun i turen, og uden nøglen ville laboratoriet ikke have navnene. I turen er den væk i kolben.
- **Svaret står alene på tablet og pc** (erfaringen fra Ild 2), så `mere` begynder med "Lynets stykker blev først til …".
- **Så kommer, når det sidste nye stof er nået ned i vandet** (B10), og vandet farves først dér.

## Prompt til byggesessionen (kopiér, Opus, effort høj)
> Spor: Molekyler. Navngiv chatten "Molekyler · Begyndelsen: lynet og molekylernes navne". Tjek først i `origin/main`, at det ikke er bygget (`git log origin/main --oneline -20`, `git grep "Nyt stof" origin/main -- js`). Læs `docs/plan-begyndelsen-lyn.md` (hele, den er kort, med "Jeres svar"), `docs/lige-nu/molekyler.md`, linjerne om Begyndelsen i `docs/kode/begyndelsen.md`, stilguiden B9, B10, B14 og B18, tjekliste D, E og F og `docs/erfaringer/forloeb.md`. Byg planens afsnit 2 og 4 som én PR: lynet, der rammer et molekyle og laver et nyt stof (kun `dt`, `ROLIG` kortere), skiltene på gasserne i trin 1 og 2, nøglen væk i kolben og midt under tegningen i de andre scener, `mereSpørg` "Hvad blev stykkerne til?" og linjen i "Ærligt talt". `/faktatjek` af de nye tekster (planens afsnit 3) før de skrives ind. Nye tjek i `tests/begyndelsen.mjs`, `--ændret` i baggrunden, skærmbilleder af trin 1 på pc (1475×1075, som jeres), 892×412 og 768×1024, `/faerdig`, PR og merge.
