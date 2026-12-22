# Prompt: Europas skygger, sidste forsøg

**Kørt 21. december 2026 (plan A). Fortsættes i [prompt-europa-skygger-2.md](prompt-europa-skygger-2.md): tre fejl, tests og merge.**

*Skrevet af orkestratoren 21. december 2026. Jeres go samme dag, ordret: "skyggerne på europa ligner stadig lort. nu er der lige kommet en ny model, … kan den ikke se om den kan få det til at se lidt bedre ud? Hvis ikke, så bare tone dem ned, så man ikke ser dem så meget." **Spor: Måner. Model: den nyeste Opus. Effort: xhigh** (svært at ramme: tre rettelser har ikke været nok). Starter, når en plads bliver ledig, før Asteroidebæltet A3.*

---

Spor Måner, "Europas skygger, sidste forsøg". Brugeren synes stadig, at skyggerne i "Stå på månerne" på Europa er grimme efter #699 (glider jævnt), #702 (fyldlyset) og #714 (mere lys, roligere sprækker, blødere kanter). Skru derfor ikke bare lidt mere på de samme tal.

**Læs:** læsekortet i CLAUDE.md, docs/lige-nu/maaner.md, punktet "Skyggerne på Europa" i docs/lige-nu/aabne-punkter.md (jeres video, time for time), "Europas skygger" i docs/ikke-afproevet.md, de to afsnit om skygger øverst i docs/arkiv/historik/maaner.md, "Lyset" i docs/kode/maaner-staa.md, docs/fakta-maaner-lys.md og tjekliste E.

**1. Se selv først.** Tag billeder på Normal i 1920×1080 kl. 07, 10, 14, 16 og 17, i øjenhøjde og under landingen, og ved Tab A11's størrelse på Tablet. Beskriv ærligt, hvad der er grimt i hvert billede. Slå skyggerne fra for sig (landskabets skygge, blokkenes skyggekort, de tegnede sprækker, krogskyggen), så du ved, hvilken del der laver det grimme. Send orkestratoren fundet og din plan i få linjer, og vent på svar.

**2. Ret årsagen.** Muligheder, der ikke er bundet: en halvskygge, der vokser med afstanden til det, der kaster den, højere opløsning eller glattere aflæsning tæt på, færre eller lavere ting, der kaster skygge, en anden standardtid med pænere lys, og at skygger langt væk toner ud. Solens højde og skyggernes længde er regnet efter og er rigtige. Snydes der med noget, så skriv det i "Ærligt talt".

**3. Er det ikke tydeligt bedre efter ét ordentligt forsøg, så ton dem ned (jeres valg på forhånd).** Skyggerne skal være en svag detalje, man ikke lægger mærke til, også kl. 14-17. Bliv ikke ved med at skrue. Skriv i "Ærligt talt", at skyggerne i virkeligheden er mørkere, fordi Europa næsten ingen luft har.

**Grænser:** Kun Europa. Enceladus og Titan er godkendt og skal se ud som før (sammenlign billeder). Stenenes form er også godkendt. Ingen målbar ekstra pris på Iris Xe og Tab A11 (`tests/vaerktoejer/maane-tid.mjs` før og efter).

**Færdig:** Send orkestratoren før- og efterbillederne beskrevet og dit ærlige svar: er de pæne nu, eller er de tonet ned? Testbrowseren er ikke brugerens skærm, så kald det ikke løst, før brugeren har set det. Ret linjen i Ikke afprøvet og Åbne punkter, kør /faktatjek på nye tekster og /faerdig, og lav PR og merge.
