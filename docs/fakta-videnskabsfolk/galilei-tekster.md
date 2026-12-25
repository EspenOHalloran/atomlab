# Teksterne i Galileis bog: latinen, oversættelsen og faktatjekket (G3)

*Lavet 21. december 2026 af Opus (effort høj) til [drejebogen](../drejebog-galilei.md) afsnit 6-8. Hele teksten sætning for sætning (33 rækker på latin og dansk) står kun ét sted: `BOGEN.linjer` i `js/data/opdagelser/galilei.js`. Her står, hvordan den er kontrolleret, og kilderne til påstandene i gåden og "Om Galilei".*

## 1. Oversættelsen fra latin
Sessionen, der skrev drejebogen, meldte, at oversættelsen ikke var kontrolleret. Det er den nu, så langt vi kan:
- **Latinen** er læst på sidebillederne `n40`-`n43`, `n62` og toppen af `n63` (archive.org, ca. 2.100 px), ikke i OCR'en. Forkortelserne er skrevet ud, og bogens egne trykfejl og stavemåder er bevaret og set igen i fuld opløsning: pararellam (parallelam), apparabant (apparebant), sollicicus (sollicitus), exitare (excitare), utra quae (utraque), proxim (proxime, der er et tomt hul efter ordet), auriuntur (hauriuntur) og caepit (coepit, set 22. december 2026: `n41` har "cæpit" og `n43` "cępit"; "vtra quæ" på `n43` er også bogens egen, med mellemrum).
- **Kontrollen:** Hver sætning er holdt op mod Edward Stafford Carlos' engelske oversættelse (*The Sidereal Messenger*, London 1880, archive.org `siderealmessenge80gali`, s. 44-50 og 68-70, fri). Meningen er den samme i alle 33 rækker.
- **Rettet:** "de stjerner, jeg havde tegnet" → "lagt mærke til" (*in Stellis adnotatis*; Carlos: "the stars to which my attention had been drawn"). "De stod på en helt lige linje" → "så ud til at stå" (*videbantur*).
- **Tjekket af to andre AI'er** (brugeren fik det gjort, 21. december 2026): Begge sagde god og tro mod teksten, og rettelserne nedenfor er lavet 22. december. Ingen, der er uddannet i latin, har læst den. Begge dele står i "Ærligt talt".

### Rettelserne 22. december 2026 (Opus, effort høj)
Numrene er rækkerne i `BOGEN.linjer.rækker` (33 i alt). Hver rettelse er holdt op mod latinen og Carlos.
| Nr. | Nu | Hvorfor |
|---|---|---|
| 2 | de **seneste** to måneder | *proxime*: lige før bogen, ikke de sidste nogensinde |
| 4, 20, 22, 26 | "nattens første/tredje time" står. Forklaringen "De talte timerne fra solnedgang, så første time var tidligt på aftenen" står ét sted: det glødende sted "Tre små stjerner" (blad 17 forside). Nr. 22 siger nu "I nattens tredje time" | Solen gik ned i Padova ca. kl. 15.45 UT den 7. januar (regnet ud). Kl. 17 UT i turen og gåden er godt en time senere, så det passer |
| 6 | end den **tredje** | *reliqua*: den ene, der er tilbage af de tre |
| 10 | gik fremad **(mod øst)** | *directus*: Jupiter gik mod vest i januar 1610 |
| 15 | der var ingen andre stjerner i nærheden, hverken foran eller bagved | *intra magnum intervallum* gælder begge sider |
| 18 | Flere senere iagttagelser gjorde det til sidst klarere end dagslys | *in aliis postmodum compluribus inspectionibus*: iagttagelserne er grunden |
| 23 og slutningen af 26 | stod lidt nord **for linjen** | *a recta Septentrionem versus deflectebat*. Nr. 26 stod ikke på listen, men havde den samme uklarhed (*in Boream attollebatur*, blad 19 forside, læst i OCR-teksten) |
| 24 | Mellem de andre, **og ind til Jupiter**, var der kun ét **bueminut** hver gang | Der er ét minut mellem de tre vestlige indbyrdes og fra den inderste til Jupiter (Carlos: "and between the satellites themselves") |
| 27 | disse planeter …, både langs ekliptika og nord eller syd for den | *secundum longitudinem … latitudinem* |
| 28 | som jeg for nylig var den første til at finde | Bedre dansk, samme mening |
| 29 | "verdens midte" står, med "(Forrest i bogen skriver han, at det er Solen.)" | *mundi centrum*. Tilegnelsen, blad 3 forside (`n8`, set på siden): "circa mundi centrum, circa Solem nempe ipsum" |
| 32 | et argument, der kan **fjerne tvivlen** hos dem …, at den **opbygning af universet** må forkastes som umulig | *pro scrupulo … demendo* og *universi constitutionem … evertendam*: Det skal hjælpe dem, der tvivler, ikke slå dem |

