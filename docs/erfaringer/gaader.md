# Erfaringer: Gåderne

*Oversigten er [erfaringer.md](../erfaringer.md). Startet 22. december 2026 med gåde 6. Ældre erfaringer om Gåderne står under grafik, tests og fakta-fælderne.*

- **En grænse, der aldrig har været nået, er ikke prøvet** (skinnens ring, 22. december 2026): `LUKKES_VED = 8` blev skrevet, da der var fem gåder, og ingen havde set ringen. Med 8 rigtige gåder var naboerne ude af billedet, for radius var fast (30), mens vinklen mellem gåderne blev tre gange så stor. Skriv en konstant for "når der bliver mange" sammen med et tjek, der prøver den med mange, eller lad være med at skrive den.
- **To kerner, der støder sammen, regnet med samme fysik som Værkstedet, ser bedre ud end en tegnet animation** (gåde 6): Kuglerne trækkes mod midten af deres klump og skubbes fra hinanden, og når klumperne bliver til én, pløjer de små kugler sig selv ind. Kun midterne styres. Det gav halsen mellem kernerne, dråben og delingen gratis.
- **Et kort wow-øjeblik skal ses i slowmotion:** Sammenstødet varede ca. 0,2 s, og på det første billede var det forbi. De første 0,45 s vises med 0,3 gange farten, og glimtet står dér, hvor kernerne rører hinanden.
- **Se et glimt på et præcist tidspunkt:** Testbrowseren tegner ét billede i sekundet med fuld grafik, så et glimt er væk, før billedet tages. Hold `requestAnimationFrame`, spol scenen, og slip ét billede ad gangen (`tests/vaerktoejer/gaade119-billeder.mjs`).
- **Hvide skilte (`#ffffff`) gløder** og bliver uskarpe med gløden slået til. `#cdd8ee` er lige så let at læse og gløder ikke. Det ses kun med `FULD_GRAFIK=1`.
- **Mange små ting, der kun flytter sig efter én formel, regnes i shaderen** (mørk energi, 23. december 2026): Alle galakser får kun ét nyt tal pr. billede (`uA`), så 74 galakser med spor koster to kald og intet arbejde i JS (`js/gaader/galakser.js`).
- **Streger, der ligger tæt, brænder ud på telefonen:** Bredden er i skærmpunkter, så på en lille scene løber 14 ringe sammen til en hvid klat med glød. Gør dem tyndere og svagere dér, og hold opaciteten under grænsen for gløden.
- **Vis det målte stort først, og zoom ud, når buddet kommer:** Tragten fyldte en tredjedel af billedet før svaret. Nu fylder den det hele, og zoomet ud viser, hvor meget fremtid ingen har målt.
- **En drejebog kan nævne noget, der kun er planlagt:** `hvorfor: 'moerktAnti'` stod i drejebogen, men kortet er ikke bygget, og et ukendt id ville have stoppet trinet. Slå id'er fra en drejebog op i koden først.
- **En test, der tæller gåderne, skal tælle selv** (`påSkinnen().length`): To tjek havde et fast tal og fejlede, da gåde nummer ni kom.
- **Alt følger ét tal, som fingeren styrer** (før Big Bang, 23. december 2026): Himlen, galakserne, kernerne og linjen regnes af pladsen `s`, ikke af et ur. Så virker træk, knap, "Næste ›" og baglæns af sig selv, og testen kan bare flytte `s`.
- **Når man står midt i det, skal galakserne ligge om kameraet, ikke om et midtpunkt:** Trækkes de sammen om et punkt i billedet, ser det ud, som om Universet begyndte dér. Ligger de langt ud om kameraet, kommer der flere og flere til syne, når afstanden falder.
- **Lyse streger (additive) forsvinder på en lys himmel.** Tidslinjen fik et mørkt, blødt bånd bag sig, og håndtaget tegnes med almindelig blanding. Neutrinoerne på den lyse tåge er også almindelig blanding.
- **Mange små galakser oven i hinanden brænder ud:** Ved 1 milliard år blev billedet hvidt. Gør dem mindre og svagere, når der kommer flere.
- **Et mønster, der regnes i JS, koster:** 1024 × 512 punkter tog et halvt sekund og ville stoppe skinnen, hver gang Gåderne åbnes. Regn det i bidder på få ms, og læg det i grafikkortet til sidst.
- **Et stribet net i støjen ses på store flader:** Drej hvert lag støj skævt, og læg det to gange oven i hinanden, så firkanterne forsvinder.
