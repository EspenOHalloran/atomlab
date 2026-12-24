# Prompt: Huygens-sonden i Blender (1 og 2)

*Færdig og merget 24. december 2026 ([dommen](../plan-grafisk-loeft.md#huygens-sonden-dommen-24-december-2026)).*

*Skrevet 24. december 2026 af orkestrator (27). Jeres go 23. december: "Bare sæt alle blender forslagene i kø hvor du synes det giver mening" (nr. 3 i [køen](../plan-grafisk-loeft.md)). **Model: Opus. Effort: xhigh.** Spor: Måner. Delt i to sessioner. Nummer på prøvelisten: 78.*

## Prompt til session 1: kildetjek og model (kopiér)
> Navngiv chatten "Måner · Huygens-sonden fra Blender (1)". Gren: `claude/huygens-blender`, fra `origin/main`. Læs denne fil (`docs/prompt-huygens-blender-1.md`), "Næste" i `docs/lige-nu/maaner.md`, `docs/erfaringer/blender.md`, punktet om `nedtur.js` i `docs/kode/maaner-huygens.md` (med `cut`, linjerne er lange) og tjekliste E. Mønsteret er `billeder/lys/lav_lysbord.py` og `js/lys/bord-blender.js`. Læs `js/maaner/nedtur.js` med grep og i afsnit.
>
> 1. **Kildetjek først:** form, mål, farver og synlige dele fra ESA og NASA (se "Skal tjekkes"). Skriv kilderne i `billeder/solsystem/KILDER.md` eller en ny fil ved scriptet. Det, der ikke kan findes, laves enkelt og siges ærligt i nørd-teksten.
> 2. **"Før"-billeder og tal** (tegnekald, trekanter, hukommelse), inden noget ændres.
> 3. **En kort tegning:** hver dels mål, hvad der bages, og hvad der bliver i koden.
> 4. **Byg modellen** med det fælles (`billeder/blender_faelles.py`, `js/blender/bagt.js`, `js/blender/hent.js`). **Kun med `?huygens=blender`.** Uden den er alt som i dag, og intet hentes. Kan modellen ikke hentes, kommer den gamle frem.
> 5. **Stop her**, når modellen ses på pc med en hurtig bagning, og testen `maaner-huygens` består. Push, og skriv `docs/prompt-huygens-blender-2.md` på grenen (lavet, mangler, tegningen, tallene, erfaringer). Lav ingen PR. Stop tidligere ved ca. 250.000 tokens. Er alt færdigt langt før, så fortsæt med session 2's punkter.

## Prompt til session 2: måling, test og sammenligning (kopiér)
> Navngiv chatten "Måner · Huygens-sonden fra Blender (2)". Arbejd videre på `claude/huygens-blender`, og merge `origin/main` ind først. Læs `docs/prompt-huygens-blender-2.md` og kravene her.
>
> 1. Den rigtige bagning. Se hele turen "Land med Huygens" (alle fire trin og laboratoriets etaper) på pc, tablet og telefon, også nødløsningen.
> 2. Mål hentning, tegnekald, trekanter og hukommelse før og efter for pc og tablet.
> 3. Sammenligning i `docs/blender-proeve/` (i dag til venstre, Blender til højre, samme vinkel: ved Cassini, i faldskærmen og på jorden, og én for tabletten) og en ærlig dom i `docs/plan-grafisk-loeft.md`. Er gevinsten lille, så sig det.
> 4. 5-10 tjek i en ny test efter mønstret i `tests/lys-blender.mjs`. `maaner-huygens` skal stadig bestå.
> 5. `/faerdig`, nr. 78 i `docs/ikke-afproevet.md` med de to adresser til Tab A11, prompterne til arkivet, PR og merge. `?huygens=blender` må ikke blive standard: Det afgør brugeren.

## Hvad der skal bygges
| Del | I dag (`js/maaner/nedtur.js`) |
|---|---|
| Modulet (det, der landede) | `lavHuygens()`: krop, kuppel og bund |
| Varmeskjoldet og bagdækslet | `medSkjold`, kun i rummet og på vej ind |
| Faldskærmen | `lavFaldskærm()`: 12 baner. Vurdér, om den vinder noget. Ellers bliver den |

**Bliver i koden:** disen, kuplen, jorden, stenene, støvet, lampen, hullet og alle bevægelser. Cassini (`lavCassini`) er ikke med.

**Målene er de samme:** `huygens.r`, bunden (`BUND`), ophænget til linjerne og `medSkjold` bruges af faldet, landingen og rummet (`HUYGENS_RUM`).

**Skal tjekkes i kilderne:** modulets mål (ca. 1,3 m står i koden), varmeskjoldets mål, farven og isoleringen udenpå, de små vinger, der får sonden til at dreje, lampens og kameraets plads, og hvad der sidder på toppen.

## Lyset
- Sonden ses i sollys i rummet, i orange dis og på jorden med lampen. **Bag derfor kun udsyn (AO) og overflader, ikke skygger eller lys fra én retning.**
- Skærene i disen er afstemt efter jeres skærmbilleder 22. november 2026 (sonden var kridhvid og glødende). Den fejl må ikke komme igen.

## Grænser
- Den er lille på skærmen: pc højst ca. 0,7 MB og tabletten ca. 0,3 MB.
- Rør ikke `js/scene3d.js`, Asteroidebæltet, Bohrs bog eller de andre Blender-borde. Ændres noget fælles i `js/blender/`, så tjek, at de er uændrede (se erfaringerne).
- Bag ikke, mens dine egne tests kører. Push ofte.
