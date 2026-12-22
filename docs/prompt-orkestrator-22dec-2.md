# Prompt: Orkestrator, 22. december 2026 (dag)

*Skrevet af orkestratoren session_01VDmQu8Cm3PsVGEsUVcm1Q8 kl. 06.50 dansk tid (UTC+1) ved ca. 250.000 tokens. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-22dec.md](prompt-orkestrator-22dec.md). Orkestratoren bygger ikke selv.*

Navngiv chatten "Orkestrator · 22. december (2)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7 og [orkestrator-status.md](orkestrator-status.md).

## Gør dette først
1. Bestil det første tjek (højst 50 minutter frem) **og de to sikkerhedstjek** efter forbrugsgrænsens nulstilling (kl. 10:05 og 10:35 UTC, når den nulstilles kl. 10:00 UTC; slå `resetsAt` op). Reglen står i afsnit 3. Natten stod stille i over fem timer, fordi den manglede.
2. Skriv til den gamle orkestrator (id'et ovenfor), at de er bestilt. Så sletter den sine egne og arkiverer sig selv.
3. Start Galileis oversættelse (køen nr. 1). Der er en ledig plads.

## Kører
- **Solsystemet · Asteroidebæltet A3c: Ceres, det sidste og merge** (session_01VDmQu9ZYiSviQADnj6WmfW, xhigh, gren `claude/asteroider-a3c`). Alt er pushet. Den ventede på `--ændret` fra kl. 06.24 og laver selv PR og merge bagefter. Er den ikke merget kl. 07.15, så se dens sidste svar.

## Køen (go er givet til det hele, og brugeren skrev 22. december: "Fortsæt kø når relevant"). Højst to sessioner ad gangen, kun én pr. spor
1. **Galileis oversættelse** (Videnskabsfolkene, Opus høj, [prompten](prompt-galilei-oversaettelse.md)).
2. **Eftersyn af turenes plads, sidepanelerne og UX/UI** (Forløb, Opus xhigh, kun et dokument, [prompten](prompt-eftersyn-ture-ux.md)): når Ceres er merget. Skal køre før A4.
3. **Review af 3D** (Småting, nyeste Opus, xhigh, kun et dokument, [prompten](prompt-3d-review.md)): efter nr. 2 og før A4. Intet bygges, før brugeren har valgt.
4. **Oprydningen** af `docs/ikke-afproevet.md` (ned på ca. 10 punkter, resten til arkivet) og `tests/README.md` (deles efter emne med en kort oversigt). Småting, Opus medium. Intet slettes. Helst når ingen anden er ved at merge.
5. **Reaktorens ustabile pladstjek** (Småting, Opus medium): fejlet tre gange i hele samlingen, består alene ([aabne-punkter.md](lige-nu/aabne-punkter.md)). Find årsagen, slap ikke bare grænsen.
6. **Plan for færre gæt i turene** (Forløb, Opus høj, kun et dokument): alle gæt med et forslag til, hvilke 1-2 pr. tur der bliver. Brugeren vælger. Ikke samtidig med nr. 2 (samme spor).
7. **Asteroidebæltet A4** (Opus xhigh, [drejebogens afsnit 17](drejebog-asteroidebaeltet.md)): kun når hele A3 er merget og ser godt ud, og nr. 2 og 3 er færdige. Drejebogens "Vesta har en jernkerne" er omstridt siden 2025, se noten ved A4.

## Merget siden i går aftes
- **Vesta** (A3b, #743). HED-fotoet mangler (Commons svarede 429). Ydelsen er ikke målt på Tab A11.
- **Europas skygger** (#746, alle 52 tests). **Ikke "løst", før brugeren har set det.**
- Sikkerhedstjekkene (#745) og 3D-reviewet i køen (#744).

## Venter på brugeren
- **Se Europas skygger:** "Stå på månerne", Europa, Conamara. Kl. 17 mod Jupiter, så vendt helt om mod øst, derefter kl. 16, 10 og 06.36 mod Jupiter, og til sidst med ▶. Kendte mangler: kl. 06.36 mangler to skygger, kl. 16 er to for korte, og kl. 17 mod øst er der et lille falsk stykke bag blokken til højre.
- **Prøv Vesta** på Tab A11 (hakker det?), og Ceres, når den er merget.
- Resten står i orkestrator-status og "Ikke afprøvet".

## Mangler at blive gjort af orkestratoren
- Opdatér artefaktet "AtomLab Overblik" (https://claude.ai/artifact/XvHst1oGt3vZJ5ijsh8mpe), når Ceres er merget: læs det først, og behold designet og krydsenes nøgler (r21a-r21j).
- Store trin i 3D fylder 250.000-335.000 tokens pr. session. Del dem på forhånd, og start fortsættelsen på samme gren (`source_revision` og `outcome_branch`).
- Klokkeslæt til brugeren er dansk tid: UTC+1 om vinteren (`TZ=Europe/Copenhagen date`).
