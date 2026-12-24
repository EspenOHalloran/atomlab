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
- **Højst 1-2 sessioner ad gangen fra nu af** (jeres ord 24. december kl. ca. 23.37). Gælder alle efterfølgende orkestratorer.
- **Portalen ved Ture: ja fra brugeren.** Et tryk i vinduet starter turen, der vises, kun ved Ture. Session session_01VDmQuA4Bud4DvqKkpU6Q78 (`claude/portal-tryk`) er sat på pause og fortsætter, når lydsessionen eller hylden er færdig eller venter på brugeren.
- **Foreslået til natten, venter på brugerens svar:** fundene i de ni bøger (Bohr 1-14 anbefalet samlet, uden Einsteins fund 1 og 2), den gule ring på Enceladus og de ustabile tests.
