# Faktagrundlag: Kryptering (låsen, primtallene og de nye koder)

*Lavet 25. december 2026 af Opus xhigh i stedet for Fable, efter [prompt-kvantecomputer-drejebog.md](prompt-kvantecomputer-drejebog.md). Kun dokumenter. Drejebogen er [drejebog-kvantecomputer.md](drejebog-kvantecomputer.md), og kvantecomputerens egne tal står i [fakta-kvantefysik/kvantecomputeren.md](fakta-kvantefysik/kvantecomputeren.md). Alle tekster skal gennem `/faktatjek`, når de skrives. Alt med en dato slås op igen.*

**Sikkerhed:** **S** = læst i dag i den oprindelige kilde eller regnet efter (afsnit 7). **RS** = Wikipedia med henvisning (læst i dag) eller sikker lærebogsviden. **U** = kun set i et søgeresultat.

**Åbnet i miljøet i dag (jeres ja):** csrc.nist.gov, www.nist.gov, nvlpubs.nist.gov, signal.org, security.apple.com, blog.cloudflare.com og novonordiskfonden.dk. **Ikke åbne:** www.nsa.gov, eprint.iacr.org, saweis.net, postquantum.com og thequantuminsider.com.

## Det vigtigste først
1. **Låsen:** Alle kan smække den, men kun den med nøglen kan åbne den. Det hedder kryptering med en offentlig nøgle.
2. **Den bygger på et regnestykke, der er let den ene vej og svært den anden.** To primtal er lette at gange. At finde dem igen ud fra resultatet er svært, når tallet er stort.
3. **En stor nok kvantecomputer kan gå tilbage** (Shor, 1994). Der findes ingen i dag. Det største tal, der er delt med den metode, er 21.
4. **Man skifter låse nu,** fordi låste beskeder kan gemmes og åbnes senere. De første nye standarder kom 13. august 2024.
5. **Nyt i december 2026:** Også almindelige computere med AI har fundet svagheder i noget af den kryptering, der bruges i dag. Skriv derfor aldrig, at *kun* en kvantecomputer kan true den (afsnit 5).

## 1. Låsen
| Påstand | Kilde | |
|---|---|---|
| Enhver kan låse en besked med den offentlige nøgle. Kun den, der har den private nøgle, kan læse den | signal.org, "Quantum Resistance and the Signal Protocol", 19. september 2023 | S |
| RSA er opkaldt efter Rivest, Shamir og Adleman (1977). Clifford Cocks fra den britiske efterretningstjeneste GCHQ fandt på et tilsvarende system i 1973, men det var hemmeligt til 1997 | Wikipedia "RSA cryptosystem" og "Clifford Cocks" | RS |
| Nøglen til RSA er de to primtal. Kender man dem, kan man regne den hemmelige nøgle ud | Wikipedia "RSA cryptosystem"; regnet på et lille eksempel (afsnit 7) | S |
| **I praksis** låser den slags lås som regel kun en lille, tilfældig nøgle. Selve beskeden låses med en hurtigere kode (fx AES), hvor begge har den samme nøgle | lærebogsviden; blog.cloudflare.com (nøgleaftalen i TLS) | RS |
| **Mange rigtige låse bruger ikke primtal.** Nettet bruger mest elliptiske kurver, et andet regnestykke, der også kun er let den ene vej. En stor nok kvantecomputer kunne også åbne dem | security.apple.com, 2024; Wikipedia "Post-quantum cryptography" ("mest" er lærebogsviden) | RS |

- **Sådan siges det:** "Alle kan smække låsen, men kun den med nøglen kan åbne den." Hængelåsen er et billede, og det siges i "Ærligt talt".

## 2. Let den ene vej, svært den anden
| Påstand | Kilde | |
|---|---|---|
| 11 · 13 = 143 er én udregning. At finde 17 og 23 i 391 tager 7 forsøg, hvis man prøver primtallene nedefra (2, 3, 5, 7, 11, 13, 17) | regnet | S |
| En almindelig RSA-nøgle (2048 bit) er et tal med **617 cifre** | regnet | S |
| **Rekorden for almindelige computere:** RSA-896, et tal på 270 cifre, 19. september 2026 (Stephen Weis med AI-modellen Claude og mange grafikkort). Før det RSA-260 (3. september 2026) og RSA-250 (februar 2020) | Wikipedia "Integer factorization records", "RSA numbers" | RS |
| Med de offentligt kendte metoder tager 617 cifre de største computere **mange millioner år** (10 millioner til 1 milliard, efter hvordan man regner) | regnet ud fra rekorderne (afsnit 7) | S (størrelsesordenen) |
| **Ingen har bevist, at der ikke findes en genvej** | lærebogsviden | RS |

