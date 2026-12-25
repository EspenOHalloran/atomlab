// Isverdenen (spor Måner L1 og L3, docs/drejebog-maaner-landing.md afsnit 6 og 10): at stå på isen på en måne. Landskabet
// er den fælles motor (js/solsystem/landskab-kerne.js: nettet i ringe, lagene, skyggerne i strimler og AO), og her er
// det, der er nyt: isens overflade, himlen uden luft (sort, stjernerne, Solen som en lille prik) og planeten på himlen i
// den rigtige størrelse, plads og fase (lavGasplanet fra js/solsystem/planet.js): Jupiter over Europa (L1) og Saturn med
// ringene set fra kanten og ringenes skygge over Enceladus (L3). Tallene og himlens retninger står i
// js/data/maaner/staamaaner.js (testes i Node).
//
// Lyset: Solen (skyggekortene), planetens skær (lyset fra planeten, varmt og svagt: ca. 0,6 % af sollyset fra en fuld
// Jupiter på Europa og ca. 3 % fra en fuld Saturn på Enceladus) og lyset fra den solbeskinnede is omkring (det, der gør
// skyggerne grå i stedet for sorte). Ingen dis. Tæt på tegnes isklumper og rimfrost (Europa) eller sneens korn
// (Enceladus), for billederne viser kun ting over ca. 20-100 m.
// Landskabet regnes i meter omkring stedet (1 enhed = 1 km i verden), som Stå på Mars.

import * as THREE from 'three';
import { LAV_KVALITET, TEST_HURTIG } from '../scene3d.js';
import { efterTrin } from '../grafiktrin.js';
import { ØJE, LAG_GLSL, LAG_LÆS_GLSL, netVertex, lavKerne, skyggeKantGlsl, SKYGGE_GLID_GLSL, SKYGGE_GLID_HOVED } from '../solsystem/landskab-kerne.js';
import { lavGasplanet } from '../solsystem/planet.js';
import { ringTekstur, RING_IND, RING_UD, RING_GLSL } from '../solsystem/ringe.js';
import { MÅNE_KLODE, SÆNK, GUL_RING_GLSL } from './maaneklode.js';
import { detaljeHoved, detaljeFragment, detaljeTrin, detaljeFil, DETALJE_TRIN, DETALJE_VERTEX, DETALJE_VERTEX_HOVED } from './detalje.js';
import { RYG_GLSL } from './isrygge.js';
import { lavBlokke } from './blokke.js';
import { EUROPA, JUPITER, døgnPå, solBredde, solRetning, planetSet, dækket, planetFase, månenAf, planetenAf } from '../data/maaner/staamaaner.js';

export { ØJE };
// Lyset (lineært, før eksponeringen). Eksponeringen tilpasser sig lyset på isen, som et kamera eller øjet (som ved Mars):
// EKSPONERING gælder ved Solen 15° over horisonten (som i Galileos billede). Om natten vænner øjet sig til mørket (op til
// ca. 11 gange), så isen i planetens skær kan ses, og ved middag er den lidt lysere end om morgenen.
const SOLLYS = 3.2;
const EKSPONERING = 0.55;
const AFSTAND_J = 300; // enheder: så langt væk står planeten i tegningen (skaleret, så den har den rigtige vinkelstørrelse)
// Pr. måne: hvor langt nettet går (m), planetens lys på en flade, der vender lige mod den fulde planet (planetens
// geometriske albedo gange (radius / afstanden)², regnet), planetens farve og lysstyrke (kortets farver gange Solens lys,
// ved EKSPONERING), isens lysstyrke (albedo i shaderen) og lyset fra isen omkring.
// Europa: Jupiters albedo ca. 0,54 · (71.492 / 671.100)² ≈ 0,0061. Enceladus: Saturns albedo ca. 0,50 · (60.268 /
// 238.400)² ≈ 0,032, og isen er den mest reflekterende i solsystemet (NASA), så den er lysere end Europas og lyser mere
// op i skyggerne.
// eksSkala: Enceladus' is er lysere end Europas, så øjet (eksponeringen) skruer ned (lidt mere end forholdet 0,6 / 0,82 =
// 0,73, så sneen i sol ikke bliver helt hvid).
// fyld: lyset i skyggerne fra de solbeskinnede skrænter, flager og blokke, man ser fra skyggen (docs/fakta-maaner-lys.md):
// isens Bond-albedo gange den del af udsynet, de fylder (skøn F ≈ 0,15). Enceladus ca. 0,78 · 0,15 ≈ 0,12 (Bond-albedo
// 0,76-0,8: dens skygger er lysere). Europa (Måner · Europas skygger, 17. december 2026): Galileos måling 0,64 (synligt
// lys, som det, øjet ser), F ca. 0,18 i det rodede felt og ca. 13 % mere for lyset, der kastes frem og tilbage mellem
// isfladerne (1 / (1 − 0,64 · 0,18)): ca. 0,13 (før 0,55 · 0,15 ≈ 0,08, og skyggerne var kulsorte). omkring: en skrå
// flade ser isen nedenfor (view factor (1 − cos)/2), så omkring ≈ albedoen / (2 · 0,55) for den del, der er i sol (ca.
// 85 %): Europa 0,64 · 0,85 / 1,1 ≈ 0,5 (før 0,32).
const MÅNE_LYS = {
  europa: { maks: 90000, albedo: 0.538, farve: [1.0, 0.86, 0.68], eks: 2.4, is: 0.6, omkring: 0.5, fyld: 0.13, eksSkala: 1 },
  enceladus: { maks: 60000, albedo: 0.499, farve: [1.0, 0.9, 0.72], eks: 2.4, is: 0.82, omkring: 0.62, fyld: 0.12, eksSkala: 0.62 },
};
// Kanten af landskabets skygger på Europa (i tangens, se skyggeKantGlsl): kanten bliver ca. 0,75° bred i alt (før ca.
// 0,26°, Solen selv er 0,1°), så trappen fra højdekortet (2 m pr. punkt) bliver en blød kant (ca. 5 m bred 100 m fra
// klinten ved 16° sol, en rigtig ca. 0,7 m) i stedet for takker. En snyd for at skjule kortets punkter (Måner · Europas
// skygger, 17. december 2026). Enceladus er uændret.
const KANT_BLØD_EUROPA = 0.006;
// Lyset i skyggerne på Europa (fyldRet og skyggeLoeft i FYLD_GLSL): jævn er det, alle flader får, ret det, der kommer fra
// den solbeskinnede is på den anden side (gange cosinus), og løft hvor meget lysere skyggen tegnes, end den er (snyd).
const SKYGGE_LYS = { jævn: 0.35, ret: 1.1, løft: 1.0 };
const skærAf = (m) => MÅNE_LYS[m.id].albedo * (planetenAf({ måne: m.id }).r / m.afstand) ** 2;
// Isklumperne tæt på (efter mønstret fra Mars' sten): på tablet uden det mindste lag
const KLUMPER_FULD = () => efterTrin(false, true); // (grafiktrinnet, læst når shaderen bygges)

const lysPåIsenMed = (skær) => (solY, solSynlig, fase) => SOLLYS * Math.max(solY, 0) * THREE.MathUtils.smoothstep(solY, -0.01, 0.02) * solSynlig + SOLLYS * skær * fase * 0.12 + 0.004;
// Eksponeringen ud fra Solens højde (solY), hvor meget af Solen der ses, og planetens fase (Europa, hvis måne ikke er
// givet; eksporteret til tests)
export function lavEksponering(m = EUROPA) {
  const lysPåIsen = lysPåIsenMed(skærAf(m));
  const ref = lysPåIsen(Math.sin(THREE.MathUtils.degToRad(15)), 1, 1);
  const e0 = EKSPONERING * MÅNE_LYS[m.id].eksSkala;
  return (solY, solSynlig = 1, fase = 1) => THREE.MathUtils.clamp(e0 * (ref / lysPåIsen(solY, solSynlig, fase)) ** 0.55, 0.3 * MÅNE_LYS[m.id].eksSkala, 6);
}
export const eksponering = lavEksponering(EUROPA);
// Pixel pr. billede, når skyggerne regnes i strimler i trinnet Tablet (Småting · Ryk på tabletten, 12. december 2026).
// Med 128 × 256 (som Mars) gav hver strimmel klynger af ryk på 51-77 ms på Tab A11 (måling 3 i
// docs/maalinger/grafiktrin-2026-12.md), altså ca. 40-60 ms ekstra. En fjerdedel er ca. 10-16 ms. En runde med de grove
// skygger tager så ca. 80 billeder i stedet for 20, men på Tab A11 tog de 20 billeder lige så lang tid (ca. 1,2 s).
export const SKYGGE_STRIMMEL = { tablet: 128 * 64 };
// Strimlen efter grafiktrinnet (null: kernens standard, 512 × 512 på pc). Høj regner dobbelt så mange pixel pr. billede.
export const skyggeStrimmel = () => efterTrin(SKYGGE_STRIMMEL.tablet, null, 1024 * 512);

