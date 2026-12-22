# Prompt: Orkestrator, resten af natten til 22. december 2026

*Skrevet af orkestratoren session_01VDmQuB2vHXDTnYtCtx9yr1 ved ca. 205.000 tokens. **Model: Opus. Effort: medium.** Afløser [prompt-orkestrator-21dec-nat.md](prompt-orkestrator-21dec-nat.md). Orkestratoren bygger ikke selv.*

Navngiv chatten "Orkestrator · 22. december". Læs [orkestrator-status.md](orkestrator-status.md) og [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 2-7. Et hook siger til ved 200.000 og 250.000 tokens (set virke). Bestil det første tjek med det samme (højst 50 minutter frem). **Bestil også de to sikkerhedstjek efter nulstillingen** ([prompt-orkestrator.md](prompt-orkestrator.md) afsnit 3). `children: true` viser kun dine egne sessioner, så brug id'erne.

## Status 22. december kl. 06.10 (dansk tid, UTC+1)
- **Merget i nat:** A3b "Vesta" (#743). HED-fotoet mangler (Commons svarede 429), og ydelsen er ikke målt på et rigtigt grafikkort.
- **Forbrugsgrænsen** stoppede Ceres kl. 00.26 og Europas skygger kl. 00.36, og intet kørte før kl. 06.05.
- **Ceres (A3c):** ikke merget, gren `claude/asteroider-a3c`. Del 1 (flyvningen, kloden, pletterne, stederne) er lavet, og siderne er i gang. session_01VDmQuA2yxzkG9GvakTdfhf pusher det sidste, og resten laves i en ny session med "A3c, del 2" i prompt-asteroider-a3.md på grenen.
- **Europas skygger:** ikke merget, gren `claude/europa-skygger-sidste`. Koden er pushet, og en ny session ("Europas skygger: sidste test og merge") tester og merger, hvis det er tydeligt bedre.
- Nr. 1 i køen nedenfor er dermed lavet, og nr. 3 er i gang. Nr. 2 er den næste, når Europas skygger er færdig.
- **Sessionerne på A3** nåede hver ca. 250.000-335.000 tokens på et kvarter til en halv time, mest på at læse. Regn med to eller tre sessioner til store trin.

## Kørte ved overtagelsen 21. december kl. 23
- **Måner · Europas skygger, de sidste tre fejl** (session_01VDmQu77La2Eow2sB8p5b9a, xhigh, gren `claude/europa-skygger-sidste`, [prompten](prompt-europa-skygger-2.md) ligger på grenen, til den er merget). Merger kun, hvis helheden er tydeligt bedre end main. Først løst, når brugeren har set det.

## Køen (go er givet til det hele). Højst to sessioner ad gangen
1. **Asteroidebæltet A3b "Vesta"** (Solsystemet, Opus xhigh, [prompt-asteroider-a3.md](arkiv/prompt-asteroider-a3.md)): **start den med det samme**. A3a (kort og tal, #740) er merget. Må ikke røre `js/maaner/`, og `js/solsystem/klippeplanet.js` kun med valgfrie tillæg. Bed den læse lange filer i afsnit: A3a brugte 356.000 tokens, det meste på at læse.
2. **Galileis oversættelse** (Videnskabsfolkene, Opus høj, [prompten](prompt-galilei-oversaettelse.md)): når Europas skygger er færdig.
3. **A3c "Ceres"** (Opus xhigh, samme fil): når A3b er merget. Går foran nr. 4-7, når Solsystemets spor er frit.
4. **Eftersyn af turenes plads, sidepanelerne og UX/UI** (Forløb, Opus xhigh, kun et dokument, [prompten](prompt-eftersyn-ture-ux.md)): **skal køre før A4** (brugerens ønske).
5. **Oprydningen** af `docs/ikke-afproevet.md` (ned på ca. 10 punkter, resten til arkivet) og `tests/README.md` (deles efter emne med en kort oversigt). Småting, Opus medium. Intet slettes. Helst når ingen anden er ved at merge, for alle skriver i den første.
6. **Reaktorens ustabile pladstjek** (Småting, Opus medium): fejlet tre gange i hele samlingen, består alene ([aabne-punkter.md](lige-nu/aabne-punkter.md)). Find årsagen, slap ikke bare grænsen.
7. **Plan for færre gæt i turene** (Forløb, Opus høj, kun et dokument): alle gæt i turene med et forslag til, hvilke 1-2 pr. tur der bliver. Brugeren vælger bagefter. Ikke samtidig med nr. 4 (samme spor).
8. **Review af 3D** (Småting, nyeste Opus, xhigh, kun et dokument, [prompten](prompt-3d-review.md), jeres ønske 21. december): efter nr. 4 og før A4. Intet bygges, før I har valgt.
9. **Asteroidebæltet A4** (Opus xhigh, [drejebogens afsnit 17](drejebog-asteroidebaeltet.md)): kun hvis hele A3 er merget og ser godt ud, og der er forbrug tilbage.

Stoppes en session af forbrugsgrænsen, så følg afsnit 3 punkt 4.

**Om morgenen:** én kort status til brugeren i din chat: hvad der er merget, hvad der skal ses (først Europas skygger: Europa, Conamara, kl. 17, først mod Jupiter og så vendt helt om mod øst), og hvad der venter på et valg (listen i orkestrator-status, og eftersynets anbefalinger, hvis det er færdigt). Opdatér artefaktet "AtomLab Overblik" (https://claude.ai/artifact/XvHst1oGt3vZJ5ijsh8mpe) med det, der blev færdigt: læs det først, og behold designet og krydsenes nøgler (r21a-r21j).

**Brugeren vil måske selv starte en ny orkestrator om morgenen** (så begynder kæden af sessioner forfra). Skriver den til dig, så giv den status, det, der kører, og køen, slet dit bestilte tjek, og arkivér dig selv.
