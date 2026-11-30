---
name: faktatjek
description: Faktatjek nye eller ændrede tekster i AtomLab med tal, datoer, forklaringer eller citater, før de kommer med. Brug den ved nye tekster i fænomener, kategorier, hjælp, ordbog og citater, eller når brugeren skriver /faktatjek.
---

# Faktatjek

1. **Find teksterne** i diffet eller i de filer, brugeren nævner. Del dem op i påstande, så hvert tal, hver dato, hver årsag og hvert citat står for sig.
2. **Læs fælderne:** [tjekliste B](../../../docs/tjeklister/b-fakta.md) og [de kendte fælder i fakta](../../../docs/erfaringer/fakta-faelder.md) (oversigt: læs den og de filer, der passer til emnet). Bruges skill'en, før teksten er skrevet, så læs dem først, og skriv teksten bagefter.
3. **Tjek med kilder:** Op til ca. 15 påstande tjekker du selv med websøgning (en hjælpeagent skal læse det hele igen og koster mere). Ved flere: Lad en Sonnet-hjælpeagent finde kilderne og ordlyden til hver påstand og svare ærligt "ikke fundet", og vurder så selv (Opus) hver påstand mod kilderne. Ved meget store tjek (fx et nyt faktagrundlag) kan 1-3 Opus-hjælpeagenter dele påstandene mellem sig. Hver påstand skal have en kilde, helst NASA, ESA, IUPAC, NIST, en lærebog eller en fagfællebedømt artikel.
   - Citater skal have den præcise ordlyd og den oprindelige kilde. Står citatet oversat, skal det siges. Kan ordlyden ikke bekræftes, droppes citatet.
   - Kan en kilde ikke læses direkte (kun et søgeresultat), så sig det.
4. **Saml resultatet** i en tabel: påstand, OK, ret eller fjern, kilde og forslag til ny tekst.
5. **Ret teksterne.** Er du i tvivl, så skriv mere forsigtigt eller fjern det. Forenklinger skal siges ærligt (fx i "Ærligt talt" eller under "Vil du vide mere?").
6. **Sproget:** Teksten skal stadig være let at læse for en 13-årig, med korte sætninger. Nye fagord skal i `js/data/ordbog.js`.
7. **Skriv nye fælder** ind i den fil under `docs/erfaringer/fakta-faelder/`, emnet hører til (se oversigten `fakta-faelder.md`), så de ikke sker igen.
