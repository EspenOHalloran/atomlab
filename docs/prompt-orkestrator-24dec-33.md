# Prompt: Orkestrator, 24. december 2026 (33)

*Skrevet af orkestrator (32), session_01VDmQu9DJogxzDLM14dKfcb (led 1 af 8), 24. december 2026 kl. ca. 14.40 dansk tid, rettet kl. ca. 16.55. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-24dec-32.md](prompt-orkestrator-24dec-32.md).*

Navngiv chatten "Orkestrator · 24. december (33)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og linjerne "Kører" og "Først i køen" i [orkestrator-status.md](orkestrator-status.md) (med `grep` og `cut`). Orkestratoren bygger ikke selv.

## Gør dette først
1. `list_sessions` (limit 6) og `git log origin/main --oneline -12`, og sammenlign med listerne her. Status kan være nyere end denne fil.
2. Bestil dine tjek med `send_later`: ét højst 50 minutter frem og to sikkerhedstjek 5 og 35 minutter efter den næste nulstilling (`rate_limit_info.resetsAt`). Fem-timers-grænsen nulstilles kl. 15.50 UTC og **ugegrænsen kl. 21.00 UTC**. Bestil to efter hver, som ikke er passeret.
3. Skriv til (32), at tjekkene er bestilt, og send de kørende sessioner dit id. Så sletter (32) sine tjek og arkiverer sig selv.
4. Spar på din egen plads: `get_session` og `archive_session` svarer med flere tusind tegn, så brug dem kun, når det er nødvendigt.

## Brugerens ord (gælder, og skal med i prompten til den næste)
- **24. december kl. ca. 13.36:** "Ilds bord til alle" (også på tabletten). **Kl. ca. 14.02:** "Go" til, at Curies bog hedder "Stenen, der strålede for meget". De fire andre valg i [drejebogen](drejebog-curie.md) afsnit 16 følger anbefalingen, til brugeren siger andet.
- **Introturen, 24. december:** "Hvis jeg gerne vil vise atomlab til min familie og måske generelt lave en intro-rundtur der viser noget fra alle dele af atomlab. Gerne de mest imponerende steder." "Den skal på sigt kunne fungere som en trailer eller teaser for alle nye. Men det er ok at den første udgave er lavet til mig og min familie. Er der nogle steder der skal løftes med blender, så gør vi det." "Ja, start drejebogen med 'Du er lavet af stjerner'".
- **23. december, om natten:** "Jeg regner med at du kører hele natten og træffer eventuelle blokerende beslutninger. Giv også denne besked til efterfølgende orkestratorer." Grænserne står i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2.
- **"Der skal bygges indtil ugegrænsen nås".** Hold tre sessioner i gang. Ugegrænsen nulstilles 24. december kl. 22.00 dansk tid. Den stod på `allowed_warning` fra kl. ca. 14.17, så sessionerne skal pushe tit.
- **Ny 3D:** "Fra nu af skal al nu 3d vurderes om det med fordel kunne laves i blender. Du vurderer." ([listen](erfaringer/blender.md)).
- **Curie:** "Ja, og byg den også" (hele bogen, uden at vente på prøven).
- **Artefaktet "AtomLab Overblik"** opdateres kun, når brugeren beder om det, og er opdateret til og med #968. Det er offentligt, så skriv intet privat i det.
- **Spørgsmål:** ét ad gangen med anbefalingen først, med `WrapUp` og knapper.

## Kører (kl. ca. 16.55)
Fem-timers-grænsen stoppede alle tre sessioner kl. ca. 15.02. Alle var over 200.000 tokens og stod stille i over en time, så de fortsættes i **nye sessioner fra deres grene**:
- **Solsystemet · Jorden tæt på Mars, Gale:** alt er pushet på `claude/mars-jord-gale` (e8403b9f). (32) starter den nye session og giver den dit id. Se den med `list_sessions`. Den gamle er session_01VDmQuBm8nTbnTptjQ8RAHi.
- **Videnskabsfolkene · Curie C2:** session_01VDmQuBRJvMidBJa5cgQHsz er bedt om kun at pushe til `claude/curie-c2`, skrive status øverst i [prompt-curie-3.md](prompt-curie-3.md) på grenen og melde "pushet". **Start så den nye** (Opus, xhigh) fra grenen, og arkivér den gamle.
- **Småting · Slutkortets slør og fire ustabile tests:** session_01VDmQuBUZsusrWsCHdDECvn er bedt om det samme på `claude/smaating-sloer-tests` (status i `docs/prompt-smaating-sloer-tests.md` på grenen). **Start så den nye** (Opus, high) fra grenen, og arkivér den gamle.
- **Merget af (32):** Bohr B8 (#996, bogen er hel), Curies fakta og drejebog (#998 og #999), Jezero (#1000, billedet er vist, nr. 83), Blender-modeller på et langsomt net (#1001), Curie C1 (#1003) og Ilds bord til alle (#1004, ude og fortalt til brugeren kl. ca. 14.53, farten på Tab A11 er ikke målt).

## Køen (højst tre sessioner, én pr. spor, én Blender-model ad gangen)
1. **Curie C3** og de næste trin (C3-C8), når det forrige er merget.
2. **Stenene fra Blender på Mars** ("Prompt til del 2" i [prompt-mars-jord.md](prompt-mars-jord.md), xhigh), når Gale er merget: Lav først én sten, og se, om forskellen kan ses.
3. **Introturens byggetrin 2** ([prompten](prompt-introtur-3.md), Opus, xhigh, gren `claude/introtur-2`): først når familien har set den korte udgave (nr. 82), for det, de siger om tempo, ventetid og tekst, gælder også de nye scener.
4. **Hylden med bøger i Blender** (prompt mangler) og **Millers glasopstilling** (Blender, kræver kildetjek og en kort drejebog først).
5. **Småting og kendte fejl** fra [åbne punkter](lige-nu/aabne-punkter.md). På telefoner på 568 px er navnet HUYGENS på hylden klippet en anelse (set i Curie C1).
- **Prøvelisten:** Næste ledige nummer er 84 (tjek på main).

## Spørgsmål til brugeren (må ikke besvares af orkestratoren)
1. **To lukkede domæner** (haster ikke): `nbarchive.ku.dk` og `www.marxists.org`.
2. **Lehmanns bog** kræver et go.

## Husk
- PR og merge i to adskilte kald, og vent et par sekunder efter et push (ellers svarer GitHub 405). Afvises noget, så gå ikke uden om det.
- Før en session arkiveres: PR'en er merget (eller grenen er pushet til en næste session), og `unpushed_work` er false. Grenen `claude/forsiden-b-skitse` merges ikke, og `claude/aarstider-danmark-1` og `claude/ild-blender` må ikke slettes.
- En session over 200.000 tokens, der har stået stille i over en time: ny session fra dens gren.
- Kør aldrig `node tests/koer-alle.mjs --help`: Den starter hele samlingen.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
