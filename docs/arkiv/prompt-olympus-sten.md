# Prompt: Olympus Mons-filmen, prøve 2 del B: sten og grus tæt på

*Skrevet 26. december 2026 af sessionen, der lavede åbningen (del A). Den stoppede ved grænsen for samtalens størrelse. Brugeren har sagt ja til hele prøve 2, så der skal ikke spørges igen. Der er **ikke** ja til resten af filmen eller til noget i programmet.*

**Spor:** Solsystemet. **Gren:** `claude/olympus-film-sten` fra `origin/main`. Ret kun `docs/`, `billeder/solsystem/` og prøvefilerne. Effort xhigh.

**Læs først:** "Prøve 2" i [plan-olympus-film.md](../plan-olympus-film.md), `billeder/solsystem/lav_olympus_film.py` og `olympus_film_scene.py`, og [erfaringer/blender.md](../erfaringer/blender.md) med `grep` (sten, Jezero, `lav_sten.py`).

**Lav:**
1. **Ét stillbillede i 1920 × 1080 lavt over jorden (1-2 m) ved calderaens sydlige kant i morgenlys.** Forgrunden skal være skarp og troværdig, og man skal kunne se ned i calderaen bagved. Prøv to retninger i 640 × 360: mod nordøst (Solen skråt forfra, lange skygger) og mod nord (Solen fra højre).
2. **Et klip på ca. 2 sekunder forbi stenene**, hvis tiden rækker: Flimrer de?
3. **Klippevæggen:** lidt mere variation i farver og lag, men kun hvis det kan ses.
4. **Trappetrin, hvor land står foran land:** Luften regnes efter én afstand pr. pixel (`læg_sammen`), så kanten bliver takket på én pixel. En løsning kan være at tegne afstanden i dobbelt opløsning og regne luften på den. Tæt på stenene er luften næsten uden betydning, men calderaens kant foran den fjerne væg skal ses efter.
5. **Målinger og dom** i planen: sekunder pr. billede med sten og ny tid for 45 sekunder.

**Stedet:** Ved 17,752° N, 133,393° V viser HiRISE calderaens væg med hundredvis af tynde lavalag, hvor støvet ikke dækker ([PSP_007959_1980](https://www.uahirise.org/PSP_007959_1980), hele siden er læst). Klippet i prøve 1 fløj ind ved 17,70° N, 133,55° V. Find kanten i kortet: Gå mod nord, til hældningen går fra under 6 til over 25 grader, og stil kameraet 30-60 m før.

**Sådan (forslag, ikke afprøvet):**
- **Mål i meter:** Læg nulpunktet ved kameraet, træk jordens højde fra, og gang med 1.000. I km er en lille sten 0,00001, og højden på 21 km æder decimalerne. Kameraets `clip_start` er 10 m i dag og skal ned på 0,1 m.
- **Jorden:** et vifteformet net fra kameraet (tæt på 1 cm, 2,5 km ude flere meter), højden fra kortet plus støj, der toner ud mod kanten. Sænk det grove net lidt under viften.
- **Stenene:** ca. 14 former (en kugle skåret af 10-16 tilfældige planer og støj) lagt ud med geometry nodes (Instance on Points). `lav_sten.py` fra Jezero kan måske bruges. Mørk basalt med støv på oversiden, 15-45 % begravet, lidt i klynger.
- **Størrelserne:** Golombek og Rapp: Andelen af jorden, der er dækket af sten med diameter D (m) eller større, er k · e^(−q·D), hvor q = 1,79 + 0,152/k. Med k = 0,08-0,10 giver det ca. 2 sten over 10 cm og 17 over 2 cm pr. m². **Formlens tal er kun set i et søgeuddrag,** så tjek dem (caltech.edu er lukket i miljøet).
- **Vær ærlig:** Tharsis er støvet, så der er nok færre sten i virkeligheden. Stenene er opdigtede og skal stå på listen.

**Fotos af Mars som forbillede:** [PIA04995](https://science.nasa.gov/photojournal/) (Spirits første farvebillede fra Gusev: mørke basaltsten i rødt støv, det bedste), PIA06917 (Spirit, Husband Hill), PIA07997 (solnedgang ved Gusev med blåt skær). De hentes fra `assets.science.nasa.gov/dynamicimage/assets/science/psd/photojournal/pia/pia04/pia04995/PIA04995.jpg?w=1600`.

**En fejl fra prøve 1, der skal rettes i `foto()` i dataskriptet:** CTX-fotoet er taget om eftermiddagen med Solen i sydvest (kompas ca. 226-246, målt mod højdekortet). I morgenlys er de små kratere fra fotoet derfor belyst fra den forkerte side. Løsningen findes i `form()` i `olympus_film_bjerg.py`: Regn højder ud fra skyggerne, og lad Blender lyse dem op.

**Praktisk:** `python3 -m venv` og `pip install bpy==5.3.1 numpy scipy numba pillow rasterio OpenEXR` (15 sekunder). `olympus_film_data.alt(<mappe>, 'caldera')` tager ca. 9 minutter og fylder ca. 4 GB. Kør det i baggrunden med det samme.

**Aflevering:** billede og klip i `docs/blender-proeve/`, tallene i planen under "Prøve 2, del B", en linje i `docs/lige-nu/solsystemet.md`, PR og merge, og besked til orkestratoren.
