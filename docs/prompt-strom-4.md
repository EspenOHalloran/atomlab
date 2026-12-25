# Prompt: Strøm og magneter PR 4, links begge veje, alle størrelser og ydelsen

**Kørt 23. december 2026** (uden punkt 5, for prøven var ikke taget).

*Skrevet 23. december 2026 af sessionen PR 3b. Kræver et go fra jer eller orkestratoren. Tag helst prøven (nr. 48, 50, 51 og 53 i [Ikke afprøvet](arkiv/ikke-afproevet-25-dec-2026.md)) først, så dens rettelser kan komme med her.*

> Spor Strøm og magneter, PR 4 "Links og eftersyn". Navngiv chatten "Strøm og magneter · PR 4: Links og eftersyn". Ny gren fra `main`. Opus, høj.
>
> **Læs kun det her:** docs/lige-nu/strom.md, docs/kode/strom.md, docs/drejebog-strom.md afsnit 7, docs/erfaringer/fakta-faelder/strom.md og stilguiden A2 og B7. Af koden kun det, der røres, med `grep` (`data-gaa`, `HVORFOR`, `LINKS`). Mønsteret for links er dem, Lys og farver fik i sin PR 4b.
>
> **Byg:**
> 1. **Links ind til Strøm** (drejebogens afsnit 7): Batteriet ("Hvad kan strømmen ellers?"), Reaktoren (nyt "Hvorfor?": "Hvordan bliver varmen til strøm?", damp drejer en generator), Det periodiske system (jern, kobolt, nikkel, neodym og kobber), Solstormen og `nordlys` ("Se et magnetfelt") og Opdagelserne (Ørsted, når hans bog er der, og Faraday). Tjek først, hvem der ejer filerne lige nu: Reaktoren hører til Småting og Opdagelserne til Videnskabsfolkene.
> 2. **Links ud:** Batteriet, Ørsteds bog og Ordbogen. Et link kan åbne et bestemt bord (`vælg('elmagnet')`), hvis det er let.
> 3. **Alle størrelser:** 1440×900, 1024×768, 768×1024, 844×390 og 390×844 for turens fem trin og de tre borde, også med "Magnetfelt" og ledningen på tværs.
> 4. **Ydelsen:** Elektromagneten med 40 ringe og 20 clips er det tungeste bord: 158.000 trekanter på pc, 111.000 på tablet og 53 tegnekald (Nålen: 30.000 og 43), målt 23. december 2026. Se efter på den rigtige tablet med `?maal`, og sæt spolens rør ned på `LAV_KVALITET`, hvis det hakker.
> 5. **Prøvens rettelser**, hvis den er taget, og for hver: gælder den alle forløb?
>
> **Pas på:** Kun det bord, der er fremme, må røre lampens lys. Blink-sikringen (`RO` i `spole.js`, `MØLLE.mest`) må ikke slækkes. En rettelse i `kilde.js` rammer både Nålen og Elektromagneten.
>
> **Til sidst:** docs/kode/strom.md, sporets fil, plan-strom.md og prøvelisten. `/faktatjek` på nye tekster, `/faerdig`, PR og merge.
