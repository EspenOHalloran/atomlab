# Prompt: Newton N4b, gådens del 2 "Hvor langt væk er Månen?" og regnestykket

*Skrevet 23. december 2026 efter N4 (spor Videnskabsfolkene). Mellemstor opgave. Den forrige prompt: [arkiv/prompt-newton-4.md](prompt-newton-4.md).*

**Model og effort:** Opus, effort høj. **Kan ikke køre samtidig med** en anden session i sporet Videnskabsfolkene eller PR 7 i [plan-faerre-gaet.md](../plan-faerre-gaet.md).

## Prompt (kopiér)

> Spor: Videnskabsfolkene. Navngiv chatten "Videnskabsfolkene · Newton N4b: Hvor langt væk er Månen?". Tjek først i `origin/main`, at del 2 ikke er lavet (`git grep -n "lineal" origin/main -- js/bog/newton-gaade.js`). Gren: `claude/newton-n4b`.
>
> Byg resten af gåden "Månetesten" fra `docs/drejebog-newton.md` afsnit 6: del 2 og "Se regnestykket". Del 1, forordet og boksen "Hvad nu hvis det var to forskellige kræfter?" er lavet i N4. Ikke bogsiderne eller "Om Newton" (N5).
>
> Læs: `docs/lige-nu/videnskabsfolkene.md`, drejebogens afsnit 6 og 15 (afvigelserne i N3b og N4), N4 i `docs/kode/opdagelser-newton.md`, hele `js/bog/newton-gaade.js` (den er kort) og `js/bog/newton-streger.js`. Til regnestykket hovedet af `js/bog-regnestykke.js`. Læs ikke de andre bøgers gåder: Mønstret står allerede i Newtons.
>
> Det, der skal laves:
> 1. **Del 2:** Når del 1 er løst, kommer knappen "Hvor langt væk er Månen? ›" (den vigtige) og linjen "Men det passer kun, hvis Månen er 60 jordradier væk. Var den det? Astronomerne var ikke enige." Månen trækkes langs en lineal med de fem navne fra s. 406 (Tycho 56½, De fleste 59, Vendelin 60, Kopernikus 60⅓, Kircher 62½), og de to streger ændrer sig hver sin vej: `baneFald(r)` og `tyngdeFald(r)` i `js/data/opdagelser/newton.js` er lavet og testet mod tabellen. Start ikke ved 60.
> 2. **Forskellene er små:** 4,6 mod 5,5 m ved 56½, og 4,9 mod 4,8 ved 60⅓. Hænger stregerne fra den samme linje i fuld længde, ses det knap. Overvej en lup ved enderne, eller lad stregerne stå tæt sammen med en tydelig forskel i guld, og sig det på et skilt, hvis noget er forstørret. Månen skal klikke på plads ved mærkerne (runde mål, B5), så Vendelin og Kopernikus kan skilles ad på en telefon.
> 3. **Seglet:** "=" (`segl` og `glød` i `lavFaldstreger`) kommer kun ved 60. Så linjen "Ved 60 mødes de. Og i dag ved vi, at Månen i gennemsnit er 60,3 jordradier væk." Slutbilledet (Månen begynder at gå rundt) er en mulighed, ikke et krav.
> 4. **"Se regnestykket"** (foldeboks med `lavAfspiller`, ét trin ad gangen): Newtons tal og tal fra i dag, begge står i drejebogens afsnit 6.
> 5. **Hvornår er gåden løst?** I N4 gemmes ✓ efter del 1 (`påLøst` i `løs()`). Flyt det til efter del 2, og lad boksen om de to kræfter komme til sidst. Efter del 1 skal der kun være linjen og knappen til del 2 (mindre på skærmen).
> 6. **Tests** (`tests/opdagelser.mjs`, `grep -n "Newtons gåde"`): del 2 med mus og tryk, ROLIG på 844×390 og pladsen på telefon og tablet.
>
> Afslut med `/faerdig`: N4b i `docs/kode/opdagelser-newton.md`, kryds i drejebogens afsnit 15, status i sporets fil, prøvens punkt 42 i "Ikke afprøvet" rettes til hele gåden, og `docs/prompt-newton-5.md` (siderne og "Om Newton", drejebogens afsnit 7-9; vejen fra gåden er `GÅDE.videre` med "Se det i bogen fra 1687", som `newton-gaade.js` allerede viser, når teksten findes). Commit, PR og merge.

## Husk
- Skriv **stenen**, aldrig kanonen. Der er ingen formel og intet G i *Principia* ([faktafælderne](../erfaringer/fakta-faelder-videnskabsfolk.md)). Kør `/faktatjek` på regnestykket og navnene ved linealen.
- Drejebogens usikkerhed nr. 3: Del 2 kan føles som lektier. Lad det være noget, man trækker i og ser, ikke en tabel, man læser.
- Pladsen er trang på 375×667 og 844×390: Tegningen har kun ca. 165 px i højden på den lille telefon, når tre brikker og linjen skal kunne ses uden at rulle. I del 2 er brikkerne væk, så linealen kan få deres plads.
- Skærmbilleder: Luk siden efter hver størrelse, og kør størrelserne hver for sig. Fire åbne sider på én gang gjorde scriptet så langsomt, at det gik i stå.
