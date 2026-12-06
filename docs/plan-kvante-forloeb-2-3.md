# Plan: Kvantefysik forløb 2 "Atomets toner" og forløb 3 "Gennem bakken"

*Skrevet 2. december 2026 af Opus (spor Kvantefysik) efter jeres go samme dag ("planlæg forløb 2 og 3"). **Kun plan, ingen kode.** Bygningen venter på jeres svar på spørgsmålene nederst og et go til planen. Grundlaget: [drejebogen](drejebog-kvantefysik.md) afsnit 1, 2, 4, 5 og 9 med "Jeres svar", [E7-noterne](fable/E7-kvantefysik-noter.md) afsnit 3 punkt 3-5 og 7-8, [faktagrundlaget](fakta-kvantefysik.md) afsnit 2, 3, 7 og 8, [drejebog-lys.md](drejebog-lys.md) afsnit 6, [Retningen](retning.md), [Stilguiden](stilguide.md) (især B9-B20 og C), tjekliste D og [prøven 1. december](proeven-svar-2026-12.md). Drejebogen rettes ikke. Det, der ændres i forhold til den, står her.*

## 1. Kort
- **To nye ture i Kvantefysik**, hver med sin egen lille scene og sit eget laboratorium, som Livs fire ture (`js/liv.js` med `liv-ordene.js` osv.). Bænken fra forløb 1 bliver, som den er.
- **Forløb 2 kan bygges nu uden Lys** (afsnit 4): Kvantefysik bygger "trappen" (hydrogen med energitrinene) som et modul, Lys' "Hvorfor?"-kort kan genbruge senere. Lys står som nr. 6 under "Ikke startet" i køreplanen, så at vente ville tage mange uger.
- **Begge forløb følger den samme tanke som forløb 1:** Det, der er en bølge, tegnes som en bølge, og det, man finder, er én prik. Protonen i forløb 3 tegnes altså ikke som en kugle, der triller igennem (det følger jeres svar 2).
- **Ca. 5 PR'er:** 2 til forløb 3 og 3 til forløb 2 (afsnit 6). Anbefalet rækkefølge: forløb 3 først (spørgsmål 2).
- **Ingen retningsvalg** (ingen ny del, intet nyt spor, Retningen ændres ikke). Men to ting ændrer et svar, I har givet før (spørgsmål 1 og 3), og dem skal I tage stilling til.

## 2. Forløb 3: "Gennem bakken"
**Kernesætningen** (uændret fra drejebogen): "En bølge stopper ikke brat ved en forhindring. Derfor kan en partikel en sjælden gang dukke op på den anden side, og uden det ville Solen ikke lyse."
**Det første wow er:** En proton dukker op bag en bakke, den ikke havde energi nok til at komme over, og kuglen lige før kom aldrig over.
**Noget, man selv finder:** I laboratoriet slipper elektronen næsten altid igennem den samme bakke (den er ca. 1.800 gange lettere end protonen), og kuglen aldrig.

### Scenen "Bakken" (3D)
- En skinne set fra siden med en glat bakke på midten og en affyrer til venstre. Til venstre og højre for bakken står en lav "fanger" hver, med tællerne "Tilbage: n" og "Igennem: n" på skiltet øverst i midten (stilguiden B12, som `js/kvante/skilt.js`).
- **Kuglen** tegnes og triller op og ned igen (fysik med tyngde, så den vender før toppen).
- **Protonen og elektronen** tegnes som en bølgepakke: et lysende bånd, der løber mod bakken. Inde i bakken bliver båndet hurtigt svagere (en glød, der toner ud), og bagefter løber en stor pakke tilbage og en lille videre. Så tændes én prik i den ene fanger. Det er forløb 1's billede ("bølgen breder sig, partiklen findes ét sted") brugt igen.
- **Trin 4** gør bakken til *frastødningens bakke* mellem to protoner: Den ene står lysende bag bakken, og den, der slipper igennem, smelter sammen med den (et glimt). Samme form som grafen i Stjerneovnen.
- Mærker i scenen (B14, B18): "Inde i bakken: bølgen bliver svagere", "På vej: en bølge (tegnes ikke som en kugle)".

### Modellen (ren data, testes i Node)
- Chancen for at slippe igennem er ca. e^(−2κL) med κ ∝ √(m·(V−E)) (faktagrundlaget afsnit 3). Spillets tal vælges, så **protonen ved standardbakken giver ca. 1 ud af 20** (2κL = 3), og **dobbelt så tyk bakke giver ca. 1 ud af 400** (e⁻⁶). Elektronen har κ ca. 43 gange mindre (√1836) og slipper næsten altid igennem. Kuglen: aldrig.
- Over toppen (E > V) kommer alle over. "Ærligt talt" siger, at en bølge også kan prelle af, når den har energi nok, og at det er udeladt.
- Prikkerne trækkes med et fast frø, som på bænken, så testene kan regne på dem.
- Pakken er tegnet efter formlen, ikke regnet med Schrödingers ligning. Det siges i "Ærligt talt".

