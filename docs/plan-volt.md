# Plan: Volt og ampere (`#volt`)

*Drejebogen er [drejebog-volt.md](drejebog-volt.md) (med jeres svar), fakta [fakta-volt-og-ampere.md](fakta-volt-og-ampere.md). Startet 31. december 2026.*

**Det første wow er:** Rummet er næsten sort. For hvert batteri vokser lyset fra glødetråden frem over messing, glas, træ og til sidst reolen bag bordet.

| PR | Indhold | Status |
|---|---|---|
| **1. Bordet, volt og ampere** | Delen, bordet i Blender, trin 1-2, en foreløbig slutning og et lille laboratorium | Lavet 31. december 2026 (status prøve) |
| **2. Bremsen og watt** | Varmetråden, turen ind i ledningen, firkanten, trin 3-4 | Først, når I har set PR 1 på Tab A11 ([prompten](prompt-volt-2.md)) |
| **3. Derhjemme** | Elkedlen og cyklisterne, trin 5 og hele kernesætningen (kortet ned) | |
| **4. Laboratoriet** | De to borde, udfordringer, kort og ord | |
| **5. Links og eftersyn** | Links begge veje, alle størrelser, ydelse og en wow-runde | |

## Valg i PR 1 (valgt af sessionerne, 1-7 godkendt af orkestratoren, kan ændres af jer)
1. **Opstillingen er symmetrisk** i stedet for røret til venstre og lampen til højre: røret forrest, lampen bagest i midten og en ring på hver side af lampen. Så fylder scenen mindre i bredden på telefonen, man ser "før" og "efter" på hver sin side i trin 2, og lyset kommer bagfra, så træ, glas og messing får glans.
2. **En kontakt af messing glider på en skinne** hen til det sidste batteri. Ellers ville kredsen være brudt med færre end fire batterier. Kredsen er åben, mens et batteri lægges i, så lampen går ud et øjeblik og kommer stærkere tilbage.
3. **Pilen har ét stykke lige over hvert batteri.** Spidsen er ved minus, hvor elektronerne løber ud.
4. **Elektronerne efter lampen er skjult af et væv i trin 2,** til man trykker på ringen. Ellers kunne man se svaret på gættet i ledningen.
5. **Lysstyrken på skærmen er presset sammen.** I virkeligheden giver ét batteri under 1 % af lyset fra fire, og så ville trin 1 være helt sort (`lampeSkær` i `js/data/volt.js`).
6. **Ringene viser én decimal** (0,2, 0,3, 0,4 og 0,5 ampere). Lampens tal er et skøn, så flere cifre ville love for meget.
7. **Opsamlingen siger noget nyt:** V og A på opladeren, og hvorfor et batteri har to ender og et stik mindst to ben.
8. **Rummet er næsten sort med ét batteri, men bordet kan anes** i et svagt, koldt nattelys (`NAT` i `js/volt/lys.js`). I første udgave kunne man næsten ikke se, at der stod noget.
9. **Pilen er væk, og sløret om pæren er mindre i trin 2,** så de to ringe og kuglerne er det, man ser på.
10. **Batteriets minus er en streg i et sort felt.** Først var det en lodret streg, og så lignede teksten "11,5 V".

**Wow-runden (31. december 2026):** Ét og fire batterier er sammenlignet før og efter. Ændret: nattelyset, sløret, pilen, den gule oval, fuld bagning og batteriets ender. Tråden står nu som en tydelig bue i glasset, og reolen kommer frem ved det tredje batteri.
