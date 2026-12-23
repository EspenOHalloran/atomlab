// Turen baglæns til gåden "Hvad var der før Big Bang?" (docs/fakta-gaader-foer-big-bang.md, "Tal til scenen"). Uden
// Three.js, så det kan testes i Node (tests/gaader.mjs). tid er år efter Big Bang, og afstanden er i forhold til i dag.

const SEKUND = 1 / 31557600; // i år

// [tid, afstand] fra i dag og tilbage: regnet med Ω_m = 0,315, H₀ = 67,4 og stråling 9,21 · 10⁻⁵
const TABEL = [
  [13.8e9, 1], [1e9, 0.15], [200e6, 0.0515], [10e6, 0.00718], [3e6, 0.00332], [1e6, 0.00167], [380e3, 0.00093],
  [180 * SEKUND, 3e-9], [SEKUND, 2e-10],
];

// Afstanden mellem galakserne i forhold til i dag: log-interpolation i tabellen (uden for den: den nærmeste)
export function afstand(tid) {
  if (tid >= TABEL[0][0]) return 1;
  for (let i = 1; i < TABEL.length; i++) {
    const [t1, a1] = TABEL[i];
    if (tid < t1) continue;
    const [t0, a0] = TABEL[i - 1];
    const f = Math.log(tid / t1) / Math.log(t0 / t1);
    return a1 * (a0 / a1) ** f;
  }
  return TABEL.at(-1)[1];
}

// Strålingens temperatur i kelvin (2,725 K i dag)
export const temperatur = (tid) => 2.725 / afstand(tid);

// Håndtagets stop, fra i dag (0) og baglæns. Pladsen s er et tal mellem dem. Det sidste (KANT) er dér, hvor teorierne
// slipper op (ca. 10⁻⁴³ s), og længere kan håndtaget ikke komme.
export const STOP = [
  { id: 'iDag', tid: 13.8e9 }, { id: 'galakser', tid: 1e9 }, { id: 'stjerner', tid: 200e6 }, { id: 'moerke', tid: 10e6 },
  { id: 'vaeg', tid: 380e3 }, { id: 'minutter', tid: 180 * SEKUND }, { id: 'sekund', tid: SEKUND }, { id: 'kant', tid: 1e-43 * SEKUND },
];
export const VÆG = 4;
export const SEKUNDET = 6;
export const KANT = 7;

// Tiden på pladsen s (også log: hvert stykke er mange gange tidligere)
export function tidVed(s) {
  const x = Math.min(KANT, Math.max(0, s));
  const i = Math.min(KANT - 1, Math.floor(x));
  return STOP[i].tid * (STOP[i + 1].tid / STOP[i].tid) ** (x - i);
}
