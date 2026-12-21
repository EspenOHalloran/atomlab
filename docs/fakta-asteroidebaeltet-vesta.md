# Faktatjek af Vestas tekster (A3b)

*`/faktatjek` på siderne `vesta`, `rheasilvia`, `toppen` og `snemanden` i `js/data/sider/asteroider.js` og skiltene i `TEKST.stedSkilte` (Opus xhigh, 21. december 2026). V- og D-numrene står i [faktagrundlaget](fakta-asteroidebaeltet.md) afsnit 3 og 4. F-numrene er nye. "Uddrag" betyder, at kun et søgeresultat er læst, ikke hele kilden.*

| Nr. | Påstand | Resultat | Kilde |
|---|---|---|---|
| F1 | I 1970 så astronomer, at Vestas lys mangler de samme farver som en bestemt slags meteoritter | OK: "strong absorption band centered near 0.9 micron", "very similar to that of certain basaltic achondrites". 0,9 µm er infrarødt, derfor "også farver, vi ikke kan se" | McCord, Adams og Johnson 1970, *Science* (resumé, uddrag) |
| F2 | Vesta var nok rundere som ung, og de to store slag kom, da den var kold | OK med "nok": Vesta kom hurtigt tæt på ligevægt, og slagene kom mindst 40-200 mio. år efter dannelsen | Fu m.fl. 2014, *Icarus* 240 (resumé, uddrag) |
| F3 | Jernkernen | **Rettet i forhold til V11 og drejebogen:** Russell m.fl. 2012 regnede ca. 220 km på tværs. Park m.fl. 2025 regnede Dawns målinger igennem igen: en lille kerne eller slet ingen | Park m.fl. 2025, *Nature Astronomy* 9, 824-834 (JPL's nyhed, uddrag), Wikipedia "4 Vesta" |
| F4 | Stumper kom til Jorden gennem et hul i bæltet | OK (3:1-hullet, ca. 100 mio. år) | Wikipedia "HED meteorite" (åbnet) |
| F5 | Hubble så krateret og toppen på billeder fra 1996 | OK: 78 billeder fra maj 1996, offentliggjort 4. september 1997 | NASA, "Hubble Reveals Huge Crater on the Surface of the Asteroid Vesta" (uddrag) |
| F6 | Toppens skygge er over 100 km, og Solen står 13° oppe | OK, **regnet** af programmet og for sig i Python fra højdekortet. Solen kan stå 12-40° over Toppen i juli 2011 | [kode/asteroider-kloder.md](kode/asteroider-kloder.md) og `tests/asteroider-vesta.mjs` |
| F7 | Tyngden ved Toppen er ca. 1/30, og et hop på 40 cm bliver over 10 m og næsten 20 s | OK, **regnet:** GM/r² med 2,59 · 10²⁰ kg og 237,6 km = 0,31 m/s² (1/32). v = 2,8 m/s giver 12,8 m og 18 s | V3 |
| F8 | Minucia er ældst og Marcia yngst, 40-400 mio. år | OK: bunden ca. 40-60 mio. år, det udslyngede ca. 120-390 mio. år, alt efter metoden | Williams m.fl. 2014, *Icarus* 244 (uddrag), Wikipedia "Snowman craters" (åbnet) |
| F9 | Hullerne i Marcias bund er måske fra vand, der blev til damp | OK med "måske" (det diskuteres) | Denevi m.fl. 2012, NASA PIA16182 (uddrag), Wikipedia (åbnet) |
| – | Krateret ca. 19 km dybt, kanten 31 km over bunden, toppens fod 180-200 km | OK | Wikipedia "4 Vesta" og "Rheasilvia" (åbnet, med Schenk m.fl. 2012) |
| – | Rhea Silvia var præstinde for Vesta. Marcia, Calpurnia og Minucia var præstinder | OK | Wikipedia, samme sider |
| – | Skiltene: 500 km, over 20 km, 68, 50 og 23 km | OK (67,6, 50,2 og 23,2 km) | V6, V7, V14 |

**Drejebogens fjerde spørgsmål "Hvorfor er nordpolen mørk på kortet?" er flyttet til "Ærligt talt":** Den er ikke mørk i programmet, for farven dér er gættet.

**Fotoet af en HED-meteorit mangler:** Commons' API svarede "søgningen er for optaget" og så 429 (21. december 2026, ét forsøg). Et bud til næste gang er `File:JohnstownDiogenite.jpg` (vises i Wikipedias artikel om HED-meteoritter). Licensen er ikke tjekket.
