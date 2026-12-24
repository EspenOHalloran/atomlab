# Eftersyn af Einsteins bog (24. december 2026)

*Samme eftersyn som opgave 3-7 i [prompt-ti-minutter.md](../prompt-ti-minutter.md), lavet af Opus. Kun læst, intet er rettet, og ingen tests er kørt. Linjenumrene gælder `origin/main` ved `5f9bb0ec`. "data" er `js/data/opdagelser/einstein.js`, "forløb" er `js/data/forloeb/einstein.js`, og "tegning" er `js/bog/einstein.js`.*

**Gennemgået:** alle tekster i data og forløb, regnestykkerne (kørt i Node), det meste af tegningens kode (læst, ikke kørt i en browser) og faktafilen.
**Mangler:** udseendet i browseren og på telefon, `js/bog-ligning.js` og `js/bog-regnestykke.js`, `fakta-einstein-bog-tekster.md`, de tyske sider (afskrifterne er **ikke** holdt op mod billederne) og de første ca. 570 linjer af tegningen (kun set med `grep`).

**Kort sagt:** Tallene holder. Én oplysning er forkert (fund 6), to steder modsiger bogen sig selv (fund 4 og 5), og turens vigtigste "derfor" mangler et led (fund 3). GPS-fejlen på 10 km (fund 1) står i mange kilder, men passer ikke, når man regner efter.

## Fundene, det værste først

### 1. "Din GPS ville tage ca. 10 km fejl om dagen" passer næppe (forløb:114)
- **Står:** "Uden rettelse ville din GPS tage ca. 10 km fejl om dagen." I tegningen glider prikken "du" 10 km væk (tegning, `tegnKort`).
- **Galt:** 38 milliontedele sekund gange lysets fart er 11,5 km, men det er fejlen i **afstanden til hver satellit**. Går alle satellitternes ure lige meget forkert, opdager modtageren det som en fejl i sit eget ur, og stedet bliver næsten rigtigt.
- **Kilde:** Regnet i Python med otte satellitter: Er alle ure 38,5 µs foran, bliver stedet under 1 meter forkert og modtagerens ur 11,5 km (i lysvej). Er urene rettet på forskellige tidspunkter i løbet af et døgn, bliver stedet flere km forkert. Kilderne er uenige: Physics Today skriver over 11 km navigationsfejl på et døgn, og GPS World skriver, at stedet ikke bliver påvirket (begge kun set som søgeresultat, gpsworld.com er lukket i miljøet).
- **Forslag:** "Uden rettelse ville afstanden til satellitterne blive målt ca. 10 km forkert for hver dag." Tegningen kan blive, hvis "Ærligt talt" siger, at prikken viser fejlen i afstanden.
- **Skal rettes med:** `js/kosmos/rumtid.js` 18 og 46, `js/data/ordbog.js` 578 og kommentarerne i data:106-108 og 128. Bør afgøres af jer eller en session med tid til at læse kilderne, for den står flere steder.

### 2. "Du har selv læst de tre ligninger", før man har læst dem (forløb:19)
- **Står:** Kernesætningen slutter: "Du har selv læst de tre ligninger på hans egne sider."
- **Galt:** Den står i "Det så du" lige efter turen (`js/forloeb.js` 399 og 669). Ligningerne kommer først på de næste sider, og kortet spørger lige efter: "Men hvordan skrev han det?" (data:56).
- **Forslag:** Slet sætningen, eller skriv: "På de næste sider kan du læse de tre ligninger, som han selv skrev dem." Kernesætningen er jeres valg, så spørg først.

### 3. Turens "derfor" mangler et led (forløb:41 og 65)
- **Står:** Trin 1: "Lyset bliver ikke hurtigere af, at toget kører". Trin 2: "Når lyset er lige hurtigt for alle, kan tiden ikke være det."
- **Galt:** Trin 1 viser kun, at **lampens** fart er ligegyldig, set fra perronen. Det gælder også lyd: Den bliver heller ikke hurtigere af, at toget kører. Det, der tvinger tiden til at ændre sig, er, at en passager i toget måler **samme fart** som dem på perronen. Det siges ikke i turens trin.
- **Forslag:** Til "Så" i trin 1: "… Og det mærkelige: En, der sidder i toget, måler præcis den samme fart." Eller som slutning på "Hvorfor er lyset ikke som en bold?" (forløb:47), hvis der ikke er plads på telefonen.

### 4. "G er et mål for, hvor krum rumtiden er", men G er 0 rundt om Solen (data:702 og 679)
- **Står:** 702: "Et mål for, hvor krum rumtiden er." 679: "Ti ligninger for tyngdefeltet, hvor der ikke er noget stof", altså G_im = 0. "Med dem regnede han Merkurs bane".
- **Galt:** Så må rumtiden være flad, hvor Merkur og satellitten er. Men den krummer dér. G_im (Ricci-tensoren) er kun **en del** af krumningen.
- **Kilde:** Siden selv, formel (2), og data:641. At krumningen uden om en stjerne ikke er 0, selv om Ricci-tensoren er, er almindelig lærebogsstof (ikke slået op her).
- **Forslag:** 702: "En del af rumtidens krumning: den del, som stoffet lige dér bestemmer. Uden om Solen er den 0, selv om rumtiden stadig krummer." Ret også `drejebog-einstein.md` 165 og `fakta-einstein-bog.md` 120.

