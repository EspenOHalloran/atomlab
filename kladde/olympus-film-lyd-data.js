// Lyden (js/solsystem/filmlyd.js): vindens styrke (0-1) ved et sekund i filmen. Mest, når kameraet går ud over kanten.
export const VIND = [[0, 0.1], [4, 0.25], [8, 0.35], [12, 0.5], [17, 0.5], [22, 0.75], [26, 0.6], [30, 0.8], [34, 0.45], [36.5, 0.4], [38.5, 1], [42, 0.75], [45, 0.5]];
// Tonerne: én rolig, dyb klang pr. klip, [fra, til, [Hz …]]. De lapper over hinanden, så skiftet er blødt som i billedet.
export const KLANGE = [
  [0, 9.5, [73.4, 110, 146.8]], // D, A, D
  [7.5, 18.5, [58.3, 116.5, 174.6]], // B, B, F
  [16.5, 27.5, [87.3, 130.8, 220]], // F, C, A
  [25.5, 35.5, [98, 146.8, 233.1]], // G, D, B
  [33.5, 45, [73.4, 110, 185]], // D, A, Fis
];
// Tallet ved et sekund i en liste [[t, værdi] …] med rette linjer imellem
export function kurveVed(liste, t) {
  const i = liste.findIndex(([x]) => x > t);
  if (i === 0) return liste[0][1];
  if (i < 0) return liste.at(-1)[1];
  const [a, x] = liste[i - 1], [b, y] = liste[i];
  return x + ((y - x) * (t - a)) / (b - a);
}
// Vindens styrke med små pust oven i
export const vindVed = (t) => kurveVed(VIND, t) * (0.78 + 0.14 * Math.sin(t * 0.9 + 1) + 0.08 * Math.sin(t * 2.3));
