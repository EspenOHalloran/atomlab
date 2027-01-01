# Prompt: Olympus Mons-filmen, prøve 3: lavt over stenene og ud over kanten

*Skrevet 1. januar 2027 af orkestrator (57). Brugerens go samme dag: "Kan vi tage en session på Olympus mons turen?" og "Ja, start prøveklippet". Der er **kun** ja til dette ene klip, ikke til hele filmen eller til noget i programmet. **Model: Opus. Effort: xhigh.***

**Spor:** Solsystemet. **Gren:** `claude/olympus-kanten` fra `origin/main`. Navngiv chatten "Solsystemet · Olympus Mons: ud over kanten". Ret kun `docs/`, `billeder/solsystem/` og prøvefilerne.

**Læs først:** "Prøve 2, del B" og "Sådan laves det igen" i [plan-olympus-film.md](../plan-olympus-film.md), koden i `olympus_film_sten.py` og det, den bruger i `olympus_film_scene.py` og `olympus_film_blender.py`. [erfaringer/blender.md](../erfaringer/blender.md) kun med `grep`.

**Lav ét klip på ca. 6 sekunder (1920 × 1080, 24 billeder i sekundet):** Kameraet flyver lavt (1-2 m) over stenene mod calderaens kant, passerer kanten, og dybet åbner sig nedenunder. Morgenlys som i prøve 2. Det skal føles som en fugl: en rolig, blød bane uden ryk, og kanten skal komme som en overraskelse.

**Det, klippet skal vise, om vi kan løse:**
1. **Jorden følger med kameraet.** Det fine felt er i dag kun 41 m bredt. Hele banen skal have sten og grus uden synlige kanter, og intet må dukke op eller hoppe.
2. **Nære sten er skarpe i fart.** Bevægelsen lægges i dag på bagefter, og kanten af en nær sten bliver grødet. Lad Blender selv regne bevægelsen, eller vis, at en anden løsning er lige så god.
3. **Calderaens bund.** Den er blød i den ene side, fordi højdekortet har 20 m mellem punkterne. Find en retning, hvor den er bedst, og gør den bedre, hvis det kan gøres ærligt (det tilføjede skrives på listen).
4. **Hvis det er billigt:** sten i klynger, flere store imellem og små forskelle i sandet.

**Rækkefølgen:** (1) Hent data i baggrunden med det samme (`olympus_film_data.alt(<mappe>, 'caldera')`, ca. 9 minutter, ca. 4 GB, hold øje med pladsen). (2) Prøv banen i lille størrelse (fx 480 × 270, hvert 4. billede), og ret den, til den er god. (3) Ét stillbillede i fuld størrelse lige før kanten og ét lige efter. (4) Regn først hele klippet, når 2 og 3 er gode. **Regnetiden for hele klippet må højst være ca. 3 timer** (prøve 2 tog 42,8 s pr. billede, altså ca. 1 time og 45 minutter til 144 billeder). Bliver det mere, så gør klippet kortere eller brug færre samples.

**Regn klippet i baggrunden, ét billede ad gangen i en fil hver,** så det kan fortsætte efter et stop. Push koden, før regningen starter. Vent på beskeden om, at den er færdig, ikke med `sleep`.

**Ærligt:** Højderne må ikke gøres større. Skriv, hvad der er målt, og hvad der er tilføjet, og giv en dom med både det gode og det, der ikke er godt nok. Nye påstande faktatjekkes.

**Aflevering:** klippet og to billeder i `docs/blender-proeve/` (klippet højst ca. 10 MB), "Prøve 3" øverst i planen (dom, målinger, ny tid for 45 sekunder, og om hele filmen kan anbefales), en linje i `docs/lige-nu/solsystemet.md`, PR og merge. Flyt denne prompt til `docs/arkiv/`. Skriv til orkestratoren med et link til klippet på GitHub, dommen på højst fem linjer og det, brugeren skal tage stilling til.
