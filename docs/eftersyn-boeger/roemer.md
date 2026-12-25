# Eftersyn af Rømers bog (24. december 2026)

*Samme eftersyn som opgave 3-7 i [prompt-ti-minutter.md](../prompt-ti-minutter.md), lavet på ca. ti minutter. Kun læst, intet er rettet, og ingen tests er kørt. Linjenumrene gælder `origin/main` ved `5f9bb0ec`. "data" er `js/data/opdagelser/roemer.js`, og "forløb" er `js/data/forloeb/roemer.js`.*

**Gennemgået:** alle tekster i data og forløb, koden i `js/bog/roemer.js` og `roemer-gaade.js` (læst, ikke kørt i en browser), regnestykkerne (kørt i Node), s. 893, 894, Fig. 11 og Rømers liste (set som billeder) og faktafilen.
**Mangler:** udseendet i browseren og på telefon. Bobis og Lequeux (2008), Paris-observatoriet, Niels Bohr Institutet og Dansk Biografisk Leksikon er lukket i miljøet, så dem har jeg ikke læst.

**Kort sagt:** Fysikken, tallene og kildesiderne holder. Én påstand om Rømers liv er sandsynligvis forkert (fund 1), turen viser noget, man ikke kunne se (fund 2), og "Hele teksten" er ikke hele teksten (fund 3). Resten er mindre.

**Status 25. december 2026: Alle otte fund er tjekket igen, og de holder. Alle otte er rettet, og ingen venter.** Gåden og "Hvad lavede Rømer bagefter?" er set på pc (1280×800) og telefon (375×667, 667×375, og gåden også på 844×390). "Linje for linje" og "Ærligt talt" er kun længere tekster i lukkede lag og er ikke set på billeder.

## Fundene, det værste først

### 1. Gadelygterne kom i 1681, ikke da han blev politimester (data:409)
- **Står:** "… og blev politimester i 1705, hvor han satte gadelygter op."
- **Galt:** Københavns første gadelygter blev bestemt ved en forordning af 25. juni 1681 (500 lygter), 24 år før Rømer blev politimester. Forslaget kom fra Johan Hussmann i 1679.
- **Kilde:** Dansk Wikipedia "Gadebelysning" og engelsk "1681 in Denmark" (begge læst i det afsnit). Store norske leksikon giver Rømer æren for de første gadelygter, men uden årstal (kun søgeresultat). Lex.dk nævner ikke lygter (læst). Faktafilen bygger på Wikipedias artikel om Rømer, som jeg ikke kunne hente (429). Kilderne er altså uenige om, hvem der skal have æren, og jeg har ikke fundet ud af, om han satte flere lygter op efter 1705.
- **Forslag:** "… og blev politimester i 1705. Dér lavede han regler for nye huse og fik gravet kloakker." (Kloakker og byggeregler står i et søgeresultat fra 1705-embedet og i faktafilen.) Ret også faktafilen afsnit 1, kommentaren i data:407 og `drejebog-roemer.md` 114, og skriv fælden ind i `fakta-faelder-videnskabsfolk-2.md`.
- **Status 25. december 2026:** Rettet, og påstanden er tjekket igen. Forordningen fra 25. juni 1681 står både i dansk Wikipedia "Gadebelysning" (efter Salmonsens) og i engelsk "1681 in Denmark" (efter Selskabet for Københavns Historie). Cedergreen Bech (*Københavns historie gennem 800 år*, 1967, s. 246, citeret i engelsk Wikipedia, ikke læst selv) siger, at brolægning og belysning blev **forbedret**, mens Rømer var politimester. Derfor: "I 1705 blev han politimester, og i hans tid fik byen bedre brolægning og bedre lys i gaderne." Faktafilen, drejebogen og fælderne er rettet.