### Turen (gæt, gør, så)
| Trin | Spørg | Gæt | Gør | Så |
|---|---|---|---|---|
| 1 `kugle` | En kugle triller mod en bakke, men har for lidt fart til at nå toppen. Hvor ender den? | *Den kommer tilbage* / *Nogle kommer over* | Hold Skyd nede, til 10 kugler er sendt af sted | Alle 10 kom tilbage. En kugle med for lidt fart kommer aldrig over. |
| 2 `proton` | Nu en proton med lige så lidt energi. Den er en bølge, ligesom elektronen på bænken. Kan den komme om på den anden side? | *Aldrig, som kuglen* / *En gang imellem* | Hold Skyd nede, til 100 er sendt af sted (de første med bølgen tegnet) | Nogle få dukkede op bag bakken. Bølgen stopper ikke brat: Den bliver svagere inde i bakken, og lidt af den når igennem. Det hedder tunneleffekten. `mereSpørg` "Kom den over toppen?": Nej. Den har lige så meget energi bagefter. Bølgen rækker gennem bakken, og så er der en lille chance for at finde protonen på den anden side. |
| 3 `tyk` | Nu gør vi bakken dobbelt så tyk. | *Halvt så mange igennem* / *Næsten ingen igennem* | Træk i bakkens kant ved den gule ring (målet er rundt, B5). Så skydes 100 | Næsten ingen. Lidt tykkere bakke giver mange gange færre igennem. |
| 4 `solen` | I Solens midte er der ca. 15 mio. °C. Bakken er nu frastødningen mellem to protoner. | *Mange kommer over* / *Ingen kommer over* | Skru op til 15 mio. °C ved den gule ring, og hold Skyd nede | Ingen kom over: Protonerne har flere hundrede gange for lidt energi. Men nogle slap igennem og smeltede sammen. Uden tunneleffekten ville Solen ikke lyse. `mereSpørg` "Hvorfor brænder Solen så ikke ud med det samme?": Når to protoner er sluppet igennem, skal den ene også nå at blive til en neutron, og det sker meget sjældent. Derfor varer Solen i milliarder af år. |

- **Introduktionen** (`om`): "hvordan en partikel kommer gennem en bakke".
- **Opsamlingen** (udkast, faktatjekkes): *Hvorfor er det spændende?* "En partikel kan dukke op et sted, den ikke har energi nok til at nå. Det er den samme bølge, som lavede striberne på bænken." *Hvad betød det?* "I det små: Et tunnelmikroskop kan se enkelte atomer, og din telefon gemmer billeder ved at lade elektroner slippe gennem et tyndt lag. I det store: Uden tunneleffekten ville Solen ikke lyse." Den må ikke gentage forløb 1's opsamling (M7) eller Stjerneovnens tekster.
- **Veje:** "Leg frit med bakken", "Se Solen lave helium" (Stjerneovnen) og "Prikker bliver til striber" eller "Atomets toner", hvis den ikke er taget. Ingen vej til forløb 4, før det findes (A9).
- **Ord:** `tunneleffekt` findes. Ingen nye (drejebogen afsnit 6). Ordets tekst tjekkes for fælden "låner energi" (den er fri for den i dag).
- **Ærligt talt** (faktagrundlaget afsnit 8): Bakken er en tegning af frastødningen. Her slipper 1 ud af 20 igennem, i Solen langt færre (ca. 1 ud af 200 millioner i ét sammenstød ved typisk fart). Bølgen er tegnet efter en formel. **Og Stjerneovnen:** Grafen dér siger, at 26 % af protonerne *i spillet* kommer over. Turen siger "ingen", så "Ærligt talt" i begge dele skal sige, at Stjerneovnens bakke er sat ned i spillet.

### Laboratoriet bagefter (højst fem valg fremme)
*Skyd med* (kugle, proton, elektron), *Bakkens tykkelse*, *Bakkens højde* (eller fart), kontakten *Vis bølgen* og *Skyd*/"Forfra". Højre panel: titel, ét tal ("Chance: ca. 1 ud af 20"), højst tre sætninger og højst fire spørgsmål: "Hvordan ved vi det?" (Gamow, Gurney og Condon 1928 og alfahenfald), "Kan jeg gå gennem en væg?" (nej, chancen er alt for lille for store ting), "Hvordan ser man et atom med det?" (tunnelmikroskopet, Binnig og Rohrer 1981) og "Hvor lang tid tager det?" (omstridt, ikke hurtigere end lyset).

## 3. Forløb 2: "Atomets toner"
*Turen herunder blev lavet om fra bunden 6. december 2026 efter prøven på tabletten: se "Omarbejdningen" nederst. Scenen og laboratoriet er stadig som beskrevet.*
**Kernesætningen** (gjort mindre efter E7 punkt 4, **kræver jeres go**, spørgsmål 3): "En bølge, der er spærret inde, kan kun have bestemte former. Derfor har atomet energitrin, og elektronen falder ikke ind i kernen, fordi der ikke er noget trin under det nederste."
**Det første wow er:** Strengen står næsten stille ved de fleste toner, men ved bestemte toner svinger den pludselig kraftigt med 1, 2 eller 3 buer. Og atomet gør det samme med lys.
**Noget, man selv finder:** I laboratoriet giver faldet fra trin 4 til 2 et blågrønt lys, og fra 5 til 2 et blåt.

### Scenen "Strengen og trappen" (3D)
- **Strengen:** en lysende streng spændt mellem to stolper, drevet af en lille motor i den ene ende med en skyder for tonen. Mellem de rigtige toner rokker den kun lidt og uroligt. Ved de rigtige toner står den som en stor, rolig bølge med 1, 2 eller 3 buer, og der lyder en tone (de små lyde, DESIGN.md). Det er sådan, en rigtig drevet streng gør (resonans), og det er det samme greb som lyset i trin 2: Kun bestemte værdier "svarer".
- **Trappen** (`js/kvante/trappe.js`, et modul uden kendskab til Kvantefysiks tilstand, så Lys kan bruge det): hydrogenatomet som en sky af prikker (1s, 2s og 3s fra `prøver` i `js/data/orbitaler.js`) og ved siden af en trappe med trinene i de rigtige forhold (−13,6 eV/n², så de ligger tættere foroven, faktagrundlaget afsnit 8). En lysende markør på trappen viser trinet. **Elektronen hopper ikke som en kugle:** Skyen skifter form og størrelse, når den skifter trin.
- **Lyset:** en stråle med en farveskyder, der går fra rødt over violet til ultraviolet (mærket "ultraviolet: kan ikke ses, tegnet lilla"). Forkert farve går lige igennem og rammer væggen bag. Den rigtige stopper i atomet, og elektronen løftes.
- **Dalen** (trin 4): skyen med en skyder for størrelsen og en energimåler med en kurve, der har en bund. To søjler viser de to dele: bevægelse (stiger, når skyen klemmes) og kernens træk (energien falder, jo tættere på). Modellen er den rigtige for 1s: E(a) = 13,6 eV · ((a₀/a)² − 2·a₀/a), med bunden ved a = a₀ = 0,053 nm og −13,6 eV (E7 punkt 5).

