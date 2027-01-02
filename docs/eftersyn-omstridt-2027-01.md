# Eftersyn af det omstridte stof (1. januar 2027)

*Lavet af Opus xhigh i stedet for Fable, efter [prompt-eftersyn-omstridt.md](prompt-eftersyn-omstridt.md). Kun fakta og ord: ingen trin, gæt eller scener er ændret. **S** = læst i kilden i dag, **U** = kun set i et søgeresultat.*

**Kort svar:** Teksterne holder. Jeg fandt ingen forkerte tal. Seks steder er gjort mere præcise. Det vigtigste er ordet "genvej" om de nye låse: Siden 30. november 2026 findes der på papiret en genvej for en kæmpestor kvantecomputer, men ikke en, der kan bruges mod låsene.

## Tjekket
| Emne | Dom |
|---|---|
| **Kvantecomputeren** (turen "Pilen på kuglen" og kortene `kvanteGodTil`, `kvanteLangt`, `kvanteFejl`, `kvanteUdseende`) | Tre ord rettet i turen. Kortene er gode, som de er |
| **Kryptering** (turen "Låsen, alle kan smække" og kortene `laasHvem`, `laasIkke`, `laasNye`, `laasLangt`) | To steder rettet i turen. Kortene er gode, som de er: "ingen kender en hurtig vej med så mange retninger" passer stadig |
| **Mørk energi** | Én sætning rettet. "Et spor" er den rigtige styrke for ca. 3 sigma. Mindretallet har den rigtige plads (et svar under "Vil du vide mere?" med modsvaret ved siden af). De tre bud står lige stærkt |
| **Før Big Bang** | God, som den er. De tre bud står lige stort, kortet siger, at der er flere, og det lover ikke et svar |

## Rettet
| Hvor | Før | Efter | Hvorfor |
|---|---|---|---|
| Låsen, trin 5 | "som ingen kender en genvej til, heller ikke med en kvantecomputer" | "som ingen kender en **brugbar** genvej til …" | 30. november 2026 kom der en kvantemetode mod det regnestykke, ML-KEM og ML-DSA bygger på. Den er kun hurtigere ved tal langt større end låsenes, og mod de rigtige låse er den langsommere end de gamle metoder. Cloudflare: "purely theoretical, and does not impact the security of deployed cryptosystems" ([blog.cloudflare.com/pq-is-still-safe](https://blog.cloudflare.com/pq-is-still-safe/), S; Wikipedia "ML-KEM", S) |
| Låsen, trin 3 | "Så ville det tage mange millioner år med de metoder, der er offentligt kendt" | "Så ville det tage **dagens computere** mange millioner år …" | Shors metode er også offentligt kendt, og trin 4 viser den. Uden ordene siger de to trin hver sit |
| Kuglen, trin 5 | "Bølgerne til de tre forkerte kasser slukkede hinanden" | "**Ved de tre forkerte kasser slukkede bølgerne hinanden**" | Der står én bølge over hver kasse, så det kunne læses, som om kasserne slukkede hinanden. Det er bidragene til den samme kasse, der går ud, som ved de mørke striber |
| Kuglen, trin 5, "Prøvede den alle kasser på én gang?" | "Sådan virker det ikke. Bølgen rammer alle fire kasser, men måler man …" | "**Ikke helt.** Bølgen rammer alle fire kasser, **men det er ikke nok:** Måler man …" | Et fladt nej fulgt af "bølgen rammer alle fire" modsiger sig selv |
| Kuglen, trin 2, "Er pilen så både 0 og 1?" | "Pilen peger i én bestemt retning, og retningen bestemmer chancen … Det hedder superposition" | "**Ikke helt:** Den peger i én bestemt retning, som afgør chancen … **Mellem op og ned** hedder det superposition" | Spørgsmålet fik intet svar, og en pil lige op er ikke en superposition af 0 og 1 |
| Mørk energi, trin 3 | "Svaret om mørk energi ventes i 2027" | "**Hvad hele kortet siger om** mørk energi, ventes i 2027" | Spørgsmålet over svaret er, hvad mørk energi *er*. Det får man ikke at vide af kortet |

## Fables spørgsmål
- **"Bølgen rammer alle fire kasser":** Ja, det kunne misforstås. Rettet (ovenfor).
- **"Flere gange har forskere bagefter vist, at en almindelig computer også kunne klare opgaven":** Fair. I december 2026 kom der to artikler mere, hvor Googles forsøg fra 2025 er regnet efter på almindelige computere (arXiv:2612.25068 og 2612.17283, resuméerne, S; ikke fagfællebedømt endnu). "Flere gange" siger ikke "hver gang", og det er rigtigt: Selv en skarp kritiker regner med én klar undtagelse (arXiv:2607.07530).
- **Gitrene:** Billedet (find den nærmeste prik) er rigtigt.
- **"Kvantesikker" lover for meget?** Nej. Ordbogen siger "så vidt man ved", og panelet siger, at ingen har bevist det.

## Nyt siden december 2026
- **Ingen ændring:** 21 er stadig rekorden med Shors metode og 270 cifre rekorden for almindelige computere (S). Magne ventes i drift i 2027 (U). IBM's Kookaburra er ikke fundet meldt leveret (U). LiteBIRD 2036 og Roman sendt op 30. august 2026 (S). Ingen nye svar fra DESI eller om det snoede mønster på arXiv til og med 29. december (S, søgning på titler og resuméer).
- **Mørk energi:** En prøve med ældre data ser helst en mørk energi, der er lige stærk (arXiv:2612.15935, S). Det ændrer ikke "et spor".
- **NSA-nyheden** er stadig udeladt med vilje. Det nyeste står i [fakta-kryptering.md](fakta-kryptering.md) afsnit 5.

## Kunne ikke tjekkes
- Tal, der ikke er nævnt her, er kun holdt op mod faktafilerne og regnet efter, ikke slået op igen i kilden.
- NSA's egen side og den uafhængige vurdering af gitrene (cirg.org) er lukket i miljøet.
- Wikipedia-siderne om BICEP/Keck og Simons-observatoriet svarede ikke i dag, så r < 0,036 er ikke læst igen. Afstemningens 68 % er læst i resuméet for mødet i København, men ikke i tabellen for de 1.675.
- **Part i sagen:** Metoden mod gitrene er fra Anthropic, og sessionen kører på en model derfra. Ordlyden bygger derfor på Cloudflare og Wikipedia.

## Forslag til jer (1 er lavet, 2 venter)
1. **Kernesætningen i "Pilen på kuglen"** siger "få de forkerte svar til at slukke hinanden". Mere præcist: "… finder svaret ved at få bølgerne til at slukke hinanden ved de forkerte svar." **Anbefaling: ja,** men det er turens hovedsætning, så I bestemmer. **Lavet: jeres ja 2. januar 2027.**
2. **En linje om metoden mod gitrene** under "Vil du vide mere?" på kortet "Hvad er de nye låse lavet af?". **Anbefaling: vent,** til den uafhængige vurdering kan læses. Teksten er rigtig uden.