// ---------- Isens shadere ----------
// Til nettets vertex-shader: Lige når landskabet slås til (uKlodeVaegt 1), ligger det fladt på klodens kugle (SÆNK under
// stedet), og det rejser sig i takt med, at detaljerne kommer. Ellers flyttede kortets fine streger sig ca. en kvart pixel
// i ét billede, for landskabet ligger op til ca. en halv km højere, og kloden ses skråt (rettelsen 24. december 2026).
// (faldet skrives d² / (Rk + √(Rk² - d²)) og ikke Rk - √(…), så 32-bit tal er nøjagtige tæt på stedet)
const klodeVertex = (R) => {
  const Rk = (R - SÆNK * 1000).toFixed(1);
  return /* glsl */ `
  if (uKlodeVaegt > 0.0) {
    float d2 = dot(p.xz, p.xz);
    p.y = mix(p.y, -d2 / (${Rk} + sqrt(max(${Rk} * ${Rk} - d2, 0.0))) - ${(SÆNK * 1000).toFixed(1)} - uH0, uKlodeVaegt);
  }`;
};
// sne: Enceladus (SNE): hvid sne med et strejf af blåt i skyggerne og få, runde klumper i stedet for Europas brune tone og
// kantede isklumper. maks: nettets rækkevidde (m), R: månens radius (m) og kortSkala (klodens kort til isens "rel",
// maaneklode.js): til overgangen til kloden ved kanten. måne: til detaljerne tæt på (js/maaner/detalje.js).
function fragment(sne, solTan, maks, R, kortSkala, måne, blokGlsl = '') {
  const dTrin = detaljeTrin(måne);
  return /* glsl */ `
  ${sne ? '#define SNE' : ''}
  ${detaljeHoved(måne, dTrin)}
  uniform sampler2D tF0, tF1, tF2, tF3;   // isens lysstyrke (grå, 0,5 = lagets middel, uden skyggerne)
  uniform sampler2D tS0, tS1, tS2, tS3;   // skyggekort (afstanden til kanten, i fire kanaler, se SKYGGE_GLID_GLSL)
  uniform sampler2D tA0, tA1, tA2, tA3;   // hvor meget af himlen der ses (ambient occlusion)
  ${SKYGGE_GLID_GLSL}
  uniform float uAO, uSkygger;
  uniform vec3 uSol;                       // mod Solen (verden: øst, op, syd)
  uniform float uSolLys;                   // sollyset på en flade vinkelret på Solen (0, når Solen er bag planeten)
  uniform vec4 uJup;                       // mod planetens midte (xyz) og planetens lys på en flade vinkelret på den (w)
  uniform vec3 uJupFarve;
  uniform float uNaer;                     // 1: isklumper og rimfrost tæt på (0 kun til målinger)
  uniform float uIs, uOmkring, uFyld;      // isens lysstyrke og lyset fra isen omkring (pr. måne)
  uniform vec2 uSted;                      // stedet (m, i lagenes retninger)
  ${FYLD_GLSL}
  uniform vec3 uKam;                       // kameraet (m fra stedet: øst, op, syd), fra landskab-kerne.js
  uniform sampler2D tKlode;                // klodens kort (maaneklode.js) og om det er hentet, og hentet i farver
  uniform float uKlodeKort, uKlodeSrgb;
  uniform mat3 uTilMaane;                  // fra stedets retninger (øst, op, syd) til månens (som klodens kort)
  uniform float uKlodeVaegt;               // 1: hele landskabet ser ud som kloden (lige når det slås til under flyvningen)
  ${GUL_RING_GLSL}
  varying vec2 vEN;
  varying vec3 vRel;
  varying vec3 vN;
  ${LAG_GLSL}
  ${LAG_LÆS_GLSL}
  ${skyggeKantGlsl(Number(solTan), sne ? 0 : KANT_BLØD_EUROPA)}
  ${detaljeFragment(dTrin)}
  ${blokGlsl}
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float stoej(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  vec4 hash4(vec2 p) {
    return fract(sin(vec4(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)), dot(p, vec2(97.3, 53.1)))) * 43758.5453);
  }
  ${sne ? '' : RYG_GLSL}
  // Celler (Voronoi): afstanden til det nærmeste og det næstnærmeste punkt og cellens nummer (Europa tæt på: krystaller
  // og revner i isen)
  vec4 celle(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    float d1 = 8.0, d2 = 8.0;
    vec2 id = i;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      vec2 r = g + hash4(i + g).xy - f;
      float d = dot(r, r);
      if (d < d1) { d2 = d1; d1 = d; id = i + g; } else if (d < d2) d2 = d;
    }
    return vec4(sqrt(d1), sqrt(d2), id);
  }
  // En klumps omrids (som stenene på Mars): et uregelmæssigt ottekantet felt. Giver afstanden (1 ved kanten for r = 1) og
  // retningen ud gennem den side, der danner kanten (så klumpen får facetter).
  vec3 kant(vec2 v, vec4 b) {
    vec4 wp = 0.75 + 0.6 * fract(b * 7.31 + b.yzwx * 3.7);
    vec4 wm = 0.75 + 0.6 * fract(b * 5.17 + b.wxyz * 2.3);
    float w = v.x > 0.0 ? wp.x : wm.x;
    vec3 m = vec3(abs(v.x) * w, sign(v.x) * w, 0.0);
    w = v.y > 0.0 ? wp.y : wm.y;
    float s = abs(v.y) * w;
    if (s > m.x) m = vec3(s, 0.0, sign(v.y) * w);
    float e = dot(v, vec2(0.7071, 0.7071));
    w = e > 0.0 ? wp.z : wm.z;
    if (abs(e) * w > m.x) m = vec3(abs(e) * w, sign(e) * w * vec2(0.7071, 0.7071));
    e = dot(v, vec2(0.7071, -0.7071));
    w = e > 0.0 ? wp.w : wm.w;
    if (abs(e) * w > m.x) m = vec3(abs(e) * w, sign(e) * w * vec2(0.7071, -0.7071));
    return m;
  }
  void main() {
    vec2 en = vEN;
    float fod = max(length(fwidth(en)), 0.002); // m pr. skærmpixel
    vec2 u0 = lagUV(bH0, en), u1 = lagUV(bH1, en), u2 = lagUV(bH2, en), u3 = lagUV(bH3, en);
    vec3 w = vec3(kantV(u0), kantV(u1), kantV(u2));
    vec3 n = normalize(vN);
    float rel = 2.0 * lagLaes(tF0, tF1, tF2, tF3, u0, u1, u2, u3, w);
    // Ud mod nettets kant glider landskabet over i kloden (maaneklode.js): isens lysstyrke fra klodens kort (med
    // Cassinis og Galileos skygger i billedet), og længere nede ingen højder i lyset, skygger eller AO, ligesom kloden.
    // Under flyvningen ned står kameraet op til ca. 65 km fra stedet, og så ses kanten (Måner, 10. december 2026:
    // ellers en skarp bue mellem landskab og klode).
    float tilKlode = smoothstep(${(0.6 * maks).toFixed(1)}, ${(0.97 * maks).toFixed(1)}, length(vRel.xz));
    // Højt oppe ser hele landskabet ud som kloden og får sine detaljer gradvist (rettelsen 12. december 2026: Enceladus'
    // kredsløb ligger under grænsen, hvor landskabet slås til, så det sprang frem, når flyvningen startede)
    tilKlode = max(tilKlode, uKlodeVaegt);
    // Lodret op på kloden lige under punktet (også retningen fra månens midte)
    vec3 nKlode = vec3(vRel.x, sqrt(max(${(R * R).toExponential(6)} - dot(vRel.xz, vRel.xz), 0.0)), vRel.z) / ${R.toFixed(1)};
    if (tilKlode > 0.0 && uKlodeKort > 0.5) {
      vec3 p = uTilMaane * nKlode;
      float ku1 = 0.5 + atan(p.y, p.x) / 6.2831853;
      float ku2 = fract(ku1 + 0.5) - 0.5;
      float ku = fwidth(ku1) < fwidth(ku2) + 1e-6 ? ku1 : ku2;
      float g = texture2D(tKlode, vec2(ku, 0.5 + asin(clamp(p.z, -1.0, 1.0)) / 3.14159265)).r;
      if (uKlodeSrgb > 0.5) g = g <= 0.0031308 ? g * 12.92 : 1.055 * pow(g, 1.0 / 2.4) - 0.055;
      rel = mix(rel, ${kortSkala.toFixed(3)} * g, tilKlode);
    }
    #ifdef DETALJE
    // Detaljerne tæt på (js/maaner/detalje.js, Jorden tæt på, 11. december 2026): hældningen, krogene og skyggerne i det
    // små fra flisen i to størrelser (ikke ude ved kloden). Erstatter det, der før var tegnet med støj helt tæt på.
    detaljer(en, fod, length(uKam - vRel), uSol, (1.0 - tilKlode) * uNaer);
    #endif
    // Isklumper tæt på (tegnet, billederne ser kun ting over ca. 20 m): to lag af celler med højst én klump hver, store
    // (1,4 m celler) og små (0,45 m). Europa: kantede og lyse, flest i det mørke, rodede felt mellem flagerne. Enceladus:
    // få og runde (sneen dækker dem). Skyggen falder væk fra Solen og kan kun komme fra cellen og de tre naboer mod Solen
    // (som stenene på Mars).
    float klAlb = 1.0, klSk = 1.0, klBlaa = 0.0;
    vec2 klN = vec2(0.0);
    float naer = 1.0 - smoothstep(0.015, 0.1, fod);
    // (Med detaljerne tæt på tegnes klumperne ikke her: i Normal og Høj er de blokke i 3D (js/maaner/blokke.js), og i
    // Tablet erstatter flisen dem, så Tablet ikke bliver tungere, målt 11. december 2026)
    #ifndef DETALJE
    if (uNaer > 0.5 && fod < 0.2) {
      #ifdef SNE
      float felt = 0.0;
      float klynge = smoothstep(0.45, 0.95, stoej(en * 0.06) * 0.7 + stoej(en * 0.23 + 4.0) * 0.3) * 0.5;
      #else
      float felt = smoothstep(1.25, 0.7, rel); // det mørke felt
      float klynge = smoothstep(0.25, 0.85, stoej(en * 0.06) * 0.7 + stoej(en * 0.23 + 4.0) * 0.3 + felt * 0.35);
      #endif
      vec2 solV = vec2(uSol.x, -uSol.z);
      float cotSol = length(solV) / max(uSol.y, 0.06);
      vec2 vaek = -solV / max(length(solV), 1e-4);
      vec2 mot = vec2(solV.x >= 0.0 ? 1.0 : -1.0, solV.y >= 0.0 ? 1.0 : -1.0);
      float klH = 0.0, skygge = 0.0;
      for (int lag = 0; lag < ${KLUMPER_FULD() ? 2 : 1}; lag++) {
        float str = lag == 0 ? 1.4 : 0.45;
        float vis = 1.0 - smoothstep(0.05, 0.14, fod / str);
        if (vis <= 0.0) continue;
        vec2 q = en / str + float(lag) * 23.7;
        vec2 ci = floor(q);
        for (int k = 0; k < 4; k++) {
          vec2 c = ci + (k == 1 ? vec2(mot.x, 0.0) : k == 2 ? vec2(0.0, mot.y) : k == 3 ? mot : vec2(0.0));
          vec4 a = hash4(c);
          if (a.z > mix(0.01, lag == 0 ? 0.22 : 0.4, klynge)) continue;
          vec4 b = fract(a.wxyz * 7.31 + a.yzwx * 3.17);
          vec2 p = c + 0.3 + 0.4 * a.xy;
          if (length(p * str - uSted) < 1.5) continue; // ingen klump, hvor man står
          float r = 0.08 + 0.22 * b.x * b.x;
          vec2 d = q - p;
          float hM = r * str * (0.35 + 0.4 * a.w); // højden (m): flade, kantede klumper
          if (k == 0) {
            vec2 rv = normalize(b.zw - 0.5 + 1e-3);
            mat2 Rm = mat2(rv.x, -rv.y, rv.y, rv.x);
            vec3 m = kant(Rm * d, b);
            #ifdef SNE
            m = vec3(length(d), d / max(length(d), 1e-4)); // runde (sneen har udglattet dem)
            #endif
            float t = 1.0 - m.x / r;
            if (t > 0.0 && t * hM > klH) {
              #ifdef SNE
              float k2 = sqrt(t); // rund top
              #else
              float k2 = pow(t, 0.35); // flad top, stejle sider
              #endif
              klH = max(k2 * hM, 1e-4);
              vec2 g = (m.yz * Rm) * (0.35 * pow(max(t, 0.04), -0.65)) * hM / (r * str);
              #ifdef SNE
              g = m.yz * (0.5 * pow(max(t, 0.04), -0.5)) * hM / (r * str);
              #endif
              klN = clamp(g, -3.0, 3.0) * vis;
              #ifdef SNE
              klAlb = mix(1.0, 0.95 + 0.15 * a.w, vis); // lidt lysere eller mørkere end isen omkring
              klBlaa = vis * 0.25;
              #else
              klAlb = mix(1.0, 1.06 + 0.12 * a.w, vis); // isklumper: lyse og blålige med glans (ikke grå sten)
              klBlaa = vis * 0.6;
              #endif
            }
          }
          float L = min(hM * cotSol / str, 1.0);
          float sa = clamp(dot(d, vaek) / max(L, 1e-4), 0.0, 1.0);
          float ds = length(d - vaek * L * sa) / (r * (0.95 - 0.35 * sa));
          skygge = max(skygge, vis * (1.0 - smoothstep(0.85, 1.05, ds)));
        }
      }
      if (klH <= 0.0) klSk = 1.0 - 0.95 * skygge * smoothstep(0.0, 0.06, uSol.y);
      n = normalize(n + vec3(klN.x, 0.0, -klN.y));
    }
    #endif
    // Mellemskalaen (L2, landingen fra 1,2 km): Lagenes billeder er 8-64 m pr. punkt og ser bløde ud fra ca. 50 m til
    // 2 km væk. Her tegnes svag uro i isen i to størrelser (ca. 25 og 8 m, drejet i forhold til hinanden og tegnet som
    // klumperne), hver kun så længe den er større end ca. 4 skærmpixel (ellers flimrer den). Mest i det mørke, rodede felt.
    float m1 = 1.0 - smoothstep(4.0, 7.0, fod), m2 = 1.0 - smoothstep(1.4, 2.4, fod);
    vec2 q1 = mat2(0.8, -0.6, 0.6, 0.8) * en * 0.04, q2 = mat2(0.36, 0.93, -0.93, 0.36) * en * 0.125;
    #ifdef SNE
    float mellem = (1.0 - naer) * (0.5 + 0.5 * smoothstep(1.3, 0.8, rel));
    if (m1 > 0.0 && mellem > 0.0) {
      float d = (stoej(q1) * 0.65 + stoej(q1 * 2.03 + 5.0) * 0.35 - 0.5) * m1 + (stoej(q2 + 7.0) - 0.5) * 0.5 * m2;
      rel *= 1.0 + 0.12 * mellem * d; // sneen er jævnere
      vec2 hd = vec2(stoej(q1 + 1.7) - 0.5, stoej(q1 + 9.3) - 0.5) * m1;
      n = normalize(n + 0.18 * mellem * vec3(hd.x, 0.0, hd.y));
    }
    #else
    // Europa: lange, næsten lige rygge og revner, der krydser hinanden (js/maaner/isrygge.js), to størrelser i hver to
    // retninger. De yngste ligger øverst og skærer de andre over. Flest på flagerne, i det mørke felt imellem er isen
    // brudt op og mest klumpet (uroen).
    vec2 ryG = vec2(0.0);
    float mellem = 1.0 - naer;
    vec2 enX = dFdx(en), enY = dFdy(en);
    if (mellem > 0.0 && fod < 40.0) {
      float flage = smoothstep(0.75, 1.05, rel);
      float d = ((stoej(q1) * 0.65 + stoej(q1 * 2.03 + 5.0) * 0.35 - 0.5) * m1 + (stoej(q2 + 7.0) - 0.5) * 0.5 * m2) * mix(1.0, 0.5, flage);
      vec4 r = ryg(en, enX, enY, vec2(0.940, 0.342), 9.0, 1.0) * 0.7;
      vec4 r2 = ryg(en, enX, enY, vec2(-0.342, 0.940), 11.0, 2.0) * 0.7;
      r = r * (1.0 - r2.w) + r2;
      r2 = ryg(en, enX, enY, vec2(0.616, -0.788), 34.0, 3.0);
      r = r * (1.0 - r2.w) + r2;
      r2 = ryg(en, enX, enY, vec2(0.799, 0.602), 42.0, 4.0);
      r = r * (1.0 - r2.w) + r2;
      r *= mellem * mix(0.45, 1.0, flage);
      rel *= 1.0 + 0.3 * mellem * d + 0.13 * r.z;
      ryG = r.xy * 0.3;
    }
    #endif
    float mellemSkarp = 1.0;
    #ifdef DETALJE
    #ifdef SNE
    n = normalize(n + vec3(-dG.x, 0.0, dG.y));
    #else
    // Europa (Måner · Europas skygger, 17. december 2026): Jo lavere Solen står på fladen, jo mere ændrer en lille hældning
    // lyset (forholdet vokser med cot af Solens højde), så ved lav sol blev de tegnede sprækker et tæt net af sorte og
    // hvide striber. Hældningen og skyggerne i det små skrues ned, så kontrasten er nogenlunde som ved middag:
    // dRo = 1,6 · tan(Solens højde over fladen), mellem 0,35 og 1 (1 fra ca. 32°, 0,43 ved 15°). Flisen er tegnet af os.
    float iGrov = dot(normalize(vN), uSol);
    float dRo = clamp(1.6 * max(iGrov, 0.0) / sqrt(max(1.0 - iGrov * iGrov, 1e-3)), 0.35, 1.0);
    // (to normaler: nF til lyset i skyggen, som er blødt, så sprækkerne tegnes ens, uanset hvor lavt Solen står, og n til
    // Solen. Med 0,65 til begge blev skråningen plettet kl. 16 og fik hvide prikker ved skyggegrænsen kl. 17)
    dG += ryG; // (ryggene på mellemafstand får lys som flisen)
    vec3 nF = normalize(n + vec3(-dG.x, 0.0, dG.y) * 0.65);
    n = normalize(n + vec3(-dG.x, 0.0, dG.y) * dRo);
    #endif
    #ifdef SNE
    // Sneen: lidt mørkere i krogene og lysere på bulerne
    rel *= mix(1.0, 0.9 + 0.1 * dAO, dW) * (1.0 + 0.04 * dB);
    #else
    // Isen: rim på toppene (lysere), revnerne og krogene mørkere og blålige (dybt i revnerne)
    float taet = dW;
    float revne = (1.0 - smoothstep(0.3, 0.7, dAO)) * dW;
    rel *= mix(1.0, 0.88 + 0.12 * dAO, dW) * (1.0 + 0.12 * smoothstep(0.1, 0.8, dB) * dW);
    #endif
    #else
    // Rimfrost og korn: fin uro i lysstyrken og hældningen helt tæt på
    float korn = stoej(en * 37.0) * 0.6 + stoej(en * 121.0) * 0.4;
    #ifdef SNE
    rel *= mix(1.0, 0.93 + 0.14 * korn, naer);
    n = normalize(n + naer * 0.1 * vec3(korn - 0.5, 0.0, stoej(en * 37.0 + 5.0) - 0.5));
    #else
    // Europa helt tæt på (jeres fund 7. december 2026: "blød beige sand i klumper, ikke is"): isen er krystaller med
    // flade facetter (celler på ca. 0,5 m, hver vippet lidt, så lyset skifter skarpt fra krystal til krystal), tynde revner
    // (kanterne af celler på ca. 2,5 m, kun nogle af dem), rim på toppene og glimt. Farven er hvid is med et strejf af blå
    // og pletter af brunligt salt, mest i det mørke, rodede felt. Det er tegnet: Ingen har set Europas is tættere på end
    // ca. 6 m pr. punkt (Galileo).
    n = normalize(n + vec3(-ryG.x, 0.0, ryG.y));
    float taet = 1.0 - smoothstep(0.02, 0.2, fod);
    float revne = 0.0, facetLys = 1.0, rim = 0.0;
    if (uNaer > 0.5 && fod < 0.6) {
      // Skarpe rygge og kanter (ca. 4 m og 1,3 m): hældningen af en "kam"-støj (1 - |2s - 1|), så toppene er spidse og
      // lyset skifter skarpt over dem, i stedet for bløde klitter
      float e4 = 0.35;
      vec2 qa = mat2(0.8, -0.6, 0.6, 0.8) * en / 4.0, qb = mat2(0.36, 0.93, -0.93, 0.36) * en / 1.3;
      #define KAM(q) (1.0 - abs(2.0 * stoej(q) - 1.0))
      // (kun på mellemafstand: helt tæt på er en rygge større end billedet og gav en mørk rende)
      float va = smoothstep(0.006, 0.03, fod) * (1.0 - smoothstep(0.25, 0.6, fod));
      float vb = smoothstep(0.002, 0.01, fod) * (1.0 - smoothstep(0.08, 0.2, fod));
      float ha = KAM(qa), hb = KAM(qb + 5.0);
      vec2 ga = vec2(KAM(qa + vec2(e4 / 4.0, 0.0)) - ha, KAM(qa + vec2(0.0, e4 / 4.0)) - ha) / e4;
      vec2 gb = vec2(KAM(qb + 5.0 + vec2(e4 / 1.3, 0.0)) - hb, KAM(qb + 5.0 + vec2(0.0, e4 / 1.3)) - hb) / e4;
      vec2 gk = ga * va * 1.1 + gb * vb * 0.6;
      n = normalize(n + vec3(-gk.x, 0.0, gk.y) * mellemSkarp);
      rel *= 1.0 + 0.1 * (ha * va + hb * vb - 0.6);
      if (taet > 0.0) {
        // Krystaller: små celler (ca. 12 cm), kun som lidt forskellig lysstyrke (vippede flader lignede fliser)
        vec4 c1 = celle(en / 0.12);
        vec4 h1 = hash4(c1.zw + 3.1);
        float v1 = 1.0 - smoothstep(0.008, 0.02, fod);
        facetLys = mix(1.0, 1.02 + 0.08 * h1.z, v1); // (is tæt på er lidt lysere end gennemsnittet i billederne)
        // Revnerne: kanten af celler på ca. 3 m (takket med lidt støj), kun nogle af dem, ca. 1 cm brede
        vec2 ew = en + (vec2(stoej(en * 2.1), stoej(en * 2.1 + 9.0)) - 0.5) * 0.5;
        vec4 c2 = celle(ew / 3.0 + 11.0);
        float kantM = (c2.y - c2.x) * 0.5 * 3.0;
        float vis2 = (1.0 - smoothstep(0.008, 0.03, fod)) * step(0.55, hash4(c2.zw).w);
        revne = vis2 * (1.0 - smoothstep(0.006, 0.006 + 1.2 * fod, kantM));
        // Rim: lyse korn på toppene af krystallerne
        rim = v1 * smoothstep(0.62, 0.95, korn) * (0.6 + 0.4 * (1.0 - smoothstep(0.0, 0.1, c1.x - 0.25)));
      }
    }
    rel *= mix(1.0, (0.93 + 0.14 * korn) * facetLys, naer);
    rel *= 1.0 + 0.25 * rim;
    rel *= 1.0 - 0.45 * revne;
    n = normalize(n + naer * 0.06 * vec3(korn - 0.5, 0.0, stoej(en * 37.0 + 5.0) - 0.5));
    #endif
    #endif
    #ifdef SNE
    // Farven: hvid sne, lidt blålig, hvor isen er grovere og mørkere (i revnen og i det, der ligger i skygge)
    float A = clamp(uIs * rel, 0.1, 0.97) * klAlb;
    vec3 tone = mix(vec3(0.84, 0.9, 0.98), vec3(0.97, 0.98, 1.0), smoothstep(0.8, 1.1, rel));
    #else
    // Farven: lys is er hvid med et strejf af blå, det mørke felt er brunligt (efter Galileos billeder i naturlige farver)
    float A = clamp(uIs * rel, 0.1, 0.92) * klAlb;
    vec3 tone = mix(vec3(0.80, 0.64, 0.49), vec3(0.95, 0.96, 1.0), smoothstep(0.6, 1.25, rel));
    // Tæt på: is med pletter af salt i stedet for en jævn beige tone (langt væk er farven den samme som kloden)
    // Flagerne (lyse) er hvid is med et strejf af blå, feltet imellem (mørkt) er brunt af salt, og der er pletter af salt
    // på flagerne. Fra ca. 1 km og ud er farven den samme som kloden (maaneklode.js), så man ikke ser, hvor de mødes.
    float saltPlet = smoothstep(0.55, 0.85, stoej(en * 0.12) * 0.6 + stoej(en * 0.5 + 3.0) * 0.4);
    vec3 isTone = mix(vec3(0.85, 0.8, 0.75), vec3(0.92, 0.95, 1.0), smoothstep(0.72, 0.98, rel));
    isTone = mix(isTone, vec3(0.8, 0.66, 0.55), saltPlet * 0.6);
    isTone = mix(isTone, vec3(0.62, 0.72, 0.84), revne * 0.6); // dybt i revnerne er isen blålig
    tone = mix(tone, isTone, (1.0 - smoothstep(0.4, 2.0, fod)) * 0.9);
    #endif
    tone = mix(tone, vec3(0.9, 0.95, 1.0), klBlaa);
    vec3 c = A * tone;
    // Skygger fra landskabet og klumperne, og hvor meget af himlen og den lyse is omkring der ses
    // (uSkygger er 0 eller 1: med 0 springes opslagene over, så kontakten "Skygger" i måleren måler det, de koster)
    float sk = (uSkygger > 0.0 ? mix(1.0, skyggeAf(skyggeLaes(u0, u1, u2, u3, w)), uSkygger) : 1.0) * klSk;
    float ao = uAO > 0.0 ? lagLaes(tA0, tA1, tA2, tA3, u0, u1, u2, u3, w) : 1.0;
    ao = mix(1.0, ao * ao, uAO);
    #ifdef DETALJE
    // (skyggerne i det små får lys fra den solbeskinnede is lige ved siden af: ca. 40 %, og på Europa mindre ved lav sol, dRo)
    #ifdef SNE
    sk *= mix(0.42, 1.0, dSk);
    #else
    sk *= mix(1.0 - 0.58 * dRo, 1.0, dSk);
    #endif
    ao *= mix(1.0, dAO, 0.5);
    #endif
    #ifdef BLOKKE
    sk *= blokSkygge(vRel, 0.01); // (blokkenes skygger på isen, 1 cm bias)
    #endif
    n = normalize(mix(n, nKlode, tilKlode));
    sk = mix(sk, 1.0, tilKlode);
    ao = mix(ao, 1.0, tilKlode);
    // Lyset: Solen (is uden luft spreder som Lambert og Lommel-Seeliger), planetens skær og lyset fra isen omkring (den
    // solbeskinnede jord lyser op på skrænter, der vender væk fra Solen)
    float i = max(dot(n, uSol), 0.0);
    #ifndef SNE
    // (Europa: sprækkernes sider får mellem 0,45 og 2,5 gange så meget sol som selve skråningen. Ellers lyste kanterne op
    // som et net af hvide streger, hvor skråningen lige akkurat vender væk fra Solen, kl. 16-17, og siderne væk fra Solen
    // stod som sorte streger ved lav sol, kl. 7)
    float iS = max(iGrov, 0.0);
    i = mix(clamp(i, 0.45 * iS, 2.5 * iS), i, tilKlode);
    #endif
    vec3 V = normalize(uKam - vRel); // (mod kameraet, også når det er højt oppe eller flyttet, L2)
    float ev = max(dot(n, V), 0.0);
    float lys = mix(i, 2.0 * i / (i + ev + 0.05), 0.3);
    // (lodret er nKlode: 60 km fra stedet hælder jorden 2-14°, og så står Solen et andet sted på himlen)
    float jord = uSolLys * max(dot(nKlode, uSol), 0.0) * 0.55; // den solbeskinnede is
    // (fyldlyset med √ao: krogene skjuler lidt af det, men ikke så meget som himlen, for bakken ved siden af er selv lys)
    // (langt væk og lige når landskabet slås til, som kloden: 0,11 · vandret is i maaneklode.js, ellers et spring)
    float fyld = mix(fyldLys(dot(nKlode, uSol)) * sqrt(ao), jord * 0.2, tilKlode);
    #ifndef SNE
    fyld *= mix(fyldRet(nF) * skyggeLoeft(lys * sk), 1.0, tilKlode);
    #endif
    float omkring = jord * uOmkring * (1.0 - dot(n, nKlode)) * ao + fyld;
    float jup = uJup.w * max(dot(n, uJup.xyz) + 0.08, 0.0) / 1.08 * mix(0.6, 1.0, ao);
    vec3 ud = c * (uSolLys * lys * sk + omkring + uJupFarve * jup);
    #ifndef SNE
    // Glans: isen og isklumperne spejler Solen lidt (blødt), så de ser glatte og hårde ud tæt på
    float glans = pow(max(dot(reflect(-uSol, n), V), 0.0), 36.0) * (taet * 0.1 + klBlaa * 0.35);
    ud += vec3(1.0, 0.99, 0.97) * uSolLys * sk * glans * step(0.0, uSol.y);
    #endif
    #ifdef SNE
    // Det, der ligger i skygge på sne, er blåligt (lyset fra den lyse is omkring)
    ud *= mix(vec3(0.86, 0.93, 1.06), vec3(1.0), max(smoothstep(0.1, 0.6, sk * max(i, 0.0) * 2.0), tilKlode)); // (ikke på kloden)
    #endif
    // Glimt i rimfrosten: små krystaller, der spejler Solen (kun helt tæt på, hvor de er store nok på skærmen)
    if (naer > 0.0 && sk > 0.5) {
      vec2 g = en * 22.0;
      vec2 gi = floor(g);
      vec4 h = hash4(gi + 7.0);
      #ifdef SNE
      if (h.x > 0.965) {
      #else
      if (h.x > 0.94) {
      #endif
        vec3 nf = normalize(vec3(h.y - 0.5, 1.2, h.z - 0.5));
        float sp = pow(max(dot(reflect(-uSol, nf), V), 0.0), 900.0);
        float pr = 1.0 - smoothstep(0.08, 0.2, length(fract(g) - 0.5 - (h.yz - 0.5) * 0.4));
        ud += vec3(1.0, 0.98, 0.95) * uSolLys * sp * pr * naer * sk * 6.0 * (1.0 - smoothstep(0.004, 0.012, fod));
      }
    }
    // Den gule ring fra kredsløb, mens den toner ud i begyndelsen af flyvningen (samme cirkel som på kloden under landskabet)
    if (uRingA > 0.0) ud = medRing(ud, asin(min(length(vRel.xz) / ${(R - SÆNK * 1000).toFixed(1)}, 1.0)));
    gl_FragColor = vec4(ud, 1.0);
  }`;
}