- **Skriv ikke "længere end Universet har eksisteret".** Det passer ikke med regnestykket: 2¹¹² skridt med 10¹⁸ i sekundet er ca. 160 millioner år.

## 3. Kvantecomputeren og låsen
**Rytmen (Shors idé, regnet efter):** Start med 2, og gang med 2 hver gang. Når tallet bliver større end 21, trækkes 21 fra. Så kommer 2, 4, 8, 16, 11, 1, og så forfra: 2, 4, 8 … **Rytmen er 6.** Halvdelen er 3, og 2·2·2 = 8. Naboerne til 8 er 7 og 9. 7 går op i 21, og 9 og 21 kan begge deles med 3. Altså 21 = 3 · 7.
- For små tal kan man tælle rytmen. Ved 617 cifre er den ufattelig lang. Kvantecomputeren finder den, fordi bølgerne til de forkerte rytmer slukker hinanden. Resten regner en almindelig computer.
- Det virker ikke med alle starttal. Med 4 og 21 er rytmen 3, og så må man vælge et nyt starttal.

| Påstand | Kilde | |
|---|---|---|
| **Største tal delt med Shors metode: 21** (2012). 15 i 2001 (IBM, 7 qubits). Ingen af forsøgene opfylder kravene helt: "they compile the circuit using prior knowledge of the solution" | Wikipedia "Shor's algorithm", læst 25. december 2026 | RS |
| **Skøn over, hvad der skal til for 617 cifre:** 20 millioner qubits i 8 timer (2019), under 1 million i under en uge (maj 2025), under 100.000 (februar 2026), "as few as 10,000" atomer, men så tager det meget længere (marts 2026), 22.593 "cat qubits" i 3,14 døgn (oktober 2026) | arXiv:2505.15917, 2602.11457, 2603.28627, 2610.37839 | S (at skønnene findes) |
| De største maskiner i drift har 98-156 qubits, og de laver fejl | [kvantecomputeren.md](fakta-kvantefysik/kvantecomputeren.md) | S |
| **Den kan ikke åbne alt.** Koder, hvor begge har den samme nøgle (fx AES), holder med en lang nøgle. Mod dem hjælper kvantecomputeren kun lidt (Grover) | Wikipedia "Post-quantum cryptography" | RS |

## 4. De nye koder
| Påstand | Kilde | |
|---|---|---|
| **13. august 2024** udgav USA's NIST de tre første standarder: ML-KEM (til at aftale en nøgle) og ML-DSA og SLH-DSA (til digitale underskrifter) | nist.gov, pressemeddelelsen; csrc.nist.gov | S |
| To mere er valgt og på vej: Falcon og HQC | csrc.nist.gov, læst 25. december 2026 | S |
| NIST vil tage de gamle, sårbare koder ud af sine standarder senest i **2035** | csrc.nist.gov; NIST IR 8547 (udkast fra 2024) | S |
| ML-KEM og ML-DSA bygger på **gitre**: et mønster af punkter i mange retninger, hvor det er svært at finde det nærmeste punkt. SLH-DSA bygger på noget andet | nist.gov; Wikipedia "Lattice-based cryptography" | S |
| De **menes** at holde mod kvantecomputere, men det er ikke bevist ("currently thought, but not proven") | Wikipedia "Post-quantum cryptography" | RS |
| De kører på almindelige computere og telefoner. Man skal ikke bruge en kvantecomputer til dem | security.apple.com | S |
| **Signal** fra 19. september 2023, **iMessage** fra iOS 17.4 (meldt ud 21. februar 2024) | signal.org; security.apple.com | S |
| **73 % af menneskers besøg på netsider hos firmaet Cloudflare** brugte i slutningen af 2026 en ny slags nøgleaftale, mod ca. 60 % ved årets start. Den bruger en gammel og en ny lås sammen | blog.cloudflare.com, "2026 Radar Year in Review" | S |
| Men sidernes "legitimation" (certifikaterne) bruger stadig de gamle koder | samme | S |
| **Gem nu, åbn senere:** Låste beskeder kan opsnappes og gemmes, til nogen kan åbne dem | security.apple.com; blog.cloudflare.com | S (at truslen er grunden) |

