# Tjekliste C. Ny regel, beregning eller spillogik

- [ ] Reglen er testet mod en tabel med kendte tilfælde, også de "kedelige" og grænsetilfældene, ikke kun et enkelt eksempel (fx alle kendte isotoper, ikke kun uran-238-kæden).
- [ ] Alle kombinationer af valg er gennemtænkt (fx 2 kerner × 2 neutronfarter). Ingen `if`-kæde må falde igennem til en forkert standard.
- [ ] Tilfældighed: målt med mange forsøg (fx 60). En sjælden fejl er stadig en fejl.
- [ ] Ting, som brugeren kan ændre undervejs (fx neutronens fart), gemmes, når handlingen starter.
- [ ] Ændres et tempo eller en hastighed: find alt med en flyvetid, en tidsgrænse eller en "Vis mig", og tjek det igen.
- [ ] "Vis mig" og andre automatiske handlinger vælger kun ting, som brugeren ikke allerede er i gang med (fx en kerne, der flyver).
- [ ] Et guidetrin, der venter på noget, kan ikke gå i stå: Tjek, hvad der sker, hvis det, ringen peger på, forsvinder (et tryk ved siden af, en kerne, der smelter sammen af sig selv).
- [ ] Objekter, der flettes (`{ ...A, ...B }`), eller felter i den samme JSON har forskellige nøgler, medmindre den ene med vilje skal vinde. Tjek fx i testen, at bjælkens knapper er forskellige (Stå på månerne L3 og L4, se [rodårsagerne](../erfaringer/rodaarsager.md)).
- [ ] En tekst, der beskriver en tilstand "lige nu" (fx en fase i fortælleren), må ikke vente i en kø, til den er forældet: Den nyeste vinder, og et skift (ny måne, nyt sted) rydder det, der venter. Test med hurtige skift (Stå på månerne, 11. december 2026, se [rodårsagerne](../erfaringer/rodaarsager.md)).
- [ ] En regel, der går ned (et værn, en automatik), falder på det, man ser eller mærker (fx billeder pr. sekund), ikke på en belastning alene. Et fald, der huskes, gemmes med reglernes udgave, så det glemmes, når reglerne ændres (Høj-reglen, 13. december 2026).
