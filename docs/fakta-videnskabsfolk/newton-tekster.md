# Teksterne i Newtons bog: siderne, oversættelsen og faktatjekket (N5a)

*Lavet 23. december 2026 af Opus (effort høj) til [drejebogen](../drejebog-newton.md) afsnit 7. Hele teksten sætning for sætning (25 rækker på latin og 7 på engelsk, med dansk) står kun ét sted: `BOGEN.linjer` i `js/data/opdagelser/newton.js`. Her står, hvordan den er kontrolleret. N5b skriver faktatjekket af "Om Newton" nederst.*

## 1. Afskriften
- **Latinen** er læst på sidebillederne `n400`, `n403` og `n404` (archive.org `philosophiaenat00newt`, 1.930 × 2.674 px), ikke i OCR'en. Det lange s er skrevet som s, æ som ae, og accenterne er udeladt (à → a, reciprocè → reciproce). Det siger noten i "Linje for linje".
- **Engelsk (1728):** s. 5, 6 og 7 er læst på billederne `n34`, `n35` og `n38` (Wellcome, `b30538567`). Gamle stavemåder er beholdt: encreased, area's og highths. Titelbladet siger "Translated into English", og forordet siger, at originalen er på latin.
- **Kopernikus' 60⅓:** Nævneren er slidt på siden og ligner næsten et 8-tal. 60⅓ står i faktafilen fra før, passer til den slidte form og er det tal, gåden bruger. Den engelske udgave fra 1729 har også "60" og en brøk ved Kopernikus, men brøken er ikke til at læse i OCR'en. **Ret sikker**, ikke sikker.

## 2. Oversættelsen
- **Kontrollen:** Sætning 4 er holdt op mod Andrew Mottes engelske oversættelse (London 1729, archive.org `bim_eighteenth-century_principia-english-th_newton-sir-isaac_1729_2`, s. 215-217, læst i OCR-teksten). Den bygger på 3. udgave, så tal og eksempler er andre, men de sætninger, der er ens, har samme mening: Månen, der slippes, 60 · 60, "very same force, which we commonly call gravity", de to kræfter og Jorden, der står stille.
- **Resten** (s. 403 og de øverste linjer på s. 406) er vores egen oversættelse uden kontrol. Ingen, der er uddannet i latin, har læst den. Det skal stå i "Ærligt talt" (N5b).
- **Valg:** "Gravitare in terram" er "er tung mod Jorden" (ordret). "In ratione sesquialtera" er "i halvanden potens" med en forklaring i parentes. "Miles" er "mil (engelske)".
- **Forskelle fra 1687 til 3. udgave** (kan bruges i "For nørder"): 1687 har Kircher 62½ og "ca. 61" efter rettelsen af Tycho. 1729 har Street i stedet for Kircher og "60" med en brøk.

## 3. Faktatjekket
| Påstand | Kilde | Resultat |
|---|---|---|
| Newton skrev selv, at han først lavede en let udgave, så flere kunne læse den | S. 401 (`n398`) og forordet i 1728-bogen | OK |
| Tegningen kom på tryk i 1728, året efter hans død | Titelbladet (M DCC XXVIII), død 31. marts 1727 (ny kalender) | OK |
| Galilei fandt månerne 77 år før | 1610 → 1687 | OK |
| Io: 1 døgn, 18 timer og 28⅗ minut. "I dag måler man næsten det samme" | S. 403. I dag 1,769 døgn = 1 døgn, 18 timer og 27-28 minutter | OK |
| Afstand³ / tid² er ens for alle fire måner (ca. 55) | Regnet med Flamsteeds målte række, testes i Node | **Rettet** 25. december 2026: Før stod den nederste række (55,4), men den er regnet ud fra tiderne med Keplers regel, så den viser ingenting |
| En Paris-fod er 32,5 cm, og 15 1/12 fod er 4,9 m | Regnet (faktafilen afsnit 4) | OK |
| De to yderste ringe er ting, der kastes fra større højder | S. 7: "from greater heights". Teksten siger ikke direkte "ringene" | OK, vores læsning af figuren |

## 4. Faktatjekket af "Om Newton" (N5b)
*23. december 2026, Opus (effort høj). Teksterne står i `OM` i `js/data/opdagelser/newton.js`. "Søgeresultat" betyder, at siden ikke er læst direkte.*

| Påstand | Kilde | Resultat |
|---|---|---|
| "Den bruger man stadig, når man sender rumskibe af sted" | NASA/JPL "Balancing Forces" (læst): "This is what allows NASA engineers to design orbits for the numerous spacecraft …". JPL "Basics of Space Flight" (søgeresultat): Newton rækker det meste af vejen, og Einsteins rettelser regnes med, når det skal være nøjagtigt | OK. Det sidste står i "Ærligt talt" |
| Fiskebogen "som næsten ingen købte" | Wikipedia "De Historia piscium" (læst): "unpopular and sold poorly". Birchs historie om Royal Society siger det samme (søgeresultat) | **Rettet** til "den solgte dårligt". Ingen kilde siger "næsten ingen" |
| Royal Society havde ikke råd, Halley betalte selv og fik løn i fiskebøger | Wikipedia (læst), Birch og Open Culture (søgeresultat). royalsociety.org er lukket i miljøet | OK |
| Halley betalte, "da bogen var færdig" | Royal Society tog stilling i 1686, før hele bogen var skrevet | **Rettet** til "da Newtons bog skulle trykkes" |
| Æblet: Newton fortalte det selv som gammel, ca. 60 år efter | Stukeleys håndskrift, blad 15 (faktafilen), samtalen 15. april 1726 | OK, "omkring 60 år" |
| Æblet i hovedet: Euler skrev det over 30 år efter Newtons død | Euler, *Lettres à une princesse d'Allemagne*, brev 52, 3. september 1760: "une pomme tomba sur sa tête" (Genève 1775, s. 202, archive.org `b30530660_0001`, OCR-teksten læst) og den engelske udgave fra 1802, s. 202 | **Rettet** 25. december 2026: Før stod "Det står ingen steder". Vi ved ikke, om Euler var den første |
| Hooke gættede på reglen i et brev | Hooke til Newton, 6. januar 1680: "in a duplicate proportion to the Distance" (Turnbull 1960, bind 2, s. 309, søgeresultat fra flere artikler) | OK |
| Newton skrev selv, at han ikke kendte grunden | General Scholium, 2. udgave 1713 (også i `js/kosmos/rumtid.js`) | OK |
| Månen er 356.000-407.000 km væk | NASA, eclipse.gsfc.nasa.gov (søgeresultat): 356.355 til 406.725 km over 5.000 år | OK med "ca." |
| Merkur når fire omgange på et år | 365,25 / 87,97 = 4,15. Farten er 1,61 gange Jordens og vejen 2,58 gange kortere | OK. Grunden er **rettet** 25. december 2026: Den korte vej betyder mest |
| 60½, når Månens træk i Jorden regnes med | S. 407, linje 16-20 | OK |
| S. 401: først let, så matematik for at undgå skænderier | S. 401 (drejebogen afsnit 14): "ut à pluribus legeretur" og "ne res in disputationes trahatur" | OK, men det gælder den sidste af de tre bøger. **Rettet** til "den sidste del" |
| Kalenderen: 10 dage bagud i 1642 | Regnet: 25. december 1642 → 4. januar 1643 | OK |
| Keplers regel kommer af Solens tyngdekraft (linjen i overblikket) | *Principia* 1687, bog 3, sætning 1-3 (Jupiters måner og planeterne) | OK |
