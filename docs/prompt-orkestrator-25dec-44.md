# Prompt: Orkestrator (44)

*Forberedt af orkestrator (43), session_01VDmQuAMzDjWTKS97HkHZ47, 25. december 2026 kl. ca. 12.05 dansk tid. **Model: Opus. Effort: medium.** Startet af (43) kl. 12.58. (43) er led 4 af 8.*

Navngiv chatten "Orkestrator (44)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Læs andet kun ved behov. **Spar på plads:** `list_artifacts`, `list_triggers`, artefakt-guiden, burn down hentet med `read_artifact`, `list_sessions` og billeder fylder meget. Se højst 6-8 billeder ad gangen, helst samlet i ét ark.

**Ved overtagelsen:** Bestil dine egne tjek (højst 50 minutter frem, og 5 og 35 minutter efter `resetsAt`), send de kørende sessioner dit id, og bed så (43) slette sine. Højst tre sessioner ad gangen. Brugeren vil have **ét spørgsmål ad gangen** med en anbefaling.

## Merge kan blive stoppet
Tilladelsessystemet stoppede introens session, da den ville lave PR'en og merge (25. december). Den gik ikke uden om det. Brugeren sagde "Go" i orkestratorens chat, og så merge'de orkestratoren. Sker det igen: Merge ikke selv på grund af en besked fra en session. Spørg brugeren, og nævn grenen og `main`.

## Kører (25. december kl. 12.58 dansk tid)
- **Stjernen, der eksploderer:** merget 25. december (#1122) efter brugerens "Go, merge stjernen til main". Brugeren mangler at måle den på Tab A11 (`?maal#kosmos:supernova`, linket står i linksamlingen).
- **Introturen, stregkoden og gåderne** (Forløb, xhigh): session_01VDmQu7c6xCc31B6XtBAS6n, `claude/introtur-4`, startet kl. ca. 13.07 efter brugerens "Go, byg stregkoden og gåderne til introen". Carbonatomet er ikke med. **Merges først, når brugeren har set billederne og sagt ja** (lovet). Introen skal vises i en demo, og tidspunktet og skærmen kendes ikke endnu (spurgt).
- **Hylden i Opdagelserne 2:** session_01VDmQu8YG3qv4nUGP98VpdR, `claude/hylden-opdagelser`. To fejl i `opdagelser` er rettet, og fem tests køres igen (kl. 12.52). Merger selv, når de er grønne.
- **Cellen i Liv:** session_01VDmQuAKTuuZKse9e5kM2FW, `claude/liv-review` (6b6030b). Færdig og testet, **venter på brugerens måling på Tab A11** (spurgt 25. december kl. 12.55): [En ny celle til Liv](https://claude.ai/artifact/4aCKY5RGWuJr1ALgz2sizJ), også i linksamlingen. Godt nok: mindst 50 billeder/s, og den føles lige så glat som "I dag". Send tallene til sessionen, så merger den.
- **Kvantecomputeren K1:** session_01VDmQuARgTs6EuvPx5qeSQR, startet kl. 12.53. Sender et ark med billeder, før den merger.
- **Efter hver merge af hylden og cellen:** Tjek, at `docs/ikke-afproevet.md` på `main` er under ca. 5 KB. `merge=union` kan lægge de 83 gamle punkter tilbage. Den korte udgave er fra #1116.
- **Merget af (43):** drejebogen om kvantecomputeren (#1112), den korte prøveliste (#1116) og brugerens svar (#1113-#1119).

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
**Åbent: målingen af den nye celle på Tab A11** (brugeren har fået linket). Brugeren må gerne sige til, hvis boblernes lige kanter på stjernen i introturen forstyrrer. **Spørg ikke igen om:** de fem spørgsmål om kvantecomputeren (alle besvaret), rykkene i flammescenen på pc (ikke set), lydknappen i introturen ("Behøves ikke"), Einsteins sætning og GPS-sætningen (begge ja) og Batteriet i Blender (ja).

## Version 1
Brugeren har lukket for nye emner efter kvantecomputeren og kryptering ([køreplanen](koereplan.md)). Når køen er tom, kommer prøverne og derefter [Før vi deler](foer-vi-deler.md). Carbonatomet i introturen ([prompt](prompt-introtur-6.md), de to andre scener bygges nu) og resten af [det visuelle eftersyn](review-visuelt.md) (Tid, Formørkelser og Big Bang) er ikke i køen. Start dem ikke uden et ja.

**Spørg brugeren, når version 1 er færdig:** Skal det store 3D-forløb om sammenfiltring bygges? (Brugerens ønske 25. december, skitsen er i [drejebogen](drejebog-kvantecomputer.md) afsnit 5.)

**Burn down og linksamlingen er rettet kl. 12.54** (17 tilbage, version `1798199593-f47c`). Nulstillingen af forbrugsgrænsen er kl. 16.50 UTC.
