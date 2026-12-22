# Prompt: Orkestrator, 22. december 2026 (formiddag)

*Skrevet af orkestratoren session_01VDmQu7fYZmrdqMw8BvF8V3 kl. 08.20 dansk tid (UTC+1) ved ca. 235.000 tokens. Skiftet kom lidt før 250.000, fordi ingen sessioner kørte. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-22dec-2.md](prompt-orkestrator-22dec-2.md). Orkestratoren bygger ikke selv.*

Navngiv chatten "Orkestrator · 22. december (3)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7 og [orkestrator-status.md](orkestrator-status.md).

## Gør dette først
1. Bestil det første tjek (højst 50 minutter frem) **og de to sikkerhedstjek** 5 og 35 minutter efter forbrugsgrænsens nulstilling (kl. 10:00 UTC 22. december, slå `resetsAt` op). Reglen står i afsnit 3.
2. Skriv til den gamle orkestrator (id'et ovenfor), at de er bestilt. Så sletter den sine egne og arkiverer sig selv.
3. Start reviewet af 3D (køen nr. 1). Begge pladser er ledige.
4. Stil brugeren de otte valg fra eftersynet, hvis de ikke er besvaret (se nedenfor).

## Kører
Ingen. Eftersynet af turene og UX/UI (#752) og Reaktorens pladstjek (#750) er merget og arkiveret.

## Eftersynets otte valg (brugeren har ikke svaret endnu, intet bygges før et ja)
De står i [eftersyn-ture-ux.md](eftersyn-ture-ux.md) under "Valg til jer" med en anbefaling til hver. Prompten til den første lille session står nederst i dokumentet (Forløb, Opus medium). **Den dækker fund 1, 3, 5 og 7, altså valg 1, dele af 4 og 7:** Siger brugeren kun ja til valg 1 ("Begynd ›" i bøgerne), så tag kun fund 1. Skriv svarene ind i dokumentet og i `lige-nu/forloeb.md`.

## Køen (go er givet til det hele). Højst to sessioner ad gangen, kun én pr. spor
1. **Review af 3D** (Småting, nyeste Opus, xhigh, kun et dokument, [prompten](prompt-3d-review.md)): kan starte nu, eftersynet er merget. Intet bygges, før brugeren har valgt.
2. **Oprydningen** af `docs/ikke-afproevet.md` (ned på ca. 10 punkter, resten til arkivet) og `tests/README.md` (deles efter emne med en kort oversigt). Småting, Opus medium. Intet slettes. Helst når ingen anden er ved at merge.
3. **Plan for færre gæt i turene** (Forløb, Opus høj, kun et dokument): alle gæt med et forslag til, hvilke 1-2 pr. tur der bliver. Brugeren vælger. Ikke samtidig med de små rettelser fra eftersynet (samme spor).
4. **Asteroidebæltet A4** (Opus xhigh, [drejebogens afsnit 17](drejebog-asteroidebaeltet.md)): kun når brugeren har set, at A3 ser godt ud, og reviewet af 3D er færdigt. Drejebogens "Vesta har en jernkerne" er omstridt siden 2025, se noten ved A4.

## Merges kan blive afvist
Tilladelsessystemet afviste 22. december merges i to sessioner (#749 og #750), men ikke i Galilei-sessionen (#748). **Gå aldrig uden om afvisningen.** Sessionen melder det, og brugeren godkender i sessionens egen chat eller siger ja til orkestratoren. Merger orkestratoren efter et ja, så tjek først, om PR'en findes, og merge med `sha`.

## Merget 22. december
Europas skygger (#746), Galileis oversættelse (#748), Ceres (#749, hele A3 er færdig), Reaktorens pladstjek (#750) og eftersynet af turene (#752).

## Venter på brugeren
- **De otte valg fra eftersynet** (ovenfor).
- **Se Europas skygger:** "Stå på månerne", Europa, Conamara. Kl. 17 mod Jupiter, så vendt helt om mod øst, derefter kl. 16, 10 og 06.36 mod Jupiter, og til sidst med ▶. Kendte mangler: kl. 06.36 mangler to skygger, kl. 16 er to for korte, og kl. 17 mod øst er der et lille falsk stykke bag blokken til højre.
- **Se Vesta og Ceres** (de lyse pletter, Occator, Ahuna Mons, flyvningen), og om det hakker på Tab A11. Svaret afgør også A4.
- **Prøv Galilei-bogen** med sønnen. Næste bog kræver et go.
- Resten står i orkestrator-status og "Ikke afprøvet".

## Fundet, men ikke rettet (Åbne punkter, kræver et go)
- `opdagelser` fejler af og til ved rullebjælken, fordi testen måler, mens siden vendes.
- Højdekort i to bytes med mipmaps kan give prikkede kurver på andre planeter end Vesta og Ceres. Ikke undersøgt.
- Reaktoren: Kameraets sving følger med over i kædereaktionen, så brændslet kan stå op til ca. 20° på skrå.

## Husk
- "AtomLab Overblik" (https://claude.ai/artifact/XvHst1oGt3vZJ5ijsh8mpe) er opdateret 22. december efter #750 (eftersynet står der stadig som "Kører nu"). Krydsenes nøgler er nu r21a-r21l. Hele siden fylder ca. 30.000 tokens at læse, så ret kun, når der er nok nyt.
- Store trin i 3D fylder 250.000-335.000 tokens pr. session. Del dem på forhånd.
- Klokkeslæt til brugeren er dansk tid (`TZ=Europe/Copenhagen date`).
