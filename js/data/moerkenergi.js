// Universets udvidelse til gåden om mørk energi (docs/fakta-gaader-moerk-energi.md, "Tal til scenen"). Uden Three.js, så det
// kan testes i Node (tests/gaader.mjs). T er milliarder år efter Big Bang, og a er afstanden mellem galakserne i forhold til i dag.

export const I_DAG = 13.8;
const OM = 0.315; // stof (Planck 2018), resten er mørk energi
const TH = 14.507; // 1/H₀ i milliarder år (H₀ = 67,4)

// Målt: den mørke energi er altid lige stærk
export const målt = (T) => Math.cbrt(OM / (1 - OM)) * Math.sinh(1.5 * Math.sqrt(1 - OM) * (T / TH)) ** (2 / 3);

// Kun tyngdekraft: det, alle ventede før 1998. Ens med målt i begyndelsen
export const kunTyngde = (T) => (1.5 * Math.sqrt(OM) * (T / TH)) ** (2 / 3);

// Den mørke energi bliver svagere (et spor, ikke et fund): w₀ og w_a fra Camilleri m.fl. 2026, regnet frem fra i dag
const OM2 = 0.305; // stof i den samling
const W0 = -0.861;
const WA = -0.6;
const fart = (a) => {
  const f = a ** (-3 * (1 + W0 + WA)) * Math.exp(-3 * WA * (1 - a));
  return Math.sqrt(OM2 / a + (1 - OM2) * f * a * a) / TH;
};
const SKRIDT = 0.1;
const SLUT = 60;
const tabel = (() => {
  const t = [1];
  for (let T = I_DAG; T < SLUT; T += SKRIDT) { // Runge-Kutta
    const a = t[t.length - 1];
    const k1 = fart(a), k2 = fart(a + (k1 * SKRIDT) / 2), k3 = fart(a + (k2 * SKRIDT) / 2), k4 = fart(a + k3 * SKRIDT);
    t.push(a + ((k1 + 2 * k2 + 2 * k3 + k4) * SKRIDT) / 6);
  }
  return t;
})();
// Før i dag er den målte kurve brugt
export function svagere(T) {
  if (T <= I_DAG) return målt(T);
  const x = Math.min((T - I_DAG) / SKRIDT, tabel.length - 1.001);
  const i = Math.floor(x);
  return tabel[i] + (tabel[i + 1] - tabel[i]) * (x - i);
}

// Farten for en bestemt galakse (hvor hurtigt a vokser), i forhold til den målte fart i dag
const D = 0.01;
const H0 = (målt(I_DAG + D) - målt(I_DAG - D)) / (2 * D);
export const fartAf = (kurve, T) => (kurve(T + D) - kurve(T - D)) / (2 * D) / H0;
