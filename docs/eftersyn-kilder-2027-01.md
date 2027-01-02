# Eftersyn: kilder, citater og licenser (januar 2027)

*Lavet 2. januar 2027 af Opus (xhigh) efter [prompten](arkiv/prompt-kilder-licenser.md). To Sonnet-hjælpeagenter fandt vilkår og ordlyd hos kilderne, og Opus vurderede dem. **Det er ikke juridisk rådgivning.** "Direkte" betyder, at siden selv er læst 2. januar 2027. "Søgeresultat" betyder, at kun uddraget i en søgning er set. "Før" betyder, at den er læst i en tidligere session (datoen står i `KILDER.md`).*

## Det korte svar
Næsten alt er i orden, så længe AtomLab er gratis. Intet skal fjernes nu. **Fem billeder i Curies bog bør afklares, før AtomLab deles med skoler** (fund 1). Vi manglede flere krediteringer i `LICENSE` og hjælpen, og de er rettet.

## Fund, I skal tage stilling til
*Det vigtigste først. Intet er fjernet eller skiftet ud. Anbefalingen står til sidst i hver.*

1. **Curies fem billeder fra Bibliothèque nationale de France** (`curie-s1101`, `-s1102`, `-s177`, `-s1217` og `curie-vogn`). Værkerne er frie, men BnF's egne vilkår siger, at skanningerne kun er gratis til ikke-kommerciel brug, og at udgivelser "destinées à l'enseignement scolaire" (til skoleundervisning) **ikke** er gratis (direkte). AtomLab er lavet til hjemmet, men `LICENSE` og hjælpen siger, at det gerne må bruges i undervisningen, og I vil dele det med lærere. Om det gør det til en skoleudgivelse, er uklart. **Anbefaling:** Behold dem nu. Før I deler med skoler, så skriv til BnF og spørg, eller lad os sætte siderne op selv med Curies ord (som i Bohrs bog). Hendes tekster er frie.
2. **AtomLab skal blive ved med at være gratis.** Seks ting er kun til ikke-kommerciel brug: stjernerne (Hipparcos), Mælkevejen (Gaia), Huygens' billeder (ESA), Curies sider (BnF), Einsteins side fra 1915 (Google) og til dels Rømers sider (JSTOR). Reklamer, betaling eller salg kræver, at de bliver skiftet ud eller spurgt om. **Anbefaling:** Ingenting nu. Listen står i `LICENSE`, punkt 3.
3. **Huygens' billeder fra Titan (ESA's standardlicens).** Den tillader brug og gengivelse til undervisning med ESA nævnt (direkte), men siger ikke noget om at ændre billederne eller dele filerne videre. Vi har skåret kanten af, og filerne ligger i et offentligt repo. NASA har de samme billeder i Photojournal med sine friere vilkår. **Anbefaling:** Behold dem. Risikoen er lille.
4. **Deimos' kort.** Filen hos USGS har ingen oplysning om ophav. Siden med det samme slags kort (solarviews.com) siger "public domain", men resten af siden har Calvin J. Hamiltons ophavsret (søgeresultat). **Anbefaling:** Behold det med krediteringen. Vil I være helt sikre, kan det skiftes ud med Phil Stookes eget kort i NASA's arkiv ("public domain", når han nævnes).
5. **Tre ting uden en klar licens, som I allerede har sagt ja til, eller som er gamle:** Einsteins to sider fra 1905 (mikrofilm uden licens), Tychos sider (Toronto-eksemplaret) og Venera 13's foto (sovjetisk, hvor det er uklart, hvem der satte farverne sammen). Der er ikke fundet noget nyt imod dem. **Anbefaling:** Behold dem.
6. **11 citater er ikke læst i selve kilden** (kun som søgeresultat eller i en anden udgave): Feynmans atomer, Einsteins nysgerrighed (LIFE 1955), Einsteins terninger (tysk), Bohrs poesi, Hawkings to, Wheeler, Carrington, Bell Burnell, Reitze og Sagans fra tv-serien. Ingen af dem ser forkerte ud, og personerne og årene passer. Svagest er **Bohrs**: Det er Heisenbergs erindring over 40 år efter, og vi har kun den engelske oversættelse. Det står ved citatet. **Anbefaling:** Behold dem alle.

