// Det, tegningerne i Ørsteds bog deler (js/bog/oersted.js, turen og laboratoriet, og js/bog/oersted-gaade.js, gåden):
//   farverne    blæk og papir, når lyset er tændt, og det samme byttet om, når det er dæmpet (NAT og LYSBLÆK). Rød er nålens
//               nordende, og lyseblå er det, man kan trække i eller trykke på
//   varmeFarve  trådens farve efter temperaturen i kelvin (mørkerød, orange, gul og hvidgul)

import { SYNLIG, VARMEST } from '../data/opdagelser/oersted.js';

export const BLÆK = [27, 22, 18], PAPIR = [239, 228, 207], NAT = [24, 18, 14], LYSBLÆK = [226, 212, 184];
export const RØD = '#c2281e', BLÅ = '#5cc4f2', BLÅ_KANT = '#0f5678';
const VARME = [[SYNLIG, [70, 6, 2]], [980, [176, 26, 8]], [1250, [246, 92, 14]], [1550, [255, 176, 60]], [VARMEST, [255, 240, 196]]];

export const klem = (x, a, b) => Math.max(a, Math.min(b, x));
export const glat = (a, b, x) => { const t = klem((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const bland = (a, b, t) => a.map((x, i) => Math.round(x + (b[i] - x) * t));
export const rgb = (c, a = 1) => `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${a})`;

export function varmeFarve(T) {
  let i = 1;
  while (i < VARME.length - 1 && T > VARME[i][0]) i++;
  const [a, fa] = VARME[i - 1], [b, fb] = VARME[i];
  return bland(fa, fb, klem((T - a) / (b - a), 0, 1));
}