// Fyldlyset i skyggerne (docs/fakta-maaner-lys.md): lyset fra de solbeskinnede skrænter, flager og blokke, man ser fra
// en skygge (sollyset · uFyld · √sin(Solens højde)). Skrænterne mod Solen får mere lys end vandret is (ved 9° ca. 3,5
// gange), men jo lavere Solen står, jo mere af landskabet ligger i skygge: √ er et enkelt skøn over de to tilsammen. Før
// fulgte det vandret is (sin), og så blev skyggerne næsten sorte ved lav sol. Tænder blødt, når Solen står op.
const FYLD_GLSL = /* glsl */ `
  float fyldLys(float solH) {
    return uSolLys * uFyld * sqrt(max(solH, 0.0)) * smoothstep(-0.01, 0.02, solH);
  }
  #ifndef SNE
  // Europa (Måner · Europas skygger, sidste forsøg, 21. december 2026): Lyset i en skygge kommer ikke fra alle sider. Det,
  // der skygger, står mod Solen, og den solbeskinnede is, man ser fra skyggen, ligger på den modsatte side. En flade, der
  // hælder væk fra Solen, får derfor mest, og en, der hælder mod Solen, mindst (retningen er vandret væk fra Solen og ca.
  // 22° op). Før fik alle flader det samme, så skyggen var én flad farve uden form og lignede et hul. En vandret flade får
  // ca. 0,9 gange fyldLys, så styrken er den samme som før.
  uniform vec3 uFraSol; // retningen gange ret (regnes én gang pr. billede i opdaterHimmel)
  float fyldRet(vec3 n) {
    return max(dot(n, uFraSol) + ${(SKYGGE_LYS.jævn + 0.15 * SKYGGE_LYS.ret).toFixed(3)}, ${SKYGGE_LYS.jævn.toFixed(2)});
  }
  // Snyd ("Ærligt talt"): skyggerne løftes, som når øjet vænner sig til det mørke, kun hvor Solen ikke når hen (sollys:
  // lyset fra Solen på fladen, 0-1), så isen i sol er uændret (kl. 10 ser ud som før).
  float skyggeLoeft(float sollys) { return 1.0 + ${SKYGGE_LYS.løft.toFixed(2)} * clamp(1.0 - 3.0 * sollys, 0.0, 1.0); }
  #endif`;

