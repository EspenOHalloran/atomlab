// Forløbet i bogen om Marie Curie (Opdagelserne, docs/drejebog-curie.md, afsnit 5). Ren data uden DOM, så det kan testes i Node.
// Trin 1 og 2 er fra C2 og trin 3 (stenen) fra C3 (24. december 2026). Trin 1 og 2 må ikke røbe stenens tal, hendes egen sten
// eller svaret, og "chalcolit" siges ikke (afsnit 12). Det, der rører scenen, står i js/bog/curie.js under samme trin-id.
// Fakta: docs/fakta-videnskabsfolk/curie.md afsnit 1 og 10. Becquerel opdagede strålingen, og Marie målte den. "Radioaktiv" kommer
// først i "Det så du", og ordene elektrometer og piezoelektrisk bruges ikke (drejebogen afsnit 12).
import { bogMed } from '../opdagelser.js';

const GÆT_SKUFFEN = {
  valg: [
    // Becquerel 2. marts 1896: Han ventede "des images très faibles"
    { tekst: 'Næsten ingenting', svar: 'Det troede Becquerel også. Han fremkaldte pladen alligevel.' },
    { tekst: 'Et tydeligt billede', svar: 'Rigtigt, og det overraskede Becquerel.' },
  ],
};

const GÆT_STENEN = {
  valg: [
    { tekst: 'Lige så meget', svar: 'Det ville passe, hvis der ikke var andet i stenen end det, man kendte.' },
    { tekst: 'Meget mindre', svar: 'Rigtigt. Hendes egen passer med reglen fra før, og det gør stenen ikke.' },
  ],
};

export const STENEN = {
  id: 'stenen-der-straalede',
  del: 'opdagelser',
  titel: bogMed('curie').titel, // turen hedder det samme som bogen
  om: 'en sten, der ikke passede ind',
  bagefter: 'Bagefter leger du frit.',
  kernesætning: 'To sten var lavet af de samme stoffer, men den ene strålede 52 og den anden 9. Marie Curie troede på tallet og ledte efter det, der gemte sig i stenen.',
  opsamling: {
    hvorfor: 'Når et tal ikke passer, kan man have målt forkert, eller man kan have fundet noget nyt. Marie Curie fandt en måde at se forskel på: Lav din egen, og mål den også.',
    // Polonium i juli og radium i december 1898 (faktafilen afsnit 3). At der var to, og hvad de hedder, er gådens overraskelse (C4)
    betydning: 'Samme år gik Marie og Pierre Curie på jagt efter det, der gemte sig. Marie kaldte stoffer, der stråler, radioaktive. Senere viste strålingen, at et atom kan blive til en anden slags atom.',
  },
  // Vinkene (stilguiden B5, js/bog/curie.js), kun mens trinet venter
  vink: {
    skuffe: 'Tag fat i pladen med den lyseblå ring, og læg den i væsken.',
    pulver: 'Læg først et pulver på pladen. Tryk på et af de tre.',
    lod: 'Tag fat i loddet ved den lyseblå ring, og træk det ned.',
    langsom: 'Pletten løber fra dig. Træk loddet hurtigere ned.',
    hurtig: 'Det var hurtigt. Hold loddet lidt igen.',
    glas: 'Tryk på lampen under glasset ved den lyseblå ring.',
    krystal: 'Tag fat i krystallerne ved den lyseblå ring, og træk dem hen på pladen.',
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
      mere: 'Becquerel troede, at saltet skulle have sollys først. Det var overskyet, så han lagde det i skuffen. Billedet kom alligevel. Det var ham, der opdagede strålingen.',
      ord: [],
    },
    {
      id: 'maaler',
      kapitel: 'Måleren',
      spørg: 'To år senere vil Marie Curie måle, hvor meget stofferne stråler. Strålingen får luften til at lede lidt strøm, og strømmen skubber til en lysplet.',
      gør: 'Mål de tre pulvere: Læg et på pladen, og sænk loddet, så lyspletten bliver på nul.',
      så: '7, 18 og 24. Jo mere uran, jo mere stråling. Så burde intet kunne slå rent uran.',
      mereSpørg: 'Hvorfor ikke bare se på lyspletten?',
      mere: 'Når pletten løber, skal man skynde sig. Marie holdt den stille med et lod i stedet. Så var det loddet og uret, der gav tallet, og det kunne måles meget præcist. Tallet er strømmen gennem luften: 24 er 24 billiontedele ampere, altså næsten ingenting.',
      ord: [],
    },
    {
      id: 'sten',
      kapitel: 'Stenen',
      spørg: 'En grøn sten fra et bjerg giver 52! Marie laver nu den samme slags sten selv, af rene stoffer. Hvor meget stråler hendes egen?',
      gæt: GÆT_STENEN,
      gør: 'Varm glasset ved den lyseblå ring, og læg krystallerne på pladen.',
      så: 'Kun 9! De to sten er lavet af de samme stoffer. Så må der gemme sig noget i stenen fra bjerget, som ingen kender.',
      mereSpørg: 'Hvordan kan to ens sten være forskellige?',
      // Næsten alt uranet er der endnu (ca. 1,5 % er væk efter 100 mio. år). Pulveret: Comptes rendus 126, s. 1101
      mere: 'Stenen fra bjerget er gammel, og lidt af uranet i den er blevet til andre stoffer. Nogle af dem stråler meget. Det vidste ingen i 1898. Maries egen sten var helt ny. Vi har tegnet hele krystaller, men Marie knuste dem til fint pulver. Så var det lige meget, hvor store de var.',
      ord: [],
    },
  ],
};