## 5. Nyt i december 2026 (flytter sig hurtigt)
| Påstand | Kilde | |
|---|---|---|
| 2. december 2026 bad USA's NSA ejerne af statens vigtigste systemer om straks at sætte fart på skiftet. Grunden var opdagelser fra AI-firmaer, som rammer noget af den kryptering, der bruges i dag | Wikipedia "Post-quantum cryptography" (med Reuters, NSA og CSO Online) | RS |
| Myndighederne skrev samme dag, at det ikke er "an immediate and widespread threat" | samme | RS |
| Otte firmaer (bl.a. Apple, Google og Microsoft) bakkede op. OpenAI og Anthropic sagde 5. december, at opdagelserne var deres, og at de holder detaljerne hemmelige | samme (med BBC) | RS |
| Hvilke koder det rammer, og hvor meget, er **ikke offentligt** | samme | RS |

- **Betydning for teksterne:** (1) Skriv "med de metoder, der er offentligt kendt". (2) Skriv ikke, at RSA er brudt: Det har ingen vist. (3) Skriv ikke, at kvantecomputeren er den eneste grund til at skifte.
- **Åbent forhold:** Sessionen, der har skrevet det her, kører på en model fra Anthropic, som er part i nyheden. Læs NSA's egen side og en uafhængig kilde, før en tekst om det skrives.

**Slået op igen 1. januar 2027** ([eftersynet](eftersyn-omstridt-2027-01.md)):
- **Gitrene:** 30. november 2026 udgav Anthropic en kvantemetode mod det regnestykke, ML-KEM og ML-DSA bygger på. Den er kun hurtigere ved tal langt større end låsenes, kræver mindst milliarder af fejlrettede qubits og er mod de rigtige låse langsommere end de kendte metoder (blog.cloudflare.com `pq-is-still-safe`, S; Wikipedia "ML-KEM", S). Skriv derfor "ingen **brugbar** genvej".
- **NSA:** Ifølge Wikipedia "Post-quantum cryptography" skrev NSA 30. december 2026, at DSA, nogle Diffie-Hellman-grupper og nogle elliptiske kurver (bl.a. P-256) er mest i fare. NSA's egen side er ikke læst. Nyheden er stadig udeladt af teksterne med vilje.

## 6. Fælder
| Ofte sagt | Skriv i stedet |
|---|---|
| "Kvantecomputeren bryder snart al kryptering" | Ingen kan i dag. Kun nogle slags er truet, og de er ved at blive skiftet |
| "Den prøver alle nøgler på én gang" | Den finder en rytme, fordi bølgerne til de forkerte svar slukker hinanden |
| "Kun en kvantecomputer kan åbne låsen" | "Ingen kender en hurtig måde." En genvej for almindelige computere er ikke udelukket (afsnit 5) |
| "Det ville tage længere, end Universet har eksisteret" | "Mange millioner år med de kendte metoder" |
| "De nye koder er umulige at bryde" | "Ingen kender en brugbar genvej, heller ikke med en kvantecomputer" |
| "De nye koder er kvantekryptering" | De er almindelig matematik på almindelige computere. Kvantekryptering (at sende nøgler med lys) er noget andet |
| "Al kryptering på nettet er primtal" | "Primtal er den letteste slags at vise" |
| "Kvantecomputeren har delt 21, så den kan metoden" | Forsøget brugte, at man kendte svaret på forhånd |
| "73 % af internettet er sikkert" | 73 % af menneskers besøg hos ét firma, og kun nøgleaftalen |

