# Faktagrundlag: Liv (DNA og livets begyndelse)

*L0 i [planen for Liv](plan-liv.md). Lavet 9. november 2026: Tre hjælpeagenter (Opus, effort xhigh) slog påstandene op i kilderne, og Opus vurderede dem bagefter (afsnittet "Opus' vurdering" nedenfor). Tjekket af Fable 5.2 12. november 2026 ([E5-liv.md](fable/E5-liv.md)). Opus' vurdering af fundene står i [E5-noter.md](fable/E5-noter.md), og rettelserne står ved påstandene ("Fable E5").*

| Del | Emne | Fil |
|---|---|---|
| A1 | DNA: opbygningen (stigen, hydrogenbindinger, atomer pr. basepar, 1BNA) og genomet (tal, gener, "skrald", chimpanser, celler) | [fakta-liv/dna-stigen.md](fakta-liv/dna-stigen.md) |
| A2 | DNA: opskriften (fra DNA til protein, seglcelle, laktase), kopien, historien (Franklin, Watson og Crick), fælderne og det usikre for hele del A | [fakta-liv/dna-opskriften.md](fakta-liv/dna-opskriften.md) |
| B | Livets begyndelse: hvad er liv, tidslinjen, Miller-Urey, byggesten fra rummet, spejlbilleder, RNA-verdenen, hinder, hvor det begyndte, og om nogen har lavet liv | [fakta-liv/begyndelsen.md](fakta-liv/begyndelsen.md) |
| C | Liv i rummet: Cheyava Falls, fund der ikke holdt, månerne med hav, og hvordan man leder | [fakta-liv/rummet.md](fakta-liv/rummet.md) |

Læs kun den fil, du skal bruge. Før en tekst kommer med i programmet, skal den stadig gennem `/faktatjek` (mod disse filer), og påstande mærket **Ret sikker** eller **Usikker** skal skrives forsigtigt eller slås op igen.

