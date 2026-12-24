# Lige nu: Lys og farver

*Startet 22. december 2026 efter jeres go ("Byg løs. Vi må teste senere"). Planen med fire PR'er er [plan-lys.md](../plan-lys.md), drejebogen [drejebog-lys.md](../drejebog-lys.md), koden [kode/lys.md](../kode/lys.md).*

## Senest lavet
**Bordet fra Blender (23.-24. december 2026, tre sessioner, status prøve, kun med `?lysbord=blender`):** Bordet, kilderne, pladen med sprækken, prismets fod, væggens ramme, skålene og skeerne er bygget i Blender. Metal og lak får flammens farve. Regnbuen og stregerne er målt ens med i dag. Det er ca. 25-30 % tungere at tegne på testmaskinen, så anbefalingen er at måle på Tab A11, før alle får det. Se [dommen](../plan-grafisk-loeft.md#bordet-i-lys-og-farver-dommen-23-december-2026) og billederne [lysbord.jpg](../blender-proeve/lysbord.jpg) og [lysbord-tablet.jpg](../blender-proeve/lysbord-tablet.jpg). Test: `lys-blender` (11 tjek), og `lys` er uændret (50 tjek).

**Ikke afprøvet af jer:** nr. 25 (trin 1-3 og laboratoriet), nr. 28 (trin 4), nr. 32 (det nye laboratorium), nr. 34 (de mørke streger), nr. 36 (udfordringerne), nr. 37 (elektronens trin) og nr. 70 (bordet fra Blender, farten på tabletten) i [ikke-afproevet.md](../ikke-afproevet.md). Tablettens billeder/s er ikke målt. På testmaskinen koster neon (12 streger) op til 15 % mere end hydrogen. Dykket gennem sværmen koster det samme som resten.

## Næste
**Delen er hel og venter på prøven** (numrene ovenfor). Siger I ja til bordet fra Blender, så er skiftet lille: `VIL_HAVE` i `js/lys/bord.js` vendes om (som `?baenk=gammel` ved kvantebænken), og hele `lys` køres igen. Strøm og magneter har fået sit eget spor ([strom.md](strom.md)).

## Spørgsmål til jer
**Bordet fra Blender: jeres valg 24. december 2026: "Det kører glat på Tab A11, giv det til alle"** ([prompten](../prompt-lys-blender-4.md), startes på den næste frie plads). Sessionens egne valg står i [plan-lys.md](../plan-lys.md).
