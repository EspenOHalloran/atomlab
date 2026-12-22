# Prompt: Orkestrator, 22. december 2026 (4)

*Skrevet af orkestratoren session_01VDmQuBBbApuMMZ635uZQkg kl. 10.50 dansk tid (UTC+1) ved ca. 240.000 tokens. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-22dec-3.md](prompt-orkestrator-22dec-3.md). Orkestratoren bygger ikke selv.*

Navngiv chatten "Orkestrator · 22. december (4)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7, [orkestrator-status.md](orkestrator-status.md) og det øverste afsnit i [koereplan.md](koereplan.md) (køen). Læs ikke eftersynet og reviewet hele, kun det fund eller forslag, du skal starte.

## Gør dette først
1. Bestil et almindeligt tjek (højst 50 minutter frem) **og de to sikkerhedstjek** 5 og 35 minutter efter forbrugsgrænsens nulstilling (kl. 10:00 UTC, målt. Er den passeret, så slå `resetsAt` op på en kørende session).
2. Send de kørende sessioner dit id med `send_message`, og skriv til den gamle orkestrator (id'et ovenfor), at det er gjort. Så sletter den sine egne tjek og arkiverer sig selv.
3. Se efter, hvad der er merget siden (`git log origin/main`), og start det næste i køen.

## Kører (kl. 10.50)
- **Småting · Himlen og ankomsten til Jorden** (#759), session_01VDmQuBkwcrG2R5bfQWrXUw: løser en konflikt i køreplanen efter #760 og kører de berørte tests. Den gamle orkestrator merger den før skiftet.
- **Forløb · Plan for færre gæt i turene**, session_01VDmQuA8phi2A64vdA7bNET: kun `docs/plan-faerre-gaet.md`. Status skrives ind i `lige-nu/forloeb.md` af dig, og valgene stilles til brugeren.

**Derefter:** "Næste tur" til sidst i alle ture (Forløb, Opus høj, [prompten](prompt-naeste-tur.md)) og Stjerneovnens plasma med glimtene (Småting, Opus xhigh, forslag 3 og 6 i [review-3d.md](review-3d.md)). De må gerne køre samtidig.

## Køen
Står i [koereplan.md](koereplan.md) øverst (jeres svar 22. december 2026: "ja, følg anbefalingerne i både eftersynet og 3D-reviewet"). Linje 1 og turlinjen i linje 2 er lavet.
- Fund 2 (Værkstedet) må ikke køre samtidig med glimtene, for begge retter `js/vaerksted.js`.
- **Fund 10** (forsidens undertekst ud, når man kommer igen) var "hvis I kan lide det". Brugeren er fortalt, at det er taget som et ja, og at det er let at tage ud igen.
- **Mælkevejen (1b):** Først kilde og licens (NASA's Deep Star Maps), så domænet som en anmodning til miljøet, før der bygges. Himlens stjerner ligger i `js/scene3d.js`, og `js/data/tonekurve.js` regner ud, hvordan en mørk farve ender på skærmen.
- **Ankomsten på Mars, Jupiter og Saturn:** når brugeren har set Jorden.
- **A4 (Asteroidebæltet)** venter på, at brugeren har set Vesta og Ceres.

## Merget i denne vagt
Reviewet af 3D (#754), den korte prøveliste og delingen af tests/README (#755) brugerens svar (#756), de små fund (#758) og turlinjen (#760).

## Venter på brugeren
- Vesta og Ceres (afgør A4), Europas skygger, Galilei-bogen og resten af [ikke-afproevet.md](ikke-afproevet.md) (nu ti punkter).
- Himlen, ankomsten til Jorden og turlinjen på tabletten (Ikke afprøvet).

## Husk
- **Kæden af sessioner:** Denne orkestrator var led 5 af 8 (`lineage` i `get_session`). Du er led 6, og dine arbejdssessioner led 7. Den næste efter dig er led 7 og dens arbejdssessioner led 8. Derefter skal **brugeren selv** starte orkestratoren, så tællingen begynder forfra. Sig det til brugeren i god tid, gerne ved dit eget skift.
- `get_session` på en arbejdssession og `list_sessions` fylder 2.000-5.000 tokens hver. Brug dem kun, når en session har været stille længe.
- Sessionerne starter på ca. 100.000 tokens. Del store opgaver i to sessioner på samme gren, som himlen og ankomsten.
- **Merges:** Tilladelsessystemet afviste merge i to arbejdssessioner (#759 og #760). Brugeren har sagt, at der ikke skal spørges før merge (se "Jeres beslutninger" i orkestrator-status), så orkestratoren merger dem med `sha`.
- Klokkeslæt til brugeren er dansk tid.
