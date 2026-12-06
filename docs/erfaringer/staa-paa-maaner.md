# Erfaringer: Stå på månerne (spor Måner, L1-L5)

*Startet i L1 (6. december 2026). Stå på Mars står i [staa-paa-mars.md](staa-paa-mars.md), og den fælles motor er beskrevet i [kode/maaner-staa.md](../kode/maaner-staa.md).*

- **Træk en fælles motor ud uden at ændre den gamle (L1):** Først blev Mars målt. Det var billederne fra `tests/vaerktoejer/landskab-lille.mjs` og tablettens tider fra `staa-tid.mjs`. Derefter blev kernen trukket ud til `landskab-kerne.js`, og det samme blev målt igen i samme session.
  - Billederne var ens byte for byte (bortset fra UI-overgange), og tiderne var ens inden for støjen.
  - Det, der er nyt pr. klode, er overfladens fragment-shader, himlen og det, der står på jorden. Alt andet (nettet, lagene, skyggerne, AO, højden under kameraet) er fælles.
- **Højder ud fra skyggerne (fotoklinometri) skal tjekkes ved at lyse dem op igen (L1):** Der findes ingen fri højdemodel af Conamara. Derfor kom højderne fra Galileos billede (`lav_isverden.py`), og tjekket var at lyse de regnede højder op med Solen som i billedet og sammenligne. Det gav korrelationen 0,909 og 2,0 % skygge i billedet mod 1,8 % i tegningen.
  - Med en "forstærkning" (`RELIEF` = 2) blev skråningerne dobbelt så stejle, og mange lå i skygge, som ikke findes i billedet. Det så ud som en mærkelig, mørk østside.
  - De sorte skygger i billedet giver ingen hældning (de er bare sorte). Læg hele højdeforskellen (skyggens længde · tan(Solens højde)) i en stejl klint i den ende, der vender væk fra Solen, med en flad bund. Så passer skyggerne igen.
- **Stedet skal stå ved noget at se på (L1):** Midt på en flage var udsigten en flad slette, og klinten lå 400-600 m væk. Stedet blev flyttet ud på kanten af flagen (`øst`/`nord` i `STEDER`), og så kunne man se ned ad klinten.
  - Find stedet i lagene ved at tegne et højdekort omkring det, før der tages skærmbilleder.
- **Med Solen i ryggen ser isen flad og hvid ud (L1):** Om morgenen kl. 7 (Solen 15° oppe i øst bag én, der kigger mod Jupiter) skjuler hver klump sin egen skygge, og isen ligner sne. Kl. 6,6 (Solen 9° oppe) kaster klinten en lang skygge ud mod Jupiter. Det er det billede, drejebogen bad om ("lange skygger mod Jupiter").
  - Prøv flere klokkeslæt med `tests/vaerktoejer/maane-kig.mjs`, før startklokken vælges.
- **Skyggerne på lys is er ikke sorte (L1):** Is kaster ca. 5 gange så meget lys tilbage som Månens støv. Lyset fra isen omkring (`omkring` i shaderen) skal derfor løfte skyggerne til mørkebrunt, ellers ligner skyggen et hul i nettet.
- **Øjet vænner sig til natten (L1):** I Jupiters skær (ca. 0,6 % af sollyset) var isen sort med eksponeringen fra Mars' grænser. Nu tilpasser eksponeringen sig mere (potensen 0,55 og op til 6), så isen kan anes i Jupiters lys. Jupiters egen eksponering følger kun med potensen 0,8, så Jupiter ikke bliver bleg.
- **Isklumper, der er lysere end isen, ligner plastik (L1):** Med Mars' stenmønster, ekstra lyse og spidse, lignede klumperne ædelsten. De blev flade (profilen `t^0,35`), færre og ikke lysere end isen omkring.
- **Startblikket skal passe til hullet mellem panelerne (L1):** På en tablet på højkant er der kun ca. 25° i bredden, og Jupiter (12,2°) stod i kanten og under knapperne. `startBlik()` drejer og løfter blikket, så hele Jupiter står i hullet med lidt luft. På pc er blikket uændret.
