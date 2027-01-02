# Blender: film af landskaber (Olympus Mons)

*Delt fra [blender-2.md](blender-2.md) 1. januar 2027, fordi den var over 20 KB. Reglen om, hvornår noget laves i Blender, og faldgruberne står i [blender.md](blender.md). Filmen selv: [plan-olympus-film.md](../plan-olympus-film.md).*

## Filmen over Olympus Mons, prøven (26. december 2026, `billeder/solsystem/lav_olympus_film.py` og `olympus_film_*.py`)
- **Der findes et højdekort over Mars i 20 m** (USGS, CTX Analysis Ready Data på AWS, `astrogeo-ard`, CC0). Programmets kort har 220-520 m. Striberne passer ikke sammen af sig selv: En lå ca. 500 m forkert. Ret dem ind mod hinanden med krydskorrelation i felter, der er **normeret**. Uden det blev svaret altid 0.
- **Knæk, ringe og sømme kommer ved kanten af det udfyldte.** Glat et bælte på ca. 14 punkter langs kanten. Gør det ikke, hvor der er skarpe kløfter: Ved skrænten blev de bløde.
- **Se hele klippet, før det kaldes færdigt.** Tre små spidser i kortet blev til sorte ruder på væggen i de sidste to sekunder. De første 40 billeder var fine. Tegn hvert 12. billede i lille størrelse først.
- **Himlen ved Solen blev hvid, fordi landet styrede lyset.** Med lavere eksponering, en filmkurve, der holder farven (90 % lysstyrke), og mere fremadrettet spredning i grønt blev den blå. Prøv farverne på gemt, utonet lys (`_lys.npz`). Det tager sekunder, ikke minutter.
- **Støvluften regnes bagefter** ud fra afstanden (numba, ca. 3,5 s). Volumen i Cycles ville sandsynligvis tage meget længere uden grafikkort (ikke målt).
- **Nettet må ikke regnes for hvert kamera i klippet.** Hvert ottende er nok, og nettet er det samme hele vejen, så intet flimrer.
- **Kompositoren stopper uden grafikkort:** `scene.render.compositor_device = 'CPU'`.
- **Fotos på 16.384 punkter bruger al hukommelsen.** Tag ét ad gangen, og kør ikke to tunge job samtidig.

## Film af et landskab (Olympus Mons, prøve 2, 26. december 2026)
- **Find udsigten først, i 640 × 360:** 16 små billeder tog under to minutter og ændrede valget. Vinklen fra nord så bedre ud end alle dem, der var tænkt på forhånd.
- **"Skygge til form":** Et samlet foto med kendt retning til Solen kan regnes om til små højder og lægges oven på et groft højdekort. Så får hele bjerget ens detaljer, og lyset kan komme fra en anden side. Striber af finere kort gav lige streger i lav sol (`form()` i `billeder/solsystem/olympus_film_bjerg.py`).
- **Et foto med skygger i må ikke males på, hvis Solen står et andet sted:** Kraterne bliver belyst fra den forkerte side (fejl i prøve 1).
- **Kanten mod himlen:** Regn luften to gange i de pixel, der er både land og himmel, og bland efter alfa. Dybden alene giver takker.
- **Lange kørsler:** Gem hvert billede under et midlertidigt navn og omdøb det. Så kan kørslen dræbes når som helst (prøvet).
- **En stor, ukomprimeret fil hos USGS** hentes i 12 dele med `Range`: 9 sekunder i stedet for flere minutter.