### 2. I juni kan man ikke se Io komme ud af skyggen (turens trin 2 og laboratoriet "For sent")
- **Står:** Man kan trække Jorden fra 1. juni 1676 til 26. februar 1677, og uret "Set fra Jorden" viser hele tiden, hvornår Io **kommer ud** (data:79 og 83, forløb:50). Vinket i forløb:28 siger det også: "Tæt på Jupiter kommer Io lidt før tabellen."
- **Galt:** Før 9. juli sker det bag Jupiter, så man kun kan se Io gå **ind** i skyggen. Det samme gælder igen i februar 1677, efter at Jupiter har stået bag Solen. Det står ikke i "Ærligt talt".
- **Kilde:** Bogens egen kode: `ioSted` og `skyggeKant` giver "ikke synlig" for udgangen ved alle vinkler før oppositionen (kørt i Node). Rømers liste har "Imm" 12. maj og 13. juni og først "Emers" i august (set på billedet).
- **Forslag:** En linje i "Ærligt talt": "Før juli skjuler Jupiter det sted, hvor Io kommer ud af skyggen. Dér kunne man kun se Io gå ind i den. I turen viser uret det alligevel." Eller lad Jorden starte 9. juli (`OPPOSITION`) og slutte, når Jupiter forsvinder bag Solen. Så skal tests og vink ses efter.
- **Status 25. december 2026:** Rettet i "Ærligt talt" (regnet igen: udgangen er skjult ved alle vinkler før oppositionen, og indgangen er skjult bagefter). Turen starter stadig 1. juni: Forsinkelsen er den samme, og februar skal med, fordi trin 2 siger, at Io kommer tidligere, når Jorden nærmer sig igen.

### 3. "Hele teksten … sætning for sætning" mangler to stykker (data:350, 358 og 363)
- **Står:** "Hele teksten på engelsk og dansk, sætning for sætning."
- **Galt:** Der er sprunget over med "…" to steder. Det sidste er vigtigt: Dér siger Rømer selv, at Io ikke går helt jævnt, og at det ikke ændrer noget.
- **Kilde:** S. 893 linje 20-23 og s. 894 linje 23-30 (set som billeder).
- **Forslag:** Sæt stykkerne ind:
  - 358: "so that the revolution of this Satellit being thus observed by the Emersions, will be retarded by so much time, as the Light shall have taken in passing from L to K" = "så en omgang ser længere ud, når man måler, fra Io kommer ud, til den kommer ud igen: lige så meget længere, som lyset er om at nå fra L til K".
  - 363: "to explicate the irregularities of the Moon and the other Planets; though he be well aware, that the first Satellit of Jupiter was excentrick, and that, besides, his revolutions were advanced or retarded according as Jupiter did approach to or recede from the Sun, as also that the revolutions of the primum mobile were unequal; yet saith he, these three last causes of inequality do not hinder the first from being manifest." = "for at forklare, at Månen og de andre planeter går ujævnt. Han ved godt, at Jupiters første måne har en skæv bane, at dens omgange bliver hurtigere eller langsommere, når Jupiter nærmer sig Solen eller fjerner sig fra den, og at himlens daglige omdrejning heller ikke er jævn. Men, siger han, de tre grunde skjuler ikke den første."
  - Eller ret kun 350 til "Næsten hele teksten …".
- **Status 25. december 2026:** Rettet. Begge stykker er læst på billederne og sat ind. Der manglede også en halv sætning i oversættelsen af s. 894, linje 6-7 ("uanset hvor på himlen Jupiter står"). Den er sat ind.

### 4. Spørgsmålet i trin 3 udelukker selv det første svar (forløb:67 og 72)
- **Står:** "Io går lige hurtigt rundt hele tiden. Hvorfor ser vi den så komme for sent i november?" og valget "Io går langsommere".
- **Galt:** Svaret er allerede sagt nej til i spørgsmålet, så der er kun to rigtige valg tilbage. Og "lige hurtigt" passer ikke helt med data:404 og 437 ("Io går ikke helt jævnt rundt").
- **Forslag:** "I november ser vi Io komme 10 minutter for sent. Hvad kan grunden være?" Svaret i 72 er godt, som det er.
- **Status 25. december 2026:** Rettet: "I november ser vi Io komme for sent. Hvad kan grunden være?" Uden "10 minutter", for man kan trække Jorden til en anden dag i november, og tallet hører til i trin 4. "Io går lige hurtigt" er også fjernet fra et svar i trin 2.

### 5. Gådens del ét spørger om et tal, man har fået fire gange (data:49, 238 og 246, forløb:95 og 97)
- **Står:** "Kan du tælle dig frem til hans 10 minutter?" og så "Hvor mange minutter længere er lyset om vejen nu?"
- **Galt:** De 10 minutter står på forsiden, i turens trin 4 og i forordet. Man kan svare 10 uden at tælle. Det nye i gåden er del to (22 mod 16½), og dér tæller programmet selv.
- **Forslag:** Gør del ét til en prøve af Rømer: Forordet: "Havde Rømer ret? Tæl efter." Og lad barnet gætte i del to, før perlerne tælles: "Rømer sagde 22. Er det for mange, for få eller helt rigtigt?" Det sidste kræver kode.
- **Status 25. december 2026:** Rettet som foreslået. Forordet siger "Havde Rømer ret? Tæl efter." I del to kan man gætte ("For mange", "For få", "Helt rigtigt"), før perlerne tælles, og svaret kommer bagefter. Man kan også bare trække Jorden. På en lille telefon på højkant er tegningens felt gjort lavere, så gættet og linjen kan ses.

