// Batteriet på et bord fra Blender er en skitse (25. december 2026) og ses kun med ?batteri=blender. Uden den er Batteriet, som det var, og
// intet hentes. Ventetiden, "Henter bordet …" og nødløsningen (batteriet uden bord) står i js/blender/hent.js.

import { lavHentModel } from '../blender/hent.js';

const skitse = new URLSearchParams(location.search).get('batteri') === 'blender';

export const lavHentBord = (valg) => (skitse ? lavHentModel({ ...valg, navn: 'Bordet', tekst: 'Henter bordet …', hent: () => import('./bord-blender.js').then((m) => m.hentPynt()) }) : null);