## 7. Regnestykkerne
- 2²⁰⁴⁸ har 617 cifre. RSA-896 har 270.
- Tid: Den bedste kendte metode (talkropssien) bliver ca. 2,3 · 10¹¹ gange tungere fra 829 til 2048 bit og 3,5 · 10¹⁰ gange fra 896 (den simple formel uden små led). RSA-250 tog ca. 2.700 kerneår (fra hukommelsen), altså ca. 6 · 10¹⁴ kerneår, eller 600 millioner år på en million kerner. RSA-896 tog ca. 30 GPU-år (U), altså ca. 10 millioner år på 100.000 grafikkort.
- Rytmen: 2ᵏ mod 21 = 2, 4, 8, 16, 11, 1. 2ᵏ mod 15 = 2, 4, 8, 1 (rytme 4, giver 3 og 5). Med 2 som starttal er rytmen 12 for 35, 60 for 143 og 72 for 323.
- Lille RSA (til laboratoriet): 61 · 53 = 3233, offentlig nøgle 17, hemmelig nøgle 2753. Tallet 65 bliver til 2790 og tilbage til 65.

## 8. Teksterne i trin 4 og 5 (L2a)
*Slået op igen 25. december 2026. Teksterne er valgt af orkestratoren 25. december 2026, kan ændres af jer. Begge trin er bygget samme dag. Svarene på gættet og panelets tekster i trin 5 følger de samme kilder.*

| Tekst | Kilde | |
|---|---|---|
| Trin 4: "2, 4, 8, 16, 11, 1", rytmen 6, "Tal nummer 3 er 8, og 8 − 1 = 7", 7 går op i 21, og 9 og 21 kan begge deles med 3. Låsen 143 har rytmen 60 | regnet (afsnit 7, `tests/kvante-laas.mjs`) | S |
| Trin 4: "En stor nok kvantecomputer kunne finde den, fordi bølgerne til de forkerte rytmer slukker hinanden" | Wikipedia "Shor's algorithm" (afsnit 3) | RS |
| Mærket: "Kvantecomputerens rekord: 21 (2012), og med hjælp" | Wikipedia "Integer factorization records": "The largest number reliably factored by Shor's algorithm […] is 21 which was factored in 2012" (Nature Photonics 6, 773). "Med hjælp": afsnit 3. Større tal er delt med andre metoder, men det meste af arbejdet lå på en almindelig computer | RS |
| Trin 5: "En låst kasse kan gemmes, til nogen en dag kan åbne den" | blog.cloudflare.com, "2026 Radar Year in Review": "Traffic encrypted now can be recorded and decrypted later" | S |
| Trin 5: "ca. tre ud af fire besøg fra mennesker en ny slags lås i slutningen af 2026" | samme: "73% of human HTTPS connections" (forbindelser, ikke personer) | S |
| Trin 5: "Den bruges sammen med en gammel, så begge skal åbnes" | samme: X25519MLKEM768, "the connection stays secure as long as either holds" | S |
| Trin 5 (panelet): "Ingen ved, om og hvornår det sker i virkeligheden, og ingen har bevist, at den nye lås holder" | Wikipedia "Post-quantum cryptography": "currently thought, but not proven, to be secure". At der ingen er i dag: punkt 3 øverst | RS |
| Trin 5: "et andet regnestykke, som ingen kender en brugbar genvej til" ("brugbar" fra 1. januar 2027, se afsnit 5) | Wikipedia "Post-quantum cryptography": "currently thought, but not proven, to be secure" | RS |

- **Den grønne lås bliver siddende på hylden,** men ingen tekst må sige eller antyde, at den aldrig kan åbnes. Årene har intet tal, for ingen ved hvornår.

## 9. Slå op igen, når teksterne rettes
NSA's egen side og hvad der siden er kommet frem (www.nsa.gov er ikke åben), rekorden med Shor (21), rekorden for almindelige computere (270 cifre), Cloudflares tal, og om Falcon og HQC er færdige.

## 10. Laboratoriet, kortene og opsamlingen (L2b)
*Faktatjekket 25. december 2026, før turen kom frem for alle. Teksterne er valgt af orkestratoren 25. december 2026, kan ændres af jer. S, RS og U som øverst.*

