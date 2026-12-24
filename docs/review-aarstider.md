# Review af Årstiderne

*Lavet 23. december 2026 af Opus (xhigh) efter jeres ønske: "Jeg kunne godt tænke mig at det blev løftet lidt, både ui / ux og 3d". Intet i programmet blev ændret af reviewet. **A er bygget 23.-24. december 2026** ([før og efter](review-aarstider/5-foer-og-efter.jpg), [telefonen](review-aarstider/6-telefon-foer-og-efter.jpg)), **B2 (turen "Sommer til jul") er bygget 24. december 2026**, og prompten til B1 er [prompt-aarstider-4.md](prompt-aarstider-4.md). Skitserne er sat ind i den kørende side eller tegnet ved siden af og findes ikke i koden.*

**Sådan læses det:** **Set** = prøvet i testbrowseren (pc 1440×810, tablet 1280×700 og 800×1160, telefon 892×412 og 412×800). **Regnet** = regnet ud fra koden. **Smag** = min vurdering. Fingre og fart kan kun mærkes på Tab A11.

## Dommen
Fysikken og Jorden er i orden, men **det vigtigste bliver sagt og ikke vist**. Teksten siger, at lyset "rammer mere lige ned" om sommeren, men strålerne stopper i luften, før de når Jorden, så man kan ikke se det. Svaret på hele spørgsmålet står i den første sætning, så der er intet at finde ud af. Og det sjoveste, at trække i datoen, ligger foldet væk i "Indstillinger", mens teksten kalder stedet "Styr", som ikke findes. Der er intet rigtigt wow i dag. Det kan rettes uden at bygge om: **A** er en enkelt PR.

## Det gode, der skal blive
- Jorden selv: dag og nat, byernes lys, og sneen, der kommer og går med datoen.
- Tallene: De er tjekket mod almanakker og regnet for netop 2026.
- Kameraet ser fra den samme side i juni og december, så man kan se, at aksen ikke har flyttet sig.
- Siden til højre: fire gode spørgsmål, en ærlig forklaring af afstanden og "Ærligt talt".

## I dag
![Trin 1, 3 og 5 og skyderen i trin 6 på pc](review-aarstider/1-i-dag.jpg)
![Telefonen på langs, trin 1 og skyderen](review-aarstider/2-telefon-i-dag.jpg)

## Ti punkter efter gevinst
| # | Fund | Størrelse | Del |
|---|---|---|---|
| 1 | **Lyset rammer aldrig Jorden** (set). Pilene stopper næsten en hel jordradius ude. Vis et bundt lys, der rammer Danmark kl. middag: et lille stykke jord i juni, 4½ gange så stort i december. Det er forklaringen i ét billede | mellem | A |
| 2 | **Datoen er gemt** (set). Skyderen ligger foldet i "Indstillinger", er 206 px bred og 16 px høj (knap 2 dage pr. pixel), og teksterne kalder stedet "Styr". Den skal stå fremme i scenen | mellem | A |
| 3 | **Svaret kommer før spørgsmålet** (set). Trin 1 slutter med "Det giver årstiderne". Afstanden står i tabellen, men ingen beder en om at se på den, og banen ligner en cirkel. Man kan altså ikke selv finde svaret på "Er det ikke afstanden?". Spørg i trin 1, og skriv de to afstande ved juni og december i scenen | lille | A |
| 4 | **"33°" ligner en temperatur** (smag, men vigtigt her). Under "Sol ved middag" står Danmark til 58° om sommeren. Skriv "Solen 58° over horisonten" | lille | A |
| 5 | **Tabellen viser 14 ting på én gang** (set). Den er det første, øjet ser, og på tablet på højkant står alt to gange. Vis Danmark og Australien med en bjælke for dagens lys. Alle fire steder bliver i panelet | lille | A |
| 6 | **Telefonen mangler tallene** (set). Tabellen er skjult. På højkant står tallene 1.057 px nede, på langs bag et foldet panel, så man ser dem ikke, mens man trækker | lille | A |
| 7 | **Overblikket viser ikke aksen** (set). Jorden er ca. 60 px, stednavnene er ulæselige, "20. marts" ligger bag Jorden, og "23. september" ligger bag teksten. Vis fire kloder på banen med tydelige akser: Så ses det med det samme, at de peger samme vej | mellem | A |
| 8 | **Man ser sjældent Danmark i dagslys** (regnet): 18 % af tiden i december og 36 % i juni, Australien 8-26 %. Lad Jorden holde pause, når det er middag i Danmark | lille | A |
| 9 | **Teksterne er for lange** (set): 114-158 tegn (stilguiden siger ca. 90). På telefonen på langs er trin 2, 3 og 5 klippet, og i trin 5 er det selve pointen. Hvide skilte gløder til en tåge (N), og banen går hen over Jorden og teksten | lille | A |
| 10 | **Man ser aldrig årstiden nedefra** (smag): Solens bue og ens egen skygge er det, man kan genkende fra sin egen have | stor | B |

