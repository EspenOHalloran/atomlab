// Forløbet "Dit første atom" i Værkstedet (Serie 1, nr. 1). Ren data uden Three.js, så det kan testes i Node.
// Drejebogen står i docs/drejebog-foerste-atom.md og skabelonen i docs/fable/E3-forloeb.md.
// Fem felter pr. trin: spørg (højst ca. 15 ord), gæt (valgfrit), gør (én handling), så (højst ca. 20 ord) og ord (højst to).
// Det, der rører scenen (knapperne, hvornår trinet er gjort og "Vis mig"), står i js/vaerksted.js under samme trin-id.
// Fakta er tjekket i docs/drejebog-foerste-atom.md (punkt 6).

export const FØRSTE_ATOM = {
  id: 'foerste-atom',
  del: 'vaerksted',
  titel: 'Dit første atom',
  // Introduktionen i trin 1 (første gang): "En tur i N trin om …" (plan-b20-ture.md afsnit 1)
  om: 'at bygge dit første atom',
  kernesætning: 'Et atom har en kerne med protoner og neutroner og elektroner udenom. Antallet af protoner bestemmer, hvilket grundstof det er.',
  // Opsamlingen (nr. 16, M7 i docs/plan-mindre-paa-skaermen.md afsnit 3e, faktatjekket i 3f): klodsens kort "Det så du"
  // midt i scenen i to sider. slutTekst (i delens js) står under betydning på side 2.
  opsamling: {
    hvorfor: 'Alt, du kan røre ved, er bygget af kun tre slags små dele. Om det bliver til luft, guld eller dig, afhænger af, hvor mange protoner der er i kernerne, og hvordan atomerne sidder sammen.',
    betydning: 'I det små: Atomet er næsten tomt. Var kernen en ært, ville hele atomet være lige så stort som et fodboldstadion. I det store: Alle 118 grundstoffer er bygget sådan, fra hydrogen med én proton til oganesson med 118.',
  },
  trin: [
    {
      id: 'proton',
      spørg: 'Alt, du kan røre ved, er bygget af atomer. Lad os bygge det mindste.',
      // B20: Handlingen bruger knappens ord (+ Proton), og skiltet "Kernen" i scenen forklarer, hvad man ser (Så)
      gør: 'Tryk på + Proton for at lægge én proton i kernen.',
      // Ingen ladning i de første trin (prøven 28. november 2026: "plusladet" og "minus" giver ikke mening endnu). Ladningen
      // kommer, når ordet forklares: i boblen ved proton og elektron (js/data/ordbog.js) og i "Hvorfor holder kernen?".
      så: 'Det er atomets kerne: én proton. Næsten hele atomets vægt sidder i kernen.',
      ord: ['proton', 'kerne'],
    },
    {
      id: 'elektron',
      // B20: først det, scenen viser. Så: resultatet (den bliver), hvorfor (protonen trækker) og navnet. Intet gæt (B4,
      // docs/plan-faerre-gaet.md): Knappen "+ Elektron" var svaret. Gør siger, hvad man skal holde øje med
      spørg: 'Her er kernen, men intet uden om den. Et helt atom har også elektroner.',
      gør: 'Tryk på + Elektron, og se, om den bliver ved kernen.',
      så: 'Elektronen bliver ved kernen, for protonen trækker i den. Nu har du hydrogen, universets mest almindelige grundstof.',
      ord: ['elektron', 'grundstof'],
    },
    {
      id: 'proton2',
      // Turens eneste gæt, og svaret er kernesætningen (før var begge svar rigtige, docs/plan-faerre-gaet.md afsnit 3 D)
      spørg: 'Nu har du hydrogen. Hvad er det, hvis du lægger en proton mere i kernen?',
      gæt: {
        valg: [
          { tekst: 'Stadig hydrogen, bare tungere', efter: 'Prøv det!', svar: 'Nej. Antallet af protoner bestemmer grundstoffet.' },
          { tekst: 'Et nyt grundstof', efter: 'Prøv det!', svar: 'Ja, helium.' },
        ],
      },
      gør: 'Tryk på + Proton.',
      // Ikke "plus skubber plus væk, SÅ den falder fra hinanden": To neutroner kan heller ikke holde sammen, så frastødningen
      // er kun en del af grunden (docs/erfaringer/fakta-faelder.md), så de to ting står ved siden af hinanden.
      // Scenen holder på kernen (den ryster), så man kan redde den. Derfor "i virkeligheden" (E14).
      så: 'To protoner er helium. Men kernen ryster: Protonerne skubber hinanden væk, og i virkeligheden holder to protoner alene ikke sammen.',
      ord: [],
    },
    {
      id: 'neutroner',
      spørg: 'Kernen ryster. Den mangler noget, der kan holde den sammen.',
      gør: 'Tryk to gange på + Neutron og én gang på + Elektron.',
      så: 'Nu holder kernen. Neutronerne er en slags lim: De trækker uden at skubbe. Du har bygget helium.',
      ord: ['neutron'],
    },
    {
      id: 'tabel',
      // Siger kernesætningens anden halvdel (protonerne bestemmer grundstoffet) før "Det så du" (E14).
      spørg: 'Grundstof nr. 1 og 2 lyser: én proton og to protoner. Tryk på et af dem.',
      gør: 'Tryk på H eller He.',
      så: null, // det sidste trin slutter med "Det så du" og kernesætningen
      ord: [],
    },
  ],
};
