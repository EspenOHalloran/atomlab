# Eftersyn af Newtons bog (24. december 2026)

*Opgave 6 i [prompt-ti-minutter.md](../prompt-ti-minutter.md), lavet af Opus xhigh. Kun læst, intet er rettet, og ingen tests er kørt. Linjenumrene gælder `origin/main` ved `a9466ef0`. "data" er `js/data/opdagelser/newton.js`, og "forløb" er `js/data/forloeb/newton.js`.*

**Gennemgået:** alle tekster i data og forløb, koden i `js/bog/newton*.js` (læst, ikke kørt i en browser), regnestykkerne (kørt i Node), s. 403, 406 og 407 og tegningen fra 1728 (set som billeder), faktafilen og `newton-tekster.md`.
**Mangler:** udseendet i browseren og på telefon og `js/bog/newton-streger.js`. Engelsk fra 1728 er kun holdt op mod OCR-teksten i to stykker.

**Kort sagt:** Bogen holder. To ting er forkerte (fund 1 og 2), og to steder i gåden modarbejder teksten sig selv (fund 3 og 4). Resten er forklaringer, der kan blive klarere.

**Status 25. december 2026: Alle 10 fund er tjekket igen og rettet.** Ingen venter. De ændrede tekster er set på pc (1280×800) og telefon (375×667 og 812×375). Linjenumrene i fundene er fra før rettelserne.

## Fundene, det værste først

### 1. Beviset med Jupiters måner går i ring (data:483)
- **Står:** "Med Newtons tal fra s. 403 (afstandene 5,578 · 8,878 · 14,168 · 24,968 …) giver det ca. 55,4 for alle fire. Det er Keplers regel".
- **Galt:** De fire afstande er den nederste række, "Ex temporibus periodicis". Newton har regnet dem ud fra tiderne **med Keplers regel**, så de må give det samme tal. Det viser ingenting. Bogen siger det selv i data:402 ("Den nederste række er regnet ud fra omløbstiderne").
- **Kilde:** S. 403 (set som billede). Regnet efter: 5,578 · (tid / Ios tid)^(2/3) giver 5,578 · 8,878 · 14,171 · 24,961, altså rækken selv.
- **Forslag:** Brug den målte række lige over, Flamsteeds: "Med Flamsteeds målinger fra s. 403 (afstandene 5,578 · 8,876 · 14,159 · 24,903 og tiderne 1,77 · 3,55 · 7,17 · 16,75 døgn) giver det ca. 55 for alle fire." (Regnet: 55,4 · 55,4 · 55,3 · 55,0.)
- **Skal rettes med:** kommentaren i data:482, `tests/opdagelser.mjs` 771-774 og 782 (leder efter "ca. 55,4"), `drejebog-newton.md` 159 og 214 og rækken i `newton-tekster.md` afsnit 3.
- **Status 25. december 2026:** Rettet som foreslået: Flamsteeds målinger (fra månernes formørkelser) og "ca. 55 for alle fire". S. 403 er set igen som billede. Testen regner nu på den målte række.

### 2. "Det står ingen steder" passer ikke (data:459)
- **Står:** "Fik han et æble i hovedet? Det står ingen steder."
- **Galt:** Det står hos Leonhard Euler, en af 1700-tallets største matematikere: "happening one day to be lying under an apple-tree, an apple fell upon his head".
- **Kilde:** Euler, *Letters to a German Princess*, brev 52 fra september 1760 (engelsk udgave 1802, s. 202, archive.org `lettersofeuleron01eule`). Kun det afsnit er læst, i OCR-teksten. Brevet før er dateret 1. september 1760. Jeg har ikke undersøgt, om Euler var den første.
- **Forslag:** "Nej, det har andre fundet på. Over 30 år efter Newtons død skrev matematikeren Euler, at æblet ramte ham i hovedet. Newton selv fortalte kun, at tanken kom, da han så et æble falde: …" Ret også `drejebog-newton.md` 142, og skriv fælden ind i `fakta-faelder-videnskabsfolk-2.md`.
- **Status 25. december 2026:** Rettet, lidt mere forsigtigt: "Ikke så vidt vi ved. Over 30 år efter hans død skrev matematikeren Euler, at æblet ramte ham i hovedet." Der står ikke, at han fandt på det, for vi ved ikke, om han var den første. Eulers brev er nu også læst på fransk (3. september 1760: "une pomme tomba sur sa tête", OCR-teksten, archive.org `b30530660_0001`, s. 202).

