# Prompt: Hakkene fra målingerne (samlet rettelse)

*Skrevet af orkestrator (54) 28. december 2026. **Model: Opus. Effort: xhigh** (svær at ramme første gang, og testmaskinen har intet grafikkort). Spor: Småting. Gren: `claude/hak`. Navngiv chatten "Småting · Hakkene på månerne og Mars".*

**Baggrund:** Brugeren er lovet én samlet rettelse af de hak, der blev målt 26.-28. december 2026. Tallene står i [maalinger/version-1-2026-12.md](maalinger/version-1-2026-12.md) (se også grenen `claude/maalinger-2026-12-26`) og [maalinger/introtur-iris-2026-12-27.md](maalinger/introtur-iris-2026-12-27.md).

**Læs først:** rækken "Arbejde, der først gøres, når noget vises første gang" i [rodaarsager.md](erfaringer/rodaarsager.md), [shadere.md](erfaringer/shadere.md) (søg efter `lavShadereFørst`), [staa-paa-maaner.md](erfaringer/staa-paa-maaner.md) ("På Mali er 'i baggrunden' ikke gratis") og [grafiktrin.md](kode/grafiktrin.md) ("Shaderne på forhånd"). `lavShadereFørst` bruges allerede flere af stederne. Find derfor ud af, **hvorfor der alligevel laves nye shadere**, før noget ændres.

**Rækkefølge (det, brugeren har mærket, først). Én PR til 1 og 2. Er der ikke plads til resten, så skriv en ny prompt:**
1. **Stå på månerne, Tab A11** (brugeren mærkede hakkene): 377, 334 og 230 ms, når Europa, Enceladus og Titan hentes (nye shadere), og ca. 30 ryk på 50-124 ms på Europa efter "Næste >" uden kendt årsag (kvaliteten skiftede også Basis → Høj → Basis).
2. **Stå på Mars, Naukluft, Tab A11** (brugeren mærkede hakkene): 325 ms (ny shader "tF0, bF3, tS0"), 201 ms, når skarpheden skifter 1,50 → 1, og 184 ms, når filer hentes. 541 MB teksturer.
3. **Kassen i Kvantecomputeren, Tab A11:** 220 ms ved "Næste". Brugeren: "det hakkede kun lidt". Haster ikke.
4. **Ild og Supernova ved start, Tab A11:** 498 ms (435 ms shadere) og 487 ms (shaderen "kaempestjerne" 434 ms). Ikke bekræftet, at de kan mærkes.
5. **Millers forsøg ved start, Tab A11:** 760-938 ms. Målesessionen melder, at brugeren ikke mærkede hak. Lad det være, medmindre rettelsen er gratis.
6. **Introturen:** RTX 4060 (3440 × 1440, Høj): 94 billeder/s, 31 ryk, de største 591 ms. Brugeren mærkede ingen stop dér. Iris Xe (Høj): 34 billeder/s, 487 ryk, og brugeren så "nogle enkelte forstyrrende hak". Det vides ikke hvor. **Ret ikke noget her, før brugeren har svaret:** Mange af dem kan ligge bag den sorte pause.

**Regler:**
- Et stop bag et sløret eller sort billede er i orden. Et stop i en bevægelse er ikke. Flyt hellere arbejdet hen bag ventebilledet end at love, at det sker i baggrunden.
- Ingen ændring af udseendet, og ventetiden før en scene må højst vokse med ca. et halvt sekund. Bliver den længere, så spørg orkestratoren.
- Rør ikke `js/begyndelsen.js` og `js/liv/` (sporet Molekyler).
- Test: et tjek af, at der ikke laves nye shadere efter det første viste billede på månerne og Mars (tæl `renderer.info.programs`), og ret `kvante-trappe`, der venter fast 400 ms og er fejlet tre gange sammen med andre tests.
- Farten kan kun bekræftes på Tab A11. Skriv derfor en kort måleopgave med `?maal` til brugeren, og kald det ikke løst, før den er målt.
