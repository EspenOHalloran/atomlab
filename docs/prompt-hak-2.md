# Prompt: Hakkene, del 2 (kassen, Ild og Supernova)

*Skrevet 28. december 2026 efter del 1 ([prompt-hak.md](prompt-hak.md), månerne og Mars). **Model: Opus. Effort: høj.** Spor: Småting. Gren: `claude/hak-2`. Navngiv chatten "Småting · Hakkene del 2".*

**Lavet 31. december 2026** (punkt 1 og Ild i punkt 2 er rettet, Supernova og Neptun skulle ikke rettes, Miller er ikke rørt). Ikke målt på Tab A11 (punkt W i [Ikke afprøvet](ikke-afproevet.md)).

**Kan startes:** Faren målte punkt S 30. december 2026 og mærkede ingen hak af betydning på månerne og Mars. Tallene står i [maalinger/version-1-2026-12.md](maalinger/version-1-2026-12.md).

**Læs først:** de to sidste punkter i [rodaarsager-grafik.md](erfaringer/rodaarsager-grafik.md), [grafiktrin.md](kode/grafiktrin.md) ("Shaderne på forhånd") og kun det afsnit i `docs/kode/`, der hører til punktet.

1. **Kassen i Kvantecomputeren (Tab A11):** 220 ms ved "Næste". "Det hakkede kun lidt", og det haster ikke. Se efter, om modellen hentes og vises i samme bevægelse (`js/kvante/`, `js/blender/hent.js`).
2. **Ild og Supernova ved start (Tab A11):** 498 ms (10 nye shadere) og 487 ms (`js/kosmos/kaempestjerne.js`, 434 ms). Find først ud af, om noget bevæger sig imens. Gør det ikke, så lad det være, og skriv det i målingen.
3. **Millers forsøg ved start:** 760-938 ms. Brugeren mærkede ingen hak. Rør ikke `js/begyndelsen.js`, medmindre sporet Molekyler er færdigt, og rettelsen er gratis.
4. **Neptun, når den åbnes (Tab A11, 30. december 2026):** 350 ms, heraf 288 ms til ringenes shader (`tRing, uRingInd, tKort`). Saturn har 142 ms. Ikke bekræftet mærket. Find først ud af, om noget bevæger sig imens. Gør det ikke, så lad det være.
5. **Introturen udgår:** Brugeren svarede 28. december 2026 (gennem orkestratoren): "Lad Introen være som den er". Ret intet dér.

**Regler:** som i del 1: Et stop bag et sort eller sløret billede er i orden, udseendet må ikke ændres, og ventetiden før en scene må højst vokse med ca. et halvt sekund. Farten bekræftes kun på Tab A11, så skriv en kort måleopgave med `?maal`.
