// "Yderst ude" (docs/drejebog-ud-af-solsystemet.md, U1). Kør: node tests/yderst.mjs --uden-browser
// Her er kun tallene (uden browser): sonderne, Pluto og Arrokoth mod JPL Horizons, lystiden og linealen. Delen i browseren
// mangler (se docs/prompt-ud-af-solsystemet-u1-faerdig.md). Facit er hentet fra Horizons 2. januar 2027 (centrum Solen,
// ekliptikken J2000, AU, kl. 0 TDB).
import { readFileSync } from 'node:fs';
import { sondePlads, sondeTal } from '../js/data/yderst/sonder-plads.js';
import { afkod, kendtPlads, pladsAf, dagFraEpoke, KENDTE, ANTAL } from '../js/data/yderst/baner.js';
import { lineal, lysTidTekst, iDag, NORMAL_DAG } from '../js/data/yderst/maal.js';
import { lavSider } from '../js/data/yderst/tekster.js';

let ok = 0, fejl = 0;
const tjek = (navn, sandt, info = '') => { if (sandt) ok++; else fejl++; console.log(`${sandt ? 'OK  ' : 'FEJL'} ${navn}${info ? ` (${info})` : ''}`); };
const afstand = (a, b) => Math.hypot(...a.map((x, k) => x - b[k]));
const ms = (d) => Date.parse(`${d}T00:00:00Z`);

const HORIZONS = {
  voyager1: [['1979-03-05', -3.215178, 4.192792, 0.054714], ['1989-08-25', -15.50471, -28.618192, 20.817304], ['2027-01-02', -32.274175, -137.555692, 99.523302], ['2040-06-15', -38.10452, -176.084526, 127.361464], ['2099-03-01', -63.270316, -343.211383, 248.169213]],
  voyager2: [['1979-03-05', -3.163014, 3.592703, 0.113484], ['1989-08-25', 5.999168, -29.606335, 0.471651], ['2027-01-02', 40.116047, -105.966028, -90.311122], ['2040-06-15', 52.022545, -132.35244, -122.32951], ['2099-03-01', 103.51477, -246.289002, -260.967751]],
  newhorizons: [['2007-02-28', -2.09562, -4.916215, 0.065217], ['2015-07-14', 8.001333, -31.897826, 1.097712], ['2027-01-02', 21.132187, -62.946438, 2.31691], ['2049-03-01', 45.519525, -119.960975, 4.563296]],
  pluto: [['1990-01-01', -19.9728, -20.42465, 7.963], ['2027-01-02', 20.21292, -29.27062, -2.714], ['2090-01-01', 42.5675, 17.55541, -14.19191]],
  arrokoth: [['1990-01-01', -15.21658, -41.51479, 1.8916], ['2027-01-02', 19.17242, -38.51744, 1.24579], ['2090-01-01', 40.47623, 14.04344, -1.18059]],
};
for (const id of ['voyager1', 'voyager2', 'newhorizons']) {
  const værst = Math.max(...HORIZONS[id].map(([d, ...x]) => afstand(sondePlads(id, ms(d)).plads, x)));
  tjek(`${id} passer med Horizons (under 0,001 AU)`, værst < 0.001, `højst ${værst.toFixed(6)} AU`);
}
for (const id of ['pluto', 'arrokoth']) {
  const værst = Math.max(...HORIZONS[id].map(([d, ...x]) => afstand(kendtPlads(id, dagFraEpoke(ms(d))), x)));
  tjek(`${id} passer med Horizons 1990-2090 (under 0,01 AU)`, værst < 0.01, `højst ${værst.toFixed(4)} AU`);
}
const fil = readFileSync(new URL('../billeder/solsystem/yderst/baner.bin', import.meta.url));
const b = afkod(fil.buffer.slice(fil.byteOffset, fil.byteOffset + fil.length));
tjek('banefilen har alle kloderne', b.antal === ANTAL && ANTAL > 3500 && fil.length === 13 * ANTAL, String(ANTAL));
const dag = dagFraEpoke(ms('2027-01-02'));
const iFilen = Math.max(...Object.keys(KENDTE).map((id) => afstand(pladsAf(b, KENDTE[id].indeks, dag), kendtPlads(id, dag))));
tjek('de fem kendte står på deres plads i filen (16 bit, under 0,01 AU)', iFilen < 0.01, iFilen.toFixed(4));
const v1 = sondeTal('voyager1', ms('2027-01-02'));
tjek('lyset til Voyager 1 er 24 t 3 min 2. januar 2027 (Horizons: 24 t 3,44 min)', lysTidTekst(v1.lys) === '24 t 3 min', lysTidTekst(v1.lys));
tjek('Voyager 1 er 173,56 AU fra Jorden og 172,82 AU fra Solen', Math.abs(v1.jordAU - 173.5586) < 0.001 && Math.abs(v1.solAU - 172.82) < 0.01);
tjek('før opsendelsen er der ingen sonde, og efter 2100 flyver den lige ud', sondePlads('voyager1', ms('1977-01-01')) === null && sondePlads('voyager1', ms('2150-01-01')).regnetUd);
tjek('linealen er 1, 2 eller 5 gange en tierpotens og højst 160 px', [1e-7, 1e-5, 3e-4, 0.02, 0.117, 0.8].every((x) => { const l = lineal(x, 160); return l.px <= 160.01 && l.px >= 63 && /^(0,)?0*[125]0*(\.000)*( mio\.)? (AU|km)$/.test(l.tekst); }));
tjek('et ur, der står forkert, giver 2. januar 2027', iDag(0) === NORMAL_DAG && iDag(ms('2031-01-01')) === ms('2031-01-01'));
for (const år of [2027, 2030, 2040, 2099]) {
  const t = JSON.stringify(lavSider(ms(`${år}-01-02`)));
  tjek(`teksterne i ${år} har rigtige tal`, !/NaN|undefined|null/.test(t), lavSider(ms(`${år}-01-02`)).sonderne.tal[0][1]);
}
console.log(`\n${ok} OK, ${fejl} FEJL`);
process.exit(fejl ? 1 : 0);
