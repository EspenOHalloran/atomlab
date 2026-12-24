# Erfaringer: Lyd og musik

*Startet 24. december 2026 med introturens lytteprøve (`lyd/introtur/`).*

- **Claude kan ikke høre.** Sig det ærligt, og lad brugeren høre lyden, før den kommer med. Vælg ud fra målinger: styrken for hvert sekund, toneklasser (hvilke toner der er stærkest) og de største spring. Et billede med spektrum og styrke for hele turen viser huller og for hårde overgange med det samme.
- **Hvorfor de gamle lyde var fesne (målt):** Supernovaen havde 90 % af kraften under 120 Hz, som små højttalere næsten ikke spiller, og var væk på 1,4 s. Sammenstødene var 14-18 dB svagere end supernovaen og væk på 0,4 s. De nye har mellemtoner (120-800 Hz), rumklang, flere lag og 50-120 ms stilhed lige før slaget: 35 % under 120 Hz, og de klinger 3-10 s. Om de også lyder bedre, afgør brugeren.
- **Musik til en film:** Find først det sted i optagelsen, hvor slaget ligger, og læg det på billedets slag. Regn så baglæns. I Brahms passede 79 sekunder uden et eneste klip.
- **Klip i musik:** Klip, hvor et nyt stykke af melodien begynder, i samme toneart, og find anslaget på en hundrededel. Løft ikke hele stykket på én gang: Regn styrken før og efter et stort slag hver for sig, ellers bliver slaget fladt.
- **Afspiller på en side:** `python -m http.server` kan ikke sende en fil i bidder, så lyden sprang tilbage til start, når man spolede. Hent filen med `fetch`, og spil den fra en blob.
- **`np.convolve` med et langt vindue på minutters lyd** er meget langsom (over to minutter). Brug en løbende sum.
- **Film af en scene:** `setAnimationLoop(null)` og faste trin giver 1-8 billeder i sekundet i testbrowseren (854 × 480, bøgerne er langsomst), så hele turen tager ca. 6 minutter med tre ad gangen.
