# Prompt: Newton N4, gåden "Månetesten"

*Skrevet 23. december 2026 efter N3b (spor Videnskabsfolkene). Mellemstor opgave. Den forrige prompt: [arkiv/prompt-newton-3b.md](prompt-newton-3b.md).*

**Model og effort:** Opus, effort høj. **Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene eller PR 7 i [plan-faerre-gaet.md](../plan-faerre-gaet.md).

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Newton N4: Månetesten". Tjek først i `origin/main`, at gåden ikke er lavet (`git ls-tree origin/main js/bog/ | grep newton`), og se i sporets fil, om der er kommet svar. Gren: `claude/newton-n4`.
>
> Byg opslag 3, gåden "Månetesten", fra `docs/drejebog-newton.md` afsnit 6 (forordet, del 1 "Find reglen", del 2 "Hvor langt væk er Månen?", "Se regnestykket" og boksen "Hvad nu hvis det var to forskellige kræfter?"). Ikke bogsiderne eller "Om Newton" (N5).
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 6, 14 og 15, `docs/kode/opdagelser-newton.md` (N3b), G3 i `docs/kode/opdagelser-galilei.md` (gåden) og R3 i `docs/kode/opdagelser-roemer.md` (`grep "R3"`). Læs hovedet af `js/bog/roemer-gaade.js` (mønstret: `lavGåde(felt, _, { rolig, tekster, løst, påLøst, påVidere, medForord })` giver `{ fjern(), test }`) og `js/bog-regnestykke.js`, og `js/bog/newton-ure.js` (faldstregerne i guld og seglet "=").
>
> Det, der skal laves:
> 1. **`js/bog/newton-gaade.js`** med `lavGåde`, eksporteret videre fra `js/bog/newton.js` (som i `js/bog/roemer.js` linje 37-38). Opslaget er `{ id: 'gaaden', slags: 'scene', titel: 'Månetesten' }` i `OPSLAG`, og `js/opdagelser.js` laver det af sig selv.
> 2. **Tallene som rene funktioner** i `js/data/opdagelser/newton.js`: tyngdens fald på et minut i afstanden r (½ · g · 60² / r²) og Månens fald ud fra banen i afstanden r (som `måneFald`, men med r i jordradier og Newtons egne tal). Tabellen i afsnit 6 er facit (56½ til 62½). Kun 60 · 60 passer i del 1, og stregerne mødes kun ved 60 i del 2.
> 3. **Del 1:** to streger hænger fra samme linje, og tre brikker kan trækkes eller trykkes derhen (mindst 44 px, og runde mål, stilguiden B5). Når den rigtige brik passer, låser stregerne sammen med det samme glimt og det samme segl "=" som i turens trin 4, så man kender det igen. Del `glød`, `segl` og `streg` med `newton-ure.js` i stedet for at kopiere dem.
> 4. **Del 2:** Månen trækkes langs linealen med de fem navne, og de to streger ændrer sig hver sin vej.
> 5. **Turens trin 4 må ikke afsløre del 1:** "Hvorfor et minut og et sekund?" siger lige nu "60 · 60 gange svagere", og det er svaret på del 1. Anbefalet: "Så langt væk er tyngden meget svagere, og derfor skal Månen bruge længere tid på at falde lige så langt. Hvor meget svagere? Det finder du ud af i Månetesten." Spørg orkestratoren, og ret testen i `tests/opdagelser.mjs`, der leder efter "60 · 60" i `mere`.
> 6. **Vejene:** `VEJE` får "Regn efter som Newton" (`opslag: 'gaaden', primær: true`), og "Kast flere sten" bliver nummer to.
> 7. **Tests** (`tests/opdagelser.mjs`, find blokkene med `grep -n "Newton"`): facit i Node, begge dele med mus og tryk, ROLIG på 844×390 og pladsen på telefon og tablet. Testen "Det så du" skal have den nye vej, og sidetallet er "Side 2 af 3".
>
> Afslut med `/faerdig`: N4 i `docs/kode/opdagelser-newton.md`, kryds i drejebogens afsnit 15, status i sporets fil, et nyt punkt i "Ikke afprøvet" og `docs/prompt-newton-5.md` (siderne og "Om Newton"). Commit, PR og merge.

## Husk
- Skriv **stenen**, aldrig kanonen. Der er ingen formel og intet G i *Principia* ([faktafælderne](../erfaringer/fakta-faelder-videnskabsfolk.md)). Kør `/faktatjek` på forordet og regnestykket.
- Skilte om målestokken må ikke så tvivl om pointen: Skriv, hvad der er tegnet for småt, og ikke, at faldet er tegnet for stort (N3b, drejebogens afsnit 15).
- Drejebogens usikkerhed nr. 3: Del 2 kan føles som lektier. Lad det være noget, man trækker i og ser, ikke en tabel, man læser.
- `node tests/koer-alle.mjs --ændret` vælger næsten alle tests, når `js/data/forloeb/newton.js` er ændret (listen over ture bruges overalt). Lav punkt 5 først, så kun én kørsel skal være så lang (ca. 30 min i baggrunden).