## Sten og jord tæt på (Olympus Mons, prøve 2 del B, 26. december 2026, `olympus_film_sten.py`)
- **Læg nulpunktet ved kameraet, og regn i meter.** Så kan en sten på 1 cm og en calderavæg 60 km væk stå i den samme scene uden at ryste.
- **Jorden i tre lag:** 5 mm mellem punkterne (41 m), 30 cm (2,5 km) og kortets 20 m. Trekanterne deles efter, hvad en pixel kan se. Det blev kun 2,3 mio. Regn normalerne fra den fulde højde, **før** et felt sænkes under et andet, ellers får det mørke kanter.
- **143.000 sten kan sagtens være med** (33 s pr. billede i 16 samples) som kopier af 14 former (hver ca. 100.000-300.000 trekanter). Lav dem som almindelige objekter, der deler net.
- **Stenene ser først rigtige ud, når jorden retter sig efter dem:** 16-44 % begravet, støv op ad siden og en lille hale i læ for vinden.
- **Solen fra siden** gør sten til former. Med Solen forfra blev de mørke pletter.
- **Find en fejl ved at slå stedet op, ikke ved at gætte.** En tynd, mørk streg blev rettet tre gange som en samling mellem to felter. Afstanden i de mørke pixel viste, at den lå 9 m væk, midt i et felt: Det var et klippetrin på få millimeter.
- **Støj, der skal rulles (`np.roll`), skal gå rundt i ring.** Ellers kommer der lige streger på stenene.
- **Kanter mellem land og land:** Skriv afstanden ud som en AOV (så blandes den over pixlen ligesom farven), og bland luften for den nærmeste og den fjerneste nabo efter den. Det er gratis i forhold til dobbelt opløsning.
- **Ændres en fælles funktion (`læs_pas`, `læg_sammen`, `materiale`), så regn ét billede af hver scene, der bruger den.** Åbningen var gået i stykker, og det ses ikke i de automatiske tests.

## Flyvetur over jord og kant (Olympus Mons, prøve 3, 1. januar 2027, `olympus_film_kant.py` og `olympus_film_hirise.py`)
- **Led altid efter finere data i det arkiv, der allerede er åbent, før du finder på detaljer.** HiRISE (0,25-0,5 m) lå ved siden af CTX i `astrogeo-ard` som CC0. Syv strimler i 1 m blev hentet på 16 sekunder, fordi filerne har færdige, små udgaver (`out_shape` i rasterio).
- **Solens retning i et foto skal regnes ud fra årstid (Ls) og klokkeslæt i beskrivelsen,** ikke gættes ud fra højdekortet. Gættet var forkert med op til 29° i de dårlige strimler.
- **Hvor det fine højdekort mangler, har det grove kort falske, bløde buler.** Glat dem væk, og lad fotoet give formerne.
- **Lad landet lave overraskelsen:** Søg i højdekortet efter et sted, hvor jorden stiger mod kanten. 30 m til siden gjorde hele forskellen.
- **Ét stort, fast felt langs banen** (1 cm, 82 m) er enklere end et, der følger med, og intet kan hoppe. Vælg stenene efter det nærmeste kamera på hele banen.
- **Mange sten som én punktsky** (geometri-noder, `Instance on Points`), og slå bevægelse fra for alt undtagen kameraet. Så koster Blenders sløring højst ca. 20 %.
- **En kort lukker (0,25) og rolig drejning** holder det fjerne skarpt. 10° i sekundet med lukker 0,35 gav ca. 4 pixel sløring på hele bunden (regnet ud).
- **Giv et fint felt den samme farve som det grove i kanten,** ellers ses et lige hjørne på bunden.
- **Mål lysstyrken i det billede, der skal se rigtigt ud** (her billede 100), ikke i det første. Det var mørkt og gjorde resten for lyst.

## Klippevæg tæt på (Olympus-filmen, session 1, 1. januar 2027, `olympus_film_vaeg.py`)
- **En klippe skal ligge i et net, der hælder som væggen.** I et almindeligt højdekort har en lodret side næsten ingen punkter, og den bliver til udtværede striber. Gå ind mod væggen fra punkt til punkt, til punktet er inde i klippen, og halvér så skridtet seks gange. Uden det sidste kom der trappetrin på alle hylder.
- **Lag bliver til klippetrin,** når hårde lag er lodrette og bløde ligger længere inde, og støvet lægger sig i en glattet udgave af klippen. Store trin (6-12 m) mellem bundter af tynde så rigtige ud. Meget støj gjorde det til grus.
- **Prøv formen alene først** (et skyggebillede af fladen, 1 minut) i stedet for hele scenen (5-8 minutter).
- **Ru i fotoet = bar klippe.** Det giver et målt svar på, hvor klippen skal stikke frem. I skygge virker det ikke.
- **Skiftes et højdekort, så flytter alt sig.** MOLA i stedet for HRSC flyttede kortet 64 m, og kameraet fløj gennem jorden. Mål forskydningen med krydskorrelation, og se på profilen ved stedet.
- **Ret en fejl på det sted, den er.** Et mørkt, stribet hul blev først forklaret som et udhæng. Rettelsen hjalp ikke. Det var kanten af et felt, der faldt flere meter uden overgang. Tegn stedet igen, før en fejl kaldes rettet.
- **Kør hele banen, før den lange regning.** Enkelte billeder bygger kun det, de selv ser, så antallet af trekanter og hukommelsen siger ikke nok. Slet højdekortene, når nettet er bygget.
- **Et fint felt inde i et grovere med de samme former må ikke glide ned til en glat flade ved kanten** (session 1b): Den yderste række punkter lå på den glatte flade og stak op til 4,2 m op over klippen som en tynd, grå stribe. Den ligger over det grove felt 1 m og skal ellers bare fortsætte (så højst 0,3 m forskel). Blev ikke set i de små billeder, kun i fuld størrelse langs hele feltet.
- **Regn kontrolbilleder spredt over hele klippet først** (`SE_FØRST` i `olympus_film_kant.py`): Fejlen blev set efter 17 minutter og ikke efter to timer, og billederne før kanten kunne beholdes.
- **En regning over 2 timer startes løsrevet** (`setsid nohup ... &`), for et baggrundskald stoppes efter højst 2 timer. Et andet baggrundskald venter på en fil, som den skriver, når den slutter. Et script på siden gemmer billederne på deres egen gren fra et `git worktree`.

