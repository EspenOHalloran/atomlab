# Koden: Asteroidebæltets tur (A4)

*Hører til [oversigten over koden](../kode.md). Bæltet, dykket, sorteringen og takten står i [asteroider.md](asteroider.md), Vesta og Ceres i [asteroider-kloder.md](asteroider-kloder.md) og Forløb-klodsen i [forloeb.md](forloeb.md). Drejebogen: [drejebog-asteroidebaeltet.md](../drejebog-asteroidebaeltet.md).*

**Turen "Ind i asteroidebæltet"** (`asteroidebaeltet`, 24. december 2026) har fem trin og to gæt. Teksterne står i `js/data/forloeb/asteroider.js`, det, scenen skriver, i `TEKST` i `js/data/sider/asteroider.js`.

| Trin | Man gør | Så |
|---|---|---|
| `dyk` | Gætter afstanden og trykker på ringen i bæltet | Dykket (A2) ned til en klippe |
| `saml` | Gætter størrelsen og trykker "Saml dem alle" | Kuglen ved siden af Månen, og rammen vokser ind midt i scenen |
| `huller` | Trækker den gule ring på skinnen til højre | Klipperne er sorteret, og Jupiters takt kører selv og slutter med hullet |
| `vesta` | Drejer Vesta, til sydpolen vender mod kameraet | Kameraet glider selv til Rheasilvia, og slaget spilles |
| `ceres` | Trykker på pletten | Flyver ned i Occator, og lupen åbner |

- **`js/asteroider/tur.js`** (`lavAsteroideTur(api)`): trinene, skinnen (`.ab-skinne`), ringen om pletten (`.ab-plet`) og ringen ved sydpolen (`.ab-syd`). `api` laves i bunden af `js/kosmos/asteroider.js` (`gåTil`, `saml`, `sorterTil`, `taktTur`, `slag`, `lupe`, `begræns`, `rydEffekter`). `hvertBillede(dt)` kaldes for hvert billede: `fremme` er sekunder, siden trinets handling var gjort (`GJORT`), og `iSå` sekunder i fasen Så. Så kommer efter `VENT`, og takten, slaget og lupen starter efter `VIS_EFTER`. Hvert trins `start` stiller hele scenen, så "‹" og prikkerne virker.
  - `FANG` 38 grader: så tæt på sydpolen glider kameraet selv. `SLIP` 85 %: slippes skinnen derefter, glider den i mål. `STORT_EFTER` 1,9 s: rammen vokser (`stortKort()`, `rammeStor` i `js/kosmos/asteroider.js`).
  - Turen starter selv første gang, men ikke, når man kommer fra et link (`api.fraLink`).
- **`js/asteroider/slag.js`** (`lavSlag(verden)`): klippen, glimtet og stumperne er punkter i én vertex-shader (startplads, fart og tid som attributter), så intet regnes i JS pr. billede. Bygges ved `start(rod, sted)` og ryddes helt af `slut()`. `T_SLAG` 0,9 s, `T_SLUT` 7 s. `TYNGDE` er spolet, så stumperne når at falde. Med `ROLIG`: ingen klippe med stribe og et svagt glimt.
- **`js/asteroider/lupe.js`** (`lavOccatorLupe(vindue, tekst)`): et rundt snit på et lærred (jord, revner, saltvand, salt og målet på 40 km), tegnet højst 30 gange i sekundet, og en tynd streg op til saltet i krateret (`.ab-lupe-streg`). Går fri af datoboksen. Europas lupe (`js/maaner/snit.js`) kunne ikke bruges, den måler på en skåret måne.
- **I laboratoriet** ses slaget med knappen "Se slaget" ved Rheasilvia og lupen med kontakten "Se under krateret" ved Occator.
- **Striberne under dykket** (`js/asteroider/dyk.js`): De nære klippers prikker trækkes ud til en kapsel i shaderen efter kameraets fart (`uFart`, `LUKKER` 0,05 s, `MAKS_STRIBE`), uden flere prikker. Dertil et svagt sus (`lyd.sus(varighed, styrke)`). Ikke med `ROLIG`.
- **Kameraet:** Under takten og hullerne passes bæltet ind over skinnen og datoboksen (`bund` i `blik`).
- **Pause:** Slaget og lupen får kun `spilDt` fra `opdater(dt)`, så de står stille.
- **Test:** `tests/asteroider-tur.mjs`. Adgang: `fænomen().tur` (`trinNu`, `fase`, `fremme`, `spillet`, `sydVinkel`, `skinne`, `plet`, `syd`), `.slag` (`kører`, `tid`, `sætTid`, `start`), `.lupe` (`vist`, `vis`, `sætTid`), `.taktTur()` og `.rammeMål()`. Takten bliver stående i sin sidste del (`takt().del === 4`), til man går videre. Billeder: `vaerktoejer/asteroider-tur.mjs`. Rigtige tryk: `vaerktoejer/asteroider-tryk.mjs`.