## Rettet med det samme
- **`LICENSE`** er skrevet om og delt efter vilkår. Før manglede: Uranus og Neptun (CC BY 4.0), Huygens' billeder (ESA), skrifterne, musikken, bøgerne og portrætterne, DNA og hæmoglobin, Merkur, Venus, Pluto, Vesta, Ceres, Triton, Iapetus, Jupiters og Uranus' måner, filmen og NASA's stearinlys. Teksten til MIT-licensen står der nu (den skal følge med global-land-mask).
- **Mælkevejen** regnes nu som ikke-kommerciel: ESA's side om Gaia siger CC BY-NC 3.0 IGO (direkte).
- **`fonts/OFL.txt`** manglede ophavsretten til Cormorant Garamond (introens skrift).
- **Støjen i fire shadere** er David Hoskins' "Hash without Sine" (MIT) og er nu krediteret i `LICENSE`. SMAA i Three.js (MIT) også.
- **Nye `KILDER.md`:** `billeder/aarstider/`, `billeder/liv/`, `billeder/ikon/`, `js/data/` og `docs/m6/`.
- **Hjælpen ("Kilder og licenser")** er en kort liste med link til `LICENSE` på GitHub. Den nævner nu også Uranus, Neptun, Akatsuki, Protein Data Bank, bibliotekerne og NASA Exoplanet Archive, og at NASA og ESA ikke står bag AtomLab.
- **Filmen over Olympus Mons:** Licensen for CTX-fotokortet er fundet (USGS: "Use Constraints: public domain", direkte), og rækken i `KILDER.md` har fået sin licens.
- **Citaterne (alle 27 tjekket, `js/data/citater.js`):**
  - **Sagan (Kosmos er også i os)** er fra tv-serien og står ikke i bogen. Kilden er rettet.
  - **Meitner og Frisch:** "Det ser derfor ud til" var for sikkert. Der står "possible", så nu er det "Det virker derfor muligt".
  - **Ordlyden** i originalen er rettet hos Feynman ("so each"), Sagan ("starstuff") og Haldane (et komma).
  - **Forkortet** står nu ved Faraday, Curie og Carrington, og "…" ved Einstein (energien) og Meitner. Curies sætning fortsætter: "og hvis man ikke kunne lide arbejdet, ville det være meget nedslående".
  - **Wheelers** bog er skrevet med Kenneth Ford, og det står der nu.

## Hvad kræver HRSC (CC BY-SA 3.0 IGO) af os?
- **Højdekortene,** vi har lavet ud fra HRSC (Olympus Mons, Valles Marineris, Gale, Jezero og Phobos), er bearbejdninger. De skal deles under samme licens med ESA/DLR/FU Berlin nævnt, og at de er ændret. Det står i `LICENSE`, `KILDER.md` og hjælpen.
- **Koden, teksterne og resten af AtomLab** bliver ikke CC BY-SA af det. Programmet viser kortene, men er ikke lavet ud fra dem. **Ret sikker.**
- **Billeder og film, der viser de steder,** kan godt være bearbejdninger. Deler I et skærmbillede eller en film derfra, så skriv "ESA/DLR/FU Berlin, CC BY-SA 3.0 IGO". Filmen i programmet bruger ikke HRSC og er fri for det. **Usikker,** så det er det forsigtige valg.
- **Gale og Phobos:** USGS' sider nævner ingen CC-licens (Phobos: "public domain", direkte). Vi er strengere end dem, fordi data er fra HRSC. Det koster ikke noget.

