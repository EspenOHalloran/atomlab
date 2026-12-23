// Tallene til gåden "Hvordan virker tyngdekraften i det allermindste?" (js/gaader/tyngdekraft.js). Uden Three.js, så de kan
// testes i Node (tests/gaader.mjs). Kilderne og tallene: docs/fakta-gaader-tyngdekraft.md.

export const G = 6.6743e-11; // CODATA 2022, m³/(kg s²)

// Tingene på bordet. gram: et skøn. x, y: pladsen på bordet i cm (y mod den, der ser på). r: en kugle i cm, som tingen
// regnes som (ca. samme rumfang), når tingene mødes. Alle er tungere end det letteste, nogen har målt tyngdekraften fra.
export const BORD = [
  { id: 'viskelæder', gram: 20, r: 1.45, x: 0, y: 0 },
  { id: 'blyant', gram: 5, r: 1.15, x: 9, y: 2 },
  { id: 'glaskugle', gram: 5, r: 0.78, x: -7, y: 5 },
  { id: 'terning', gram: 4, r: 0.9, x: 3, y: -8 },
  { id: 'mønt', gram: 3.6, r: 0.47, x: -5, y: -6 },
  { id: 'clips', gram: 1, r: 0.32, x: 5, y: 8 },
  { id: 'clips2', gram: 1, r: 0.32, x: 1.2, y: 6.9 },
  { id: 'clips3', gram: 1, r: 0.32, x: 8.9, y: 6.8 },
  { id: 'guldkugle', gram: 0.09, r: 0.1, x: -2, y: 10 },
];

// Tingene trækker i hinanden efter Newtons lov (skridt på 5 s), og de klistrer sammen, når de rører. Ingen luft, ingen
// statisk elektricitet, og de starter helt i ro (Jordens drejning er ikke med, se faktafilen).
// Svaret: minutter (antal), plads (x, y, z i cm pr. ting pr. minut), møder [{ time, a, b }] (a og b er lister af numre),
// færdig (timer, til alt er én klump) og midt (tyngdepunktet i cm). z er højden over bordet.
export function faldSammen(ting = BORD, { skridt = 5, højst = 24 } = {}) {
  const N = ting.length;
  let klumper = ting.map((t, i) => ({ m: t.gram / 1000, p: [t.x / 100, t.y / 100, t.r / 100], v: [0, 0, 0], dele: [{ i, o: [0, 0, 0] }] }));
  const plads = [];
  const møder = [];
  const gem = () => {
    const nu = new Float32Array(N * 3);
    for (const k of klumper) for (const d of k.dele) for (let c = 0; c < 3; c++) nu[d.i * 3 + c] = (k.p[c] + d.o[c]) * 100;
    plads.push(nu);
  };
  const rører = (a, b) => a.dele.some((d) => b.dele.some((e) => {
    const x = b.p[0] + e.o[0] - a.p[0] - d.o[0], y = b.p[1] + e.o[1] - a.p[1] - d.o[1], z = b.p[2] + e.o[2] - a.p[2] - d.o[2];
    return Math.sqrt(x * x + y * y + z * z) < (ting[d.i].r + ting[e.i].r) / 100;
  }));
  gem();
  for (let s = 1; klumper.length > 1 && s * skridt <= højst * 3600; s++) {
    for (let i = 0; i < klumper.length; i++) {
      for (let j = i + 1; j < klumper.length; j++) {
        const a = klumper[i], b = klumper[j];
        const x = b.p[0] - a.p[0], y = b.p[1] - a.p[1], z = b.p[2] - a.p[2];
        const r2 = x * x + y * y + z * z;
        const f = (G * skridt) / (r2 * Math.sqrt(r2));
        a.v[0] += f * b.m * x; a.v[1] += f * b.m * y; a.v[2] += f * b.m * z;
        b.v[0] -= f * a.m * x; b.v[1] -= f * a.m * y; b.v[2] -= f * a.m * z;
      }
    }
    for (const k of klumper) for (let c = 0; c < 3; c++) k.p[c] += k.v[c] * skridt;
    for (let i = 0; i < klumper.length; i++) {
      for (let j = i + 1; j < klumper.length; j++) {
        const a = klumper[i], b = klumper[j];
        if (!rører(a, b)) continue;
        const m = a.m + b.m;
        const mid = (u, w) => [0, 1, 2].map((c) => (u[c] * a.m + w[c] * b.m) / m);
        const p = mid(a.p, b.p);
        const flyt = (k) => k.dele.map((d) => ({ i: d.i, o: d.o.map((o, c) => o + k.p[c] - p[c]) }));
        møder.push({ time: (s * skridt) / 3600, a: a.dele.map((d) => d.i), b: b.dele.map((d) => d.i) });
        klumper[i] = { m, p, v: mid(a.v, b.v), dele: [...flyt(a), ...flyt(b)] };
        klumper = klumper.filter((_, n) => n !== j);
        j = i; // (den nye klump kan røre flere)
      }
    }
    if ((s * skridt) % 60 === 0 || klumper.length === 1) gem();
  }
  const M = ting.reduce((s, t) => s + t.gram, 0);
  const midt = ['x', 'y', 'r'].map((k) => ting.reduce((s, t) => s + t.gram * t[k], 0) / M);
  return { minutter: plads.length - 1, plads, møder, færdig: klumper.length === 1 ? møder.at(-1).time : null, midt };
}

