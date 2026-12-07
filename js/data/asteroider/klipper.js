// De nære klipper inde i asteroidebæltet (docs/drejebog-asteroidebaeltet.md, afsnit 10, A2 "Dykket"). Uden Three.js,
// så det kan testes i Node (tests/asteroider.mjs).
//
// - Bæltets prikker er de klareste rigtige asteroider (H under 15, ca. 2 km og derover). Tæt på målet for dykket tegner
//   vi også de mindre klipper over 1 km (dem har vi ikke baner for her): et "nærfelt" med fast frø (det er det samme
//   hver gang), klipperne spredt tilfældigt med den rigtige tæthed.
// - Tætheden (fakta B6 og afsnit 6, regnet): I den tætteste del af bæltet (ca. 2,8 AU tæt ved Jordens baneplan) er der
//   ca. 4.400 asteroider med H under 15 pr. AU³. Ganget op til NASA's 1,1-1,9 millioner over 1 km (midten 1,5 mio.
//   mod JPL's ca. 64.000 med H under 15) giver det ca. 0,03 klipper pr. (mio. km)³, og afstanden til den nærmeste nabo
//   er i snit 0,554 · tætheden^(-1/3) = ca. 1,8 mio. km (tilfældigt fordelt).
// - Størrelserne følger en potenslov (antallet over D falder som 1/D²): de fleste 1-3 km, få over 10 km.
// - Målet for dykket er klippe 0 midt i feltet (3 km bred). Frøet er valgt, så dens nærmeste nabo er ca. 2,3 mio. km
//   væk (testen kræver 1,5-3 mio. km), lidt over middel (ca. 1,8 mio. km i feltet og i teorien).

export const AU_KM = 149597870.7;
export const MÅNEN_AFSTAND_KM = 384400; // middelafstanden fra Jorden til Månen
export const TÆTHED = 0.03; // klipper over 1 km pr. (mio. km)³ i den tætteste del af bæltet (regnet, fakta B6)
export const FELT_MKM = 45; // nærfeltets radius (mio. km, 0,3 AU): man er inde i det, når klipperne toner ind
export const MÅL_D = 3; // km: klippen, man dykker ned til
export const MAKS_D = 20; // km: den største klippe i feltet
export const FRØ = 20; // valgt blandt de første 60 frø: målets nabo er 2,34 mio. km væk og 3,0 km bred
export const FORMER = 6; // antal forskellige former (kantede klumper med kratere)

