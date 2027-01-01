// Bordet fra Blender hentes, når Volt og ampere åbnes første gang. Imens ses ingenting, og "Henter bordet …" kommer efter et sekund. Efter 6
// sekunder, eller hvis en fil mangler, kommer de simple former fra js/volt/bord.js (js/blender/hent.js). ?bord=gammel viser dem altid.
import { lavHentModel } from '../blender/hent.js';

const gammel = new URLSearchParams(location.search).get('bord') === 'gammel';
export const lavHentBord = (valg) => lavHentModel({ ...valg, gammel, navn: 'Bordet', tekst: 'Henter bordet …', hent: () => import('./bord-blender.js').then((m) => m.hentPynt()) });
// Elkedlen og cyklisterne til trin 5 (js/volt/hjem.js) hentes først, når turens trin 3 starter, så delen ikke tager længere tid at åbne
export const lavHentHjem = ({ hentet, ...valg }) => lavHentModel({ ...valg, gammel, navn: 'Elkedlen', tekst: 'Henter elkedlen …', hent: () => import('./hjem-blender.js').then((m) => m.hentPynt()).finally(hentet) });
export const uden = gammel; // (så hentes der intet)
