// Turen "Hvor kommer strømmen fra?" i Batteriet (Elektricitet). Ren data uden Three.js, så det kan testes i Node.
// Planen står i docs/plan-batteri-tur.md (afsnit 2 og 3, jeres go 3. december 2026), og faktatjekket i afsnit 8c.
// Det, der rører scenen, står i js/batteri.js (DEL) under samme trin-id. Fire trin uden opladning: Opladningen er det
// første, "Næste skridt" foreslår i laboratoriet bagefter.

export const BATTERI_1 = {
  id: 'batteri',
  del: 'batteri',
  titel: 'Hvor kommer strømmen fra?',
  // Introduktionen i trin 1 (første gang): "En tur i 4 trin om, hvad der sker …" (plan-b20-ture.md afsnit 1)
  om: 'hvad der sker inde i et batteri, når lampen lyser',
  kernesætning: 'Et batteri giver strøm ved at flytte lithium fra den ene side til den anden. Ionerne svømmer gennem midten, og elektronerne må tage omvejen gennem lampen. Arbejder batteriet hårdt, står ionerne i kø ved kanten, og spændingen falder, til de har bredt sig ind igen.',
  // Opsamlingen (B17): siger noget nyt. Ikke "lithium vil gerne af med sin elektron" (fælden om natrium og chlor: For et
  // frit atom koster det energi). Cellespændingen: Li-ion ca. 3,6-3,7 V, NiMH og NiCd 1,2 V, bly 2 V. Energi pr. kilo:
  // Li-ion ca. 100-270 Wh/kg, NiMH 60-120, NiCd 40-80, bly 30-50 (Wikipedia "Comparison of commercial battery types").
  // Nobelprisen og sol og vind: nobelprize.org, pressemeddelelsen 9. oktober 2019
  opsamling: {
    hvorfor: 'Lithium er det letteste metal, og en lithium-ion-celle giver ca. 3,7 volt, hvor de fleste andre batterier giver 1,2-2 volt. Derfor kan den gemme mere energi for hvert kilo end de fleste andre batterier, der kan lades op.',
    betydning: 'Lithium-ion-batteriet var med til at gøre mobiltelefoner, bærbare computere og elbiler mulige, og de tre, der udviklede det, fik Nobelprisen i kemi i 2019. Fordi det kan lades op igen og igen, kan det også gemme strøm fra sol og vind til senere.',
  },
  trin: [
    {
      id: 'lampe',
      // Afbryderen er slukket under gættet (B13), og en gul ring står om den. Skiltet "Afbryder: slukket" findes i scenen
      spørg: 'Batteriet er ladet op: Lithium-ionerne (de lilla kugler) sidder næsten alle i grafitten. Hvad sker der, når lampen tændes?',
      gæt: {
        alene: true, // (svarene alene i rækken, så linjen ikke ruller i kolonnen på 844×390, tjekliste D)
        valg: [
          { tekst: 'Det sker kun i ledningen', efter: 'Prøv det!', svar: 'Delvist: Ledningen er fuld af elektroner, men det er batteriet, der skubber dem.' },
          { tekst: 'Ionerne flytter sig', efter: 'Prøv det!', svar: 'Ja, over til metaloxidet.' },
          { tekst: 'Intet sker indeni', efter: 'Prøv det!', svar: 'Jo, der sker en hel masse indeni.' },
        ],
      },
      gør: 'Tryk "Tænd lampen" eller på afbryderen i den gule ring.',
      så: 'Lampen lyser. Ionerne svømmer fra grafitten over til metaloxidet, og elektronerne løber gennem ledningen og lampen.',
      mereSpørg: 'Hvorfor vil lithium over til metaloxidet?',
      mere: 'Lithium sidder bedre i metaloxidet end i grafitten. Det er som vand i et højt bassin: Får det lov, løber det ned, og på vejen kan det lave arbejde. Laderen pumper det op igen.',
      ord: ['ion'],
    },
    {
      id: 'omvej',
      spørg: 'En lithium-ion er et lithiumatom, der mangler én elektron. Hvor bliver elektronen af, når ionen svømmer over?',
      gæt: {
        alene: true, // (svarene alene i rækken, så linjen ikke ruller i kolonnen på 844×390, tjekliste D)
        valg: [
          { tekst: 'Den tager ledningen', efter: 'Prøv det!', svar: 'Ja, den lange vej udenom.' },
          { tekst: 'Den svømmer med', efter: 'Prøv det!', svar: 'Nej, elektrolytten lukker ikke elektroner igennem.' },
          { tekst: 'Den bliver her', efter: 'Prøv det!', svar: 'Kun et øjeblik: Den hopper ud i metalfolien og videre ind i ledningen.' },
        ],
      },
      // Lampen tænder i slowmotion, og én ion får en gul ring (js/batteri.js, følgIon)
      gør: 'Tryk "Følg én ion", og se godt efter.',
      så: 'Ionen tog den korte vej gennem elektrolytten. Elektronerne må tage omvejen gennem ledningen og lampen, og i metaloxidet møder ionen en elektron igen.',
      mereSpørg: 'Er det den samme elektron, der kommer frem?',
      mere: 'Det er en anden. Ledningen er fuld af elektroner. Når én hopper ind i den ene ende, flytter hele rækken sig et hak, og én hopper ud i den anden, ligesom vand i en haveslange, der allerede er fuld.',
      ord: ['elektrolyt'],
    },
    {
      id: 'haardt',
      // Grafen er trinets vis (#batteriGraf), og tallet i den er spændingen (ikke "Faldet", der ville sige svaret)
      spørg: 'Tallet ved grafen er spændingen: så hårdt skubber batteriet. Hvad sker der med den, når lampen lyser kraftigt?',
      gæt: {
        alene: true, // (svarene alene i rækken, så linjen ikke ruller i kolonnen på 844×390, tjekliste D)
        valg: [
          { tekst: 'Den stiger', efter: 'Prøv det!', svar: 'Nej, den falder, når batteriet skal give meget strøm.' },
          { tekst: 'Den falder', efter: 'Prøv det!', svar: 'Ja. Se, hvor ionerne står.' },
          { tekst: 'Den er den samme', efter: 'Prøv det!', svar: 'Ikke helt: Den falder lidt.' },
        ],
      },
      // Hurtig er dobbelt så meget strøm som Normal (2 A mod 1 A i spillet)
      gør: 'Tryk "Tænd på Hurtig": dobbelt så meget strøm.',
      fokus: 'kø', // metaloxidet og elektrolytten foran det (js/batteri.js, FOKUS_KØ)
      så: 'Spændingen faldt: lidt med det samme og mere langsomt bagefter. Ionerne står i kø ved metaloxidets kant.',
      mereSpørg: 'Hvorfor står de i kø?',
      // Faktagrundlaget (docs/fakta-batteri-spaendingsfald.md) afsnit 0-2 og 5b punkt 3, som kortet batterisag
      // Kæden i tre sætninger (jeres pc-prøve 4. december 2026: "forsiden" forstod ingen af jer). Den indre modstand står i kortet
      // batterisag. "Kanten" er tegnet i scenen (stregen og skiltene "Kø ved kanten" og "Plads længere inde")
      mere: 'Ionerne kommer hurtigere, end de kan kravle længere ind mellem lagene. Derfor bliver pladserne ved kanten fyldt først, mens der stadig er plads længere inde. Spændingen afhænger af, hvor fyldt der er ved kanten, så den falder.',
      ord: ['spaending'],
    },
    {
      id: 'hvil',
      // Tiden står stille med køen fremme og lampen tændt på Hurtig, til man gætter eller trykker "Sluk"
      spørg: 'Lampen har lyst kraftigt, og køen står ved kanten. Hvad sker der med spændingen, når du slukker lampen?',
      gæt: {
        alene: true, // (svarene alene i rækken, så linjen ikke ruller i kolonnen på 844×390, tjekliste D)
        valg: [
          { tekst: 'Den bliver nede', efter: 'Prøv det!', svar: 'Nej, den kommer igen af sig selv.' },
          { tekst: 'Den kryber op igen', efter: 'Prøv det!', svar: 'Ja, og lidt kom med det samme.' },
          { tekst: 'Den springer helt op', efter: 'Prøv det!', svar: 'Kun det første stykke. Resten tager tid.' },
        ],
      },
      gør: 'Tryk "Sluk".',
      fokus: 'kø',
      så: 'Lidt kom med det samme. Resten krøb op, mens ionerne bredte sig ind mellem lagene. Det hedder diffusion.',
      mereSpørg: 'Hvor lang tid tager det i et rigtigt batteri?',
      // Kirk m.fl. 2021: "several hours, even up to 24 hours" (skriv "flere timer")
      mere: 'I spillet tager det nogle sekunder, så du kan nå at se det. I et rigtigt batteri tager det minutter, og helt i ro er det først efter flere timer.',
      ord: ['diffusion'],
    },
  ],
};
