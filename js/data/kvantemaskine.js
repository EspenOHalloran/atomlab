// Turen ned gennem kvantecomputeren (Kvantefysik, turen "Pilen på kuglen", trin 1): stederne på vejen, kulden og kameraets vej. Uden Three.js
// og DOM, så det kan testes i Node (tests/kvante-kugle.mjs). Temperaturerne er målt i en rigtig maskine og står med kilde i
// docs/fakta-kvantefysik/kvantecomputeren.md ("Temperaturerne ned gennem maskinen"). Scenen er js/kvante/nedtur.js.

// Stederne oppefra. u: hvor langt nede på den gule pil (0-1), y: pladens højde i maskinens egne mål (som i lav_maskine.py), grader: over det
// koldeste, noget kan blive (kelvin), tal: sådan skrives det, når man er der, som: ét sammenligningspunkt
const KOLDERE = 'Koldere end rummet mellem stjernerne';
export const STEDER = [
  { id: 'top', u: 0.1, y: 0, r: 3.0, grader: 293, tal: '293', som: '20 °C, som i en stue' },
  { id: 'p50', u: 0.27, y: -1.85, r: 2.72, grader: 35, tal: 'ca. 35', som: 'ca. −238 °C, omtrent som på Pluto' },
  { id: 'p4', u: 0.43, y: -3.6, r: 2.42, grader: 2.85, tal: 'ca. 3', som: 'Omtrent som rummet mellem stjernerne' },
  { id: 'still', u: 0.57, y: -5.0, r: 2.08, grader: 0.88, tal: 'ca. 0,9', som: KOLDERE },
  { id: 'kold', u: 0.7, y: -6.25, r: 1.84, grader: 0.082, tal: 'ca. 0,08', som: KOLDERE },
  { id: 'bund', u: 0.83, y: -7.6, r: 1.66, grader: 0.015, tal: 'ca. 0,015', som: KOLDERE },
  { id: 'chip', u: 1, y: -9.12, r: 0, grader: 0.015, tal: 'ca. 0,015', som: KOLDERE },
];
export const VED = 0.035; // så tæt på et sted (på pilen) står tallet præcist, og slipper man her, falder ringen på plads

const komma = (x, d) => x.toFixed(d).replace('.', ',');
// Tallet mellem stederne: to cifre, der betyder noget
export function skrivGrader(g) {
  if (g >= 100) return String(Math.round(g / 10) * 10);
  if (g >= 10) return String(Math.round(g));
  if (g >= 1) return komma(g, 1);
  return komma(g, g >= 0.1 ? 2 : 3);
}
export const stedVed = (u) => STEDER.find((s) => Math.abs(s.u - u) <= VED || (s.id === 'top' && u < s.u) || (s.id === 'chip' && u > STEDER[5].u)) ?? null;
// Kulden ved u: { tal, som }. Mellem to plader falder den jævnt (lige mange gange koldere for hvert skridt).
export function kuldeVed(u) {
  const her = stedVed(u);
  if (her) return { tal: her.tal, som: her.som, id: her.id };
  const i = STEDER.findIndex((s) => s.u > u);
  const [a, b] = [STEDER[i - 1], STEDER[i]];
  const x = (u - a.u - VED) / (b.u - a.u - 2 * VED);
  return { tal: `ca. ${skrivGrader(a.grader * (b.grader / a.grader) ** x)}`, som: '', id: null };
}
export const KULDE = { titel: 'Kulden her', enhed: 'grader over det koldeste, noget kan blive (ca. −273 °C)' };

// Kameraets vej: [u, højden, det ser på, halv bredde og halv højde af det, der skal kunne ses, vinkel oppefra, vinkel rundt] (grader)
const VEJ = [
  [0, -4.35, 3.3, 5.75, 9, 16],
  [0.1, -0.75, 3.35, 2.0, 7, 20],
  [0.27, -2.35, 3.0, 1.8, 13, 36],
  [0.43, -4.05, 2.6, 1.6, 14, 50],
  [0.57, -5.4, 2.25, 1.4, 15, 38],
  [0.7, -6.65, 2.0, 1.3, 15, 24],
  [0.83, -8.05, 1.8, 1.35, 13, 12],
  [1, -9.05, 0.66, 0.66, 3, 9],
];
// En blød kurve gennem stederne (Hermite med hældninger, der ikke skyder over)
export function kameraVed(u) {
  const x = Math.min(1, Math.max(0, u));
  let i = 1;
  while (i < VEJ.length - 1 && x > VEJ[i][0]) i++;
  const [a, b] = [VEJ[i - 1], VEJ[i]];
  const h = b[0] - a[0];
  const t = (x - a[0]) / h;
  const hæld = (k, n) => {
    if (k <= 0 || k >= VEJ.length - 1) return 0;
    const f = (VEJ[k][n] - VEJ[k - 1][n]) / (VEJ[k][0] - VEJ[k - 1][0]);
    const e = (VEJ[k + 1][n] - VEJ[k][n]) / (VEJ[k + 1][0] - VEJ[k][0]);
    return f * e <= 0 ? 0 : (2 * f * e) / (f + e);
  };
  const ved = (n) => {
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * a[n] + (t3 - 2 * t2 + t) * h * hæld(i - 1, n) + (3 * t2 - 2 * t3) * b[n] + (t3 - t2) * h * hæld(i, n);
  };
  return { y: ved(1), halv: [ved(2), ved(3)], op: ved(4), rundt: ved(5) };
}
