// Bordet fra Blender hentes, når Strøm og magneter åbnes første gang (0,6 MB på tablet, 1,4 MB på pc). Imens er bordet mørkt og tomt, og
// bjælken "Henter bordet …" ses efter et sekund. Når det er klar, rejser tingene sig, og lampen tænder. Ventetiden og nødløsningen (det gamle
// bord) står i js/blender/hent.js. ?bord=gammel viser altid det gamle (til at sammenligne, tests/vaerktoejer/bord-sammenlign.mjs).

import { lavHentModel } from '../blender/hent.js';

const gammel = new URLSearchParams(location.search).get('bord') === 'gammel';

export const lavHentBord = (valg) => lavHentModel({ ...valg, gammel, navn: 'Bordet', tekst: 'Henter bordet …', hent: () => import('./bord-blender.js').then((m) => m.hentPynt()) });
