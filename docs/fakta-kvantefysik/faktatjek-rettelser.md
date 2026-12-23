# Faktatjek: rettelserne i forløb 1 efter prøven (28. november 2026)

*Teksterne står i `js/data/forloeb/kvante.js` (trin 2, 4 og 5, med det nye felt `mere`), `js/data/kvante.js` (`PANEL.boelger`, `FORKLAR`, `visning`, `skiltTekst`) og `index.html` ("Ærligt talt" og hjælpen). Faktagrundlaget er [fakta-kvantefysik.md](../fakta-kvantefysik.md) (afsnit 1, 7 og 8) og fælderne i [fakta-faelder.md](../erfaringer/fakta-faelder.md). Ingen nye tal eller datoer, kun forklaringer. Tjekket af Opus (xhigh) selv (14 påstande).*

| Påstand | Vurdering | Kilde |
|---|---|---|
| Trin 2: "Ringene fra de to sprækker mødes. Hvor top møder top, bliver bølgen høj, og hvor top møder dal, slukker de hinanden: Det hedder interferens." | OK | OpenStax University Physics 3, afsnit 3.1 (interferens fra to sprækker) |
| Trin 2 (mere): Lige langt til begge sprækker giver top mod top. En halv bølge længere fra den ene giver top mod dal, og vandet står stille | OK | OpenStax afsnit 3.1 og 3.2: Δl = mλ giver forstærkning, Δl = (m + ½)λ giver udslukning. Physics Classroom og University of Maryland: de stille linjer i et bølgekar ligger, hvor vejforskellen er et halvt antal bølgelængder. Bølgerne rammer begge sprækker samtidig (plane bølger vinkelret ind), så de starter i takt |
| "Sådan skifter det ud til siderne, og derfor får bagvæggen lyse og mørke striber" | OK | Samme. I spillet: mørke striber ved z = ±0,51 og ±1,68, regnet efter: vejforskellen er 0,495λ og 1,49λ |
| Skiltene på vandet: "Top møder top: høj bølge (lige langt til begge sprækker)" på midterlinjen og "Top møder dal: stille (en halv bølge længere til den ene sprække)" | OK | Midterlinjen har r₁ = r₂. Det andet skilt står præcis på den første stille linje (`stilleSted`, testen `kvante` regner vejforskellen efter) |
| Panelet: "Bølgerne breder sig som ringe fra begge sprækker" | OK | Huygens: En sprække, der er smallere end bølgelængden, sender ringe ud. I spillet er sprækken 0,25 bred og vandets bølge 0,29 |
| Trin 4: "Med to åbne sprækker går elektronens bølge gennem begge, og de to dele slukker hinanden i ringen" | OK | Faktagrundlaget afsnit 1 ("Bølgen går gennem begge sprækker", ikke elektronen) |
| Trin 4 (mere): "Til ringen er vejen fra den ene sprække en halv bølge længere end fra den anden" | OK | Ringen står ved d·sinθ = λ/2 (`mørktSted`). Regnet efter i bænkens geometri: 0,495λ |
| "Så møder bølgetoppen fra den ene sprække bølgedalen fra den anden, og de slukker hinanden, ligesom i vandet" | OK, forenklet | Elektronens bølge er kompleks: Udslukningen sker, når de to dele er en halv omgang (π) ude af takt. "Top møder dal" er den enkle udgave, og "Ærligt talt" siger det nu |
| "Med én sprække er der ingen anden bølge at slukke med, så nu lander elektronerne også dér" | OK | Én sprække giver kun sinc²: Den første nulstribe ligger ved sinθ = λ/a = 0,70, ringen ved 0,087 |
| Trin 5: "Begge sprækker er åbne igen, og over dem sidder en måler" | OK | Beskriver scenen. "Ærligt talt" siger allerede, at måleren i rigtige forsøg fx er lys ved sprækken |
| Mærkerne: "På vejen: en bølge (tegnes ikke)", "På bagvæggen: én prik", "Ved sprækkerne: fundet ét sted" | OK | Delens kernesætning og fælden "to steder på én gang": Bølgen går gennem begge, elektronen findes ét sted. Med måler siges kun det målte. "Tegnes ikke" passer med "Ærligt talt" ("Vi tegner ikke elektronen på vej") |
| Skiltets titler: "Elektroner, én ad gangen" og "Lys, én foton ad gangen" | OK | Bologna 1974 og Hitachi 1989 (elektroner), Grangier, Roger og Aspect 1986 (én foton ad gangen), faktagrundlaget afsnit 1 og fælderne |
| Skiltets titler: "Molekyler, ét ad gangen" og "Klumper, én ad gangen" | **Rettet** | Ikke tjekket for de rigtige forsøg (der står intet om det i faktagrundlaget). Nu som panelets titler: "Molekyler med 2.000 atomer" og "Klumper med over 7.000 atomer" |
| "Ærligt talt": farverne på ringene er tegnet ind, og i rigtigt vand er de to bølger ikke helt lige høje, så vandet står kun næsten stille | OK, **rettet** | Bølgen bliver lavere med afstanden, så de to er kun lige høje på midterlinjen. "Grøn fra den venstre" er rettet til "grøn fra den ene": Set fra siden er venstre og højre ikke til at kende |

