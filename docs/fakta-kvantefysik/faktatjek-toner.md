# Faktatjek: Strengen og trappen (Kvantefysik forløb 2 "Atomets toner", T1)

*3. december 2026, Opus med effort høj (`/faktatjek`, 22 påstande, tjekket af sessionen selv med websøgning; søgeresultaterne er læst, siderne er ikke åbnet hver for sig). Planen er [plan-kvante-forloeb-2-3.md](../plan-kvante-forloeb-2-3.md) afsnit 3 og 5. Teksterne står i `js/data/kvante-toner.js` (panelet, skiltet og mærkerne), `js/data/hvorfor.js` (`tonerHvordan`, `tonerTid`, `tonerNatrium`, `tonerUr`) og `index.html` (`#kvante`: "Vil du vide mere?", "Ærligt talt" og hjælpen til Atomets toner). Fælderne er læst først ([fakta-faelder/tid.md](../erfaringer/fakta-faelder/tid.md) under Kvantefysik og [fakta-kvantefysik.md](../fakta-kvantefysik.md) afsnit 2, 7 og 8). Turens tekster (T3) tjekkes i deres egen PR. Dalen (T2) står nederst.*

| Påstand | | Kilde | Rettet |
|---|---|---|---|
| En streng, der er spændt fast i begge ender og rystes, svinger kraftigt kun ved bestemte toner, hvor et helt antal buer passer (f = n · c/2L), og tonerne ligger lige langt fra hinanden | OK | Lærebogsviden (stående bølger). Regnet i `forstærkning` i `js/data/kvante-toner.js` (bølgeligningen med dæmpning, y = a · sin(k(1 − x))/sin(k)): ca. 5,6 gange motorens udsving ved 1, 2 og 3 buer, ca. 1 imellem. Tjekket i `tests/kvante-trappe.mjs` | |
| Hydrogens trin er −13,6 eV/n², og der skal 13,6 eV til for at slippe fri fra det nederste | OK | Faktagrundlaget afsnit 2 (Bohr), NIST (ioniseringsenergien 13,598 eV) | |
| Trinene ligger tættere og tættere foroven (trappen tegnet i de rigtige forhold, 1 − 1/n²) | OK | Følger af −13,6/n². Regnet i `trinHøjde` | |
| Fra trin 1 løfter kun ultraviolet lys: 121,6 nm til trin 2 og 102,6 nm til trin 3 | OK | Wikipedia "Lyman series" og "Lyman-alpha" (121,567 nm og 102,572 nm i vakuum), søgeresultat | |
| De synlige farver kommer fra fald ned til trin 2: 656,3 nm rød, 486,1 blågrøn, 434,0 blå, 410,2 violet | OK | [fakta-strom-og-lys.md](../fakta-strom-og-lys.md) afsnit 7 (NIST, i luft). Rydbergs formel giver værdierne i vakuum ca. 0,2 nm længere (tjekket i testen) | |
| Faldet fra trin 3 til 2 giver ca. 1,9 eV, og E ≈ 1.240 eV·nm/λ | OK (regnet) | 13,6 · (1/4 − 1/9) = 1,889 eV, 1.239,84/1,889 = 656,4 nm. hc = 1.239,84 eV·nm (CODATA) | |
| Fra trin 1 til 2 skal der 10,2 eV til (ca. 122 nm) | OK (regnet) | 13,6 · 3/4 = 10,2 eV, 1.239,84/10,2 = 121,6 nm | |
| Elektronen falder tilbage efter "et par milliardtedele sekund" (trin 2) | OK | Levetiden for 2p i hydrogen er 1,6 ns (Fitzpatrick, LibreTexts 12.11, og Lamb 1947), søgeresultat | Plan og E7 skrev "en milliardtedel": skrevet "et par milliardtedele" |
| Trin 2 har fire skyer med samme energi (2s og tre 2p), og lyset løfter elektronen fra 1s op i en p-sky | OK | Lærebogsviden: n² orbitaler pr. trin (uden spin), og et spring med lys ændrer l med 1 (1s → 2p, Lyman-α) | "Ærligt talt" siger, at vi viser den runde |
| Fra trin 3 og op kan elektronen også springe direkte ned til trin 1 | OK | Fx Lyman-β (3p → 1s) | "Ærligt talt" siger, at spillet altid falder via trin 2 |
| Skyen på trin 3 er ca. 9 gange så bred som skyen på trin 1 | OK (regnet) | Middelafstanden ⟨r⟩ = (3n² − l(l+1))/2 Bohr-radier: 1s 1,5 og 3s 13,5 (`middelRadius` i `js/data/orbitaler.js`) | Skyerne er tegnet med ∛r, så den store sky er for lille: sagt i "Ærligt talt" |
| Balmer fandt i 1885 en formel for de fire synlige, Lyman-serien er opkaldt efter Theodore Lyman, og alle fald til trin 1 er ultraviolette | OK | fakta-strom-og-lys.md afsnit 7 (Balmer 1885), Wikipedia "Lyman series". Den længste Lyman-linje er 121,6 nm | |
| Bohr bestemte i 1913, at elektronen kun kan have bestemte energier, uden at kunne forklare hvorfor. Forklaringen kom i 1925-26 (Heisenberg, Schrödinger) | OK | Faktagrundlaget afsnit 2 (Wikipedia "Bohr model") | |
| I 1986 blev et spring i ét atom set første gang: En fanget ion lyste og holdt pludselig pauser. Ionerne var barium og kviksølv | OK | Nagourney, Sandberg og Dehmelt (PRL 56, 2797, barium), Sauter m.fl. (PRL 57, 1696, barium), Bergquist m.fl. (PRL 57, 1699, kviksølv), alle 1986, søgeresultat (tf.nist.gov) | |
| I 2019 fulgte forskere ved Yale et spring i et kunstigt atom, så det komme og vendte det om undervejs. Hvornår et spring begynder, er tilfældigt | OK | Minev m.fl., "To catch and reverse a quantum jump mid-flight", Nature 570, 200 (juni 2019), arXiv:1803.00545 | |
| Det kunstige atom var et superledende kredsløb kølet til 0,015 grader over det absolutte nulpunkt | OK | Samme artikel: to transmon-qubits i en hulrumsresonator ved 15 mK | |
| Natrium har 11 protoner og 11 elektroner, og dens gule lys kommer, når den yderste elektron falder mellem to trin | OK | Faktagrundlaget og fakta-strom-og-lys.md afsnit 7 | Skrevet "trin", ikke "skaller" (fælden i tid.md) |
| Natriums gule lys er to linjer, 589,0 og 589,6 nm, og elektronen falder fra 3p til 3s (samme skal) | OK | HyperPhysics "Sodium spectrum" (588,995 og 589,592 nm), søgeresultat | |
| Gamle gadelamper med natrium lyser gult | OK | HyperPhysics: næsten alt synligt lys fra natriumdamp er D-linjerne | Skrevet "gamle", fordi de fleste er skiftet til LED |
| Siden 1967 er sekundet 9.192.631.770 svingninger af strålingen fra et spring mellem to trin i cæsium-133 (mikrobølger) | OK | BIPM, CGPM 13 (1967), resolution 1. Ny ordlyd 2018 med samme tal | |
| Springet i cæsium er ca. 50.000 gange mindre end springet fra trin 3 til 2 i hydrogen | OK (regnet) | h · 9.192.631.770 Hz = 3,80 · 10⁻⁵ eV, og 1,889/3,80 · 10⁻⁵ = 49.700 | Udkastet sagde 300.000: rettet |
| GPS virker, fordi satellitterne har atomure, og de bedste ure i dag bruger lys (fx strontium) og kan en dag give sekundet en ny definition | OK | Lærebogsviden (GPS-satellitter har cæsium- og rubidiumure). Optiske ure er mere præcise end cæsiumure, og BIPM arbejder på en ny definition af sekundet | |

