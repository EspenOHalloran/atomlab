# Prompt: Volt og ampere PR 3b (trin 5 med elkedlen og cyklisterne)

*Skrevet 1. januar 2027 efter PR 3a (formerne fra Blender). Brugerens go: "Start også forløbet med watt eller hvad der var" (1. januar 2027). PR 2 er ikke afprøvet endnu: Skriv ikke, at den er.*

> Spor Strøm og magneter, "Volt og ampere" PR 3b. Navngiv chatten "Volt · PR 3b: Trin 5". Opus, xhigh. Ny gren fra `origin/main`.
>
> **Læs kun dette** (PR 3a brugte 230.000 tokens på at læse, og det meste står her): `js/volt.js` hele, `js/volt/lys.js`, `js/volt/bord-blender.js`, `js/volt/hent-bord.js`, `js/volt/inde.js` fra linje 185 (tæppet og `forbered`), `js/data/forloeb/volt.js`, `tests/volt.mjs`, `docs/fakta-volt-og-ampere.md` afsnit 3 og 4, og `docs/plan-volt.md` "Valg i PR 3a". Læs **ikke** `bord.js`, `lav_bord.py`, `blender_faelles.py`, `drejebog-volt.md` og `erfaringer/blender.md` hele: brug `grep`. Se billedet `billeder/volt/hjem-skitse.webp` først: Sådan skal det ende.
>
> **Det, der er lavet** (`billeder/volt/lav_hjem.py`, kilder i KILDER.md): `hjem.glb`, `hjem-lampe`, `hjem-nat` og `hjem-skive` (og `-lille`). 1 er 1 cm, elkedlens akse er (0, 0), y = 0 er bordets overside.
>
> | Del | Hvad |
> |---|---|
> | `hjem_bord` | Rundt bord, radius 17,5. uv til træet: u = 0,5 + x · 0,01905, v = 1 − (z / 35 + 0,5) · 0,95. Det bagte lys dækker 35 × 35 cm: u = (træets u − 0,5) / 0,66675 + 0,5, v = træets v / 0,95 |
> | `hjem_metal` | Skinnen (midten er radius 13) og to strimler af kobber ind til foden i vinklerne −0,72 og 0,72 fra +z |
> | `kedel_metal`, `kedel_lak`, `kedel_skive` | Elkedlen (17 cm bred, 15 høj). Håndtaget til venstre, tuden til højre med spidsen i (8,05, 13,3, 0). Skiven er uv til `hjem-skive` |
> | `viser_lak` | Viseren om sin akse. Plads (0, 7,7, 6,0), `rotation.x` = −0,117 og `rotation.z` = −(−135 + 270 · (grader − 20) / 80) i grader |
> | `laag_lak` | Låget på sin plads. Det må hoppe en anelse, når det koger (det står ingen steder, C3) |
> | `taend_lak` | Den røde knap øverst på håndtaget om hængslet (−6,1, 14,28, 0) |
> | `krop`, `troeje`, `hjul`, `krank`, `laar`, `ben`, `noegle` | Cyklisten i dele. Han kører mod +x, hjulene står på y = 0. `troeje` er hvid og får sin farve i browseren (fem farver i `FARVER`). Ledene er `LED` øverst i scriptet, og knæet regnes i `knae()` |
>
> **Byg:**
> 1. **`js/volt/hjem.js`** (bordet, ringen, elkedlen, tilstanden), **`js/volt/hjem-blender.js`** (hentningen med `lavHentModel`, som først laves, når trin 3 starter, så indlæsningen på Tab A11 ikke bliver længere) og **`js/volt/cyklist.js`**. Gruppen er skjult uden for trin 5. Nødløsning: simple former i de samme dele.
> 2. **Cyklisterne i ét tegnekald:** Saml de syv dele til én geometri med et tal for delen i hvert punkt, og drej dem i vertex-shaderen (hjul, krank, lår og ben med `knae()`, nøglen). `InstancedMesh` med 20, og en vinkel w pr. cyklist: plads (13 · sin w, 0,07, 13 · cos w), `rotation.y` = w, og w vokser, når han kører. Hjulet drejer −vej / 0,70, og kranken 2,6 gange langsommere. Hjul 16 cm/s er en naturlig takt, 9 cm/s er roligt.
> 3. **Skyggen:** Tegn den samme `InstancedMesh` en gang til, trykt flad ned på bordet fra lampen i (−11, 30, 13): p′ = L + (p − L) · L.y / (L.y − p.y). Mørk og gennemsigtig, med `depthWrite` og `depthFunc: LessDepth`, så den ikke bliver dobbelt så mørk, hvor delene ligger oven i hinanden. Så følger også ben og hjul med.
> 4. **Lyset er prøvet i browseren** (skitsen er programmets egne shadere): Giv materialerne deres egne tal gennem `ekstra`: `uPaere` (13, 10,4, 7,3) og `uStreg` (−11, −11, 30, 13). Rummet bagved bruger den fælles `uPaere` og skal have ca. (0,5, 0,42, 0,31), ellers brænder alt ud. `uLampe` var (0,62, 0,54, 0,44). Glans og mat: metal 1 og 0,95, lak 0,45 og 0,8, skiven 0,4 og 0,5. Bordets kode: `bagtLys = tPaere · uPaere · 0,085 + tNat · uNat · 0,12`. Husk at stille de fælles tal tilbage, når trinnet forlades. Elkedlen kan bruge de samme shadere som bordet (`volt-metal`, `volt-lak` og papiret), for tallene følger materialet. Nye shadere: det runde bord, cyklisten, skyggen og dampen. De laves i ro i trin 4 (`forbered` i `inde.js` er mønstret). Skiftet fra trin 4 går gennem et tæppe som i `inde.js`.
> 5. **Dampen** fra tuden: én flade med blød støj i shaderen, lys fra lampen, færre trin med `LAV_KVALITET`.
> 6. **Trin 5 (`hverdag`):** Før svaret står én cyklist stille forrest til højre med skiltet "100 watt", og alt andet er mørkt og stille. Et tryk på den røde knap (gul ring) eller "Tænd elkedlen": Han kører, og de andre kommer frem bag elkedlen én ad gangen (fødes bag den, set fra kameraet), til der er 20 (ca. 5 sekunder). Et skilt øverst i midten tæller "7 cyklister · 700 watt" op til "20 cyklister · 2.000 watt", og på strimlerne løber kugler ind og ud. Viseren går mod 100, så kommer dampen, og så er trinnet klaret. Med "reducer bevægelse" toner de frem på deres pladser. Kameraet: målet (0, 6,2, 0), 0,36 oppefra, 0,03 fra siden.
> 7. **Teksterne** (udkast, gennem `/faktatjek`, også stikkontakten):
>    - *Spørg:* "Cyklisten træder 100 watt. Så meget kan en voksen i god form holde i en time. Hvor mange cyklister skal der til en elkedel?" *Gæt:* 2, 20 og 200. *Gør:* "Tænd elkedlen ved den gule ring." *Så:* "20 cyklister! Elkedlen bruger 2.000 watt: 230 volt gange knap 9 ampere."
>    - Svarene på gættene og "Hvorfor er stikkontakten farlig?" står i drejebogens trin 5.
>    - **Kernesætningen** (den hele, kortet ned; sendt til orkestratoren 1. januar 2027 med A som anbefaling): A: "Volt skubber, ampere er det, der løber, og de to ganget sammen er watt." B: "Volt skubber, ohm bremser, ampere løber. Volt gange ampere er watt." Brug A, medmindre der står et andet svar i planen.
>    - "Hvad betød det?" bliver drejebogens tekst om de høje master. Den gamle tekst om de to ender flytter til `MERE` i `js/data/volt.js`.
>    - "Ærligt talt": Vandet koger på få sekunder her, men det tager ca. 3 minutter. En rigtig generator spilder noget. I stikkontakten går elektronerne frem og tilbage.
> 8. **Testen:** `tests/volt.mjs` tjekker fire trin og ét gæt, og at billederne højst fylder 0,6 MB: Ret det til fem trin og to gæt, og tæl `hjem`-filerne for sig (højst 0,6 MB, og først hentet i trin 3). Nye tjek: Svaret kan ikke ses før gættet (én cyklist, intet tal), 20 cyklister og 2.000 watt bagefter, telefonen, "reducer bevægelse" og en `hjem.glb`, der mangler. `ANTAL_TURE` ændres ikke. Scener til `tests/vaerktoejer/volt.mjs`: før, midt i, 20 og slutkortet.
>
> **Til sidst:** wow-runde (før og efter), hjælpen i `index.html` ("fire korte trin" bliver til fem), `/faktatjek`, `node tests/koer-alle.mjs --ændret`, dokumenterne, punkt X i `docs/ikke-afproevet.md` (trin 5 føjes til), `/faerdig`, PR og merge. Arkivér denne prompt, og skriv prompten til PR 4 (laboratoriet, også "Derhjemme" som bord, så elkedlen kan bruges frit efter turen).
>
> **Pas på:** En anden session arbejder i Solsystemet. Rør ikke `billeder/solsystem/`, `js/solsystem/`, `js/kosmos/` eller `docs/plan-olympus-film.md`, og skriv kun i din egen blok i fælles filer. Skal formerne rettes: `python3 -m venv <scratchpad>/bl && <scratchpad>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow`, og `lav_hjem.py proeve` giver et billede på et minut.
