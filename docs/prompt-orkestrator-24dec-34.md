# Prompt: Orkestrator, 24. december 2026 (34)

*Skrevet af orkestrator (33), session_01VDmQuBoCoUWM4gyZAvjfYb (led 2 af 8), 24. december 2026 kl. ca. 18.20 dansk tid. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-24dec-33.md](prompt-orkestrator-24dec-33.md).*

Navngiv chatten "Orkestrator · 24. december (34)". Læs [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-4 og 6 og linjerne "Kører" og "Først i køen" i [orkestrator-status.md](orkestrator-status.md) (med `grep` og `cut`). Orkestratoren bygger ikke selv.

## Gør dette først
1. `list_sessions` (limit 6) og `git log origin/main --oneline -12`, og sammenlign med listerne her. Status kan være nyere end denne fil.
2. Bestil dine tjek med `send_later`: ét højst 50 minutter frem, **ét kl. 20.51 UTC** (se "De 10 minutter") og to sikkerhedstjek kl. 21.05 og 21.35 UTC. Fem-timers-grænsen nulstilles kl. 20.50 UTC og **ugegrænsen kl. 21.00 UTC**.
3. Skriv til (33), at tjekkene er bestilt, og send de kørende sessioner dit id. Så sletter (33) sine tjek og arkiverer sig selv.
4. Spar på din egen plads: `get_session` og `archive_session` svarer med flere tusind tegn, og `list_events` med mange flere (brug `limit` 3).

## Brugerens ord (gælder, og skal med i prompten til den næste)
- **24. december kl. ca. 13.36:** "Ilds bord til alle" (også på tabletten). **Kl. ca. 14.02:** "Go" til, at Curies bog hedder "Stenen, der strålede for meget". De fire andre valg i [drejebogen](drejebog-curie.md) afsnit 16 følger anbefalingen, til brugeren siger andet.
- **Introturen, 24. december:** "Hvis jeg gerne vil vise atomlab til min familie og måske generelt lave en intro-rundtur der viser noget fra alle dele af atomlab. Gerne de mest imponerende steder." "Den skal på sigt kunne fungere som en trailer eller teaser for alle nye. Men det er ok at den første udgave er lavet til mig og min familie. Er der nogle steder der skal løftes med blender, så gør vi det." "Ja, start drejebogen med 'Du er lavet af stjerner'".
- **23. december, om natten:** "Jeg regner med at du kører hele natten og træffer eventuelle blokerende beslutninger. Giv også denne besked til efterfølgende orkestratorer." Grænserne står i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2.
- **"Der skal bygges indtil ugegrænsen nås".** Hold tre sessioner i gang. Ugegrænsen nulstilles 24. december kl. 22.00 dansk tid. Den stod på `allowed_warning` fra kl. ca. 14.17, så sessionerne skal pushe tit.
- **Ny 3D:** "Fra nu af skal al nu 3d vurderes om det med fordel kunne laves i blender. Du vurderer." ([listen](erfaringer/blender.md)).
- **Curie:** "Ja, og byg den også" (hele bogen, uden at vente på prøven).
- **Artefaktet "AtomLab Overblik"** opdateres kun, når brugeren beder om det, og er opdateret til og med #968. Det er offentligt, så skriv intet privat i det.
- **Spørgsmål:** ét ad gangen med anbefalingen først, med `WrapUp` og knapper.

- **24. december kl. ca. 18.00:** "Når 5-timersgrænsen nulstilles kl 21.50 er der 10 min til ugegrænsen nulstilles. Jeg vil helst nå at bruge så meget som muligt de 10 minutter." og "Læg en plan så vi når mest muligt de 10 minutter."

## De 10 minutter kl. 21.50-22.00 dansk tid (plan fra (33), brugeren har IKKE sagt go endnu)
- **Tallene kl. 18.04** (brugerens skærmbillede): fem-timers-grænsen 31 %, ugegrænsen 84 %. Brugeren regner med 8-10 % tilbage af ugen kl. 21.50. Groft skøn: 3 sessioner bruger 1-1,5 % af ugen på 10 minutter, 6 ca. 2,5 %, 10 ca. 4-5 %.
- **Før kl. ca. 21 dansk tid:** Er der sagt go, så skriv de syv prompter, og merge dem, så intet skal skrives kl. 21.51. Fem-timers-grænsen ventes ramt ca. kl. 21.
- **Kl. 21.51:** Sæt byggesessionerne i gang først (store, der har stået stille i over en time: ny session fra grenen). Start så de syv ekstra på én gang.
- **De syv** læser og skriver kun, uden tests, i hver sin fil: Millers glasopstilling (kildetjek og drejebog), hylden med bøger i Blender (plan og prompt) og eftersyn og faktatjek af Curie, Bohr, Ørsted, Newton og Galilei (kun en liste over fund, ingen rettelser).
- **Fra kl. 22.00:** De syv gør deres afsnit færdigt, pusher og stopper, så der er plads til nattens byggeri i den nye fem-timers-grænse (til ca. kl. 02.50).
- **Uden et go gælder reglen:** højst tre sessioner. Brugeren er spurgt i (33)'s chat: "ti sessioner" eller "kun seks".

## Kører (kl. ca. 18.20)
- **Videnskabsfolkene · Curie C3** (stenen og laboratoriet, høj): session_01VDmQu8fGE4swMhHqVLg7WN, gren `claude/curie-c3`.
- **Solsystemet · Stenene fra Blender på Mars** (først én sten, xhigh): session_01VDmQuAvfEuBRGtiJRB7c1B, gren `claude/mars-jord-sten`. Kan forskellen ikke ses, spørger den, før den laver flere.
- **Småting · Slør og fire tests** (høj): session_01VDmQu9TbHgHteCfeBFWXp6, gren `claude/smaating-sloer-tests`. Alt er lavet og pushet, den venter på 88 tests og merger så selv.
- **Merget af (33):** Curie C2 (#1006, billedet er vist, nr. 85) og Gale (#1007, nr. 84).

## Køen (højst tre sessioner, én pr. spor, én Blender-model ad gangen)
1. **Curie C4** og de næste trin (C4-C8), når det forrige er merget (prompten ligger i `docs/prompt-curie-5.md`, når C3 er færdig).
2. **Resten af stenene på Mars**, hvis den første sten er god.
3. **Introturens byggetrin 2** ([prompten](prompt-introtur-3.md), Opus, xhigh, gren `claude/introtur-2`): først når familien har set den korte udgave (nr. 82).
4. **Hylden med bøger i Blender** (prompt mangler) og **Millers glasopstilling** (Blender, kræver kildetjek og en kort drejebog først).
5. **Småting og kendte fejl** fra [åbne punkter](lige-nu/aabne-punkter.md), bl.a. Einsteins ligning ("Se det igen"), der fejlede én gang under belastning, og HUYGENS på hylden, der er klippet en anelse på 568 px.
- **Prøvelisten:** Næste ledige nummer er 86 (tjek på main). Nr. 83 og 84 (Jezero og Gale) prøves bedst sammen.

## Spørgsmål til brugeren (må ikke besvares af orkestratoren)
1. **De 10 minutter:** ti sessioner eller seks (se ovenfor).
2. **To lukkede domæner** (haster ikke): `nbarchive.ku.dk` og `www.marxists.org`.
3. **Lehmanns bog** kræver et go.

## Husk
- PR og merge i to adskilte kald, og vent et par sekunder efter et push (ellers svarer GitHub 405). Afvises noget, så gå ikke uden om det.
- Før en session arkiveres: PR'en er merget (eller grenen er pushet til en næste session), og `unpushed_work` er false. Grenen `claude/forsiden-b-skitse` merges ikke, og `claude/aarstider-danmark-1` og `claude/ild-blender` må ikke slettes.
- En session over 200.000 tokens, der har stået stille i over en time: ny session fra dens gren.
- Kør aldrig `node tests/koer-alle.mjs --help`: Den starter hele samlingen.
- Klokkeslæt til brugeren er dansk tid (UTC+1).
