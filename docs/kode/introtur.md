# Koden: Introturen

*Startet 24. december 2026. Drejebogen er [drejebog-introtur.md](../drejebog-introtur.md). En film, der selv skifter mellem delene. Adresserne er `#introtur` (hele turen, `HEL`) og `#introtur:kort` (den korte udgave, `KORT`).*

**Vejen ind og ud** (26. december 2026): "▶ Se introen" på forsiden (`.se-intro`, [menu.md](menu.md)) og i menuens hjælp er almindelige links til `#introtur`. Intet hentes før trykket, og turen starter aldrig selv: Startkortet venter på Start, så lyden må spille. Turens adresse bliver ikke i browserens historik, når man går ud: `ud()` bruger `location.replace('#menu')`, og vejene på slutkortet skifter den til `#menu`, før de går videre. Så fører tilbage-knappen til forsiden. `js/introtur.js` hentes som en skærm (`hentMedBjælke` i `main.js`): "Henter introen …" efter et sekund, og kan den ikke hentes, kommer "Introen kunne ikke hentes", og adressen ryddes, så man kan trykke igen (2. januar 2027, testet i `skaermliste`).

## Filerne
- `js/introtur.js`: motoren. Hentes kun, når turen startes. `start({ kort, åbn })`, `stop()` og `testAdgang()`.
- `js/data/introtur.js`: scenerne (`KORT`, `HEL`, `LISTER`) og slutkortet (`SLUT`, med `veje` til "Hvor vil du hen?"). `HEL` genbruger de korte sceners felter med sin egen længde, tekst og kameravej. `tekster` deler en sætning i stykker, der kommer efter hinanden, og `skilt` er delens navn, og hvad man kan dér (nedenfor). Felterne er forklaret øverst i filen.
- `js/introlyd.js` og `js/data/introlyd.js`: musikken og lydene (nedenfor). Filerne og kilderne er i `lyd/introtur/`.
- `introtur.css`: stilarket, som motoren selv henter. Delenes "Henter …"-bjælke er væk (turen har sin egen linje). Delenes paneler er skjult, men har stadig deres plads, for delene måler på dem.
- `js/introflag.js`: `introKører()`. Mens den er sand, starter ingen ture (`starterSelv`), guider eller beskeder, og intet gemmes (`fremgang.js`, `guide.js`, "set" i `faenomenskaerm.js`, den sidste del i `main.js`, og panelerne i `paneler.js`: turen er ikke "første gang"). **Ny gemning i en del?** Så skal den også spørge `introKører()`. Testen sammenligner hele localStorage før og efter.

## Startkortet og hentningen på forhånd
- **Den første scene bygges bag startkortet** (`skift(0, tryk)`), så flammen tændes, lige når man trykker.
- Bagefter kører `hentPåForhånd()`: først delene, så de store billeder til Enceladus og Jorden, to ad gangen. Fænomenet siger selv hvilke (`introFiler()`, samlet af `faenomenskaerm.js`). `hentForud(url)` i `js/hentning.js` gemmer dem som blobs, og `hentBillede` og `hentBlob` bruger dem. De kommer først i grafikkortet i deres scene. `stop()` glemmer dem.
- **De to store shadere** (lysbøjningen i Sort hul og i Gådernes lampe, hver sin udgave, 1-3 s på Windows) laves i baggrunden fra den anden scene (`FORUD` og `lavForud` i `js/introtur.js`, `forudLinse` i `js/kosmos/linse.js`), kun hvis browseren kan oversætte i baggrunden. `stop()` slipper dem. **En ny scene med en stor shader?** Skriv den ind i `FORUD`, og kør `introtur-shadere.mjs`.
- **I turen hentes mindre:** Enceladus' klode i 2k (man ser den ikke fra isen) og ingen billeder til Månen ved Jorden (`lavMånen(r, { kort: false })`).
- **Nyt billede i en scene?** Skriv det ind i `introFiler`, ellers hentes det først i scenen. Målt 24. december 2026: Efter Start blev kun to små filer hentet, og intet to gange.

