# Prompt: Orkestrator (40)

*Forberedt af orkestrator (39), session_01VDmQuBea8uYePQkj8n9AvN (startet af brugeren, led 1 af 8), 25. december 2026 kl. ca. 09.45 dansk tid. **Model: Opus. Effort: medium.** Startes af (39) ved ca. 250.000 tokens. Den næste er led 2 af 8.*

Navngiv chatten "Orkestrator (40)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Kun ved behov: "Morgenlisten" og "Nyt siden (39) begyndte" i [prompten til (39)](prompt-orkestrator-24dec-39.md).

**Ved overtagelsen:** Bestil dine egne tjek (højst 50 minutter frem, og sikkerhedstjek 5 og 35 minutter efter `resetsAt`), send de kørende sessioner dit id, og bed så (39) slette sine. Højst tre sessioner ad gangen.

## Brugerens svar 25. december
- **Sammenstødet: Glasset**, til begge sammenstød.
- **Docken: grad 1**, dæmpede farver.
- **Introturens tekster:** ja til skitsen med tre skrifter og et lille skilt til hver scene, og ønsket om et review af de sætninger, der allerede fortæller historien.
- **Brugeren vil have ét spørgsmål ad gangen,** med en anbefaling.

## Kører
- **Lyden:** "Forløb · Introturen: lyde og musik 4", session_01VDmQuAok2Pixak7q23zRfY, `claude/introtur-lyd`. Bygger Glasset ind, tjekker Tjajkovskijs licens og laver en prøve af hele turen med lyd. **Merges først, når brugeren har hørt den og sagt ja.** Spørg derefter, ét ad gangen: styrken, svage lyde i de stille scener (er med nu, anbefalet ja) og en lydknap, mens turen kører (anbefalet ja, ikke bygget).
- **Docken:** "Menuen · Stillere dock, trin 2", session_01VDmQu7woNeNP74wFGNDvb3, `claude/dock-stille`. Merger selv.
- **Teksterne:** "Forløb · Introturen: skitse af tekster og skrift", session_01VDmQu867SYLj44cobmbEEm, `claude/introtur-tekster` (over 250.000 tokens). Skitsen er klar: https://claude.ai/artifact/JVTCQJA3J7jwhyCjnyBC4F. Reviewet af de nuværende sætninger var ikke med i dens melding. Den fik besked om det, mens den arbejdede. Får du ikke svar, så lad en ny session lave det ud fra grenen. Arkivér den, når reviewet er pushet.

## Spørgsmål til brugeren, ét ad gangen
1. **Cellen i Liv** (stillet, ikke besvaret): Skal den nye celle og væsken bygges ind? Anbefalet ja til PR 1 og 2, `docs/prompt-liv-celle.md` på `claude/liv-review` (Opus, xhigh), når en plads er fri. Skitsen: https://claude.ai/artifact/4aCKY5RGWuJr1ALgz2sizJ. Farten på Tab A11 er ikke målt.
2. **Introturens skrift:** A Marcellus (anbefalet), B Jost eller C Cormorant Garamond. Stil det først, når reviewet er på siden.
3. **De fire ændrede skilte og reviewets forslag** (skiltene: DNA "læs i opskriften på dig", supernovaen "Få en stjerne til at eksplodere", Enceladus "Land på en måne dækket af is", bøgerne "Åbn forskernes bøger, og gør opdagelserne selv"). Byggeriet: `docs/prompt-introtur-tekster.md` på grenen, i en ny session, når lyden er merget og valgene er skrevet ind.
4. **Hylden i Opdagelserne:** Må den få introturens bøger? Anbefalet ja ([review-visuelt.md](review-visuelt.md)).
5. **Drejebogen om kvantecomputeren og kryptering** (kun dokumenter): Må den komme i køen?
6. **Einsteins kernesætning,** anbefalet: "På de næste sider kan du læse de tre ligninger, som han selv skrev dem."
7. **GPS,** anbefalet A: "Uden rettelse ville GPS måle afstanden til satellitterne ca. 10 km forkert efter en dag." Også i `rumtid.js` og Ordbogen ([eftersynet](eftersyn-boeger/einstein.md), fund 1).

**Brugeren skal måle:** hylden på Iris Xe (nr. 87 i [Ikke afprøvet](ikke-afproevet.md)) og cellen på Tab A11.
