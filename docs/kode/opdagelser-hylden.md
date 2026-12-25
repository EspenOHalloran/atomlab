# Koden: Hylden i Opdagelserne

*Fra 25. december 2026 ([prompten](../prompt-hylden-opdagelser.md)). Hører til [opdagelser.md](opdagelser.md). Mål i de ældre filer om hylden (én række, `min(140px, …)`) gælder ikke mere.*

- **Billederne** (`billeder/biblioteket/hylde/`) laves af `billeder/biblioteket/lav_hylde.mjs` (testserveren skal køre): `node billeder/biblioteket/lav_hylde.mjs [bog … reol ryg]`. Den henter `js/bog/intro-hylde.js`, som den er, og eksporterer kun flere navne på vejen ind i browseren. Den stopper med en besked, hvis et navn eller `PLANKE.afstand` er ændret dér. Pr. bog: `<id>.webp` og `-lille` (læderet uden portræt og tekst) og `<id>-oval.webp` og `-lille` (portrættet i guldrammen). Loftet er 0,6 MB for hele mappen (`tests/hylden.mjs`).
- **Farverne** (gælder alle billeder af 3D-modeller: mål farven på billedet, gæt ikke på lampens): Rummets varme genskin og filmtonerne trak læderet mod rødt (Galileis violet blev vinrød). `rygFarve` maler derfor læderet i den farve, der ser ud som `stil.ryg` på billedet: tegn, mål og ret seks gange.
- **Omslaget** (`rygHTML` i `js/opdagelser.js`): Læderet ligger som `border-image` i ni felter (`--bind`, `--bind-lille`), så hjørnerne og guldrammen beholder deres form. Ovalen er et `<img>` med `srcset`, og titel og navn er HTML. Uden billederne ses farven `--ryg` og kanten.
- **Målene** følger tre tal på `.opd-hylde`: `--b` (omslagets bredde), `--h` (højden) og `--r` (hvor stor rammen er). Den inderste guldstreg står 0,117 · `--r` inde til venstre og 0,09 · `--r` til højre. Teksten skal have mindst 2,5 px luft til den.
- **Rækkerne:** `lavHylde` deler ved 1800, ikke efter antal. På telefonen er rækkerne slået sammen med `display: contents`.
- **Reolen** er ét billede af én række (`--reol`), der gentages nedad.
- **Bogen, der åbner sig** (`slåOp`, kun ved et tryk på hylden): `.opd-åbner` er en kopi af omslaget oven på siden. Den flytter sig til midten, omslaget drejer om ryggen (`ÅBNE_MS`), og bogen toner frem (`ton`). Teksterne og forsidens portræt hentes imens (`hentPortræt`, højst 1,2 s, ellers hopper forsiden på højkant, når det kommer). `opslået` er sat så længe: Et tryk mere gør intet, og Esc (`visHylde`) rydder op. Links, "▶ Tur" og `ROLIG` springer den over.
- **Menuens billede** af Biblioteket er taget af hylden (`tests/vaerktoejer/verden-billeder.mjs` og `billeder/verdener/lav_vinduer.py`).
- **Test:** `tests/hylden.mjs` (11 tjek, ca. 12 s) og test 3 og 8 i `tests/opdagelser.mjs`. Skærmbilleder i 13 størrelser: `node tests/vaerktoejer/hylden-billeder.mjs <mappe>`.