- **Grafikken (kun pc):** Turen låner et trin med `lånGrafik(trin)` i `js/grafiktrin.js`. Intet gemmes, og automatikken holder pause, så grafikken ikke skifter midt i filmen. Knapperne "Normal" og "Høj" skifter det lånte trin, og `stop()` giver brugerens valg tilbage (`lånGrafik(null)`). En del, der bygges bagefter, læser trinnet som ellers (`efterTrin`).
- **4K:** `højSkarphed` har på pc loftet 3 i Høj (før 2). Et 4K-fjernsyn, hvor Windows forstørrer til 300 %, melder 1280 × 720 med `devicePixelRatio` 3 og blev før tegnet i 2560 × 1440. Målt 24. december 2026: Normal giver stadig 2560 × 1440, Høj 3840 × 2160. Et billede af Saturn eller den nye stjerne i 4K kan ikke tages i testbrowseren: Uden grafikkort er scenen ikke klar inden `VENT.maks`.

## Sætningerne og skiltene
*Bygget 25. december 2026 efter jeres valg.*
- **`visOrd(s, t)`** viser både sætningen (`visTekst`) og skiltet (`visSkilt`). Begge er væk det sidste halve sekund, i skiftet og på slutkortet, og "Skjul teksten" skjuler dem begge.
- **Skiltet** (`skilt: [navn, opfordring]`, `skiltFra`) er kun i `HEL` og står øverst til venstre. `skiltNede: true` (bøgerne) sætter det nederst, fordi det ellers ligger oven på bogsiden. Det har ingen kant, for en kant betyder "tryk her". En ny scene skal også have et skilt (testen kræver det i alle scener undtagen den sidste).
- **To sætninger i samme scene** skal have en tom imellem (`[9.8, '']`), ellers skifter ordene med det samme.
- **Skriften** er `fonts/atomlab-film.woff2` (Cormorant Garamond, tykkelse 500), hentet af `hentSkrift()`. Den første scene venter på den i højst 4 sekunder. Klassen `filmskrift` på laget giver både skriften og dens større størrelse, så systemskriften ser ud som før, hvis filen mangler.
- **Den bløde skygge** bag ordene er `::before` og kræver `isolation: isolate`, ellers ligger den bag billedet. `data-scene` på laget er scenens id, så stilarket kan gøre skyggen mørkere i én scene (DNA på højkant, hvor ordene står oven på atomerne).

## Et skift mellem to scener
1. `frys()` tegner én gang til og kopierer billedet til et lærred oven på scenen i samme tur (ellers er kopien sort). Kopien zoomer videre med kameraets fart.
2. `åbnSkærm(id, modul, sted)` i `main.js` lukker den gamle del og starter den nye uden at røre adressen. **Afvigelse fra drejebogen:** `location.replace` bruges ikke. Så tager "genindlæs" turen igen, og enhver anden adresse stopper den (`forladIntro`).
3. Delens dør, `tilIntro(scene)`, stiller scenen op.
4. Der ventes på dørens `klar()`, på shaderne til de dele, der ses, og på tre tegnede billeder. Efter 2,5 s vises "Henter …". Er scenen ikke klar efter `VENT.maks` (30 s, hvor fanen kan ses, for i en skjult fane tegner browseren ikke), springes den over (den sidste vises, som den er). `log()` viser de tre tider i `dele`.
5. `afslør()` toner kopien, det hvide eller det sorte væk, og scenens ur starter.

## Dørene
`tilIntro(scene)` giver `{ klar?(), opdater?(dt, t), slut?(), kunSynligt? }`. `kunSynligt: true` siger, at intet skjult kommer frem i scenen, så dets shadere ikke skal laves (Enceladus gik fra 28 til 17 s i testbrowseren). `egneShadere: true`: Døren har selv lavet dem i `klar()`. I Kosmos og Solsystemet kalder `faenomenskaerm.js` fænomenets egen `intro(scene)`.

