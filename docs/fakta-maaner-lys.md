# Lyset i skyggerne på Europa, Enceladus og Titan (fyldlyset)

*Spor Måner, 15. december 2026 (Opus, `/faktatjek`, kilderne fundet med websøgning i denne session). Grundlaget for `fyld` og `omkring` i `MÅNE_LYS` i `js/maaner/isverden.js`. Koden står i [kode/maaner-staa.md](kode/maaner-staa.md) under "Lyset".*

## Påstandene

| Påstand | Vurdering | Kilde |
|---|---|---|
| Der er ingen luft på Europa og Enceladus, så skyggerne får kun lys fra den solbeskinnede is omkring og fra planeten (ingen blå himmel). | OK | Lærebogsfysik, og NASA's sider om månerne. |
| Lys, der falder på en skygge fra en mat (Lambert-)flade omkring, er ca. **albedo · E · F**: Bond-albedoen, lyset på den flade og den del af udsynet (vægtet med cos), den fylder (*view factor*). | OK (radiometri) | Lærebogsfysik om strålingsudveksling (view factor). |
| Europas **Bond-albedo** (andelen af alt lyset, der kastes tilbage) er ca. **0,4-0,65**: 0,64 ± 0,06 (Galileos PPR, 2026) og 0,42 ± 0,07 (foreløbigt, EPSC 2026). | OK, et interval | [arXiv 2604.14374](https://arxiv.org/abs/2604.14374), [EPSC2026-1104](https://meetingorganizer.copernicus.org/EPSC2026/EPSC2026-1104.html) (kun søgeresultatets uddrag læst). |
| Europas geometriske albedo er ca. 0,6-0,7 (0,72 på forsiden og 0,62 på bagsiden ved 0,47 µm). | OK | Søgeresultat om Europas fotometri ([NTRS](https://ntrs.nasa.gov/api/citations/19980027711/downloads/19980027711.pdf), ikke læst direkte). |
| Enceladus' **Bond-albedo** er ca. **0,76-0,8** (0,76 ± 0,03, Cassini og Hubble, Icarus 2023). | OK | [The Bolometric Bond Albedo of Enceladus](https://boris.unibe.ch/181854). Howett m.fl. 2010 (ca. 0,8) er ikke læst. |
| Enceladus' geometriske albedo er over 1 (ca. 1,4), fordi isen er meget lys og lyser ekstra op lige forfra. | OK, men brug den ikke som "procent af lyset" | [Geometric albedo (Wikipedia)](https://en.wikipedia.org/wiki/Geometric_albedo) (sekundær). Fælden om geometrisk og Bond-albedo står i `fakta-faelder/solsystemet.md`. |
| Enceladus' is kaster altså ca. 1,4 gange så meget lys ind i skyggerne som Europas (0,78 / 0,55). | Regnet | Af de to rækker ovenfor. |
| Planetens skær: Jupiter giver ca. 0,6 % af sollyset på Europa, Saturn ca. 3 % på Enceladus (fuld planet, geometrisk albedo · (R/d)²). | OK (regnet, uændret) | `MÅNE_LYS` i `isverden.js`. |
| På Titan er lyset ved jorden meget diffust (disen spreder det), så der næsten ingen skarpe skygger er. Kontrasten i Huygens' billeder af jorden var kun nogle få procent før rettelsen for disen. | OK | Grieger m.fl., [EGU06-J-08846](https://meetings.copernicus.org/www.cosis.net/abstracts/EGU06/08846/EGU06-J-08846.pdf) (kun søgeresultatets uddrag læst). Lyset ca. 1.000 gange svagere end hos os står allerede i nørd-teksten. |

## Modellen i AtomLab (et skøn, ikke målt)

- **Hvorfor skyggerne var for sorte:** Fyldlyset fulgte Solens lys på **vandret** is (sin(højden)). Ved lav sol (ankomsten: ca. 9° oppe) er vandret is mørk, men de skrænter, man ser fra skyggen, og som vender mod Solen, får 3-4 gange så meget lys (sin(højden + ca. 25°)). Dertil gjorde krogene (AO i anden potens) lyset svagere ved foden af bakken. Målt i før-billedet: skyggen ca. 10/255, isen i sol ca. 172/255, altså ca. 1 % af lyset (efter ACES-tonemappingen, der gør det mørke endnu mørkere).
- **Nu:** fyldlyset = sollyset · **albedo · F** · √sin(Solens højde) · √ao, hvor **F ≈ 0,15** er et skøn over den del af udsynet, der er fyldt af solbeskinnede skrænter, flager og blokke. Europa: 0,55 · 0,15 ≈ **0,08**, Enceladus: 0,78 · 0,15 ≈ **0,12**. √sin er et enkelt skøn over to ting, der trækker hver sin vej: Skrænterne mod Solen får mere lys end vandret is (sin(højden + ca. 25°), ved 9° ca. 3,5 gange), men jo lavere Solen står, jo mere af landskabet ligger i skygge. Ved ankomsten (9°) får en skygge altså ca. 0,08 · √0,16 ≈ 3 % af sollyset, ca. 6 % af lyset på en skrænt mod Solen og ca. 20 % af lyset på vandret is i sol. Det ligger i forslagets skøn (5-20 %). Ved middag (60°) får den ca. 8 % af lyset på vandret is (før 11 %).
- **Målt i billederne (Normal, 1280×800, efter ACES-tonemappingen):** skyggen ved ankomsten ca. 10/255 før og ca. 25/255 efter, isen i sol ca. 172/255. Blokkene får det samme fyld som jorden (med √ao), så de ikke står som sorte huller i skyggen.
- **Det, der snydes med:** F er det samme overalt (i virkeligheden ser en plet i en snæver kløft mere, og en plet på en flad slette mindre), og √sin(højden) er et enkelt skøn, ikke regnet ud fra højdekortet. Titan er ikke ændret: Lyset er allerede kun diffust (ingen skyggekort, kun AO).
