// Tonekurven (ACES, som Three.js regner den i ACESFilmicToneMapping) uden Three.js, så mørke farver kan vælges efter,
// hvordan de ENDER på skærmen. Kurven presser det mørkeste mod sort og gør farverne renere: En mørk lilla, der lægges
// svagt på himlen, mister alt sit røde og bliver rent blå (review af 3D, forslag 1a, docs/review-3d.md).

export const EKSPONERING = 1.05; // renderer.toneMappingExposure i js/scene3d.js

// Rækkerne i de to matricer (ind i ACES' farverum og ud igen)
const IND = [[0.59719, 0.35458, 0.04823], [0.076, 0.90834, 0.01566], [0.0284, 0.13383, 0.83777]];
const UD = [[1.60475, -0.53108, -0.07367], [-0.10208, 1.10813, -0.00605], [-0.00327, -0.07276, 1.07602]];
const gange = (m, v) => m.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);

// Den omvendte matrix (3 × 3)
function omvendt([[a, b, c], [d, e, f], [g, h, i]]) {
  const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  return [[e * i - f * h, c * h - b * i, b * f - c * e], [f * g - d * i, a * i - c * g, c * d - a * f], [d * h - e * g, b * g - a * h, a * e - b * d]]
    .map((r) => r.map((x) => x / det));
}
const IND_OMV = omvendt(IND), UD_OMV = omvendt(UD);

const kurve = (v) => (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081);
// Kurven baglæns: v løser (1 − 0,983729y)v² + (0,0245786 − 0,432951y)v − (0,000090537 + 0,238081y) = 0
function kurveOmvendt(y) {
  const a = 1 - 0.983729 * y, b = 0.0245786 - 0.432951 * y, c = -(0.000090537 + 0.238081 * y);
  return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
}
const tilSRGB = (x) => 255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
const fraSRGB = (x) => ((x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);

// Lyset i scenen (lineært [r, g, b]) → farven på skærmen (0-255)
export function påSkærmen(lys) {
  const v = gange(IND, lys.map((x) => (x * EKSPONERING) / 0.6)).map(kurve);
  return gange(UD, v).map((x) => tilSRGB(Math.min(1, Math.max(0, x))));
}

// Farven, man vil se på skærmen (0-255) → lyset, scenen skal have (lineært [r, g, b], aldrig under 0)
export function tilScenen(farve) {
  const v = gange(UD_OMV, farve.map(fraSRGB)).map(kurveOmvendt);
  return gange(IND_OMV, v).map((x) => Math.max(0, (x * 0.6) / EKSPONERING));
}

// ---------- Himlens farver (js/scene3d.js og det sorte huls bøjede himmel i js/kosmos/linse.js) ----------
export const BUND = 0x03040c; // himlens bund, næsten sort
// Fire store, meget svage tågeskyer: [farven midt i skyen PÅ SKÆRMEN (0-255), sted, bredde]. Før 22. december 2026 var de
// mættede farver (fx 0x5b2bff), og tonekurven gjorde dem til rent blå pletter, (0, 2, 123). Nu er de grålige og kun lige
// til at ane.
export const TÅGER = [
  [[20, 17, 34], [-600, 200, -900], 1100],
  [[11, 21, 30], [700, -150, -800], 900],
  [[29, 16, 24], [200, 500, 900], 1000],
  [[14, 18, 36], [-500, -400, 700], 900],
];
const TÅGE_MIDT = 0.9; // tågebilledets styrke i midten (lavPrikTekstur(true) i scene3d.js, også i linse.js)
// Lyset, en tågesky lægger oven i bunden, hvor dens billede er 1 (lineært [r, g, b])
export function tågeLys(skærmfarve) {
  const bund = [16, 8, 0].map((s) => fraSRGB((BUND >> s) & 255));
  return tilScenen(skærmfarve).map((x, i) => Math.max(0, x - bund[i]) / TÅGE_MIDT);
}