### 5. Merkurs bane blev målt før, ikke efter (data:813, 831 og 877)
- **Står:** "Einstein regnede, og andre målte efter: … og Merkurs bane", "Andre målte efter" og "Målingerne kom bagefter".
- **Galt:** Bogen siger selv i data:770, at Le Verrier fandt drejningen i 1859 og Newcomb de 43″ i 1882. Det var en gammel gåde, som ligningerne løste.
- **Forslag:** 813: "Einstein regnede, og målingerne passer: Urene …". 831: "Merkurs bane var en gammel gåde: Den drejer 43 buesekunder …, og det passede præcis med Einsteins ligninger." 877: "De fleste målinger kom bagefter, …".

### 6. "Et år før man plejede" skal være to (data:862)
- **Står:** "Som 16-årig, et år før man plejede, dumpede han den almene del af optagelsesprøven".
- **Galt:** Man skulle normalt være 18.
- **Kilde:** Einsteins samlede papirer (Princeton): Han fik lov, "although he is two years under the regular age of admission" (kun søgeresultat, siden kunne ikke læses automatisk). Wikipedia "Albert Einstein" (kun det afsnit læst) siger 16 år og intet om den normale alder.
- **Forslag:** "Som 16-årig, to år yngre end reglerne sagde, …". Ret også `fakta-videnskabsfolk.md` 169 og `drejebog-einstein.md` 222.

### 7. T er ikke "summen af alle T_im" (data:706)
- **Galt:** Formel (5) på siden ganger hvert T med et g, før der lægges sammen. Uden det giver summen noget andet.
- **Forslag:** "T uden små bogstaver er ét samlet tal, regnet ud af alle T_im og g_im."

### 8. Regnestykket siger "i turen" om farter, man måske ikke prøvede (data:179)
- **Står:** "Det viste uret "Fløjet" i turen", også når man vælger 10, 50 eller 99 %.
- **Forslag:** "Det viser uret "Fløjet" også, når du sender det af sted med den fart."

### 9. Fagord uden forklaring
- **"µs"** ved satellittens ur (tegning:1242). Teksten under siger "milliontedele sekund", men tegnet forklares ikke. Forslag: "+38 milliontedele s", hvis der er plads.
- **"Periheldrejning"** (data:757, 760 og 762). Forslag i 757: "(at banens nærmeste punkt på Solen langsomt flytter sig)".
- **"Erg"** (data:496 og 516) forklares først i en lukket boks (570). Forslag i 516: "i erg (en gammel, meget lille enhed)".
- Hverken "perihel", "erg", "joule" eller "buesekund" findes i Ordbogen.

### 10. Det samme siges flere gange
- V i dag er c, og c kom i 1907: data:339, 357, 411, 517 og 599. **Forslag:** Slet 1907 i 599.
- ½-leddet på den anden side og Λ fra 1917: data:714 og 782. **Forslag:** Slet 782.
- Feltligningen den 25. november 1915: data:627 og 868. **Forslag:** Slet 868.

## Tjekket, og det holdt
- **Urene:** 19,9 · 17,3 · 9,9 og 2,8 sekunder ved de fire farter, den lette og den rigtige formel, 4,3 sekunder pr. døgn ved 1 % og 0,000 000 000 37 sekund ved 100 km/t.
- **Energien:** 4 milliardtedele gram, Solens 4,3 millioner ton i sekundet, 28,5 år, 28.500 år og 28,5 millioner år, og Solens tab på 4,6 milliarder år (ca. 0,03 %).
- **GPS-uret:** +45,7 og −7,2, i alt 38,5 milliontedele sekund pr. døgn, og de to er lige store ved ca. 3.200 km. De 38 står også hos GPS World (søgeresultat).
- **Tyngden:** 1,75″ ved Solen og 43″ for Merkur (42,98″), 16 felter, 6 dobbelte og 10 forskellige. Leddet med T kom mellem 18. og 25. november (søgeresultat, Weinstein).
- **Ækvatoruret:** Alle ure ved havets overflade går lige hurtigt (søgeresultat, GPS World).
- **1933:** Bainbridge viste, at forsøget med lithium passede med E = mc² (søgeresultat). "En halv procent" er **ikke** bekræftet af andre end Wikipedia, og det er håndskriftet fra 1912 heller ikke.
- **Sidde fast:** Ingen tilstand fundet i trin 1-4 eller laboratoriet, hvor man ikke kan komme videre (kun læst i koden). Er toget kørt forbi den sidste lygte, kommer der et nyt.
- **Oversættelserne:** Ingen meningsfejl fundet, når dansk holdes op mod den tyske tekst i data.
