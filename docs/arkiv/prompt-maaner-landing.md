# Prompt: Måner · Drejebog for at lande og stå på månerne

*Skrevet af orkestratoren 6. december 2026 efter jeres ønske: "opprioritere at lande på månerne. Og virkelig give den gas med flot 3d". Model: Opus. Effort: xhigh (jeres krav 6. december, se nedenfor). Spor: Måner (punkt 5 i [lige-nu/maaner.md](../lige-nu/maaner.md)).*


**Jeres krav (6. december 2026, ordret):** "Den skal sidde der. Altså fortælling, ui/ux og 3d skal være i top. Hvis de betyder xhigh eller max så er det sådan det skal være." Derfor: **effort xhigh** til drejebogen og til hvert byggetrin; **max** til et trin med en ny, svær shader (fx Titans dis eller isen på Europa), hvis drejebogen vurderer, at det løfter kvaliteten. Drejebogen skal have en wow-gennemgang pr. trin (stilguiden C1), en gennemgang af UI/UX på telefon, tablet og pc (tjekliste D) og en fortælling, der kan læses højt.

---

Navngiv chatten "Måner · Drejebog: land og stå på månerne". **Opgaven er en drejebog, ikke kode.** Byggetrinnene kommer bagefter, hver med sit go.

## Læs først (kort)
- CLAUDE.md-læsekortet, [lige-nu/maaner.md](../lige-nu/maaner.md), [retning.md](../retning.md), [stilguide.md](../stilguide.md) (især C1, wow i 3D), tjekliste D og E.
- [drejebog-maaner.md](../drejebog-maaner.md) (skabelonen og det, der findes: "Under isen" og "Land med Huygens") og [fakta-maaner-liv.md](../fakta-maaner-liv.md) (afsnittene om Europa, Enceladus og Titan, læs med grep).
- Teknikken fra Stå på Mars: [kode/](../kode/) om landskabet (`lav_landskab.py`, lagene, detaljekortene, "Stå på Mars") og erfaringerne om Mars og ydelse i [erfaringer/](../erfaringer/). Målingerne i `docs/maalinger/mars-g1.md` (hvad Tab A11 kan klare).

## Det, drejebogen skal give
1. **Én kernesætning** og et forløb (Forløb-klodsen) for at lande og stå på **Europa, Enceladus og ved Titans søer** (Kraken Mare eller Ligeia Mare). Vælg rækkefølgen, og om det er ét forløb eller tre små. Hvad skal han kunne sige bagefter?
2. **Wow i 3D, konkret:** For hvert sted: hvad ses i de første 5 sekunder, lyset (Jupiter eller Saturn på himlen, Solen lille og skarp, Titans orange dis), overfladen (isens revner og "kaos-terræn" på Europa, tigerstriberne og fontænerne på Enceladus, metansøerne og klitterne på Titan), landingen (kameraet fra kredsløb ned til overfladen som ved Mars) og bevægelse (fontæner, regn eller bølger af metan, hvis fakta holder). Skriv, hvilke effekter der er nye (shadere), og hvad der genbruges fra Mars og Kosmos.
3. **Data og ærlighed:** Hvilke kort og højder findes med fri licens (Galileo og Cassini, USGS' mosaikker og højdemodeller, Huygens' DISR)? Hvad er målt, og hvad er tegnet? Skriv det ærligt i "Ærligt talt" (kun Titan har haft en sonde på overfladen). Tjek med `curl`, om kilderne kan hentes fra miljøet. Et domæne, der er lukket, skrives til orkestratoren (brugeren åbner det).
4. **Ydelse:** Budget for Tab A11 (`LAV_KVALITET`), hvad der skrues ned på touch.
5. **Byggetrin:** 3-5 trin, hver én PR, med effort (xhigh; max til en ny, svær shader, hvis det løfter kvaliteten) og en prompt pr. trin i drejebogen.
6. **Fakta:** `/faktatjek` på drejebogens tal og påstande (læs [de kendte fælder](../erfaringer/fakta-faelder.md) først). Er du i tvivl, så skriv det forsigtigt.

Skriv drejebogen i `docs/drejebog-maaner-landing.md`, ret sporets fil (planen punkt 5), og merge. Bed så orkestratoren om go til trin 1 med din anbefaling.