**Ikke ændret:** citatet `galileiJupiter`, turen og de andre glødende steder (ingen af de rettede sætninger står dér, og ordene i den første nat blev). De små nuancer i nr. 8, 16, 19 og 31 ville kun gøre teksten længere.

**Nr. 9:** Bogen har "exitare tamen cæpit" (noget *begyndte at vække* undren, Carlos: "my surprise began to be excited"). Favaros udgave (*Le Opere*, Edizione nazionale III.1, Firenze 1892, s. 80, archive.org `agh6462.0003.001.umich.edu`) har "haesitare tamen coepi" (jeg begyndte at tvivle), og E. Albèris ældre udgave (bind III, Firenze 1843, archive.org `leoperedigalile10vivigoog`, s. 77) har det samme. Begge er læst i OCR-teksten, ikke på siden. "Jeg begyndte at undre mig" passer til begge, så den danske tekst står, og noten i "Linje for linje" nævner det.

## 2. De påstande, der manglede en kilde
Drejebogen afsnit 14 havde tre rækker med "tjekkes i G3". Alle tre er tjekket:
| Påstand | Kilde | Resultat |
|---|---|---|
| Månerne kan ses med en almindelig håndkikkert | NASA Night Sky Network ("From Galileo to Clipper", science.nasa.gov): de fire ses let i "a pair of modest binoculars". NASA: de fleste kikkerter viser mindst en eller to. Sky & Telescope og andre: den skal holdes helt stille | **OK** som "op til fire", "holdt helt stille" (læst som søgeresultat) |
| Medici: "som han gerne ville arbejde for" | Motivet kan ikke læses i bogen. Tilegnelsen siger, at han havde undervist Cosimo i matematik i fire år. Museo Galileo og High Altitude Observatory: hofmatematiker og filosof hos Cosimo i 1610 | **Rettet** til det, der kan vises: "som han havde undervist i matematik. Samme år fik han arbejde ved fyrstens hof" |
| Dømt i 1633 "for en bog om netop det" | Wikipedia "Galileo affair" og Museo Galileo: dommen 22. juni 1633 var "stærkt mistænkt for kætteri", bogen (*Dialog*, 1632) blev taget og var anledningen | **Rettet** til "efter at han havde skrevet en bog om det" |

## 3. Resten af faktatjekket
| Påstand | Kilde | Resultat |
|---|---|---|
| "Ingen kikkert i 1610 kunne skille Io og Europa ad" (drejebogen) | Ingen kilde. En linse på 38 mm kan i teorien skille ca. 3″ | **Fjernet.** Kun afstanden står der |
| Io og Europa ca. 6″ fra hinanden den 7., Europa og Ganymedes 23″ den 10. | JPL Horizons (quantity 6, x og y), hentet 21. december 2026: 5,7″ og 23,1″ | OK |
| Over 100 måner om Jupiter | 101 i marts 2026 (NASA), 115 i april 2026 (MPC, også på programmets Jupiter-side) | OK |
| "Og dog bevæger den sig" kendes først på tryk fra 1757 | Baretti, *The Italian Library* (Scientific American, Livio og Favaro) | OK |
| Marius: navnene 1614, første notat 8. januar 1610 (29. december 1609 i den gamle kalender) | *Mundus Iovialis*, Wikipedia "Simon Marius", Springer | **Rettet 25. december 2026:** Datoen er omstridt. "Marius skrev selv, at han så dem" (arXiv 2002.04643 og 2204.10388) |
| Han var den første, der udgav en bog om, hvad man ser | Harriot tegnede Månen 26. juli 1609, men udgav det ikke | OK |
| "11 dage efter Galileis sidste nat ved kikkerten" (drejebogen) | Den 2. marts er den sidste nat *i bogen* | **Rettet** |
| "Mere end dobbelt så store" og den tætte luft om Jupiter | `n63` ("plusquam duplo maiora", "circa Iovem densiorem reliquo aethere ponere orbem") | OK |
| Citatet `galileiJupiter` sagde, at han "snart" efter den 13. forstod, at de kredser om Jupiter | Blad 18 forside: Det var den 11. | **Rettet** i `js/data/citater.js` |
