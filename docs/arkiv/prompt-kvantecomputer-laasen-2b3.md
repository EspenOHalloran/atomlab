# Prompt: Låsen L2b, del 3 (opsamlingen, ordene, links, og turen frem for alle)

*Skrevet 25. december 2026. Spor: Kvantefysik. **Model: Opus. Effort: høj.** Gren: `claude/laasen-l2b` (fortsæt på den, intet er merget endnu).*

Navngiv chatten "Kvantefysik · Låsen L2b3: opsamlingen og frem for alle". **Læs kun:** denne fil, [kode/kvante-5.md](kode/kvante-5.md), `js/data/forloeb/kvante-laasen.js`, [drejebogen](drejebog-kvantecomputer.md) afsnit 4 og 8 med `grep`, [faktagrundlaget](fakta-kryptering.md) og [fælderne](erfaringer/fakta-faelder/kvantecomputer.md). Læs i afsnit: To sessioner er kommet over grænsen for samtalens størrelse.

## Færdigt (del 2)
Laboratoriet "Byg din egen lås" (`js/kvante/laas-egen.js`, `js/data/laas-egen.js`), de seks knapper under Vælg, de fire kort (`laasHvem`, `laasIkke`, `laasNye`, `laasLangt` i `js/data/hvorfor.js`), "Vil du vide mere?" og "Ærligt talt" i `index.html`, stativet og brikken fra Blender i `laas.glb` (24 KB mere på tablet) og testen `kvante-laas-egen`. `kvante-laas` og `kvante-laas-egen` er grønne. Arket er [laasen-egen.jpg](blender-proeve/laasen-egen.jpg).

## Mangler
1. **Opsamlingen** i `kvante-laasen.js`: `opsamling: { hvorfor, betydning }` efter drejebogens "Det så du", og hele kernesætningen (drejebogen afsnit 2).
2. **Ordene** kryptering, primtal og kvantesikker kryptering i `js/data/ordbog.js` og `ordbogliste.js` (`gaa: ['kvante:laas', …]`), `ord` i turens trin (højst to nye pr. trin), og linket i `tests/ordbog.mjs`.
3. **Veje:** "Byg din egen lås" findes. Tilføj "Pilen på kuglen" og "Prikker bliver til striber" (`{ tur: 'striber', gør }`, se `js/kvante-bakke.js`), og et link hertil fra kuglens veje.
4. **Synlig for alle,** som K3 i PR #1140: id `laasen` (nu `laasen-l1`), `FORLØB` i `liste.js`, `VIS_LÅSEN` og `hidden` væk, `tagVentForløb` og `vent === LÅSEN.id` i `kvante.js`, tallet i `fremgangPrDel` i `main.js`, `billeder/ture/laasen.jpg` med `lav_ture.py`, `ANTAL_TURE` i `tests/karrusel.mjs`, antal ture i `kvante-toner` og `kvante-bakken`, og hjælpen i `index.html`. Tjekket "uden ?laas" i `tests/kvante-laas.mjs` laves om til, at rækken ses, og filerne først hentes, når den vælges. `&laas` i adressen fjernes i de to tests og de to værktøjer.
5. **Faktatjek** (`/faktatjek`) af kortene, "Vil du vide mere?", "Ærligt talt" og opsamlingen, og skriv kilderne i `fakta-kryptering.md` (et nyt afsnit). Slået op i del 2: Cocks 1973 og 1997, RSA 1977, Diffie og Hellman 1976, og at rigtige låse blander noget tilfældigt i (Wikipedia "RSA cryptosystem" og "Clifford Cocks"). **Ikke slået op:** at Grovers metode gør en AES-nøgle på 256 bit ca. lige så svær som 128, at gitrene har hundredvis af retninger, og at SLH-DSA bygger på noget andet.
6. **Nyheden om NSA:** Pladsen er klar i "Ærligt talt" (en kommentar i `index.html`). Send ikke selv en anmodning. Er `www.nsa.gov` ikke åben, når du er færdig, fjernes kommentaren, og det skrives i Åbne punkter.
7. **De fælles dokumenter til sidst** efter en merge af `origin/main`: `docs/kode.md` (de to nye filer), `docs/kode/testadgang-2.md` (`laas.scene().egen` og `blokTal`), `tests/README.md`, `tests/docs/kvantefysik.md` (`kvante-laas-egen`), `docs/lige-nu.md`, `docs/ikke-afproevet.md` (punkt K), `docs/kode/kvante-5.md` (øverste punkt om `?laas`) og `docs/plan-fable.md`. `docs/lige-nu/kvantefysik.md` er lidt over 5 KB: Flyt L2a til arkivet.
8. **Rør ikke** Batteriets og Livs filer (`js/liv/`). I fælles filer kun egne linjer.
9. **Før merge:** `node tests/koer-alle.mjs --ændret`, `/faerdig`, et ark (pc, tablet, telefon) og testene til orkestratoren, og vent på "main er åben for dig".

## Ikke afprøvet
Farten på Tab A11, skærmtastaturet på en rigtig tablet (feltet til beskeden), og om sønnen selv finder Find rytmen.
