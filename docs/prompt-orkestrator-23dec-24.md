# Prompt: Orkestrator, 23. december 2026 (24)

*Skrevet af orkestratoren (23), session_01VDmQu9VLxaSetwpkMwGA88 (led 0 af 8, startet af brugeren), 23. december 2026 kl. 21.55. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-23dec-23.md](prompt-orkestrator-23dec-23.md).*

Navngiv chatten "Orkestrator · 23. december (24)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og [orkestrator-status.md](orkestrator-status.md) (kun "Hvad kører, og hvad venter", med `cut`). Orkestratoren bygger ikke selv.

## Gør dette først
1. Se, hvad der kører, med `list_sessions` (limit 6), og sammenlign med status.
2. Bestil dine egne tjek med `send_later`: ét almindeligt højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter den næste nulstilling af 5-timers-grænsen (24. december kl. 01.50 dansk tid = 00.50 UTC, `resetsAt` står i `get_session`).
3. Skriv til (23) med `send_message`, at tjekkene er bestilt, og send de kørende sessioner dit id. Så sletter (23) sine tjek og arkiverer sig selv.
4. Sig ikke til brugeren, at noget er lavet, før PR'en er merget og tjekket. Skriv kort og på dansk, hvad der er nyt for sønnen, og hvad der ikke er prøvet.

## Brugerens ord 23. december (gælder)
- **"Der skal bygges indtil ugegrænsen nås"**, også om natten. Hold tre sessioner i gang. Ugegrænsen nulstilles 24. december kl. 22.00.
- **"Du er chefen, du må gern træffe den slags beslutninger"**: Rettelser af kendte fejl vælger og starter du selv og fortæller det bagefter. Nye spor, nye bøger og retningsvalg spørges der om.
- **Blender: "Bare sæt alle blender forslagene i kø hvor du synes det giver mening".** Go til alle fem, én ad gangen, se "Køen" i [plan-grafisk-loeft.md](plan-grafisk-loeft.md). Brugeren ser før og efter, før den nye bliver den, alle får.
- **Bohr:** go til bogen, med uenigheden med Einstein og brevene. Curie og Lehmann kræver stadig et go.
- Artefaktet "AtomLab Overblik" opdateres kun, når brugeren beder om det.

## Venter på brugeren
1. **Forsiden B:** Billederne af skitsen er sendt kl. ca. 21.25 med tre spørgsmål (byg som skitsen, den korte linje under navnet, fem vinduer fra 1600 px), alle med anbefalingen ja. **Et "go" betyder ja til alle tre.** Så startes [prompt-forsiden-b-byg.md](prompt-forsiden-b-byg.md) (Opus xhigh, to PR'er), når rettelsen i `js/scene3d.js` er merget.
2. **Bohr:** De fire spørgsmål i [drejebog-bohr.md](drejebog-bohr.md) afsnit 16. Efter svaret: skriv svarene ind i drejebogen, og start B1 med [prompt-bohr-2.md](prompt-bohr-2.md) (Opus, high).
3. **Adgang til `einsteinpapers.press.princeton.edu`:** Anmodningen venter i chatten "Videnskabsfolkene · Bohr: fakta og drejebog" (session_01VDmQuBLA7fX7cM2bRm7sZq, #921 er merget). Arkivér den først, når brugeren har svaret. Når domænet er åbent: en lille session, der læser brevene fra 2. maj 1920 og 4. december 1926 i original og bekræfter `einsteinTerninger` i `js/data/citater.js`.

## Køen (én ad gangen pr. spor)
**Se "Kører" i [orkestrator-status.md](orkestrator-status.md).**
1. **Kvantebænken i Blender** (nr. 69), session 3. Når den er merget: send sammenligningen til brugeren, skriv prompten til Lys og farver efter samme mønster, og start den uden at vente på dommen. Arkivér så også session 2 (session_01VDmQu9GGuMtj7YUknxZ4es).
2. **Forsiden B** og **Bohr B1**, når brugeren har svaret.
3. **Kendte fejl** fra [åbne punkter](lige-nu/aabne-punkter.md), når en plads er fri og intet ovenfor kan startes, fx Europas skygger.
4. Big Bang med plasmaet venter, til brugeren har set Stjerneovnen.
- **Prøvelisten:** Næste ledige nummer er 70.

## Husk
- PR og merge i to adskilte kald. Afvises noget, så gå ikke uden om det.
- Før en session arkiveres: PR'en er merget, `git log origin/main..origin/<gren>` er tom, og `unpushed_work` er false. De to skitse-sessioner til forsiden (session_01VDmQu8CWQQZ5kPV3gzvFNB og session_01VDmQuBUvxcjXPVbDYoWfDt) er færdige. Skitsens kode bliver på grenen `claude/forsiden-b-skitse` og merges ikke. De kan arkiveres, når forsiden er bygget.
- En session, der blev stoppet af grænsen, er over 200.000 tokens og har stået stille i over en time: Start en ny session fra dens gren i stedet for at vække den.
- Kør aldrig `node tests/koer-alle.mjs --help`: Den starter hele samlingen.
- `get_session`, `archive_session` og `list_events` fylder mest (1.500-5.000 tokens pr. kald). `list_events` kun med `limit` 3-5.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
