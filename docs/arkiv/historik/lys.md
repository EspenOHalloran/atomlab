# Historik: Lys og farver

Flyttet 24. december 2026 (efter at alle fik bordet fra Blender):

**Bordet fra Blender (23.-24. december 2026, tre sessioner, status prøve, kun med `?lysbord=blender`):** Bordet, kilderne, pladen med sprækken, prismets fod, væggens ramme, skålene og skeerne er bygget i Blender. Metal og lak får flammens farve. Regnbuen og stregerne er målt ens med i dag. Det er ca. 25-30 % tungere at tegne på testmaskinen, så anbefalingen er at måle på Tab A11, før alle får det. Se [dommen](../../plan-grafisk-loeft.md#bordet-i-lys-og-farver-dommen-23-december-2026) og billederne [lysbord.jpg](../../blender-proeve/lysbord.jpg) og [lysbord-tablet.jpg](../../blender-proeve/lysbord-tablet.jpg). Test: `lys-blender` (11 tjek), og `lys` er uændret (50 tjek).

Flyttet 24. december 2026 (efter bordet fra Blender):

**PR 4c, "Wow-runden på Elektronens trin" (23. december 2026, status prøve):** Når man trykker på en streg, flyver kameraet nu ca. to sekunder gennem røret, og 170 små, lyserøde atomer (80 på touch) suser forbi og glimter i hydrogens fire farver, til man når frem til ét af dem. Så toner de andre ud, og trappen og væggen kommer frem. Atomet er ca. halvanden gang så stort og står længere fremme, så det tomme gulv på tabletten er brugt. Teksten følger med ("Ind i røret, hen til ét atom …"), og en stor, hvid klat af glød ved trappen er væk. Med "reducer bevægelse" er der ingen sværm. Test: `lys` (50 tjek).

Flyttet 23. december 2026 (efter PR 4c "Wow-runden"):

**PR 4b, "Eftersyn" (23. december 2026, status prøve):** Slutkortet har vejen "Prøv en udfordring: Det blandede salt ›", som slutter turen og starter udfordringen på bordet. "Hvorfor er der trin? ›" er flyttet ned i feltet i scenen og kommer frem efter det første fald. I Værkstedet har hydrogen, helium, lithium, natrium og kalium rækken "Dets lys" med et link hertil. "Vil du vide mere?" og "Ærligt talt" viser kun det, der står foran sprækken. "Hvordan fandt man ud af det?" fører til Stjerneovnen. Navnene i scenen er set efter i alle fem størrelser, og to navne, der stod oven i hinanden på telefonen, er rettet. Test: `lys` (47 tjek).

Flyttet 23. december 2026 (efter PR 4b "Eftersyn"):

**PR 4a, "Elektronens trin" (22. december 2026, status prøve):** Kortet "Hvorfor har hvert grundstof sine egne streger?" har knappen "Se det ske: Dyk ind i et atom ›". Røret med hydrogen stilles frem, man trykker på en af de fire streger, og kameraet flyver ind i røret til ét atom med trappen fra Kvantefysik. Elektronen løftes og falder til trin 2, og et glimt i stregens farve flyver hen og tænder stregen på væggen. Efter alle fire kommer kortet "Fire fald, fire farver ✓" med "Hvorfor er der trin? ›" til Atomets toner. Neon og kobber i Det periodiske system har fået et link hertil. Test: `lys` (43 tjek).

Flyttet 22. december 2026 (efter PR 4a "Elektronens trin"):

**PR 3c, "De tre udfordringer" (22. december 2026, status prøve):** Folden "Udfordringer" i venstre panel har tre opgaver, og svaret findes på bordet. "Det blandede salt": Flammen er gul, men stregkoden viser også lithium. "Den lilla flamme": Er det kalium, cæsium eller rubidium? "Natrium i sollyset": Hvilken af Solens mørke streger er natriums? Spørgsmålet og tre svar står i "Sammenlign" øverst i scenen. Et forkert svar siger, hvad der ikke passer, og et rigtigt viser beviset, sender en raket op og giver et kort med "✓" og "Næste udfordring". Teksterne er faktatjekket. Test: `lys` (35 tjek).

Flyttet 22. december 2026 (efter PR 3c "De tre udfordringer"):

**PR 3b, "De mørke linjer" (22. december 2026, status prøve):** Lampen kan stå bag natriumflammen, og så kommer der en mørk streg i regnbuen, præcis hvor natriums gule streg var (også med lithium). Solens lys er en ny kilde: En solstråle rammer et spejl, og regnbuen har fem mørke streger. "Sammenlign" viser, at natrium og hydrogen passer. Et nyt spørgsmål, "Hvorfor er der mørke linjer i sollyset?", har knappen "Se det ske". Navnene i scenen dækker ikke tavlen mere. Teksterne er faktatjekket. Test: `lys` (30 tjek). De tre udfordringer er flyttet til PR 3c, fordi sessionen blev for stor.

Prompten til PR 3c:

> Spor Lys og farver, PR 3c "Udfordringerne". Navngiv chatten "Lys og farver · PR 3c: Udfordringerne". Læs: docs/lige-nu/lys.md, docs/plan-lys.md, docs/kode/lys.md, docs/drejebog-lys.md afsnit 5 og 8 (linjerne for lithium, rubidium og cæsium), fælderne i docs/erfaringer/fakta-faelder/straom-lys-ild-venus.md (de første 16 linjer), docs/retning.md og docs/stilguide.md (kun A og B16). I koden: js/lys.js og js/data/lys.js, og kun `grep` i js/lys/bord.js. Opus, høj. Du ejer js/lys.js, js/lys/, js/data/lys.js, #lys i index.html og style.css og tests/lys.mjs. Turen (js/data/forloeb/lys.js) ændres ikke.
> Byg de tre udfordringer (drejebogens afsnit 5), og push efter hver. Hver har ét spørgsmål, to eller tre svar, og svaret findes ved at gøre noget på bordet:
> 1. **Det blandede salt:** En skål med natrium og lithium blandet. Flammen er gul, fordi natrium skjuler lithium, men stregkoden viser begge (natriums ene og lithiums to). Hvilke to grundstoffer er der i? "Sammenlign" er værktøjet.
> 2. **Den lilla flamme:** Kalium, rubidium eller cæsium? Ét ukendt salt, og man sammenligner dets streger med tre kort. Linjerne står i drejebogens afsnit 8 (tjek dem mod NIST, og tjek flammens farve for rubidium og cæsium, før teksten skrives).
> 3. **Natrium i sollyset:** Hvilken af Solens fem mørke streger er natriums? Solens lys (`solen`), lampen bag flammen (`bagFlammen`) og "Sammenlign" findes. Panelet og mærkerne røber med vilje ikke svaret. Behold det.
> En øvelse slutter med "✓" midt i scenen og én fyldt vej videre (B16, `visFærdig` og `lukFærdig` fra js/forloeb.js, brugt i js/knaldgas.js). Venstre panel er fyldt (fire kilder og "Sammenlign"), så udfordringerne bor i en fold eller i scenen, og en ny ting på bordet skal kun være der, mens dens udfordring er i gang. Nulstil dem i "Forfra", ved turens start og i `stop`.
> Faktatjek før teksterne skrives færdige, wow-runde med billeder før og efter (`node tests/vaerktoejer/lys.mjs`, start selv en server på port 8765), `--ændret`, dokumenterne, prøven i docs/ikke-afproevet.md, PR og merge. Skriv prompten til PR 4 her.

Flyttet 22. december 2026 (efter PR 3b "De mørke linjer"):

**PR 3a, "Laboratoriet" (22. december 2026, status prøve):** Rør med helium og neon (linjerne fra NIST) og skåle med fyrværkeriets salte: strontium, barium og kobber, der giver brede bånd fra molekyler. Første gang man finder et af dem, springer en raket i flammens farve over bordet. "Sammenlign" lægger to stregkoder over hinanden på samme skala. Et nyt spørgsmål: "Hvorfor er fyrværkeriets streger brede?". Stofferne er foldet ind i venstre panel, og turen er uændret (det nye står kun på bordet i laboratoriet). Teksterne er faktatjekket. Test: `lys` (26 tjek).

Prompten til PR 3b (delopgave 4 blev til PR 3c):

> Spor Lys og farver, PR 3b "De mørke linjer og udfordringerne". Navngiv chatten "Lys og farver · PR 3b: De mørke linjer". Læs: docs/lige-nu/lys.md, docs/plan-lys.md, docs/kode/lys.md, docs/drejebog-lys.md afsnit 5 og 8, docs/fakta-strom-og-lys.md afsnit 7 (Wollaston, Fraunhofer, Kirchhoff og natriums D-linjer) og fælderne i docs/erfaringer/fakta-faelder/straom-lys-ild-venus.md (de første 13 linjer), docs/retning.md og docs/stilguide.md (kun "Skærmen", A og B16). Opus, xhigh. Du ejer js/lys.js, js/lys/, js/data/lys.js, #lys i index.html og style.css og tests/lys.mjs. Turen (js/data/forloeb/lys.js) ændres ikke.
> Byg i denne rækkefølge, og push ved hver delopgave:
> 1. **Den mørke streg:** Natriumflammen mellem lampen og sprækken, og den gule streg bliver mørk i regnbuen. Lampen skal stå længere tilbage på strålens linje (x < -4,2), så der er plads til begge. I `spektrum()` i js/lys/bord.js ganges regnbuen ned ved de mørke linjer (en ny uniform), og viften og støvet får en lille mørk sprække samme sted. Stregkoden (`kodeHtml`) skal kunne tegne mørke streger på et fuldt spektrum.
> 2. **Solen som kilde** (den femte og sidste i venstre panel): Solens lys med natriums (589,0 og 589,6) og hydrogens fire mørke linjer. Helium tegnes **ikke** som mørk linje i sollyset. "Sammenlign" med natrium og hydrogen viser, at de passer: Ret `sammenlign()`, så den siger det.
> 3. **Spørgsmålet "Hvorfor er der mørke linjer i sollyset?"** (det fjerde og sidste i højre panel).
> 4. **De tre udfordringer** (drejebogens afsnit 5): det blandede salt (natrium skjuler lithium), den lilla flamme (kalium, rubidium eller cæsium, linjerne står i afsnit 8) og natrium i sollysets mørke linjer. En øvelse slutter med "✓" midt i scenen (B16). Venstre panel er fyldt, så de skal bo i en fold eller i scenen.
> Faktatjek før teksterne skrives færdige, wow-runde med billeder før og efter (`node tests/vaerktoejer/lys.mjs`, start selv en server på port 8765), `--ændret`, dokumenterne, prøven i docs/ikke-afproevet.md, PR og merge. Skriv prompten til PR 4 her.

Flyttet 22. december 2026 (efter PR 3a "Laboratoriet"):

**PR 2, "Solens kant" (22. december 2026, to sessioner, status prøve):** Turens trin 4. Væggen glider fra hinanden, det sidste glimt af Solen stråler ved Månens kant, og så kommer koronaen og de røde flammer frem. Man trækker sine egne stregkoder op under Solens fem streger: Hydrogen passer, natrium passer næsten (luppen viser forskellen), og den gule er helium, som ingen kendte. Opsamlingen har nu hele kernesætningen. Solen og Formørkelser har fået linket "Hvordan ved vi, hvad Solen er lavet af?", der starter turen, og helium linker til delen. Teksterne er faktatjekket, og "Ærligt talt" fortæller om formørkelsen. Test: `lys` (21 tjek).

Flyttet 22. december 2026 (efter PR 2 "Solens kant"):

**PR 1, "Flammens stregkode" (22. december 2026, tre sessioner, status prøve):** Ny del nr. 2 i Elektricitet med turens trin 1-3 og et laboratorium. Man trækker salte hen i flammen, lampen tændes i mørke og folder regnbuen ud (wow-øjeblikket), natrium giver kun én gul streg, og stregkoderne samles på en tavle. Prisme, spektrum og spektrallinje står i Ordbogen, og hydrogen, lithium, natrium og kalium linker hertil. Panelerne kan foldes, turen har sit billede på Ture-kortet, og lampens skygger regnes kun, når noget flytter sig. Test: `lys` (14 tjek).
