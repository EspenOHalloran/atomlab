// Blokkene og stenene tæt på (spor Måner, Jorden tæt på, 11. december 2026, docs/prompt-grafik-hoej.md session 2): små
// genstande i 3D spredt inden for ca. 50 m af stedet (InstancedMesh, fast frø), så jorden tæt på får rigtige kanter og
// lange skygger i lavt sollys:
//   Europa: kantede isblokke og flager (10 cm-2 m), flest i pletter, lyse og blålige med glans.
//   Enceladus: blokke af is under sne (runde toppe) og lave buler af sne.
//   Titan: rundede småsten af is på 4-15 cm som på Huygens' billede (ESA, 14. januar 2005), ved kanten og ved stranden.
// Skyggerne: Europa og Enceladus har et lille skyggekort fra Solen (dybden af blokkene set fra Solen, ca. 110 × 110 m om
// kameraet), som både landskabet og blokkene læser (de små skygger falder på isen og på hinanden), og blokkene læser
// landskabets skygge (lag 0). Titan har intet sollys med skygger (disen), så kortet ses lige oppefra og giver en blød
// skygge under og om stenene (lyset fra himlen når ikke ind under dem).
// Grafiktrinnet (læst når blokkene bygges): ingen i Tablet (der tegner isens shader stadig klumperne), Normal og Høj med
// flere blokke og et skarpere skyggekort i Høj. Det er tegnet af os: Ingen har set Europas eller Enceladus' jord tættere
// på end nogle meter pr. punkt (det står i "Ærligt talt").

import * as THREE from 'three';
import { TEST_HURTIG } from '../scene3d.js';
import { efterTrin } from '../grafiktrin.js';
import { detaljeHoved } from './detalje.js';
import { lavShadereFørst } from '../solsystem/shadere.js';
import { LAG_GLSL } from '../solsystem/landskab-kerne.js';

// Pr. måne: antal (Normal, Høj), hvor langt ud (m), diametre (m, mindst og størst), hvor stejl fordelingen er (flere små
// end store: antal større end d ∝ d^-hæld), hvor flade (højde/bredde), slags form (se lavForm), farven (lineær), den
// anden farve, som nogle blokke trækker mod (farve2), og hvor lyse (formens opløsning vælges efter størrelsen på skærmen,
// se NIVEAUER i lavBlokke). kontakt: hvor mørk stenen og jorden er, hvor de mødes (0-1). tekstur: hvor meget af
// flisens kroge der lægges på (Titans flise er sand og småsten, så kun lidt på stenene, de er lysere end sandet).
// Europa: nogle blokke lidt grå og brunlige som isen i Galileos billede i naturlige farver, andre friske og blålige.
// Enceladus: sne og is, kun lidt forskel. Titan: kun lysstyrken (stenens farve er jordens, BLOK_LYS_TITAN).
// tæt: hvor tæt de ligger om stedet (0,85, hvis den mangler, større: flere tæt på). nær: den
// største sten i forhold til afstanden (0,055: højst 22 cm 4 m væk). frø: til pladserne og formerne.
// blender: formerne hentes fra Blender (brugSten), og formlens (form) er nødløsningen.
// halv: blødere og lysere skygge langt fra blokken. straale: hvordan skyggen følges ned til jorden (STRAALE_GLSL).
export const BLOKKE = {
  europa: { antal: [900, 1800], r: 55, d: [0.15, 2.4], hæld: 1.5, flad: [0.4, 0.85], form: 'kantet', farve: [0.86, 0.91, 1.0], farve2: [0.93, 0.86, 0.76], lys: 0.9, kontakt: 0.35, tekstur: 1, halv: true, straale: 'lige' },
  enceladus: { antal: [500, 1000], r: 55, d: [0.2, 1.8], hæld: 1.5, flad: [0.35, 0.85], form: 'rund', farve: [0.95, 0.97, 1.0], farve2: [0.86, 0.93, 1.04], lys: 0.95, kontakt: 0.3, tekstur: 0.8, straale: 'glat' },
  titan: { antal: [1200, 2400], r: 14, d: [0.04, 0.15], hæld: 1.2, flad: [0.35, 0.85], form: 'sten', farve: [1, 1, 1], farve2: [0.8, 0.8, 0.8], lys: 1.0, kontakt: 0.25, tekstur: 0.35, straale: 'lodret' },
  // Stå på Mars ved Jezero (24. december 2026): mange kantede sten på 3-20 cm og få over 50 cm, som på Perseverances fotos.
  // Skarpe skygger. Farven er lineær (gråbrun, nogle lysere), og lyset er jordens (BLOK_LYS_MARS i landskab.js).
  jezero: { antal: [2000, 4000], r: 55, tæt: 1.6, nær: 0.055, d: [0.03, 0.9], hæld: 1.75, flad: [0.4, 0.85], form: 'kantet', farve: [0.122, 0.081, 0.056], farve2: [0.215, 0.146, 0.098], lys: 1.0, kontakt: 0.4, tekstur: 0.8, straale: 'glat', frø: [404, 11, 21], blender: true },
  // Gale (24. december 2026): flade, skarpe skiver af lagdelt sandsten i bunker, som på Curiositys foto fra Naukluft. lag: tykkelsen
  // (m) af de tynde lag, der ses på siderne. bunke: hvor meget de samles (større: færre uden for bunkerne).
  gale: { antal: [2000, 4000], r: 55, tæt: 1.5, nær: 0.06, d: [0.035, 1.0], hæld: 1.55, flad: [0.12, 0.42], form: 'skive', bunke: 2.4, lag: 0.011, farve: [0.36, 0.27, 0.195], farve2: [0.27, 0.215, 0.17], lys: 1.0, kontakt: 0.15, tekstur: 0.35, straale: 'glat', frø: [505, 12, 22] },
};
export const BLOKKE_TRIN = () => (TEST_HURTIG ? { til: true, n: 0, kort: 512 } : efterTrin({ til: false, n: 0, kort: 0 }, { til: true, n: 0, kort: 2048 }, { til: true, n: 1, kort: 4096 }));

// Et fast frø (mulberry32), så blokkene ligger det samme sted hver gang
function frø(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
// Højderne i lag 0 som en tabel (m), lineært mellem pixel som højdeVed i landskab-kerne.js, men uden et lærred pr.
// opslag (blokkene slår op ca. 30.000 gange). img: lag 0's højdekort (vendt ImageBitmap eller <img>), L: lagets data.
function højdeTabel(img, L) {
  const w = img.width, h = img.height;
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const p = g.getImageData(0, 0, w, h).data;
  const t = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) t[i] = L.h[0] + ((p[i * 4] * 256 + p[i * 4 + 1]) / 65535) * (L.h[1] - L.h[0]);
  return (øst, nordM) => {
    const fx = (øst - L.øst[0]) / (L.øst[1] - L.øst[0]);
    const n = (nordM - L.nord[0]) / (L.nord[1] - L.nord[0]);
    const fy = img.vendt ? n : 1 - n;
    const x = Math.min(Math.max(fx * w - 0.5, 0), w - 1.001), y = Math.min(Math.max(fy * h - 0.5, 0), h - 1.001);
    const i = Math.floor(x), j = Math.floor(y), tx = x - i, ty = y - j, k = j * w + i;
    const a = t[k] * (1 - tx) + t[k + 1] * tx, b = t[k + w] * (1 - tx) + t[k + w + 1] * tx;
    return a * (1 - ty) + b * ty;
  };
}

// Glat støj i planet (til pletterne), værdier 0-1
function støj2(x, y) {
  const h = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  return (h(i, j) * (1 - ux) + h(i + 1, j) * ux) * (1 - uy) + (h(i, j + 1) * (1 - ux) + h(i + 1, j + 1) * ux) * uy;
}

// Bølger i rummet (summen af nogle sinusbølger i tilfældige retninger), til buler og ruhed på formerne: -1 til 1
function bølger(r, antal, f) {
  const b = Array.from({ length: antal }, (_, k) => ({
    n: new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize(),
    f: f * (1 + k * 0.8) * (0.8 + 0.4 * r()), p: r() * 6.283, a: 1 / (1 + k),
  }));
  const sum = b.reduce((s, x) => s + x.a, 0);
  // (som tal, ikke vektorer: formerne regner den mange tusind gange)
  const t = b.flatMap((x) => [x.n.x * x.f, x.n.y * x.f, x.n.z * x.f, x.p, x.a / sum]);
  return (v) => {
    let s = 0;
    for (let i = 0; i < t.length; i += 5) s += t[i + 4] * Math.sin(t[i] * v.x + t[i + 1] * v.y + t[i + 2] * v.z + t[i + 3]);
    return s;
  };
}

