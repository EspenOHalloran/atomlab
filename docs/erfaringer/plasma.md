# Erfaringer: Glødende baggrunde og glimt (22. december 2026)
- **Lyst plasma ligner marmor:** Ved 60-120 mio. °C blev en lys bund med lyse tråde til beige sten. Det, der virkede: en mørk, varm bund ved alle temperaturer og en tredje farve, der kun lyser i trådens midte (`s³`), som i en flamme.
- **Gløden er mere tåget på touch** (en fjerdedel af opløsningen): En baggrund, der når over grænsen for gløden (0,74), lægger sig som tåge over kernerne. Sæt et loft over trådenes styrke, og se tabletten ved den lyseste indstilling.
- **Mål tydeligheden:** Farveforskellen (delta E) mellem hver proton og ringen om den gav et tal at sammenligne før og efter med, i stedet for "det ser fint ud".
- **En flad baggrund, der skal føles som et rum,** kan følge kameraets drejning fra billede til billede. Det koster intet i shaderen og har ingen poler eller samlinger.
- **Det røde skær i kædereaktionen** ved nogle spaltninger er ikke lampen: Det findes også på `main` fra før (sammenlignet 22. december 2026). Årsagen blev fundet 23. december: en farve over 1 på et materiale med metal ([rodårsagen](rodaarsager-grafik.md)).
- **Rødt under hvidt lys bliver bare mere rødt:** De røde protoner skulle have ti gange så meget lys som de grå neutroner, før man så lampen.

## Solens korona og buer (22. december 2026)
- **Cellestøj med 8 naboer i stedet for 27 uden revner:** Bare at skære ned gav fejl i 3,6 % af punkterne (regnet i Node). Med et loft over afstandene på 1 minus udsvinget er resultatet præcis det samme. Prisen er flade, mørke pletter, hvor intet punkt er tæt nok på, så udsvinget skal ned (0,24). For lidt udsving viser gitteret. Prøv 3-4 værdier side om side i én kørsel ved at skifte `defines`.
- **En korona må ikke være lysere end Solens kant.** Kanten er mørk (ca. 0,26 i rødt), og en lysere korona bliver til en ring.
- **Stråler, der sidder fast på en kugle,** får man ved at finde det punkt på synslinjen, der er tættest på midten, og slå støjen op i den retning. En flad tegning, der vender mod kameraet, følger skærmen og føles som et klistermærke.
- **Buer af tråde:** Tykke tråde ligner et neonrør og brænder ud i gløden, og tynde tråde alene ligner hår. Det, der virkede, var en tredjedel brede, svage tråde og resten tynde og lyse, og kun lidt snoning.
- **Noget, der skal ses ved kanten af en klode, der drejer,** skal starte et sted, der når kanten midt i sit liv. Regn det ud af kameraets og klodens drejning.

## Lampe og ægte skygger på et bord (Kvantebænken, 22. december 2026)
- **En stærk lampe gør lyse og blanke ting til pærer:** Hvide og metalliske kugler og glas kom over glødens grænse (0,74). Gør dem mørkere og matte, i stedet for at skrue lampen ned.
- **En mørk flade, der skal vise noget (en skærm), skal være helt mat:** `MeshStandardMaterial` har altid 4 % spejling, og med styrken 13 blev bagvæggen grå. Mål kontrasten i tal før og efter, ikke kun med øjnene.
- **Skyggens shader afhænger af antallet af lamper i billedet før:** Tegnes skyggen kun i det første billede, kommer den rigtige shader først, når noget flyttes, som et ryk. Regn den i de første tre billeder.
- **Skift aldrig `shadowMap.type`:** Three.js laver så alle materialer om. `PCFSoftShadowMap` findes ikke længere og giver en advarsel. Brug standarden og `shadow.radius`.
- **Lys gennem åbninger tegner selv mønstre:** To lyse striber bag sprækkerne kunne forveksles med bølgerne i vandet. Se på hvert trin, om skyggen siger noget forkert.
- **Billeder fra et værktøj, der stopper billedløkken:** Vent på, at `fokusKører()` er slut, ellers står kameraet skævt. Og en ny adresse med kun et nyt `#` indlæser ikke siden igen.
- **Et lysskær oven på en farvet ting gør den hvid (Ørsteds tråd, 23. december 2026):** Skæret fra den glødende tråd lå oven på nålen, og nålens røde ende blev hvid. Læg skæret i to lag: et bredt og svagt under tingen og et smalt over den. Lyset omkring skal også dæmpes, ellers kan gløden ikke ses på lyst papir.