### Turen (gæt, gør, så)
| Trin | Spørg | Gæt | Gør | Så |
|---|---|---|---|---|
| 1 `streng` | En streng er spændt fast i begge ender, og en motor ryster den. | Svinger den kraftigt ved alle toner? *Ja* / *Kun ved nogle* | Træk i tonen ved den gule ring, og find tre toner, hvor strengen svinger kraftigt | Kun ved bestemte toner: 1, 2 eller 3 hele buer passer mellem de faste ender. Hver form har sin egen tone. |
| 2 `loeft` | Elektronens bølge er spærret inde af kernens træk. Den kan også kun have bestemte former, og hver har sin energi: et energitrin. | Kan elektronen få en energi midt mellem to trin? *Ja* / *Nej* | Send lys ind i hydrogen. Træk i farven ved den gule ring, til elektronen løftes | Kun bestemte slags lys løftede den, og de var ultraviolette. Lys med en energi midt imellem går lige igennem. `mere`: Fra det nederste trin skal der meget energi til, mere end synligt lys har. |
| 3 `fald` | Elektronen er løftet til trin 3. Den falder af sig selv ned igen og sender lys ud. | Hvilken farve får lyset, når den falder fra trin 3 til 2? *Rød* / *Blå* / *Alle farver* | Tryk på elektronen på trin 3 | Rødt, præcis den farve, der passer til springet. Hvert grundstof har sine egne trin og derfor sine egne farver (natrium lyser gult). |
| 4 `bund` | Elektronen er på det nederste trin, og kernen trækker i den. Hvorfor falder den ikke helt ind? | *Den kredser så hurtigt, at den ikke falder (som Månen)* / *Der er ikke noget lavere trin* | Træk skyen mindre og større ved den gule ring, og find bunden af energien | Klemmer du skyen, stiger bevægelsen mere, end kernens træk giver. Bunden af dalen er det nederste trin, og der er intet lavere at falde ned til. Svaret til "Månen": I det nederste trin drejer elektronen slet ikke rundt. Kredsede den, ville den sende lys ud og falde ind på under en milliardtedel sekund. |

- **Introduktionen** (`om`): "hvorfor atomet har trin".
- **Teksterne i tabellerne er udkast.** De skæres ned til højst to sætninger på skærmen (E7 punkt 7), når de skrives, og alt over det står i `mere`.
- **Natrium** er kun en linje i Så i trin 3 (E7 punkt 4), ikke et trin. Linket til Lys kommer, når Lys findes.
- **Opsamlingen** (udkast): *Hvorfor er det spændende?* "Uden trinene ville alle atomer falde sammen på under en milliardtedel sekund. Trinene giver atomerne deres størrelse." *Hvad betød det?* "I det små: Hvert grundstof har sine egne farver, en slags stregkode. I det store: Verdens mest præcise ure tæller et spring mellem to trin i cæsium, og det er dem, der bestemmer, hvor langt et sekund er." Forløb 1's opsamling siger allerede "derfor har atomer skaller", så den gentages ikke (M7).
- **Veje:** "Leg frit med strengen og trappen", "Se skyerne i 3D" (Værkstedet med "Elektronsky" slået til) og "Gennem bakken".
- **Ord** (højst to pr. trin): **energitrin** (nyt i Ordbogen, trin 2). "Spektrallinje" kommer med Lys. "Orbital" og "elektronsky" bliver i Værkstedet (E7 punkt 4).
- **Ærligt talt:** Strengen svinger i én retning, atomet i tre. Trinene er tegnet i de rigtige forhold, men atomet er forstørret mange millioner gange. Ultraviolet er tegnet lilla. Skyerne er prikker, der viser, hvor chancen er stor.

### Laboratoriet bagefter
*Venstre (fem valg):* tonen (strengen), farven (lyset), trinet, skyens størrelse og "Forfra". *Højre:* titel, ét tal (trinets energi eller lysets bølgelængde), højst fire spørgsmål: "Hvordan ved vi det?" (Bohr satte trinene som en regel i 1913, forklaringen kom i 1925-26, og et spring i ét atom blev set i 1986), "Sker springet på ingen tid?" (nej, 2019), "Hvorfor har natrium andre farver?" og "Hvad er et atomur?". eV hører til i "Vil du vide mere?" (Retningen, punkt 5).

