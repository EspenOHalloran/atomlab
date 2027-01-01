// Laver js/data/liv/haemoglobin.js ud fra den målte struktur 2DN2: menneskets hæmoglobin uden ilt, 1,25 Å
// (Park, Yokoyama, Shibayama, Shiro og Tame 2006, J. Mol. Biol. 360:690-701, Protein Data Bank, CC0).
// Kør: node js/data/liv/lav-haemoglobin.mjs
// Første gang (eller for at hente igen): node js/data/liv/lav-haemoglobin.mjs <hele 2DN2.pdb>
//   Hele filen (825 KB) ligger på https://files.rcsb.org/download/2DN2.pdb. Værktøjet skærer den ned til 2DN2-udsnit.pdb.
//
// Hvad værktøjet gør:
// 1. Tager Cα (ét punkt pr. aminosyre på kædens ryg) i alle fire kæder, sidegruppernes atomer i den ene β-kæde og de fire hæm.
// 2. Tjekker, at β-kæden er HBB.protein uden det første M (som cellen klipper af).
// 3. Drejer molekylet: z langs den akse, hvor molekylet er ens, når man drejer det en halv omgang, x fra den ene β-kæde
//    mod den anden og nul i midten. Det er en drejning, aldrig en spejling (ellers ville spiralerne sno den forkerte vej).

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HBB } from './gener.js';

const her = dirname(fileURLToPath(import.meta.url));
const UDSNIT = join(her, '2DN2-udsnit.pdb');
const VORES = 'B'; // den β-kæde, der bliver bygget i programmet
const KÆDER = [['B', 'β'], ['A', 'α'], ['D', 'β'], ['C', 'α']];
const RYG = new Set(['N', 'CA', 'C', 'O', 'OXT']);
const TRE = { ALA: 'A', ARG: 'R', ASN: 'N', ASP: 'D', CYS: 'C', GLN: 'Q', GLU: 'E', GLY: 'G', HIS: 'H', ILE: 'I', LEU: 'L', LYS: 'K', MET: 'M', PHE: 'F', PRO: 'P', SER: 'S', THR: 'T', TRP: 'W', TYR: 'Y', VAL: 'V' };

const erAtom = (l) => l.startsWith('ATOM') || (l.startsWith('HETATM') && l.slice(17, 20) === 'HEM');
if (process.argv[2]) {
  const skal = (l) => {
    if (!erAtom(l)) return /^(HEADER|TITLE|COMPND|JRNL|HELIX|REMARK   2 )/.test(l);
    if (!' A'.includes(l[16])) return false; // kun den første, hvis et atom er målt to steder
    const navn = l.slice(12, 16).trim();
    return l.startsWith('HETATM') || navn === 'CA' || (l[21] === VORES && !RYG.has(navn));
  };
  const linjer = readFileSync(process.argv[2], 'utf8').split('\n').filter(skal).map((l) => (erAtom(l) ? l.slice(0, 54) : l).trimEnd());
  writeFileSync(UDSNIT, `${linjer.join('\n')}\n`);
}
if (!existsSync(UDSNIT)) throw new Error('2DN2-udsnit.pdb mangler: giv hele 2DN2.pdb som argument');

const linjer = readFileSync(UDSNIT, 'utf8').split('\n');
const atomer = linjer.filter(erAtom).map((l) => ({
  navn: l.slice(12, 16).trim(), rest: l.slice(17, 20), kæde: l[21], nr: Number(l.slice(22, 26)),
  p: [l.slice(30, 38), l.slice(38, 46), l.slice(46, 54)].map(Number),
}));

