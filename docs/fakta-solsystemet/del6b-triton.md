# Fakta, del 6b: Triton (Neptuns store måne)

*Slået op 29. december 2026 til Triton ved Neptun ([prompten](../arkiv/prompt-triton-del2.md)). Resten af Neptun står i [del 6](del6-uranus-og-neptun.md). Mærker: **S** sikkert (slået op i kilden), **RS** ret sikkert, **U** usikkert.*

## Tal
- **Radius 1.353,4 km** (bredde ca. 2.700 km), **afstand 354.760 km**, **omløb 5,876854 døgn baglæns** ("R"), hældning **157,345°**, albedo 0,72, vender samme side mod Neptun (NSSDC, Neptunian Satellite Fact Sheet). JPL Horizons: 1.352,6 ± 2,4 km, 354.800 km, 157,3°. **S**.
- **Banens plan** regnes fra IAU's pol for Triton (`js/data/maaner-neptun.js`). Vinklen til Neptuns pol giver 157,34°. **S** (regnet).
- **Solens bredde på Triton** (JPL Horizons, `COMMAND=801`, center 500@10, størrelse 14): 25. august 1950 +3,06°, 1989 −45,42°, 2000 −49,97°, 2005 −49,09°, 29. december 2026 −28,73°, 2046 +0,11°. Programmets pol giver det samme inden for 0,02°. Den sydlige halvdel har altså sol nu, ligesom i 1989, og nordpolen har mørke til ca. 2046. **S**.
- **Voyager 2 set fra Triton** 25. august 1989 (Horizons, center 500@-32): kl. 8 UT over 20° Ø, 27° N, kl. 9 nærmest (ca. 41.000 km), kl. 10 over bagsiden. **S**.
- **Set fra Neptuns skyer** er Triton 0,47° bred, og Neptun er 8,0° bred set fra Triton (del 6, afsnit 7). **S** (regnet).

## Påstande til teksterne
| Påstand | Kilde | |
|---|---|---|
| Den eneste store måne i solsystemet, der kredser baglæns | Wikipedia "Triton (moon)": "the only large moon in the Solar System to do so" | **S** |
| Den kredser den modsatte vej af, hvad Neptun drejer | samme | **S** |
| Den er **sandsynligvis** en indfanget dværgplanet fra Kuiperbæltet | samme: "is thought to have once been a dwarf planet from the Kuiper belt, captured". Måner, der kredser baglæns, kan ikke være dannet samme sted som planeten | **S** som "man tror" |
| Lidt større end Pluto og næsten samme sammensætning | samme (2.707 km mod Plutos 2.377 km) | **S** |
| Hvordan den blev fanget, ved man ikke (et sammenstød, eller den kom med en makker, der blev slynget væk) | samme, to modeller | **S** som "man ved det ikke" |
| Fundet af William Lassell 10. oktober 1846, 17 dage efter Neptun | samme | **S** |
| Voyager 2 er den eneste, der har været der (august 1989), og Triton var den sidste klode, den besøgte | Wikipedia og NASA PIA12186: "the last solid object visited by the Voyager 2 spacecraft" | **S** |
| Kun ca. 40 % er set tæt på | Wikipedia: "study only about 40% of the moon's surface" | **S** |
| 67 % af vores kort har billeder (også de grove langvejs fra), resten mod nord er grå | målt i kortet (`lav_triton.py`) | **S** (målt) |
| En af de koldeste overflader, man har målt i solsystemet, ca. −235 °C (38 K) | Wikipedia ("coldest recorded temperature") og PIA00317 ("38 K, the coldest surface known anywhere") | **RS**, billedteksten er fra 1990'erne, så skriv "en af de koldeste" |
| Overfladen er mest frossen kvælstof (55 %) | Wikipedia. PIA00317: "made mainly of nitrogen ice" | **S** |
| Få kratere, så overfladen er ung | Wikipedia og PIA00061 og PIA12186 | **S** |
| Landskabet mod nordvest ligner skallen på en cantaloupe-melon | Wikipedia, PIA12186. Findes kun på Triton, så vidt man ved | **S** |
| Triton nærmer sig langsomt Neptun | Wikipedia. Ældre beregning 3,6 mia. år, ny fra 2025 28 mia. år | **S** uden tal: skriv "om mange milliarder år" |
| Neptun har 16 kendte måner | Wikipedia: "fifteen other known moons" | **RS**, skriv helst ikke tallet |

## Gejserne
- **To er bekræftet:** Mahilani (2° Ø, 49° S) og Hili (28° Ø, 57° S). Skyerne lå i **8 km** højde og var over 100 km lange (Hofgartner m.fl. 2022, Icarus 375, arXiv:2112.04627, efter Kirk m.fl. 1995). NASA PIA14448: Søjlen steg næsten lodret ca. 8 km op, og skyen drev **150 km mod vest**. **S**.
- Ca. 120 mørke striber på sydkappen er sandsynligvis efterladt af gejsere. **RS**.
- **Forklaringen er omdiskuteret** (Hofgartner m.fl. 2022): tre mulige forklaringer. (1) Solen varmer det mørke under gennemsigtig kvælstofis, til trykket får isen til at sprænge. (2) Isvulkaner, drevet af varme indefra. (3) Varme indefra, der smelter bunden af iskappen. De to seneste bruger Tritons egen varme. Solforklaringen var længe den foretrukne, men artiklen siger, at gejsernes pladser ikke er stærkt bevis for den. **S**.
- **Fælde:** Skriv ikke "gejsere drevet af Solen" eller "kvælstofgejsere" som en kendsgerning. NASA skriver "one possibility … probably nitrogen".
- **Fælde:** Ingen ved, om der er gejsere nu. De hører til kontakten "Neptun i 1989".

## Kortet
USGS/LPI, Paul Schenk, PIA18668 (21. august 2014), 600 m pr. pixel, orange, grønt og blåt filter: "The colors have been enhanced to bring out contrast but are a close approximation to Triton's natural colors". Farverne er forstærkede og kornede med et grønt skær, så vi har dæmpet dem og valgt et svagt rødligt skær. Wikipedia: "Triton's reddish color". Det siges i "Ærligt talt". Den berømte rosa og blå mosaik (PIA00317, USGS' ortografiske kort) bruger ultraviolet, violet og orange, så dens farver er falske, og den er ikke brugt.

**Kilder:** [NSSDC](https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptuniansatfact.html), [Horizons](https://ssd.jpl.nasa.gov/horizons/), [Wikipedia](https://en.wikipedia.org/wiki/Triton_(moon)), [Hofgartner m.fl.](https://arxiv.org/abs/2112.04627), NASA Photojournal [PIA14448](https://photojournal.jpl.nasa.gov/catalog/PIA14448), [PIA12186](https://photojournal.jpl.nasa.gov/catalog/PIA12186), [PIA00317](https://photojournal.jpl.nasa.gov/catalog/PIA00317), [PIA00061](https://photojournal.jpl.nasa.gov/catalog/PIA00061) og [PIA18668](https://photojournal.jpl.nasa.gov/catalog/PIA18668).

## Faktatjek af teksterne (29. december 2026)
Alle påstande på siderne `maaner` og `triton` og i flybyens to stop er tjekket mod tabellerne ovenfor, og de vigtigste igen mod Wikipedias "Triton (moon)". Rettet: melonlandskabet ligger på "en stor del af den vestlige halvdel" ("probably covers much of Triton's western half"), og Voyager 2 så "mørke søjler" (flere end de to, man kender bedst).