### 3. Kopernikus får at vide, at han ikke passer, men han var tættest på (data:257 og 261)
- **Står:** Ved 60⅓: "nu trækker tyngden en lille smule for kort". Ved 60: "Ved 60 mødes de. Og i dag ved vi, at Månen i gennemsnit er 60,3 jordradier væk."
- **Galt:** 60⅓ **er** 60,3. Den kvikke læser spørger, hvorfor det rigtige tal ikke passer, og får intet svar her. Forklaringen (Månen trækker også i Jorden) ligger i to lukkede bokse (data:281 og 485).
- **Kilde:** Regnet med tal fra i dag: Trækker kun Jorden, giver 27,32 døgn 60,1 jordradier. Regnes Månens masse med, bliver det 60,4. Den målte middelafstand er 384.400 km = 60,3.
- **Forslag til 261:** "Ved 60 mødes de. I dag ved vi, at Månen i gennemsnit er 60,3 jordradier væk, så Kopernikus var tættest på. Forskellen kommer mest af, at Månen også trækker i Jorden." (Testen leder efter "60,3 jordradier" og består stadig.)
- **Status 25. december 2026:** Rettet med en kortere linje: "Kun ved 60 mødes de. I dag måler vi 60,3 jordradier, så Kopernikus var tættest på. Månen trækker nemlig også lidt i Jorden." Forslaget blev skåret af under "mere" på en telefon (375×667). Regnet igen: 60,1 uden Månens masse, 60,4 med, målt 60,3.

### 4. Svaret på gådens del 2 står lige før spørgsmålet (data:246 og 252)
- **Står:** Broen: "det passer kun, hvis Månen er 60 jordradier væk". Derefter: "Træk Månen langs linealen. Hvor er de to streger lige lange?"
- **Galt:** Svaret er lige blevet sagt, så der er intet at finde ud af.
- **Forslag:** Gør det til en prøve i stedet: Broen: "Vi regnede med, at Månen er 60 jordradier væk (60 gange så langt fra Jordens midte som os). Men astronomerne var ikke enige." Start: "I Newtons bog står der fem afstande. Passer det også med de andre? Træk Månen langs linealen."
- **Status 25. december 2026:** Rettet. Broen: "Vi regnede med, at Månen er 60 jordradier væk … Passer det? Astronomerne var ikke enige." Start: "Er de to streger også lige lange ved nogen af de andre?"

### 5. Turens vigtigste "derfor" mangler et led (forløb:97)
- **Står:** "Lige så langt: 4,9 meter! Månens minut passer med stenens sekund, og derfor sagde Newton, at det er den samme kraft."
- **Galt:** Månen er 60 gange så længe om det. For et barn ligner det to **forskellige** kræfter. Leddet, at tyngden bliver svagere med afstanden, står kun i den lukkede boks (forløb:100).
- **Forslag:** "Lige så langt: 4,9 meter! Det er lige præcis, hvad den samme kraft ville gøre, når den bliver svagere på vejen ud til Månen, sagde Newton." Det røber ikke, hvor meget svagere.
- **Status 25. december 2026:** Rettet med egne ord (højst 22 ord): "Newton regnede efter: Det er den samme kraft, men så langt ude er den svagere." Boksen under den siger nu noget andet end linjen (Månen falder kun 1,4 millimeter på ét sekund) og røber stadig ikke, hvor meget svagere.

### 6. Merkurs fire omgange får kun den mindste grund (data:453)
- **Står:** "Merkur er tættest på, hvor tyngden trækker hårdest, så den når fire omgange, mens Jorden går én."
- **Galt:** Merkur går 1,6 gange så hurtigt som Jorden, men dens vej er også 2,6 gange kortere. 1,6 · 2,6 = 4,15. Den korte vej betyder altså mest.
- **Kilde:** Regnet (Merkurs middelafstand 0,387 gange Jordens, farten går som 1/√afstand).
- **Forslag:** "Merkur er tættest på. Dér trækker tyngden hårdest, så den går hurtigst, og vejen rundt er kortest. Derfor når den fire omgange, mens Jorden går én."
- **Status 25. december 2026:** Rettet som foreslået. Regnet igen: 1,61 · 2,58 = 4,15.

