// Teksterne i "Yderst ude" (docs/drejebog-ud-af-solsystemet.md, U1, fakta i docs/fakta-ud-af-solsystemet.md). Uden
// Three.js. Tallene om sonderne regnes af dags dato (lavSider), så de også passer om ti år.

import { gå } from '../../sideknap.js';
import { ANTAL, KENDT_I_ALT } from './banefil.js';
import { sondeTal } from './sonder-plads.js';
import { miaKm, lysTidTekst, iDag } from './maal.js';

const tusind = (x) => String(x).replace(/\B(?=(\d{3})+$)/g, '.');
const sted = (id, navn) => gå(`solsystem:yderst:${id}`, navn);

export const TEKST = {
  ring: 'Hvad er der udenfor?',
  navne: { solen: 'Solen', neptun: 'Neptun', bæltet: 'Kuiperbæltet', pluto: 'Pluto', eris: 'Eris', haumea: 'Haumea', makemake: 'Makemake' },
  note: { kant: 'Neptun i den rigtige størrelse. Lyset er gjort stærkere.', ude: 'Afstandene er rigtige. Prikkerne er tegnet større.' },
  au: '1 AU: fra Jorden til Solen',
  iDag: 'i dag',
  fart: '2 år i sekundet',
  regnetUd: 'regnet ud',
  ukendte: 'Vis også dem, vi ikke kender',
  tilVoyager: 'Hvor er Voyager? ›',
  tilIDag: '↩ Til i dag',
  spor: 'Én prik for hvert år siden opsendelsen',
};

const ÆRLIGT = '<p><b>Størrelserne:</b> Afstandene er rigtige, men kloderne og sonderne er tegnet meget større, når man ser dem udefra. I den rigtige størrelse ville ingen af dem kunne ses. Ved Neptun er kloden i den rigtige størrelse, men sollyset er gjort stærkere.</p>'
  + `<p><b>Prikkerne</b> er de ca. ${tusind(Math.round(ANTAL / 100) * 100)} kloder, hvis baner man kender godt. Der er mange flere, og nogle steder er der huller, nok fordi det er svært at lede dér. Farverne er vores valg.</p>`
  + '<p><b>"Dem, vi ikke kender"</b> er opdigtede. De viser kun, at der er mange flere, end vi har fundet. Ingen ved, hvor de er.</p>';

export const SIDE = {
  kort: 'Uden for Neptun ligger <b>Kuiperbæltet</b>: en kæmpe ring af iskloder, der går rundt om Solen. Hver prik er en rigtig klode på det sted, hvor den er i dag. Pluto er en af dem.',
  emner: [
    {
      titel: 'Hvor kommer iskloderne fra?',
      tekst: '<p>De er rester fra dengang, planeterne blev bygget for ca. 4,6 milliarder år siden. Man tror, at der var meget mere engang, men at det meste blev kastet væk, da de store planeter flyttede sig.</p>',
    },
    {
      titel: 'Er bæltet tæt?',
      tekst: '<p>Nej, det er næsten tomt. Mellem de store iskloder (over 100 km) er der titals millioner kilometer, altså mange gange længere end fra Jorden til Månen. Alle kloderne i bæltet vejer tilsammen kun nogle få procent af Jorden.</p>',
    },
    {
      titel: 'Hvorfor er der huller i ringen?',
      tekst: '<p>Se ringen oppefra: To steder er der næsten ingen prikker. Det er nok ikke, fordi der er tomt. Set fra Jorden ligger <b>Mælkevejen</b> bag ved netop de to steder. Dér er der så mange stjerner, at det er svært at få øje på en lille, svag prik, så astronomerne leder mest andre steder.</p>',
    },
    {
      titel: 'Hvordan finder man en isklode?',
      tekst: '<p>Man tager billeder af det samme sted på himlen med en time eller mere imellem. Stjernerne står stille, men en isklode har flyttet sig en lille smule. Sådan fandt David Jewitt og Jane Luu i 1992 den første ud over Pluto og dens måne.</p>'
        + `<p>I dag kender man ca. ${tusind(Math.round(KENDT_I_ALT / 100) * 100)}.</p>`,
    },
  ],
  videre: [gå('solsystem:pluto', 'Besøg Pluto'), gå('solsystem:asteroider', 'Asteroidebæltet'), gå('gaader:planet9', 'Er der en planet mere?')],
  nørd: `<p><b>Dataene:</b> Banerne kommer fra NASA's JPL (Small-Body Database). Den kender ${tusind(KENDT_I_ALT)} kloder uden for Neptun, og ${tusind(ANTAL)} har en bane, der er målt godt nok til at tegne. Pladserne regnes med Keplers ligning, så man kan spole tiden.</p>`
    + '<p><b>I takt med Neptun:</b> Pluto og mange andre iskloder går præcis 2 gange rundt om Solen, mens Neptun går 3. Derfor møder de aldrig Neptun, selv om nogle af dem krydser dens bane. Den slags kaldes plutinoer.</p>'
    + '<p><b>Den spredte skive:</b> Nogle kloder, fx Eris, har lange, skæve baner, der går langt ud over 50 AU. De blev nok kastet derud af Neptun.</p>'
    + '<p><b>1 AU</b> (astronomisk enhed) er afstanden fra Jorden til Solen, ca. 150 millioner km.</p>',
  ærligt: ÆRLIGT,
};
export const TAL = [['Hvor langt ude', 'ca. 30-50 AU'], ['Kendte iskloder', `ca. ${tusind(Math.round(KENDT_I_ALT / 100) * 100)}`]];

