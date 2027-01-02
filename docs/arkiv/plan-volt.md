# Plan: Volt og ampere (`#volt`)

*Drejebogen er [drejebog-volt.md](../drejebog-volt.md) (med jeres svar), fakta [fakta-volt-og-ampere.md](../fakta-volt-og-ampere.md). Startet 31. december 2026.*

**Alle fem PR'er er lavet, og delen er hel (2. januar 2027).** Den er ikke prøvet på Tab A11 fra trin 3 og frem (punkt X i [Ikke afprøvet](../ikke-afproevet.md)), og målingen på tabletten mangler.

**Det første wow er:** Rummet er næsten sort. For hvert batteri vokser lyset fra glødetråden frem over messing, glas, træ og til sidst reolen bag bordet.

| PR | Indhold | Status |
|---|---|---|
| **1. Bordet, volt og ampere** | Delen, bordet i Blender, trin 1-2, en foreløbig slutning og et lille laboratorium | Lavet 31. december 2026 (status prøve) |
| **2. Bremsen og watt** | Varmetråden, turen ind i ledningen, firkanten, trin 3-4 | Lavet 1. januar 2027 (status prøve) |
| **3a. Derhjemme: formerne** | Elkedlen, cyklisten og det lille bord i Blender | Lavet 1. januar 2027 |
| **3b. Derhjemme: trin 5** | Trin 5 med det andet gæt og hele kernesætningen (kortet ned) | Lavet 1. januar 2027 (status prøve, [prompten](prompt-volt-3b.md)) |
| **4a. De to borde** | "Kredsløbet" og "Derhjemme" med elkedel, spilcomputer og oplader, og "sluk" | Lavet 1. januar 2027 (status prøve, [prompten](prompt-volt-4.md)) |
| **4b. Kortslutningen** | Tråden, der smelter over, advarslen, to kort og ordet i Ordbogen | Lavet 1. januar 2027 (status prøve, [prompten](prompt-volt-4b.md)) |
| **4c. Udfordringerne** | Tre udfordringer med ★ | Lavet 2. januar 2027 (status prøve, [prompten](prompt-volt-4c.md)) |
| **5. Links og eftersyn** | Links begge veje, alle størrelser, ydelse og en wow-runde | Lavet 2. januar 2027 (status prøve, [prompten](prompt-volt-5.md)) |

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

## Valg i PR 2 (valgt af sessionen, kan ændres af jer)
1. **Ringene flytter sig, når varmetråden kommer.** Den er 15 cm lang, og ringene stod midt i den. Lampens stolper løftes væk sammen med lampen.
2. **Klemmen glider på en skinne bag tråden,** ligesom kontakten ved batterierne. Der er en streg på brættet for hver ohm.
3. **Turen ind i ledningen tager ca. 8 sekunder** i stedet for 5, så der er tid til at se begge dele. Et tryk fører ud med det samme.
4. **Kobberets rækker er tegnet enklere,** end de er, så ordenen er let at se. "Ærligt talt" siger, at der er tegnet luft imellem.
5. **Ruden i firkanten er 2 volt høj og en halv ampere bred.** Så er 6 watt seks ruder i en kvadratisk firkant.
6. **I trin 4 går kameraet tættere på firkanten,** når det sidste batteri er på plads, så man ser de fire gamle firkanter lægge sig ind i den nye.
7. **Lampe eller varmetråd, firkanten og "Kig ind i tråden" er allerede i laboratoriet,** så man kan lege med det, man lige har lært (stilguiden B7). Udfordringerne og kortslutningen venter til PR 4.
8. **Slutningen bruger drejebogens kernesætning uden den sidste del.** Den kortere kommer i PR 3.

**Blender:** Holderen, klemmen, brættet og deres lys på bordet. **Koden:** tråden og gløden, firkanten, atomerne og elektronerne, fordi de følger tallene hele tiden.

**Wow-runden (1. januar 2027):** Atomerne var først lyserøde og så store, at man ikke kunne se ordenen. Nu er de mindre og mørkere og står i rækker, og de ramte atomer lyser op. Firkanten er 25 % større, og kameraet går tættere på den.

## Valg i PR 3a (valgt af sessionen, kan ændres af jer)
*PR 3 er delt i to, fordi samtalen blev stor: formerne her og koden i 3b.*
1. **Cyklisterne kører i en ring rundt om elkedlen** på en skinne af messing i stedet for i to rækker. Så kan de komme frem bag elkedlen én ad gangen (svaret kan ikke ses på forhånd), de bliver større på telefonen, og de kan blive ved med at køre.
2. **Trøjerne har farver** (rød, blå, gul, grøn og hvid), og resten er messing. Uden farver løb 20 cyklister sammen til ét.
3. **Elkedlen har et termometer foran,** så man ser, at cyklisterne varmer vandet: Viseren går mod 100, før dampen kommer.
4. **To strimler af kobber går fra skinnen ind til elkedlen,** en vej ud og en vej tilbage, så man kan se, at det er cyklisterne, der driver den.
5. **Den røde knap sidder øverst på håndtaget,** hvor ingen cyklist kører ind foran den.

