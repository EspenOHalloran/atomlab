# Prompt: Ørsteds bord fra Blender, anden halvdel

*Skrevet 23. december 2026 af den session, der startede på [prompt-blender-1.md](prompt-blender-1.md) og stoppede ved ca. 350.000 tokens. Alt ligger på grenen `claude/blender-bord` (ikke merget, ingen tests kørt).*

**Model og effort:** Opus, effort xhigh. **Spor:** Strøm og magneter. Navngiv chatten "Strøm og magneter · Prøve: bordet fra Blender (2)".

## Prompt (kopiér)

> Fortsæt på grenen `claude/blender-bord` (hent den, og merge `main` ind). Læs denne fil, punkt 1-6 i `docs/prompt-blender-1.md`, `js/strom/bord-blender.js`, `billeder/strom/lav_bord.py` og stedet med `BLENDER` i `js/strom/bord.js`. Ret fejlene i "Set på billederne", tag sammenligningen igen, til forskellen er tydelig også på hele bordet, og gør så "Mangler" færdigt. De samme grænser som før: Rør ikke `js/data/strom.js`, Ørsteds bog eller månerne.

## Lavet
- **`lav_bord.py`** bygger formerne, træet, skiven og papiret og bager lyset. Alt i fuld kvalitet tog 731 s på fire kerner (`lys` 518 s, `rum` 117 s, `trae` 69 s, `tegn` 14 s, `model` 13 s). `--hurtig` tager ca. 2 minutter. Miljøet: `python3 -m venv <scratchpad>/bl`, `pip install bpy==5.3.1 OpenEXR pillow`. `lys` og `model` bruger `skive.png` og `batteri.png` fra `tegn` (ikke i git), så kør `tegn` først i en ny container.
- **`bord-blender.js`** hentes kun med `?bord=blender` og bytter formerne ud i de samme grupper. `kilde.js` giver `dele`, og testadgangen har `atomlabTest.strom.blender()` (`{ lag }` eller null).
- **Ingen dobbelte skygger:** Lampens lys regnes i browseren og ganges med den bagte skygge fra det faste. Kun det, der bevæger sig, kaster ægte skygge. Batteriet og stativerne har hver sit lag (`uLag`), der toner væk, når de løfter sig, og så kaster de selv. Batteriet og stativerne har kun bagt AO, som ikke har nogen retning, så den også skulle passe, når batteriet er vendt. **Det er ikke set på et billede endnu.**
- **Værktøjer:** `BORD=blender node tests/vaerktoejer/strom.mjs …` og `node tests/vaerktoejer/bord-sammenlign.mjs [pc|tablet] [helt taet batteri afbryder]` (før og efter i ét billede, `TAL=1` giver tallene).

## Målt (testbrowseren, ét billede)
| | I dag pc | Blender pc | I dag tablet | Blender tablet |
|---|---|---|---|---|
| Hentet | 0 | 1,30 MB | 0 | 0,94 MB |
| Tegnekald | 32 | 22 | 32 | 21 |
| Trekanter | 38.252 | 84.420 | 36.598 | 82.818 |
| Bordets former | 2,22 MB | 2,78 MB | 1,75 MB | 2,31 MB |

Tallene for teksturernes hukommelse (9,1 mod 29 MB på pc, 9,1 mod 8,6 på tablet) er **for lave for Blender**: Værktøjet tæller kun billeder, der sidder direkte på materialet, ikke `tFlade`, `tLys`, `tSkygger` og `tKontakt` eller det spejlede rum. Ret det, før de bruges.

## Set på billederne (skal rettes)
1. **Blinkene i messingen er alt for stærke** (kompassets kant, stativernes knopper, skruerne): Pæren i `rum.webp` er 34 gange så lys som hvidt og rammer gløden. Læg et loft på `iblRadiance` i `LYS_KORT` (prøv 2-3), eller gør pæren svagere i `sæt_rum`.
2. **Skiven i `skive-lille.webp` er ødelagt** (bogstaverne er væk på tabletten). Sandsynlig årsag: Farverne ganges med alfa, når RGBA-billedet skaleres i `gem()`, og WebP smider farven væk, hvor alfa er 0. Skalér farve og alfa hver for sig, og gem med `exact=True`. Se også den store udgave efter.
3. **Stativerne er stadig orange på stangen og for mørke ved foden** i forhold til i dag. Prøv mindre AO på metallet (`seGlans` og `mix(0.55, …)`) og et mindre orange rum.
4. **Det kolde skær fra vinduet gør træet gråt** bagest til venstre. Sæt det ned (`uRumGlans` for bordet er 1).
5. **På hele bordet (`helt`) er forskellen endnu ikke tydelig nok.** Tæt på er den: kanterne, træet, skiven og soklerne. Efter 1-4 vurderes det igen, og er den ikke tydelig, siges det ærligt i dommen.
6. pc-billederne fra sammenligningen er ikke set endnu.

## Mangler
- Set igennem med `?bord=blender`: batteriet midt i vendingen og vendt, afbryderen åben og lukket, ledningen på tværs, nålen ude på ringen (trin 3), "Magnetfelt", og bordet, når spolen, møllen og elektromagneten står på det (elektromagnetens batteri er stadig det gamle).
- En lettere `bord.glb` til tabletten? Trekanterne er mere end fordoblet.
- Tests i `tests/strom.mjs`: Uden `?bord=blender` hentes intet fra `billeder/strom/` og ikke `bord-blender.js`. Med den virker afbryderen, batteriet og nålen, og lagene toner væk og kommer igen. `js/strom/bord-blender.js` i `koer-alle.mjs`.
- Sammenligningsbilledet i repoet (fx `docs/blender-proeve/`), dommen i `docs/plan-grafisk-loeft.md`, `docs/kode/strom.md`, testadgangen, nr. 62 på prøvelisten med begge adresser, `docs/lige-nu/strom.md`, `/faerdig`, PR og merge. Send orkestratoren stien til billedet.