const dværg = (kort, tal, mere = []) => ({ kort, tal, emner: mere, videre: [sted('yderst', 'Hele bæltet'), gå('solsystem:pluto', 'Besøg Pluto')], ærligt: '<p>Ingen sonde har besøgt den, så vi tegner den kun som en prik. Ingen ved, hvordan den ser ud tæt på.</p>' });

// Siderne ved stederne. Sondernes tal regnes for dagen ms.
export function lavSider(ms = iDag()) {
  const v1 = sondeTal('voyager1', ms), v2 = sondeTal('voyager2', ms), nh = sondeTal('newhorizons', ms);
  const timer = Math.round(v1.lys / 3600);
  return {
    kant: {
      kort: 'Neptun er den yderste planet, 4,5 milliarder km fra Solen. Herude er Solen kun en lille, skarp stjerne. Men solsystemet slutter ikke her.',
      tal: [['Fra Solen', 'ca. 30 AU'], ['Et år på Neptun', '165 år']],
      emner: [{
        titel: 'Er der mørkt herude?',
        tekst: '<p>Der er 900 gange mindre sollys end hos os. Men det er stadig ca. 450 gange så meget som lyset fra en fuldmåne, så man kunne sagtens læse en bog.</p>',
      }],
      videre: [gå('solsystem:neptun', 'Besøg Neptun'), sted('yderst', 'Ud til Kuiperbæltet')],
      ærligt: ÆRLIGT,
    },
    sonderne: {
      kort: `<b>Voyager 1</b> er det fjerneste, mennesker har bygget. I dag er den ${miaKm(v1.km).replace('mia.', 'milliarder')} væk, og lyset er ca. ${timer} timer om at nå derud. Sporene viser vejen siden 1977, og der er én prik for hvert år.`,
      tal: [['Lyset til Voyager 1', lysTidTekst(v1.lys)], ['Lyset til Voyager 2', lysTidTekst(v2.lys)]],
      emner: [
        {
          titel: 'Hvorfor flyver den ene op og den anden ned?',
          tekst: '<p>De to sonder brugte planeternes tyngdekraft til at svinge. Voyager 1 fløj tæt forbi Saturns måne Titan i 1980, og det sendte den op over planeternes baner. Voyager 2 fløj hen over Neptuns nordpol i 1989 og blev bøjet nedad.</p>',
        },
        {
          titel: 'Hvor hurtigt flyver de?',
          tekst: `<p>Voyager 1 flyver ca. ${tusind(Math.round(v1.kms * 3.6) * 1000)} km i timen. Så hurtigt ville det tage ca. 6 minutter at flyve fra København til New York. Der er ingen luft til at bremse den, så den bliver ved uden motor.</p>`,
        },
        {
          titel: 'Hvad er New Horizons?',
          tekst: `<p>New Horizons er den sonde, der fløj forbi Pluto i 2015 og forbi den lille isklode Arrokoth i 2019. Den er på vej ud igennem bæltet og er nu ${Math.round(nh.solAU)} AU fra Solen.</p>`,
        },
        {
          titel: 'Er de ude af solsystemet?',
          tekst: '<p>Ja og nej. De er ude af <b>solvinden</b>, den strøm af partikler, der hele tiden blæser ud fra Solen. Voyager 1 kom ud i 2012 og Voyager 2 i 2018, som de eneste. Men Solens tyngdekraft når meget længere ud, og den er de slet ikke ude af.</p>',
        },
      ],
      videre: [sted('yderst', 'Hele bæltet'), gå('solsystem:pluto', 'Besøg Pluto'), gå('solsystem:neptun', 'Besøg Neptun')],
      nørd: `<p><b>Tallene i dag:</b> Voyager 1 er ${Math.round(v1.solAU)} AU fra Solen, Voyager 2 er ${Math.round(v2.solAU)} AU, og New Horizons er ${Math.round(nh.solAU)} AU.</p>`
        + '<p><b>Hvor ved vi det fra?</b> NASA\'s JPL følger sonderne med store antenner og regner deres baner ud til år 2100 (New Horizons til 2050). AtomLab har gemt deres plads og fart på ca. 90 dage for hver sonde og regner en blød kurve imellem. Fejlen er mindre end prikken. Intet hentes fra nettet.</p>'
        + '<p><b>Afstanden til Jorden falder lidt i begyndelsen af hvert år,</b> selv om Voyager 1 hele tiden flyver væk fra Solen. Jorden flyver nemlig hurtigere rundt om Solen, end Voyager flyver udad.</p>',
      ærligt: '<p>Afstandene og sporene er rigtige, men sonderne er tegnet som prikker, der er mange milliarder gange for store. I virkeligheden er deres store antenne 3,7 meter bred. De stiplede streger er hjælpelinjer: De viser, hvor langt sonderne er over eller under planeternes baner.</p>',
    },
    eris: dværg('<b>Eris</b> er næsten lige så stor som Pluto, men lige nu mere end dobbelt så langt væk. Den blev fundet i 2005, og så begyndte astronomerne at diskutere, hvad en planet er. Det endte med et nyt ord: dværgplanet.', [['Fra Solen', 'ca. 95 AU'], ['Et år på Eris', 'ca. 560 år']]),
    haumea: dværg('<b>Haumea</b> snurrer rundt på kun 4 timer. Så hurtigt, at den er blevet aflang, næsten som en rugbybold. Og den har en ring om sig.', [['Fra Solen', 'ca. 50 AU'], ['Et døgn på Haumea', 'ca. 4 timer']]),
    makemake: dværg('<b>Makemake</b> er en af de klareste iskloder derude. Alligevel blev den først fundet i 2005. Den er ca. 1.430 km bred, lidt under halvt så bred som Månen.', [['Fra Solen', 'ca. 53 AU'], ['Et år på Makemake', 'ca. 305 år']]),
  };
}
