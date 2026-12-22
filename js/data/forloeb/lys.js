// Turen "Flammens stregkode" i Lys og farver (PR 1: trin 1-3, docs/plan-lys.md). Ren data uden Three.js, så det kan testes
// i Node. Drejebogen: docs/drejebog-lys.md afsnit 3. Det, der rører scenen, står i js/lys.js under samme trin-id.
// Trin 4 (Solens kant og helium) kommer i PR 2: Opsamlingen røber ikke, at der er noget at finde på Solen.
// Fakta: docs/fakta-strom-og-lys.md afsnit 7 (linjerne fra NIST) og drejebogens afsnit 8.
export const STREGKODE = {
  id: 'stregkode',
  del: 'lys',
  titel: 'Flammens stregkode',
  om: 'lyset, som grundstofferne sender ud',
  kernesætning: 'Hvert grundstof sender sine egne farver ud, som en stregkode. Med den kan du kende et grundstof på dets lys.',
  opsamling: {
    hvorfor: 'Lyset fortæller, hvad noget er lavet af, helt uden at man rører ved det. Man behøver ikke engang at være i nærheden.',
    betydning: 'I det små: Forskere og laboratorier bruger stregkoderne til at finde ganske små mængder af et stof. I det store: Stjernerne på nattehimlen er alt for langt væk til at hente en prøve fra, men deres lys når helt herhen. I det kan man læse, hvilke grundstoffer der er i dem.',
  },
  trin: [
    {
      id: 'salte',
      fokus: 'salte',
      spørg: 'Tre salte ligger i hver sin skål. De er lige hvide og ligner hinanden.',
      gør: 'Træk hvert salt ind i den blå flamme, og hold øje med flammens farve.',
      så: 'Flammen skifter farve: Natrium gør den gul, lithium rød og kalium svagt lilla. Det er grundstoffet, der bestemmer farven.',
      mereSpørg: 'Er det saltet, der brænder?',
      mere: 'Saltet brænder ikke. Den varme flamme river atomer løs fra saltet og giver dem energi. Den energi sender de ud igen som lys.',
      ord: [],
    },
    {
      id: 'prisme',
      fokus: 'lys',
      spørg: 'Et prisme er et stykke glas, der deler lys i farver. Lampens hvide lys bliver til en hel regnbue. Hvad bliver natriums gule lys til?',
      gæt: {
        valg: [
          { tekst: 'En svagere regnbue', efter: 'Prøv det!', svar: 'Der er ingen regnbue: De andre farver mangler.' },
          { tekst: 'Et bredt, gult bånd', efter: 'Prøv det!', svar: 'Gult er rigtigt, men det er slet ikke bredt.' },
          { tekst: 'Én smal, gul streg', efter: 'Prøv det!', svar: 'Rigtigt: Alt det gule lys lander samme sted.' },
        ],
      },
      gør: 'Træk den gule flamme hen til den gule ring foran sprækken.',
      så: 'Kun én smal, gul streg! Natrium sender næsten kun én farve ud. Alle lampens farver ved siden af hinanden kaldes et spektrum.',
      mereSpørg: 'Hvorfor bliver det en streg?',
      mere: 'Prismet bøjer hver farve sit eget stykke. Lampens mange farver lander derfor hvert sit sted på væggen. Natriums lys er næsten kun én farve, så det lander samme sted, og stregen er et billede af den smalle sprække.',
      ord: ['prisme', 'spektrum'],
    },
    {
      id: 'koder',
      spørg: 'Natriums streg er gemt på tavlen. Har alle grundstoffer den samme?',
      gør: 'Træk lithium ind i flammen. Træk så røret med hydrogen hen foran sprækken.',
      så: 'Hvert grundstof har sit eget mønster, som en stregkode. Stregerne kaldes spektrallinjer.',
      mereSpørg: 'Hvorfor er hydrogen i et rør?',
      mere: 'Hydrogen er en gas, så den kan ikke ligge på en ske som et salt. I røret er der kun lidt hydrogen, og strøm får den til at lyse, ligesom gassen i et neonrør.',
      ord: ['spektrallinje'],
    },
  ],
};
