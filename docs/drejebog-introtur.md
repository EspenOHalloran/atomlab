# Drejebog: Introturen "Du er lavet af stjerner"

*Skrevet 24. december 2026 af Opus (xhigh). Spor: Forløb. **Status: Byggetrin 1 er lavet 24. december 2026** (den korte udgave, PR #992, status prøve: https://espenohalloran.github.io/atomlab/#introtur:kort). Jeres go står under "Spørgsmål til jer". Jeres første ord står i [prompt-introtur-1.md](arkiv/prompt-introtur-1.md). **I har set den, og hele turen er i gang** (jeres ord står i [prompt-introtur-4.md](prompt-introtur-4.md)): 1, 4, 6-11, 13, 15 og 16 er lavet på https://espenohalloran.github.io/atomlab/#introtur ([bøgerne på billeder](introtur/boegerne.jpg)). 12 og 14 er bygget 25. december 2026 (grenen `claude/introtur-4`, venter på jeres ja). Næste er 5 ([prompt-introtur-6.md](prompt-introtur-6.md)), så 2 og 3. Koden: [kode/introtur.md](kode/introtur.md).*

## Se billederne først
**[Hele turen på pc](introtur/introtur-pc.jpg)** og [på tablet](introtur/introtur-tablet.jpg). Billederne er fra programmet, som det ser ud i dag, uden paneler. Kun teksterne og billede 16 er sat på bagefter.

## Kernesætningen
**Efter tre minutter kan man sige: "Atomerne i mig blev til inde i stjerner, og i AtomLab kan jeg selv gå på opdagelse i det."**

**Det første wow** er den første flamme, der tændes i et helt mørkt billede. Turen begynder med et spørgsmål ("Hvad har du og et stearinlys til fælles?") og slutter med svaret ("Du er lavet af stjerner"), så titlen ikke afslører det fra starten.

## Scenerne: den røde tråd (rettet 24. december 2026 efter jeres ord om den korte udgave)
**Jeres ord:** "jeg forstår ikke helt koblingen fra supernovaer til enceladus - der mangler lidt rød tråd." Derfor svarer hver scene nu på den forrige eller stiller det næste spørgsmål. Tråden er **atomerne**: Vi følger dem fra lyset og dig, ind i stjernen, ud i rummet, over i en ny stjerne, til vores solsystem og tilbage til dig.

| Nr. | Sted | Kameraets vej | Sek. | På skærmen | Hvorfor den kommer her |
|---|---|---|---|---|---|
| 1 | Stearinlyset (Ild) | Mørkt. En flamme tændes. Langsomt tættere på flammen | 11 | Hvad har du og et stearinlys til fælles? | Turens spørgsmål |
| 2 | Cellen (Liv) | Direkte ind mod cellens kerne, uden at stoppe | 6 | Det her er en af dine celler. | Vi leder efter svaret i dig |
| 3 | Cellens kerne (Liv) | Ind mellem de farvede kromosomer | 8 | Inde i den ligger din opskrift. | Længere ind |
| 4 | DNA helt tæt på (Liv) | Langs stigen, tættere, til man ser hvert atom | 13 | I er begge lavet af atomer. Her er dit DNA. | **Svaret** på turens spørgsmål |
| 5 | Et carbonatom (Atomværkstedet) | Fra elektronerne og ind til de 6 protoner og 6 neutroner | 12 | Carbon er i jer begge, men hvor kommer det fra? | Det næste spørgsmål |
| 6 | Inde i en stjerne (Stjerneovnen) | Ind i en gammel stjerne, gennem plasmaet, og i slowmotion bliver tre heliumkerner til carbon | 19 | Carbon er i jer begge, men hvor kommer det fra? (pause) Det blev til inde i gamle stjerner. | **Spørgsmålet og svaret.** Men hvordan slap de ud? (Bygges 5, flytter spørgsmålet derhen) |
| 7 | Stjernen eksploderer (Kosmos) | Stille på stjernen i 4 s. Eksplosionen, og kameraet kastes bagud | 13 | Når kæmpestjerner dør, kaster de atomerne ud i rummet. | **Sådan slap de ud** |
| 8 | Det sorte hul (Kosmos) | Lavt hen over skiven | 12 | Nogle gange bliver stjernens midte til et sort hul. | Det, der ikke slap ud |
| 9 | En ny stjerne (Kosmos) | Ind gennem den røde gas, til stjernen tænder | 13 | Men atomerne flyver videre og kan ende i nye stjerner og planeter. | Det, der slap ud |
| 10 | Saturn i modlys (Solsystemet) | Bag om Saturn, til Solen kommer frem ved ringene | 14 | Sådan blev vores eget solsystem til for 4,6 milliarder år siden. | **Den nye stjerne er Solen,** og en af planeterne er Saturn |
| 11 | På Enceladus (Solsystemet) | Man står på isen. Blikket løftes langs fontænerne op til Saturn | 14 | Selv isen på Saturns måne Enceladus er lavet af atomer, du også har i dig. | Isens hydrogen og oxygen er også i dig. Men hvordan ved vi, hvad noget så langt væk er lavet af? |
| 12 | Stregkoden (Lys og farver) | Langs lyset fra røret gennem prismet til de farvede streger | 16 | Vi ved, hvad stjerner er lavet af, fordi hvert stof har sin egen stregkode af lys. | **Svaret** |
| 13 | Hylden med bøger (Opdagelserne) | Bagud i tiden langs bøgerne, og Huygens' bog åbner sig på den ægte side 47: Hans egen tegning af Saturn rejser sig fra papiret | 17 | Det fandt nysgerrige mennesker ud af, én opdagelse ad gangen. | Hvem fandt ud af det? Bogen viser den Saturn, vi lige har set |
| 14 | Gåderne (Gåderne) | Langs rækken af lys, ud i mørket | 12 | Men der er gåder, som ingen har løst endnu. | Er alt så opdaget? Nej |
| 15 | Solopgang over Jorden (Solsystemet) | Fra natsiden, til Solen bryder frem over kanten | 16 | Én ting ved vi: Du er lavet af stjerner. | **Svaret på turens spørgsmål,** tilbage hos dig |

**Skiltene og sætningerne er rettet 25. december 2026** efter jeres valg: Hver scene i hele turen (undtagen solopgangen) har et lille skilt med delens navn, og hvad man kan dér. Teksterne står i `js/data/introtur.js` (`skilt`). Nye scener skal også have et. Skriften er Cormorant Garamond.

**Længden:** 199 sekunder med slutkortet (ca. 3 minutter og 20 sekunder), når alle 15 er bygget. **Først uden 2, 3 og 5** (de bygges i session 2): 173 sekunder, knap 3 minutter. Kæden holder også uden dem, for 4 siger, at I begge er lavet af atomer, og 6 siger, hvor de kommer fra. Når 5 er med, siger 6 bare: *"Det blev til inde i gamle stjerner."*

**Skåret væk i den korte udgave, og derfor manglede tråden:** 9 og 10. Den sprang fra det sorte hul til isen på Enceladus.

**16. "Hvor vil du hen?"** Jorden drejer om på dagsiden og bliver bag kortet. Ni knapper: Tænd lyset, Ind i cellen, Byg et atom, Ind i stjernen, Det sorte hul, Stå på Enceladus, Stjernernes stregkode, Bøgerne og Gåderne, og en stille knap til hele menuen. Under dem en lille, ærlig linje: *"Vejer du 50 kilo, er ca. 45 af dem lavet i stjerner. Resten er mest hydrogen fra Big Bang, og det er endnu ældre."*

**Grafik på startkortet** (kun på pc): "Normal" eller "Høj". Valget gælder kun, mens turen kører.

**Knapperne undervejs** er små og nederst: pause, næste og stop. De toner væk efter 3 sekunder og kommer igen, når man rører skærmen. Et tryk i billedet er pause, så I kan fortælle selv.

## Den korte udgave (55 sekunder, senere trailer)
| Sted | Sek. | På skærmen |
|---|---|---|
| Flammen tændes | 6 | Hvad er du lavet af? |
| DNA helt tæt på | 7 | Atomer. |
| Inde i stjernen | 9 | Mange af dem blev til her. |
| Stjernen eksploderer | 7 | |
| Det sorte hul | 7 | |
| På Enceladus | 7 | |
| Solopgang over Jorden | 8 | Du er lavet af stjerner. |
| Navnet | 4 | AtomLab |

Den bruger de samme scener med en kortere liste, så den koster næsten intet ekstra. Skal den sendes til nogen som en film, skal den optages på en pc.

## Overgangene
| Fra → til | Hvad man ser |
|---|---|
| 1 → 2 | Flammen fylder billedet og bliver til cellens varme kant |
| 2 → 3 → 4 | Ét langt dyk. Det findes allerede i Liv |
| 4 → 5 | Ind i ét af atomerne |
| 5 → 6 | Ind i kernen, hvidt et øjeblik, og ud i plasmaet |
| 6 → 7 | Baglæns ud gennem stjernens overflade |
| 7 → 8 | Glimtet fader til sort, og hullet står i mørket |
| 8 → 9 | Ud i mørket, og ind i den røde sky |
| 9 → 10 | Den nye stjerne fylder billedet med lys, og den bliver til Solen bag Saturn |
| 10 → 11 | Mod en lille, hvid prik ved ringene |
| 11 → 12 | Op ad en fontæne, som bliver til røret med lys |
| 12 → 13 | De farvede streger toner over i bøgernes rygge |
| 13 → 14 | Ind i den åbne bogs mørke himmel |
| 14 → 15 | Et af gådernes lys bliver til Solen |

## Valgt efter billederne
Ca. 90 billeder fra alle syv verdener er set (i pc-størrelse, og de 15 valgte også som tablet).

| Verden | Set | Valgt | Dom |
|---|---|---|---|
| Kernerne | Stjerneovnen, Reaktoren | Stjerneovnen | Plasmaet er blandt det flotteste i programmet |
| Atomer | Carbon, guld, Kvantefysik, Det periodiske system | Carbon | Flot helt tæt på. Kvantebænken er for mørk på afstand |
| Kemi | Stearinlyset, luppen, knaldgas, salt, vand | Stearinlyset | Smukt og hjemligt. Molekylerne er små i et tomt billede |
| Liv | Cellen, kernen, DNA, protein, kolben | De tre første | DNA'et tæt på er i top. Cellen er enkel, så den vises kun 6 s |
| Elektricitet | Lys, vindmøllen, batteriet | Lys | Vindmøllen er også flot og er reserven |
| Rummet | 18 steder | Seks | Det sorte hul, Enceladus, Saturn og Jorden er de stærkeste |
| Biblioteket | Hylden, tre bøger, Gåderne | Hylden og Gåderne | Bøgerne er pæne, men flade |

**Ikke flot nok endnu:**
- **Supernovaen (7).** Skyen efter eksplosionen ligner farvet konfetti. Det er turens største svaghed, for det er her, historien vender.
- **Hylden (13).** Den er tegnet i 2D og ligger fladt og lille i billedet. **Rettet i turen 24. december 2026:** Turen har sin egen hylde i 3D.
- **Bordet under stearinlyset (1)** er en grå flade.
- **Cellen (2)** er lidt tom, og Gådernes række (14) er pæn, men stille.

**Billede 6 viser ikke det rigtige øjeblik:** Det er to protoner, der mødes. Turen skal vise carbon blive til. Stjerneovnen har allerede slowmotion for carbon, men det er ikke set på et billede endnu. "+1,44 MeV" skal væk i turen.

**Ikke med:** Alle syv verdener er med, men kun 9 af de 17 dele. Skulle alle med, blev det en liste på 10 sekunder pr. del. Reaktoren flækker atomer, og historien handler om at samle dem. Kvantefysik, Batteriet, Strøm og Begyndelsen kræver en forklaring for at være flotte. Molekyler, Det periodiske system og Ordbogen er bedst, når man selv trykker. Mars, Jupiter, Europa, Titan og Huygens tabte til Enceladus og Saturn.

## Teknikken
**Ja, skærmene kan hentes på forhånd og skiftes uden, at man ser en ventetid.** `hentSkærm(id)` i `js/skaerme.js` henter og bygger en skærm uden at åbne den. Målt i testbrowseren som tablet (1340 × 800, uden grafikkort, så tiderne siger kun noget om forholdet mellem stederne):

| Sted | Længste ryk ved skiftet | Hentes, når det åbnes |
|---|---|---|
| Liv, Værkstedet | 0,06-0,14 s | intet efter forhåndshentning |
| Stjerneovnen | 0,2-0,3 s | intet |
| Supernova / ny stjerne / sort hul | 0,13 / 0,05 / 0,39 s | intet |
| Saturn | 0,37 s | 5,2 MB |
| Enceladus | klar til landing efter 4 s | 2,8 MB |
| Jorden | 0,14-0,17 s | 4,9 MB |
| Lys og farver | 1,1 s | 0,4 MB |
| Ild, Gåderne | 0,2 s | 0-0,1 MB |
| Hylden | 0,02-0,04 s | intet |

- **Alle ni skærme på forhånd:** under 1 sekund på testmaskinen (0,8 s, uden ventetiden på nettet) og ca. 5-6 MB. Hele turen henter ca. 17-20 MB på tablet, det meste til Saturn, Enceladus og Jorden. De ligger sent i turen, så de kan hentes, mens de første scener kører. Det er en af grundene til, at turen begynder med lyset og ikke med Jorden.
- **Det, der ikke kan gøres på forhånd:** Fænomenerne i Kosmos og Solsystemet bygges først, når de vælges, og nye shadere giver et ryk. På Tab A11 er der før målt 107 ms ved supernovaen og 50-164 ms ved det sorte hul.
- **Overgangen, der skjuler det:** Det sidste billede fryses i en kopi oven på scenen, og kopien zoomer og toner med CSS, mens den næste scene bygges bagved. Først når den er klar, toner kopien væk. **Prøvet:** Kopien virker, når den tages lige efter en tegning (ellers er den sort), og `location.replace` skifter skærm uden at fylde browserens tilbage-knap. At det ser glat ud på Tab A11, er ikke prøvet.
- **Hukommelsen:** Teksturerne nåede højst 83 MB i min måling, uden Enceladus. Stå på månerne har før målt op til 118 MB på Tab A11. Budgettet er 350 MB. Et sted i Kosmos og Solsystemet frigiver sine billeder, når man går videre. Filerne skal derfor hentes på forhånd, men ikke lægges i grafikkortet.
- **Forløb-klodsen kan ikke bruges.** Den hører til én skærm, stopper ved et skærmskift og bygger på handlinger og gæt. Turen får sin egen lille motor (`js/introtur.js` og `js/data/introtur.js`) og bruger klodsens udseende.
- **Pas på:** (1) Delenes egne ture og guider starter af sig selv første gang og skal holdes væk. (2) Turen må ikke give ✓, stjerner eller "set". (3) Undertrinnet Høj skal holdes fra på tabletten, for skiftet gav ryk. Det nulstilles ved hvert skærmskift. (4) Med "reducer bevægelse" står scenerne stille og toner. (5) Skærmen må ikke slukke undervejs.

**Regler, den bryder med vilje:** "Gør før læs" (Retningen) og "hvert trin har en handling" (Stilguiden). Det er en film, ikke en tur, og den siger det med navnet og "Hvor vil du hen?" til sidst.

## Løft, i rækkefølge efter hvor meget turen vinder
| Nr. | Hvad | Hvordan | Status |
|---|---|---|---|
| 1 | Supernovaens sky | **Ikke Blender.** Gas og støv laves bedst i en shader. Egen session | Lavet 24. december 2026 ([før og efter](introtur/supernova.jpg)) |
| 2 | Bordet under stearinlyset | Blender. Turens første billede | Lavet 24. december 2026, og alle får det ([dommen](plan-grafisk-loeft.md#ilds-bord-dommen-24-december-2026)) |
| 3 | Hylden med bøger | Lavet i koden 24.-25. december 2026, og hylden i Opdagelserne bruger billeder af de samme bøger | Færdig |

**Kun nr. 2 og 3 er Blender-opgaver.** Lysbordet er allerede fra Blender og ser rigtig godt ud (12). Huygens-sonden er vurderet i den nye udgave: Den er flot tæt på, men lille og alene i en orange dis, så den er ikke med. Nej til cellen, DNA'et, atomet, stjernen, det sorte hul og kloderne, efter [listen](erfaringer/blender.md).

## Byggetrin (én PR og én session hver)
1. **Lavet.** **Motoren og den korte udgave.** Overgangen, hentningen på forhånd, teksterne, knapperne og de syv scener i den korte udgave, på et eget link. **Den kan vises for familien.**
2. **Vejen ind og stjernerne:** scenerne 2, 3, 5, 8 (i fuld længde) og 9, og carbon-øjeblikket i 6.
3. **Resten:** scenerne 10, 12, 13 og 14 og "Hvor vil du hen?".
4. **Finpudsning:** jeres måling på Tab A11, tempoet, de små lyde og "reducer bevægelse".

Løftene kan laves bagefter eller samtidig. Turen viser dem af sig selv, når de er hos alle.

## Fakta
| Påstand | Kilde |
|---|---|
| Kroppens hydrogen er fra Big Bang. Carbon og oxygen er lavet i stjerner | [NASA](https://science.nasa.gov/image-article/apod-2026-september-14-where-your-elements-came-from/), [Chandra](https://www.chandra.harvard.edu/chemistry/) |
| Hydrogen er ca. 9,5 % af kroppens vægt, så ca. 9 ud af 10 kilo er fra stjerner | [Natural History Museum](https://nhm.ac.uk/discover/are-we-really-made-of-stardust.html), og ca. 7 kg i `js/data/grundstoflag.js` |
| Carbon laves af helium i røde kæmper | [NASA](https://imagine.gsfc.nasa.gov/educators/lessons/xray_spectra/background-lifecycles.html), [NASA om stjernetyper](https://science.nasa.gov/universe/stars/types/) |
| Carbon kommer både fra stjerner som Solen og fra kæmpestjerner. Fordelingen er usikker | [arXiv 2511.20752](https://arxiv.org/pdf/2511.20752) |
| Stearin og kroppen har begge carbon, hydrogen og oxygen | [fakta-ild.md](fakta-ild.md) (stearinsyre, C₁₈H₃₆O₂) |
| Carbon laves i stjerner og ikke i Big Bang, mest i ældre stjerner og røde kæmper | [Universe Today](https://www.universetoday.com/articles/carbon-12-is-an-essential-building-block-for-life-and-scientists-have-finally-figured-out-how-it-forms-in-stars), [astro-ph/0007178](https://arxiv.org/pdf/astro-ph/0007178) |
| Kernen bliver til en neutronstjerne eller et sort hul (derfor "kan"), og det, der kastes ud, blandes i gassen, som nye stjerner laves af | [NASA Genesis](https://solarsystem.nasa.gov/genesismission/gm2/mission/pdf/Supernovae.pdf), [Chandra](https://chandra.harvard.edu/edu/formal/stellar_ev/story/index11.html) |
| Solsystemet blev til af en sky for ca. 4,6 milliarder år siden, efter at ældre stjerner havde levet og var døde | [NASA Space Place](https://spaceplace.nasa.gov/solar-system-formation/), [JPL](https://www.jpl.nasa.gov/news/mysteries-of-the-solar-nebula/) |
| Isen på Enceladus er næsten ren vandis, altså hydrogen og oxygen, som du også er lavet af | [USGS](https://www.usgs.gov/publications/composition-and-physical-properties-enceladus-surface) |
| Hvert stof har sin egen stregkode af lys, og sådan ved man, hvad stjerner er lavet af. Hydrogens fire synlige linjer er 410, 434, 486 og 656 nm. NASA bruger selv ordet "barcode" | [NASA, Spectroscopy 101](https://science.nasa.gov/mission/webb/science-overview/science-explainers/spectroscopy-101-how-absorption-and-emission-spectra-work), [ESA](https://www.esa.int/ESA_Multimedia/Images/2022/08/Absorption_and_emission_spectra_of_various_elements) |
| Gåderne er ikke løst: Ingen har meldt om grundstof 119, og mørkt stof, mørk energi og det manglende antistof er stadig uforklaret (december 2026) | [Ununennium](https://en.wikipedia.org/wiki/Ununennium), [uløste problemer i fysikken](https://en.wikipedia.org/wiki/List_of_unsolved_problems_in_physics) |
| Enceladus' fontæner kommer fra et hav under isen | [fakta-maaner-liv.md](fakta-maaner-liv.md) |

Kilderne på nettet er læst i søgeresultater, ikke side for side. **Sætningerne i 4, 6-11 og 15 er tjekket 24. december 2026:** Intet skulle rettes. 12 og 14 er tjekket 25. december 2026: Intet skulle rettes (tabellen). Om 13 blev tjekket, da den blev bygget, står ikke her. **Den korte udgaves tekster er tjekket 24. december 2026** (hydrogen er 9,5-10 % af vægten i flere kilder, og carbon laves af tre heliumkerner i røde kæmper): Intet skulle rettes. Nogle artikler siger 93 % eller 86 % fra stjerner, men de regner med andre tal for hydrogen, så "ca. 9 ud af 10 kilo" bliver stående.

**Fælder:**
- **"Du er lavet af stjerner" passer efter vægt, ikke efter antal.** Ca. 6 af 10 atomer i kroppen er hydrogen, og det er fra Big Bang. Derfor står linjen om de 9 kilo på slutkortet.
- **Stjernen i 6 må ikke hedde Solen.** Solen laver ikke carbon endnu.
- **7 må ikke sige, at al carbon kommer fra eksplosioner.** Meget af det blæses roligt ud fra mindre stjerner.
- **12 viser hydrogen i et rør,** ikke lys fra en rigtig stjerne. Derfor siger sætningen, hvordan man ved det, og ikke, at man ser en stjernes lys.
- **11 gælder isen, altså hydrogen og oxygen.** "Samme slags atomer som dig" kunne læses som alle slags (rettet 24. december 2026). "Derfor" handler om den fælles sky, ikke om, at alle atomerne er fra stjerner: Hydrogenet er fra Big Bang.

## Spørgsmål til jer
**Jeres go 24. december 2026** (efter at have set billederne og drejebogen): **"Gå med dine anbefalinger. Tjek dem eventuelt først."** Svarene er altså:
1. Turen begynder med stearinlyset og et spørgsmål og siger først "Du er lavet af stjerner" til sidst.
2. Teksterne står på skærmen, med en knap, der skjuler dem.
3. Ingen musik, kun de små lyde. **Ændret af jer samme aften:** Turen får musik ("Filmen": Tjajkovskij, Borodin og Grieg) og nye lyde ([koden](kode/introtur.md)).
4. Byggetrin 1 først, så supernovaen, så hylden.
5. Et eget link nu, og først fra forsiden, når I har set turen.

**Tjekket først (24. december 2026), i testbrowseren uden grafikkort, ikke på en rigtig tablet:**
- **Overgangen med det frosne billede virker** mellem Stjerneovnen, supernovaen og det sorte hul (fuld grafik, 640 × 360): ingen sorte blink i 1.541 billeder og ingen fejl. Kopien dækkede hele ventetiden.
- **Ventetiden** var 5-8 sekunder pr. skift, fordi testbrowseren laver shaderne én ad gangen. Med et grafikkort er den kortere, men hvor kort er ikke målt.
- **Hentningen på forhånd** af Stjerneovnen og Kosmos fyldte ca. 0,1 MB, tog 1,1 sekund og lagde ingen nye billeder i grafikkortet. Liv, Ild og Solsystemet er ikke målt sådan.
- **GitHub Pages:** Hvor længe browseren gemmer filerne, er stadig ikke målt (domænet er ikke åbent i miljøet).

*Spørgsmålene, som de blev stillet:*
1. **Skal turen begynde med stearinlyset og spørgsmålet, og først sige "Du er lavet af stjerner" til sidst?** Anbefaling: ja. Ellers kan sætningen stå som titel fra starten.
2. **Skal teksterne stå på skærmen, når du selv fortæller?** Anbefaling: ja, med en knap, der skjuler dem.
3. **Musik?** Jeres regel er ingen baggrundsmusik. Anbefaling: kun de små lyde nu, og tag musikken op igen, når den bliver trailer.
4. **Hvornår skal supernovaen og hylden løftes?** Anbefaling: byg PR 1 først, og løft så supernovaen og derefter hylden.
5. **Hvor skal turen startes?** Anbefaling: fra et eget link, til I har set den, og derefter også fra forsiden.
