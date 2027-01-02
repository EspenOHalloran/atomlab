# Prompt: Olympus Mons-filmen, session 7b: samlingen af den længere film

*Skrevet 2. januar 2027 af session 7, fordi samtalen nåede grænsen på 250.000 tokens. Jeres go gælder stadig: "Lav begge klip" og "Ja til kort og ord". crf 21. **Model: Opus. Effort: medium.***

**Spor:** Solsystemet og Kosmos. **Gren:** `claude/olympus-film-7` (fortsæt på den, og merge `main` ind først). **Start først, når orkestratoren siger, at alle billeder er på `claude/olympus-film-billeder`:** `profil_klip` (264 billeder) og `slut_klip` (312 billeder). Mangler der nogle, så regn dem med kommandoerne herunder.

**Læs først:** "Session 7" i [planen](plan-olympus-film.md) og "Sådan laves det igen". Læs ikke hele planen.

## Det er lavet (session 7)
- Banerne til begge klip (`klip` i `olympus_film_profil.py` og `olympus_film_slut.py`), og stregerne ved 16° nord er væk (`uden_søm`).
- I programmet: kortet, de korte ord, navnene i profilen, kortet efter filmen, "Ærligt talt", kilderne, lyden i 67 sekunder (målt), én fil til alle enheder, og testen er rettet til.
- Kilderne i `LICENSE`, hjælpen og `KILDER.md`.
- `olympus_film_saml.sh` er skrevet til syv klip, men ikke kørt.

## Det mangler
1. **Se begge klip igennem** (hvert 24. billede i lille størrelse, og de første og sidste i fuld størrelse), og om noget flimrer.
2. **Saml filmen:** `git archive origin/claude/olympus-film-billeder aabning_klip profil_klip skraent_klip siden_klip kant_klip slut_klip | tar x -C <mappe>` (ca. 3 GB), så `olympus_film_saml.sh <mappe> <arbejdsmappe>`. Den skal være 67,0 s og under 100 MB. Ret `mb` i `js/data/olympus-film.js`. Slet `olympus-film-720p.mp4`.
3. **Se overgangene** ved 8, 18 og 54 s. Profilen er på sort baggrund, så lyset må ikke springe grimt.
4. **Tjek pladserne** for "Danmark" og "Mount Everest" (`MÆRKER`) på de rigtige billeder (`profil_klip/steder.json` har Mount Everests plads), og skærmbilleder i pc, telefon på langs og på højkant.
5. **Test:** `node tests/koer-alle.mjs --ændret`. `tests/olympus-film.mjs` fejler, til den nye film ligger der.
6. **Licensen for Copernicus DEM** er kun læst i søgeuddrag, for `documentation.dataspace.copernicus.eu` er ikke åben. Spørg om adgang (`update_environment`), og læs den.
7. **Dokumenter:** "Session 7" i planen (færdig), `docs/kode/mars.md` (linjerne om filmen og lyden), `tests/docs/solsystemet.md`, sporets fil, `erfaringer/blender-film.md`, punkt Z i Ikke afprøvet (1080p skal prøves på Tab A11), og flyt prompt 7 og 7b til arkivet. Så PR og merge, og en besked til orkestratoren.

## Hvis billeder mangler
En venv med `bpy==5.3.1 numpy scipy numba pillow rasterio OpenEXR scikit-image`. `lav_olympus_film.py bjerg <mappe>` (6 minutter), `olympus_film_data.alt('<mappe>', 'caldera')` (13 minutter, kan køre samtidig), hent de færdige billeder ned i `<mappe>/profil_klip` og `<mappe>/slut_klip` sammen med `e.json` (eksponeringen!), og kør `olympus_film_profil.py <mappe> klip 1920 16` og `olympus_film_slut.py <mappe> klip 1920 16`. Findes et billede, springes det over. `olympus_film_gem.sh` gemmer undervejs.