// En lille tilfældighedsmaskine med fast frø (mulberry32), så feltet er det samme hver gang
export function tilfældig(frø) {
  let s = frø >>> 0;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// H (lysstyrken, som astronomerne regner den) for en klippe med diameteren D km og albedoen p (hvor meget lys den kaster
// tilbage): D = 1.329 km / √p · 10^(-H/5) (CNEOS/JPL). p = 0,15 er midt mellem de lyse (S) og de mørke (C).
export const hFraD = (D, p = 0.15) => 5 * Math.log10(1329 / (D * Math.sqrt(p)));
export const dFraH = (H, p = 0.15) => (1329 / Math.sqrt(p)) * 10 ** (-H / 5);

// Lysstyrken på himlen (størrelsesklassen m: jo mindre, jo lysere, øjet ser ned til ca. 6) for en klippe med H, r AU
// fra Solen og Δ AU fra den, der ser, med fasevinklen α (radianer, H-G-systemet med G = 0,15)
export function lysstyrke(H, r, Δ, α = 0) {
  const t = Math.tan(α / 2);
  const Φ1 = Math.exp(-3.33 * t ** 0.63), Φ2 = Math.exp(-1.87 * t ** 1.22);
  return H + 5 * Math.log10(r * Δ) - 2.5 * Math.log10(0.85 * Φ1 + 0.15 * Φ2);
}
export const ØJETS_GRÆNSE = 6; // den svageste stjerne, øjet kan se på en mørk himmel

// Nærfeltet: { antal, x, y, z (km fra målet), D (km), H, form (0 til FORMER-1), akse (enhedsvektorer, 3 pr. klippe),
// fart (rad/s, så de drejer langsomt), fase }. Klippe 0 er målet midt i feltet.
export function lavNærfelt({ frø = FRØ, radius = FELT_MKM, tæthed = TÆTHED } = {}) {
  const r = tilfældig(frø);
  const antal = 1 + Math.round(tæthed * (4 / 3) * Math.PI * radius ** 3);
  const x = new Float64Array(antal), y = new Float64Array(antal), z = new Float64Array(antal);
  const D = new Float64Array(antal), H = new Float64Array(antal), form = new Uint8Array(antal);
  const akse = new Float64Array(antal * 3), fart = new Float64Array(antal), fase = new Float64Array(antal);
  for (let i = 0; i < antal; i++) {
    if (i > 0) {
      // Jævnt i kuglen: en retning og radius · ∛u
      const cz = r() * 2 - 1, v = r() * 2 * Math.PI, s = Math.sqrt(1 - cz * cz), ρ = radius * 1e6 * Math.cbrt(r());
      x[i] = ρ * s * Math.cos(v); y[i] = ρ * cz; z[i] = ρ * s * Math.sin(v);
      D[i] = Math.min(MAKS_D, (1 - r()) ** -0.5); // P(over D) = 1/D² fra 1 km
    } else D[i] = MÅL_D;
    H[i] = hFraD(D[i]);
    form[i] = Math.floor(r() * FORMER);
    const az = r() * 2 - 1, av = r() * 2 * Math.PI, as = Math.sqrt(1 - az * az);
    akse.set([as * Math.cos(av), az, as * Math.sin(av)], i * 3);
    fart[i] = (2 * Math.PI) / (60 + r() * 90); // en omgang på 1-2,5 minutter (meget hurtigere end de rigtige)
    fase[i] = r() * 2 * Math.PI;
  }
  return { antal, x, y, z, D, H, form, akse, fart, fase, radius, tæthed };
}

// Klippe i's nærmeste nabo i feltet: { j, km } (afstanden mellem midterne)
export function nærmeste(felt, i) {
  let j = -1, d2 = Infinity;
  for (let k = 0; k < felt.antal; k++) {
    if (k === i) continue;
    const dx = felt.x[k] - felt.x[i], dy = felt.y[k] - felt.y[i], dz = felt.z[k] - felt.z[i];
    const q = dx * dx + dy * dy + dz * dz;
    if (q < d2) { d2 = q; j = k; }
  }
  return { j, km: Math.sqrt(d2) };
}

// Middelafstanden til den nærmeste nabo for klipperne midt i feltet (inden for halvdelen af radius, så kanten ikke tæller)
export function middelNabo(felt) {
  let sum = 0, n = 0;
  for (let i = 0; i < felt.antal; i++) {
    if (Math.hypot(felt.x[i], felt.y[i], felt.z[i]) > felt.radius * 0.5e6) continue;
    sum += nærmeste(felt, i).km;
    n++;
  }
  return sum / n;
}

// En afstand i km som tekst (dansk, to betydende cifre): "12 km", "48.000 km", "2,1 mio. km", "1,9 mia. km"
export function afstandTekst(km) {
  const to = (x) => (x >= 10 ? Math.round(x) : Math.round(x * 10) / 10).toLocaleString('da-DK');
  if (km >= 1e9) return `${to(km / 1e9)} mia. km`;
  if (km >= 1e6) return `${to(km / 1e6)} mio. km`;
  if (km >= 100) {
    const e = 10 ** (Math.floor(Math.log10(km)) - 1); // to betydende cifre
    return `${(Math.round(km / e) * e).toLocaleString('da-DK')} km`;
  }
  return `${Math.max(1, Math.round(km))} km`;
}