// Blokkene tæt på (js/maaner/blokke.js): det, deres shader skal bruge af landskabets, og lyset på dem (som på isen:
// Solen med landskabets skygge i lag 0 og blokkenes egen, planetens skær, lyset fra isen omkring og lidt glans)
const blokHoved = (sne, solTan) => /* glsl */ `
  ${sne ? '#define SNE' : ''}
  ${LAG_GLSL}
  ${skyggeKantGlsl(Number(solTan), sne ? 0 : KANT_BLØD_EUROPA)}
  uniform sampler2D tS0, tA0;
  ${SKYGGE_GLID_HOVED}
  uniform float uAO, uSkygger;
  uniform vec3 uSol;
  uniform float uSolLys;
  uniform vec4 uJup;
  uniform vec3 uJupFarve;
  uniform float uIs, uOmkring, uFyld;
  uniform vec2 uSted;
  ${FYLD_GLSL}`;
const BLOK_LYS = /* glsl */ `
  vec3 blokLys(vec3 n, vec3 rel, vec3 V, float sk, vec3 farve) {
    vec2 u0 = lagUV(bH0, uSted + vec2(rel.x, -rel.z));
    float skJ = uSkygger > 0.0 ? mix(1.0, skyggeAf(dot(texture2D(tS0, u0), uSkV[0]) + uSkS.x), uSkygger) : 1.0;
    float skL = skJ * sk;
    float ao = uAO > 0.0 ? texture2D(tA0, u0).r : 1.0;
    ao = mix(1.0, ao * ao, uAO) * (0.75 + 0.25 * max(n.y, 0.0));
    float i = max(dot(n, uSol), 0.0);
    float ev = max(dot(n, V), 0.0);
    float lys = mix(i, 2.0 * i / (i + ev + 0.05), 0.3);
    float jord = uSolLys * max(uSol.y, 0.0) * 0.55;
    // (en side af en blok ser halvt ned på den solbeskinnede is: mere lys fra isen omkring end en flade på jorden)
    // (står blokken selv i en bakkes skygge, ligger det meste omkring den også i skygge: mindre lys fra isen, ellers lyste
    // blokkene gråt i den mørke skygge, Måner · Sten og blokke)
    // (fyldlyset fra de lyse skrænter langt væk: en lodret side ser dem lige så godt som jorden, så kun √ao, ellers stod
    // blokkene i skygge som sorte huller, Måner · Fyldlyset)
    float fyld = fyldLys(uSol.y) * sqrt(ao);
    #ifndef SNE
    // (blokkene står frit og ser is hele vejen rundt, så retningen betyder mindre her. Skyggesiden af en blok i sol løftes
    // mindre end en blok, der selv står i skygge: Ellers blev den næsten lige så lys som solsiden og mistede sin form)
    fyld *= mix(0.9, fyldRet(n), 0.5) * mix(1.0, skyggeLoeft(lys * skL), mix(1.0, 0.65, skL));
    #endif
    float omkring = jord * uOmkring * (1.0 - n.y) * ao * mix(0.45, 1.0, skJ) + fyld;
    float jup = uJup.w * max(dot(n, uJup.xyz) + 0.08, 0.0) / 1.08 * mix(0.6, 1.0, ao);
    vec3 ud = clamp(uIs, 0.1, 0.92) * farve * (uSolLys * lys * skL + omkring + uJupFarve * jup);
    #ifdef SNE
    ud *= mix(vec3(0.86, 0.93, 1.06), vec3(1.0), smoothstep(0.1, 0.6, skL * i * 2.0));
    #else
    // Glans: isen spejler Solen lidt, så blokkene ser hårde og glatte ud
    ud += vec3(1.0, 0.99, 0.97) * uSolLys * skL * pow(max(dot(reflect(-uSol, n), V), 0.0), 40.0) * 0.3 * step(0.0, uSol.y);
    #endif
    return ud;
  }`;

