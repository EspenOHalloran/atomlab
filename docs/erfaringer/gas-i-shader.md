# Erfaringer: gas og tåger i en shader

*Supernovaens sky, 24. december 2026 ([koden](../kode/supernova.md), [før og efter](../introtur/supernova.jpg)).*

- **Tegn det dyre én gang i et kort, og genbrug det.** Gas, der flyver lige ud, beholder sin form og bliver bare større. Trådene (seks runder støj, bøjet tre gange) tegnes derfor i en terning med seks sider, mens stjernen lever, og skyen slår kun op i den én gang pr. pixel og skal. Det gav fine tråde på tabletten også.
- **Tråde er der, hvor støjen er nul:** `exp(-|støj| · 46)` giver en tynd streg, og lidt af `exp(-|støj| · 9)` giver et skær om den. Lad hver finere runde sidde på den forrige, så de små tråde gror ud af de store. Bøj punktet først, ellers bliver det en labyrint.
- **Dybde kræver, at noget dækker:** Lys, der kun lægges sammen, bliver fladt og hvidt. Tegn den fjerne halvdel udefra og ind og den nære indefra og ud, og lad tætte tråde dæmpe det bagved.
- **Huller er lige så vigtige som gas.** Med gas over det hele lignede skallerne balloner. Med huller, man ser ind igennem, lignede de en rigtig rest.
- **Flere lag er ikke altid bedre:** Syv skaller med hver sit mønster lignede garn, og tablettens fire var kønnere. Løsningen på pc var at lade dem følges to og to.
- **Buler skal være bløde** (små udgaver af kortet og fire opslag). Skarpe buler ligner krøllet papir. Lad kanten tone ud (`smoothstep` på vinklen mod kameraet), for gas har ingen skarp kant.
- **Sæt et loft over lyset** (`lys / (1 + lys)`), før gløden får det. Første udgave var helt hvid.
- **Et lysglimt med `blødTekstur` ligner en grå skive,** når det bliver stort. `skærTekstur` toner ud uden kant.
- **Sammenlign med rigtige billeder først** (Krabbetågen og Cassiopeia A fra esahubble.org), og skriv, hvad der mangler. Det gav listen: tråde, huller, dybde og lys indefra. Wikimedias API sagde stop efter få kald, så hent billederne ét ad gangen fra ESA.

## Kæmpestjernens overflade (25. december 2026, [koden](../kode/supernova.md))
- **Cellestøj alene ligner revnet lava eller fliser.** Den første udgave havde små celler oven på de store. Det hjalp at beholde cellerne til de store bobler og lave det små af almindelig støj, der bøjer sig selv (domain warping), og at lade renderne være mørkerøde og ikke sorte.
- **For meget bøjning giver fingeraftryk:** Bøjes støj med en anden støj ganget med ca. 2, kommer der kurver som i træ. Hold det under ca. 1.
- **En ujævn kant skal kun have blød støj.** Buler hver boble ud for sig, får stjernen kanter som en asteroide.
- **En blød kant uden gennemsigtighed:** Lad randen og disen bag den have præcis den samme farve, der hvor de mødes.
- **Noget, der vokser inde i en ujævn kugle, stikker ud igen** (chokbølgens kugle blev til en bleg plet med skarp kant i introturen). Lad den stoppe inden, og lad overfladen selv vise resten. Tag billeder lige før og lige efter hvert skift, ikke kun midt i.
- **Et mønster i verdens retninger** (`mat3(modelMatrix) * position`) bliver stående, når nettet drejer. Så kan to udgaver af den samme ting (hel og skåret op) bytte plads, uden at det ses.
- **Artikler på arxiv.org kan læses direkte** (`curl` og `pdftotext`), også når ESO's og ALMA's egne sider er spærret i miljøet. Tabeller og figurer i dem er bedre end pressebilleder, når en shader skal have tal.