## Opus' egne opslag (9. november 2026)
- **Begyndelsen af genet for hæmoglobin (HBB), til "Læs selv" i L2.** NCBI RefSeq NM_000518.5 (*Homo sapiens hemoglobin subunit beta (HBB), mRNA*), hentet som GenBank-tekst fra `https://www.ncbi.nlm.nih.gov/sviewer/viewer.fcgi?id=NM_000518.5&db=nuccore&report=gbwithparts&retmode=text`. Den kodende del (CDS) er base 51-494: 147 aminosyrer og stopkodonet TAA. De første ti kodoner er **ATG GTG CAT CTG ACT CCT GAG GAG AAG TCT** (M V H L T P E E K S). En oversættelse med standardkoden giver præcis NCBI's egen `/translation` for alle 147 aminosyrer (tjekket med et lille script). **Sikker.**
  - **Seglcellen:** Kodon nr. 7 er GAG (glutaminsyre). GTG giver valin. Det kaldes traditionelt "position 6", fordi den første methionin fjernes i det færdige protein (NCBI's note: "N-acetylvaline" som første aminosyre). NCBI: "Mutant beta globin causes sickle cell anemia". Selve skiftet GAG → GTG og malaria står med kilde i [del A2](fakta-liv/dna-opskriften.md). **Sikker.**
  - **Til tests i L2:** De ni første kodoner skal give MVHLTPEEK, og GAG → GTG i kodon 7 skal give V.
- **"Kromosomer ligner et X."** Wikipedia "Chromosome" (med Alberts' lærebog som kilde): "Normally, chromosomes are visible under a light microscope only during the metaphase of cell division, where all chromosomes are aligned in the center of the cell in their condensed form". Figuren af X'et er "a duplicated and condensed metaphase eukaryotic chromosome" (to ens kopier, der hænger sammen på midten). Resten af tiden er DNA'et viklet om proteiner (histoner) som kromatin. **Ret sikker** (sekundær kilde med henvisning til Alberts). Tjek den med Alberts i L1.
- **Kromosomet og perlerne (tjekket i L1, 9. november 2026).** OpenStax Biology 2e, 10-1 ("short stretches of the DNA double helix wrap around a core of eight histone proteins", "The beadlike, histone DNA complex is called a nucleosome", "A DNA molecule in this form is about seven times shorter than the double helix without the histones, and the beads are about 10 nm in diameter, in contrast with the 2-nm diameter of a DNA double helix", "DNA packing reaches its most condensed state during metaphase in mitosis", "After replication, the chromosomes are composed of two linked sister chromatids ... The connection between the sister chromatids is closest in a region called the centromere"). **Sikker.** Det bekræfter fælden om X'et ovenfor (Alberts på NCBI Bookshelf gav stadig reCAPTCHA, så OpenStax blev brugt i stedet).
- **Bogstaverne til "Skriv LIV":** De 20 almindelige aminosyrer har bogstaverne A C D E F G H I K L M N P Q R S T V W Y. B, J, O, U, X og Z er ikke blandt dem (O og U bruges til de to sjældne, pyrrolysin og selenocystein, og B, J, X og Z er koder for "en af flere"). L = leucin, I = isoleucin, V = valin. Wikipedia "Amino acid" (tabellerne over koderne, wikiteksten hentet 9. november 2026): Selenocystein = "Sec, U", pyrrolysin = "Pyl, O", og pladsholderne "Any / unknown … X", "Asparagine or aspartate … Asx, B", "Glutamine or glutamate … Glx, Z" og "Leucine or isoleucine … Xle, J". **Sikker** (almindelig lærebogsviden, her bekræftet i en sekundær kilde).

## Opus' opslag og faktatjek til L2 (10. november 2026)
*Til "Fra opskrift til protein" (aflæsningen, ribosomet, kodehjulet, "Læs selv" og "Skift et bogstav"). Kilderne blev åbnet i miljøet. Teksterne står i `js/data/liv/protein.js`, `js/data/hvorfor.js` (`livSegl`), `js/data/ordbog.js` (8 ord) og `index.html`.*
- **Hele den kodende del af HBB:** NCBI NM_000518.5 (samme adresse som ovenfor), base 51-494, 444 baser. Oversat med standardkoden giver den præcis NCBI's `/translation` (147 aminosyrer) og slutter med TAA. Står i `js/data/liv/gener.js` og testes i `tests/liv.mjs`. **Sikker.** (eutils.ncbi.nlm.nih.gov er lukket, så antallet af exoner i HBB blev ikke slået op. Teksten siger kun "delt i flere stykker".) **Fable E5 (12. nov. 2026):** NCBI's post har tre exoner, og RNA'et er 628 baser, hvoraf de 444 er opskriften. Programmet siger nu "delt i tre stykker".
- **Aflæsningen:** OpenStax 15-2: "The region of unwinding is called a transcription bubble", "Transcription always proceeds from the same DNA strand for each gene, which is called the template strand", "The mRNA product is complementary to the template strand and is almost identical to the other DNA strand, called the nontemplate strand, or the coding strand". OpenStax 15-3: "RNA polymerase II ... synthesizes all protein-coding nuclear pre-mRNAs". **Sikker.**
- **Ribosomet og budbringerne:** OpenStax 15-5: "A ribosome is a complex macromolecule composed of structural and catalytic rRNAs, and many distinct polypeptides", "The ribosome consists of a large and small ribosomal subunit", "charged tRNAs enter the Acceptor site, and the anticodon on the tRNA base pairs with the codon in the mRNA", "transfer the tRNA with the growing polypeptide to the Peptidyl-tRNA binding site and allow the empty tRNA to exit at the Exit site", "Termination of translation occurs when a nonsense codon (UAA, UAG, or UGA) is encountered", "there are no tRNAs corresponding to the STOP codons, the Release Factor protein enters", "The complete mRNA/poly-ribosome structure is called a polysome". **Sikker.**
- **Hæmoglobin:** OpenStax 39-4: "made of four subunits: two alpha subunits and two beta subunits", "binds one oxygen molecule, allowing each hemoglobin molecule to bind four oxygen molecules". OpenStax 3-4: "The beta (β)- chain of hemoglobin is 147 amino acids in length". **Sikker.**
- **Foldningen og aminosyrernes slags:** OpenStax 3-4: "valine, methionine, and alanine are nonpolar or hydrophobic", "serine, threonine, and cysteine are polar", "The side chains of lysine and arginine are positively charged", "the nonpolar amino acids' hydrophobic R groups lie in the protein's interior; whereas, the hydrophilic R groups lie on the outside". De øvrige er sat i grupper som i Lehninger (G, A, V, L, I, M, F, W, P skyr vand, S, T, C, Y, N, Q kan lide vand, K, R, H plus, D, E minus). Histidin er kun plus en del af tiden (står i koden). **Sikker** for gruppernes idé, forenklet for histidin og tyrosin.
- **Seglcellen:** OpenStax 3-4: "hemoglobin molecules form long fibers that distort the biconcave, or disc-shaped, red blood cells and causes them to assume a crescent or 'sickle' shape, which clogs blood vessels" og "In sickle cell hemoglobin glutamate is replaced by valine". At man skal have genet fra begge forældre for at blive syg (og at bærere sjældnere får svær malaria, Hedrick 2011) er almindelig lærebogsviden. **Ret sikker** for den første del (ikke citeret ordret).
- **Koden:** "Under fem år" efter 1961 kendte man hele koden (nobelprize.org, "Less than five years later", del A2). Leucin har seks kodoner (UUA, UUG og CUN), talt i standardkoden. **Sikker.**
- **Rettet i faktatjekket:** "Fem år senere" → "Under fem år senere". "Nogle skift gør ingenting" om et skift, der giver en anden aminosyre → "Nogle af den slags skift betyder næsten intet". "Genet er almindeligt, hvor der er meget malaria" blev ikke skrevet (ikke slået op).

## Opus' vurdering af del A, B og C (9. november 2026)
**Samlet:** Alle tre dele er grundige og ærlige om, hvad der kun er set i en sekundær kilde. Udregningerne er regnet efter (atomer og masse pr. basepar, 2 m DNA, 33 km, 8 år for én kopigaffel, 53 min pr. gaffel, ca. én ny mutation pr. 87 millioner, 4,2 % for chimpanser, 0,13-0,16 % mellem mennesker), og de passer. Planen er rettet efter rettelserne nedenfor.

**Stikprøver, som Opus selv har åbnet i kilden** (ordret som i filerne):
- Del A: Cobb og Comfort 2023 (Nature: "Franklin was no victim in how the DNA double helix was solved") og Yakovchuk m.fl. 2006 (PMC1360284: "base-stacking is the main stabilizing factor in the DNA double helix").
- Del C: Jim Bell hos Planetary Society ("perhaps the best evidence yet for preserved traces of ancient life on Mars, but certainly not a slam dunk"), Sean Duffy ("the closest we have ever come to discovering life on Mars") og NASA's definition af et muligt biospor (begge fra NASA's meddelelse 10. september 2025).
- Del B: **QT45** (ribozymet, der kan lave sin modstreng og en kopi af sig selv, Science, februar 2026) kunne ikke åbnes (PubMed og PMC gav reCAPTCHA, UCL Discovery Cloudflare). Titlen ("A small polymerase ribozyme that can synthesize itself and its complementary strand"), laboratoriet (MRC LMB i Cambridge) og hovedpointen passer i flere søgeresultater (astrobiology.com 16. februar 2026, UKRI). Ifølge dem er de to trin endnu ikke sat sammen til en hel cyklus, og kopieringen er langsom og giver lidt. **Ret sikker.** Slås op i artiklen før L5. **Fable E5 (12. nov. 2026):** Nu sikker, se [begyndelsen.md](fakta-liv/begyndelsen.md) afsnit 6.

**Rettelser, der ændrer planen:**
- **6,1 milliarder basepar i en celle** (2 × 3,055, en kvinde), ikke 6,2 (del A1, fælde 9).
- **DNA-kopien hos mennesker går ca. 25 baser i sekundet pr. gaffel** (17-50), ikke 50-100 (del A2). Bakterier: ca. 1.000.
- **Ribosomet hos os: ca. 5-9 aminosyrer i sekundet**, ikke 2 (kun Wikipedia, **Ret sikker**).
- **1BNA er bøjet, har 9,8 basepar pr. omgang og nok ingen H-atomer.** Stigen bygges af de ideelle tal, og 1BNA bruges kun til atomernes pladser i ét par. H skal regnes ud eller udelades (del A1).
- **Kæder på ler: op til 55 led, men kun med kemisk "aktiverede" byggesten** og mange fodringer (Ferris 1996, del B).
- **Ryugu: 15 sikre og 5 usikre aminosyrer**, Murchison ca. 70 (del B). Alle fem baser er nu fundet i meteoritter og i Bennu. Bennu har også ribose, men ingen deoxyribose (NASA, december 2025).
- **"Det bedste spor": Alle kilder siger "på Mars".** At intet andet sted har et stærkere spor, er vores sammenfatning (Venus og K2-18b er omstridte). Skriv "det stærkeste spor af liv, der er fundet på Mars" (del C). **Fable E5 og jeres valg 12. november 2026:** "**måske** det stærkeste spor …" (Bells egne ord: "perhaps the best evidence yet").
- **CoLD-skalaen:** NASA kaldte Cheyava Falls trin 1 i 2024. Hovedforfatteren mener selv trin 3. En rover kan højst nå trin 3 af 7 (del C).
- **Enceladus: fem af de seks CHNOPS er fundet, svovl kun måske** (del C). Programmets tekst om Enceladus (`js/data/sider/saturn.js`) siger kun "salt, organiske stoffer og fosfat" og er fin.
- **Minik Rosing er grønlænder** (professor i København) og selv medforfatter på kritikken af Isua-fossilerne (del B). **Poul Nissen** fra Aarhus er førsteforfatter på artiklen fra 2000, der viste, at ribosomets kerne er RNA (del B): en god dansk vinkel.
- **De fleste danskere kan tåle mælk: ca. 94 %** (Juhl m.fl. 2018, 20.416 voksne danskere). Den ældste kendte bærer er fra ca. 4.700 f.Kr. (del A2).

**Skal slås op, før teksterne skrives** (står under "Ikke fundet" i hver fil): Darwins ordlyd i Darwin Correspondence Project (domænet `www.darwinproject.ac.uk` er lukket), årstallet 1994 for NASA's definition, "kopien tager ca. 8 timer" (ikke fundet, skriv "nogle timer"), bananen (brug den ikke) og om 1BNA har H-atomer.

**Adgangen** skiftede i løbet af dagen: PubMed, PMC og NCBI Bookshelf gav reCAPTCHA i perioder (ikke forsøgt omgået), og nature.com virkede kun med `?error=cookies_not_supported`. Lærebøgerne på NCBI Bookshelf (Alberts, Lodish og Berg) blev derfor ikke brugt. OpenStax Biology 2e var hovedkilden for det grundlæggende.

## De vigtigste fælder
*Hele listerne med kilder står i hver fil: del A2 afsnit 6, del B afsnit 10 og del C afsnit 5. De vigtigste er også skrevet i [erfaringer/fakta-faelder.md](erfaringer/fakta-faelder.md).*
- "DNA er en tegning af kroppen." Mere en opskrift (A2).
- "Det meste DNA er skrald" og "80 % har en funktion" (ENCODE). Begge er for skarpe: Ca. 8 % er bevaret af evolutionen, og forskerne er uenige (A1).
- "Det er hydrogenbindingerne, der holder DNA sammen." Stablingen af baserne giver det meste. Hydrogenbindingerne afgør, hvem der passer sammen (A1).
- "98 % chimpanse" og "99,9 % ens" uden forbehold. Det gælder enkeltbogstaver (A1).
- "Watson og Crick stjal Franklins billede, og det gav dem svaret." For enkelt. Hun var en ligeværdig del af arbejdet, men de brugte hendes data uden at spørge (A2).
- "Forskerne har lavet kunstigt liv" (Venter 2010). Genomet kom ind i en celle, der levede i forvejen (B).
- "Millers forsøg viste, hvordan livet opstod." Han fik byggesten, og luften var nok en anden (B).
- "LUCA var den første celle" og "levede for præcis 4,2 milliarder år siden" (B).
- "Meteoritterne forklarer, hvorfor liv er venstrehåndet." Bennu og Ryugu har lige meget af begge (B).
- "Perseverance har fundet liv" og "det bedste spor i hele rummet". Et muligt biospor, og kilderne siger "på Mars" (C).
- "Alle seks CHNOPS er fundet på Enceladus." Svovl kun måske (C).
- "Kromosomer ligner et X." Kun lige før cellen deler sig (Opus' opslag ovenfor).

## Ribosomet og budbringerne (Liv PR 3b, 1. januar 2027)
- **Formen:** Den lille del har hoved og krop, og kroppen har to fødder, skulder og platform. Hovedet har en spids, der minder om et fuglenæb. Den store del har midterknolden, L1-stilken og P-stilken. Kæden forlader ribosomet gennem en smal tunnel i den store del (Wikipedia "Eukaryotic ribosome", **Ret sikker**, kun én kilde). Tallet for proteiner er ikke slået op og står ikke i programmet.
- **Størrelsen:** 250-300 Å i eukaryoter (Wikipedia "Ribosome"). Et ord på tre bogstaver er tegnet langt for stort i forhold til det, og det står i "Ærligt talt".
- **Budbringeren** er RNA, og alle har en L-form, der passer i P- og A-pladsen (Wikipedia "Transfer RNA"). OpenStax 15-5: "The tRNAs are structural RNA molecules".
- **Flere ribosomer på det samme RNA:** "Multiple ribosomes move along the coding region" (Wikipedia "Polysome"), og OpenStax 15-5 kalder det et polysom.

## Proteinet (Liv PR 3a, 1. januar 2027)
- **Strukturen:** 2DN2, menneskets hæmoglobin uden ilt, røntgen, 1,25 Å (Park, Yokoyama, Shibayama, Shiro og Tame 2006, J. Mol. Biol. 360:690, DOI 10.1016/j.jmb.2006.05.036, læst i filens hoved). Valgt frem for 1A3N (1,80 Å) og 2DN1 (med ilt, men kun to af de fire kæder i filen). Data er under CC0 1.0 ([RCSB](https://www.rcsb.org/pages/usage-policy)).
- **"De fleste" gule er inde i midten** (regnet på 2DN2, β-kæden alene med sit hæm): 55 af 82 vandskyende har under 20 % af overfladen fri (i hele molekylet 63). Af de ladede er det 4 af 38. Sidegruppernes afstand til midten er i snit 12,8 Å (skyr vand), 15,9 (kan lide vand), 17,0 (plus) og 18,2 (minus).
- **Det første M klippes af tidligt, mens kæden vokser:** "This methionine is removed during the early stages of chain growth" (Jackson og Hunter 1970, [Nature 227:672](https://www.nature.com/articles/227672a0), kaninens α og β). Hos mennesket sker det også undervejs, men lidt senere (Suzuki og Itano 1973). Begge kun læst som resumé.
- **Kæden begynder nok at folde sig på ribosomet:** α-kædens første 86 aminosyrer kan binde hæm, mens de sidder på ribosomet (Komar m.fl. 1997, JBC 272:10646, [resumé](https://facultyprofile.csuohio.edu/en/publications/cotranslational-folding-of-globin-7/)). Målt uden for celler og på α-kæden, derfor "nok".
- **Otte spiraler, hæm med jern, og ilten på jernet:** [PDB-101](https://pdb101.rcsb.org/motm/41) og [Proteopedia](https://proteopedia.org/w/Hemoglobin) (kun læst i søgeresultatet). Den tredje spiral (C) er en strammere slags i filen.