// Himlen uden luft: en kuppel om kameraet, sort, med Solen som en lille, hvid prik og et skær, som et kamera ser det. Den
// lægges over stjernerne (scene3d.js) og gør dem svagere, når Solen er oppe (øjet vænner sig til den lyse is).
const HIMMEL_VERTEX = /* glsl */ `
  varying vec3 vRet;
  void main() {
    vRet = position;
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  }`;
const himmelFragment = (solRadius) => /* glsl */ `
  uniform vec3 uSol;
  uniform float uSolSynlig;   // 1 - den del af Solen, planeten dækker
  uniform float uMoerk;       // hvor meget stjernerne dæmpes (0 om natten)
  varying vec3 vRet;
  void main() {
    vec3 v = normalize(vRet);
    float vinkel = acos(clamp(dot(v, uSol), -1.0, 1.0));
    float bred = max(fwidth(vinkel), 1e-6);
    float r = max(${solRadius.toFixed(6)}, bred * 1.2); // mindst ca. 2 pixel bred
    float skive = 1.0 - smoothstep(r - bred, r + bred, vinkel);
    vec3 solFarve = vec3(1.0, 0.98, 0.95);
    vec3 c = solFarve * (skive * 30.0 + 0.9 * exp(-vinkel * 160.0) + 0.05 * exp(-vinkel * 20.0)) * uSolSynlig;
    gl_FragColor = vec4(c, max(uMoerk, skive * uSolSynlig));
  }`;

// Saturns ringe set fra Enceladus (L3): Enceladus kredser i ringenes plan, og man står ca. 241 km syd for det (ved 73° S),
// så ringene ses ca. 0,06° fra kanten: en ellipse, der kun er ca. 2 pixel høj. Den tegnes på en smal flade om planetens
// midte, der vender mod kameraet, og hver pixel regner selv, hvor strålen rammer ringenes plan (radius og τ fra
// ringe.js), om Saturn står foran, og om punktet ligger i Saturns skygge. Pixlens dækning regnes ud fra, hvor meget
// radius ændrer sig over pixlen (fwidth), så stregen er glat. Set fra kanten og fra den belyste side ser alle ringe med
// τ over ca. 0,02 lige lyse ud (lyset spredes én gang), og lysstyrken følger fasen (store isklumper kaster mest lys
// tilbage mod Solen).
const RINGSTREG_VERTEX = /* glsl */ `
  varying vec3 vVerden;
  void main() {
    vec4 v = modelMatrix * vec4(position, 1.0);
    vVerden = v.xyz;
    gl_Position = projectionMatrix * viewMatrix * v;
  }`;