## 4. Forløb 2 og Lys' "Hvorfor?"-kort
I svarede 14. november 2026, at "Elektronens trin" er et "Hvorfor?"-kort i Lys (kun hydrogen), og at forløb 2 genbruger scenen i sit trin 3. Kortet findes ikke, og Lys er ikke startet (nr. 6 under "Ikke startet").
- **Min anbefaling:** Byg forløb 2 nu. Kvantefysik bygger trappen som et selvstændigt modul (`js/kvante/trappe.js`, kun hydrogen, med farverne fra én fælles funktion fra bølgelængde til skærmfarve, som Lys' drejebog afsnit 4 ønsker). Når Lys bygges, genbruger dens kort trappen. **Delingen fra jeres svar holder:** Kvantefysik viser *hvorfor* der er trin, Lys viser *hvad* man ser (stregkoden), og hverken spektrallinjer, prismet eller helium kommer ind i forløb 2. Kun rækkefølgen af, hvem der bygger trappen, vender.
- **Hvorfor ikke vente:** Forløb 2's wow er strengen og bunden af dalen, ikke kortet. Trin 3 bruger kun ét fald (3 → 2, rødt), og det kan trappen vise alene.
- **Kan det bygges helt uden trappen?** Ja, men så mister trin 2 og 3 deres billede, og det er netop dem, der binder strengen til atomet. Det anbefaler jeg ikke.
- Lys' drejebog afsnit 6 skal have én linje, når I har svaret: "Trappen findes i `js/kvante/trappe.js` (bygget af Kvantefysik forløb 2), kortet genbruger den."

## 5. Fakta, der skal faktatjekkes (læs [fælderne](erfaringer/fakta-faelder/tid.md) under Kvantefysik først)
**Forløb 3** (i [faktatjek-bakken.md](fakta-kvantefysik/faktatjek-bakken.md), ny fil): chancen e^(−2κL) og at den falder så brat med tykkelsen; protonen ca. 1.836 gange tungere end elektronen; Solens midte ca. 15 mio. °C; "flere hundrede gange for lidt energi" (ca. 400, **ikke** "for langsomme", E7 punkt 3: farten er kun ca. 20 gange for lille); 1 ud af 200 millioner ved typisk fart; den svage kernekraft står for det meste af ventetiden (fælden); Gamow, Gurney og Condon 1928; tunnelmikroskopet (Binnig og Rohrer 1981, Nobelpris 1986, ca. 10 gange mindre strøm pr. 0,1 nm); flash-hukommelse; tunneltiden er omstridt (Ramos m.fl. 2020: E7 siger 0,61 ms, faktagrundlaget 0,62 ms, så skriv ikke tallet, eller slå det op). Fælderne: "låner energi", "graver sig igennem", "hurtigere end lyset", "går gennem en væg".
**Forløb 2** (i [faktatjek-toner.md](fakta-kvantefysik/faktatjek-toner.md), ny fil): en drevet streng svinger kraftigt kun ved bestemte frekvenser (resonans, hele antal halve bølgelængder); hydrogens trin −13,6 eV/n²; **fra det nederste trin løfter kun ultraviolet lys** (121,6 nm til trin 2 og 102,6 nm til trin 3, Lyman-serien), mens synligt lys kun kommer fra fald ned til trin 2 (656,3 nm rød, 486,1 blågrøn, 434,0 blå, 410,2 violet); 1s-skyen ved 0,053 nm; E(a)-kurven for 1s; "ingen omdrejning i det nederste trin" (impulsmoment 0); faldet på 1,6 × 10⁻¹¹ s; Bohr 1913 og Heisenberg og Schrödinger 1925-26; spring i ét atom 1986; springet tager tid (Minev m.fl. 2019); cæsium og sekundet (9.192.631.770); natriums gule linje er et skift inden for samme skal (fælden i tid.md, så skriv "andre trin", ikke "skaller"). **Ny fælde** (skrives i fakta-faelder/tid.md, når den er slået op): "Lys løfter elektronen i hydrogen" er kun sandt for ultraviolet lys fra det nederste trin.
**Ordbogen:** `energitrin` skrives ud fra faktagrundlaget afsnit 7 ("Skriv i stedet"), og "energiniveau" nævnes som lærebøgernes ord.
Op til ca. 15 påstande pr. PR tjekker sessionen selv (`/faktatjek`). Forløb 2 har flere, så PR T3 bruger en Sonnet-hjælpeagent til kilderne, og Opus vurderer (CLAUDE.md).

## 6. PR'erne
*Model: Opus, effort høj (fysik og fakta). En ny session pr. PR. Hver PR får 5-10 tjek, `--ændret`, skærmbilleder på 892×412, 844×390 og 1024×768 af det, der er ændret, og en linje i [Ikke afprøvet](ikke-afproevet.md).*

| PR | Hvad | Filer (nye med fed) | Størrelse |
|---|---|---|---|
| **B1** | Bakken: scenen, modellen, laboratoriet og listen over ture i Kvantefysik (som Livs `liv-forløb-liste` og "↻ Tur"-listen) | **`js/kvante-bakke.js`**, **`js/kvante/bakke.js`**, **`js/data/kvante-bakke.js`**, `js/kvante.js` (listen og skiftet mellem scenerne), `index.html` og `style.css` (blokken for `#kvante`), `js/main.js` (`ud.kvante` får flere ture) | mellem |
| **B2** | Turen "Gennem bakken" og linkene (Stjerneovnens `HVORFOR.tunnel`: "Prøv tunneleffekten selv", Ordbogens `tunneleffekt`) | **`js/data/forloeb/kvante-bakken.js`**, `js/data/forloeb/liste.js`, `js/kvante-bakke.js`, `js/data/hvorfor.js`, `js/data/ordbogliste.js`, **`tests/kvante-bakken.mjs`** | lille til mellem |
| **T1** | Strengen og trappen: scenen og laboratoriet (uden dalen) | **`js/kvante-toner.js`**, **`js/kvante/streng.js`**, **`js/kvante/trappe.js`**, **`js/data/kvante-toner.js`** | mellem |
| **T2** | Dalen: skyens størrelse, energikurven og de to søjler | `js/kvante-toner.js`, `js/data/kvante-toner.js` | lille |
| **T3** | Turen "Atomets toner", ordet `energitrin` og linket fra Værkstedets "Elektronsky" | **`js/data/forloeb/kvante-toner.js`**, `js/data/ordbog.js`, `js/vaerksted.js` (kun linket), **`tests/kvante-toner.mjs`** | mellem |

- **Rækkefølgen** (spørgsmål 2): B1, B2, prøven med jeres søn (eller samtidig), T1, T2, T3, prøven. Listen over ture kommer i B1, så forløb 2 bare sættes ind i den.
- **Vises kun, det der findes** (A9): Før T3 står kun "Prikker bliver til striber" og "Gennem bakken" i listen.
- **Lag-budgettet:** Hver scene har sit eget højre panel (højst fire spørgsmål), så bænkens fire kort (`KVANTE_KORT`) bliver, hvor de er.
- **Testadgang:** `testAdgang` i `js/kvante-bakke.js` og `js/kvante-toner.js` (chancen, tællerne, trinet, skyens størrelse), skrevet i `docs/kode/testadgang-2.md`. Koden beskrives i `docs/kode/kvante.md` (deles i `kvante-2.md`, hvis den går over ca. 20 KB, den er 19,5 KB i dag).

## 7. Prøven (tre spørgsmål pr. forløb)
- **Forløb 3** (uændret fra drejebogen afsnit 7): Hvad gør en kugle ved en bakke, den ikke har fart nok til, og hvad gør en proton? Hvad sker der, når bakken bliver lidt tykkere? Hvorfor kunne Solen ikke lyse uden tunneleffekten?
- **Forløb 2** (skrevet om 6. december 2026 til den nye tur): (1) Hvorfor kan en guitarstreng kun give bestemte toner, og hvad har elektronen til fælles med den? (2) Hvad sker der, når elektronen falder et trin ned, og hvorfor er lyset kun bestemte farver? (3) Hvorfor falder elektronen ikke ind i kernen? Og et spørgsmål, hvor han skal *bruge* det: "Natrium har andre trin end hydrogen. Hvad betyder det for lyset fra natrium?" (andre farver, natrium lyser gult).

## 8. Prompterne til byggesessionerne
*Start først, når I har sagt go til planen. Kopiér én ad gangen til en ny session (Opus, effort høj).*

**B1:**
> Spor Kvantefysik · B1 "Bakken" (forløb 3, PR 1 af 2). Læs CLAUDE.md, `docs/lige-nu/kvantefysik.md`, `docs/plan-kvante-forloeb-2-3.md` afsnit 1, 2, 5 (forløb 3) og 6, `docs/kode/kvante.md`, tjekliste D og E, og fælderne under Kvantefysik i `docs/erfaringer/fakta-faelder/tid.md`. Se, hvordan Liv har flere ture i én del (`js/liv.js` omkring "↻ Tur" og `liv-forløb-liste`, og `js/liv-ordene.js`). Byg scenen "Bakken", modellen i `js/data/kvante-bakke.js` (testes i Node), laboratoriet og listen over ture i Kvantefysik. Ingen tur endnu. Faktatjek panelets tekster i `docs/fakta-kvantefysik/faktatjek-bakken.md`. 5-10 tjek, `--ændret`, skærmbilleder af den nye scene. Få et go, før du går i gang.

**B2:**
> Spor Kvantefysik · B2 turen "Gennem bakken" (forløb 3, PR 2 af 2). Læs CLAUDE.md, `docs/lige-nu/kvantefysik.md`, `docs/plan-kvante-forloeb-2-3.md` afsnit 2, 5 og 7, `docs/kode/kvante.md` (afsnittet om Bakken fra B1), stilguiden B9-B20, tjekliste D og `js/data/forloeb/kvante.js` som mønster. Skriv turen i `js/data/forloeb/kvante-bakken.js`, trin 4 med frastødningens bakke, opsamlingen og linkene fra Stjerneovnen og Ordbogen. Faktatjek alle tekster (`/faktatjek`, læs fælderne først, især "for langsomme" mod "for lidt energi" og den svage kernekraft). Test `tests/kvante-bakken.mjs` og `forloeb-plads`. Få et go, før du går i gang.

**T1:**
> Spor Kvantefysik · T1 "Strengen og trappen" (forløb 2, PR 1 af 3). Læs CLAUDE.md, `docs/lige-nu/kvantefysik.md`, `docs/plan-kvante-forloeb-2-3.md` afsnit 3, 4, 5 (forløb 2) og 6, `docs/kode/kvante.md`, `docs/drejebog-lys.md` afsnit 4 og 6, tjekliste D og E. Byg scenen med den drevne streng og trappen (hydrogen, `js/kvante/trappe.js`, selvstændigt, så Lys kan genbruge den, og med én funktion fra bølgelængde til farve: søg først efter en, der findes), lyset med farveskyderen ud i ultraviolet og laboratoriet. Faktatjek i `docs/fakta-kvantefysik/faktatjek-toner.md`. Få et go, før du går i gang.

**T2:**
> Spor Kvantefysik · T2 "Dalen" (forløb 2, PR 2 af 3). Læs `docs/lige-nu/kvantefysik.md`, `docs/plan-kvante-forloeb-2-3.md` afsnit 3 (Dalen) og E7-noterne afsnit 3 punkt 5 (`docs/fable/E7-kvantefysik-noter.md`). Byg skyderen for skyens størrelse, energikurven E(a) = 13,6 eV · ((a₀/a)² − 2a₀/a) med bunden ved a₀ og de to søjler (bevægelse og kernens træk), testet i Node. Få et go, før du går i gang.

**T3:**
> Spor Kvantefysik · T3 turen "Atomets toner" (forløb 2, PR 3 af 3). Læs CLAUDE.md, `docs/lige-nu/kvantefysik.md`, `docs/plan-kvante-forloeb-2-3.md` afsnit 3, 5 og 7, `docs/kode/kvante.md`, stilguiden B9-B20 og tjekliste D. Skriv turen i `js/data/forloeb/kvante-toner.js`, ordet `energitrin`, opsamlingen og linket fra Værkstedets "Elektronsky". Faktatjek med en Sonnet-hjælpeagent til kilderne (over 15 påstande) og Opus til vurderingen, og skriv den nye fælde om ultraviolet lys. Test `tests/kvante-toner.mjs` og `forloeb-plads`. Få et go, før du går i gang.

## 9. Spørgsmål til jer (min anbefaling står først)
1. **Forløb 2 og Lys' "Hvorfor?"-kort** (afsnit 4): (a) Byg forløb 2 nu. Kvantefysik bygger trappen (kun hydrogen) som et modul, og Lys' kort genbruger den senere. Delingen *hvorfor* og *hvad* holder, kun rækkefølgen vender. (b) Vent på Lys, og byg kun forløb 3 nu (Lys er nr. 6 under "Ikke startet", så det tager mange uger). (c) Byg forløb 2 uden trappen (kun strengen og dalen), og sæt trin 2 og 3 ind, når Lys er lavet.
2. **Hvilket forløb først?** (a) Forløb 3 først: Det er mindre, afhænger ikke af noget, og listen over ture kommer på plads i en lille PR. (b) Forløb 2 først, som i drejebogen. I turlisten står de alligevel i rækkefølgen 1, 2, 3.
3. **Kernesætningen for forløb 2** (E7 punkt 4): (a) Den mindre: "En bølge, der er spærret inde, kan kun have bestemte former. Derfor har atomet energitrin, og elektronen falder ikke ind i kernen, fordi der ikke er noget trin under det nederste." Natrium er kun en linje i trin 3. (b) Drejebogens med tre "derfor" og natrium som eget trin.
4. **Værkstedets energistige og "én orbital ad gangen"** (drejebogen kaldte det forløb 2's laboratorium): (a) Ikke nu. Forløb 2 får sit eget laboratorium i scenen og et link til Værkstedets elektronsky, og energistigen i Værkstedet bliver en idé i [ideer.md](ideer.md) (Værkstedets panel er fyldt, E7 punkt 8). (b) Byg den som en sjette PR efter T3.
5. **Lyset i trin 2 (forløb 2):** Fra det nederste trin løfter kun ultraviolet lys elektronen i hydrogen, som ingen kan se. (a) Farveskyderen går ud i ultraviolet (tegnet lilla og mærket "kan ikke ses"), og trin 3 viser det røde fald 3 → 2. Det er ærligt og giver en god pointe: Op kræver meget energi, ned til trin 2 giver synlige farver. (b) Elektronen starter på trin 2 ("i en varm gas"), så synligt lys kan løfte den. Det er også rigtigt, men kræver en forklaring mere.

## Jeres svar (2. december 2026)
*Jeres go til planen 2. december 2026 (gennem orkestratoren) med alle anbefalingerne i afsnit 9. Effort xhigh er tilladt, fordi fakta, 3D og UI/UX skal være rigtige første gang.*
1. **(a) Forløb 2 bygges nu.** Kvantefysik bygger trappen (kun hydrogen) som et modul (`js/kvante/trappe.js`), og Lys' "Hvorfor?"-kort genbruger den senere. Rettet i [drejebogen](drejebog-kvantefysik.md) (svar 3) og [drejebog-lys.md](drejebog-lys.md) (afsnit 6 og jeres svar).
2. **(a) Forløb 3 først** (B1, B2, så T1-T3).
3. **(a) Den korte kernesætning** for forløb 2 (afsnit 3), og natrium er kun en linje i trin 3.
4. **(a) Ingen energistige i Værkstedet nu.** Den står i [ideer.md](ideer.md) under Atomer.
5. **(a) Farveskyderen går ud i ultraviolet**, tegnet lilla og mærket "kan ikke ses", og trin 3 viser det røde fald 3 → 2.

## Status
- **B1 er lavet 2. december 2026** (scenen, modellen og laboratoriet, koden i [kode/kvante-2.md](kode/kvante-2.md), faktatjekket i [faktatjek-bakken.md](fakta-kvantefysik/faktatjek-bakken.md)). **Valgt af sessionen, kan ændres af jer:**
  - **Listen øverst i venstre panel er scenerne**, opkaldt efter forløbene ("Prikker bliver til striber" og "Gennem bakken", to på en række, så bænkens styring ikke skubbes ned på tabletten). Et tryk skifter scene med en toning. Bakken har ingen tur endnu, så dens række går til laboratoriet. **Forslag til B2:** Første gang man kommer til bakken, starter dens tur af sig selv (som på bænken), rækken får ▶ og ✓, og "↻ Tur" får begge ture.
  - **Skyderen er bakkens højde, ikke farten.** Så har kuglen, protonen og elektronen altid lige meget energi (med samme fart ville elektronen have 1.836 gange mindre energi, og så passer "√1836 gange mindre κ" ikke).
  - **Den stiplede linje "Så højt kan den nå"** er det, der sendes af sted, har af energi. Kuglen triller op til den og vender, og bølgen tegnes langs den, så man kan se, at energien er den samme før og efter bakken (mod fælden "låner energi").
  - **Bølgen deler sig, og fangerne lyser:** Når begge pakker er inde i fangerne, lyser fangernes skærme lige så stærkt, som chancen er, og så tændes én prik i den ene. Det er forløb 1's billede igen.
  - **Chancen i panelet står som "?", til 20 er landet** (stilguiden A6), så panelet ikke siger elektronens svar, før man har prøvet (det, man selv finder).
  - **Elektronen:** Formlen e^(-2κL) giver 93 ud af 100. En nøjagtig regning ville give over 99 %, fordi formlen kun passer for tykke bakker. "Ærligt talt" siger, at formlen er enkel.
  - **Testen** hedder `tests/kvante-bakke.mjs` (laboratoriet, 10 tjek). Turens test i B2 kan være den samme fil eller `kvante-bakken.mjs` som i afsnit 6.
- **B2 er lavet 2. december 2026** (turen, linkene og "Ærligt talt", koden i [kode/kvante-2.md](kode/kvante-2.md), faktatjekket i [faktatjek-bakken.md](fakta-kvantefysik/faktatjek-bakken.md), testen `kvante-bakken`). **Valgt af sessionen, kan ændres af jer:**
  - **Turen starter selv første gang, man åbner bakken** (B1's forslag), som bænkens tur. Efter "Udforsk selv" starter den ikke igen.
  - **Modellen beholder den enkle formel.** En nøjagtig regning med Schrödingers ligning for spillets bakke giver protonen ca. 1 ud af 10 (ikke 1 ud af 20), dobbelt så tyk ca. 1 ud af 280 (ikke 400) og elektronen 99,8 % (ikke 93 %). Formlens regel ("dobbelt så tyk: chancen ganget med sig selv") er let at forstå, så turen bruger kun tal med "I spillet", og "Ærligt talt" siger de nøjagtige. Vil I have de nøjagtige tal i spillet, er det en lille PR (modellen, B1's test og "Vil du vide mere?").
  - **Trin 3:** Man trækker i bakkens kant ved den gule ring (mærket "Bakkens kant"). Tæt på dobbelt så tyk falder den på plads, ellers kommer et vink. Så skydes 100 af sig selv. Kanten kan også trækkes i laboratoriet (det samme som skyderen).
  - **Trin 4 er Solens bakke:** højere og smallere end standardbakken, med en lysende proton bag bakken. Den stiplede linje er temperaturen: Man trækker ringen på linjen fra 2 op til 15 mio. °C. Dem, der slipper igennem, smelter sammen med protonen (et glimt, tælleren "smeltet sammen"). Mærket siger "i Solen flere hundrede gange højere end linjen". Solens bakke findes kun i turen (laboratoriet har skyderen for højden), men trin 4 kan vælges for sig, når turen tages igen.
  - **Vejene:** "Leg frit med bakken", "Se Solen lave helium" og "Prikker bliver til striber" (eller kortet "Kan jeg gå gennem en væg?", når den er taget). Side 2 har Eddington i 1920'erne.
- **T1 er lavet 3. december 2026** (strengen, trappen, lyset og laboratoriet, koden i [kode/kvante-2.md](kode/kvante-2.md), faktatjekket i [faktatjek-toner.md](fakta-kvantefysik/faktatjek-toner.md), testen `kvante-trappe`). **Valgt af sessionen, kan ændres af jer:**
  - **Scenen står i listen nu** som "Atomets toner" (mellem de to andre, i forløbenes rækkefølge 1, 2, 3), så I kan prøve laboratoriet før turen. Den har ▶ uden en tur (som bakken i B1), og "↻ Tur" har den først i T3.
  - **Strengen er en rigtig streng** (bølgeligningen med lidt dæmpning, regnet punkt for punkt), så den selv svinger sig op på ca. 2 sekunder ved 1, 2 og 3 buer (ca. 5,6 gange motoren) og rokker lidt og uroligt imellem. Tæt på en resonans falder skyderen på plads (stilguiden B5), og der lyder en tone (n gange grundtonen).
  - **Lyset er en stråle, der altid er tændt**, ikke skud. Passer farven, går strålen ind i atomet, skyen vokser, og efter ca. 1,6 s falder elektronen igen og sender lys ud, så løftes den igen. Skyderen går lige i nm fra rødt til violet og lige i energi i ultraviolet (ned til 100 nm), så 121,6 og 102,6 nm ikke klemmes sammen. Farven falder på plads inden for ca. 2 % af skyderen.
  - **Elektronen falder altid via trin 2** (fra trin 3 og op først til 2, så til 1), så faldene fra 3, 4, 5 og 6 giver Balmers fire farver. "Ærligt talt" siger, at den i virkeligheden også kan springe direkte til trin 1.
  - **Laboratoriets "trinet"** er fem knapper "Løft elektronen til trin 2-6" (uden lys, som et stød i en varm gas). Så kan han selv finde 4 → 2 blågrønt og 5 → 2 blåt (planens "noget, man selv finder"). Et tryk på atomet får elektronen til at falde med det samme (til turens trin 3).
  - **Skyerne** er 1s, 2s, 3s … med ringene (som strengens knuder), tegnet med ∛r, så de store kan være der ("Ærligt talt": trin 3 er i virkeligheden ca. 9 gange så bred).
  - **Højre panel har fire kort** ("Hvordan ved vi det?", "Sker springet på ingen tid?", "Hvorfor har natrium andre farver?", "Hvad er et atomur?"). eV står kun i "Vil du vide mere?".
  - **Til T3:** Opsamlingens udkast siger "verdens mest præcise ure tæller et spring i cæsium". Det er ikke rigtigt mere (de optiske ure er mere præcise), så skriv "sekundet er bestemt af et spring mellem to trin i cæsium" (den nye fælde).
- **T2 er lavet 3. december 2026** (dalen, koden i [kode/kvante-2.md](kode/kvante-2.md), faktatjekket nederst i [faktatjek-toner.md](fakta-kvantefysik/faktatjek-toner.md), testen `kvante-dal`). **Valgt af sessionen, kan ændres af jer:**
  - **Mindre på skærmen, mens man klemmer skyen:** Strengen og hele lyset toner ud, og kameraet går tæt på atomet og trappen. Måleren står til venstre (bredt billede) eller øverst (smalt). Rører man ved tonen, farven, knapperne eller "Forfra", glider skyen tilbage til bunden, og strengen og lyset kommer igen.
  - **Skyen klemmes kun på det nederste trin.** Står elektronen højere oppe, går den til trin 1, når man rører skyderen. Lyset løfter ikke, mens man klemmer skyen.
  - **Måleren:** kurven i sin egen skala (så dalen er tydelig) med "Fri" (0) og "Trin 1" (bunden), og ved siden af to søjler fra en nullinje i deres egen skala (bevægelse op, kernens træk ned). En fælles skala ville gøre dalen næsten flad (søjlerne er op til 120 eV, dalen kun ca. 6 eV dyb inden for skyderen). Ingen eV på skærmen, kun i "Vil du vide mere?". Panelets tal er skyens størrelse i nm (0,053 nm ved bunden).
  - **Skyderen** går fra a₀/3 til 3a₀ (lige i log, bunden i midten), og tæt på bunden falder den på plads med atomets dybeste tone (strengens grundtone).
  - **"Ærligt talt"** siger, at en klemt sky ikke er et trin (måleren viser energien i gennemsnit, kun bunden er et rigtigt trin).
  - **Til T3:** Turens trin 4 kan starte med skyen klemt (fx `sætSky(0.45)`) og bruge skyderen. Den gule ring og et træk i selve skyen i 3D er ikke lavet: Det kan T3 lave som bakkens kant (`lavTræk` i `js/kvante-bakke.js`), eller turen kan pege på skyderen.

- **T3 er lavet 4. december 2026** (turen "Atomets toner", ordet `energitrin`, linket fra Værkstedet, koden i [kode/kvante-3.md](kode/kvante-3.md), faktatjekket nederst i [faktatjek-toner.md](fakta-kvantefysik/faktatjek-toner.md), testen `kvante-toner`). **Valgt af orkestratoren 2026-12-04, kan ændres af jer:** Alle fire trin trækker eller trykker i 3D ved en gul ring (venstre panel er skjult i turen), og Værkstedets link åbner scenen, så turen starter selv første gang. **Valgt af sessionen, kan ændres af jer:**
  - **Lampen er kun tændt i trin 2**, og strengen falder til ro uden for trin 1, så der er mindre på skærmen. Trin 1 ser tæt på strengen.
  - **Trin 1 tæller tonerne** i skiltet ("2 af 3 toner fundet"). En tone tæller, når strengen svinger mindst 3,5 gange motoren.
  - **Trin 3:** Elektronen venter på trin 3, til man trykker ("Ærligt talt" siger det), og det røde fald står 3,5 s, før den falder videre, så Så kommer, mens det røde mærke står der.
  - **Opsamlingen** siger "Trinene er med til at give atomerne deres størrelse" (ikke "giver", fordi Pauli-princippet også er med i større atomer), og `slutTekst` nævner Bohr 1913 og Schrödinger 1926 (ikke Heisenberg, hvis matrixmekanik ikke bruger bølger).
  - **Vejene:** "Leg frit med strengen og trappen", "Se skyerne i 3D" (Værkstedet med "Elektronsky") og "Gennem bakken" (eller kortet "Sker springet på ingen tid?", når bakken er taget).

## Omarbejdningen af turen (6. december 2026)
*Opus (effort xhigh) efter prøven på tabletten ([proeven-svar-2026-12.md](proeven-svar-2026-12.md), "Kvantefysik forløb 2") og prompten [prompt-kvante-toner-omarbejdning.md](prompt-kvante-toner-omarbejdning.md). Skitsen blev godkendt af orkestratoren samme dag (jeres go 6. december: "du kører bare nu").*

**Kernesætningen (ny):** "Elektronen i et atom er en bølge, der holdes fast, ligesom en guitarstreng. Derfor kan den kun have bestemte energier (trin), og hvert fald ned ad trinene sender lys med én bestemt farve ud." Den gamle sagde det samme med "spærret inde" og "bestemte former", og det var for abstrakt. "Falder ikke ind i kernen" står i trin 5 og i opsamlingen.
**Det første wow:** knipset (en stor bue, der gløder, og en tone) og farvelinjen, der tændes streg for streg. **Noget, man selv finder:** I laboratoriet løfter synligt lys ikke elektronen fra trin 1, kun ultraviolet.

**Gennemgående:** Hvert trin viser kun sin ting, og lampen, strålen, skærmen og dalens måler er kun i laboratoriet. Hvert træk har en gul ring, hvor man tager fat, og et mål eller en pil, der viser hvorhen. Én handling pr. trin, og billedet kommer før ordet.
1. **Knips på strengen** (kun strengen mellem to stolper). Intet gæt. Svarer på "hvad er en tone?".
2. **Find strengens toner** (motoren og skinnen "Langsomt → Hurtigt" med knoppen i ringen). Han finder selv de tre steder, og hvert fund får et mærke på skinnen.
3. **Elektronens trin** (atomet og trappen og strengen lille over skyen). Elektronen trækkes op til trin 3 og hopper fra trin til trin. Skyen får et lag mere, når strengen får en bue mere (skyen er et snit gennem kernen med farvede lag, så lagene kan ses). Ordet energitrin.
4. **Lyset fra faldet** (farvelinjen "Lyset fra hydrogen"). Tryk, så elektronen falder (rødt), og træk den op på trin 4 og 5 (blågrønt og blåt). Faldet til trin 1 er en grå, stiplet ring med "ultraviolet: kan ikke ses" uden for linjen.
5. **Bunden** (kun skyen og kernen). Klem skyen ind mod kernen: Prikkerne ryster mere, og sluppet breder den sig ud igen. Så bærer forklaringen (mere bevægelse, når bølgen klemmes, og trin 1 er den laveste samlede energi).

**Valgt af orkestratoren 2026-12-06, kan ændres af jer:** (a) 5 trin (ikke 6). (b) Den nye kernesætning. (c) Dalen med måleren kun i laboratoriet. Og fire krav: Ultraviolet tegnes ikke lilla i faldet (gråt og stiplet), Gør siger trin 4 og 5, forstørrelsen får et mere præcist tal ("50-100 mio. gange", målt), og trin 5 må ikke være en cirkelslutning.
**Valgt af sessionen, kan ændres af jer:** Atomet tegnes 1,5 gange større ved trappen og 2,4 gange, når skyen står alene (kameraet kommer ikke tættere). Skyen er et snit med farvede lag i trinet med trappen (i 3D står lagene bag hinanden og kan ikke ses). Elektronen bliver, hvor man slipper den i trin 3, og falder først i trin 4. Lampens ultraviolette lys er stadig lilla (jeres svar 5): Vil I have det gråt også, er det en lille rettelse.

