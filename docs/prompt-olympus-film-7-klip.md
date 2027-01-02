# Prompt: Olympus Mons-filmen, session 7: de to nye klip og den længere film

*Skrevet 2. januar 2027 efter prøvebillederne. **Brugerens go til begge klip: "Lav begge klip" (2. januar 2027).** **Punkt 5 er også godkendt: "Ja til kort og ord" (2. januar 2027)**, altså kortet og de korte ord i ca. 3 sekunder efter hvert klipskift og forklaringerne på et kort efter filmen. Starter, når Yderst ude U1 er merget (samme spor). crf 21 er valgt af orkestratoren 2. januar 2027 efter anbefalingen, kan ændres af jer. Se "Session 6" i [planen](plan-olympus-film.md). **Model: Opus. Effort: high.***

**Spor:** Solsystemet og Kosmos (kun én session ad gangen). **Gren:** `claude/olympus-film-7` fra `origin/main` (hent kun grene ved navn). Chatten hedder "Solsystemet · Olympus-filmen 7: de nye klip".

**Læs først:** "Session 6", "Teksten i filmen" og "Session 4" i planen, og [erfaringer/blender-film.md](erfaringer/blender-film.md).

**Lav kun det, brugeren har sagt ja til:**
1. **Profilen** (10 s, `olympus_film_profil.py`): skråt oppefra med Danmarks omrids, omridset toner ud, og kameraet synker til helt vandret og tættere på Mount Everest. Ligger lige efter solopgangen.
2. **Slutningen** (12 s, `olympus_film_slut.py`): fra ca. 55 til 320 km mod nordvest, næsten stille til sidst. Jævn de sidste svage streger ved 16° nord ud først. Giv hele klippet én eksponering.
3. Begge: et halvt sekund ekstra i hver ende, små billeder af hele banen før den lange regning, og billederne gemmes løbende på `claude/olympus-film-billeder` (`olympus_film_gem.sh`). Regnetid ca. 2 og 3½ timer. Kør dem efter hinanden.
4. **Samlingen:** ca. 67 s, kun 1080p, crf 21 (`olympus_film_saml.sh`, `FILER`, `filmFil`, `LÆNGDE`, tiderne, testen og størrelsen på knappen). 720p-filen tages ud.
5. **I programmet:** kortet og de korte ord samlet nede til venstre i ca. 3 sekunder efter hvert klipskift, og kortet efter filmen med forklaringerne. Intet brændes ind i filmen. "Ærligt talt" rettes: farten i slutningen er ca. 80.000 km/t, og Mount Everests fod og den udrettede klode nævnes.
6. **Lyden** forlænges i samme stil (`VIND` og `KLANGE`). Kilderne til Danmark og Mount Everest skrives i `KILDE` og `KILDER.md` (læs licensen for Copernicus DEM først).

**Aflevering:** som session 4, med punkt Z i Ikke afprøvet opdateret (1080p skal prøves på Tab A11).
