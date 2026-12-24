// Forløbet i bogen om Marie Curie (Opdagelserne, docs/drejebog-curie.md, afsnit 5). Ren data uden DOM, så det kan testes i Node.
// Trin 1 og 2 er fra C2 (24. december 2026). Trin 3 (stenen) kommer i C3, og så skrives kernesætningen og opsamlingen om. Til da må
// ingen tekst her røbe stenens tal, hendes egen sten eller svaret. Det, der rører scenen, står i js/bog/curie.js under samme trin-id.
// Fakta: docs/fakta-videnskabsfolk/curie.md afsnit 1 og 10. Becquerel opdagede strålingen, og Marie målte den. "Radioaktiv" kommer
// først i "Det så du", og ordene elektrometer og piezoelektrisk bruges ikke (drejebogen afsnit 12).
import { bogMed } from '../opdagelser.js';

const GÆT_SKUFFEN = {
  valg: [
    // Becquerel 2. marts 1896: Han ventede "des images très faibles"
    { tekst: 'Næsten ingenting, der var jo mørkt', svar: 'Det troede Becquerel også. Han fremkaldte pladen alligevel.' },
    { tekst: 'Et tydeligt billede af saltet', svar: 'Rigtigt, og det overraskede Becquerel.' },
  ],
};

export const STENEN = {
  id: 'stenen-der-straalede',
  del: 'opdagelser',
  titel: bogMed('curie').titel, // turen hedder det samme som bogen
  om: 'noget usynligt, der kan måles',
  bagefter: 'Bagefter leger du frit.',
  kernesætning: 'Stoffer med uran stråler, også i mørke. Man kan ikke se strålingen, men man kan måle den: Jo mere uran, jo mere stråling.',
  opsamling: {
    hvorfor: 'Man kan hverken se, høre eller mærke strålingen. Alligevel satte Marie Curie tal på den med et lod og et ur.',
    betydning: 'Becquerel opdagede strålingen, og Marie Curie gav stofferne et navn: radioaktive. Det ord bruger vi stadig.',
  },
  // Vinkene (stilguiden B5, js/bog/curie.js), kun mens trinet venter
  vink: {
    skuffe: 'Tag fat i pladen med den lyseblå ring, og læg den i væsken.',
    pulver: 'Læg først et pulver på pladen. Tryk på et af de tre.',
    lod: 'Tag fat i loddet ved den lyseblå ring, og træk det ned.',
    langsom: 'Pletten løber fra dig. Træk loddet hurtigere ned.',
    hurtig: 'Det var hurtigt. Hold loddet lidt igen.',
  },
  trin: [
    {
      id: 'skuffe',
      kapitel: 'Skuffen',
      spørg: 'Paris, 1896: Henri Becquerel gemmer en fotoplade i sort papir i en mørk skuffe. Ovenpå ligger uransalt. Hvad er der på pladen nogle dage efter?',
      gæt: GÆT_SKUFFEN,
      gør: 'Tag pladen ved den lyseblå ring, og læg den i væsken.',
      så: 'Et tydeligt billede! Saltet sender noget ud, også i mørke, og det går gennem papiret. Vi kalder det stråling.',
      mereSpørg: 'Hvad havde lyset med det at gøre?',
      mere: 'Becquerel troede, at saltet skulle have sollys først. Det var overskyet, så han lagde det i skuffen. Billedet viste, at saltet ikke havde brug for lyset. Det var ham, der opdagede strålingen.',
      ord: [],
    },
    {
      id: 'maaler',
      kapitel: 'Måleren',
      spørg: 'Marie Curie vil vide, hvor meget stofferne stråler. Strålingen får luften til at lede lidt strøm, og strømmen skubber til en lysplet.',
      gør: 'Mål de tre pulvere: Læg et på pladen, og sænk loddet, så lyspletten bliver på nul.',
      så: '7, 18 og 24. Jo mere uran, jo mere stråling. Så burde intet kunne slå rent uran.',
      mereSpørg: 'Hvorfor ikke bare se på lyspletten?',
      mere: 'Når pletten løber, skal man skynde sig. Marie holdt den stille med et lod i stedet. Så var det loddet og uret, der gav tallet, og det kunne måles meget præcist.',
      ord: [],
    },
  ],
};