## Skrænten set fra luften (Olympus-filmen, session 2, 1. januar 2027, `olympus_film_skraent.py`)
- **Passer lyset ikke, så flyt stedet, ikke Solen.** Skrænten blev målt hele vejen rundt (højde, retning, dækning) på få minutter. Nordsiden havde både sidelys og de fleste HiRISE-fotos.
- **Et groft felt under et fint skal dække hele det fine og sænkes langt ned (600 m).** Ligger to felter i samme højde, kommer der lyse og mørke flager. Først fik trekanternes størrelse skylden.
- **CTX-kortet har huller og pukler på glat støv** (op til 440 m). Sammenlign formen med fotoet, og fyld dem, fotoet ikke viser.
- **Regelmæssige klippetrin ligner et fingeraftryk, også på afstand.** Bryd dem op, og brug dem kun på de stejleste sider.
- **Disen er gratis at ændre fra billede til billede,** for luften regnes efter Blender. Det gav et fladt klip en udvikling.
- **Kør aldrig to store scener samtidig:** Den ene blev stoppet af hukommelsen.

## Skrænten, de to klip regnet færdige (Olympus-filmen, session 2b, 1. januar 2027)
- **Se kontrolbillederne i fuld størrelse, også små udsnit 1:1.** I lille størrelse lignede blokkene sten. I fuld størrelse lignede de glatte kegler af ler. Det blev set efter 10 minutter, så kun fem billeder skulle regnes om.
- **Ting på 4-16 m kan ikke laves som buler i et felt med 2 m mellem punkterne,** når kameraet er 130-300 m over dem. De rigtige stenformer fra prøve 2 som punktsky (`læg_blokke`) løste det: 45.000 blokke, næsten samme regnetid og færre trekanter. Fra 600 m og op (klippet `op`) var bulerne gode nok.
- **Et bjerg vokser kun, når kameraet flytter sig meget i forhold til afstanden.** Flyt også kameraets vinkel med omtanke: Løftes den lige så meget, som toppen stiger, står toppen det samme sted i billedet, og så ser det ud, som om intet sker.
- **Solens skive i et billede med disen regnet for sig var en lille, grå prik.** Et skær om den, regnet ud fra vinklen til Solen (`solskær`), ligner et kamera. Det skal også regnes, når Solen er uden for billedet, ellers springer lyset.
- **Bløde himle får striber i filmen, ikke i billederne:** crf 20 gav lyserøde felter, 16 var fint og fyldte ca. 8 MB for 10 sekunder (1080p).
- **Skriv farvestandarden i filen** (`bt709`, sker nu i `film`). Uden den gætter afspilleren, og farverne kan blive lidt forkerte. De ældre klip har den ikke.

