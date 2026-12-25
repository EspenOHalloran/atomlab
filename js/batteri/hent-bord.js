// Bordet fra Blender hentes, når Batteriet åbnes første gang (0,26 MB på tablet, 0,59 MB på pc). Ventetiden, "Henter bordet …", shaderne på
// forhånd og nødløsningen (batteriet uden bord) står i js/blender/hent.js. ?batteri=gammel viser altid det gamle og henter intet.

import { lavHentModel } from '../blender/hent.js';

const gammel = new URLSearchParams(location.search).get('batteri') === 'gammel';

export const lavHentBord = (valg) => (gammel ? null : lavHentModel({ ...valg, navn: 'Bordet', tekst: 'Henter bordet …', hent: () => import('./bord-blender.js').then((m) => m.hentPynt()) }));
