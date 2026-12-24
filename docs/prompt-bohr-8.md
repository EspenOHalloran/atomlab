# Prompt: Bohrs bog, B7 Papirerne

*Skrevet 24. december 2026 efter B6 (spor Videnskabsfolkene). Syvende af otte byggetrin (B1-B8, [drejebogens](drejebog-bohr.md) afsnit 15). Mellemstor opgave, én PR. **Model: Opus. Effort: høj.***

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene.

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Bohr B7: Papirerne". Tjek først i `origin/main`, at B7 ikke er lavet (`git grep -n "papirerne" origin/main -- js/data/opdagelser/bohr.js`). Ny gren `claude/bohr-b7` fra `main`.
>
> Byg B7 fra `docs/drejebog-bohr.md` afsnit 9: opslaget med ark 1 (tre korte citater fra 1913) og ark 2 (Bohrs ringe, vælg et grundstof fra 1 til 11 og se 1913 ved siden af i dag). Ark 3 og 4 (brevene) vises ikke, for de mangler originalen. Opslaget hedder derfor "Artiklen fra 1913". Ikke "Om Bohr" (B8).
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 2, 3, 9, 12 og 15, faktafilens afsnit 1, 2, 5, 6 og 7 (`docs/fakta-videnskabsfolk/bohr.md`), B5 og B6 i `docs/kode/opdagelser-bohr.md`, klodsen `sider` i `docs/kode/opdagelser.md`, `docs/stilguide.md` A, B og C og tjekliste B, D og F.
>
> Det, der skal laves:
> 1. **Kilden først:** Se siderne 4, 7, 10, 496 og 497 i *Philosophical Magazine* 26 (1913) som billeder, og ret citaterne og skemaet efter dem. Er domænet lukket, så bed om det med `update_environment` (meld det til orkestratoren).
> 2. **Arkene** i vores egen opsætning med Old Standard TT, og på hvert ark "Vores opsætning, ikke et foto" (artiklen er beskyttet til og med 2032). Engelsk citat og vores oversættelse.
> 3. **Ark 2:** ringene med 1913 ved siden af i dag, og "Find fejlen" ved neon: (8, 2) mod 2 og 8.
> 4. **Vejene:** `OPSLAG` får opslaget efter `sedlerne`, og sidste side i "Svarsedlerne" (`del === 3` i `js/bog/bohr-sedler.js`) får den vigtige knap "Se Bohrs egne ord ›" (den har ingen fremhævet knap nu).
> 5. **Tests** i `tests/opdagelser.mjs`: skemaet mod s. 496-497, hvert ark siger "Vores opsætning", og mus, tryk og ROLIG på 844×390 og 360×640. Listen over opslag i "Bohrs tur: tre trin og to gæt" skal rettes.
>
> **Rør ikke** `js/kvante/`, `js/scene3d.js` og de andre bøger. Kun læsning.
>
> Afslut med `/faerdig` og `/faktatjek`, B7 i `docs/kode/opdagelser-bohr.md`, kryds i drejebogens afsnit 15, status i sporets fil, prøvelistens nr. 75 og `docs/prompt-bohr-9.md` (B8, "Om Bohr"). Commit, PR og merge.

## Husk
- "Bohrs skaller var 2, 8, 8" er en fælde: I 1913 stod neon som (8, 2) med den store ring inderst.
- Test kun Bohr: Kopiér starten, Bohrs blokke og slutningen af `tests/opdagelser.mjs` til en midlertidig fil (ca. 25 sekunder), og slet den igen.
- Billedværktøjerne `tests/vaerktoejer/bohr-*-billeder.mjs` kræver en server på port 8765, som skal stoppes før `koer-alle.mjs`.
- I `style.css` skal den sidste regel på hver linje have `#opdagelser`, ellers køres alle tests.