### 6. "3.000 mil" kan misforstås (data:305 og 355)
- **Står:** "ca. 3.000 mil, omtrent Jordens diameter".
- **Galt:** Det er franske mil (leagues) på godt 4 km. En dansk mil er ca. 7,5 km, og så bliver det næsten dobbelt så langt som Jordens diameter (12.742 km).
- **Forslag:** "ca. 3.000 franske mil (omtrent Jordens diameter, knap 13.000 km)".
- **Status 25. december 2026:** Rettet begge steder og i drejebogen.

### 7. Linjenumrene i "Linje for linje" er skæve (data:355-359, 362 og 363)
- **Galt:** Talt på billederne passer kun tre af rækkerne (s. 893 linje 1-4 og s. 894 linje 1-9 og 10-12, hvor det sidste ord dog står på linje 13).
- **Rigtigt:** 355: 4-8. 356: 9-12. 357: 13-17. 358: 17-27. 359: 27-36. 362: 13-19. 363: 20-23, eller 20-30 med stykket fra fund 3.
- **Status 25. december 2026:** Rettet. Alle linjer er talt igen på billederne. S. 894 linje 1-9 og s. 893 linje 1-4 passede, resten er ændret (også "10-13" for otte år).

### 8. To små ting i teksterne
- **data:435:** "I virkeligheden tager det et par minutter." Io er 3.643 km bred og går 17,3 km i sekundet, så det tager ca. 3½ minut (regnet, og kommentaren i `js/bog/roemer.js` 32 siger selv "ca. 3 minutter"). Forslag: "tre til fire minutter".
- **forløb:86:** "Men Jupiter var over 600 millioner km væk, og i november ca. 180 millioner km længere." Længere end hvad? Forslag: "Men i august var Jupiter over 600 millioner km væk, og i november var den ca. 180 millioner km længere væk."
- **Status 25. december 2026:** Rettet begge steder, også kommentaren i koden. 3.643 km / 17,33 km/s = 3,5 minutter.

## Tjekket, og det holdt
- **Den 9. november, 5.35.45, 10 minutter, "from the beginning of September", 22 for H-E og otte år:** læst på s. 894. Bogen undgår den kendte fælde med 16. november.
- **Rømers liste:** "Nov. 9 … 5 45 35 … Em." og 7., 14. og 23. august passer med billedet, og sidste række er 6. januar 1678.
- **Tegningen:** Bogstaverne, C og D og retningen rundt i gåden passer med Fig. 11. Lex.dk kalder den "Rømers originale illustration", så "Rømer tegnede det" (data:68) kan stå.
- **Regnestykkerne** (kørt i Node): 35,8 og 45,9 minutter, 10,07 minutter, 181 mio. km, 36 + 10 perler, 16 min 38 s, Huygens' 212.000 km/s og over 600.000 gange lydens fart.
- **Io i kikkerten:** Den går bag om Jupiter den rigtige vej, og skyggen ligger på den rigtige side før og efter oppositionen.
- **Livet** (lex.dk, læst): født i Aarhus 1644, Picard og Hven 1671, Paris 1672, hjem 1681, Rundetårn, kalenderen 1700, politimester og Fahrenheit.
- **Cassini:** Indvendingen om de andre måner og Rømers svar står også i engelsk Wikipedia (samme kilde som faktafilen, så det er ikke et uafhængigt tjek). Dér står også, at Rømer indrømmede over for Huygens, at de andre måners uregelmæssigheder var større end lysets forsinkelse. Det kan stå i data:404, hvis man vil være helt fair over for Cassini.
- **Oversættelserne:** Ingen meningsfejl fundet i de steder, der lyser, eller i rækkerne.
- **Sidde fast:** Ingen tilstand fundet i turen, laboratoriet eller gåden, hvor man ikke kan komme videre (kun læst i koden). Trækker man Jorden for langt, siger et vink, hvor den skal hen.
- **Hvem fik idéen først:** Bogen siger "viste" og nævner Cassini i "Ærligt talt". Det passer med resuméet af Bobis og Lequeux (kun søgeresultat).
