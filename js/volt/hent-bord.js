// Bordet fra Blender hentes, når Volt og ampere åbnes første gang. Imens ses ingenting, og "Henter bordet …" kommer efter et sekund. Efter 6
// sekunder, eller hvis en fil mangler, kommer de simple former fra js/volt/bord.js (js/blender/hent.js). ?bord=gammel viser dem altid.
import { lavHentModel } from '../blender/hent.js';

const gammel = new URLSearchParams(location.search).get('bord') === 'gammel';
export const lavHentBord = (valg) => lavHentModel({ ...valg, gammel, navn: 'Bordet', tekst: 'Henter bordet …', hent: () => import('./bord-blender.js').then((m) => m.hentPynt()) });
