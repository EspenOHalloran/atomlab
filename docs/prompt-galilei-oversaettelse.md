# Prompt: Rettelser i Galileis oversættelse

**Lavet 22. december 2026** (hvad og hvorfor: [galilei-tekster.md](fakta-videnskabsfolk/galilei-tekster.md) afsnit 1).

*Skrevet af orkestratoren 21. december 2026. Spor: Videnskabsfolkene. Model: Opus. Effort: høj. Startes, når G3 (`claude/galilei-g3`) er merget. Navngiv chatten "Videnskabsfolkene · Galileis oversættelse".*

Brugeren har fået latinen og det danske tjekket af to andre AI'er (feedbacken kom 21. december). Dommen fra begge: god og tro mod teksten, ret kun disse steder, og behold det enkle sprog. Numrene er rækkerne i `BOGEN.linjer` i `js/data/opdagelser/galilei.js` (33 i alt). Er en sætning også et glødende sted, et citat (`galileiJupiter` i `js/data/citater.js`) eller med i turen, så ret begge steder ens.

## Skal rettes
| Nr. | Nu | Ret til (ordene må finpudses, meningen ikke) |
|---|---|---|
| 24 | Mellem de andre og Jupiter var der kun ét minut hver gang | Mellemrummene mellem de tre vestlige indbyrdes og ind til Jupiter var ét bueminut hver: "Mellem de andre, og ind til Jupiter, var der kun ét bueminut hver gang." |
| 32 | et argument mod dem …, hele den verden må være umulig | "et udmærket og klart argument, der kan fjerne tvivlen hos dem, der godt kan gå med til …, at de mener, den opbygning af universet må forkastes som umulig" (*pro scrupulo demendo*, *universi constitutionem … evertendam*) |
| 4, 20, 22, 26 | nattens første/tredje time | Behold ordene. Forklar timerne ét sted, kort og i parentes uden for hans egne ord: De talte timerne fra solnedgang, så første time var tidligt på aftenen. Nr. 22: "I nattens tredje time". Klokkeslættet skal passe med gåden (kl. 17 UT, faktafilen afsnit 4). |
| 23 | stod lidt mod nord | stod lidt nord for linjen |
| 27 | planeterne …, langs himlens baner og på tværs af dem | disse planeter …, både langs ekliptika og nord eller syd for den |
| 18 | klarere end dagslys, da jeg havde kigget mange gange til | tydeligere, at det kom af flere senere iagttagelser |
| 2 | de sidste to måneder | de seneste to måneder |
| 6 | end den sidste | end den tredje |
| 28 | har fundet som den første | mere naturligt dansk, samme mening |
| 10 | gik fremad | "(mod øst)" i parentes efter |
| 15 | i lang afstand | lidt klarere: ingen andre stjerner i nærheden foran eller bagved |

## Skal ikke ændres
- **Nr. 29 "verdens midte":** Den ene foreslog "Solen", den anden roste valget. Latinen siger *mundi centrum*, så det bliver stående. En kort parentes er i orden, hvis kilden holder (tilegnelsen i samme bog siger, at det er Solen: slå det op).
- De øvrige små nuancer (nr. 8, 16, 19, 31): kun hvis teksten ikke bliver længere.

## Latinen
- *exitare*, *proxim* og *auriuntur* er set på siderne i G3: bogens egne. Bogens stavemåde bevares, også *pararellam*.
- Se *caepit* (nr. 9) og *utra quae* (nr. 21) efter på sidebillederne. Er de bogens egne, så nævn dem i noten.
- Den ene nævner en tekstkritisk udgave, der retter nr. 9 til *haesitare … coepi*. Kilden er ikke set af os. Skriv det kun, hvis du selv finder den (fx Favaros udgave).

## "Ærligt talt" og dokumenterne
Ret linjen om, at ingen latinkyndig har læst oversættelsen: Se nederst, hvem der tjekkede den. Opdater `docs/fakta-videnskabsfolk/galilei-tekster.md` med, hvad der blev ændret og hvorfor, og sporets fil.

Kør `/faktatjek` på de ændrede linjer og testen af opdagelserne. Se bogens foldeboks og de glødende steder på telefon, hvis en tekst er blevet længere. PR og merge, og skriv til orkestratoren.

**Hvem tjekkede den (jeres svar 21. december):** to andre AI'er. Skriv det ærligt i "Ærligt talt", fx: "Oversættelsen er vores egen. To andre AI'er har tjekket den, men ingen, der er uddannet i latin, har læst den." Hold den på samme længde som nu.