**Kilder:** [OpenStax University Physics 3, afsnit 3.1](https://openstax.org/books/university-physics-volume-3/pages/3-1-youngs-double-slit-interference) og [3.2](https://openstax.org/books/university-physics-volume-3/pages/3-2-mathematics-of-interference) (kun søgeresultatet er læst, formlerne er standardstof), [Physics Classroom: Ripple Tank](https://www.physicsclassroom.com/interactive/sounds-waves/ripple-tank/notes) og [University of Maryland: Two-source interference](https://www.physics.umd.edu/perg/OSTutorials/12_Two_Source_Interference/TwoSource%20Tut.pdf) (søgeresultatet).

**Resultat:** To rettelser (titlerne for molekyler og klumper, og venstre og højre i "Ærligt talt"). Ingen nye fagord: "interferens" står i Ordbogen. Én ny fælde i [fakta-faelder.md](../erfaringer/fakta-faelder.md) (Kvantefysik): "én ad gangen" om molekyler og klumper.

## Rettelse 1 efter prøven 1. december 2026: hvorfor striberne forsvinder i trin 5

*Sønnen: "i trin 3 giver det striber. i trin 5 skyder vi også en ad gangen, men nu er det prikker og ikke striber" ([proeven-svar-2026-12.md](../proeven-svar-2026-12.md) punkt 1). Så siger nu hvorfor (en anden bølge at slukke med mangler), og "Hvorfor ikke to striber som kuglerne?" (mere) svarer på det, barnet vil forvente. Tjekket af Opus (høj) selv (7 påstande). Feynmans afsnit 1-6 kunne ikke åbnes (heller ikke en pdf-kopi), kun søgeresultater.*

| Påstand | Vurdering | Kilde |
|---|---|---|
| "Så kommer den kun videre derfra" (fra den sprække, hvor måleren fandt den) | OK, forenklet | Faktagrundlaget afsnit 1: Med måler er mønstret summen af de to enkelte mønstre. Feynman III, 1-6 (kun søgeresultater): Ses elektronen ved et hul, forsvinder interferensen. Siger kun det målte, ikke hvad bølgen "gør" (fortolkning, afsnit 1), og intet om at nogen kigger (fælden "observatøren") |
| Mere: "Hver elektron kommer gennem én sprække, som kuglerne i trin 1" | OK | Sammenligner kun, at hver kommer gennem én sprække. Mønstret sammenlignes ikke (E7 afsnit 3 punkt 1), og næste sætning siger det modsatte om mønstret. Så nævner ikke kuglerne (testen `kvante-forloeb` holder øje) |
| "der er ingen anden bølge at slukke med: De mørke striber er væk" | OK | Samme forklaring som trin 4 (tjekket 28. november ovenfor) |
| "det er, som da du lukkede en sprække i trin 4" | OK | I spillet er mønstret med måler og med én sprække det samme (`intensitet` i js/data/kvante.js: kun sinc²). I virkeligheden summen af de to enkelte mønstre |
| "Kuglerne fløj lige ud og gav to smalle striber" | OK | Trin 1 i spillet ("To striber, én bag hver sprække") |
| "elektronens bølge breder sig ud bag den smalle sprække" | OK | Bøjning ved en smal sprække. I spillet ligger den første mørke stribe for én sprække ved sinθ = λ/a = 0,70 |
| "så de to bunker ligger oven i hinanden som én bred bunke" | OK | E7 afsnit 3 punkt 1 og Bach m.fl. 2013 (62 nm brede sprækker, 272 nm imellem, fra hukommelsen i faktagrundlaget): Bunkerne kan ikke skilles ad |

**Resultat:** Ingen rettelser. Ingen nye fagord. Ny fælde: "Med måler bliver det to striber som kuglerne".

## Færre gæt PR 4 (22. december 2026, turene Striber, Toner og Bakken)
Mest de gamle, tjekkede svar, der er flyttet til Så eller "Hvorfor …?". Ingen nye tal. Tjekket mod fakta-filerne her og fælderne ([tid.md](../erfaringer/fakta-faelder/tid.md)), ikke slået op på nettet igen:

| Påstand | Grundlag | Dom |
|---|---|---|
| Striber trin 6: "Elektronen bliver aldrig delt. Hver gang kommer der kun én hel prik, selvom bølgen gik gennem begge sprækker." | De tre gamle svar i trin 6, [faktatjek-to-steder.md](faktatjek-to-steder.md) | OK (det, man finder, er altid en hel elektron) |
| "Bølgen bestemmer chancen for, hvor prikken kommer: stor, hvor bølgen er stærk, og næsten ingen, hvor den slukker sig selv." | Det gamle svar, og trin 4 (det mørke sted) | OK ("næsten ingen", for sprækkerne har en bredde) |
| Striber trin 5: Spørgsmålet "ved én sprække eller ved begge på én gang?" | Så svarer "aldrig ved begge", og tælleren i scenen viser 0 | OK |
| Toner trin 3: "aldrig midt imellem" | Det gamle svar | OK |
| Bakken trin 1: Kuglen har "kun fart nok til at nå op til den stiplede linje" | Energien svarer til linjens højde | OK |
| Bakken trin 4: "I Solens midte er der 15 mio. °C" | Som før (ca. 15,7 mio. °C) | OK (afrundet) |
