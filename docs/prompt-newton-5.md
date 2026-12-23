# Prompt: Newton N5, siderne fra 1687 og "Om Newton"

*Skrevet 23. december 2026 efter N4b (spor Videnskabsfolkene). Mellemstor opgave med mange fakta. Den forrige prompt: [arkiv/prompt-newton-4b.md](arkiv/prompt-newton-4b.md).*

**Model og effort:** Opus, effort høj. **Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene eller PR 7 i [plan-faerre-gaet.md](arkiv/plan-faerre-gaet.md).

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Newton N5: Bogen fra 1687 og Om Newton". Tjek først i `origin/main`, at siderne ikke er lavet (`git grep -n "BOGEN\|export const OM" origin/main -- js/data/opdagelser/newton.js`). Gren: `claude/newton-n5`.
>
> Byg de to sidste opslag i Newtons bog fra `docs/drejebog-newton.md`: "Bogen fra 1687" (afsnit 7) og "Om Newton" (afsnit 8 og 9). Forsiden, turen og hele gåden er lavet (N1-N4b).
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 7-9, 11, 12, 14 og N5 i afsnit 15, `docs/fakta-videnskabsfolk/newton.md` fra "Sidetal" og ned til citaterne (billednumrene), og Newton i `docs/erfaringer/fakta-faelder-videnskabsfolk.md`. Til koden: `docs/kode/opdagelser.md` med `grep` på `BOGEN` og `OM`, og Galileis `BOGEN` og `OM` i `js/data/opdagelser/galilei.js` som mønster. Læs ikke de andre bøger.
>
> Det, der skal laves:
> 1. **Adgang først:** Tjek med `curl -I`, at archive.org og Wellcome (tegningen fra 1728) kan nås. Er et domæne lukket, så spørg med `update_environment`, før noget bygges.
> 2. **De fire sider** (s. 403, 406, 407 og tegningen fra 1728) med `lav_bogsider.py`: fire webp, kilde og licens i `KILDER.md`, og de otte glødende steder.
> 3. **Afskriften:** Siderne skrives af fra billederne (ikke OCR'en) og oversættes i `docs/fakta-videnskabsfolk/newton-tekster.md`, som Galileis. "Linje for linje" bruger den.
> 4. **"Om Newton":** tallene, de fire spørgsmål, "Ærligt talt", "For nørder" og "Gør det selv". Ret "Ærligt talt" til det, der er bygget: Skiltet i turens trin 4 siger, at Månen og dens vej er tegnet for små (N3b), og i gådens del 2 er kun stregernes ender vist (N4b).
> 5. **Vejen fra gåden:** Skriv `GÅDE.videre` ("Se det i bogen fra 1687"). `js/bog/newton-gaade.js` viser så knappen efter del 2.
> 6. **Links begge veje** til Huygens, Galilei og Einstein, én linje i `js/data/sider/overblik.js` og en i `js/kosmos/rumtid.js` (tjek først, at ingen anden session retter i dem).
> 7. **Tests** (`tests/opdagelser.mjs`, test 6 og 7, som de andre bøger) og `/faktatjek` på alt.
>
> Afslut med `/faerdig`: N5 i `docs/kode/opdagelser-newton.md`, kryds i drejebogens afsnit 15 og i `docs/plan-videnskabsfolk.md`, status i sporets fil og et punkt i "Ikke afprøvet" (hele bogen, med spørgsmålene i drejebogens afsnit 13). Så har Newton status "prøve", og Ørsted venter på et go. Commit, PR og merge.

## Husk
- Skriv **stenen**, aldrig kanonen. Der er ingen formel og intet G i *Principia*. Skriv altid, hvilken kalender en engelsk dato før 1752 står i.
- **60 eller 60,3?** Kopernikus' 60⅓ er tættere på de 60,3 fra i dag end Vendelins 60. På s. 407 skriver Newton selv, at regnestykket lader, som om Jorden står stille, og at afstanden ellers er 60½. Det kan være et godt punkt i "For nørder".
- Bliver samtalen for stor, så del den: siderne først (N5a) og "Om Newton" bagefter (N5b).
- `@keyframes` og andre linjer uden `#opdagelser` i `style.css` får `--ændret` til at køre alle tests ([erfaringen](erfaringer/testvaerktoejet.md)).
