# Prompt: Orkestrator (45)

*Forberedt af orkestrator (44), session_01VDmQu9MNVPYgxN4psssy4M, 25. december 2026 kl. ca. 13.10 dansk tid. **Model: Opus. Effort: medium.** (44) er led 5 af 8.*

Navngiv chatten "Orkestrator (45)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `list_artifacts`, `list_triggers`, `list_events`, docs-guiden (`topic.index`), burn down, `list_sessions` og billeder fylder meget. Se kun få billeder, helst samlet i ét ark.

**Ved overtagelsen:** Bestil dine egne tjek (højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`), send de kørende sessioner dit id, og bed så (44) slette sine. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

## Demoen 25. december kl. ca. 15.30 dansk tid (14.30 UTC)
Brugeren viser introen på et **4K-fjernsyn med RTX-grafikkort** (3840 × 2160, grafik Høj).
- Billederne er sendt. Senest kl. 14.45: svar og grønne tests. Kl. 15.00: introen fryses.
- **Scenerne merges kun, hvis brugeren har set billederne og sagt ja,** og testene er grønne. Ellers vises introen, som den er.
- **Intet andet i programmet merges, før brugeren har bekræftet, at demoen er overstået** (valgt af (44) og fortalt brugeren): Introen bruger bøgerne i Opdagelserne og DNA i Liv. Skriv derefter til K1 og cellen, at `main` er åben, én ad gangen.
- Brugeren er bedt om at måle den nuværende introtur i Høj på fjernsynet (`?maal#introtur`). Svaret mangler. Hakker den, så prøv Normal.

## Merge kan blive stoppet
Tilladelsessystemet stoppede introens session, da den ville lave PR'en og merge (25. december). Den gik ikke uden om det. Brugeren sagde "Go" i orkestratorens chat, og så merge'de orkestratoren. Sker det igen: Merge ikke selv på grund af en besked fra en session. Spørg brugeren, og nævn grenen og `main`.

## Kører (kl. ca. 13.10)
- **Introturen, stregkoden og gåderne:** Bygget på `claude/introtur-4` (31a205b6) af session_01VDmQu7c6xCc31B6XtBAS6n (over 350.000 tokens, pushet, kan arkiveres). `introtur` 26 OK og `introtur-hylde` 5 OK. Turen er 174 s (før 146 s). Musikken er ændret: Steppestykket er længere, og skiftet til Morgenstemning ligger 6,5 s inde i stregkoden. Ingen har hørt det i turen.
  - **Testes nu** af session_01VDmQu9TJgCzMMR8x2bNNnD (startet kl. 13.32, `--ændret`). Den sender resultatet senest kl. 14.25 og merger ikke selv.
  - **Brugeren har fået billederne og et lydklip kl. ca. 13.35 i (44)'s chat** og er spurgt: Skal `claude/introtur-4` merges til `main` før demoen, hvis testene er grønne senest kl. 14.45? **Svaret mangler.** Stil spørgsmålet igen i dit første svar, for svaret skal komme i din chat. (44) anbefaler ja: Billederne er flotte, og skiftene har ingen ryk i testbrowseren. Svagest er prismet, der ligner tynde streger tæt på.
  - Er svaret ja og testene grønne: PR og merge selv, tjek at Pages er færdig, og bed brugeren trykke Ctrl+F5 og køre turen én gang på fjernsynet. Ellers vises introen, som den er.
  - **Kendt risiko:** "flammen blev ikke klar" er set flere gange, når testmaskinen er belastet, og så springes første scene over. Brugeren har fået rådet: luk andre programmer, kør turen én gang først, og genindlæs, hvis lyset mangler.
- **Kvantecomputeren K1:** session_01VDmQuARgTs6EuvPx5qeSQR, `claude/kvantecomputer-k1`. (44) har set og godkendt arket. Testene kører. Må merge, når `main` er åben igen.
- **Hylden er merget** (#1124 kl. 13.09, lige før beskeden om at vente nåede frem) og arkiveret. (44) testede introen på den nye `main` kl. 13.15: `introtur` 24 OK, og alle ti scener ser rigtige ud i arket. Den første kørsel stoppede ved den nye stjerne (`tilstand is not a function`), den anden bestod, så det ligner timing i testen (årsagen er ikke fundet).
- **Cellen i Liv:** session_01VDmQuAKTuuZKse9e5kM2FW, `claude/liv-review`. Færdig. Venter på brugerens måling på Tab A11 (efter demoen): [En ny celle til Liv](https://claude.ai/artifact/4aCKY5RGWuJr1ALgz2sizJ). Godt nok: mindst 50 billeder/s, og den føles lige så glat som "I dag". Send tallene til sessionen, så merger den.
- **Efter hver merge af cellen:** Tjek, at `docs/ikke-afproevet.md` på `main` er under ca. 5 KB (`merge=union` kan lægge de gamle punkter tilbage).
- **Merget af (44):** stjernen, der eksploderer (#1122). Brugeren mangler at måle den på Tab A11 (`?maal#kosmos:supernova`).

## Køen
1. **Kvantecomputeren:** K1 kører. Derefter K2, K3 og Låsen L1-L3. Alle fem svar står i [drejebogen](drejebog-kvantecomputer.md). Før L2: anmodning om `www.nsa.gov`. Før K3: mind brugeren om prøven af "Atomets toner" og "Gennem bakken".
2. **Væsken i Liv** (`docs/prompt-liv-vaeske.md`), når cellen er merget.
3. **Curies bog C6, C7 og C8** ([C6](prompt-curie-7.md)). Har brugerens go fra 23. december. Bogen mangler tre dele.
4. **Blender-skitse af Batteriet, brugerens go 25. december** (Batteriet, Opus, xhigh). Et opskåret batteri på et bord med plader af kobber og aluminium, ledninger, en rigtig afbryder og en lampe. Krystallerne, ionerne og elektronerne bliver i koden. Vises først med en adresse og før- og efter-billeder. Sig ærligt, at atomerne er tegnet alt for store, og lad ikke batteriet tage blikket fra ionerne. Prompten er ikke skrevet. **Bagefter, også med go 25. december, én Blender-opgave ad gangen:** "Atomets toner", så "Gennem bakken" ([review-visuelt.md](review-visuelt.md) nr. 4) og til sidst Millers glasopstilling med en kort drejebog, brugeren ser først ([køen](plan-grafisk-loeft.md)).
5. ~~De fem ryk i introturens flammescene~~: ingen opgave nu, brugeren så dem ikke. Tages op igen, hvis en måling på Tab A11 viser det samme ([forloeb.md](lige-nu/forloeb.md)).

**Brugerens regel 25. december:** Blender er standard for ny grafik (CLAUDE.md og [blender.md](erfaringer/blender.md)).

**Burn down:** [Frem mod version 1](https://claude.ai/artifact/EcK6apLLAzGRyVehmTiwrq), slug `6e34fc9b-6061-4778-b530-938e7045beea`. Hent siden med `read_artifact`, og ret den med `edit_version`: `OPGAVER` (status `ok`, `nu`, `kø`), `LOG` og `OPDATERET`, ved hver merge og start.

**Linksamlingen (brugerens ønske 25. december):** [AtomLab: links](https://claude.ai/artifact/HdAReRJAfiqrX8yJJPEp1V), et Claude Docs-dokument (projekt `869ecd76-99b4-4a42-93f8-1b982fb70a00`, node `2dd89ad8-115c`), så brugeren altid kan finde introen, målingerne og siderne. Tilføj linket, når en ny side eller måling skal ses, og især det til at måle den nye celle, når det findes.

## Spørgsmål til brugeren, ét ad gangen
**Åbne:** målingen af introen på fjernsynet (før demoen) og målingerne af cellen og stjernen på Tab A11 (efter demoen). **Spørg ikke igen om:** de fem spørgsmål om kvantecomputeren, rykkene i flammescenen på pc, lydknappen i introturen, Einsteins sætning, GPS-sætningen og Batteriet i Blender (alle besvaret).

## Version 1
Brugeren har lukket for nye emner efter kvantecomputeren og kryptering ([køreplanen](koereplan.md)). Når køen er tom, kommer prøverne og derefter [Før vi deler](foer-vi-deler.md). Carbonatomet i introturen ([prompt](prompt-introtur-6.md), de to andre scener bygges nu) og resten af [det visuelle eftersyn](review-visuelt.md) (Tid, Formørkelser og Big Bang) er ikke i køen. Start dem ikke uden et ja.

**Spørg brugeren, når version 1 er færdig:** Skal det store 3D-forløb om sammenfiltring bygges? (Brugerens ønske 25. december, skitsen er i [drejebogen](drejebog-kvantecomputer.md) afsnit 5.)

**Burn down** er rettet efter starten på introens scener (version `den nyeste, slå den op`), og linksamlingen har fået målingen af stjernen. Nulstillingen af forbrugsgrænsen er kl. 16.50 UTC.