const RINGSTREG_FRAGMENT = /* glsl */ `
  ${RING_GLSL}
  uniform vec3 uMidt, uAkse, uSol;
  uniform float uSkala;      // verdens enheder pr. planetradius
  uniform float uFlad;       // polradius / ækvatorradius
  uniform float uLys;
  uniform vec2 uKant;        // ringenes indre og ydre kant, der kan ses (planetradier)
  varying vec3 vVerden;
  // Den del af [a, b] (i dn), som pixlens interval [p0, p1] dækker
  float overlap(float a, float b, float p0, float p1) { return max(0.0, min(max(a, b), p1) - max(min(a, b), p0)); }
  void main() {
    // Alt i planetradier med planetens midte i 0. dn: hvor meget strålen peger mod ringenes plan (op langs aksen), on:
    // kameraets højde over planet. Strålen rammer planet i den vandrette afstand s = -on · hl / dn, så pixlens interval i
    // dn (fwidth, lineært på skærmen) kan sammenlignes med de dn, hvor strålen rammer ringenes kanter.
    vec3 ro = (cameraPosition - uMidt) / uSkala;
    vec3 rd = normalize(vVerden - cameraPosition);
    float dn = dot(rd, uAkse);
    float on = dot(ro, uAkse);
    vec3 oip = ro - on * uAkse;
    vec3 h = rd - dn * uAkse;
    float hl = length(h);
    if (hl < 1e-6) discard;
    h /= hl;
    float dd = max(fwidth(dn), 1e-9);
    float p0 = dn - 0.5 * dd, p1 = dn + 0.5 * dd;
    float b = dot(oip, h), c = dot(oip, oip);
    float k = -on * hl; // dn = k / s
    float dIn = b * b - c + uKant.x * uKant.x, dUd = b * b - c + uKant.y * uKant.y;
    if (dUd <= 0.0) discard;
    float s1o = -b - sqrt(dUd), s2o = -b + sqrt(dUd);
    // Intervallerne i s, hvor strålen rammer ringene (nær og fjern side), lavet om til dn (kun s > 0)
    float daek = 0.0, dnMidt = 0.0, vaegt = 0.0;
    vec2 iv[2];
    int n = 0;
    if (dIn > 0.0) {
      float s1i = -b - sqrt(dIn), s2i = -b + sqrt(dIn);
      iv[0] = vec2(s1o, s1i); iv[1] = vec2(s2i, s2o); n = 2;
    } else { iv[0] = vec2(s1o, s2o); n = 1; }
    for (int i = 0; i < 2; i++) {
      if (i >= n) break;
      vec2 sv = vec2(max(iv[i].x, 1e-4), max(iv[i].y, 1e-4));
      if (iv[i].y <= 1e-4) continue;
      float a = k / sv.x, bb = k / sv.y;
      float o = overlap(a, bb, p0, p1);
      if (o > 0.0) {
        daek += o;
        float lo = max(min(a, bb), p0), hi = min(max(a, bb), p1);
        dnMidt += 0.5 * (lo + hi) * o;
        vaegt += o;
      }
    }
    daek /= dd;
    if (daek <= 0.002) discard;
    dnMidt /= vaegt;
    // Det punkt på ringene, pixlen mest viser: radius, τ og farve
    float sRep = k / dnMidt;
    vec3 q = oip + h * sRep;
    vec4 rg = ringData(length(q));
    daek *= smoothstep(0.0, 0.02, rg.a);
    if (daek <= 0.002) discard;
    // Står planeten foran ringen? (Saturn trykkes sammen langs aksen)
    float on2 = on / uFlad, rn2 = dn / uFlad;
    vec3 oc2 = oip + on2 * uAkse, rd2 = h * hl + rn2 * uAkse;
    float A = dot(rd2, rd2), B = dot(oc2, rd2), C = dot(oc2, oc2) - 1.0;
    float disk = B * B - A * C;
    float tRing = -on / dnMidt;
    if (disk > 0.0 && (-B - sqrt(disk)) / A < tRing) discard;
    // Saturns skygge på ringen (bag planeten set fra Solen)
    float bag = dot(q, uSol);
    float tvaers = length(q - bag * uSol);
    float skygge = bag < 0.0 ? smoothstep(0.97, 1.03, tvaers) : 1.0;
    // Den belyste side ses, når kameraet og Solen står på samme side af ringene
    float sammeSide = on * dot(uSol, uAkse) > 0.0 ? 1.0 : 0.15;
    // Fasen: Lambert-kugler (store isklumper)
    float al = acos(clamp(dot(-rd, uSol), -1.0, 1.0));
    float fase = (sin(al) + (3.14159265 - al) * cos(al)) / 3.14159265;
    vec3 lys = rg.rgb * uLys * (0.12 + 0.88 * fase) * skygge * sammeSide;
    gl_FragColor = vec4(lys, min(daek, 1.0));
  }`;

// Ringskæret på Saturns natside (se lavIsverden): strålen mod Saturn (fladtrykt langs aksen), normalen dér, natsiden og
// den halvkugle, der vender mod ringenes belyste side.
const SKÆR_FRAGMENT = /* glsl */ `
  uniform vec3 uMidt, uAkse, uSol;
  uniform float uSkala, uFlad, uLysS;
  varying vec3 vVerden;
  void main() {
    vec3 ro = (cameraPosition - uMidt) / uSkala;
    vec3 rd = normalize(vVerden - cameraPosition);
    float on = dot(ro, uAkse), rn = dot(rd, uAkse);
    vec3 o2 = ro + (on / uFlad - on) * uAkse, d2 = rd + (rn / uFlad - rn) * uAkse;
    float A = dot(d2, d2), B = dot(o2, d2), C = dot(o2, o2) - 1.0;
    float disk = B * B - A * C;
    if (disk <= 0.0) discard;
    vec3 q = ro + rd * ((-B - sqrt(disk)) / A);
    float qn = dot(q, uAkse);
    vec3 n = normalize(q + (qn / (uFlad * uFlad) - qn) * uAkse);
    float nat = smoothstep(0.08, -0.25, dot(n, uSol));
    float sn = dot(uSol, uAkse);
    float side = sn < 0.0 ? -dot(n, uAkse) : dot(n, uAkse);
    float ring = pow(max(side, 0.0), 1.2) * smoothstep(0.0, 0.05, abs(sn));
    float kant = smoothstep(0.0, 0.004, disk / A); // (blødt mod kanten)
    gl_FragColor = vec4(vec3(1.0, 0.88, 0.66) * uLysS * ring * nat * kant, 1.0);
  }`;

