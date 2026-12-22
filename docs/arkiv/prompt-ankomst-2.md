# Prompt: Ankomsten til Mars, Jupiter og Saturn, del 2 (resten)

*Skrevet 22. december 2026, da den første session nåede 250.000 tokens. Spor Solsystemet, ny session, Opus, effort høj. Navn på chatten: "Solsystemet · Ankomst til Mars, Jupiter og Saturn (2)". Slet ikke filen, men flyt den til `docs/arkiv/`, når opgaven er merget.*

**Færdig og flyttet hertil 22. december 2026.**

**Opgaven:** Gør ankomsten fra natsiden på Mars, Jupiter og Saturn færdig og merget (nr. 4 i [review-3d.md](../review-3d.md), punkt 5 i køen "Byg mest muligt" i [koereplan.md](../koereplan.md), go er givet der). Arbejd videre på grenen `claude/ankomst-2`. Big Bang med plasmaet hører ikke med.

**Læs:** [lige-nu/solsystemet.md](../lige-nu/solsystemet.md), [kode/ankomst.md](../kode/ankomst.md), `js/solsystem/ankomst.js` og `git diff origin/main...claude/ankomst-2`. Tjekliste F. Læs ikke hele `mars.js`, `jupiter.js` og `saturn.js`.

## Lavet (koden er skrevet)
- `lavAnkomst` er stadig den ene fælles funktion. Nye valg: `slut()` (Jupiter stiller selv kameraet i første billede), `tæt`, `bort` (hvornår kameraet trækker sig væk) og `skær` (Solens glød får `skærTekstur` under ankomsten og sin gamle tekstur bagefter). `brugte(h)`: Trykket, der springer over, må ikke også vælge en måne eller et navn (brugt i `vedNed` på alle tre).
- **Saturn:** Ringene ses bagfra med lyset igennem og Saturns skygge tværs over, og kameraet går ned gennem ringenes plan. Ringene dæmpes til 0,4 (`ringLys`) og toner op til fuld styrke mellem 45 og 65 % af tiden. Banerne og navnene toner frem til sidst.
- **Mars:** Den tynde, støvede luft lyser op i kanten, blåt nær Solen (samme shader som før).
- **Jupiter:** Støvringen i modlys, og så båndene i skråt lys (`bort: 0.58`). I `første` springes `helJupiter(START)` over, når `ankomst.venter`.
- `ankomst.stop()` står i alle flyvninger og i `stop()`. Testadgang: `ankomst()` på alle fire, `ankomst().test.klar()`, og Solens retning: `sol()` på Jupiter og Saturn, `solRetning()` på Mars (`sol()` fandtes og er noget andet).
- Billedværktøjet: `KLODE=saturn ADRESSE=... node tests/vaerktoejer/ankomst-billeder.mjs <navn> [bredde højde]`.
- Set på pc (1280 × 800), seks tidspunkter pr. klode: ![Ankomsterne](../review-3d/4-ankomst-2-lavet.jpg)

- **Tests kørt på denne kode (22. december 2026):** `roeg`, `jorden` (med Jordens ankomst), `saturn` og `jupiter`, alle uden fejl. `mars` og resten af `--ændret` er **ikke** kørt.

## Mangler
1. **Skærmbilleder på tablet og telefon** (`TOUCH=1`, begge veje på tabletten). Kig efter: Ses Solen, når den står op, eller står den bag panelerne? Står en måne i vejen? Hopper noget i sidste billede (navnene på Mars og Jupiter kommer på én gang)? Jorden skal se ud som før.
2. **Billeder/s før og efter** (`?maal`, `origin/main` mod grenen), under ankomsten og bagefter.
3. **Tekster i "Ærligt talt"** med `/faktatjek` (`js/data/sider/mars.js`, `jupiter.js` og `saturn.js`, forsiden): Alt står rigtigt, kun kameraet flytter sig. Saturn: Ringene er dæmpet under ankomsten, som når et kamera blænder ned. Mars: Hvor kraftigt luftens kant lyser i modlys, er et skøn. Jupiter: Ringene er gjort lysere (står der allerede). Evt. en kort sætning om, at Cassini tog billeder af Saturn fra natsiden på denne måde (tjek årstal og kilde).
4. **5-10 tjek i testene** efter mønsteret nederst i `tests/jorden.mjs` (`globalThis.atomlabAnkomst`): begynder over natsiden, et tryk springer over og vælger ikke en måne, slutstedet er det samme som uden ankomst (vigtigst på Jupiter, der bruger `slut()`), anden gang sker den ikke, et dybt link (`solsystem:jupiter:maaner`, `solsystem:saturn:kanten`, `solsystem:mars:olympus`) og flybyen går direkte, ROLIG springer over, og Saturns ringe har fuld styrke bagefter. Læg dem gerne i én ny fil, `tests/ankomst.mjs`, og sæt den ind i `tests/koer-alle.mjs` for `ankomst.js` og de tre kloder.
5. `node tests/koer-alle.mjs --ændret` og `/faerdig`.
6. **De fælles dokumenter til sidst** (efter merge af `main`): `docs/kode/ankomst.md` (skriv de fire kloder og de nye valg ind), sporets fil og historikken, `docs/review-3d.md` nr. 4 med billedet, `docs/koereplan.md` punkt 5, `docs/kode/testadgang*.md`, `tests/docs/`, prøve nr. 31 i `docs/ikke-afproevet.md` og `docs/proeveliste.md` (status "prøve").
7. PR og merge med `gh api` (REST), og skriv til orkestratoren.

**Rør ikke** (andre sessioner): `js/lys*`, `js/data/lys.js`, `js/kosmos/korona.js`, `solen.js`, `formoerkelser.js`, `js/bog*`, `js/data/opdagelser*`, `js/data/forloeb/newton.js`, `ild.js`, `knaldgas.js`, `molekyler.js`, `js/ild.js`, `js/gaader/` og `js/gaa.js`.