// Pladserne efter så mange timer (mellem to minutter tegnes en lige linje), skrevet i ud
export function pladsVed(fald, timer, ud) {
  const m = Math.min(fald.minutter, Math.max(0, timer * 60));
  const i = Math.min(fald.minutter - 1, Math.floor(m)), f = m - i;
  const a = fald.plads[i], b = fald.plads[i + 1];
  for (let n = 0; n < ud.length; n++) ud[n] = a[n] + (b[n] - a[n]) * f;
  return ud;
}

// Magneten: hvor hårdt den trækker i clipsen, målt i Jordens træk (1 = lige så hårdt). d: afstanden fra magnetens underside til
// clipsen i cm. Formen (stiger meget hurtigt tæt på) er rigtig, tallet er valgt, så en lille magnet vinder ved VINDER cm.
export const VINDER = 1.0;
export const magnetTræk = (d) => (VINDER / Math.max(0.25, d)) ** 3;

// Det, nogen har målt tyngdekraften fra, og et sandkorn, som ingen har målt den fra (nr. 1, 2, 4 og 13). mg: det, der trækker.
export const TRÆKKER = [
  { id: 'bly', navn: 'blykugler', år: 1798, mg: 158e6, målt: true },
  { id: 'guld', navn: 'guldkugler', år: 2021, mg: 90, målt: true },
  { id: 'plade', navn: 'plader', år: 2026, mg: 7.6, målt: true }, // firkantede plader af silicium, 2,6 × 2,6 × 0,5 mm
  { id: 'sand', navn: 'sandkorn', år: null, mg: 0.089, målt: false }, // et fint sandkorn: 0,4 mm kvarts (2.650 kg/m³)
];

// Kvarts (SiO2, P3221), som sand er lavet af: cellens mål i ångstrøm og de ni atomers pladser (brøkdele af cellen). Hvert
// siliciumatom har fire oxygenatomer 1,61 Å væk (tjekket i tests/gaader.mjs). [silicium?, x, y, z i ångstrøm]
export const KVARTS = { a: 4.913, c: 5.405 };
export function kvartsCelle() {
  const { a, c } = KVARTS;
  const drej = [(x, y, z) => [x, y, z], (x, y, z) => [-y, x - y, z + 2 / 3], (x, y, z) => [-x + y, -x, z + 1 / 3], (x, y, z) => [y, x, -z], (x, y, z) => [x - y, -y, -z + 1 / 3], (x, y, z) => [-x, -x + y, -z + 2 / 3]];
  const ind = (v) => (((v % 1) + 1) % 1);
  const ens = (p, q) => p.every((v, i) => { const d = Math.abs(v - q[i]); return Math.min(d, 1 - d) < 1e-3; });
  const ud = [];
  for (const [si, x, y, z] of [[true, 0.4697, 0, 2 / 3], [false, 0.4135, 0.2669, 0.7858]]) {
    const pladser = [];
    for (const f of drej) { const q = f(x, y, z).map(ind); if (!pladser.some((p) => ens(p, q))) pladser.push(q); }
    for (const [u, v, w] of pladser) ud.push([si, a * (u - v / 2), (a * v * Math.sqrt(3)) / 2, c * w]);
  }
  return ud;
}
// Atomet nr. n i cellen (i, j, k)
export const kvartsPlads = ([, x, y, z], i, j, k) => [x + KVARTS.a * (i - j / 2), y + (KVARTS.a * j * Math.sqrt(3)) / 2, z + KVARTS.c * k];
