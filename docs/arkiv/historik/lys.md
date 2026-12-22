# Historik: Lys og farver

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