| Scene | Dør | Hvad den gør |
|---|---|---|
| Flammen | `js/ild.js` | Rummets lys skrues ned, billedet er sort i `mørkt` sekunder, og flammen tændes efter `tændes`. Bordet er det fra Blender (`?ildbord=gammel` giver det gamle, målene er de samme). `slut()` sætter lyset tilbage |
| DNA | `js/liv.js` | Atomerne med det samme (`gåTil('atomer')`), ingen toning til bånd |
| Stjernen | `js/fusion.js` | Tre låste heliumkerner bliver til carbon på faste tidspunkter (`møde`, `carbon`). Temperaturen stilles til 45, så farven er gylden, og de andre kerner ikke selv smelter sammen. De andre kerner starter ikke foran `NÆR` (kameraets side) og glider ud af midten, set fra kameraet (`gørPlads`), så de aldrig dækker carbonkernen. Glimtet er mindre og kortere end i Stjerneovnen. `slut()` sætter ovnen tilbage |
| Supernova | `js/kosmos/supernova.js` | Stjernen synker sammen og eksploderer efter `bum` sekunder, uden snit og lag. Scenen venter, til skyens kort er tegnet ([supernova.md](supernova.md)) |
| Sort hul | `js/kosmos/sorthul.js` | Skjuler navnene og venter på linsens shader (`klar`) |
| Ny stjerne | `js/kosmos/stjernefoedsel.js` | Skyen er faldet sammen i `fra` sekunder og står stille (`holdt`), til scenen begynder. Stjernen og planeterne laves skjult med det samme, så der ikke laves shadere midt i scenen. Stjernen tænder 15 s efter skyens start, altså efter 15 − `fra` sekunder. Uden tekster og kameraets egne ture (`iFilm`), med mindre prikker og svage stråler |
| Saturn | `js/kosmos/saturn.js` | Kameraet er bag Saturn, og vinklen fra Saturn til Solen vokser (`fri`, grader), så Solen kommer frem bag kanten og ud ved ringene. Ingen baner og navne, og månernes kort hentes ikke |
| Enceladus | `js/maaner/staamaaner.js` | Står på isen med det samme (`ståNu`) og løfter blikket (`blik`) |
| Stregkoden | `js/lys.js` | Røret med hydrogen er mørkt og tændes efter `tændes` sekunder. `bord.film(langs)` skjuler flammen, lampen og saltene, gør prismets glas mat (ellers spejler det røret som en lysende kugle) og lader lyset være `langs` sekunder om vejen fra prismet til væggen. Spektret regnes én gang på forhånd, så det første billede med lys ikke hakker. Intet kommer på tavlen. `slut()` sætter bordet tilbage |
| Gåderne | `js/gaader.js` | `visFilm` i `js/gaader/skinne.js`: alle lysene er tændt, og kameraet følger `rejse` (`pos`: pladsen på stien, `frem`: så mange pladser foran kigger det, `d`: afstanden, `h` og `mod`: kameraets og målets højde). Shadere og billeder laves, mens skinnen er skjult. `kamera` bruges ikke |
| Bøgerne | `js/opdagelser.js` | Hylden i 3D fra `js/bog/intro-hylde.js` (nedenfor), som kun hentes til turen |
| Solopgang | `js/kosmos/jordkloden.js` | Kameraet hænger på natsiden. Tidspunktet er fast (24. december 2026 kl. 23 UTC), så Europa ligger i mørket. `dag: true` (hele turen): Bag slutkortet glider kameraet over Nordpolen til dagsiden på 11 sekunder |

