# Prompt: Orkestrator (40)

**Afløst af [prompten til (41)](prompt-orkestrator-25dec-41.md), som er den nyeste.**

*Forberedt af orkestrator (39), session_01VDmQuBea8uYePQkj8n9AvN (startet af brugeren, led 1 af 8), 25. december 2026 kl. ca. 09.45 dansk tid. **Model: Opus. Effort: medium.** Startes af (39) ved ca. 250.000 tokens. Den næste er led 2 af 8.*

Navngiv chatten "Orkestrator (40)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4, 6 og 7 og denne fil. Kun ved behov: "Morgenlisten" og "Nyt siden (39) begyndte" i [prompten til (39)](prompt-orkestrator-24dec-39.md).

**Ved overtagelsen:** Bestil dine egne tjek (højst 50 minutter frem, og sikkerhedstjek 5 og 35 minutter efter `resetsAt`), send de kørende sessioner dit id, og bed så (39) slette sine. Højst tre sessioner ad gangen.

## Brugerens svar 25. december
- **Sammenstødet: Glasset**, til begge sammenstød.
- **Docken: grad 1**, dæmpede farver.
- **Introturens tekster:** ja til skitsen med tre skrifter og et lille skilt til hver scene, og ønsket om et review af de sætninger, der allerede fortæller historien.
- **Brugeren vil have ét spørgsmål ad gangen,** med en anbefaling.

## Kører
- **Lyden:** "Forløb · Introturen: lyde og musik 4", session_01VDmQuAok2Pixak7q23zRfY, `claude/introtur-lyd`. Bygger Glasset ind, tjekker Tjajkovskijs licens og laver en prøve af hele turen med lyd. **Go til merge fra brugeren** ("Ja, merge lyden når testene er bestået"), som den er: styrken og de svage lyde i de stille scener bliver. Når den er merget: arkivér sessionen, og start byggeriet af skilte og skrift med det samme (punkt 3 nedenfor). Stadig ubesvaret: en lydknap, mens turen kører (anbefalet ja, ikke bygget).
- **Docken:** "Menuen · Stillere dock, trin 2", session_01VDmQu7woNeNP74wFGNDvb3, `claude/dock-stille`. Merger selv.
- **Teksterne er færdige som skitse** (`claude/introtur-tekster`, sessionen er arkiveret): skilte, tre skrifter og reviewet af historien på https://claude.ai/artifact/JVTCQJA3J7jwhyCjnyBC4F. Forslagene står i `docs/prompt-introtur-tekster.md` på grenen (afsnit 3).

- **Cellen:** "Molekyler · Liv: den nye celle", session_01VDmQu9v9TMfP8G7M2ScLuF, `claude/liv-review`. Stopper før merge.

**Blender i introturen** (brugeren spurgte 25. december: "Er der andet der anvendes i Introen som skal have en tur i blenderen?"). (39)'s svar: Nej, ikke lige nu. Stearinlyset har bordet fra Blender. Hylden er den eneste anden kandidat ([drejebog-introtur.md](drejebog-introtur.md)), men brugeren kalder den introturens flotteste del, så den røres ikke uden et ja. Resten er shadere og data. Når cellen er godkendt, kan den måske blive en ny scene før DNA'et (kun en idé, spørg først).

## Spørgsmål til brugeren, ét ad gangen
**Besvaret 25. december:** nr. 4, "ja, hylden må få introturens bøger". [Prompten](prompt-hylden-opdagelser.md) er klar og startes på den første frie plads, der ikke skal bruges til introturens skilte. **Det næste spørgsmål er nr. 5.**
1. **Besvaret: cellen i Liv.** "Ja, byg cellen og væsken ind i Liv" (PR 1 og PR 2). PR 1 kører i "Molekyler · Liv: den nye celle" (`claude/liv-review`, Opus, xhigh) og **stopper før merge**, til brugeren har målt farten på Tab A11. Åbnet celle, farverne og detaljerne er valgt af orkestratoren efter reviewet, kan ændres. PR 2 (væsken) bagefter i sin egen session, `docs/prompt-liv-vaeske.md`.
2. **Besvaret: introturens skrift og tekster.** "Brug skrift c, byg de nye skilte og alle ændringerne": C, Cormorant Garamond, skiltene og alle ændringerne.
3. **Go til byggeriet:** [prompt-introtur-tekster.md](arkiv/prompt-introtur-tekster.md) (valgene står i den) i en ny session (Opus, high), så snart lyden er merget. Ingen nye spørgsmål først.
4. **Besvaret: hylden i Opdagelserne.** Ja, den må få introturens bøger ([prompten](prompt-hylden-opdagelser.md)).
5. **Drejebogen om kvantecomputeren og kryptering** (kun dokumenter): Må den komme i køen?
6. **Einsteins kernesætning,** anbefalet: "På de næste sider kan du læse de tre ligninger, som han selv skrev dem."
7. **GPS,** anbefalet A: "Uden rettelse ville GPS måle afstanden til satellitterne ca. 10 km forkert efter en dag." Også i `rumtid.js` og Ordbogen ([eftersynet](eftersyn-boeger/einstein.md), fund 1).

**Brugeren skal måle:** hylden på Iris Xe (nr. 87 i [Ikke afprøvet](ikke-afproevet.md)) og cellen på Tab A11.
