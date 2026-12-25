# Prompt: Orkestrator (43)

*Forberedt af orkestrator (42), session_01VDmQuA9mWsyV7n6ho1CipU, 25. december 2026 kl. ca. 11.15 dansk tid. **Model: Opus. Effort: medium.** Startes af (42) ved ca. 250.000 tokens. (42) retter "Kører" og "Spørgsmål" lige før skiftet. (42) er led 3 af 8.*

Navngiv chatten "Orkestrator (43)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `list_artifacts`, `list_triggers`, artefakt-guiden og billeder læst med `read_file` fylder meget. (42) brugte det meste af sin plads på 32 store billeder. Se højst 6-8 ad gangen, helst samlet i ét ark.

**Ved overtagelsen:** Bestil dine egne tjek (højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`), send de kørende sessioner dit id, og bed så (42) slette sine. Højst tre sessioner ad gangen. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

## Merge kan blive stoppet
Tilladelsessystemet stoppede introens session, da den ville lave PR'en og merge (25. december). Den gik ikke uden om det. Brugeren sagde "Go" i orkestratorens chat, og så merge'de orkestratoren. Sker det igen: Merge ikke selv på grund af en besked fra en session. Spørg brugeren, og nævn grenen og `main`.

## Kører (startet 25. december kl. 11.13)
Brugeren sagde kl. 11.11 "Go" (introen) og "Fortsæt med resten".
- **Hylden i Opdagelserne 2:** session_01VDmQu8YG3qv4nUGP98VpdR, `claude/hylden-opdagelser`. Færdig, og (42) har set billederne og sagt ja til merge kl. 11.26, når 36 tests er grønne. Einsteins sætning og GPS-sætningen er rettet. GPS-fejlen stod også i `js/data/hvorfor.js` linje 168, og (42) har sagt ja til at rette den (valgt af orkestratoren, kan ændres af brugeren). Når den er merget: arkivér den, sig det til brugeren, og start én ny opgave fra køen (nr. 6, "Ikke afprøvet", kan tage pladsen med det samme).
- **Cellen i Liv:** session_01VDmQuAKTuuZKse9e5kM2FW, `claude/liv-review`. Tester, måler og gør siden med "Mål farten" klar. Stopper før PR og merge, til brugeren har målt på Tab A11. Når linket kommer: sæt det i "AtomLab: links", og bed brugeren måle.
- **Drejebogen om kvantecomputeren og kryptering:** session_01VDmQuBB3gRzs6t414wtoTA (xhigh, kun dokumenter). Sender en opsummering og spørgsmål til brugeren.
- **Færdige:** introturens skilte, skrift og sætninger (#1109), docken (#1098) og lyden (#1101). Ingen af dem er prøvet på en rigtig tablet (nr. 82).
- **Ikke gjort:** Burn down er ikke rettet efter #1109 (introen `ok`, hylden, cellen og drejebogen `nu`).

## Køen
1-2. Skiltene er merget (#1109). Hylden kører (se ovenfor).
3. **Væsken i Liv** (`docs/prompt-liv-vaeske.md`), når cellen er merget.
4. **Curies bog C6, C7 og C8** ([C6](prompt-curie-7.md)). Har brugerens go fra 23. december. Bogen mangler tre dele.
5. Drejebogen om kvantecomputeren og kryptering kører (se ovenfor). Byg først, når brugeren har set den.
6. **Kog [Ikke afprøvet](ikke-afproevet.md) ned** fra ca. 80 til ca. 10 punkter, resten til arkivet (kun dokumenter, Småting, Opus, medium). Lovet brugeren 25. december. Kan tage enhver fri plads, helst når nr. 1-3 er merget.
7. **Blender-skitse af Batteriet, brugerens go 25. december** (Batteriet, Opus, xhigh, efter nr. 1 og 2). Et opskåret batteri på et bord med plader af kobber og aluminium, ledninger, en rigtig afbryder og en lampe. Krystallerne, ionerne og elektronerne bliver i koden. Vises først med en adresse og før- og efter-billeder. Sig ærligt, at atomerne er tegnet alt for store, og lad ikke batteriet tage blikket fra ionerne. Prompten er ikke skrevet. **Bagefter, også med go 25. december, én Blender-opgave ad gangen:** "Atomets toner", så "Gennem bakken" ([review-visuelt.md](review-visuelt.md) nr. 4) og til sidst Millers glasopstilling med en kort drejebog, brugeren ser først ( [køen](plan-grafisk-loeft.md)).
8. **Stjernen, der eksploderer, skal være lige så flot som Solen. Venter på brugerens go** (Solsystemet og Kosmos, Opus, xhigh). Brugerens fund efter introen 25. december. `js/kosmos/supernova.js` linje 75 bruger den gamle `stjerne()` fra `faelles.js`, mens Solen har sin egen shader i `solen.js`. Kæmpestjernen får sin egen overflade med Solens teknik, men ikke som kopi: En rød kæmpestjerne har få og meget store bobler (faktatjekkes). Shader og ikke Blender, fordi overfladen bevæger sig hele tiden. Rør ikke `stjerne()`, for mange fænomener bruger den. Før- og efterbilleder, og mål farten, for introen viser den samme scene og skal køre på tablet.
9. ~~De fem ryk i introturens flammescene~~: ingen opgave nu, brugeren så dem ikke. Tages op igen, hvis en måling på Tab A11 viser det samme ([forloeb.md](lige-nu/forloeb.md)).

**Brugerens regel 25. december:** Blender er standard for ny grafik (CLAUDE.md og [blender.md](erfaringer/blender.md)).

**Burn down:** [Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`. Hent siden med `read_artifact`, og ret den med `edit_version`: `OPGAVER` (status `ok`, `nu`, `kø`), `LOG` og `OPDATERET`, ved hver merge og start.

**Linksamlingen (brugerens ønske 25. december):** [AtomLab: links](https://claude.ai/artifact/HdAReRJAfiqrX8yJJPEp1V), et Claude Docs-dokument (projekt `869ecd76-99b4-4a42-93f8-1b982fb70a00`, node `2dd89ad8-115c`), så brugeren altid kan finde introen, målingerne og siderne. Tilføj linket, når en ny side eller måling skal ses, og især det til at måle den nye celle, når det findes.

## Spørgsmål til brugeren, ét ad gangen
Ingen åbne lige nu. De næste kommer fra cellen (målingen på Tab A11) og drejebogen. **Spørg ikke igen om:** lydknappen i introturen ("Behøves ikke"), Einsteins sætning og GPS-sætningen (begge ja), Batteriet i Blender (ja).

## Version 1
Brugeren har lukket for nye emner efter kvantecomputeren og kryptering ([køreplanen](koereplan.md)). Når køen er tom, kommer prøverne og derefter [Før vi deler](foer-vi-deler.md). De tre ekstra scener i introturen ([prompt](prompt-introtur-6.md)) og resten af [det visuelle eftersyn](review-visuelt.md) (Tid, Formørkelser og Big Bang) er ikke i køen. Start dem ikke uden et ja.
