# Prompt: Bordet fra Blender bliver det rigtige

*Kørt 23. december 2026. Status står i [lige-nu/strom.md](../lige-nu/strom.md).*

*Skrevet 23. december 2026 af orkestrator (21). Jeres valg samme dag: "Brug Blender-bordet, det kører glat på Tab A11". **Model: Opus. Effort: xhigh.** Spor: Strøm og magneter. Én PR. Nr. 66 på prøvelisten.*

## Prompt (kopiér)
> Navngiv chatten "Strøm og magneter · Bordet fra Blender (3)". Gren: `claude/blender-bord-3`, fra `origin/main`. Læs `docs/lige-nu/strom.md`, "Dommen" og "Jeres valg" i `docs/plan-grafisk-loeft.md`, `docs/erfaringer/blender.md`, afsnittet om bordet fra Blender i `docs/kode/strom.md` og tjekliste E og F. Læs store filer med grep.
>
> 1. **Blender-bordet er det, alle får,** uden `?bord=blender` i adressen. Kan modellen ikke hentes, kommer det gamle bord stadig frem. Bordet må ikke stå tomt eller hoppe, mens det hentes: se det igennem på en langsom forbindelse.
> 2. **Elektromagnetens batteri og afbryder** (`js/strom/elektromagnet.js`, `kilde.js`) får de samme former fra Blender, så bordene passer sammen. Brug den model, der er bagt, hvis lyset passer. Ellers bages igen med `billeder/strom/lav_bord.py`. Stativet, sømmet og clipsene må gerne følge med, hvis det er billigt, men det er ikke et krav.
> 3. **Se alle tre borde igennem** (Nålen, Dynamoen og Elektromagneten) og turens fem trin, også når man skifter mellem dem: ingen mærker, dobbelte skygger eller blinke, der rammer gløden.
> 4. **Kendte svagheder, hvis de er små at rette:** forreste venstre hjørne er mørkere end før, stativernes stang er for orange, og klemmerne er matte.
> 5. **Tests:** `strom-blender` og `strom` rettes til det nye. Behold en test af, at det gamle bord kommer frem, når modellen mangler. `?bord=gammel` må gerne findes til sammenligning.
> 6. **Billeder, der viser det gamle bord:** Ture-kortet (`billeder/ture/naalen.jpg`) tages igen, hvis forskellen kan ses.
>
> Rør ikke andre dele af AtomLab. Afslut med `/faerdig`, status i sporets fil, nr. 62 besvaret og nr. 66 i `docs/ikke-afproevet.md` (Elektromagneten og Dynamoen på Tab A11), og flyt denne prompt til `docs/arkiv/`. Commit, PR og merge.