Knapperne "‹", "Næste" og tidsknappen er 28-33 px høje. De er fælles for hele Solsystemet og Kosmos og skal rettes samlet, ikke her.

## A: det sikre løft (én PR, kræver ikke jeres go)
Punkt 1-9. **Det nye wow:** Man trykker på "sommer" og så "vinter", og det samme bundt sollys bliver smurt ud over et stykke jord, der er 4½ gange så stort. Prompten er [prompt-aarstider-2.md](arkiv/prompt-aarstider-2.md).

![Skitse til A: fire kloder, juni og december](review-aarstider/3-skitse-a.jpg)

*Skitsen er grov: De to lyse prikker uden navn forsvinder, og 23. september skal helt ind i billedet.*

**Blender:** Nej til hele A. Kloder, lys og akser hører til i koden, og ingen nye filer skal hentes.

## B: de større idéer, som I vælger imellem
**B1. "Stå i Danmark"** (stor, 2 PR'er). Kameraet dykker fra kloden ned til et lille stykke Danmark: et hus, et træ, et barn og Solens bue over himlen. Man trækker i datoen. I juni er barnets skygge **1,0 m** ved middag, i december **8,3 m** (regnet for København og 1,6 m). Det er det stærkeste wow, for man kan gå ud og måle det selv.

![Skitse til B1: middag i juni og december](review-aarstider/4-skitse-staa-i-danmark.jpg)

- *Det lærte skitsen mig:* Inde fra jorden bliver Solens bue i juni skåret af og ligner et smil. Den skal ses lidt udefra, som et stykke Danmark under en glaskuppel, så begge buer er hele.
- **Krav (jeres ord 23. december 2026): "stå i Danmark skal være flot. Håber bare det var en primitiv skitse".** Skitsen viser kun idéen og er ikke målet for udseendet. Derfor (valgt af orkestratoren, kan ændres af jer): Opus xhigh, og første trin er et flot stillbillede af juni og december, som I ser, før resten bygges. **Stedet (jeres svar samme dag): "Bare et almindeligt dansk hus med have".** Hus, træ, barn og have formes i Blender med rigtige materialer, og årstiden kan ses (løv og græs i juni, bare grene og lavt, varmt lys i december).
- *Blender:* Blandet. Hus, træ og barn kan formes i Blender (højst ca. 0,3 MB), men lyset må ikke bages, for Solen flytter sig. Skyggerne laves i browseren.

**B2. En rigtig tur med Forløb-klodsen** (mellem, 1 PR og en prøve). De seks trin bliver til fem med ét gæt: "Hvornår er Jorden tættest på Solen?" (midt om sommeren, omkring nytår eller altid lige tæt). Svaret overrasker: omkring nytår (ca. 3. januar). Turen slutter med en opsamling, og sætningen er: "Efter fem minutter kan brugeren sige: Det er sommer, når vores halvdel hælder mod Solen, for så står Solen højt, og dagen er lang." Det er ikke for stort, men **turen er bedst, når A er bygget**, fordi den genbruger lysbundtet og de fire kloder.

**B3. Juni og december ved siden af hinanden** (lille-mellem, 1 PR). Scenen deles i to med den samme dato et halvt år forskudt, så man sammenligner uden at huske. Billigst, men A gør det meste af det samme, når man skifter frem og tilbage.

**Jeres valg 23. december 2026: "Tur først, så Stå i Danmark"** (B2 efter A, så B1. B3 bygges ikke).

**Min anbefaling:** A nu. Så B2, når I har set A på tabletten, og B1 bagefter som turens sidste trin. Vil I kun have én, så tag **B1**: Den giver mest undring. B3 vil jeg springe over.
