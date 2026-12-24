# Prompt: Lys og farvers bord i Blender (1 og 2)

*Skrevet 23. december 2026 af orkestrator (24). Jeres go samme dag: "Bare sæt alle blender forslagene i kø hvor du synes det giver mening" (nr. 2 i [køen](../plan-grafisk-loeft.md)). **Model: Opus. Effort: xhigh.** Spor: Lys og farver. Én PR, men delt i to sessioner fra starten, fordi kvantebænken brugte tre. Nummer på prøvelisten: 70.*

## Prompt til session 1: modellen (kopiér)
> Navngiv chatten "Lys og farver · Bordet fra Blender (1)". Gren: `claude/lys-blender`, fra `origin/main`. Læs denne fil (`docs/prompt-lys-blender-1.md`), `docs/lige-nu/lys.md`, `docs/erfaringer/blender.md`, `docs/kode/lys.md` (kun punkterne om bordet, lampen, skyggerne og solens spejl) og tjekliste E. Mønsteret er `billeder/kvante/lav_baenk.py` og `js/kvante/baenk-blender.js`. Læs `js/lys/bord.js` med grep og i afsnit, ikke hele.
>
> 1. **Se først bordet selv** med `tests/vaerktoejer/lys.mjs` (salte, lampe, streg, solen, mørk, lab), og tag "før"-billederne og tallene, inden noget ændres.
> 2. **Skriv en kort tegning** (som i `docs/arkiv/prompt-kvante-blender-2.md`): hver dels mål, hvad der bages, og hvad der bliver i koden. Den skal stå i prompten til session 2.
> 3. **Byg modellen** i `billeder/lys/lav_lysbord.py` og `js/lys/bord-blender.js` med det fælles fra `billeder/blender_faelles.py`, `js/blender/bagt.js` og `js/blender/hent.js`. Se "Hvad der skal bygges" og "Lyset" nedenfor.
> 4. **Kun med `?lysbord=blender`** i adressen. Uden den er alt som i dag, og intet hentes. Kan modellen ikke hentes, kommer det gamle bord frem (`lavHentModel`).
> 5. **Stop her:** Modellen skal kunne ses på pc med en hurtig bagning (`--hurtig`), og testen `lys` skal bestå. Push, skriv `docs/prompt-lys-blender-2.md` på grenen (lavet, mangler i rækkefølge, tegningen, tallene fra i dag, erfaringer) og statuslinjen i `docs/lige-nu/lys.md`. Lav ingen PR. Stop tidligere, hvis samtalen når ca. 250.000 tokens.

## Prompt til session 2: måling, test og sammenligning (kopiér)
> Navngiv chatten "Lys og farver · Bordet fra Blender (2)". Arbejd videre på grenen `claude/lys-blender`, og merge `origin/main` ind først. Læs `docs/prompt-lys-blender-2.md` og kravene i `docs/prompt-lys-blender-1.md`.
>
> 1. Den rigtige bagning (uden `--hurtig`), og se det igennem i pc-, tablet- og telefonstørrelse: turen "Flammens stregkode" (alle fire trin), laboratoriet med alle kilder og salte, lampen bag flammen, udfordringerne og "Elektronens trin". Prøv også nødløsningen (filen mangler, eller den er langsom).
> 2. Mål hentning, tegnekald, trekanter og hukommelse for pc og tablet som i "Kvantebænken: dommen", og stregernes tydelighed på væggen før og efter.
> 3. Sammenligning til brugeren i `docs/blender-proeve/`: i dag til venstre og Blender til højre fra præcis samme vinkel (hele bordet, kilden og sprækken tæt på, prismet), og en for tabletten. Skriv en ærlig dom i `docs/plan-grafisk-loeft.md`: hvad er bedre, hvad er ikke, og hvad koster det. Er gevinsten lille, så sig det.
> 4. 5-10 tjek i `tests/lys-blender.mjs` efter mønstret i `kvante-blender`. `lys` skal stadig bestå.
> 5. `/faerdig`: `docs/kode/lys.md`, `docs/erfaringer/blender.md`, `tests/README.md`, `billeder/lys/KILDER.md`, sporets fil, nr. 70 i `docs/ikke-afproevet.md` med de to adresser til Tab A11, og flyt prompterne til `docs/arkiv/`. Commit, PR og merge. `?lysbord=blender` må ikke blive standard. Skriv stien til sammenligningen til orkestratoren.

## Hvad der skal bygges (fra `js/lys/bord.js`, set 23. december 2026)
| Del | I dag |
|---|---|
| Bordet | en næsten sort plade, 16,6 × 0,3 × 12,6, midte (−0,5, −2) |
| Pladen med sprækken og dens fod | `SPRÆKKE_X` = −1,9. Hullet skal være præcis som i dag |
| Prismets fod | en mørk cylinder. Selve prismet af glas (og dets lyse kanter) bliver i koden |
| Væggen | to halvdele, der glider fra hinanden i trin 4, hver med en fod |
| Kilderne | glødelampens fod og fatning, gasbrænderen, stativerne til rørene med hydrogen, helium og neon, og solspejlets fod og ramme |
| Skålene og skeerne | skåle af porcelæn, skeer med skaft af træ |

**Bliver i koden:** strålerne, viften, regnbuen og stregerne på væggen, støvet, skalaen, flammen, pærens glas og tråd, rørenes glas og gas, spejlets flade (den er mat med vilje), saltbunkerne, ringen, glødene, raketten, Solens kant og alt om atomet.

**Målene er de samme:** Kilden, sprækken, prismet, væggen og `LYS_Y` må ikke flyttes, og det må fingrenes steder (`FANG`, `MÅL`) heller ikke. Apparatet er en model og må ikke ligne et bestemt berømt forsøg, medmindre det er tjekket.

## Lyset (det nye i forhold til kvantebænken)
- **Næsten alt kan flyttes:** Kilderne og skeerne trækkes med fingeren, væggen glider, og `heleBordet`, `gådesalt` og `ryd` skjuler ting. Bag derfor ingen skygger fra dem i bordet. Udsynet (AO) i punkterne kan bages, og et mørke under en ting skal følge tingen.
- **Lyset skifter farve:** Flammen, rørene og væggen lyser i kildens farve (`kildeLys` og `vægLys` er punktlys), og lampen over bordet dæmpes. Det bagte lys skal dæmpes med lampen, og de nye materialer skal tage imod de farvede lys, så metallet får et rødt eller gult skær. Tjek, om shaderen i `js/blender/bagt.js` kan det. Mangler det, så tilføj det, så Ørsteds bord og kvantebænken er uændrede (se "Tjek, at noget fælles er uændret" i erfaringerne).
- **Skyggen** regnes kun, når noget har flyttet sig (`harFlyttetSig`). Det skal stadig virke, når formerne er skiftet ud.
- **Farverne på væggen er det vigtigste på skærmen.** Bordet må gerne blive lysere end i dag, så man kan se, at det er et bord, men stregerne og regnbuen skal være mindst lige så tydelige. Mørkt træ virkede på kvantebænken, lyst træ gjorde ikke.

## Grænser
- Tabletten får sin egen lette udgave og henter højst ca. 0,6 MB. Træet og rummet fra `billeder/strom/` genbruges.
- Rør ikke `js/scene3d.js`, `js/karrusel.js`, `js/kvante/`, `js/strom/` eller Opdagelserne: Andre sessioner arbejder i nogle af dem.
- Push ofte. En anden session kan køre tests samtidig, så bag ikke, mens dine egne tests kører.