**Fælder, der er undgået:** "Elektronen kredser" (står ingen steder), "et kvantespring er øjeblikkeligt" (kortet siger det modsatte), "skaller" om natrium (kortet siger "trin" og "inden for den samme skal"), og ultraviolet tegnet som en synlig farve (strålen er lilla med streger, og mærket siger "kan ikke ses").

**Nye fælder** (skrevet i [fakta-faelder/tid.md](../erfaringer/fakta-faelder/tid.md)):
- "Lys løfter elektronen i hydrogen" er kun sandt for ultraviolet lys fra det nederste trin. Synligt lys løfter kun fra trin 2 (som i en varm gas).
- "Verdens mest præcise ure tæller et spring i cæsium" (udkastet til opsamlingen i planen afsnit 3): Cæsium *bestemmer* sekundet, men de mest præcise ure i dag er optiske (strontium, ytterbium). Skriv "sekundet er bestemt af et spring mellem to trin i cæsium". **Til T3.**
- "Elektronen falder tilbage efter en milliardtedel sekund": For 2p er det 1,6 ns. Skriv "et par milliardtedele sekund".

**Spillets egne tal (siges i "Ærligt talt"):** Elektronen venter ca. 1,6 s på et højere trin og falder altid via trin 2. Farven falder på plads inden for ca. 2 % af skyderen (rigtige linjer er langt smallere). Skyerne er tegnet med ∛r.

