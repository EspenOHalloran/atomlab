# Prompt: Review af 3D i AtomLab

*Skrevet 21. december 2026 efter jeres ønske samme aften. Spor: Småting. **Model: den nyeste Opus. Effort: xhigh. Kun et dokument, ingen ændringer i programmet.** Skal køre før Asteroidebæltet A4, helst efter eftersynet af turene og UX/UI.*

**Jeres ønske, ordret:** "En anden ting du også gerne må overveje er vores tilgang til 3d. Du er bedre end den model der har lavet 3d (opus 5.5), så måske du kan spotte nogle steder vi kan få mere wow uden at performance bliver problematisk. Et lille review af 3D I atomlab."

**Læs først:** [plan-grafik.md](plan-grafik.md) afsnit 3-4 og status (kantudglatning, glød, krogskygger, Høj og de målte grænser er allerede lavet), [plan-hoej-2.md](plan-hoej-2.md), "Ydelse" i [retning.md](retning.md), afsnittet om wow i [stilguide.md](stilguide.md), [kode/grafiktrin.md](kode/grafiktrin.md) og [erfaringer/rodaarsager-grafik.md](erfaringer/rodaarsager-grafik.md). Foreslå ikke noget igen, der er lavet eller fravalgt, medmindre der er en ny grund.

1. **Tilgangen:** Er de fælles valg gode (lys, materialer, farver og tonemapping, glød, skygger, dybde, baggrund, kamera og bevægelse)? Hvad giver den fælles grund et løft alle steder på én gang?
2. **Skærmene:** Se dem på skærmbilleder i pc- og tabletkvalitet, og læs shaderen, hvor noget ser fladt ud. Hvilke er stærkest, og hvilke halter efter?
3. **Højst otte forslag,** sorteret efter mest wow pr. pris. Hvert: skærmbillede, hvad der mangler, hvad der ændres, hvorfor det giver mere wow for en 13-årig, forventet pris for grafikkortet på Tab A11 og pc (og hvad der kan slås fra med `LAV_KVALITET`), størrelse, filer og om det stadig er ærlig fysik. Tag også ting med, der er gratis eller gør det hurtigere: lys, komposition, kamera og timing er tit bedre end flere pixel.
4. **Sig også, hvad der ikke skal røres,** og hvad der ikke er pengene værd.

**Ærligt om målingen:** Testbrowseren har ikke jeres grafikkort. Dens tal kan kun sammenlignes før og efter, så prisen er et skøn, til I har målt med `?maal`. Skriv, hvad I skal måle. Dykker et forslag op, der ligner et fra eftersynet af UX/UI, så henvis til det.

**Rør ikke** Europas skygger, Vesta og Ceres eller andet, der er i gang. Er de merget, så se på dem med.

**Resultat:** `docs/review-3d.md` (højst ca. 15 KB): anbefalingen først, så forslagene og en kort liste med valg til jer (ja/nej, med anbefaling). PR og merge, og skriv til orkestratoren. Intet bygges, før I har valgt.
