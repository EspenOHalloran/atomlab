# Bordet i Volt og ampere fra Blender: kilder

Alt i mappen er lavet af `lav_bord.py` i Blender 5.3.1 (Python-pakken `bpy`) med Pillow, NumPy og OpenEXR (31. december 2026, ca. 7 minutter i fuld kvalitet på fire kerner). Ingen færdige modeller, billeder eller teksturer er hentet, så der er ingen andres licens. Skriften på batterierne er Liberation Sans Bold (SIL Open Font License). Træet på bordet og det, metallet spejler, er Ørsteds bords (`billeder/strom/trae*.webp` og `rum*.webp`).

| Fil | Hvad |
|---|---|
| `bord.glb` | Formerne (18 dele): bordet, batterirøret, lampen med stolperne, holderen til varmetråden, klemmen, ringen, kontakten på skinnen, batteriet og glasset. Hvert punkt har sin tone og sit udsyn (AO) |
| `paere.webp` | Pærens lys på bordet. Browseren ganger det med lampens farve og styrke |
| `nat.webp` | Det svage, kolde lys fra vinduet på bordet. Det er der altid |
| `traad.webp`, `nat-traad.webp` | Det samme, når varmetråden står på lampens plads (1. januar 2027): lyset fra den halvdel af tråden, der gløder ved 6 ohm, og natten med holderen på bordet |
| `skygger-loese.webp`, `skygger-roer.webp` | Skyggen fra hvert af de fire batterier (ét i hver kanal), når det ligger på bordet, og når det ligger i røret |
| `batteri.webp` | Batteriets papir med "1,5 V", plus og minus |
| `rum-paere.webp`, `rum-nat.webp` | Værelset bag bordet med reolen, hele vejen rundt: i pærens lys og i nattens |
| `bord-lille.glb`, `*-lille.webp` | Mindre udgaver til tablet og telefon (`LAV_KVALITET`). I alt under 0,6 MB med træet og rummet |

## Elkedlen og cyklisterne (1. januar 2027, til turens trin 5)
Lavet af `lav_hjem.py` på samme måde: ingen færdige modeller, billeder eller teksturer. Tallene på termometeret er Liberation Sans Bold (SIL Open Font License).

| Fil | Hvad |
|---|---|
| `hjem.glb` | Formerne (15 dele): det runde bord, skinnen med de to strimler, elkedlen med skive, viser, låg og knap, og cyklisten i syv dele (krop, trøje, hjul, krank, lår, ben og nøgle) |
| `hjem-lampe.webp`, `hjem-nat.webp` | Lampens lys på bordet med elkedlens skygge, og det svage nattelys |
| `hjem-skive.webp` | Termometerets skive fra 20 til 100 grader |
| `hjem-skitse.webp` | Et prøvebillede af formerne i browseren. Det bruges ikke i programmet, men viser, hvordan trin 5 skal se ud |
| `hjem-lille.glb`, `hjem-*-lille.webp` | Mindre udgaver til tablet og telefon |

## Spilcomputeren og telefonen (1. januar 2027, til bordet "Derhjemme" i laboratoriet)
Lavet af `lav_ting.py` på samme måde: ingen færdige modeller, billeder eller teksturer. Spillet på skærmen og telefonens billede tegnes af programmet selv (`js/volt/ting.js`).

| Fil | Hvad |
|---|---|
| `ting.glb` | Formerne (12 dele): foden, tårnet, viften, skærmen, tastaturet med musen, stikdåsen med opladeren, ledningen, telefonen og dens holder |
| `hjem-lampe-spil.webp`, `hjem-lampe-oplader.webp` | Lampens lys på det runde bord med skyggen fra hver af de to ting |
| `ting-lille.glb`, `hjem-lampe-*-lille.webp` | Mindre udgaver til tablet og telefon |
