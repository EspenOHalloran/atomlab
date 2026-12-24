# Drejebog: Millers forsøg, en lille Jord af glas

*Skrevet 24. december 2026 (Opus, effort xhigh) i sporet Molekyler efter [prompt-ti-minutter.md](prompt-ti-minutter.md), opgave 1. Nr. 5 i Blender-køen ([plan-grafisk-loeft.md](plan-grafisk-loeft.md)). **Bygges ikke, før orkestratoren har svaret på valgene til sidst.***

**Gennemgået:** afsnit 1 (kildetjek). Mangler: afsnit 2 (drejebog) og 3 (valg).

## 1. Kildetjek
**Kilderne, og hvor meget der er læst:**
- **[L]** Lazcano og Bada 2003, "The 1953 Stanley L. Miller Experiment" ([NASA's arkiv](https://ntrs.nasa.gov/api/citations/20050139759/downloads/20050139759.pdf)). Læst: afsnittet om opstillingen og forsøget (s. 236-238) og **figur 1, som er Millers egen tegning med et mål på 10 cm og et foto**. Ikke hele artiklen.
- **[J]** Parker m.fl. 2014, "Conducting Miller-Urey Experiments" ([PMC4089479](https://pmc.ncbi.nlm.nih.gov/articles/PMC4089479/)). Læst: resuméet, indledningen og det i metoden og diskussionen, der handler om kolber, gnist, tryk og sikkerhed.
- **[P]** Parker m.fl. 2011 ([PMC3078417](https://pmc.ncbi.nlm.nih.gov/articles/PMC3078417/)). Læst: indledningen, metoden og afsnittet om luften.
- **[C]** Criado-Reyes m.fl. 2021 om glassets rolle ([PMC8545935](https://pmc.ncbi.nlm.nih.gov/articles/PMC8545935/)). Læst: resuméet, indledningen og de afsnit, der nævner teflon.
- **[W]** Wikipedia, "Miller–Urey experiment", afsnittene om forsøget og luften.
- **[S]** Kun set i et søgeresultat, ikke læst: NASA Astrobiology ("Miller-Urey Revisited"), Johnson m.fl. 2008 (Science) og Wogan m.fl. 2023 (arXiv 2307.09761).
- **Ikke læst: Millers egen artikel fra 1953.** Domænerne med artiklen (fx dosequis.colorado.edu) er lukket i miljøet, og det samme er NASA's kopi af Johnson 2008. Cleaves m.fl. 2008 svarede med en fejl (503).

### Opstillingen
| Påstand | Kilde | Dom |
|---|---|---|
| To kolber: en stor på 5 liter og en lille på 500 ml | L (figur 1: "5-Liter Flask", "500-CC Flask"), W | **Sikker** |
| Vandet var i den **lille** kolbe og kogte dér. Gasserne og gnisten var i den **store** | L (figur 1), J ("heated the small flask at the bottom of the apparatus, which had water in it"), W | **Sikker** |
| 200 ml vand | J (resuméet). W siger "half-full", altså ca. 250 ml | **Ret sikker.** Skriv ikke tallet, "en lille kolbe med vand" er nok |
| Dampen gik op ad et rør og ind i den store kolbe **ovenfra**. Under den sad køleren, så en bøjning (et U-rør), og derfra løb vandet tilbage i den lille kolbe | L (figur 1) | **Sikker** |
| U-røret er der, så dampen kun kan gå én vej rundt | S (søgeresultat om forsøget) | **Usikker**, slås op i Millers artikel |
| To elektroder af wolfram, der går skråt ned gennem kolbens "skuldre" | L (figur 1: "Tungsten Electrodes") | **Sikker** |
| Gnisten kom fra en Tesla-spole | P (om Millers forsøg i 1958 med den samme opstilling) | **Sikker** for 1958, **ret sikker** for 1953 |
| Spændingen | J bruger ca. 30.000 V i sin egen udgave, C 30 kV. Ingen læst kilde siger, hvad Miller brugte | **Skriv intet tal** |
| Vandet blev varmet med en elektrisk varmekappe | J ("through the use of a heating mantle and a condenser") | **Ret sikker** |
| En hane på røret til venstre | L (figur 1) | **Sikker** (at den var til at suge luften ud og fylde gas i er rimeligt, men står ikke i det læste) |

**Målene til modellen** er målt på Millers tegning (10 cm er 59 pixel), med midten af den store kolbe som (0, 0). Kuglerne er tegnet 10-20 % for små i forhold til rumfanget: En kugle på 5 liter er 21,2 cm bred og en på 500 ml 9,8 cm, men på tegningen er de 18,8 og 7,8 cm. Brug rumfanget til kuglerne og tegningen til resten.

| Del | Plads og mål i cm |
|---|---|
| Hele glasset | ca. 50 høj og 37 bred |
| Stor kolbe | midte (0; 0), bredde 21,2 |
| Lille kolbe | midte (−18; −32,5), bredde 9,8, med en kort, lukket stuts skråt op til venstre |
| Røret med damp | lodret ved x = −18 fra den lille kolbe til y = 12, så vandret ind over den store og ned i den |
| Hanen | på røret til venstre ved y = −8 |
| Elektroderne | ind ved (−6; 8,6) og (6; 8,6), spidserne mødes næsten ved (0; 2,5). J bruger ca. 1 cm mellem spidserne |
| Køleren | en kappe om røret under den store kolbe, y = −15 til −24, med to studser til højre |
| U-røret | bunden ved y = −37,5 mellem x = −10,5 og −4, og en arm ind i siden af den lille kolbe ved y = −31 |

### Gasserne, tiden og fundene
| Påstand | Kilde | Dom |
|---|---|---|
| Metan, ammoniak og hydrogen, plus damp fra vandet | L, J, P, W | **Sikker** |
| 200 mmHg metan, 200 ammoniak og 100 hydrogen (2:2:1). I alt 500 mmHg, ca. to tredjedele af luftens tryk (500/760 = 0,66) | J, W (2:2:1) | **Sikker** |
| Forsøgene begyndte i **efteråret 1952**. Artiklen kom 15. maj 1953 | L ("in the fall of 1952", "Science on 15 May 1953") | **Sikker** |
| Efter to dage var der glycin. Derefter kørte gnisten i en hel uge uden pause | L ("only two days", "a whole week"), J ("continuously") | **Sikker** |
| Farven efter en uge: **kilderne er uenige.** L: "yellow-brown". W: "deep red and turbid" (lyserød efter en dag). J: "turbid, reddish color" og gulbrunt stof på elektroderne | L, J, W | "Mørkerødt" kan stå, for to af tre siger rødt. Skriv i "Ærligt talt", at farven beskrives forskelligt |
| **Hvor** sad farven? W: i U-røret ("collected at the trap"). Efter min hukommelse skriver Miller selv, at det var i kolben med det kogende vand | W, hukommelse | **Uafklaret.** Fysikken taler for den lille kolbe: Aminosyrer koger ikke væk med dampen, så de samler sig dér. Slås op, før der bygges |
| Miller fandt 5 aminosyrer, to af dem med mindre sikkerhed | L (figur 2), W | **Sikker** |
| De gamle prøver fra det samme forsøg viste senere 14 aminosyrer (og 5 aminer) | S (NASA) | **Ret sikker**, passer med hjælpens "ca. 14" |
| 22 aminosyrer hører til en **anden** opstilling, hvor en dyse sprøjtede damp ind i gnisten | L (figur 1c), P, W, [fakta-liv/begyndelsen.md](fakta-liv/begyndelsen.md) afsnit 3 | **Sikker**, at det er en anden. Bland dem ikke |
| Glasset hjalp selv til: 48 forskellige stoffer i en kolbe af glas mod 31 i en af teflon | C | **Sikker** for deres forsøg (ved stuetemperatur, med nitrogen i stedet for hydrogen), ikke målt på Millers eget |

### Passede gasserne til den unge Jord?
- **Nok ikke for hele Jorden.** "Many geoscientists today favor an early atmosphere that was likely weakly reducing", mest nitrogen og kuldioxid [P]. Miller brugte det, man troede dengang.
- **Måske nogle steder og i perioder:** "reducing conditions may have been prevalent on the Earth locally or transiently", fx ved vulkaner [P]. Nyere modeller giver metan og hydrogen i luften efter store nedslag [S, W: Wogan 2023].
- **Det virker også i den nye luft,** hvis der er kalk og C-vitamin i vandet [W om Cleaves 2008]. "Significant yields of amino acids can still be synthesized" [P]. Det viser turens trin 2 allerede.
- **Sig altid:** Byggesten, ikke liv.

### Fundet i det, der allerede er bygget (ikke rettet)
1. **De to kolber er én i AtomLab.** Vandet ligger i bunden af den store kolbe hos gasserne. Hjælpen nævner den lille kolbe, men "Ærligt talt" siger ikke, at tegningen har slået dem sammen (`index.html` linje 1139). Forslag: "Miller havde to kolber: vandet i en lille og gasserne i en stor. Her er de tegnet som én, så du kan se det hele på én gang."
2. **"Stanley Miller gjorde det i 1953"** (`js/data/forloeb/begyndelsen.js`, trin 1): Han gjorde det i 1952 og viste det i 1953 [L]. Forslag: "Stanley Miller viste det i 1953."
3. **"Så bliver der færre aminosyrer, men ikke ingen"** (`js/data/gaader.js` linje 411) er den sætning, [fælden](erfaringer/fakta-faelder-liv.md) kalder for skarp. Forslag: "Så virker det stadig, men det afhænger af, hvad der er i vandet."
4. Samme sted står "brint", mens Begyndelsen siger "hydrogen" (stilguiden A8). Lille.
