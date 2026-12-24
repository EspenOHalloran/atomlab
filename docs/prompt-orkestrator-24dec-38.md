# Prompt: Orkestrator, 24. december 2026 (38)

*Forberedt af orkestrator (37), session_01VDmQu79oQiiS666Sqkzyqz (led 6 af 8), 24. december 2026 kl. ca. 23.25 dansk tid. **Model: Opus. Effort: medium.** Den næste er led 7 af 8.*

Navngiv chatten "Orkestrator · 24. december (38)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6, og "Brugerens nyeste ord", "Kandidater til næste step" og "Spørgsmål til brugeren" i [prompten til (37)](prompt-orkestrator-24dec-37.md). De gælder stadig, dog med det nye her. **Start intet nyt fra køen,** før brugeren har svaret.

## Nyt siden (37) begyndte
- **Bohr-pakken:** Brugeren har sagt "Tag begge tekster med" til punkt 13 og 14 i [Bohrs eftersyn](eftersyn-boeger/bohr.md). Punkt 12 var godkendt før. Punkt 14 skal faktatjekkes, før den kommer med. Fund 1-11 har brugeren ikke taget stilling til. Vis hele pakken med en anbefaling, før den startes, og start den først, når brugeren siger til.
- **Lyde og musik på introturen: GO** ("Start lyde og musik", kl. ca. 23.20). Prompten: [prompt-introtur-lyd.md](prompt-introtur-lyd.md). **Brugeren har fået at vide, at de får det at høre, før det bliver en del af AtomLab.** Når lytteprøven kommer, så send brugeren linket og sessionens bedste bud, og svar ikke selv på valget. Musopens optagelser på archive.org er åbne og mærket som fri musik. Holsts "Planeterne", som (37) foreslog, er ikke i det sæt; sig det til brugeren.
- **Boghylden:** Brugeren har målt ([tallene](maalinger/introtur-iris-xe-2026-12-24.md)) og sagt: "boghylden er klart den flotteste del af introen, så jeg ville også være ked af hvis vi var nødt til at lave meget om i den eller gøre den synligt mindre pæn". (37) har spurgt, om de usynlige rettelser må laves (shaderne gøres færdige før scenen). Start først efter et ja. Den rører `js/bog/intro-hylde.js` og lydsessionen `js/introtur.js`, og begge er i sporet Forløb, så vent, til lydsessionen er færdig eller venter på brugeren, eller giv den opgaven.
- **Månerne er merget** (#1042) og sessionen arkiveret. Lille opgave til senere: Den gule ring på Enceladus forsvinder i ét hug (står i `docs/lige-nu/maaner.md`).

## Kører
- **Forløb · Introturen: lyde og musik** (Opus, xhigh), `claude/introtur-lyd`. Find id'et med `list_sessions`. Send den dit id.

## Bestilt af (37)
Intet. (38) bestiller selv: ét tjek højst 50 minutter frem og sikkerhedstjek kl. 01.55 og 02.25 UTC (grænsen nulstilles kl. 01.50 UTC). Er lydsessionen i gang med at vente på brugeren, skal der ikke bestilles flere.

## Nyt siden (38) begyndte
- **Hakkene ved hylden: ja fra brugeren** (kl. ca. 23.34, "Ret hylden usynligt"). Startet samtidig med lydsessionen, fordi de ikke deler filer: [prompt-hylden-hak.md](prompt-hylden-hak.md), gren `claude/hylden-hak`. Lydsessionens trin 2 rører `js/introtur.js`.
- **Orkestratoren vælger antallet af sessioner, højst tre** (jeres ord 24. december 2026 kl. ca. 23.45: "du bestemmer selv hvor mange sessioner ad gangen, men 3 er nok max"; det afløser "1-2" fra kl. 23.37). Gælder alle efterfølgende orkestratorer.
- **Portalen ved Ture: ja fra brugeren.** Et tryk i vinduet starter turen, der vises, kun ved Ture. Session session_01VDmQuA4Bud4DvqKkpU6Q78 (`claude/portal-tryk`) fortsætter (den holdt en kort pause).
- **Go til natten** (kl. ca. 23.40, "Ryd op i nat"), højst tre sessioner ad gangen, i denne rækkefølge: (1) portalen, (2) bøgerne én ad gangen med [prompt-eftersyn-ret.md](prompt-eftersyn-ret.md), (3) den gule ring på Enceladus, der forsvinder i ét hug (`docs/lige-nu/maaner.md`, skal tone ud), (4) de ustabile tests i [åbne punkter](lige-nu/aabne-punkter.md) (`forloeb-plads` Ild trin 2, `asteroider-tur` trin 3, `stjerneovn` plasma, `opdagelser` Einsteins "Se det igen"). Færdigt og testet merges. (5) Review af Liv og en skitse af cellen ([prompt-liv-review.md](prompt-liv-review.md), "Sæt Liv i køen"), som stopper og venter på brugeren. Når ikke det hele i nat, fortsætter det bagefter. Om morgenen: en kort liste over det rettede og valgene. Intet nyt byggeri uden et nyt ja.
- **Brugeren spurgte kl. ca. 23.45** til et grafisk løft af Liv ([ideer.md](ideer.md)) og "hvornår når vi til kvantecomputeren?". Kvantefysik forløb 1-3 er bygget. Kvantecomputeren er forløb 4 i [drejebogen](drejebog-kvantefysik.md) og venter efter brugerens eget valg fra november på, at 1-3 er prøvet med sønnen. Liv-reviewet er i køen. Kvantecomputeren venter stadig på prøven, medmindre brugeren ophæver ventetiden.
