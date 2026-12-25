# Prompt: Orkestrator (41)

*Forberedt af orkestrator (40), session_01VDmQu7DJWA4ZajGiVg752N, 25. december 2026 kl. ca. 10 dansk tid. **Model: Opus. Effort: medium.** Startes af (40) ved ca. 250.000 tokens (`get_session` på (40) viste depth 1 af 8). (40) retter afsnittet "Kører" lige før skiftet.*

Navngiv chatten "Orkestrator (41)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs ikke DESIGN.md, køreplanen og [prompten til (40)](prompt-orkestrator-25dec-40.md) hele, kun ved behov.

**Ved overtagelsen:** Bestil dine egne tjek (højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`), send de kørende sessioner dit id, og bed så (40) slette sine. Højst tre sessioner ad gangen. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

## Kører (25. december kl. ca. 10)
- **Lyden i introturen:** session_01VDmQuAok2Pixak7q23zRfY, `claude/introtur-lyd`. Merger selv, når testene er bestået.
- **Docken er færdig** (#1098, merget, sessionen er arkiveret). Ikke prøvet på en rigtig tablet. Turenes tre knapper har ingen navneboble, fordi de ingen kort linje har. **Hylden (nr. 2) er startet kl. 10.03:** session_01VDmQu9jn7paoT7pNsbDYLB, `claude/hylden-opdagelser`.
- **Cellen i Liv:** session_01VDmQu9v9TMfP8G7M2ScLuF, `claude/liv-review`. Stopper før merge, til brugeren har målt på Tab A11.

## Køen
1. **Introturens skilte og skrift** ([prompt](arkiv/prompt-introtur-tekster.md), Opus, high), når lyden er merget.
2. **Hylden i Opdagelserne** ([prompt](prompt-hylden-opdagelser.md), Opus, high), på den næste frie plads. Må køre samtidig med nr. 1. Brugerens go 25. december.
3. **Væsken i Liv** (`docs/prompt-liv-vaeske.md`), når cellen er merget.
4. **Curies bog C6, C7 og C8** ([C6](prompt-curie-7.md)). Har brugerens go fra 23. december. Bogen mangler tre dele.
5. **Drejebogen om kvantecomputeren og kryptering** ([prompt](prompt-kvantecomputer-drejebog.md), kun dokumenter, Opus, xhigh). Brugerens go 25. december: "Go til kvantecomputer og krypro." Kan tage enhver fri plads. Byg først, når brugeren har set drejebogen.
6. **Kog [Ikke afprøvet](ikke-afproevet.md) ned** fra ca. 80 til ca. 10 punkter, resten til arkivet (kun dokumenter, Småting, Opus, medium). Lovet brugeren 25. december. Kan tage enhver fri plads, helst når nr. 1-3 er merget.
7. **Blender-skitse af Batteriet, brugerens go 25. december** (Batteriet, Opus, xhigh, efter nr. 1 og 2). Et opskåret batteri på et bord med plader af kobber og aluminium, ledninger, en rigtig afbryder og en lampe. Krystallerne, ionerne og elektronerne bliver i koden. Vises først med en adresse og før- og efter-billeder. Sig ærligt, at atomerne er tegnet alt for store, og lad ikke batteriet tage blikket fra ionerne. Prompten er ikke skrevet. **Bagefter, også med go 25. december, én Blender-opgave ad gangen:** "Atomets toner", så "Gennem bakken" ([review-visuelt.md](review-visuelt.md) nr. 4) og til sidst Millers glasopstilling med en kort drejebog, brugeren ser først ( [køen](plan-grafisk-loeft.md)).

**Brugerens regel 25. december:** Blender er standard for ny grafik (CLAUDE.md og [blender.md](erfaringer/blender.md)).

**Burn down:** [Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`. Ret `OPGAVER` (status `ok`, `nu`, `kø`), `LOG` og `OPDATERET` ved hver merge og start.

## Spørgsmål til brugeren, ét ad gangen
0. **Besvaret 25. december:** Skitsen af Batteriet skal i køen, og de andre Blender-forslag også.
1. **Besvaret 25. december:** Drejebogen om kvantecomputeren og kryptering har go (nr. 5 i køen).
2. **Einsteins kernesætning** (nævnt i boksen 25. december, men ikke besvaret, så spørg igen), anbefalet: "På de næste sider kan du læse de tre ligninger, som han selv skrev dem."
3. **GPS,** anbefalet A: "Uden rettelse ville GPS måle afstanden til satellitterne ca. 10 km forkert efter en dag." Også i `rumtid.js` og Ordbogen ([eftersynet](eftersyn-boeger/einstein.md), fund 1).
4. **En lydknap, mens introturen kører,** anbefalet ja, ikke bygget.

## Brugerens spørgsmål 25. december: "Har vi ikke snart alt indholdet på plads til den første version af atomlab?"
(40)'s svar: Ja, næsten. Af det, der har go, mangler Curies tre dele. Kvantecomputeren (forløb 4) har kun faktagrundlag og en kort skitse, intet er bygget. Forslaget er at lukke for nyt indhold efter Curie og kvantecomputeren og derefter bruge tiden på prøverne ([Ikke afprøvet](ikke-afproevet.md) er vokset til ca. 80 punkter, målet er ca. 10) og på [Før vi deler](foer-vi-deler.md). **Brugerens svar samme dag: "ja, luk for nye emner efter kvantecomputeren og kryptering"** (skrevet øverst i [køreplanen](koereplan.md)). Start derfor ingen andre nye emner. Blender i introturen: Kun hylden er en kandidat, og den røres ikke uden et ja.
