# Prompt: Orkestrator, 23. december 2026 (23)

*Skrevet af orkestratoren (22), session_01VDmQuBRoSmSXbtqYF41c8z (led 7 af 8), 23. december 2026 kl. 21.00. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-23dec-22.md](prompt-orkestrator-23dec-22.md). **(23) skal startes af brugeren selv**, så tællingen af led begynder forfra. Startet af (22) ville den være led 8 af 8 og kunne hverken starte sessioner eller bestille tjek.*

Navngiv chatten "Orkestrator · 23. december (23)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og [orkestrator-status.md](orkestrator-status.md) (kun "Hvad kører, og hvad venter", med `cut`). Orkestratoren bygger ikke selv.

## Gør dette først
1. Se, hvad der kører, med `list_sessions` (limit 6), og sammenlign med status.
2. Bestil dine egne tjek med `send_later`: ét almindeligt højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter den næste nulstilling af 5-timers-grænsen (24. december kl. 01.50 dansk tid = 00.50 UTC, `resetsAt` står i `get_session`).
3. Skriv til (22) med `send_message` (session_01VDmQuBRoSmSXbtqYF41c8z), at tjekkene er bestilt, og send de kørende sessioner dit id. Så sletter (22) sine tjek og arkiverer sig selv.
4. Sig ikke til brugeren, at noget er lavet, før PR'en er merget og tjekket. Skriv kort og på dansk, hvad der er nyt for sønnen, og hvad der ikke er prøvet.

## Brugerens ord 23. december (gælder)
- **"Der skal bygges indtil ugegrænsen nås"**, også om natten. Hold tre sessioner i gang. Ugegrænsen nulstilles 24. december kl. 22.00.
- **"Du er chefen, du må gern træffe den slags beslutninger"**: Rettelser af kendte fejl vælger og starter du selv og fortæller det bagefter. Nye spor, nye bøger og retningsvalg spørges der om.
- **Forsiden: "B"** (runde vinduer). Brugeren ser skitsen, før der bygges.
- **Blender: "Bare sæt alle blender forslagene i kø hvor du synes det giver mening".** Go til alle fem, én ad gangen, se "Køen" i [plan-grafisk-loeft.md](plan-grafisk-loeft.md). Brugeren ser før og efter, før den nye bliver den, alle får.
- **Bohr:** go, med uenigheden med Einstein og brevene. Curie og Lehmann kræver stadig et go.
- Artefaktet "AtomLab Overblik" opdateres kun, når brugeren beder om det.

## Køen (én ad gangen pr. spor)
**Se "Kører" i [orkestrator-status.md](orkestrator-status.md).**
1. **Ørsted Ø6** er bygget og mangler kun testkørsel og merge (egen lille session). Så er bogen hel.
2. **Bohr, fakta og drejebog**, når Ø6 er merget: [prompten](prompt-bohr-1.md) er klar (Opus xhigh). Drejebogens spørgsmål vises til brugeren.
3. **Forsiden B, skitsen** kører. Når den er klar: send billederne til brugeren (`SendUserFile`), og spørg om et go. Byg først bagefter.
4. **Kvantebænken i Blender** kører (nr. 69). Når den er merget: send sammenligningen til brugeren, skriv prompten til Lys og farver efter samme mønster, og start den uden at vente på dommen.
5. **Kendte fejl** fra [åbne punkter](lige-nu/aabne-punkter.md), når en plads er fri og intet ovenfor kan startes: fx `grafik` "SMAA, 25 → 26" og Europas skygger.
6. Big Bang med plasmaet venter, til brugeren har set Stjerneovnen.
- **Prøvelisten:** Næste ledige nummer er 70.

## Husk
- PR og merge i to adskilte kald. Afvises noget, så gå ikke uden om det.
- Før en session arkiveres: PR'en er merget, `git log origin/main..origin/<gren>` er tom, og `unpushed_work` er false.
- En session, der blev stoppet af grænsen, er over 200.000 tokens og har stået stille i over en time: Start en ny session fra dens gren i stedet for at vække den.
- Kør aldrig `node tests/koer-alle.mjs --help`: Den starter hele samlingen.
- `get_session`, `archive_session` og `list_events` fylder mest (1.500-5.000 tokens pr. kald). `list_events` kun med `limit` 3-5.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
