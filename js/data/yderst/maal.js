// Linealen, tallene og zoomet i "Yderst ude" (docs/drejebog-ud-af-solsystemet.md, afsnit 4). Uden Three.js.
import { AU } from '../planeter.js';

const komma = (x, d) => x.toFixed(d).replace('.', ',');
const tusind = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, '.');

// Linealen: den længste runde længde (1, 2 eller 5 gange en tierpotens), der er højst maksPx bred, når en pixel er
// auPrPx AU. Under 0,1 AU i km. Giver { au, px, tekst }.
export function lineal(auPrPx, maksPx) {
  const km = auPrPx * maksPx < 0.1;
  const længst = auPrPx * maksPx * (km ? AU : 1);
  const ti = 10 ** Math.floor(Math.log10(længst) + 1e-9);
  const tal = [5, 2, 1].find((f) => f * ti <= længst * (1 + 1e-9)) * ti;
  const au = km ? tal / AU : tal;
  const tekst = !km ? `${komma(tal, Math.max(0, -Math.floor(Math.log10(tal) + 1e-9)))} AU` : tal >= 1e6 ? `${tusind(tal / 1e6)} mio. km` : `${tusind(tal)} km`;
  return { au, px: au / auPrPx, tekst };
}

// "26,0 mia. km" og "24 t 3 min" (afrundet til hele minutter)
export const miaKm = (km) => `${komma(km / 1e9, 1)} mia. km`;
export function lysTidTekst(sek) {
  const min = Math.round(sek / 60);
  return `${Math.floor(min / 60)} t ${min % 60} min`;
}

// Dags dato fra enhedens ur. Står uret før 2027 eller efter 2099, er det forkert, og så bruges 2. januar 2027.
export const NORMAL_DAG = Date.UTC(2027, 0, 2);
export const iDag = (nu = Date.now()) => (nu >= Date.UTC(2027, 0, 1) && nu < Date.UTC(2100, 0, 1) ? nu : NORMAL_DAG);

const MÅNEDER = ['januar', 'februar', 'marts', 'april', 'maj', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'december'];
export const datoTekst = (ms) => { const d = new Date(ms); return `${d.getUTCDate()}. ${MÅNEDER[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
export const årAf = (ms) => 1970 + ms / (365.2425 * 864e5);
export const msAfÅr = (år) => (år - 1970) * 365.2425 * 864e5;