### 7. Ved 8 km i sekundet er "lige så hurtigt" ikke helt rigtigt (forløb:70 og 73)
- **Står:** "Jorden runder væk under den lige så hurtigt" og "Så stenen kommer ikke tættere på".
- **Galt:** Det gælder en cirkel, og den kræver 7,6 km/s fra bjerget. Med 8 går stenen fra 510 km op til 2.122 km på den anden side og ned igen, og det kan man se på tegningen. På vej tilbage kommer den altså tættere på.
- **Kilde:** Regnet med `kast(8)` i data.
- **Forslag:** 70: "… men Jorden runder væk under den **mindst** lige så hurtigt." 73: "Så stenen rammer ikke jorden."
- **Status 25. december 2026:** Rettet, men ikke med "mindst lige så hurtigt": Det passer heller ikke, når stenen er på vej ned igen på den anden halvdel. Nu: "men Jorden når hele tiden at runde væk under den", og i boksen "I det første sekund falder stenen 4-5 meter … Så stenen rammer ikke jorden."

### 8. Det samme siges flere gange
- Månens afstand skifter mellem 356.000 og 407.000 km: data:292 og 505, næsten ord for ord.
- Tegningen er trykt i 1728, året efter Newtons død: data:375 og 498.
- 60 og 60½, fordi Månen trækker i Jorden: data:281 og 485 (og i selve oversættelsen, data:423, hvor det hører til).
- **Forslag:** Slet 505's første to sætninger eller 292, og slet 498 eller kort den ned. Bliver fund 3 rettet, kan 485 også gå ud.
- **Status 25. december 2026:** Rettet: Tallene for Månens afstand står kun i "Ærligt talt", linjen "60 eller 60,3?" er væk (60½ står nu ved regnestykket), og linjen om tegningen er kortet ned.

### 9. Fagord uden forklaring i Newtons sider
- "Omløbstid" (data:327, 401 og 406), "hypotese" (403, 406 og 425), "bueminutter" og "fiksstjernerne" (414 og 416). "Omløbstid", "bueminut" og "fiksstjerne" findes ikke i Ordbogen. Kun 327 er i et felt, der lyser. Resten er i "Linje for linje", så det haster ikke.
- **Forslag:** 327: "Så lang tid er månerne om en omgang … Så langt er de fra Jupiters midte." 403: "Hypotese 6 (en antagelse, Newton bygger på)". 414: "fire eller fem bueminutter (et bueminut er 1/60 af en grad)".
- **Status 25. december 2026:** Rettet: "Omløbstider", "Hypotese 6", "bueminut" og "fiksstjerner" er forklaret i en parentes, første gang de kommer.

### 10. En forkert kommentar i koden (forløb:14)
- **Står:** "den anden side af Jorden" passer ikke på nogen fart. Men 7,45 km/s lander 16.300 km væk, 146° rundt (regnet med `kast`). Gættet er stadig rigtigt, for spørgsmålet siger 8. Ret kun kommentaren til "ikke på nogen hel fart".
- **Status 25. december 2026:** Kommentaren er rettet.

## Tjekket, og det holdt
- **Halley i 1684:** Han spurgte om banen, og Newton svarede en ellipse med det samme, men kunne ikke finde regnestykket (De Moivres notat, Newton Project `OTHE00034`, afsnittet læst).
- **Fiskebogen:** Royal Societys egen nyhed fra 2012 siger det samme: Pengene var brugt, og Halley fik løn i fiskebøger (søgeresultat, royalsociety.org er lukket i miljøet).
- **Hookes brev** fra 6. januar 1680 med "duplicate proportion to the Distance" (søgeresultat, flere artikler).
- **Månetesten:** 15,01 fod med Newtons egne tal står også i en faglig gennemgang af testen (15,009 fod, søgeresultat, dioi.org er lukket). Regnestykkerne med Newtons tal og tal fra i dag passer trin for trin.
- **S. 401:** Den lette udgave og grunden til at lave den om (OCR-teksten læst).
- **Afskrifterne** af s. 403, 406 og 407 passer med billederne, også 60¾, som er et andet tal i senere udgaver. 60⅓ ved Kopernikus er slidt, men ligner. Udgaven fra 1729 har også 60 og en brøk dér, som OCR'en ikke kan læse.
- **Oversættelserne:** Ingen meningsfejl fundet i de steder, der lyser, eller i "Linje for linje".
- **Tegningen:** Bogstaverne A-G står de rigtige steder i forhold til stikket. Banerne, landingerne (6.200 km ved 7 km/s), omgangen på 1 time og 52 minutter, 27 døgn ved Månen og de to fald på 4,9 m er regnet rigtigt. Eneste forskel: Den yderste ring på stikket er aflang, og i "Ud til Månen" er den tegnet rund.
- **Sidde fast:** Ingen tilstand fundet i turen, gåden eller laboratoriet, hvor man ikke kan komme videre (kun læst i koden).
- **Portrættet, alderen (41 og 46), kalenderen, 77 år fra Galilei og Pepys:** ingen fejl fundet.