## Tabellen
| Hvad | Kilde | Licens | Tjekket | Fund |
|---|---|---|---|---|
| Højder på Mars | HRSC og MOLA (USGS) | CC BY-SA 3.0 IGO og CC0 | USGS og DLR direkte | Ingen |
| Stå på Mars (Gale, Jezero) | USGS, HiRISE, CTX, HRSC i kanterne | USGS: "Use Constraints: None" (Gale). Vi deler højderne under CC BY-SA | USGS direkte (Gale), før (Jezero) | Ingen |
| Phobos | HRSC og SRC via USGS | USGS: public domain. Vi bruger CC BY-SA | Direkte | Ingen |
| Deimos' kort | Stooke og USGS, samlet af C. J. Hamilton | Siden med kortet siger public domain, resten af Hamiltons side har ophavsret | Søgeresultat | 4 |
| Jupiter, Uranus, Neptun | Hubble OPAL | CC BY 4.0 | Direkte | Ingen |
| Saturn og ringenes farver | Solar System Scope | CC BY 4.0 | Siden afviste os (403). Søgeresultat, og Commons før | Ingen |
| Huygens' billeder | ESA og NASA | ESA's standardlicens | Direkte | 3 |
| Stjernerne | Hipparcos, ESA | CC BY-NC 3.0 IGO | Direkte | 2 |
| Mælkevejen | NASA SVS af Gaias data | NASA frit, Gaia CC BY-NC 3.0 IGO | Direkte | 2 |
| Jorden, Månen, Mars' farver, Merkur, Venus, Pluto, Jupiters, Saturns og Uranus' måner | NASA og USGS | Normalt ikke ophavsret i USA, NASA nævnes | NASA's vilkår og 11 krediteringer i Photojournal direkte, resten før. JPL's side afviste os (403) | Ingen |
| Vesta, Ceres og Mimas | NASA og DLR via USGS | "Use Constraints: Please cite authors" | Direkte. USGS' side om Mimas blev ikke fundet | Ingen, DLR nævnes |
| Venus' skyer | Akatsuki, ISAS/JAXA | Fri brug med kilden nævnt | Før (DARTS' FAQ 9. november 2026). Lukket i miljøet nu | Ingen |
| Venera 13's foto | NSSDC og Commons | PD-RU (automatisk kamera) | Før. Hvem der satte farverne sammen, er ikke fundet | 5 |
| Curiosity, panoramaerne, Cheyava Falls, stearinlysene | NASA/JPL-Caltech m.fl. | Som NASA | Krediteringerne direkte | Ingen |
| DNA og hæmoglobin | Protein Data Bank | CC0 | Wikipedia direkte, wwPDB som søgeresultat | Ingen |
| Planeter om andre stjerner | NASA Exoplanet Archive | Offentlige data, beder om en linje | Direkte | Ingen, linjen står i `js/data/KILDER.md` |
| Land og hav | global-land-mask | MIT | PyPI direkte | Ingen |
| Curies sider og røntgenvognen | BnF (Gallica) | Gratis uden fortjeneste med kilden, ikke til skoleudgivelser | Direkte | **1** |
| Einsteins sider fra 1905 | Mikrofilm på archive.org | Teksten er fri fra 2026. Filmen har ingen licens | Direkte | 5 |
| Einsteins side fra 1915 | Google og archive.org | Public Domain Mark, Google beder om ikke-kommerciel brug | Direkte | 2 |
| Tychos sider | Toronto-eksemplaret | "NOT_IN_COPYRIGHT" | Direkte | 5 |
| Huygens, Galilei, Newton, Ørsted, Rømer | Smithsonian, Wellcome, Royal Society | Ikke længere beskyttet, CC0 eller Public Domain Mark | archive.org direkte, Newton (Smithsonian) før | Ingen |
| Portrætterne | Wikimedia Commons | Public domain | Før. Commons svarede 429 i dag | Ingen |
| Bohr 1913, EPR 1935 og Bell 1964 | Artiklerne | Beskyttet til og med 2032, 2065 og 2060 | Koden læst: kun tre korte citater fra 1913 og vores egne tegninger | Ingen |
| Citaterne | Se `js/data/citater.js` | Korte citater med kilde (ophavsretsloven § 22) | 13 læst i teksten selv, 11 som søgeresultat, 3 på latin læst før | 6, og rettet |
| Musikken og lydene | Musopen, VCSL | Public Domain Mark og CC0 | archive.org og VCSL direkte | Ingen |
| Skrifterne | Google Fonts | SIL OFL 1.1 | Skriftfilerne selv læst | Rettet |
| Three.js m.m. | three.js | MIT | Filerne selv læst | Rettet |
| Modeller fra Blender, ikonet, hylden | Vores egne | - | Værktøjerne læst: ingen henter noget udefra | Ingen |
| Billeder i `docs/` | Skærmbilleder af AtomLab, og i `docs/m6/` NASA's og ESA's fotos | Som ovenfor | Set på ark og filnavne | Rettet |

**Ikke tjekket hos kilden i dag:** Solar System Scope, JPL, Gallicas egen side og JAXA (lukket eller afvist) og Commons (for mange opslag). De blev læst, da billederne blev hentet.