**Blender:** alt det faste og cyklistens dele. **Koden:** ben, hjul, skygger, kugler, damp og viser, fordi de bevæger sig hele tiden.

**Kernesætningen:** To udgaver er sendt til orkestratoren 1. januar 2027. A (anbefales): "Volt skubber, ampere er det, der løber, og de to ganget sammen er watt." B: "Volt skubber, ohm bremser, ampere løber. Volt gange ampere er watt." Svaret står lige herunder.

**Kernesætningen til PR 3b (valgt af orkestratoren 1. januar 2027, kan ændres af jer):** udgave A, "Volt skubber, ampere er det, der løber, og de to ganget sammen er watt." Ohm har sit eget trin, men står ikke i sætningen.

## Valg i PR 3b (valgt af sessionen, kan ændres af jer)
1. **En ny cyklist hvert kvarte sekund.** Så passer farten og afstanden sammen, og der er 20 efter godt 5 sekunder. De kommer altid frem bag elkedlen, også når man har drejet kameraet.
2. **Skiltet tæller kun dem, man kan se,** så tallet og billedet siger det samme.
3. **Før svaret lyser lampen kun på den ene cyklist.** Når elkedlen tændes, vokser lyset frem over stål, messing og træ.
4. **Vandet koger efter ca. 8 sekunder.** "Ærligt talt" siger, at det i virkeligheden tager ca. 3 minutter.
5. **Mellem bordet og elkedlen er der et mørkt tæppe** på en tredjedel sekund i stedet for en flyvetur, så de to borde aldrig tegnes samtidig.
6. **Efter turen kan elkedlen ikke bruges frit endnu.** Det kommer med "Derhjemme" som bord i PR 4 (stilguiden B7).
7. **Det, man selv finder:** Låget hopper en anelse, når vandet koger.

**Wow-runden (1. januar 2027):** Det første wow er lyset, der vokser frem, mens rækken af cyklister kommer til syne. Ændret undervejs: elektronerne på kobberstrimlerne er en fjerdedel større, skiltet er større, og kameraet starter lidt længere væk og glider ind.

## Valg i PR 4a (valgt af sessionen, kan ændres af jer)
*PR 4 er delt i to fra starten (orkestratoren 1. januar 2027), fordi PR 3b blev meget stor.*
1. **Opladeren vises som én cyklist, der triller en tiendedel så hurtigt.** En tiendedel af en figur ville se mærkeligt ud, og det passer med fysikken: samme tryk og en tiendedel af farten er en tiendedel så mange watt.
2. **Lyset går et øjeblik, når man skifter ting,** i stedet for at tingene løftes væk. Skyggen på bordet er bagt for hver ting, så den kan skiftes i mørket.
3. **Spilcomputeren har et rigtigt lille spil på skærmen,** der kun kører, når den er tændt.
4. **Lynladeren til elbilen er et spørgsmål i højre panel** ("Hvor mange cyklister skal der til en elbil?"), ikke en ting på bordet.
5. **Ud af panelerne:** "Tæt på" er væk (man zoomer med to fingre eller hjulet), og højre panel har to tal (ampere og watt). Volt og ohm står ved tingene i scenen.
6. **Når man kommer til bordet igen, er tingen slukket,** og vandet er koldt.

**Blender:** Computeren, skærmen, tastaturet, stikdåsen, opladeren, telefonen og deres skygger på bordet. **Koden:** spillet, blæsernes lys og telefonens batteri, fordi de følger strømmen.

**Wow-runden (1. januar 2027):** Wow'et er, når den røde knap går fra én cyklist til 4 eller 20, og blæserne og spillet tænder i mørket. Ændret: Gløden fra blæserne og telefonen var så kraftig, at man hverken kunne se bladene eller procenterne, så den er næsten halveret, og lampen lyser mere på den slukkede ting.

## Valg i PR 4c (valgt af sessionen, kan ændres af jer)
1. **Kortet regner med de tal, man selv fandt** ("6 : 6 = 1 og 4,5 : 4,5 = 1"), og i nr. 2 er der en tekst til hver af de tre løsninger.
2. **Et tal tæller først, når alt har været i ro i et halvt sekund.** Ellers kunne man løse en opgave ved at trække klemmen forbi det rigtige sted, eller mens tråden stadig er varm efter et batteri, der er taget ud.
3. **"Den skal over 600"** står efter trådens temperatur. Ved 3,5 ohm er den 590 grader og gløder ganske svagt, så uden tallet kunne man tro, at opgaven var løst.
4. **Smelter tråden,** siger opgaven "Tråden smeltede. Sæt en ny i", og den går videre.
5. **"Forfra" under en udfordring** stiller udfordringen op igen. Et andet bord eller turen stopper den.
6. **★ i kortet tæller** ("★ 2 af 3 udfordringer klaret"). Menuen viser stadig kun turen.
7. **Den gule ring om et batteri er væk under en udfordring,** for i nr. 3 ville den lokke til et tredje batteri.

