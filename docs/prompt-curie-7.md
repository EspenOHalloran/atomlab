# Prompt: Curies bog, C6 Find splinten

*Skrevet 24. december 2026 efter C5 (spor Videnskabsfolkene). Forsiden, turen, laboratoriet, gåden og skuret er lavet. C6 er siden, hvor den usynlige stråling bliver til hjælp. Én PR. **Model: Opus. Effort: høj.***

**Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene.

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Curie C6: Find splinten". Tjek først i `origin/main`, at det ikke er lavet (`git ls-tree origin/main js/bog/ | grep curie-splint`). Ny gren `claude/curie-c6` fra `main`.
>
> Byg opslag 5 "Find splinten" i Curies bog efter drejebogens afsnit 8: et rigtigt foto af røntgenvognen og et lille spil, hvor to skygger viser, hvor dybt en splint sidder.
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, `docs/kode/opdagelser-curie.md` (C5 og C4), drejebogen (`docs/drejebog-curie.md`) afsnit 8, 11, 12, 14, 15 og 16, faktafilens afsnit 7 og 10 og rækken om planche IV (`docs/fakta-videnskabsfolk/curie.md`), `docs/stilguide.md` og tjekliste B, D, E og F. I koden: `js/bog/curie-skur.js` (den nyeste) og del 3 i `js/bog/curie-gaade.js` (noget, der trækkes på plads med en finger).
>
> Det, der skal laves:
> 1. **Ny `js/data/splint.js`** (uden DOM): skyggens plads og flytning, d = D · h / (H − h), og stedet, hvor de to snore krydser. **Ny `js/bog/curie-splint.js`** og et opslag `splinten` i `OPSLAG`, en linje i `lavScene` i `js/opdagelser.js` og teksterne i `js/data/opdagelser/curie-splint.js`.
> 2. **Spillet:** ét billede (skyggen siger ikke hvor dybt), røret flyttes, to snore trækkes til de to skygger, og krydset er splinten. Tre splinter i forskellig dybde. Skriv, at flytningen er tegnet 3 gange så stor. Ingen blod og ingen ansigter.
> 3. **Fotoet:** planche IV fra *La Radiologie et la Guerre* (1921), ca. 120 KB som `curie-vogn.webp`, med linjen om kilden og en række i `KILDER.md`. Det hentes først på siden. Er domænet ikke åbent, så bed om det med `update_environment`, før arbejdet går i gang.
> 4. **Linjen og de to bokse** bagefter ("Hvor mange hjalp de?" og "Var det farligt?") og linket "Tychos stjerne ›".
> 5. **Vejen fra skuret:** `videre: 'Så kom krigen'` i `SKUR` i `js/data/opdagelser/curie-skur.js`. Knappen kommer af sig selv.
> 6. **Tests** i `tests/opdagelser.mjs`: Node: formlen (2, 5 og 10 cm giver 0,34, 0,91 og 2 cm) og krydset. Browser: træk med finger, tastatur, `ROLIG`, 375×667 og 844×390, og at fotoet først hentes her. Skurets test skal kræve vejen videre.
>
> **Vurdér Blender** (reglen i CLAUDE.md): Drejebogen siger nej til vognen, fordi der er et rigtigt foto. Skriv valget i PR'en.
>
> **Rør ikke** `js/vaerksted.js`, `js/reaktor.js`, `js/lys.js`, `js/data/fakta.js`, `js/data/citater.js`, `js/scene3d.js` og hylden i `js/bog.js`. I `style.css` kun Opdagelsernes blok.
>
> Afslut med `/faerdig` og `/faktatjek`, `docs/kode/opdagelser-curie.md`, kryds ved C6 i drejebogens afsnit 15, status i sporets fil, "Ikke afprøvet" og `docs/prompt-curie-8.md` (C7 Siderne fra 1898). Commit, PR og merge.

## Husk
- **Skuret får tre knapper til sidst,** når vejen videre kommer. Mål del 4 igen på 667×375, 844×390, 1024×768, 1280×700 og 1280×800. Der ligger slutlinjen og knapperne på samme række, og der er mindst plads.
- **Mål også, om `.tg-side` ruller,** ikke kun `.bog-scene`. Sidefeltet ruller for sig selv på pc, og det skjulte skurets knapper i første udgave.
- **CSS:** En kommentar på sin egen linje i `style.css` får `--ændret` til at køre alle tests. Skriv den sidst i en linje med en regel, og `@media` og `@container` på én linje.
- **Mål med `ståStille(page)`** i testene, også med "reducer bevægelse". Tryk og spoling, der skal ramme et bestemt tidspunkt, sker i samme `page.evaluate`.
- **`tests/vaerktoejer/curie-skur-billeder.mjs`** er hurtig at kopiere.