## Lyden (`js/introlyd.js`, tabellerne i `js/data/introlyd.js`)
*Bygget 25. december 2026. Turen kalder `følg(fase, nr, tid)` i hvert billede. Resten regner motoren selv ud.*
- **Musikken følger turens ur:** Scenen og dens tid giver et sted i turen (`Tp`), regnet med 1,2 s mellem to scener (`GAB`), og det giver stykket og stedet i det. Derfor virker "Næste", tilbage og "Se den igen" uden særlige regler. Når en scene begynder, flyttes musikken kun, hvis den er over 1 s bagud eller for langt foran (`FORAN`: 8 s, i solopgangen 1,5 s).
- **Sammenstødet i Stjernen er Glasset** (jeres valg 25. december 2026). Tonen vokser op før slaget, så filen begynder 0,7 og 1,6 s før (`nul`). **Skift det:** Lav filerne med `lav_filer.py <arbejdsmappe> <VCSL> <bud> kun`, sæt linjen, den skriver, ind i `STØD`, ret `SAMMENSTØD` og `ned` (sidste to tal i `OVER` i `lav_sammenstoed.py`), og slet de gamle `stoed-*.mp3`. Vælges tordenen, skal National Park Service nævnes i "Om AtomLab".
- **En ny scene eller en ny længde:** Stykkerne er bundet til en scene og et sekund i den (`ved`), så chokket bliver ved med at falde på `bum`. Men overgangene mellem stykkerne er valgt efter musikken, så lyt turen igennem igen.
- **To scener mere** (25. december 2026, stregkoden og gåderne, 30 s): Steppen spiller nu 66 s i stedet for 34. Dér slutter dens melodi, og styrken er lavest (målt), og toppen i Morgenstemning rammer stadig "Du er lavet af stjerner". De første 34 s af filen er uændrede, så den korte tur lyder som før. **Ingen har hørt den nye overgang endnu.**
- **Den korte tur** har sin egen liste (`MUSIK.kort`). Stederne er valgt efter målinger af styrke og toner. Ingen har hørt den korte endnu (brugeren har hørt hele turen 25. december 2026).
- **Eget `AudioContext`**, lavet i trykket på Start, så turens pause og en skjult fane kan stoppe det hele (`suspend`). `stop()` toner ud over 0,3 s og lukker det. Er lyden slukket, hentes intet.
- **De gamle lyde** fra Web Audio (`js/lyd.js`) er stille i turen: flammen, sammenstødene, supernovaen og den nye stjerne.
- **Loftet til sidst** (`DynamicsCompressorNode`) skruer selv 1,7 dB op, og det tages fra igen (målt).
- **Hukommelsen:** Kun det stykke, der spiller, det næste og lydene i to scener er pakket ud ad gangen.
- **En fejl i lyden** stopper aldrig filmen: `følg` fanger den, skriver en advarsel og lukker lyden.
- **Hør den uden billeder:** `node tests/vaerktoejer/introtur-lyd.mjs <hel|kort> <fil.wav>` optager lyden, som motoren spiller den, og skriver, hvornår hvert stykke begynder.
- **Se og hør hele turen som film:** `node tests/vaerktoejer/introtur-helfilm.mjs <mappe> 25` tager billederne i jævn fart med tekster og overgange, og de passer til lyden fra `introtur-lyd.mjs` (se `tests/docs/vaerktoejer.md`).

## Bøgerne (`js/bog/intro-hylde.js`)
Kameraet glider bagud i tiden fra Bohr (1913) til Huygens (`x = 0`). Hans bog glider ud, åbner sig og blader til den ægte side 47 fra 1659, og hans egen tegning af Saturn rejser sig fra papiret og får farver. Tiderne (`UD`, `ÅBN`, `BLADE`, `BLÆK`, `REJS`, `FARVE`) passer til kameraets nøgler i `BOEGERNE` (`js/data/introtur.js`). Ændres de ene, skal de andre også. Teksten er væk efter 7,2 sekunder, så den ikke står oven på siden.
- **Skift til en model fra Blender:** `lavReol(ting, bøger)` er alt det, der står stille (planker, gamle bøger, årstal), og `lavBind(ting, b, billeder)` er én bog med `åbn(φ)`. Resten bruger kun målene `BRED`, `HØJ`, `TYK` og `AFSTAND`. Planken er `y = 0`, og omslagene vender mod `+z`.
- **Omslagene** tegnes på et lærred ud fra `byggede()` (portrættet i en oval, titlen, navnet og `stil`), så en ny bog kommer med af sig selv. Det andet billede har tre tal: højden (rød), ruheden (grøn) og metal (blå). Guldet er kun halvt metal, ellers er titlerne sorte, når der ikke er noget at spejle.
- **Få shadere:** Alle faste ting bruger `materiale()`, så de deler samme slags. De laves i `klar()`, mens hylden er skjult, og alle billeder lægges i grafikkortet (`ejer.billeder()`), så intet nyt laves midt i scenen (`tests/introtur-hylde.mjs`). Siderne og træet hentes som `ImageBitmap` (`vendt`), der ikke pakkes ud igen på hovedtråden, og bagsiderne har de samme indstillinger som forsiderne, så de deler ét billede i grafikkortet. `compile` får gruppen uden lamper (`udenLamper`), ellers tælles de to gange, og shaderne passer ikke ([målingen](../maalinger/introtur-iris-xe-2026-12-24.md)). Før ventede turen på ét materiale pr. billede (24 s i testbrowseren, nu 5-7 s).
- **Reolen tegnes sidst** (`g.renderOrder = 1` i `lavReol`), så det, der er skjult bag bøgerne, springes over. Billedet er helt ens, men ca. en tredjedel billigere.
- **Saturn (`lavSaturn`)** er en rigtig kugle og ring med stregerne fra et kobberstik. `uFlad` 1 er tegningen på papiret, og `uFarve` 1 er Saturn i farver. Målene i `TEGNING` er målt på billedet af siden. `udenTegning` lægger papirets farve over den trykte tegning, når den rejser sig.
- **Snydt med:** Til venstre for side 47 ligger side 16 (Saturn uden arme i januar 1656). I den rigtige bog er det side 46, som vi ikke har. Farverne og Cassinis deling i ringen kunne Huygens ikke se. Bindene er vores egne.
- **Bagefter** er hylden væk, og rummets lys og skygger er som før (`slut()`, tjekkes i testen).