**Koden, ikke Blender:** Der er ingen nye former.

## Valg i PR 4b (valgt af sessionen, kan ændres af jer)
*Udfordringerne blev til PR 4c, fordi sessionen nåede grænsen for tokens.*
1. **Tråden smelter over, før klemmen når helt hen til stolpen.** Det ville den også i virkeligheden: Ved ca. 2,2 ampere er den over 1.450 grader. Det er den samme grænse for alle antal batterier, ligesom på en sikring.
2. **Advarslen hedder "Pas på kortslutning"** og begynder med hvorfor (man kan brænde sig, og nogle typer kan gå i brand), for på telefonen vises kun de første to linjer. Panelet forklarer, hvad der skete, og hvad en sikring gør.
3. **En ny tråd sættes i med et tryk på hullet** ("Ny tråd"), så man bliver i scenen. "Forfra" gør det også.
4. **Klemmen falder i hak ved hver halve ohm** i laboratoriet, så 4,5 volt og 4,5 ohm kan give 1 ampere.
5. **I turen stopper klemmen stadig ved 4 ohm,** så kortslutningen kun er noget, man selv finder.
6. **Kortet om Georg Ohm spørger "Hvordan ved vi, at en lang tråd bremser mere?"** i stedet for "Hvordan ved vi det?", så spørgsmålet kan forstås alene.

**Koden, ikke Blender:** tråden, glimtet og gnisterne, fordi de følger strømmen.

**Wow-runden (1. januar 2027):** Wow'et er sekundet, hvor tråden går fra orange til hvid, lyser hele bordet op og går over i et glimt med gnister, og de to ender hænger og køler af i mørket. Ændret: Den gule ring kom med det samme og dækkede glimtet, så den venter nu 1,3 sekunder.

## Valg i PR 5 (2. januar 2027, kan ændres af jer)
**Fire links (valgt af orkestratoren 2. januar 2027, kan ændres af jer).** De står nederst på "Hvorfor?"-kort, så der er ikke kommet mere i panelerne:
| Fra | Kort | Link | Til |
|---|---|---|---|
| Batteriet | Hvorfor falder spændingen, når batteriet arbejder? | Hvad er volt og ampere? | `volt` |
| Strøm og magneter | Hvorfor drejer nålen ikke helt på tværs? | Hvad er en ampere? | `volt` |
| Volt og ampere | Hvordan ved vi, at en lang tråd bremser mere? | Se strømmen dreje en kompasnål | `strom:felt` |
| Volt og ampere (Derhjemme) | Hvad er en kilowatt-time? | Lad vinden gøre arbejdet | `strom:moelle` |

**Fravalgt:** et link direkte til bordet "Derhjemme" (`volt:hjem`), fordi det ville røbe svaret på gættet i trin 5 for en, der ikke har taget turen.

**Eftersynet** (pc, tablet og telefon på begge leder) fandt fire fejl, og de er rettet:
1. Stien sagde "Kredsløbet" i trin 5, hvor man er ved elkedlen. Nu siger den "Derhjemme".
2. På tabletten på højkant lå de løse batterier bag panelet, når "Udfordringer" blev åbnet. Det samme skete med scenen i Strøm og magneter, og begge er rettet.
3. Mærket "Klemme" dækkede en del af firkanten i udfordringen om watt. Nu står det under klemmen på én linje.
4. "3 volt" lå oven i ringen, hvor den nye tråd sættes i. Det er væk, mens tråden er smeltet.

**Ydelsen er ikke målt på Tab A11.** PR 5 tilføjer ingen grafik.

**Wow-runden for hele delen** (sessionens vurdering efter billederne, ikke en prøve):
- **Det, han nok husker:** de 20 cyklister rundt om elkedlen, og tråden, der smelter i et glimt.
- **Det kedeligste sted:** svaret i trin 2. Man trykker på ringen, og det, man får, er det samme tal én gang til ("0,5 ampere"). Det er delens vigtigste overraskelse, men den ses som et tal og ikke som en bevægelse.
- **Forslag til jer, ikke bygget:** "Følg én elektron" i trin 2. Én kugle får en gul ring, løber gennem den første ring, gennem lampen og ud gennem den anden. Så ser man, at lampen ikke beholder den. Batteriets tur har allerede "Følg én ion". Kræver jeres go (står også i [Idéer](../ideer.md)).