// data: stedets JSON fra lav_isverden.py eller lav_enceladus.py. hent(navn, færdig, valg) fra js/solsystem/hent.js. st:
// stedet fra STEDER (st.måne er månen).
export function lavIsverden({ renderer, data, hent, st }) {
  const MÅ = månenAf(st);
  const PL = planetenAf(st);
  const ML = MÅNE_LYS[MÅ.id];
  const saturn = PL.id === 'saturn';
  const R = MÅ.r * 1000; // m (som lagene)
  const SOL_RADIUS = THREE.MathUtils.degToRad(solBredde(MÅ) / 2);
  const SOL_TAN = Math.tan(THREE.MathUtils.degToRad(solBredde(MÅ))).toFixed(5); // Solens bredde i tangens (skyggernes kant)
  const PLANET_SKÆR = skærAf(MÅ);
  const DØGN_M = døgnPå(MÅ);
  const ekspo = lavEksponering(MÅ);

  const gruppe = new THREE.Group(); // landskabet (i stedets retninger, 1 enhed = 1 km)
  // Himlen og planeten følger kameraet og står i verden (L2: landskabet og kloden kan være skaleret, når man er højt
  // oppe, se js/maaner/staamaaner.js, men himlen må ikke)
  const himmelGruppe = new THREE.Group();
  const anisotropi = Math.min(efterTrin(8, 8, 16), renderer.capabilities.getMaxAnisotropy());
  // Skyggerne som afstand til kanten (glatte, skarpe kanter), og lag 0 (2 km) i 2048 × 2048 på pc, ca. 1 m pr. pixel
  // (jeres fund 7. december 2026: kantede, sorte klatter, når lyset gled ind over skrænten ved Damascus Sulcus).
  // Grafiktrinnet Høj (10. december 2026): lag 0 i 4096 (ca. 0,5 m pr. pixel) og et finere net tæt på (1536 × 1200).
  // Højs løft (jeres go 11. december 2026): alle fire lag i 4096 (skarpere skygger 1-60 km væk), og der regnes dobbelt
  // så mange pixel pr. billede i Høj, så en runde, mens Solen flytter sig, ikke tager længere end før (ca. 128 billeder).
  // Skyggerne glider (glid, 13. december 2026): ét kort med fire kanaler pr. lag (før to kort med én kanal i Normal og
  // Høj, så Høj bruger 4 × 64 MB i stedet for 4 × 2 × 16 MB, Normal 28 i stedet for 14 MB og Tablet 12,5 i stedet for 25 MB).
  const kerne = lavKerne({
    renderer, R, bred: SOL_TAN, maks: ML.maks, hMaks: () => data.hMaks, kant: true,
    skyggeStr: TEST_HURTIG ? null : efterTrin([1024, 512, 1024, 512], [2048, 1024, 1024, 1024], [4096, 4096, 4096, 4096]),
    net: TEST_HURTIG ? null : efterTrin([640, 640], [1024, 900], [1536, 1200]),
    rød: efterTrin(false, true), strimmel: TEST_HURTIG ? null : skyggeStrimmel(), glid: true,
  });
  const u = {
    ...kerne.u,
    uSolLys: { value: SOLLYS },
    uJup: { value: new THREE.Vector4() },
    uJupFarve: { value: new THREE.Vector3(...ML.farve) },
    uNaer: { value: 1 },
    uIs: { value: ML.is },
    uOmkring: { value: ML.omkring },
    uFyld: { value: ML.fyld },
    uFraSol: { value: new THREE.Vector3() },
    tKlode: { value: null }, uKlodeKort: { value: 0 }, uKlodeSrgb: { value: 0 }, uTilMaane: { value: new THREE.Matrix3() },
    tDetalje: { value: null }, uDetalje: { value: 0 }, uLangt: { value: 1 }, uKlodeVaegt: { value: 0 },
    uRingR: { value: 0.05 }, uRingA: { value: 0 }, uTid: { value: 0 },
  };
  // Blokkene tæt på i 3D (js/maaner/blokke.js, Normal og Høj): de deler landskabets lys og skygger, og landskabet læser
  // deres skyggekort
  const blokke = lavBlokke({ renderer, m: MÅ.id, u, R, hoved: blokHoved(MÅ.id === 'enceladus', SOL_TAN), lys: BLOK_LYS });
  Object.assign(u, blokke.uniforms);
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: netVertex({ R, hoved: `uniform float uKlodeVaegt;\n${detaljeHoved(MÅ.id)}${DETALJE_VERTEX_HOVED}`, ekstra: DETALJE_VERTEX + klodeVertex(R) }),
    fragmentShader: fragment(MÅ.id === 'enceladus', SOL_TAN, ML.maks, R, MÅNE_KLODE[MÅ.id].kortSkala, MÅ.id, blokke.glsl),
  });
  mat.extensions = { derivatives: true };
  kerne.lavNet(mat, gruppe);
  gruppe.add(blokke.gruppe);

  // Himlen
  const hu = { uSol: u.uSol, uSolSynlig: { value: 1 }, uMoerk: { value: 0.8 } };
  const himmelMat = new THREE.ShaderMaterial({
    uniforms: hu, vertexShader: HIMMEL_VERTEX, fragmentShader: himmelFragment(SOL_RADIUS),
    side: THREE.BackSide, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  himmelMat.extensions = { derivatives: true };
  const himmel = new THREE.Mesh(new THREE.SphereGeometry(500, 96, 48), himmelMat);
  himmel.renderOrder = 10; // efter stjernerne
  himmel.frustumCulled = false;
  himmelGruppe.add(himmel);

  // Planeten: lavGasplanet med planetens kort, i en gruppe, der står i retningen mod planeten og har planetens akse som
  // y. Den er skaleret ned (AFSTAND_J), så den har den rigtige vinkelstørrelse. Månens skygge på planeten (månens skygge i
  // planet.js) regnes i den samme skala. Saturn får ringenes skygge (ringTekstur fra ringe.js) og ringene som en streg.
  const ring = saturn ? ringTekstur() : null;
  const jupiter = lavGasplanet({
    skala: 1, radius: 1, polRadius: PL.pol / PL.r, segmenter: TEST_HURTIG ? 48 : efterTrin(64, 128, 192), måner: 1,
    ...(saturn ? { ringTekstur: ring, ringInd: RING_IND / PL.r, ringUd: RING_UD / PL.r } : {}),
  });
  const jupG = new THREE.Group();
  jupG.add(jupiter.mesh);
  himmelGruppe.add(jupG);
  const lokal = (v, ud = new THREE.Vector3()) => ud.set(v[0], v[2], -v[1]); // fra [øst, nord, op] til verden
  const js = planetSet(st);
  const tilJ = lokal(js.retning);
  jupG.position.copy(tilJ).multiplyScalar(AFSTAND_J);
  jupG.scale.setScalar(AFSTAND_J * Math.sin(js.halv));
  jupG.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), lokal(js.akse).normalize());
  const skala = AFSTAND_J / js.afstand; // enheder pr. km for planeten og månens skygge
  const måneSkygge = { midt: new THREE.Vector3(0, -MÅ.r * skala, 0), r: MÅ.r * skala };
  u.uJup.value.set(tilJ.x, tilJ.y, tilJ.z, 0);

  // Ringene som en streg og ringskæret (kun Saturn), begge tegnet på flader, der vender mod kameraet og står lidt foran
  // Saturn (1,15 radier ud mod kameraet, gjort mindre, så de dækker de samme vinkler). Hver pixel regner selv strålen mod
  // planeten og ringene (RINGSTREG_FRAGMENT og SKÆR_FRAGMENT), og terrænet foran dækker dem stadig (dybden). (To net oven
  // i hinanden 300 enheder væk kan ikke skilles ad af dybdebufferen, når kameraet står med near = 0,3 m: et første forsøg
  // med en kugle lige uden på Saturn gav sorte pletter.)
  let ringStreg = null, ringSkær = null;
  const ru = saturn ? {
    tRing: { value: ring }, uRingInd: { value: RING_IND / PL.r }, uRingUd: { value: RING_UD / PL.r },
    uMidt: { value: new THREE.Vector3() }, uAkse: { value: new THREE.Vector3() }, uSol: { value: new THREE.Vector3() },
    uSkala: { value: 1 }, uFlad: { value: PL.pol / PL.r }, uLys: { value: 1.1 }, uKant: { value: new THREE.Vector2(74658 / PL.r, 136775 / PL.r) },
    uLysS: { value: 0 },
  } : null;
  if (saturn) {
    const iPlanet = jupG.quaternion.clone().invert();
    const mod = tilJ.clone().negate().applyQuaternion(iPlanet); // fra planeten mod kameraet (planetens retninger)
    const vandret = new THREE.Vector3(0, 1, 0).cross(mod).normalize(); // i ringenes plan, på tværs af synslinjen
    const op = mod.clone().cross(vandret).normalize();
    const basis = new THREE.Matrix4().makeBasis(vandret, op, mod);
    const D = AFSTAND_J / jupG.scale.x; // kameraets afstand i planetradier
    const FREM = 1.15;
    const flade = (b, h, fragmentShader, valg) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(b, h, 1, 1), new THREE.ShaderMaterial({
        uniforms: ru, vertexShader: RINGSTREG_VERTEX, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...valg,
      }));
      m.material.extensions = { derivatives: true };
      m.quaternion.setFromRotationMatrix(basis);
      m.position.copy(mod).multiplyScalar(FREM);
      m.scale.setScalar((D - FREM) / D);
      m.frustumCulled = false;
      jupG.add(m);
      return m;
    };
    // Stregen: bred som ringene (2,35 radier ud til hver side) og lav (±0,12 radier)
    ringStreg = flade(2 * (RING_UD / PL.r + 0.05), 0.24, RINGSTREG_FRAGMENT, {});
    ringStreg.renderOrder = 11;
    // Ringskæret: Ringenes belyste side lyser svagt op på Saturns natside på den halvkugle, der vender mod den (i 2026 er
    // det den sydlige, for Solen står syd for ringenes plan). Styrken er et skøn (et par procent af dagsiden), så natsiden
    // kan anes mod den sorte himmel, som på Cassinis billeder.
    ringSkær = flade(2.3, 2.3, SKÆR_FRAGMENT, { blending: THREE.AdditiveBlending });
    ringSkær.renderOrder = 10;
  }

  // ---------- Lagene ----------
  const { sætLag, højdeVedSted } = kerne;
  const fotoNavn = (navn) => (TEST_HURTIG ? navn.replace('.jpg', '-lille.jpg') : navn);
  const højdeNavn = (navn) => (TEST_HURTIG ? navn.replace('.png', '-lille.png') : navn);
  const PLANET_KORT = `${PL.id}-${TEST_HURTIG ? '1k' : efterTrin('2k', '4k')}.jpg`;
  let hentId = 0;
  let klar = false;
  // Hent lagene og planetens kort, og kald færdig, når alle er hentet og lagt i grafikkortet (læg, som ved Mars)
  function gåTil(færdig, læg = (teksturer, videre) => videre()) {
    const mit = ++hentId;
    const lag = [0, 1, 2, 3].map((k) => data.lag[k]);
    const ny = {};
    let mangler = 1;
    const ét = () => {
      if (--mangler > 0 || mit !== hentId) return;
      læg(Object.values(ny).filter((t) => t?.isTexture), () => { if (mit === hentId) skift(); });
    };
    const skift = () => {
      u.uSted.value.set(st.øst ?? 0, st.nord ?? 0); // (m fra midten af lagene)
      lag.forEach((L, k) => sætLag(k, { ...L, px: TEST_HURTIG ? 256 : L.px }));
      for (const [n, t] of Object.entries(ny)) if (t && u[n]) u[n].value = t;
      if (ny.jupiter) jupiter.sætKort(ny.jupiter);
      u.uDetalje.value = u.tDetalje.value ? 1 : 0;
      kerne.hentet.h0 = ny.h0Billede;
      u.uH0.value = højdeVedSted();
      blokke.læg(kerne.hentet.h0, kerne.lagData[0], [[st.øst ?? 0, st.nord ?? 0]], u.uH0.value);
      klar = true;
      opdaterHimmel();
      kerne.nytSted();
      færdig?.();
    };
    lag.forEach((L, k) => {
      mangler += 2;
      hent(`maaner-landskab/${højdeNavn(L.højde)}`, (t) => {
        ny[`tH${k}`] = t;
        if (k === 0) ny.h0Billede = t.image;
        ét();
      }, { farve: false, kanaler: 2, rundt: false, fejl: ét, vendt: true });
      hent(`maaner-landskab/${fotoNavn(L.foto)}`, (t) => { ny[`tF${k}`] = t; ét(); }, { farve: false, kanaler: 1, anisotropi, rundt: false, fejl: ét, vendt: true });
    });
    mangler++;
    // (vendt: i strimler i kortkøen, som månens kort i staamaaner.js. Som et <img> kostede 4k-kortet ca. 80-90 ms på en RTX 4060)
    hent(PLANET_KORT, (t) => { ny.jupiter = t; ét(); }, { anisotropi: efterTrin(2, 4, 8), fejl: ét, vendt: true });
    // Detaljerne tæt på (js/maaner/detalje.js): en flise, der gentages i begge retninger (vendt: uden at gange alfa ind)
    mangler++;
    hent(detaljeFil(MÅ.id), (t) => { ny.tDetalje = t; ét(); }, { farve: false, anisotropi: Math.min(DETALJE_TRIN().aniso, renderer.capabilities.getMaxAnisotropy()), rundt: 'begge', fejl: ét, vendt: true });
    ét();
  }

  // ---------- Tiden, Solen og planeten ----------
  let klokke = st.klokke; // månens klokke (kl. 12 er middag)
  let dag = 0; // hele døgn siden start (planeten drejer videre fra døgn til døgn)
  let solSynlig = 1;
  let fase = 1;
  function opdaterHimmel() {
    lokal(solRetning(st, klokke), u.uSol.value).normalize();
    // (mod den solbeskinnede is på den anden side: væk fra Solen og ca. 22° op, gange SKYGGE_LYS.ret, til fyldRet)
    const s = u.uSol.value, v = Math.max(Math.hypot(s.x, s.z), 1e-3);
    u.uFraSol.value.set(-s.x / v, 0.4, -s.z / v).normalize().multiplyScalar(SKYGGE_LYS.ret);
    solSynlig = 1 - dækket(st, klokke);
    fase = planetFase(st, klokke);
    u.uSolLys.value = SOLLYS * solSynlig;
    hu.uSolSynlig.value = solSynlig;
    // Stjernerne dæmpes, når Solen lyser på isen (øjet vænner sig til den lyse is), og står klart om natten
    hu.uMoerk.value = 0.82 * THREE.MathUtils.smoothstep(u.uSol.value.y, -0.04, 0.12) * solSynlig;
    // Planetens skær på isen: den del af planeten, Solen lyser på (en kugle, der spreder som Lambert)
    const α = Math.acos(THREE.MathUtils.clamp(1 - 2 * (1 - fase), -1, 1)); // fasevinklen
    const lamb = (Math.sin(α) + (Math.PI - α) * Math.cos(α)) / Math.PI;
    u.uJup.value.w = SOLLYS * PLANET_SKÆR * lamb;
    // Planeten drejer én gang på sit døgn (i takt med klokken)
    const timer = (dag + klokke / 24) * DØGN_M * 24;
    jupiter.mesh.rotation.y = ((timer / PL.døgn) % 1) * Math.PI * 2;
  }
  opdaterHimmel();

  const hjælp = new THREE.Vector3();
  const hjælpQ = new THREE.Quaternion();
  let udenSkyggerGemt = null;
  // Kun til målinger (?maal og tests/vaerktoejer/maane-tid.mjs, Måner L5): skyggerne, blokkene i 3D og planeten på himlen
  // til og fra, så en måling på tabletten kan skille delene ad. Alt står til, når månen laves.
  const målDele = { skygger: true, blokke: true, planet: true, langt: true };
  let blokkeGemt = 0;
  return {
    gruppe,
    // Skyggekortenes og AO's regneshadere på bestilling (staamaaner.js laver dem, mens tæppet er sort)
    regneShadere: [kerne.lavRegneShadere, blokke.lavRegneShadere],
    himmelGruppe,
    gåTil,
    // Klodens kort og retninger (fra maaneklode.js), til overgangen ved nettets kant
    klodeKort(kort, srgb, tilMåne) {
      u.tKlode.value = kort;
      u.uKlodeKort.value = kort ? 1 : 0;
      u.uKlodeSrgb.value = srgb ? 1 : 0;
      u.uTilMaane.value.copy(tilMåne);
    },
    get klar() { return klar; },
    // Hvor meget landskabet ser ud som kloden (0-1, sat af staamaaner.js under flyvningen)
    klodeVægt(v) { u.uKlodeVaegt.value = v; },
    // Den gule ring, mens den toner ud (som klodens ring i maaneklode.js)
    ring(r, a, tid) { u.uRingR.value = r; u.uRingA.value = a; u.uTid.value = tid; },
    get tid() { return klokke; },
    // Over 24 tæller et nyt døgn. Under 24 er det klokken i samme døgn (skyderen).
    set tid(t) { dag += Math.floor(t / 24); klokke = ((t % 24) + 24) % 24; opdaterHimmel(); },
    // Dage og klokke i alt (til fontænernes bane, L3)
    get dage() { return dag + klokke / 24; },
    sol: u.uSol.value,
    get solSynlig() { return solSynlig; },
    get fase() { return fase; },
    // Eksponeringen nu (kameraet tilpasser sig lyset på isen)
    eksponering: () => ekspo(u.uSol.value.y, solSynlig, fase),
    // Hvert billede: himlen og planeten følger kameraet, ét skyggekort ad gangen. kamM: kameraet i stedets retninger (km fra
    // stedet, standard: kameraet selv), og midtM: månens midte set fra kameraet (km, til månens skygge på planeten).
    opdater(kamera, eks = 1, kamM = kamera, midtM = null) {
      himmel.position.copy(kamera.position);
      jupG.position.copy(kamera.position).addScaledVector(tilJ, AFSTAND_J);
      // Planeten i samme lys som isen, men lidt mindre lys om natten, når eksponeringen er høj (ellers er en fuld planet
      // helt hvid)
      jupiter.sætEksponering(ML.eks * Math.pow(EKSPONERING / eks, 0.8));
      if (midtM) måneSkygge.midt.copy(kamera.position).addScaledVector(midtM, skala);
      else måneSkygge.midt.copy(kamera.position).y -= MÅ.r * skala;
      jupiter.sætMåner([måneSkygge]);
      jupiter.sæt(u.uSol.value, 0);
      if (ringStreg) {
        jupG.updateMatrixWorld();
        ru.uMidt.value.copy(jupG.position);
        ru.uAkse.value.set(0, 1, 0).applyQuaternion(jupG.getWorldQuaternion(hjælpQ));
        ru.uSol.value.copy(u.uSol.value);
        ru.uSkala.value = jupG.scale.x;
        ru.uLys.value = 1.1 * Math.pow(EKSPONERING / eks, 0.8);
        ru.uLysS.value = 0.016 * ML.eks * Math.pow(EKSPONERING / eks, 0.8) * (u.uSolLys.value / SOLLYS);
      }
      // Skyggerne følger Solen kun, mens landskabet ses (11. december 2026: på Tab A11 blev de regnet igen og igen i
      // kredsløb og på rejsen, når dagen gik, og det gav billeder på 55-80 ms). Ses det igen, regnes de efter Solen nu.
      kerne.følgSol(klar && gruppe.visible && målDele.skygger);
      kerne.opdater(kamM);
      if (!målDele.skygger) u.uSkygger.value = 0; // (en runde, der var i gang, sætter den ellers til 1)
      // Blokkene kun tæt på jorden (under ca. 400 m), og deres skyggekort følger Solen og kameraet
      blokke.gruppe.visible = målDele.blokke && kamM.position.y < 0.4;
      if (klar && gruppe.visible && blokke.gruppe.visible) blokke.opdater(u.uSol.value, kamM.position, kamera);
    },
    // Lyset til kloden (js/maaner/maaneklode.js): Solens retning og styrke og planetens retning og lys
    get solLys() { return u.uSolLys.value; },
    get jupLys() { return u.uJup.value; },
    jupFarve: u.uJupFarve.value,
    forbered: kerne.forbered,
    get højde() { return u.uH0.value; },
    højdeVed: kerne.højdeVed,
    // Kun til målinger (?maal): klumperne og rimfrosten tæt på til og fra
    nærTest(til) { u.uNaer.value = til ? 1 : 0; },
    // Kun til målinger: 'skygger' (kortene regnes ikke, og shaderen springer opslagene over), 'blokke' (blokkene i 3D og
    // deres skygger) og 'planet' (Jupiter eller Saturn med ringene) til og fra. 'langt': støjen på bakkerne langt ude (Normal)
    målDel(navn, til) {
      if (!(navn in målDele) || målDele[navn] === til) return;
      målDele[navn] = til;
      if (navn === 'planet') jupG.visible = til;
      if (navn === 'langt') u.uLangt.value = til ? 1 : 0;
      if (navn === 'skygger') u.uSkygger.value = til && u.tS0.value ? 1 : 0;
      if (navn === 'blokke' && u.uBlokke) { if (til) u.uBlokke.value = blokkeGemt; else { blokkeGemt = u.uBlokke.value; u.uBlokke.value = 0; } }
    },
    målDele: () => ({ ...målDele }),
    skyggeFelter: () => blokke.skyggeFelter?.() ?? null, // (kun til tests, blokke.js)
    // Kun til testen af hullet i kloden (hulPrøve i staamaaner.js): uden skygger, så kun et hul er sort (dyb skygge på isen
    // i lav sol er næsten lige så mørk, og blokkenes skygger kunne ramme et prøvepunkt)
    udenSkygger(til) {
      if (til) { udenSkyggerGemt = [u.uSkygger.value, u.uBlokke?.value ?? 0]; u.uSkygger.value = 0; if (u.uBlokke) u.uBlokke.value = 0; }
      else if (udenSkyggerGemt) { [u.uSkygger.value] = udenSkyggerGemt; if (u.uBlokke) u.uBlokke.value = udenSkyggerGemt[1]; udenSkyggerGemt = null; }
    },
    test: () => {
      const k = kerne.test();
      const sol = hjælp.copy(u.uSol.value);
      const planet = {
        jupiterKort: Boolean(jupiter.mesh.material.uniforms.tKort.value),
        jupiterHøjde: THREE.MathUtils.radToDeg(Math.asin(tilJ.y)), jupiterKompas: (THREE.MathUtils.radToDeg(Math.atan2(tilJ.x, -tilJ.z)) + 360) % 360,
        jupiterBredde: THREE.MathUtils.radToDeg(2 * js.halv), planetVist: jupG.visible,
      };
      return {
        måne: MÅ.id, planet: PL.id, ringe: Boolean(ringStreg),
        klokke, højde: u.uH0.value, net: k.net, stykker: k.stykker, skygger: k.skygger, ao: k.ao, regner: k.regner,
        groveSkygger: k.groveSkygger, strimler: k.strimler, strimmel: k.strimmel, glid: k.glid,
        solHøjde: THREE.MathUtils.radToDeg(Math.asin(sol.y)), solKompas: (THREE.MathUtils.radToDeg(Math.atan2(sol.x, -sol.z)) + 360) % 360,
        solSynlig, fase, ...planet, blokke: blokke.test(), detalje: u.uDetalje.value,
      };
    },
    // Billederne bruges ikke mere: slip dem (nettet og shaderne bliver)
    frigiv() {
      hentId++;
      klar = false;
      kerne.frigiv();
      jupiter.sætKort(null);
      u.tDetalje.value = null;
      u.uDetalje.value = 0;
      blokke.frigiv();
    },
    stop() {
      mat.dispose();
      himmel.geometry.dispose();
      himmelMat.dispose();
      jupiter.mesh.geometry.dispose();
      jupiter.mesh.material.dispose();
      for (const m of [ringStreg, ringSkær]) if (m) { m.geometry.dispose(); m.material.dispose(); }
      ring?.dispose();
      blokke.stop();
      kerne.stop();
    },
  };
}

// (JUPITER bruges af tests og den gamle Europa-kode)
export { JUPITER };