| Tekst | Resultat | Kilde | |
|---|---|---|---|
| "På papiret gør den en nøgle på 256 bit cirka lige så svær at finde, som en på 128 bit er for en almindelig computer. I praksis regner man med, at den hjælper endnu mindre" | **Rettet** (før uden "på papiret" og "i praksis") | Wikipedia "Grover's algorithm": 256 bit "in roughly 2^128 iterations". csrc.nist.gov, PQC FAQ: "quite likely that variants of Grover's algorithm will provide no advantage" | S |
| "Er nøglen lang nok, regner man med, at koden holder" | OK | NIST IR 8547 (den færdige, 2026) afsnit 4.1.3: "significantly less vulnerable", og NIST venter ikke at skulle skifte dem | S |
| "Så vidt man ved, kan den ikke åbne alt" | **Rettet** (før "Den kan ikke åbne alt"): Hvilke koder nyheden fra december rammer, er ikke offentligt | afsnit 5 | RS |
| "et mønster af prikker … i hundredvis af retninger i stedet for to" | OK | FIPS 203: 𝑛 = 256 tal gange 2, 3 eller 4 (512 til 1024, som navnene ML-KEM-512, -768 og -1024). blog.cloudflare.com, "a beginner's guide to lattice cryptography": "easy in two dimensions, it gets harder in higher dimensions" | S |
| "SLH-DSA … bygger på et andet regnestykke. Den er en reserve, hvis ML-DSA viser sig at være svag" | **Rettet** (før "noget andet" og "klogt med to slags") | nist.gov, 13. august 2024: "based on a different math approach than ML-DSA, and it is intended as a backup method in case ML-DSA proves vulnerable" | S |
| Rivest, Shamir og Adleman 1977, Cocks 1973 og hemmeligt til 1997, Diffie og Hellman 1976 | OK | Wikipedia "RSA cryptosystem", "Clifford Cocks" og "Public-key cryptography" | RS |
| 270 cifre (19. september 2026) og 21 (2012) | OK, stadig rekorderne | Wikipedia "Integer factorization records" | RS |
| "I december 2026 har maskinerne hos IBM, Google og Quantinuum 98 til 156 qubits" | **Rettet** (før "de største maskiner i drift") | [kvantecomputeren.md](fakta-kvantefysik/kvantecomputeren.md) | S |
| "Mange af de gamle låse bruger andre regnestykker end primtal, og en stor nok kvantecomputer kunne også åbne dem" | **Rettet** (før "mange rigtige låse" og "de fleste af dem": tre ud af fire besøg hos Cloudflare bruger nu en ny lås) | Wikipedia "Post-quantum cryptography": de tre regnestykker, som Shors metode løser | RS |
| "Ingen har bevist, at låsene holder … ingen offentligt kendt måde at åbne dem hurtigt på med de computere, der findes i dag" | **Rettet** (en stor kvantecomputer ville have en hurtig vej til de gamle) | samme | RS |
| "Som regel låser man kun en lille, tilfældig nøgle" og "Rigtige låse blander noget tilfældigt i" | OK | Wikipedia "Public-key cryptography" (hybrid cryptosystems) og "RSA cryptosystem" (padding) | RS |
| "Vil du vide mere?": n, e, d, resten 1 ved (p − 1) · (q − 1), og rytmen med lige og ulige længde | OK | regnet (`tests/kvante-laas-egen.mjs`) | S |
| Trin 5: "Derfor er man i gang med at skifte til nye låse" | **Rettet** (før "Derfor får nye beskeder nye låse nu", men ikke alle gør) | blog.cloudflare.com: 73 % | S |
| Opsamlingen: "Beskeder og netbank er beskyttet af regnestykker, som er svære at regne baglæns. En stor nok kvantecomputer kunne gøre det ved de gamle låse" | **Rettet** fra drejebogens "som ingen kender en hurtig vej tilbage i" (Shors metode er en) | afsnit 2 og 3 | RS |
| Ordbogen: kryptering, primtal og kvantesikker kryptering | OK. "Sikker" forklares som "så vidt man ved" | afsnit 1 og 4. 12 = 2 · 2 · 3 er regnet | RS |

- **Udeladt:** Nyheden fra december 2026 (afsnit 5). `www.nsa.gov` var ikke åben 25. december 2026, og jeres svar var: kun med NSA's egen side og en uafhængig kilde.
