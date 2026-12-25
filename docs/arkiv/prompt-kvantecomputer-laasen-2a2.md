# Prompt: Låsen L2a, del 2 (trin 5 `skift`, og så PR'en for trin 4 og 5)

*Skrevet 25. december 2026 efter trin 4. Spor: Kvantefysik. **Model: Opus. Effort: høj.** Fortsæt på grenen `claude/laasen-l2` (merge `origin/main` ind først). Der er ingen PR endnu.*

Navngiv chatten "Kvantefysik · Låsen L2a: trin 5".

**Læs:** [kode/kvante-5.md](kode/kvante-5.md), [fakta-kryptering.md](fakta-kryptering.md) afsnit 6 og 8, `js/kvante/laas.js`, `js/kvante/laas-krans.js` (mønstret for en del i sin egen fil), `js/kvante-laas.js`, `js/data/laas.js`, `js/data/forloeb/kvante-laasen.js` og skitsen [laasen-skitse-2.jpg](blender-proeve/laasen-skitse-2.jpg) (godkendt af orkestratoren 25. december 2026, kan ændres af jer).

**Lavet:** Trin 4 (`rytme`) med kransen, skiltet, mærket om rekorden, tests (`tests/kvante-laas.mjs`, 14 tjek, alle grønne) og billeder på pc og telefon. Modellerne til trin 5 ligger allerede i `laas.glb` og `laas-lille.glb`: `hylde_lak`, `hylde_metal`, `nylaas_lak`, `nylaas_metal`. Den lille fil er vokset 156 KB (grænsen er ca. 0,2 MB). Røgtesten er grøn, men `--ændret` er ikke kørt, og tablet (`tablet`, `hoejkant`) er ikke set. På den lille telefon (375×667) rører mærket om rekorden den nederste kant af blokkene, når Så er fremme (3 og 7 kan læses).

**Byg trin 5 `skift`** (ny måde i `MÅDER`, gerne i `js/kvante/laas-hylde.js`):
1. **Mens man gætter:** Kassen er lukket på bordet med den gamle, åbne lås i øskenen, og den nye, grønne lås står ved siden af. Hylden må ikke ses, for den er svaret.
2. **Knappen "Skift låsen":** Den gamle lås kommer af og ned på bordet, og den grønne kommer på og smækker.
3. **Knappen "Send kassen":** Kassen rejser, og hylden kommer frem med fem gemte kasser med gamle låse og en tom plads. En kopi af kassen glider ind på pladsen.
4. **Årene går** (lyset skifter roligt, intet årstal, skiltet siger, at ingen ved hvornår). Så springer de fem gamle låse op én efter én med lys ud af kasserne. Den grønne bliver siddende. Teksten må ikke antyde, at den aldrig kan åbnes.
- Målene står i `lav_laas.py`: `HYLDER` (0,22 og 1,52), `HYLDE_TOP` 2,86. I skitsen: hylden i z −0,6, kasserne i skala 0,44 med x = −1,28, 0 og 1,28, låsene i skala 0,86 af kassens, låget højst 1,05 radianer åbent (ellers rammer det hylden over). Den nye lås har samme nulpunkt og samme bøjle (`boejle`) som den gamle, så `stilLås` kan bruges.
- De seks kasser er den samme form igen: `InstancedMesh` (kasse, låg, lås og bøjle hver for sig, for låg og låse bevæger sig). Tjek, at `bagt` virker med instanser, også i skyggen. Kassen har ca. 13.000 trekanter i den store udgave.
- `?simpel` skal også virke (`KLODSER`), og `ROLIG` skal være kort.

**Teksterne** (valgt af orkestratoren 25. december 2026, kan ændres af jer):
- Spørg: "Ingen kvantecomputer kan åbne de rigtige låse i dag. Hvorfor skifter man dem så allerede nu?"
- Gæt: "En låst kasse kan gemmes og åbnes senere" (svar: "Ja, og derfor er det ikke nok, at låsen holder i dag.") / "De gamle låse er for langsomme" (svar: "Nej, farten er ikke grunden. En låst kasse kan gemmes."). *Svarene er kun udkast.*
- Gør: "Skift til den nye lås, og send så kassen."
- Så: "En låst kasse kan gemmes, til nogen en dag kan åbne den. Derfor får nye beskeder nye låse nu. De bygger på et andet regnestykke, som ingen kender en genvej til, heller ikke med en kvantecomputer."
- "Har jeg selv en ny lås?": "Det har du måske. Hos firmaet Cloudflare brugte ca. tre ud af fire besøg fra mennesker en ny slags lås i slutningen af 2026. Den bruges sammen med en gammel, så begge skal åbnes."

**Til sidst:** Udvid testen og `tests/vaerktoejer/kvante-laas.mjs`, `/faktatjek` og `/faerdig`, `--ændret`, og et ark til orkestratoren (pc, tablet, højkant, telefon). De fælles dokumenter (kode/kvante-5.md med `laas-krans.js`, kode.md, testadgang-2.md, tests/docs/kvantefysik.md) er **ikke** rettet for trin 4 endnu. Merge først, når orkestratoren skriver "main er åben for dig". Turen ses stadig kun med `?laas`.