## Slutkortet
Står nederst på Jordens mørke side (midt i billedet lå navnet oven i den lyse kant). Sætningen om de 50 kilo står i `SLUT`, og længden på startkortet regnes ud af scenerne. Hele turen slutter med "Hvor vil du hen?": knapperne har `data-gaa` (js/gaa.js) eller `data-hash`.

## I scene3d.js
- `verden.helSkærm`: billedet står midt på hele skærmen, uanset delens vindue.
- `verden.stille`: turens pause (`dt` er 0 for alt).

## Værktøjer
- `node tests/vaerktoejer/introtur-kig.mjs <scene> [pc|tablet|hoejkant|telefon|lille] [tidspunkter] [JSON til scenen]`: billeder af én scene. Flere kan køre samtidig. `ROLIG=1` foran er "reducer bevægelse". `MERE='&ildbord=gammel'` foran lægger noget til adressen.
- `node tests/vaerktoejer/introtur-film.mjs [størrelse]`: hele turen som billeder, ventetiderne, de hentede filer og et tjek for sorte blink. Med tre scener i `lille` tog den ca. et minut. Vælg listen med `LISTE=kort` foran `introtur-kig` og `introtur-ark` (ellers hele turen).
- `node tests/vaerktoejer/introtur-ryk.mjs <fra scene> <til scene> [sekunder] [pc|tablet]`: ryk, nye shadere og nye teksturer i rigtig tid (ca. 30 s for to scener). `ADRESSE=` foran måler en anden udgave, fx main. Kør intet andet samtidig.
- `node tests/vaerktoejer/introtur-shadere.mjs [scener] [ms for linsen]`: efterligner en pc, der oversætter shadere i baggrunden (Windows), og skriver hvert frys: en shader, der blev brugt, før den var klar (ca. 30 s).
- `node tests/vaerktoejer/introtur-4k.mjs <scene> <tidspunkter>`: billeder i 3840 × 2160 med Høj uden grafikkort (scenen bygges i et lille vindue, som så gøres stort).
- `node tests/vaerktoejer/introtur-ark.mjs [pc|tablet|hoejkant|telefon] [rolig]`: hele turen i ét ark (startkortet, to billeder af hver scene og slutkortet) på 1-3 minutter. `rolig` er "reducer bevægelse". Tag det ark, før en ændret scene merges.

## Testen og testadgangen
- `tests/introtur.mjs` (32 tjek, ca. 145 s, én del ad gangen, og navnet på en del, fx `shadere`, kører kun den. Fem om lyden, én om en skjult fane, én om shadere, der fryser siden, tre om skiltene: de er i alle scener og aldrig oven på sætningen, og fire om vejen ind fra forsiden og ud igen, `fraForsiden`): hele turen med Høj fra startkortet til en af de ni knapper, at den nye stjerne tænder i scenen, at hylden har alle bøgerne og rydder op efter sig, og for den korte udgave hele turen fra Start til slutkortet, pause, næste og Stop midt i et skift, at intet gemmes, at midten er fri om carbonkernen, og at Ilds lys, Månen ved Jorden og Stå på månerne er som før bagefter.
- `atomlabTest.introtur` findes kun, mens turen er åben: `tilstand()` (`fase`: start, skifter, kører eller slut, `id`, `tid`, `stille`, `tekst`, `skilt`), `ord(nr, t)` (ordene i en scene oven på startkortet, uden at den bygges), `begynd(nr)`, `næste()`, `pause(til)`, `tilTid(t)` (spoler i scenen), `log()` (tiderne for hvert skift), `ider()`, `sekunder()`, `forhånd()` (alt er hentet), `lyd()` (`ctx`, `stykke`, `sted`, `spillet`, `afkodet`) og `udgang()` (til at måle på lyden).
