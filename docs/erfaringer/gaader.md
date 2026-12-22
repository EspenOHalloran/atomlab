# Erfaringer: Gåderne

*Oversigten er [erfaringer.md](../erfaringer.md). Startet 22. december 2026 med gåde 6. Ældre erfaringer om Gåderne står under grafik, tests og fakta-fælderne.*

- **En grænse, der aldrig har været nået, er ikke prøvet** (skinnens ring, 22. december 2026): `LUKKES_VED = 8` blev skrevet, da der var fem gåder, og ingen havde set ringen. Med 8 rigtige gåder var naboerne ude af billedet, for radius var fast (30), mens vinklen mellem gåderne blev tre gange så stor. Skriv en konstant for "når der bliver mange" sammen med et tjek, der prøver den med mange, eller lad være med at skrive den.
- **To kerner, der støder sammen, regnet med samme fysik som Værkstedet, ser bedre ud end en tegnet animation** (gåde 6): Kuglerne trækkes mod midten af deres klump og skubbes fra hinanden, og når klumperne bliver til én, pløjer de små kugler sig selv ind. Kun midterne styres. Det gav halsen mellem kernerne, dråben og delingen gratis.
- **Et kort wow-øjeblik skal ses i slowmotion:** Sammenstødet varede ca. 0,2 s, og på det første billede var det forbi. De første 0,45 s vises med 0,3 gange farten, og glimtet står dér, hvor kernerne rører hinanden.
- **Se et glimt på et præcist tidspunkt:** Testbrowseren tegner ét billede i sekundet med fuld grafik, så et glimt er væk, før billedet tages. Hold `requestAnimationFrame`, spol scenen, og slip ét billede ad gangen (`tests/vaerktoejer/gaade119-billeder.mjs`).
- **Hvide skilte (`#ffffff`) gløder** og bliver uskarpe med gløden slået til. `#cdd8ee` er lige så let at læse og gløder ikke. Det ses kun med `FULD_GRAFIK=1`.