## Op ad den lange side (Olympus-filmen, session 3, 1. januar 2027)
- **Læs titlerne på fotoene, før du leder med øjnene:** Beskrivelserne (`RATIONALE_DESC` i LBL-filen) af 458 HiRISE-fotos blev hentet på 3 sekunder. "Lava flow" gav stedet med det samme. Arkivet har også målte HiRISE-højdekort (`hirise/controlled/dtm`), men ingen på nordsiden af Olympus Mons ud over skrænten.
- **Mål, om højderne fra et foto har den rigtige størrelse,** ved at sammenligne dem med det målte kort i bånd (70-180 m, 130-220 m osv.). Her passede de (83-96 %), men kortene lå 57 m forskudt, så sammenhængen så dårlig ud (r = 0,1), til forskydningen var fundet.
- **CTX-højdekortet i 20 m mister former under ca. 250 m.** Tag dem fra fotoet, og glat kortet lige så meget, ellers tælles de to gange.
- **Et groft foto ved siden af et fint giver en synlig grænse.** Mål ruheden i bånd begge steder, og læg det, der mangler, på det grove. Før var der kun en fjerdedel af skråningerne.
- **Læg kanten af et felt uden for billedet.** En kant tæt på kameraet, der vender mod det, ses som en tynd, mørk streg, også når den er bøjet ned.
- **HiRISE i 0,5 m som hældninger i lyset** (`fine_hældninger`) gør jorden skarp tæt på uden flere trekanter. Det koster ca. 15 % mere pr. billede (47 mod 54 s, målt mens en anden regning kørte).
- **Prikker langs horisonten** kommer, når farven er renset for korn, men andelen af land i pixlen ikke er. Bland de rene naboer i stedet (`horisont`).
- **En flyvetur over mønstre (lavastrømme, kanaler) skal begynde højt og slutte lavt:** Fra 900 m ses mønstret, fra 400 m mærkes farten.

## Siden regnet færdig (Olympus-filmen, session 3b, 2. januar 2027)
- **Et klip, hvor hele billedet er fuldt af små former i fart, fylder 2-3 gange så meget:** 22,4 MB for 9 sekunder med crf 16 mod ca. 8 MB for skrænten. crf 19 gav 13,9 MB, og himlen blev ikke værre. Prøv altså kompressionen for hvert klip, og sammenlign himlen forstærket seks gange.
- **Et højt flimmertal er ikke altid flimmer:** Flyt ét billede en halv pixel frem og tilbage, og mål forskellen. Den kommer af målingen selv og skal trækkes fra i tankerne (her 1,0-1,3 af de 1,3-1,5).
- **Hold øje med regningen med én vagt i baggrunden,** der kun melder sig ved slut, stop (intet nyt billede i 400 s) eller efter knap to timer. Det kostede tre korte ture på tre timer.

## Filmen samlet og lagt i programmet (Olympus-filmen, session 4, 2. januar 2027)
- **`aq-mode=3` og en 10 bit master gjorde filmen mindre og pænere på én gang:** 45 sekunder i 1080p med crf 21 blev 33,6 MB, hvor de fem klip hver for sig fyldte ca. 45 MB. Overgangene regnes i 16 bit, og afrundingen til 8 bit spredes (`sws_dither=ed`).
- **Se efter `level` i den færdige fil** (`ffprobe`). Uden `-level 4.0` blev den 5.0, som en billig tablet måske ikke kan afkode. `keyint=48` (et nøglebillede hvert andet sekund) gør det hurtigt at spole og kostede ca. 5 %.
- **SSIM mellem en mkv og en mp4 kan parre de forkerte billeder** (tiderne rundes forskelligt), så tallet blev lavt uden grund. Vælg billederne efter nummer, og sammenlign med de oprindelige PNG-filer.
- **Testbrowseren kan afspille H.264,** så film kan testes rigtigt (tid, spol og slut).

## Prøvebilleder til den længere film (Olympus-filmen, session 6, 2. januar 2027, `olympus_film_profil.py` og `olympus_film_slut.py`)
- **Sammenlignes højder fra siden, skal kameraet være helt vandret.** 2 grader oppefra løftede toppen 13 km i billedet, fordi den lå 340 km længere væk end Mount Everest.
- **Et omrids, alle kender, skal vende rigtigt i billedet.** Danmark set fra nord stod på hovedet og kunne ikke kendes.
- **Slå en fejl op i kortet, før den rettes.** Små, mørke streger fik først skylden for at være kanten mellem to net, og rettelsen gav en ny linje. Regnet fra pixel til bredde lå alle stregerne på præcis 16,0° nord, hvor to felter i fotokortet mødes (`uden_søm`).
- **Ord og kort samlet ét sted** forstyrrer mindre end i hvert sit hjørne. Hvide ord uden boks kræver en blød skygge på lys himmel.
- **Kør ikke to kørsler i samme mappe samtidig:** De deler `pas/` og kortene med fladens retning, og det sidste billede vinder.