// ---------- Små vektorregler ----------
const sub = (a, b) => a.map((x, j) => x - b[j]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const kryds = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const enhed = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
const snit = (liste) => [0, 1, 2].map((j) => liste.reduce((s, p) => s + p[j], 0) / liste.length);

const ca = (k) => atomer.filter((a) => a.kæde === k && a.navn === 'CA' && TRE[a.rest]);
const hæm = (k) => atomer.filter((a) => a.kæde === k && a.rest === 'HEM');

const målt = ca(VORES).map((a) => TRE[a.rest]).join('');
if (målt !== HBB.protein.slice(1)) throw new Error('β-kæden passer ikke med HBB.protein uden det første M');
if (KÆDER.some(([k]) => ca(k).some((a, i) => a.nr !== i + 1))) throw new Error('der mangler aminosyrer i en kæde');

// ---------- Molekylets eget system ----------
// Kæderne A og B er (næsten) ens med C og D efter en halv omgang. Midtpunkterne mellem to ens atomer ligger på aksen.
const par = [['A', 'C'], ['B', 'D']].flatMap(([a, b]) => ca(a).map((x, i) => snit([x.p, ca(b)[i].p])));
const nul = snit(par);
let akse = [0.3, 0.5, 0.8];
for (let n = 0; n < 200; n++) { // den retning, midtpunkterne er spredt mest i
  akse = enhed(par.reduce((s, p) => { const d = sub(p, nul); const f = dot(d, akse); return s.map((x, j) => x + f * d[j]); }, [0, 0, 0]));
}
const skævt = Math.sqrt(par.reduce((s, p) => { const d = sub(p, nul); return s + dot(d, d) - dot(d, akse) ** 2; }, 0) / par.length);
// z peger mod den side, hvor β-kæderne sidder, og x mod vores β-kæde
if (dot(sub(snit(ca('B').map((a) => a.p)), nul), akse) < 0) akse = akse.map((x) => -x);
const mod = sub(snit(ca('B').map((a) => a.p)), snit(ca('D').map((a) => a.p)));
const X = enhed(mod.map((v, j) => v - dot(mod, akse) * akse[j]));
const Y = kryds(akse, X); // højrehåndet: x × y = z
const ind = (p) => { const d = sub(p, nul); return [dot(d, X), dot(d, Y), dot(d, akse)].map((v) => Number(v.toFixed(1)) + 0); };

// ---------- Data ----------
// Spiralerne (HELIX) som [første, sidste] aminosyre, talt fra 0. Slags 1 er α-helixer. Den tredje (C) er slags 5, en strammere
// spiral (3₁₀). Den er med, for den regnes som en af kædens otte. De helt korte sving af slags 5 (3-4 aminosyrer) er ikke med.
const erSpiral = (l) => Number(l.slice(38, 40)) === 1 || Number(l.slice(71, 76)) >= 7;
const helix = (k) => linjer.filter((l) => l.startsWith('HELIX') && l[19] === k && erSpiral(l)).map((l) => [Number(l.slice(21, 25)) - 1, Number(l.slice(33, 37)) - 1]);
const kæder = KÆDER.map(([k, slags]) => ({ slags, ryg: ca(k).flatMap((a) => ind(a.p)), helix: helix(k) }));
// Sidegruppens midte i vores β-kæde (glycin har ingen: så er det Cα)
const side = ca(VORES).flatMap((a) => {
  const s = atomer.filter((b) => b.kæde === VORES && b.nr === a.nr && TRE[b.rest] && !RYG.has(b.navn));
  return ind(s.length ? snit(s.map((b) => b.p)) : a.p);
});
const navne = hæm(VORES).map((a) => a.navn);
const plader = KÆDER.map(([k]) => navne.flatMap((n) => ind(hæm(k).find((a) => a.navn === n).p)));
const bånd = [];
const h0 = hæm(VORES);
for (let i = 0; i < h0.length; i++) for (let j = i + 1; j < h0.length; j++) if (Math.hypot(...sub(h0[i].p, h0[j].p)) < (h0[i].navn === 'FE' || h0[j].navn === 'FE' ? 2.3 : 1.75)) bånd.push([i, j]);

const js = `// Menneskets hæmoglobin, som det er målt. Lavet af lav-haemoglobin.mjs ud fra strukturen 2DN2 (uden ilt, 1,25 Å: Park,
// Yokoyama, Shibayama, Shiro og Tame 2006, J. Mol. Biol. 360:690-701, Protein Data Bank, data under CC0).
// Tallene er i Å med én decimal: x, y, z, x, y, z … Nul er midt i molekylet. z er aksen, hvor molekylet er ens efter en halv
// omgang, og x peger mod den β-kæde, der bliver bygget i programmet. Ret ikke i hånden: kør værktøjet igen.
// KÆDER[0] er vores β-kæde. ryg: Cα, ét punkt pr. aminosyre. helix: [første, sidste] aminosyre i hver spiral (fra 0).
export const KÆDER = [
${kæder.map((k) => `  { slags: '${k.slags}', helix: ${JSON.stringify(k.helix)}, ryg: ${JSON.stringify(k.ryg)} },`).join('\n')}
];
// Midten af hver aminosyres egen gruppe i vores β-kæde (glycin har ingen, så dér er det Cα)
export const SIDE = ${JSON.stringify(side)};
// De fire hæm (samme rækkefølge som kæderne), uden H. bånd: par af atomer. jern: nummeret på jernatomet
export const HÆM = {
  jern: ${navne.indexOf('FE')},
  bånd: ${JSON.stringify(bånd)},
  plader: [
${plader.map((p) => `    ${JSON.stringify(p)},`).join('\n')}
  ],
};
`;
writeFileSync(join(her, 'haemoglobin.js'), js);
console.log(`haemoglobin.js: ${(js.length / 1024).toFixed(1)} KB, aksen passer på ${skævt.toFixed(2)} Å, hæm: ${navne.length} atomer og ${bånd.length} bindinger`);
for (const k of kæder) {
  const p = Array.from({ length: k.ryg.length / 3 }, (_, i) => k.ryg.slice(3 * i, 3 * i + 3));
  console.log(k.slags, p.length, 'midte', snit(p).map((x) => x.toFixed(1)).join(' '), 'spiraler', JSON.stringify(k.helix));
}
const alle = kæder.flatMap((k) => Array.from({ length: k.ryg.length / 3 }, (_, i) => k.ryg.slice(3 * i, 3 * i + 3)));
console.log('størst:', [0, 1, 2].map((j) => `${Math.min(...alle.map((p) => p[j]))} til ${Math.max(...alle.map((p) => p[j]))}`).join(', '), 'vandret', Math.max(...alle.map((p) => Math.hypot(p[0], p[2]))).toFixed(1));