// Én form, ét af tre slags (Måner · Sten og blokke, 14. december 2026, jeres fund: Europas blokke lignede slebne
// ædelsten, Enceladus' sten var for ens, og Titans gerne mere forskellige):
//   'kantet' (Europa): knust is. Buler først, så skåret af 6-9 planer (nogle dybe, så der kommer flager og skæve
//     klodser), lidt ruhed på fladerne. Kanterne er slidte (runde over 7-16 % af stenens radius), et par brud skarpere.
//   'rund' (Enceladus): is under sne. Nogle er bulede klumper, de fleste blokke med sneen lagt over (4-7 snit, kanterne
//     runde over 18-30 %), nogle aflange.
//   'skive' (Gale): et stykke af et lag sandsten: 5-7 næsten lodrette brud hele vejen rundt og en flad top (nogle med et brud mere
//     på skrå), skarpe kanter.
//   'sten' (Titan): rundslebne småsten (af flydende metan, som på Huygens' billede), nogle med 1-3 flade sider.
// Rundere sten (Måner · Rundere sten, 15. december 2026, jeres fund: "stadig for kantede, både på Iris Xe og RTX"):
// Formen er en funktion af retningen (punktet på en kugle), og snittene er bløde (smin: kanten rundes over k), så den
// samme form kan laves i flere opløsninger (niveauerne til LOD), og normalen regnes af selve formen i hvert punkt (før:
// 80 eller 180 trekanter, skarpe snit, der fulgte trekanternes kanter, Europa 80 % flad normal og ±7 % lys pr. flade).
// Giver geometrier for hver underdeling i detaljer (IcosahedronGeometry: 20 · (d + 1)² trekanter), alle skaleret ens
// (højden 1, bunden i 0, målt på den fineste), med aGlat (en glattere normal til detaljen fra tre sider) og aFlade (lidt
// lysere eller mørkere pr. snitflade, glidende over kanten, kun de kantede).
// Kuglens punkter og trekanter for underdelingen d (samlet til ét indeks, delt af alle formerne)
const KUGLER = new Map();
function kugle(d) {
  if (KUGLER.has(d)) return KUGLER.get(d);
  const ico = new THREE.IcosahedronGeometry(1, d), p = ico.attributes.position;
  const nr = new Map(), idx = new Uint32Array(p.count), u = [];
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = `${x.toFixed(5)},${y.toFixed(5)},${z.toFixed(5)}`;
    let j = nr.get(k);
    if (j === undefined) { j = u.length; nr.set(k, j); u.push(new THREE.Vector3(x, y, z).normalize()); }
    idx[i] = j;
  }
  ico.dispose();
  const k = { idx, u };
  KUGLER.set(d, k);
  return k;
}
function smin(a, b, k) {
  const h = Math.min(Math.max(0.5 + (0.5 * (b - a)) / k, 0), 1);
  return b + (a - b) * h - k * h * (1 - h);
}
function lavForm(r, type, detaljer) {
  const kantet = type === 'kantet';
  // Hvilken slags af slagsen (Enceladus: klump, blok under sne eller aflang; Titan: rund eller med flade sider)
  const art = r();
  let buleA, buleF, snit, snitD, ru, kS;
  const skive = type === 'skive';
  if (skive) { buleA = 0.06; buleF = 1.4; snit = 0; ru = 0.012; }
  else if (kantet) { buleA = 0.1; buleF = 1.6; snit = 6 + Math.floor(r() * 4); snitD = [0.45, 0.88]; ru = 0.025; kS = [0.07, 0.16]; }
  else if (type === 'rund') {
    if (art < 0.3) { buleA = 0.2; buleF = 1.8; snit = 0; ru = 0.015; }
    else { buleA = 0.08; buleF = 1.5; snit = 4 + Math.floor(r() * 4); snitD = [0.45, 0.8]; ru = 0.012; }
    kS = [0.18, 0.3];
  } else {
    buleA = 0.12; buleF = 1.7; snit = art < 0.5 ? 0 : 1 + Math.floor(r() * 3); snitD = [0.6, 0.85]; ru = 0.01; kS = [0.2, 0.32];
  }
  const bule = bølger(r, 4, buleF), ruhed = bølger(r, 5, 7);
  // (aflang: strakt lidt langs én retning før snittene)
  const stræk = type === 'rund' && art > 0.8 ? 1.5 : 1 + 0.25 * r();
  const planer = [];
  for (let k = 0; k < snit; k++) {
    const n = new THREE.Vector3(r() * 2 - 1, (r() * 2 - 1) * (kantet ? 1 : 0.6), r() * 2 - 1).normalize();
    // (Europa: de to første brud er skarpere, ellers slidte; tone: lidt lysere eller mørkere snitflade)
    const k0 = kantet && k < 2 ? 0.035 : kS[0] + (kS[1] - kS[0]) * r();
    planer.push({ n, d: snitD[0] + (snitD[1] - snitD[0]) * r(), k: k0, tone: kantet ? (r() - 0.5) * 0.12 : 0 });
  }
  if (skive) {
    const sider = 5 + Math.floor(r() * 3), a0 = r() * 6.283;
    for (let k = 0; k < sider; k++) {
      const a = a0 + ((k + 0.7 * r()) / sider) * 6.283;
      planer.push({ n: new THREE.Vector3(Math.cos(a), (r() - 0.5) * 0.5, Math.sin(a)).normalize(), d: 0.5 + 0.35 * r(), k: 0.025 + 0.03 * r(), tone: -0.1 * r() });
    }
    planer.push({ n: new THREE.Vector3((r() - 0.5) * 0.3, 1, (r() - 0.5) * 0.3).normalize(), d: 0.38 + 0.2 * r(), k: 0.03, tone: 0.08 });
    if (art < 0.5) planer.push({ n: new THREE.Vector3(r() - 0.5, 0.75, r() - 0.5).normalize(), d: 0.42 + 0.15 * r(), k: 0.025, tone: 0 });
  }
  // Punktet for retningen u (enhedsvektor). blød: snittenes runding ganget med (til aGlat). flade: lysets faktor ud.
  const v = new THREE.Vector3();
  function punkt(u, ud, blød = 1, flade = null) {
    v.copy(u).multiplyScalar(1 + buleA * bule(u));
    v.x *= stræk;
    let f = 1;
    for (const { n, d, k, tone } of planer) {
      const s = v.dot(n), s2 = smin(s, d, k * blød);
      if (flade) f *= 1 + tone * Math.min(Math.max((s - d + k) / (2 * k), 0), 1);
      v.addScaledVector(n, s2 - s);
    }
    v.multiplyScalar(1 + ru * ruhed(u));
    // (den nederste del flades lidt, så den ligger på jorden)
    v.y = -smin(-v.y, 0.75, 0.08 * blød);
    if (flade) flade.f = f;
    return ud.copy(v);
  }
  // Normalen af formen i u (et lille skridt hver vej på tværs af retningen fra punktet p0)
  const t1 = new THREE.Vector3(), t2 = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), e = new THREE.Vector3();
  const E = 1e-3;
  function normal(u, p0, ud, blød) {
    t1.set(Math.abs(u.y) < 0.9 ? 0 : 1, Math.abs(u.y) < 0.9 ? 1 : 0, 0).cross(u).normalize();
    t2.crossVectors(u, t1);
    punkt(e.copy(u).addScaledVector(t1, E).normalize(), a, blød).sub(p0);
    punkt(e.copy(u).addScaledVector(t2, E).normalize(), b, blød).sub(p0);
    ud.crossVectors(a, b).normalize();
    if (ud.dot(p0) < 0) ud.negate();
    return ud;
  }
  // Hver opløsning: icosaederets punkter samlet (et indeks, så hvert punkt regnes én gang og deles af trekanterne)
  const geos = detaljer.map((dt) => {
    const { idx, u } = kugle(dt);
    const pos = new Float32Array(u.length * 3), nor = new Float32Array(u.length * 3), glat = new Float32Array(u.length * 3), fl = new Float32Array(u.length);
    const p0 = new THREE.Vector3(), p3 = new THREE.Vector3(), q = new THREE.Vector3(), fo = { f: 1 };
    u.forEach((uu, i) => {
      punkt(uu, p0, 1, fo).toArray(pos, i * 3);
      fl[i] = fo.f;
      normal(uu, p0, q, 1).toArray(nor, i * 3);
      normal(uu, punkt(uu, p3, 3), q, 3).toArray(glat, i * 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('aGlat', new THREE.BufferAttribute(glat, 3));
    g.setAttribute('aFlade', new THREE.BufferAttribute(fl, 1));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    return g;
  });
  // Alle skaleret som den fineste (ellers hoppede højden lidt, når en sten skifter niveau)
  const fin = geos.at(-1);
  fin.computeBoundingBox();
  const bb = fin.boundingBox, hø = bb.max.y - bb.min.y, y0 = bb.min.y;
  for (const g of geos) {
    g.translate(0, -y0, 0); // (bunden i 0)
    g.scale(1, 1 / hø, 1); // (normalen rettes af three.js, aGlat her: en normal skaleres med det omvendte)
    const gl = g.attributes.aGlat.array;
    for (let i = 0; i < gl.length; i += 3) {
      const x = gl[i], y = gl[i + 1] * hø, z = gl[i + 2], l = Math.hypot(x, y, z) || 1;
      gl[i] = x / l; gl[i + 1] = y / l; gl[i + 2] = z / l;
    }
    g.computeBoundingSphere();
  }
  return geos;
}

// Skyggekortet ligger på jorden (Måner · Skyggerne glider jævnt, 14. december 2026): Hvert punkt på blokken følges langs
// strålen fra Solen ned til jorden under blokken (planet gennem foden med jordens hældning, aPlan), og kortets pixel er
// stedet, hvor strålen rammer (øst, syd i m). Dybden er afstanden langs strålen (t), så den nærmeste Solen vinder. Kortets
// pixel står fast på jorden, så en skyggekant kun flytter sig, når skyggen gør (før stod kortet vinkelret på Solen, og
// jorden gled hen over pixlerne, mens Solen flyttede sig: kanterne blinkede).
// Strålen følges ned til landskabet (jordRel: højden i rel, som nettet), se STRAALE_GLSL. R: månens radius (m), til krumningen.
const jordGlsl = (R) => /* glsl */ `
  uniform vec2 uSted;
  uniform float uH0;
  float jordGlat(vec2 q, float s) { return hoejde(uSted + vec2(q.x, -q.y), max(s, 0.05)) - uH0 - dot(q, q) / ${(2 * R).toFixed(1)}; } // (s: hvor glat, m)
  float jordRel(vec2 q) { return jordGlat(q, 0.05); }`;
// Stenkortet (blokkenes egne flader): dybden set fra Solen, vinkelret på strålen (som kortet var før 15. december 2026)
const STEN_STR = TEST_HURTIG ? 512 : 2048;
const STEN_BOKS = 30; // m: halv bredde (2,9 cm pr. pixel)
const STEN_VERTEX = /* glsl */ `
  uniform mat4 uLysMat;
  void main() { gl_Position = uLysMat * instanceMatrix * vec4(position, 1.0); }`;
// Hvordan et hjørne (b) følges langs strålen fra Solen ned til jorden (straale i BLOKKE), t: afstanden langs strålen (m).
const STRAALE_GLSL = {
  // Titan (lyset lige oppefra): højden over jorden lige under hjørnet. Det begravede får en negativ afstand og klippes væk
  // ved jorden, ellers kom der en mørk rand om stenene, hvor de er bredest under jorden.
  lodret: 'float t = b.y - jordRel(b.xz);',
  // Europa: afstanden er højden over jorden lige under hjørnet, delt med lysets fald mod jordens hældning ved stenen.
  // Strålen følges ikke ned til den ujævne jord: Så sprang et hjørne fra en bakketop til dalen bagved, når Solen flyttede
  // sig lidt, og hele stykker af skyggen kom og gik med ▶. Højden afhænger ikke af Solen, så den kan ikke springe (men
  // længden er mindre præcis på ujævn jord). Det, der ligger begravet, får en negativ afstand og klippes væk ved jorden
  // (med 0 kom der en falsk, sort kant bag sten på en skråning). Skyggen bliver højst 5 gange stenens højde, og i lav sol
  // højst som på flad jord: På en skråning væk fra Solen landede den ellers langt forbi dalen, hvor der ingen skygge er.
  lige: 'float t = (b.y - jordRel(b.xz)) / max(uL.y - dot(aPlan.yz, uL.xz), clamp(uL.y, 0.06, 0.2));',
  // Enceladus (Isblokkenes skygger, 23. december 2026): begynder som Europas (f0: højden over jorden) og går så fire skridt
  // langs strålen ned til en jord, der er glattet mere, jo længere væk den rammer (0,3 m pr. m). Er strålen over jorden,
  // går den videre (højst 1 / 0,12 = ca. 8 m pr. m højde), og er den kommet under, går den tilbage på linjen mellem hjørnet
  // og punktet. Uden det skød den over målet, hvor jorden stiger, og gav en stor, falsk skygge i lav sol (kl. 5,5).
  // Skyggerne er skarpe her, så længden skal passe med stenkortet: Med Europas var de for korte på skråningen (kl. 17
  // manglede 6.232 pixel mod 326 nu), og ned til den ujævne jord sprang de med ▶ (10.146 pixel vendte mod 592 nu).
  glat: `float ned = max(uL.y - dot(aPlan.yz, uL.xz), clamp(uL.y, 0.06, 0.12));
    float f0 = b.y - jordRel(b.xz), t = f0 / ned;
    if (t > 0.0) for (int i = 0; i < 4; i++) {
      float f = b.y - t * uL.y - jordGlat(b.xz - t * uL.xz, 0.3 * t);
      t = f < 0.0 ? t * f0 / (f0 - f) : t + f / ned;
    }`,
};
const skyggeVertex = (R, straale) => /* glsl */ `
  ${LAG_GLSL}
  ${jordGlsl(R)}
  uniform vec4 uFelt;   // feltets midte (øst, syd i m) og 1 / den halve bredde
  uniform vec3 uL;      // retningen mod Solen (øst, op, syd)
  uniform float uT;     // m langs strålen for hele dybden
  attribute vec3 aPlan; // jorden under blokken: højden ved foden og hældningen (op pr. m mod øst og syd)
  varying float vT;     // (Europa: afstanden langs strålen, til den blødere skygge længere væk, HALV_GLSL)
  void main() {
    vec4 b = instanceMatrix * vec4(position, 1.0);
    ${STRAALE_GLSL[straale]}
    vT = t;
    gl_Position = vec4((b.xz - t * uL.xz - uFelt.xy) * uFelt.z, 1.0 - 2.0 * min(t / uT, 1.0), 1.0);
  }`;
const SKYGGE_FRAGMENT = /* glsl */ `void main() { gl_FragColor = vec4(1.0); }`;
// Europa (halv i BLOKKE, Måner · Europas skygger, 21. december 2026): Kortets røde kanal, som WebGL kræver, og som ellers
// er tom, får afstanden langs strålen fra jorden op til blokken (HALV_M m: 1), og den grønne er 1, hvor der er en skygge.
// Med afstanden bliver skyggen blødere og lysere, jo længere væk den falder fra blokken. Dybdetesten vælger den, der er
// nærmest Solen. Kortet får mipmaps, og landskabet læser et groft niveau (pixel på ca. HALV_CELLE): rød / grøn er så
// den gennemsnitlige afstand for skyggerne i omegnen, også lige uden for dem og i smalle mellemrum. Læst i ét punkt var
// den 0 dér, og så blev kanten pludselig hård: sorte pinde, prikkede linjer og lyse striber (21. december 2026).
const HALV_M = 8;
const HALV_CELLE = 0.4; // m: hvor stort et område den gennemsnitlige afstand dækker (bredere end den bredeste kant)
const HALV_BRED = 0.014; // kantens halve bredde pr. m fra blokken (Solen selv giver ca. 0,001: snyd, se "Ærligt talt")
const HALV_LYS = 0.35; // så meget lysere bliver skyggen langt fra blokken (snyd)
const HALV_FRAGMENT = /* glsl */ `
  varying float vT;
  void main() { gl_FragColor = vec4(min(vT / ${HALV_M.toFixed(1)}, 1.0), 1.0, 0.0, 1.0); }`;

// Til landskabets fragment-shader og blokkenes: blokSkygge(rel, bias) er 1 i sol og 0 i skyggen af en blok for et punkt
// på jorden (rel: m fra stedet, øst, op, syd; bias: m langs strålen). blokSkyggeP(p, bias) er det samme for et
// punkt på en blok (fra stenkortet, vinkelret på Solen, kun i blokkenes egen shader). Kortet har to felter side om side: det store (ca.
// 116 m om kameraet) og det nære (ca. 24 m, fem gange så skarpt), og det nære bruges, hvor punktet ligger i det (de to
// blandes i en smal kant). Kortets kant og punkter uden for det giver 1.
// halv (Europa): skyggen bliver blødere og lysere længere væk fra blokken (blokHalv, ét opslag mere). Det er niveauerne i
// kortets mipmaps, hvor en pixel er ca. HALV_CELLE: [det store felt, det nære].
// tap: 4 eller 9 opslag (se blokOpslag): Kanten bliver blød over et par pixel i kortet i stedet for en trappe.
export function blokSkyggeGlsl(tap = 4, halv = null) {
  return /* glsl */ `
  ${halv ? '#define BLOK_HALV' : ''}
  #define BLOKKE
  #define BLOK_TAP ${tap}
  uniform sampler2DShadow tBlokke;
  uniform vec4 uBlokFelt[2];  // feltets midte (øst, syd i m) og 1 / den halve bredde: det store og det nære
  uniform vec3 uBlokL;        // retningen mod Solen, som kortet er regnet med
  uniform float uBlokT;       // m langs strålen for hele dybden
  uniform vec2 uBlokO;        // opslagenes afstand i kortet (uv): det store og det nære felt
  uniform float uBlokke;      // 0, til kortet er regnet, og styrken
  // Opslagene: 2 × 2 i en halv pixels afstand (Normal) eller 3 × 3 i én pixels afstand med vægtene 1-2-1 (Høj). Hvert
  // opslag er lineært (2 × 2 pixel), så kernen bliver glat og har ingen huller: Kanten glider, når den flytter sig hen
  // over kortets pixel, i stedet for at lave tænder (fire opslag i en cirkel på én pixel gav tænder, 14. december 2026).
  float blokOpslag(vec3 q, float x0, float o) {
    vec3 p = vec3(x0 + q.x * 0.5, q.y, q.z);
    #if BLOK_TAP == 4
    float h = 0.5 * o;
    return 0.25 * (texture(tBlokke, p + vec3(-h, -h, 0.0)) + texture(tBlokke, p + vec3(h, -h, 0.0))
      + texture(tBlokke, p + vec3(-h, h, 0.0)) + texture(tBlokke, p + vec3(h, h, 0.0)));
    #else
    float s = 4.0 * texture(tBlokke, p);
    s += 2.0 * (texture(tBlokke, p + vec3(o, 0.0, 0.0)) + texture(tBlokke, p - vec3(o, 0.0, 0.0))
      + texture(tBlokke, p + vec3(0.0, o, 0.0)) + texture(tBlokke, p - vec3(0.0, o, 0.0)));
    s += texture(tBlokke, p + vec3(o, o, 0.0)) + texture(tBlokke, p + vec3(-o, o, 0.0))
      + texture(tBlokke, p + vec3(o, -o, 0.0)) + texture(tBlokke, p + vec3(-o, -o, 0.0));
    return s / 16.0;
    #endif
  }
  #ifdef BLOK_HALV
  uniform sampler2D tBlokT;   // afstanden op til blokken (r, gange HALV_M m) og 1 i skygge (g), i det samme kort, med mipmaps
  // Halvskyggen: de fire opslag spredt på tværs af lyset (skyggernes lange sider følger det) og lidt langs det, jo
  // længere fra blokken, jo bredere (bl: m). Faste retninger og intet tilfældigt, så kanten hverken er kornet eller
  // flimrer. felt: 1 / feltets halve bredde.
  float blokHalv(vec3 q, float x0, float felt, float bl) {
    vec3 p = vec3(x0 + q.x * 0.5, q.y, q.z);
    vec2 l = normalize(uBlokL.xz + 1e-5) * bl * felt * 0.5, n = vec2(-l.y, l.x);
    vec2 a = 0.9 * n + 0.4 * l, b = 0.3 * n - 0.8 * l;
    a.x *= 0.5; b.x *= 0.5; // (kortet er dobbelt så bredt som højt)
    return 0.25 * (texture(tBlokke, p + vec3(a, 0.0)) + texture(tBlokke, p - vec3(a, 0.0))
      + texture(tBlokke, p + vec3(b, 0.0)) + texture(tBlokke, p - vec3(b, 0.0)));
  }
  #endif
  // Q: hvor strålen fra punktet rammer jorden (øst, syd i m), t: hvor langt punktet er oppe ad strålen (m, med bias)
  float blokSkyggeQ(vec2 Q, float t) {
    if (uBlokke <= 0.0) return 1.0;
    float z = 1.0 - min(t / uBlokT, 1.0);
    vec2 qs = (Q - uBlokFelt[0].xy) * uBlokFelt[0].z * 0.5 + 0.5;
    vec2 qn = (Q - uBlokFelt[1].xy) * uBlokFelt[1].z * 0.5 + 0.5;
    // (det nære felt fra midten ud til 0,40 og blandet over i det store ud til 0,47)
    float e = max(abs(qn.x - 0.5), abs(qn.y - 0.5));
    float wN = 1.0 - smoothstep(0.40, 0.47, e);
    float s = 1.0;
    #ifdef BLOK_HALV
    // Den gennemsnitlige afstand op til blokkene i omegnen (det ene ekstra opslag, i det felt, der bruges: det store
    // fanger ikke de tynde skygger). Er kanten bred, bruges det store felt, hvis grovere pixel (5,7 cm) selv glatter
    // mellem opslagene
    vec2 dg = (wN > 0.5 ? textureLod(tBlokT, vec2(qn.x * 0.5 + 0.5, qn.y), ${(halv?.[1] ?? 0).toFixed(1)}) : textureLod(tBlokT, vec2(qs.x * 0.5, qs.y), ${(halv?.[0] ?? 0).toFixed(1)})).rg;
    float d = dg.r / max(dg.g, 0.004) * ${HALV_M.toFixed(1)};
    float bl = ${HALV_BRED.toFixed(3)} * d;
    if (bl > 0.05) wN = 0.0;
    if (wN > 0.0) s = blokHalv(vec3(qn, z), 0.5, uBlokFelt[1].z, max(bl, 0.012));
    #else
    if (wN > 0.0) s = blokOpslag(vec3(qn, z), 0.5, uBlokO.y);
    #endif
    if (wN < 1.0) {
      float sS = 1.0;
      #ifdef BLOK_HALV
      if (qs.x > 0.01 && qs.x < 0.99 && qs.y > 0.01 && qs.y < 0.99) sS = blokHalv(vec3(qs, z), 0.0, uBlokFelt[0].z, max(bl, 0.04));
      #else
      if (qs.x > 0.01 && qs.x < 0.99 && qs.y > 0.01 && qs.y < 0.99) sS = blokOpslag(vec3(qs, z), 0.0, uBlokO.x);
      #endif
      s = mix(sS, s, wN);
    }
    #ifdef BLOK_HALV
    // (længere væk bliver skyggen også lysere)
    s = mix(s, 1.0, ${HALV_LYS.toFixed(2)} * smoothstep(0.3, ${(HALV_M * 0.7).toFixed(1)}, d));
    #endif
    return mix(1.0, s, uBlokke);
  }
  float blokSkygge(vec3 rel, float bias) { return blokSkyggeQ(rel.xz, bias); }
  #ifdef BLOK_STEN
  // Et punkt på en blok (rel, m): stenkortet, vinkelret på Solen (nøjagtigt i 3D). Fire opslag i en halv pixels afstand.
  uniform sampler2DShadow tBlokSten;
  uniform mat4 uBlokStenMat;
  float blokSkyggeP(vec3 p, float bias) {
    if (uBlokke <= 0.0) return 1.0;
    vec3 q = (uBlokStenMat * vec4(p, 1.0)).xyz * 0.5 + 0.5;
    if (q.x <= 0.01 || q.x >= 0.99 || q.y <= 0.01 || q.y >= 0.99 || q.z >= 1.0) return 1.0;
    q.z -= bias / 120.0;
    float h = 0.5 / ${STEN_STR.toFixed(1)};
    float s = 0.25 * (texture(tBlokSten, q + vec3(-h, -h, 0.0)) + texture(tBlokSten, q + vec3(h, -h, 0.0))
      + texture(tBlokSten, q + vec3(-h, h, 0.0)) + texture(tBlokSten, q + vec3(h, h, 0.0)));
    return mix(1.0, s, uBlokke);
  }
  #endif`;
}

// Blokkenes vertex-shader: rel (m fra stedet), normalen og det, der hører til stenen selv: punktet i stenens egne
// koordinater (m, så detaljen følger stenen, når den er drejet), den glatte normal i dem og drejningen (til detaljen)
const blokVertex = (blender) => /* glsl */ `
  varying vec3 vRel;
  varying vec3 vNb;
  varying vec3 vObj;
  varying vec3 vNo;
  varying vec3 vInfo;
  varying mat3 vDrej;

  attribute vec3 aInfo;  // lysstyrke, hvor dybt den er sunket (0-1 af højden) og farvetonen (0-1)
  attribute vec3 aGlat;
  attribute float aFlade;${blender ? `
  attribute float aFelt;  // stenens felt i billedet fra Blender
  varying vec4 vSten;     // punktet i stenens egne mål (højden 1) og feltet
  varying vec3 vSk;` : ''}
  void main() {
    vec4 m = instanceMatrix * vec4(position, 1.0);
    vRel = m.xyz;
    vec3 sk = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
    mat3 drej = mat3(instanceMatrix[0].xyz / sk.x, instanceMatrix[1].xyz / sk.y, instanceMatrix[2].xyz / sk.z);
    vNb = normalize(drej * (normal / sk));
    vObj = position * sk + aInfo.x * 31.0 + aInfo.z * 17.0; // (hver sten sit eget udsnit af flisen)
    vNo = normalize(aGlat / sk);
    vDrej = drej;${blender ? `
    vSten = vec4(position, aFelt);
    vSk = sk;` : ''}
    // (højden over jorden i forhold til stenens størrelse: 0 ved jorden, 1 ca. 5-25 cm oppe)
    vInfo = vec3(aInfo.x * aFlade, aInfo.z, (position.y - aInfo.y) * sk.y / (0.05 + 0.2 * sk.y));
    gl_Position = projectionMatrix * modelViewMatrix * m;
  }`;

// Stenene fra Blender (blender i BLOKKE, billeder/solsystem/lav_sten.py): normalen, krogene og farvetonen fra den fine sten,
// slået op efter retningen fra stenens midte, foldet ud som i scriptet (fold). Må kun kaldes i en if, der er ens for alle pixel (fwidth).
const STEN_GLSL = /* glsl */ `
      uniform sampler2D tSten;
      uniform vec4 uSten;   // 1, når den er hentet, felterne på hver led og punkter pr. felt
      varying vec4 vSten;
      varying vec3 vSk;
      vec2 stenFold(vec3 d) {
        d /= abs(d.x) + abs(d.y) + abs(d.z);
        return d.y >= 0.0 ? d.xz : (1.0 - abs(d.zx)) * vec2(d.x >= 0.0 ? 1.0 : -1.0, d.z >= 0.0 ? 1.0 : -1.0);
      }
      vec4 stenOpslag() {
        vec3 d = normalize(vSten.xyz - vec3(0.0, 0.5, 0.0));
        float lod = clamp(log2(max(length(fwidth(d)) * uSten.w * 0.35, 1.0)), 0.0, 4.0);
        float kant = 0.5 * exp2(ceil(lod)) / max(uSten.w, 1.0), nr = floor(vSten.w + 0.5);
        vec2 p = clamp(stenFold(d) * 0.5 + 0.5, kant, 1.0 - kant) + vec2(mod(nr, uSten.y), floor(nr / uSten.y));
        p /= uSten.yz;
        return textureLod(tSten, vec2(p.x, 1.0 - p.y), lod);
      }
      vec3 stenNormal(vec2 p) {
        float y = 1.0 - abs(p.x) - abs(p.y);
        vec2 q = y >= 0.0 ? p : (1.0 - abs(p.yx)) * vec2(p.x >= 0.0 ? 1.0 : -1.0, p.y >= 0.0 ? 1.0 : -1.0);
        return normalize(vec3(q.x, y, q.y));
      }`;

// Mørket på jorden om hver sten (en flad plet under den, ganget på det, der er tegnet): Lyset fra isen omkring (og på
// Titan fra himlen) når ikke helt ind under kanten. Kun en smal kant, for Solen lyser stadig jorden lige ved siden af.
const PLET_VERTEX = /* glsl */ `
  varying vec2 vP;
  void main() {
    vP = position.xz * 2.0;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }`;
const PLET_FRAGMENT = /* glsl */ `
  uniform float uPlet;
  varying vec2 vP;
  void main() {
    float d = length(vP);
    float k = 1.0 - smoothstep(0.55, 1.0, d);
    gl_FragColor = vec4(vec3(1.0 - uPlet * k * k), 1.0);
  }`;

// Formerne fra Blender (jezero-sten.json) som attributter, én liste pr. sten med et sæt pr. niveau. Normalen her er kun til
// flisens vægt og skyggens afstand: Lyset bruger billedets.
function stenFormer(data, antal) {
  const tal = (t, Slags) => new Slags(Uint8Array.from(atob(t), (c) => c.charCodeAt(0)).buffer);
  return data.sten.map((nivs, nr) => {
    const sæt = nivs.map(({ p, t }) => {
      const g = new THREE.BufferGeometry(), pos = Float32Array.from(tal(p, Int16Array), (x) => x * data.enhed);
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setIndex(new THREE.BufferAttribute(tal(t, Uint16Array), 1));
      g.computeVertexNormals();
      const n = pos.length / 3, { position, normal } = g.attributes;
      return { index: g.index, position, normal, aGlat: normal, aFlade: new THREE.BufferAttribute(new Float32Array(n).fill(1), 1), aFelt: new THREE.BufferAttribute(new Float32Array(n).fill(nr), 1) };
    });
    return Array.from({ length: antal }, (_, i) => sæt[Math.min(i, sæt.length - 1)]);
  });
}

// m: månens id. u: landskabets uniforms (kerne.u og isverdenens/Titans egne: lyset), som blokkene deler. lys: GLSL, der
// regner lyset på blokken (funktionen blokLys(n, rel, V, sk, a) giver farven før eksponeringen). hoved: det, lys skal bruge.
// Giver gruppe (blokkene, læg den i landskabets gruppe), læg(højdeVed, steder) (læg blokkene om stederne: [øst, nord] m
// fra lagenes midte, og højdeVed(øst, nord) fra kernen; fri: [øst, nord, m], ingen sten dér, fx roveren), uniforms (til landskabets shader: tBlokke, uBlokFelt, uBlokke,
// uBlokO), opdater(sol, kamM) og frigiv/stop.
export function lavBlokke({ renderer, m, u, R, hoved, lys, slut = '', regneSenere = false }) {
  const B = BLOKKE[m];
  const T = BLOKKE_TRIN();
  const gruppe = new THREE.Group();
  gruppe.scale.setScalar(0.001); // (blokkene i m, landskabet i km)
  if (!T.til) return { gruppe, uniforms: {}, glsl: '', læg() {}, opdater() {}, brugSten() {}, stene: () => [], frigivKort() {}, lavKort() {}, lavRegneShadere: ({ færdig } = {}) => færdig?.(), test: () => ({ antal: 0 }), frigiv() {}, stop() {} };
  const titan = m === 'titan';
  const r = frø(B.frø?.[0] ?? (m === 'europa' ? 101 : m === 'enceladus' ? 202 : 303));
  // Former: otte pr. måne, hver i flere opløsninger (NIVEAUER, LOD: Måner · Rundere sten, 15. december 2026). Hver blok
  // strækkes, gøres flad og drejes for sig, så ingen to er ens, og får det niveau, der passer til, hvor stor den er på
  // skærmen (fordel): Trekanternes kanter på omridset højst ca. KANT_PX skærmpixel (omkredsen π · P er ca. 5 · (d + 1)
  // kanter, så niveauet med underdelingen d holder til P = 5 · KANT_PX · (d + 1) / π pixel). Høj har et ekstra, finere.
  const VARIANTER = 8;
  const NIVEAUER = T.n ? [1, 3, 7, 13, 19] : [1, 3, 7, 12];
  const KANT_PX = T.n ? 6 : 8;
  const NIV_PX = NIVEAUER.map((d, i) => (i === NIVEAUER.length - 1 ? Infinity : (5 * KANT_PX * (d + 1)) / Math.PI));
  const former = Array.from({ length: VARIANTER }, () => lavForm(r, B.form, NIVEAUER));
  const maks = TEST_HURTIG ? 120 : B.antal[T.n];
  // Skyggekortet fra Solen (dybden af blokkene), lineært filtreret med sammenligning (PCF). To felter side om side: det
  // store og det nære (se blokSkyggeGlsl), hvert STR × STR. Dybden i 16 bit (1,8 mm over de 120 m), så hukommelsen er
  // 2 × STR² × 3 byte med den røde farve, som WebGL kræver (Normal 24 MB, Høj 96 MB; Europa med to farver og mipmaps 37 og
  // 149 MB).
  const STR = T.kort;
  const mål = new THREE.WebGLRenderTarget(2 * STR, STR, B.halv
    ? { depthBuffer: true, format: THREE.RGFormat, generateMipmaps: true, minFilter: THREE.LinearMipmapNearestFilter } // (HALV_FRAGMENT)
    : { depthBuffer: true, format: THREE.RedFormat, generateMipmaps: false });
  mål.depthTexture = new THREE.DepthTexture(2 * STR, STR, THREE.UnsignedShortType);
  mål.depthTexture.compareFunction = THREE.LessEqualCompare;
  mål.depthTexture.minFilter = mål.depthTexture.magFilter = THREE.LinearFilter;
  // (kortet laves i grafikkortet med det samme og tømmes: En sampler2DShadow uden en dybdetekstur bag sig får WebGL til at
  // afvise hele tegningen, så landskabet manglede under landingen, til kortet var regnet første gang)
  const tøm = (kort) => {
    const før = renderer.getRenderTarget();
    renderer.setRenderTarget(kort);
    renderer.clear(false, true, false);
    renderer.setRenderTarget(før);
  };
  tøm(mål);
  const BOKS = titan ? 22 : 58; // m: halv bredde af det store felt
  const DYBDE = 60; // m langs strålen for hele dybden (16 bit: ca. 1 mm)
  const NÆR = titan ? 5 : 12; // m: halv bredde af det nære felt (Normal 1,2 cm pr. pixel, Høj 0,6 cm)
  const su = { uFelt: { value: new THREE.Vector4() }, uL: { value: new THREE.Vector3() }, uT: { value: DYBDE } };
  // Stenkortet (til blokkenes egne flader): vinkelret på Solen, ±STEN_BOKS m om kameraet, ±60 m langs strålen (Titan
  // bruger det ikke: stenene læser ingen skygge dér). Egne net med samme pladser i sin egen scene.
  const målSten = new THREE.WebGLRenderTarget(titan ? 1 : STEN_STR, titan ? 1 : STEN_STR, { depthBuffer: true, format: THREE.RedFormat, generateMipmaps: false });
  målSten.depthTexture = new THREE.DepthTexture(målSten.width, målSten.height, THREE.UnsignedShortType);
  målSten.depthTexture.compareFunction = THREE.LessEqualCompare;
  målSten.depthTexture.minFilter = målSten.depthTexture.magFilter = THREE.LinearFilter;
  tøm(målSten);
  const stenU = { uLysMat: { value: new THREE.Matrix4() } };
  const skyggeStenMat = new THREE.ShaderMaterial({ uniforms: stenU, vertexShader: STEN_VERTEX, fragmentShader: SKYGGE_FRAGMENT, side: THREE.DoubleSide, colorWrite: false });
  const stenScene = new THREE.Scene();
  // (landskabets højder og stedet, delt med landskabet: strålen følges ned til jorden)
  for (const n of ['uSted', 'uH0', 'pxH', ...[0, 1, 2, 3].flatMap((k) => [`tH${k}`, `bH${k}`, `rH${k}`])]) su[n] = u[n];
  // (kun dybden bruges: ingen farve skrives, for kortet regnes ofte, mens dagen går)
  const skyggeMat = new THREE.ShaderMaterial({ uniforms: su, vertexShader: skyggeVertex(R, B.straale), fragmentShader: B.halv ? HALV_FRAGMENT : SKYGGE_FRAGMENT, side: THREE.DoubleSide, colorWrite: Boolean(B.halv) });
  const skyggeScene = new THREE.Scene();
  const skyggeKamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    tBlokke: { value: mål.depthTexture }, uBlokFelt: { value: [new THREE.Vector4(), new THREE.Vector4()] }, uBlokke: { value: 0 },
    uBlokL: { value: new THREE.Vector3(0, 1, 0) }, uBlokT: { value: DYBDE },
    tBlokSten: { value: målSten.depthTexture }, uBlokStenMat: { value: new THREE.Matrix4() },
    // Opslagenes afstand (uv i hele kortet, der er 2 × STR bredt) i det store og det nære felt: ca. én pixel, men Titan
    // mindst 3,5 cm (den bløde skygge under stenene)
    uBlokO: { value: new THREE.Vector2(...[BOKS, NÆR].map((b) => Math.max(1, ((titan ? 0.035 : 0) / (2 * b)) * STR) / (2 * STR))) },
  };
  if (B.halv) uniforms.tBlokT = { value: mål.texture };
  const glsl = blokSkyggeGlsl(T.n ? 9 : 4, B.halv ? [BOKS, NÆR].map((b) => Math.max(0, Math.round(Math.log2((HALV_CELLE * STR) / (2 * b))))) : null); // (Høj: ni opslag, blødere kant)
  // (uBlokEgen: blokkene læser selv kortet; 0 kun til målingen i tests/vaerktoejer/skygge-tidsbillede.mjs)
  const bu = { ...u, ...uniforms, uBlokEgen: { value: 1 }, uBlokFarve: { value: new THREE.Vector3(...B.farve) }, uBlokFarve2: { value: new THREE.Vector3(...B.farve2) }, uKontakt: { value: B.kontakt }, uTekstur: { value: B.tekstur }, ...(B.blender && { tSten: { value: null }, uSten: { value: new THREE.Vector4(0, 1, 1, 1) } }) };
  // Isens (eller stenens) overflade på blokkene: flisen fra detaljerne (js/maaner/detalje.js) lagt på fra tre sider
  // (x, y og z), halvt så stor som på jorden, så blokkene ikke er glatte
  const mat = new THREE.ShaderMaterial({
    uniforms: bu,
    vertexShader: blokVertex(B.blender),
    fragmentShader: /* glsl */ `
      ${detaljeHoved(m)}
      ${hoved}
      #define BLOK_STEN
      ${glsl}
      uniform vec3 uBlokFarve, uBlokFarve2;
      uniform float uKontakt, uTekstur, uBlokEgen;
      uniform vec3 uKam;
      varying vec3 vRel;
      varying vec3 vNb;
      varying vec3 vObj;
      varying vec3 vNo;
      varying vec3 vInfo;
      varying mat3 vDrej;${B.blender ? STEN_GLSL : ''}
      ${lys}
      void main() {
        vec3 n = normalize(vNb);
        vec3 V = normalize(uKam - vRel);
        float vend = dot(n, V) < 0.0 ? -1.0 : 1.0; // (begge sider: de flade blokke kan ses fra kanten)
        n *= vend;${B.blender ? `
        // Den fine stens egen normal (kun drejet og strakt med stenen), krogene og tonen
        float aoS = 1.0;
        if (uSten.x > 0.5) {
          vec4 st = stenOpslag();
          n = normalize(vDrej * (stenNormal(st.rg * 2.0 - 1.0) / vSk));
          vend = 1.0;
          aoS = mix(1.0, st.b, 0.6) * (0.7 + 0.6 * st.a); // (krogene kun delvist: Solen når ned i dem)
        }` : ''}
        float aoB = 1.0;
        #ifdef DETALJE
        if (uDetalje > 0.0) {
          // Flisen fra tre sider i stenens egne koordinater, vægtet efter den glatte normal: Mønstret følger stenen og
          // glider over kanterne i stedet for at springe fra flade til flade
          vec3 no = normalize(vNo);
          vec3 bw = pow(abs(no), vec3(4.0));
          bw /= bw.x + bw.y + bw.z;
          vec3 q = vObj / (D_S.x * 0.5);
          vec4 tx = texture2D(tDetalje, q.zy), ty = texture2D(tDetalje, q.xz), tz = texture2D(tDetalje, q.xy);
          vec2 gx = (tx.rg - 0.5) * 2.0 * D_HAELD, gy = (ty.rg - 0.5) * 2.0 * D_HAELD, gz = (tz.rg - 0.5) * 2.0 * D_HAELD;
          vec3 fo = bw.x * vec3(0.0, -gx.y, -gx.x) * sign(no.x) + bw.y * vec3(-gy.x, 0.0, -gy.y) * sign(no.y) + bw.z * vec3(-gz.x, -gz.y, 0.0) * sign(no.z);
          n = normalize(n + 0.4 * vend * (vDrej * fo));
          // (krogene og de lave dele af flisen lidt mørkere, så isen på blokken ligner isen på jorden)
          aoB = mix(1.0, dot(bw, vec3(tx.a, ty.a, tz.a)), 0.8) * mix(0.8, 1.04, dot(bw, vec3(tx.b, ty.b, tz.b)));
        }
        #endif
${B.lag ? `        // De tynde lag på siderne (sandsten): riller mellem lagene, hvert lag lidt lysere eller mørkere, tonet ud langt væk
        {
          float ly = vObj.y / ${B.lag.toFixed(4)} + 0.35 * sin(vObj.x * 37.0) + 0.35 * sin(vObj.z * 31.0);
          float side = smoothstep(0.25, 0.75, 1.0 - abs(normalize(vNo).y)) * (1.0 - smoothstep(0.25, 0.7, fwidth(ly)));
          float lf = fract(ly), lh = fract(sin(floor(ly) * 12.9898) * 43758.5453);
          float rille = smoothstep(0.0, 0.22, lf) * (1.0 - smoothstep(0.82, 1.0, lf));
          aoB *= mix(1.0, (0.45 + 0.55 * rille) * (0.75 + 0.5 * lh), side);
          n = normalize(n + side * vend * vDrej * vec3(0.0, 0.5 * (smoothstep(0.7, 1.0, lf) - 1.0 + smoothstep(0.0, 0.3, lf)), 0.0));
        }
` : ''}        // (mørkere, hvor stenen møder jorden: lyset fra omgivelserne når ikke ind)
        float kontakt = mix(1.0 - uKontakt, 1.0, smoothstep(0.0, 1.0, vInfo.z));
        vec3 farve = mix(uBlokFarve, uBlokFarve2, vInfo.y) * vInfo.x * mix(1.0, aoB, 0.7 * uTekstur) * kontakt${B.blender ? ' * aoS' : ''};
        // (blokkens egen skygge kun på de sider, der vender mod Solen, og med god afstand, ellers en takket kant. Fra
        // stenkortet: Kortet på jorden passer ikke med punkterne på en stor blok, og dens side fik en takket skygge.)
        float sk = ${titan ? '1.0' : 'mix(1.0, blokSkyggeP(vRel + n * 0.05, 0.1), smoothstep(0.02, 0.25, dot(n, uSol)) * uBlokEgen)'};
        gl_FragColor = vec4(blokLys(n, vRel, V, sk, farve), 1.0);
        ${slut}
      }`,
  });
  mat.extensions = { derivatives: true };
  // (hvert net har plads til lidt flere end en ottendedel af blokkene: formen vælges tilfældigt)
  const plads = Math.ceil((maks / VARIANTER) * 1.6) + 20;
  const net = former.flatMap((geos, k) => geos.map((g, niv) => {
    const mesh = new THREE.InstancedMesh(g, mat, plads);
    mesh.count = 0;
    mesh.visible = false;
    mesh.frustumCulled = false;
    mesh.geometry.setAttribute('aInfo', new THREE.InstancedBufferAttribute(new Float32Array(plads * 3), 3));
    mesh.geometry.setAttribute('aPlan', new THREE.InstancedBufferAttribute(new Float32Array(plads * 3), 3)); // (også skyggens)
    gruppe.add(mesh);
    const skygge = new THREE.InstancedMesh(g, skyggeMat, plads);
    skygge.count = 0;
    skygge.frustumCulled = false;
    skygge.instanceMatrix = mesh.instanceMatrix; // (de samme pladser)
    if (!B.halv) skyggeScene.add(skygge);
    const sten = new THREE.InstancedMesh(g, skyggeStenMat, plads);
    sten.count = 0;
    sten.frustumCulled = false;
    sten.instanceMatrix = mesh.instanceMatrix;
    stenScene.add(sten);
    return { mesh, skygge, sten, k, niv, tri: g.index.count / 3 };
  }));
  // Europa (halv): skyggen på jorden tegnes altid med den groveste form, uanset hvor stor stenen er på skærmen. Strålen
  // følges ned for hvert hjørne, så på ujævn jord og med lav sol blev de fine formers små trekanter til lange, tynde
  // striber, som kortet kun ramte her og der: flossede skygger, der flimrede med ▶ (21. december 2026). Skyggen er blød,
  // så formen ses ikke, og kortet får halvt så mange trekanter.
  const skyggeNet = B.halv ? former.map(([g]) => {
    const geo = new THREE.BufferGeometry();
    geo.setIndex(g.index);
    geo.setAttribute('position', g.attributes.position);
    geo.setAttribute('aPlan', new THREE.InstancedBufferAttribute(new Float32Array(plads * 3), 3));
    const sk = new THREE.InstancedMesh(geo, skyggeMat, plads);
    sk.count = 0;
    sk.frustumCulled = false;
    skyggeScene.add(sk);
    return sk;
  }) : [];
  function fyldSkygger() {
    for (const sk of skyggeNet) sk.count = 0;
    if (!skyggeNet.length) return;
    for (let i = 0; i < lagt; i++) {
      const sk = skyggeNet[alle.k[i]], j = sk.count++;
      sk.instanceMatrix.array.set(alle.M.subarray(i * 16, i * 16 + 16), j * 16);
      sk.geometry.attributes.aPlan.array.set(alle.plan.subarray(i * 3, i * 3 + 3), j * 3);
    }
    for (const sk of skyggeNet) { sk.visible = sk.count > 0; sk.instanceMatrix.needsUpdate = true; sk.geometry.attributes.aPlan.needsUpdate = true; }
  }
  // Skift formerne ud med stenene fra Blender (data: jezero-sten.json, billede: jezero-sten.webp) eller tilbage til formlens
  // (null). De samme net bruges, så pladserne, skyggerne og niveauerne er de samme.
  const formler = B.blender ? net.map(({ mesh: { geometry: g } }) => ({ index: g.index, ...Object.fromEntries(['position', 'normal', 'aGlat', 'aFlade'].map((a) => [a, g.attributes[a]])) })) : [];
  let nye = null; // (laves én gang og bruges igen ved næste landing)
  function brugSten(data, billede) {
    if (!B.blender) return;
    const til = Boolean(data && billede);
    if (til) nye ??= stenFormer(data, NIVEAUER.length);
    net.forEach((x, i) => {
      const f = til ? nye[x.k % nye.length][x.niv] : formler[i], g = x.mesh.geometry;
      g.setIndex(f.index);
      for (const a of ['position', 'normal', 'aGlat', 'aFlade', 'aFelt']) if (f[a]) g.setAttribute(a, f[a]); else g.deleteAttribute(a);
      g.computeBoundingSphere();
      x.tri = g.index.count / 3;
    });
    bu.tSten.value = til ? billede : null;
    bu.uSten.value.set(til ? 1 : 0, ...(til ? data.felter : [1, 1]), til ? data.felt : 1);
    regnetSol.set(0, 0, 0); // (skyggerne regnes igen med de nye former)
  }
  const netFor = (k, niv) => net[k * NIVEAUER.length + niv];
  // Pletterne under stenene (én flad firkant pr. sten, ganget på jorden: ingen ekstra lys, kun lidt mørkere)
  const pletMat = new THREE.ShaderMaterial({
    uniforms: { uPlet: { value: B.kontakt * 0.7 } }, vertexShader: PLET_VERTEX, fragmentShader: PLET_FRAGMENT,
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor,
  });
  const pletGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const pletter = new THREE.InstancedMesh(pletGeo, pletMat, maks);
  pletter.count = 0;
  pletter.frustumCulled = false;
  gruppe.add(pletter);
  // Skyggekortets shader laves i baggrunden med det samme (ellers blev den lavet første gang under ca. 400 m, midt i
  // landingen). Blokkenes egen shader laves med månens gruppe (staamaaner.js). lavRegneShadere: den samme på bestilling,
  // også på hovedtråden (staamaaner.js laver den, mens tæppet er sort, Småting · Ryk på tabletten).
  function lavRegneShadere({ hovedtråd = false, aktiv = () => true, færdig = () => {} } = {}) {
    let mangler = titan ? 1 : 2;
    const én = () => { if (--mangler === 0) færdig(); };
    lavShadereFørst(skyggeScene, aktiv, { hovedtråd, færdig: én, mål, scene: skyggeScene, kamera: skyggeKamera });
    if (!titan) lavShadereFørst(stenScene, aktiv, { hovedtråd, færdig: én, mål: målSten, scene: stenScene, kamera: skyggeKamera });
  }
  if (!regneSenere) lavRegneShadere(); // (regneSenere: Stå på Mars laver dem, når kameraet står stille, som kernens)

  // Læg blokkene om stederne ([øst, nord] m fra lagenes midte, det første er midten af nettet, uSted). img og L: lag 0's
  // højdekort og data (kernens hentet.h0 og lagData[0]), h0: højden under kameraet (uH0).
  const midt = new THREE.Vector2();
  let lagt = 0, friNu = null; // (friNu: til tests)
  // Alle blokke (matricen, aPlan, aInfo, formen, niveauet nu, største mål i m og midten), fordelt på nettene i fordel
  const alle = { M: new Float32Array(maks * 16), plan: new Float32Array(maks * 3), info: new Float32Array(maks * 3), k: new Uint8Array(maks), niv: new Int8Array(maks), str: new Float32Array(maks), c: new Float32Array(maks * 3) };
  // Fordel blokkene på niveauerne efter deres størrelse på skærmen (P pixel: største mål / afstand · pixel pr. radian).
  // kam: { x, y, z } i m og pxRad (skærmens højde i pixel / (2 · tan(fov / 2)) · zoom), null: fra stedets midte, 1.000
  // pixel pr. radian. Et niveau ned (grovere) først, når den er 20 % under grænsen, så den ikke skifter frem og tilbage.
  // Giver true, hvis en blok har skiftet niveau (så regnes skyggekortet igen med de nye net).
  const brug = new Int32Array(VARIANTER * NIVEAUER.length);
  function fordel(kam) {
    const cx = kam?.x ?? 0, cy = kam?.y ?? 1.7, cz = kam?.z ?? 0, pr = kam?.pxRad ?? 1000;
    // (uden for billedet, med lidt margen: som uden kikkerten, ellers fik alle blokke fine net med kikkerten ×6)
    const ret = kam?.ret, kegle = kam?.kegle ?? Math.PI, prUd = pr / (kam?.zoom ?? 1);
    let skift = false;
    brug.fill(0);
    const nivFør = [];
    for (let i = 0; i < lagt; i++) {
      const dx = alle.c[i * 3] - cx, dy = alle.c[i * 3 + 1] - cy, dz = alle.c[i * 3 + 2] - cz;
      const af = Math.max(Math.hypot(dx, dy, dz), 0.3), vinkel = alle.str[i] / af;
      const inde = !ret || Math.acos(Math.min(Math.max((dx * ret.x + dy * ret.y + dz * ret.z) / af, -1), 1)) < kegle + vinkel;
      const P = vinkel * (inde ? pr : prUd);
      let op = 0;
      while (P > NIV_PX[op]) op++;
      let ned = 0;
      while (P * 1.2 > NIV_PX[ned]) ned++;
      const før = alle.niv[i];
      const niv = før < 0 ? op : op > før ? op : ned < før ? ned : før;
      if (niv !== før) skift = true;
      nivFør.push(niv);
    }
    if (!skift && kam) return false;
    for (let i = 0; i < lagt; i++) {
      const niv = nivFør[i], ni = alle.k[i] * NIVEAUER.length + niv, { mesh } = net[ni], j = brug[ni]++;
      alle.niv[i] = niv;
      mesh.instanceMatrix.array.set(alle.M.subarray(i * 16, i * 16 + 16), j * 16);
      mesh.geometry.attributes.aPlan.array.set(alle.plan.subarray(i * 3, i * 3 + 3), j * 3);
      mesh.geometry.attributes.aInfo.array.set(alle.info.subarray(i * 3, i * 3 + 3), j * 3);
    }
    for (const [ni, { mesh, skygge, sten }] of net.entries()) {
      mesh.count = skygge.count = sten.count = brug[ni];
      mesh.visible = skygge.visible = sten.visible = brug[ni] > 0;
      if (!brug[ni]) continue;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.geometry.attributes.aInfo.needsUpdate = true;
      mesh.geometry.attributes.aPlan.needsUpdate = true;
    }
    return true;
  }
  function læg(img, Ldata, steder, h0, fri = null) {
    if (!img || !Ldata) return;
    const højdeVed = højdeTabel(img, Ldata);
    const [s0] = steder;
    midt.set(s0[0], s0[1]);
    friNu = fri;
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), pos = new THREE.Vector3();
    const qp = new THREE.Quaternion(), drejJ = new THREE.Quaternion(), vip = new THREE.Quaternion(), akse = new THREE.Vector3();
    let pletN = 0;
    lagt = 0;
    const op = new THREE.Vector3(0, 1, 0), nn = new THREE.Vector3(), drej = new THREE.Quaternion();
    const tæller = new Array(VARIANTER).fill(0);
    const rr = frø(B.frø?.[1] ?? (m === 'europa' ? 7 : m === 'enceladus' ? 8 : 9));
    const rt = frø(B.frø?.[2] ?? (m === 'europa' ? 17 : m === 'enceladus' ? 18 : 19)); // (farvetonen: for sig, så blokkene ligger, hvor de lå)
    const pr = Math.floor(maks / steder.length);
    for (const [sø, sn] of steder) {
      let lagtHer = 0;
      for (let forsøg = 0; forsøg < pr * 6 && lagtHer < pr; forsøg++) {
        // Pladsen (flere tæt på end langt væk, ikke helt hvor man står) og størrelsen (mange små, få store; de små kun
        // tæt på)
        const a = rr() * Math.PI * 2, rad = Math.pow(rr(), B.tæt ?? 0.85) * B.r;
        const d = B.d[0] * Math.pow(1 - rr() * (1 - Math.pow(B.d[0] / B.d[1], B.hæld)), -1 / B.hæld);
        if (rad < 1.2 + d || d < rad * (titan ? 0.004 : 0.0022) || (B.nær && d > rad * B.nær)) continue;
        const ø = sø + Math.sin(a) * rad, no = sn + Math.cos(a) * rad;
        // Flest i pletter (Europa: det rodede felt, Enceladus: få og spredte, Titan: pletter som på Huygens' billede)
        const plet = støj2(ø / 9.3, no / 9.3) * 0.65 + støj2(ø / 3.1 + 7, no / 3.1) * 0.35;
        if (fri && Math.hypot(ø - fri[0], no - fri[1]) < fri[2] + 0.7 * d) continue;
        if (B.bunke ? rr() > 0.1 + 5 * Math.max(plet - 0.22, 0) ** B.bunke : rr() > (titan ? 0.15 + 0.85 * plet * plet * 1.6 : 0.25 + plet)) continue;
        const h = højdeVed(ø, no);
        const e = 0.6;
        const hx = (højdeVed(ø + e, no) - højdeVed(ø - e, no)) / (2 * e), hy = (højdeVed(ø, no + e) - højdeVed(ø, no - e)) / (2 * e);
        if (Math.hypot(hx, hy) > (titan ? 0.5 : m === 'enceladus' ? 0.95 : 0.7)) continue; // (ikke på de stejleste vægge; Enceladus står på en skrå vold)
        if (titan && h < 0.08) continue; // (ikke i søen)
        const de = ø - midt.x, dn = no - midt.y;
        const flad = B.flad[0] + (B.flad[1] - B.flad[0]) * rr();
        const bred = d, dyb = d * (0.5 + 0.7 * rr()) * (0.85 + 0.3 * rt());
        // Lagt på jorden: lidt sunket ned (den nederste fjerdedel), hældet som jorden og drejet
        nn.set(-hx, 1, hy).normalize();
        drej.setFromUnitVectors(op, op.clone().lerp(nn, 0.7).normalize());
        const yaw = rr() * Math.PI * 2;
        q.setFromAxisAngle(op, yaw).premultiply(drej);
        // (lidt skæve, som flager, der er vippet: Europa og Enceladus op til ca. 14°, Titans sten ca. 8°)
        const va = rt() * 6.283;
        vip.setFromAxisAngle(akse.set(Math.cos(va), 0, Math.sin(va)), (rt() - 0.5) * (titan ? 0.28 : 0.5));
        q.premultiply(vip);
        const højde = d * flad;
        const krum = (de * de + dn * dn) / (2 * R);
        // (Høj: lidt dybere, for nettet flyttes op og ned dér, DETALJE_VERTEX. På Titan højst 0,6 cm ved stenene, så 3 cm
        // begravede over halvdelen af dem, 23. december 2026)
        const sænk = 0.22 + 0.1 * rr(), ekstra = T.n ? (titan ? 0.005 : 0.03) : 0;
        const jord = h - h0 - krum;
        pos.set(de, jord - højde * sænk - ekstra, -dn);
        s.set(bred, højde, dyb);
        M.compose(pos, q, s);
        // (formen; niveauet vælges efter størrelsen på skærmen i fordel)
        const k = Math.floor(rr() * VARIANTER);
        if (tæller[k] >= plads || lagt >= maks) continue;
        const i = lagt;
        M.toArray(alle.M, i * 16);
        // Lysstyrken og farvetonen pr. blok (de fleste tæt på den første farve, nogle få trukket mod den anden)
        const tone = Math.pow(rt(), 2.2);
        alle.plan.set([jord, hx, -hy], i * 3); // (nord er -z)
        alle.info.set([B.lys * (0.9 + 0.2 * rr()) * (0.94 + 0.12 * rt()) * (titan ? 1 - 0.25 * tone : 1), sænk + ekstra / højde, titan ? 0 : tone], i * 3);
        alle.k[i] = k;
        alle.niv[i] = -1;
        alle.str[i] = Math.max(bred, dyb, højde);
        alle.c.set([de, jord + højde * (0.5 - sænk), -dn], i * 3);
        tæller[k]++;
        lagt++;
        lagtHer++;
        // Pletten under den: lagt fladt på jorden (helt som jorden hælder), lidt større end blokken
        drejJ.setFromUnitVectors(op, nn);
        qp.setFromAxisAngle(op, yaw).premultiply(drejJ);
        pos.set(de, jord + 0.01 + ekstra * 0.5, -dn);
        s.set(bred * 1.45, 1, dyb * 1.45);
        M.compose(pos, qp, s);
        pletter.setMatrixAt(pletN++, M);
      }
    }
    fordel(null);
    fyldSkygger();
    pletter.count = pletN;
    pletter.instanceMatrix.needsUpdate = true;
    regnetSol.set(0, 0, 0); // (skyggekortet regnes forfra)
  }

  // Skyggekortet: et ortografisk kamera langs Solen (Titan: lige oppefra) om kameraet, regnet igen, når Solen eller
  // kameraet har flyttet sig. Begge felter har samme retninger, og midten (kameraet) flyttes i hele pixel, så pixlerne
  // ligger samme sted, når man går rundt.
  // Solen: højst SOL_SKRIDT rad ad gangen (Måner · Skyggerne hopper, 14. december 2026). Før 0,002 rad: Med ▶ på Europa
  // blev kortet regnet ca. 5 gange i sekundet, og hver gang lå kortets pixel i en ny vinkel, så alle blokkenes
  // skyggekanter sprang op til en pixel i tilfældige retninger (jeres fund på RTX 4060: "bevæger sig lidt frem og
  // tilbage ... 3-4 gange i sekundet"). Med 0,0002 rad flytter kortets pixel sig højst ca. 1 cm (58 m ude) pr. gang. Det
  // koster at tegne blokkenes dybde, mens dagen går: ca. 50 gange i sekundet på Europa med ▶, i hvert billede på
  // Enceladus (Tablet har ingen blokke). Hver gang drejes kortets pixel en anelse, så trappen langs en skrå kant glider
  // langs kanten. Det er det nære felt og de bløde opslag, der gør trappen så lille, at det ikke ses (Måner · Skyggerne
  // glider jævnt, 14. december 2026: med ét felt på 5,7 cm pr. pixel og ét opslag blinkede kanterne og de små stens
  // skygger, mens dagen gik).
  const SOL_SKRIDT = 0.0002;
  let gange = 0; // (til tests: hvor mange gange kortet er regnet)
  const regnetSol = new THREE.Vector3();
  const regnetMidt = new THREE.Vector3(1e9, 0, 0);
  const L = new THREE.Vector3();
  const OP = new THREE.Vector3(0, 1, 0), midtNu = new THREE.Vector3();
  const FELTER = [[BOKS, 0], [NÆR, STR]];
  const stX = new THREE.Vector3(), stY = new THREE.Vector3(), stV = new THREE.Matrix4(), stP = new THREE.Matrix4(), stFlyt = new THREE.Matrix4(); // (halv bredde i m og feltets x i kortet)
  // LOD (Måner · Rundere sten): blokkene fordeles igen, når kameraet har flyttet sig over 0,3 m, eller kikkerten eller
  // skærmen er ændret (kam: kameraet med fov og zoom). Har en blok skiftet niveau, regnes skyggekortet med de nye net.
  const lodSidst = new THREE.Vector3(1e9, 0, 0), lodNu = new THREE.Vector3(), lodRet = new THREE.Vector3(), retNu = new THREE.Vector3();
  let lodPx = 0;
  function opdater(sol, kamM, kam = null) {
    if (!lagt) return;
    if (kam) {
      const pxRad = (renderer.domElement.height / (2 * Math.tan(THREE.MathUtils.degToRad(kam.fov ?? 50) / 2))) * (kam.zoom ?? 1);
      lodNu.copy(kamM).multiplyScalar(1000);
      kam.getWorldDirection(retNu);
      // (synsfeltets halve diagonal plus 6°; med kikkerten fordeles de også igen, når blikket har drejet over en tredjedel af den)
      const zoom = kam.zoom ?? 1, tanH = Math.tan(THREE.MathUtils.degToRad(kam.fov ?? 50) / 2) / zoom;
      const kegle = Math.atan(tanH * Math.hypot(1, kam.aspect ?? 1.6)) + 0.1;
      if (lodNu.distanceTo(lodSidst) > 0.3 || Math.abs(pxRad - lodPx) > 0.02 * lodPx || (zoom > 1.05 && retNu.angleTo(lodRet) > kegle / 3)) {
        lodSidst.copy(lodNu);
        lodRet.copy(retNu);
        lodPx = pxRad;
        if (fordel({ x: lodNu.x, y: lodNu.y, z: lodNu.z, pxRad, ret: retNu, kegle, zoom })) regnetSol.set(0, 0, 0);
      }
    }
    L.copy(titan ? OP : sol);
    if (L.y < 0.005) { uniforms.uBlokke.value = 0; return; }
    midtNu.set(kamM.x * 1000, 0, kamM.z * 1000);
    if (regnetSol.angleTo(L) < SOL_SKRIDT && regnetMidt.distanceTo(midtNu) < 2 && regnetSol.lengthSq() > 0) return;
    regnetSol.copy(L);
    regnetMidt.copy(midtNu);
    su.uL.value.copy(L);
    uniforms.uBlokL.value.copy(L);
    const før = renderer.getRenderTarget();
    renderer.setRenderTarget(mål);
    renderer.clear(Boolean(B.halv), true, false);
    // (autoClear tømmer hele kortet, ikke kun feltets halvdel: Det nære felt slettede det store, så sten over ca. 10 m væk,
    // på Titan ca. 4 m, kastede ingen skygge. Rettet for Europa 21. december 2026 og Enceladus og Titan 23. december 2026)
    const autoClear = renderer.autoClear;
    renderer.autoClear = false;
    FELTER.forEach(([b, x0], i) => {
      // Midten: kameraet, rundet til hele pixel i feltet (så pixlerne står samme sted på jorden, når man går)
      const px = (2 * b) / STR;
      uniforms.uBlokFelt.value[i].set(Math.round(midtNu.x / px) * px, Math.round(midtNu.z / px) * px, 1 / b, 0);
      su.uFelt.value.copy(uniforms.uBlokFelt.value[i]);
      if (B.halv) mål.texture.generateMipmaps = i === 1; // (kun én gang, når begge felter er tegnet)
      mål.viewport.set(x0, 0, STR, STR);
      renderer.setRenderTarget(mål);
      renderer.render(skyggeScene, skyggeKamera);
    });
    mål.viewport.set(0, 0, 2 * STR, STR);
    renderer.autoClear = autoClear;
    if (!titan) {
      // Stenkortet: x, y på tværs af strålen, z langs den (mod Solen), om kameraet
      stX.set(0, 1, 0).cross(L);
      if (stX.lengthSq() < 1e-6) stX.set(1, 0, 0);
      stX.normalize();
      stY.crossVectors(L, stX);
      stV.makeBasis(stX, stY, L).transpose().multiply(stFlyt.makeTranslation(-midtNu.x, -midtNu.y, -midtNu.z));
      stP.makeOrthographic(-STEN_BOKS, STEN_BOKS, STEN_BOKS, -STEN_BOKS, -60, 60);
      stenU.uLysMat.value.multiplyMatrices(stP, stV);
      uniforms.uBlokStenMat.value.copy(stenU.uLysMat.value);
      renderer.setRenderTarget(målSten);
      renderer.clear(false, true, false);
      renderer.render(stenScene, skyggeKamera);
    }
    renderer.setRenderTarget(før);
    uniforms.uBlokke.value = titan ? 0.75 : 1;
    gange++;
  }

  // (til tests: den blok, der fylder mest på skærmen: afstand i m, største mål, niveau og pixel)
  function nærmest() {
    let bedst = null;
    for (let i = 0; i < lagt; i++) {
      const d = Math.hypot(alle.c[i * 3] - lodSidst.x, alle.c[i * 3 + 1] - lodSidst.y, alle.c[i * 3 + 2] - lodSidst.z), P = (alle.str[i] / Math.max(d, 0.3)) * lodPx;
      if (!bedst || P > bedst.px) {
        const dx = alle.c[i * 3] - lodSidst.x, dy = alle.c[i * 3 + 1] - lodSidst.y, dz = alle.c[i * 3 + 2] - lodSidst.z;
        // (kompas: 0 mod nord, 90 mod øst; vinkel: op over vandret, i grader)
        bedst = { afstand: +d.toFixed(2), str: +alle.str[i].toFixed(2), niv: alle.niv[i], px: Math.round(P), kompas: +(((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360).toFixed(1), vinkel: +((Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI).toFixed(1) };
      }
    }
    return bedst;
  }
  // (til tests og billeder: stenene mellem fra og til m fra kameraet, de største først)
  function stene(fra, til) {
    return Array.from({ length: lagt }, (_, i) => {
      const [dx, dy, dz] = [0, 1, 2].map((a) => alle.c[i * 3 + a] - (a === 0 ? lodSidst.x : a === 1 ? lodSidst.y : lodSidst.z)), l = Math.hypot(dx, dz);
      return { afstand: +Math.hypot(l, dy).toFixed(2), str: +alle.str[i].toFixed(2), form: alle.k[i], niv: alle.niv[i], kompas: +(((Math.atan2(dx, -dz) * 180) / Math.PI + 360) % 360).toFixed(1), vinkel: +((Math.atan2(dy, l) * 180) / Math.PI).toFixed(1) };
    }).filter((x) => x.afstand >= fra && x.afstand <= til).sort((a, b) => b.str - a.str);
  }
  // (til tests: m fra stedet til kanten af den nærmeste sten)
  // (x, z: et andet punkt i m fra stedet, fx roveren)
  function tættest(x = 0, z = 0) {
    let m = Infinity;
    for (let i = 0; i < lagt; i++) m = Math.min(m, Math.hypot(alle.c[i * 3] - x, alle.c[i * 3 + 2] - z) - alle.str[i] / 2);
    return isFinite(m) ? +m.toFixed(2) : null;
  }
  return {
    gruppe, uniforms, glsl, læg, opdater, brugSten, stene, skyggeScene, skyggeKamera, mål, lavRegneShadere,
    // Skyggekortene ud af grafikkortet og ind igen (Stå på Mars slipper alt, når man letter). Ind: tømt med det samme, ellers
    // afviser WebGL tegningen (se tøm ovenfor).
    frigivKort() { mål.dispose(); målSten.dispose(); },
    lavKort() { tøm(mål); tøm(målSten); },
    test: () => ({ antal: lagt, ...(B.blender && { blender: bu.uSten.value.x > 0 }), tættest: tættest(), ...(friNu && { vedFri: tættest(friNu[0] - midt.x, midt.y - friNu[1]) }), kort: STR, regnet: uniforms.uBlokke.value > 0, gange, felter: uniforms.uBlokFelt.value.map((v) => v.toArray()), former: new Set(net.filter(({ mesh }) => mesh.count > 0).map(({ k }) => k)).size, pletter: pletter.count, trekanter: net.reduce((t, { mesh, tri }) => t + mesh.count * tri, 0), niveauer: NIVEAUER.map((_, niv) => net.reduce((t, n) => t + (n.niv === niv ? n.mesh.count : 0), 0)), lodPx, grænser: NIV_PX.map((x) => (isFinite(x) ? Math.round(x) : null)), nærmest: nærmest() }),
    // Kun til tests: hvor mange pixel i det store og det nære felt der har en skygge (det store må ikke være tomt). Dybden
    // kan ikke læses direkte, så kortet tegnes af i et billede: sort, hvor der er tegnet noget (dybden er under 1).
    skyggeFelter() {
      if (!lagt) return null;
      const billede = new THREE.WebGLRenderTarget(2 * STR, STR, { depthBuffer: false });
      const afMat = new THREE.ShaderMaterial({
        uniforms: { tBlokke: uniforms.tBlokke }, depthTest: false, depthWrite: false,
        vertexShader: 'varying vec2 vUv2; void main() { vUv2 = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader: 'uniform sampler2DShadow tBlokke; varying vec2 vUv2; void main() { gl_FragColor = vec4(vec3(texture(tBlokke, vec3(vUv2, 0.9998))), 1.0); }',
      });
      const flade = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), afMat);
      flade.frustumCulled = false;
      const før = renderer.getRenderTarget(), px = new Uint8Array(4 * STR * STR);
      renderer.setRenderTarget(billede);
      renderer.render(new THREE.Scene().add(flade), skyggeKamera);
      const ud = FELTER.map(([, x0]) => {
        renderer.readRenderTargetPixels(billede, x0, 0, STR, STR, px);
        let n = 0;
        for (let i = 0; i < px.length; i += 4) if (px[i] < 128) n++;
        return n;
      });
      renderer.setRenderTarget(før);
      flade.geometry.dispose(); afMat.dispose(); billede.dispose();
      return ud;
    },
    frigiv() { lagt = 0; lodSidst.set(1e9, 0, 0); uniforms.uBlokke.value = 0; pletter.count = 0; for (const { mesh, skygge, sten } of net) mesh.count = skygge.count = sten.count = 0; for (const sk of skyggeNet) sk.count = 0; },
    stop() {
      for (const geos of former) for (const g of geos) g.dispose();
      for (const sk of skyggeNet) { sk.geometry.dispose(); sk.dispose(); }
      pletGeo.dispose();
      pletMat.dispose();
      mat.dispose();
      skyggeMat.dispose();
      skyggeStenMat.dispose();
      mål.dispose();
      mål.depthTexture.dispose();
      målSten.dispose();
      målSten.depthTexture.dispose();
    },
  };
}