## Dalen (T2, 3. december 2026)
*Opus med effort høj (`/faktatjek`, 12 påstande, tjekket af sessionen selv: regnet efter og med websøgning, søgeresultaterne er læst). Teksterne står i `js/data/kvante-toner.js` (`panelTekst` 'klemt', 'bund' og 'bred', `skiltTekst` med `sidst: 'sky'`, `DAL_TEKST`) og `index.html` ("Vil du vide mere?": "Dalen" og "Hvorfor stiger bevægelsen?", "Ærligt talt" og hjælpen). Fælderne er læst først.*

| Påstand | | Kilde | Rettet |
|---|---|---|---|
| For en sky med formen e^(−r/a) er bevægelsesenergien ħ²/(2ma²) = 13,6 eV · (a₀/a)² og kernens træk −e²/(4πε₀a) = −27,2 eV · a₀/a | OK (regnet) | Variationsregningen for hydrogen (fx MSU PHY491, opgavesæt 3, og [Wikipedia "Variational method"](https://en.wikipedia.org/wiki/Variational_method_(quantum_mechanics))). ħ²/(2ma₀²) = 13,6 eV og e²/(4πε₀a₀) = 27,2 eV (Hartree-energien 27,211 eV) | |
| Tilsammen E(a) = 13,6 eV · ((a₀/a)² − 2a₀/a), bunden ved a = a₀ med −13,6 eV, præcis det nederste trin | OK (regnet) | dE/da = 0 giver a = 4πε₀ħ²/(me²) = a₀. Prøvefunktionen er den rigtige 1s, så bunden er den præcise energi. Tjekket i `tests/kvante-dal.mjs` | |
| Skyens størrelse a er den afstand fra kernen, hvor elektronen oftest findes | OK | Den radiale tæthed r² e^(−2r/a) er størst ved r = a. For 1s er det Bohr-radius ([HyperPhysics "The Most Probable Radius"](https://hyperphysics.gsu.edu/hbase/quantum/hydr.html)). Middelafstanden er 1,5 a, så der står "oftest", ikke "i gennemsnit" | |
| a₀ = 0,053 nm (Bohr-radius) | OK | CODATA 5,29177 · 10⁻¹¹ m ([Wikipedia "Bohr radius"](https://en.wikipedia.org/wiki/Bohr_radius)) | |
| Halvt så stor sky giver fire gange så meget bevægelse, men kun dobbelt så stærkt træk | OK (regnet) | Følger af (a₀/a)² og a₀/a | |
| Klemt: Bevægelsen stiger mere, end kernens træk giver, så energien går op | OK (regnet) | E(a) stiger, når a bliver mindre end a₀ | |
| Bredt ud: Bevægelsen giver mindre, men trækket taber mest, så energien går op | OK (regnet) | Fra a₀ til 3a₀: bevægelsen falder 12,1 eV, trækket stiger 18,1 eV, energien går fra −13,6 til −7,6 eV | |
| En bølge, der klemmes ind på et mindre sted, får en kortere bølgelængde og mere bevægelsesenergi | OK | De Broglie (p = h/λ) og faktagrundlaget afsnit 2 ("Hvorfor falder elektronen ikke ind?") | |
| Bunden er det nederste trin, og der er intet lavere at falde ned til | OK | Faktagrundlaget afsnit 2 og 7 (Feynman III, kap. 2) | |
| En klemt sky er ikke et trin: Måleren viser energien i gennemsnit, kun bunden er et rigtigt trin | OK | Kun 1s med a = a₀ er en tilstand med en bestemt energi. For andre a er E(a) middelværdien (variationsprincippet: altid over den laveste) | Sagt i "Ærligt talt" |
| Skyen er klemt i de rigtige forhold | OK | Skyen ganges med a/a₀ (`trappe.sætSkala`), men prikkerne er tegnet med ∛r som de andre skyer | "Ærligt talt" |
| Ingen eV på skærmen, kun i "Vil du vide mere?" | OK | Retningen punkt 5. Panelets tal er skyens størrelse i nm | |

**Fælder, der er undgået:** "Elektronen kredser" (står ingen steder, testen tjekker "kredser" og "drejer rundt"), og "Den er for hurtig" som det forkerte svar (E7 punkt 5: teksten siger, at bevægelsen *stiger*, når skyen klemmes, ikke at farten holder den ude).
**Spillets egne valg:** Skyderen går fra a₀/3 til 3a₀ (lige i log), og tæt på bunden falder den på plads. Måleren går fra +6 til −15 eV, søjlerne op til 60 eV (ellers en pil).
