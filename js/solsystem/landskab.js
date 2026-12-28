// Stå på Mars (M8 i docs/plan-mars.md): et landskab omkring et sted, hvor kameraet står i øjenhøjde og kan dreje
// hovedet. Det er sin egen lille verden (ikke et net på Mars-kloden): Nulpunktet ligger lige under kameraet, og der
// regnes i meter, så jorden ikke ryster helt tæt på (tal med 32 bit er for unøjagtige ved Mars' radius).
//
// Nettet ligger i ringe om stedet: tæt ved fødderne og grovere længere væk, så hvert stykke fylder omtrent lige meget
// på skærmen. Højderne læses i vertex-shaderen fra fire lag (billeder/solsystem/lav_landskab.py): lag 0 (2 × 2 km,
// 1 m mellem højderne), lag 1 (8 × 8 km, 4 m), lag 2 (64 × 64 km, 16 m) og lag 3 (stedets kort fra M5b, ca. 356 km,
// ca. 0,17 km). Hvert lag glider over i det næste ved kanten. Mars' krumning trækkes fra (1,7 m ved 3,4 km).
// Fotoene fra kredsløb er grå. Farven kommer fra Viking-kortet langt væk (stedets kort) og en farvetone, der følger
// lysstyrken (mørkt sand er gråligt, lyst støv og lys sten mere rødbrunt).
//
// Lyset: Solen efter klokken på stedet, Mars' himmel (gulbrun om dagen, blålig omkring Solen og en blå glød efter
// solnedgang), skygger fra bjerge og bakker (et skyggekort pr. lag, regnet på grafikkortet, når Solen har flyttet sig)
// og dis: Det fjerne landskab blandes med himlens farve efter, hvor meget støvet luft der er imellem (skalahøjden).
// Phobos og Deimos står på himlen i den rigtige størrelse og bevæger sig rigtigt (Phobos står op i vest), men
// pladsen i dag er ikke slået op.
//
// 1 enhed = 1 km i verden (stjernehimlen ligger 700-1.300 enheder væk, bag himlen og landskabet).
//
// Nettet i ringe, lagene, skyggekortene og AO er den fælles motor i js/solsystem/landskab-kerne.js (spor Måner L1,
// 6. december 2026), som Stå på månerne også bruger. Her står det, der kun hører til Mars: overfladen med stenene og
// roveren, Mars' himmel med støvet, Phobos og Deimos, og hvordan kraterets lag hentes.

import * as THREE from 'three';
import { LAV_KVALITET, TEST_HURTIG } from '../scene3d.js';
import { ØJE, LAG_GLSL, netVertex, lavKerne } from './landskab-kerne.js';
import { detaljeHoved, detaljeFragment, detaljeFil, DETALJE_TRIN, DETALJE_VERTEX, DETALJE_VERTEX_HOVED } from '../maaner/detalje.js';
import { lavBlokke, BLOKKE, BLOKKE_TRIN } from '../maaner/blokke.js';
import { MAPPE } from './hent.js';

const R = 3396190; // m: den kugle, USGS' kort er lavet til
export { ØJE }; // (fra den fælles motor, landskab-kerne.js)
const TAU = 0.4; // støvets optiske dybde lodret ved kraterbunden. Ved Gale ca. 0,4 i den klare tid (Ls ca. 135°, som ved
// Naukluft i april 2016), ca. 0,7-0,8 det meste af året og over 1,25 i støvsæsonen (Chen-Chen m.fl. 2019, Navcam)
const TAU_HØJDE = -4500; // m: den højde, TAU gælder for
const SKALAHØJDE = 11000; // m (NSSDC)
// Lyset (L1 i docs/plan-mars.md, justeret efter NASA's panorama PIA20332 fra Naukluft): Sollyset og himlens lys på
// jorden. Mens man står, er gløden slået fra, og js/kosmos/mars.js sætter eksponeringen med eksponering(solY).
const SOLLYS = 2.2;
const HIMMELLYS = 0.18;
const HIMMEL_STYRKE = 1.5; // himlens egen lysstyrke
// Eksponeringen tilpasser sig delvis lyset på jorden, som et kamera eller øjet (ellers er middag meget lysere end
// morgen). EKSPONERING gælder ved Solen 22° over horisonten.
const EKSPONERING = 0.85;
const lysPåJorden = (solY) => {
  const h = Math.max(solY, 0);
  const op = THREE.MathUtils.smoothstep(solY, -0.01, 0.03);
  return SOLLYS * Math.exp(-TAU / (h + 0.035)) * h * op + 0.62 * HIMMELLYS * THREE.MathUtils.smoothstep(solY, -0.12, 0.4) + 0.02;
};
const LYS_REF = lysPåJorden(Math.sin(THREE.MathUtils.degToRad(22)));
export function eksponering(solY) {
  return THREE.MathUtils.clamp(EKSPONERING * (LYS_REF / lysPåJorden(solY)) ** 0.4, 0.55, 1.5);
}
const SOL_RADIUS = THREE.MathUtils.degToRad(0.35 / 2); // Solen er ca. 0,35° bred set fra Mars
// Månerne (km fra Mars' midte og middelradius i km, som MÅNER i js/kosmos/mars.js). periode: timer mellem to gange,
// månen står højest set fra jorden (Phobos ca. 11,1 t mod øst, Deimos ca. 131 t mod vest). fase: timevinkel kl. 0.
const MÅNER = [
  { id: 'phobos', afstand: 9376, radius: 11.08, periode: -11.11, fase: 0.62 * Math.PI },
  { id: 'deimos', afstand: 23460, radius: 6.2, periode: 131, fase: -0.4 * Math.PI },
];
const MAKS = 150000; // m: så langt ud går nettet
// Stenene (M8c del 3): På tablet (LAV_KVALITET) bygges shaderen uden mellemlaget (trin 3) og uden de små sten tæt på,
// så den bliver mindre (valgt af orkestratoren 2026-11-19, kan ændres af jer: I testbrowseren var den ca. +30-60 %
// langsommere med alt, og det kan ikke måles på tabletten i skyen). Holder Tab A11 60 billeder i sekundet med ?maal,
// kan de slås til på tablet ved at sætte STEN_FULD til true.
const STEN_FULD = !LAV_KVALITET;
// Lyset, den solbeskinnede jord kaster op på stenenes sider ved Jezero (Gale 0,22 i shaderen)
const STEN_FRA_JORD = 0.34;
// Stenene i 3D ligger ud til 55 m (BLOKKE.jezero). Mellemlagets sten begynder først herfra (m).
const MELLEM_FRA = 46;

// ---------- Himlen (fælles for himlen, disen i landskabet og månerne) ----------
export const HIMMEL_GLSL = /* glsl */ `
  uniform vec3 uSol;       // retningen mod Solen (verden: x øst, y op, z syd)
  uniform float uTau;      // støvets optiske dybde lodret
  // Himlens lys i retningen v (lineære farver). Gulbrun af støvet om dagen, lysest mod horisonten, blålig omkring
  // Solen (støvet sender blåt lys fremad), og efter solnedgang en blå glød, hvor Solen gik ned.
  vec3 himmel(vec3 v) {
    float hs = uSol.y;
    float mu = dot(v, uSol);
    float vy = max(v.y, 0.0);
    float m = 1.0 / (vy + 0.08);                       // hvor meget luft man kigger igennem
    float dag = smoothstep(-0.12, 0.25, hs);          // dagslys
    float tus = smoothstep(-0.3, 0.0, hs) * (1.0 - smoothstep(-0.02, 0.18, hs)); // tusmørke
    // Støvets gulbrune lys: mest mod horisonten, mindre ved Solen lavt. Opad er himlen mørkere og mere mættet
    // (L1: før var himlen og jorden næsten lige lyse, på rovernes fotos er horisonten det lyseste)
    vec3 farve = mix(vec3(0.70, 0.46, 0.29), vec3(0.62, 0.34, 0.18), smoothstep(0.1, 0.7, vy));
    // Himlen bliver lysere, jo højere Solen står (før L1 holdt den op ved 30°, så jorden ved middag blev lysere end himlen)
    vec3 brun = farve * ${HIMMEL_STYRKE.toFixed(2)} * (1.0 - exp(-uTau * m * 0.6)) * (0.25 + 0.75 * smoothstep(-0.05, 0.9, hs));
    brun = mix(brun, vec3(0.42, 0.24, 0.13) * (1.0 - exp(-uTau * m * 0.6)), 1.0 - smoothstep(0.0, 0.3, hs));
    // Fremad: blåligt lys omkring Solen (Henyey-Greenstein, g = 0,8), svækket af luften
    float g = 0.8;
    float hg = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * mu, 1.5);
    vec3 blaa = vec3(0.30, 0.42, 0.62) * hg * 0.035 * exp(-uTau * 0.6 / (max(hs, 0.0) + 0.1));
    vec3 c = (brun + blaa) * dag;
    // Efter solnedgang: en blå glød over stedet, hvor Solen gik ned, og en svag rødbrun himmel
    float mod = max(dot(normalize(vec3(v.x, 0.0, v.z) + 1e-5), normalize(vec3(uSol.x, 0.0, uSol.z) + 1e-5)), 0.0);
    c += tus * (vec3(0.10, 0.17, 0.32) * pow(mod, 6.0) * exp(-vy * 6.0) + vec3(0.07, 0.04, 0.03) * exp(-vy * 3.0));
    return c;
  }
  // Sollyset, der når frem (farve og styrke), og himlens lys på jorden ovenfra. Forholdet mellem dem bestemmer, hvor
  // mørke skyggerne er (L1: himmellyset var 0,55, og så var skyggerne kun ca. 3 gange mørkere end det belyste ved lav
  // sol. På rovernes fotos er de meget mørkere)
  vec3 sollys() {
    float hs = max(uSol.y, 0.0);
    vec3 t = exp(-uTau * vec3(0.9, 1.0, 1.15) / (hs + 0.035)); // rødligere, når Solen står lavt
    return ${SOLLYS.toFixed(2)} * t * smoothstep(-0.01, 0.03, uSol.y);
  }
  vec3 himmellys() {
    return vec3(0.62, 0.42, 0.28) * ${HIMMELLYS.toFixed(2)} * smoothstep(-0.12, 0.4, uSol.y) + vec3(0.02, 0.017, 0.02);
  }`;

// Nettets vertex-shader (den fælles i landskab-kerne.js) med stenenes klynger: grov støj, regnet her i punkterne, for
// den skifter kun over meter
const lavVertex = (J) => netVertex({
  R,
  hoved: /* glsl */ `
  varying float vKlynge;   // stenenes klynger (grov støj, regnet her i punkterne, for den skifter kun over meter)
  float hashV(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float stoejV(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hashV(i), hashV(i + vec2(1, 0)), u.x), mix(hashV(i + vec2(0, 1)), hashV(i + vec2(1, 1)), u.x), u.y);
  }${J ? detaljeHoved(J.art, J.trin) + DETALJE_VERTEX_HOVED : ''}`,
  ekstra: `vKlynge = polar.y < 60.0 ? stoejV(en * 0.19) * 0.6 + stoejV(en * 0.7 + 3.1) * 0.4 : 0.5;${J ? DETALJE_VERTEX : ''}`,
});

// ---------- Jezero tæt på (24. december 2026, docs/prompt-mars-jord.md) ----------
// Flisen med sand og grus (js/maaner/detalje.js, billeder/solsystem/lav_detalje.py) og klippepladerne: et net af plader med
// uens form (celler), der hænger sammen i felter. Hver plade har sin højde, og sandet ligger i bløde bakker hen over dem, så
// nogle er helt fri, og andre kun stikker lidt op. Kanten falder ned mod revnen, og en højere naboplade mod Solen kaster
// skygge (regnet, ingen opslag). Felterne følger fotoet fra kredsløb: Klippe er lysere end mørkt sand.
// plader(en, f, fod, solT, solN, w) fylder pDel (hvor meget klippe), pG (hældningen), pSk, pAO og pAlb (lysere end sandet).
// solT: Solens retning langs jorden (øst, op, syd), solN: på tværs af den.
const PLADE = 0.72; // m: ca. én plade
const PLADER_GLSL = /* glsl */ `
  float pDel, pSk, pAO, pAlb;
  vec2 pG;
  // (tilfældige tal og støj uden sinus: pladerne regnes i hver pixel tæt på, også på tabletten)
  vec4 pHash4(vec2 p) {
    vec4 q = fract(p.xyxy * vec4(0.1031, 0.1030, 0.0973, 0.1099));
    q += dot(q, q.wzxy + 33.33);
    return fract((q.xxyz + q.yzzw) * q.zywx);
  }
  float pStoej(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    vec4 x = fract((i.x + vec4(0.0, 1.0, 0.0, 1.0)) * 0.1031), y = fract((i.y + vec4(0.0, 0.0, 1.0, 1.0)) * 0.1030);
    vec4 d = x * (y + 33.33) + y * (x + 33.33) + x * (x + 33.33);
    vec4 h = fract((x + y + 2.0 * d) * (x + d));   // hjørnerne (0,0), (1,0), (0,1) og (1,1)
    return mix(mix(h.x, h.y, u.x), mix(h.z, h.w, u.x), u.y);
  }
  void plader(vec2 en, float f, float fod, vec3 solT, float solN, float w) {
    pDel = 0.0; pSk = 1.0; pAO = 1.0; pAlb = 1.0; pG = vec2(0.0);
    float vis = (1.0 - smoothstep(0.08, 0.24, fod)) * w;
    if (vis <= 0.0) return;
    float felt = smoothstep(0.47, 0.66, pStoej(en * 0.16 + 3.7) * 0.72 + pStoej(en * 0.55) * 0.28 + (f - 0.5) * 0.7);
    if (felt <= 0.0) return;
    vec2 q = en / ${PLADE.toFixed(2)} 
      + 0.16 * sin(en.yx * vec2(3.1, 2.7) + 1.4 * sin(en * vec2(1.7, 2.1))) + 0.05 * sin(en.yx * vec2(17.0, 15.0) + 2.0 * sin(en * 9.0)) + 0.1 * dB; // (ujævne kanter; dB: flisens højde)
    vec2 ci = floor(q), qf = q - ci, r1 = vec2(9.0), r2 = vec2(9.0);
    vec4 a1 = vec4(0.5), a2 = vec4(0.5);
    float d1 = 99.0, d2 = 99.0;
    for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
      vec2 c = vec2(float(i), float(j));
      vec4 a = pHash4(ci + c);
      vec2 r = c + 0.1 + 0.8 * a.xy - qf;
      float d = dot(r, r);
      if (d < d1) { d2 = d1; r2 = r1; a2 = a1; d1 = d; r1 = r; a1 = a; }
      else if (d < d2) { d2 = d; r2 = r; a2 = a; }
    }
    vec2 ud = normalize(r2 - r1 + 1e-5);
    float e = dot(0.5 * (r1 + r2), ud) * ${PLADE.toFixed(2)};     // m til kanten mod nabopladen
    float sk1 = pStoej(en * 2.9), sand = 0.04 * pStoej(en * 0.8 + 1.3) + 0.034 * sk1 + 0.012 * dB - 0.002;
    float h1 = felt * (0.03 + 0.036 * a1.z) - sand, h2 = felt * (0.03 + 0.036 * a2.z) - sand; // m over sandet
    float rev = 0.006 + 0.035 * a1.w * a2.w;                      // revnens halve bredde
    float inde = smoothstep(rev * 0.6, rev + 0.012 + 0.5 * fod, e);
    pDel = vis * inde * smoothstep(0.0, 0.008, h1);
    float o1 = max(h1, 0.0), o2 = max(h2, 0.0);
    pG = (-ud * min(o1 / 0.03, 1.3) * (1.0 - smoothstep(rev, rev + 0.045, e)) + (a1.xy - 0.5) * 0.2) * pDel;
    float ls = max(length(solT.xz), 1e-3);
    float dn = dot(ud, vec2(solT.x, -solT.z) / ls);
    float sl = (o2 - o1 * inde) * min(ls / max(solN, 0.04), 8.0) * max(dn, 0.0); // skyggens længde på tværs af kanten
    pSk = 1.0 - vis * smoothstep(-0.006, 0.008, sl - e);
    pAO = 1.0 - vis * 0.5 * (1.0 - smoothstep(0.0, rev + 0.03, e)) * smoothstep(0.0, 0.02, max(o1, o2));
    pAlb = mix(1.0, 0.98 + 0.16 * a1.w + 0.24 * sk1, pDel);
  }`;
// ---------- Gale tæt på (24. december 2026) ----------
// Lagdelt sandsten som på Curiositys foto fra Naukluft: Klippen er brudt i flade trin langs højdekurverne. Højden er landskabets
// egen (h, m) plus bløde buler (to størrelser støj med hældning) og flisens højde (så kanterne er takkede), og den er skåret i
// lag på TRIN m. Nogle lag er ét tykt trin, andre tre tynde. Mørkt sand i vindbølger fylder det lave, mest hvor fotoet fra
// kredsløb er mørkt. Fylder det samme som plader() og pSand (0-1: hvor meget sand). hG: landskabets hældning (dh/døst, dh/dnord).
const TRIN = 0.055; // m: et lag er i snit så tykt
const LAGENE_GLSL = /* glsl */ `
  float pDel, pSk, pAO, pAlb, pSand, pKant;
  vec2 pG;
  vec4 pHash4(vec2 p) {
    vec4 q = fract(p.xyxy * vec4(0.1031, 0.1030, 0.0973, 0.1099));
    q += dot(q, q.wzxy + 33.33);
    return fract((q.xxyz + q.yzzw) * q.zywx);
  }
  // Støj med hældning (x: 0-1, yz: hældningen pr. celle), uden sinus
  vec3 pStoejG(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f), du = 6.0 * f * (1.0 - f);
    vec4 x = fract((i.x + vec4(0.0, 1.0, 0.0, 1.0)) * 0.1031), y = fract((i.y + vec4(0.0, 0.0, 1.0, 1.0)) * 0.1030);
    vec4 d = x * (y + 33.33) + y * (x + 33.33) + x * (x + 33.33);
    vec4 h = fract((x + y + 2.0 * d) * (x + d));   // hjørnerne (0,0), (1,0), (0,1) og (1,1)
    float k1 = h.y - h.x, k2 = h.z - h.x, k3 = h.x - h.y - h.z + h.w;
    return vec3(h.x + k1 * u.x + k2 * u.y + k3 * u.x * u.y, du * vec2(k1 + k3 * u.y, k2 + k3 * u.x));
  }
  void lagene(vec2 en, float f, float fod, float h, vec2 hG, vec3 solT, float solN, float w) {
    pDel = 0.0; pSk = 1.0; pAO = 1.0; pAlb = 1.0; pSand = 0.0; pKant = 0.0; pG = vec2(0.0);
    float vis = (1.0 - smoothstep(0.07, 0.26, fod)) * w;
    if (vis <= 0.0) return;
    // Bulerne, strakt på tværs (lagene løber næsten samme vej)
    const mat2 M1 = mat2(0.23, 0.11, -0.17, 0.36), M2 = mat2(0.62, -0.75, 1.05, 0.87);
    vec3 n1 = pStoejG(M1 * en + 5.3), n2 = pStoejG(M2 * en + 1.7), n3 = pStoejG(en * 5.3);
    vec2 g = hG + 0.42 * (n1.yz * M1) + 0.13 * (n2.yz * M2) + 0.022 * 5.3 * n3.yz;
    float hj = h + 0.42 * n1.x + 0.13 * n2.x + 0.022 * n3.x + 0.03 * dB;
    // (to takkede bølger, så kanterne brydes i lige stykker med hjørner)
    float z1 = fract(dot(en, vec2(1.9, 0.7)) + 1.6 * n2.x) - 0.5, z2 = fract(dot(en, vec2(-0.9, 2.7)) + 1.3 * n1.x) - 0.5;
    hj += 0.045 * abs(z1) + 0.032 * abs(z2);
    g += 0.045 * sign(z1) * vec2(1.9, 0.7) + 0.032 * sign(z2) * vec2(-0.9, 2.7);
    // (lagene er ikke lige tykke: q vokser snart hurtigt, snart langsomt, og qf er hvor hurtigt)
    float q0 = hj / ${TRIN.toFixed(3)}, qf = 1.0 + 0.62 * cos(2.1 * q0) + 0.2 * cos(0.77 * q0);
    float q = q0 + 0.295 * sin(2.1 * q0) + 0.26 * sin(0.77 * q0), lagNr = floor(q);
    float gl = max(length(g), 0.02);
    vec4 a = pHash4(vec2(lagNr, 7.0));
    float m = a.x > 0.5 ? 3.0 : 1.0, T = ${TRIN.toFixed(3)} / (m * max(qf, 0.5)); // (tre tynde lag eller ét tykt)
    float fq = fract(q * m);
    vec4 b = m > 1.5 ? pHash4(vec2(floor(q * m), 3.0)) : a;
    // m til kanten op mod det næste trin (e) og ned til det forrige (e2), og kantens bredde
    float e = (1.0 - fq) * T / gl, e2 = fq * T / gl;
    float br = min(0.35 * T, 0.3 * T / gl) + 0.35 * fod;
    // Kanterne kommer og går: nogle steder er de slidt ned eller dækket af støv (st: 0-1)
    float st = smoothstep(0.3, 0.62, n2.x * 0.45 + n3.x * 0.3 + b.x * 0.25);
    float kant = (1.0 - smoothstep(br * 0.6, br * 1.2, e)) * (0.15 + 0.85 * st);
    // Sandet: under en blød flade. Det dækker trinnene i det lave og mest, hvor fotoet er mørkt.
    vec3 s1 = pStoejG(en * 0.21 + 9.1);
    float over = (0.13 * n2.x + 0.12 * n1.x + 0.05 * n3.x + (fq - 0.5) * T * 0.8 + 0.045 * dB) - (0.17 * s1.x + (0.5 - f) * 0.4);
    pSand = vis * (1.0 - smoothstep(-0.007, 0.007 + 0.1 * fod, over));
    float klippe = vis * (1.0 - pSand);
    pDel = klippe;
    pKant = klippe * kant;
    // Hældningen: fladerne ligger næsten vandret (landskabets hældning trækkes fra), kanterne er stejle
    vec2 ud = g / gl;
    pG = klippe * (mix(-0.75 * min(gl, 0.5), min(T / br, 1.1), kant) * ud + (b.yz - 0.5) * 0.14);
    // Skyggen fra det næste trin op mod Solen, regnet af afstanden og trinnets højde
    float ls = max(length(solT.xz), 1e-3);
    float dn = dot(ud, vec2(solT.x, -solT.z) / ls);
    float sl = min(T, 0.06) * (0.1 + 0.9 * st) * min(ls / max(solN, 0.05), 7.0) * max(dn, 0.0);
    pSk = 1.0 - vis * (1.0 - 0.8 * pSand) * smoothstep(-0.004, 0.008, sl - e);
    pAO = 1.0 - klippe * 0.35 * st * (1.0 - smoothstep(0.0, br + 0.035, e));
    // Farven: fladerne lyse af støv, lag for lag lidt forskellige, og lysest ude ved kanten, hvor vinden har fejet dem
    pAlb = mix(1.0, (0.96 + 0.2 * b.w + 0.1 * (1.0 - smoothstep(0.0, 0.05, e2))) * mix(1.0, 0.8, kant), klippe);
    // Vindbølgerne i sandet (ca. 9 cm mellem kammene)
    float bv = 1.0 - smoothstep(0.012, 0.04, fod);
    if (pSand * bv > 0.0) {
      vec2 bd = normalize(vec2(0.86, 0.5) + 0.7 * (s1.yz));
      float fa = dot(en, vec2(0.86, 0.5)) * 70.0 + 9.0 * n2.x + 3.0 * n3.x + 6.0 * n1.x;
      pG += pSand * bv * (0.1 + 0.22 * s1.x) * (cos(fa) + 0.35 * cos(2.0 * fa + 0.8)) * bd;
    }
    pAlb = mix(pAlb, 0.72, pSand);
  }`;
// Lyset på stenene i 3D (js/maaner/blokke.js): som på jorden, med landskabets skygge i lag 0 og lyset, som den
// solbeskinnede jord kaster op på siderne, så skyggesiden ikke er sort
const BLOK_HOVED_MARS = /* glsl */ `
  ${LAG_GLSL}
  ${HIMMEL_GLSL}
  uniform sampler2D tS0, tA0;
  uniform float uAO, uSkygger;
  uniform vec2 uSted;`;
const BLOK_LYS_MARS = (gale) => /* glsl */ `${gale ? `
  uniform vec4 uRover;
  uniform sampler2D tRover;
  uniform mat4 uRoverM;
  // Roverens skygge på stenene (Hos Curiosity)
  float roverSk(vec3 rel) {
    vec3 l = (uRoverM * vec4(rel, 1.0)).xyz * 0.5 + 0.5;
    if (uRover.w <= 0.0 || any(lessThan(l.xy, vec2(0.0))) || any(greaterThan(l.xy, vec2(1.0))) || l.z >= 1.0) return 1.0;
    return step(l.z - 0.0004, texture2D(tRover, l.xy).r);
  }` : ''}
  vec3 blokLys(vec3 n, vec3 rel, vec3 V, float sk, vec3 farve) {
    vec2 u0 = lagUV(bH0, uSted + vec2(rel.x, -rel.z));
    float skJ = mix(1.0, texture2D(tS0, u0).r, uSkygger)${gale ? ' * roverSk(rel)' : ''};
    float ao = texture2D(tA0, u0).r;
    ao = mix(1.0, ao * ao, uAO);
    float i = max(dot(n, uSol), 0.0), ev = max(dot(n, V), 0.0);
    float lys = mix(i, 2.0 * i / (i + ev + 0.05), 0.3);
    vec3 s = sollys();
    return farve * (s * lys * skJ * sk + himmellys() * (0.55 + 0.45 * n.y) * ao + s * max(uSol.y, 0.0) * ${STEN_FRA_JORD.toFixed(2)} * (1.0 - n.y) * mix(0.3, 1.0, skJ));
  }`;

// J: { art ('jezero' eller 'gale'), trin, sten3d, glsl }: flisen, klippen (pladerne eller lagene) og stenene i 3D
const lavFragment = (J) => /* glsl */ `
  uniform sampler2D tF0, tF1, tF2, tF3;   // fotos (grå, 0,5 = lagets middel)
  uniform vec4 bF3;                        // lag 3's foto har sine egne grænser
  uniform sampler2D tS0, tS1, tS2, tS3;   // skyggekort (1 = i sol)
  uniform sampler2D tA0, tA1, tA2, tA3;   // hvor meget af himlen der ses (ambient occlusion, M8c del 3 trin 2)
  uniform float uAO;                       // 0, før kortene er regnet
  uniform float uNaer;                     // 1: stenene helt tæt på tegnes (0 kun til målinger)
  uniform sampler2D tFarve;                // Viking-farverne (stedets kort fra M5b)
  uniform vec4 bFarve;
  uniform float uSkygger;                  // 0, før skyggekortene er regnet
  uniform float uKamH;                     // kameraets højde (m)
  uniform float uStenArt;                  // stenene: 0 plader af sandsten (Gale), 1 kantede sten og klippeflader (Jezero)
  // Roveren (M8c del 2, js/solsystem/rover.js): midten (øst, nord i m), radius uden store sten (m), og w = 1, når den står
  // her. tRover er dybden set fra Solen, og uRoverM går fra vRel (m) til skyggekortet.
  uniform vec4 uRover;
  uniform sampler2D tRover;
  uniform mat4 uRoverM;
  uniform float uRoverPx;                  // 1 / skyggekortets bredde (pixel)
  varying vec2 vEN;
  varying vec3 vRel;
  varying vec3 vN;
  varying float vKlynge;
  ${LAG_GLSL}
  ${HIMMEL_GLSL}
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float stoej(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  vec4 hash4(vec2 p) {
    return fract(sin(vec4(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)), dot(p, vec2(97.3, 53.1)))) * 43758.5453);
  }
  // En stens omrids: et uregelmæssigt ottekantet felt (fire akser, og hver af de otte sider har sin egen afstand, så
  // stenen ikke er symmetrisk). Giver afstanden (1 ved kanten for r = 1) og retningen ud gennem den side, der danner
  // kanten (til hældningen, så stenen får facetter).
  vec3 kant(vec2 v, vec4 b) {
    vec4 wp = 0.75 + 0.6 * fract(b * 7.31 + b.yzwx * 3.7);   // siderne mod +
    vec4 wm = 0.75 + 0.6 * fract(b * 5.17 + b.wxyz * 2.3);   // og mod -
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
#ifdef STEN_FULD
  // ---------- Mellemlaget (M8c del 3 trin 3): sten på ca. 0,5-3 m, der rager op ----------
  // En sten malet på jorden bliver trykket flad, når man ser den på skrå (en sten på 1 m 50 m væk fylder ca. 17 × 8
  // skærmpixel, men malet på jorden kun ca. 17 × 1). Derfor følges synslinjen fra punktet på jorden tilbage mod øjet
  // gennem et gitter af celler med højst én sten hver. Stenen er en ellipsoide (delvis begravet) skåret af fem flader,
  // så den bliver kantet, og strålen rammer den præcist (regnet, ingen opslag i kort). Stenene ligger helt inde i deres
  // celle, så den første sten, strålen rammer fra øjets side, er den nærmeste.
  // Jorden mellem øjet og punktet regnes som en ret linje, så strålens højde over jorden er uKamOp · u / afstanden.
  uniform float uMellem;   // 1: mellemlaget tegnes (0 kun til målinger)
  uniform vec2 uSted;      // stedet i kraterets retninger (m)
  uniform vec3 uKam;       // kameraet (m, som vRel: øst, op, syd)
  uniform float uKamOp;    // kameraets højde over jorden lige under det (m)
  // Facetterne (normalen i den skalerede kugle, hvor stenen er en enhedskugle)
  const vec3 F0 = vec3(0.77, 0.26, 0.58), F1 = vec3(-0.62, 0.55, 0.56), F2 = vec3(-0.25, -0.85, 0.46), F3 = vec3(0.47, -0.62, 0.63);
  // Stenen i cellen c (lag med cellestørrelsen str): midten (øst, nord i m), radierne (m: langs, på tværs, op), retningen
  // og de tilfældige tal. Giver false, hvis cellen er tom.
  bool stor(vec2 c, float str, float taet0, float rMin, float rMaks, out vec2 p, out vec3 rad, out vec2 rv, out vec4 b) {
    vec4 a = hash4(c + str * 3.17);
    b = hash4(c + str * 5.31 + 11.0);
    float kl = stoej(c * str * 0.05 + 7.0);                      // klynger (ca. 20 m)
    if (a.z > taet0 * (0.25 + 1.5 * kl * kl)) return false;
    p = (c + 0.25 + 0.5 * a.xy) * str;
    float r = mix(rMin, rMaks, b.x * b.x);                        // potenslov: få store
    if (length(p - uSted) < r + 1.2) return false;               // ingen sten, hvor man står
    if (uRover.w > 0.0 && length(p - uRover.xy) < r + uRover.z) return false; // og ikke under roveren${J?.sten3d ? `
    if (length(p - uSted) < ${MELLEM_FRA.toFixed(1)}) return false; // (her er stenene i 3D)` : ''}
    float op = uStenArt > 0.5 ? 0.8 + 0.5 * a.w : 0.5 + 0.4 * a.w; // Gale: flade plader, Jezero: højere sten
    rad = vec3(r, r * (0.55 + 0.45 * b.y), r * op);
    rv = normalize(b.zw - 0.5 + 1e-3);
    return true;
  }
  // Strålen (o + u·w, k·u) fra punktet på jorden mod øjet. Giver u, hvor den rammer stenen fra øjets side (-1: ingen), og
  // normalen (øst, op, syd).
  float ram(vec2 o, vec2 w, float k, vec2 p, vec3 rad, vec2 rv, vec4 b, out vec3 nrm) {
    vec2 tv = vec2(-rv.y, rv.x);
    vec2 q = o - p;
    vec3 O = vec3(dot(q, rv), dot(q, tv), 0.3 * rad.z) / rad;   // (midten ligger 30 % under jorden)
    vec3 D = vec3(dot(w, rv), dot(w, tv), k) / rad;
    float A = dot(D, D), B = dot(O, D), C = dot(O, O) - 1.0;
    float disk = B * B - A * C;
    if (disk <= 0.0) return -1.0;
    float sq = sqrt(disk);
    float lo = (-B - sq) / A, hi = (-B + sq) / A;
    vec3 ns = O + hi * D;                                          // (normalen i kuglen)
    vec4 dk = 0.5 + 0.4 * vec4(b.x, fract(b.y * 7.0), fract(b.z * 5.0), fract(b.w * 3.0));
    vec2 spejl = sign(fract(b.yx * 13.0) - 0.5); // (facetterne spejles, så stenene ikke har samme form)
    for (int i = 0; i < 5; i++) {
      vec3 f = i == 0 ? F0 : i == 1 ? F1 : i == 2 ? F2 : i == 3 ? F3 : vec3(0.0, 0.0, 1.0);
      f.xy *= spejl;
      float d = i == 0 ? dk.x : i == 1 ? dk.y : i == 2 ? dk.z : i == 3 ? dk.w : 0.45 + 0.5 * fract(b.w * 11.0);
      float fd = dot(f, D), fo = dot(f, O) - d;
      if (abs(fd) < 1e-5) { if (fo > 0.0) return -1.0; continue; }
      float uf = -fo / fd;
      if (fd > 0.0) { if (uf < hi) { hi = uf; ns = f; } }
      else lo = max(lo, uf);
    }
    if (hi < lo || hi < 0.0) return -1.0;
    vec3 nl = ns / rad;
    vec2 ne = nl.x * rv + nl.y * tv;
    nrm = normalize(vec3(ne.x, nl.z, -ne.y));
    return hi;
  }
  // Følg strålen gennem lagets celler fra øjets side (højst N celler). Giver u for den nærmeste sten (-1: ingen).
  float ramLag(vec2 G, vec2 w, float k, float umaks, float str, float taet0, float rMin, float rMaks, int N, out vec3 nrm, out vec4 bh) {
    vec2 S = (G + w * umaks) / str;
    vec2 dir = -w;
    vec2 cel = floor(S);
    vec2 st = vec2(dir.x >= 0.0 ? 1.0 : -1.0, dir.y >= 0.0 ? 1.0 : -1.0);
    vec2 tD = 1.0 / max(abs(dir), vec2(1e-5));
    vec2 tM = vec2(dir.x >= 0.0 ? cel.x + 1.0 - S.x : S.x - cel.x, dir.y >= 0.0 ? cel.y + 1.0 - S.y : S.y - cel.y) * tD;
    float tEnd = umaks / str;
    for (int i = 0; i < 12; i++) {
      if (i >= N) break;
      vec2 p; vec3 rad; vec2 rv; vec4 b;
      if (stor(cel, str, taet0, rMin, rMaks, p, rad, rv, b)) {
        float u = ram(G, w, k, p, rad, rv, b, nrm);
        if (u >= 0.0) { bh = b; return u; }
      }
      if (min(tM.x, tM.y) > tEnd) break;
      if (tM.x < tM.y) { tM.x += tD.x; cel.x += st.x; } else { tM.y += tD.y; cel.y += st.y; }
    }
    return -1.0;
  }
#endif${J ? `
#ifndef STEN_FULD
  uniform vec3 uKam;
#endif
  ${detaljeHoved(J.art, J.trin)}
  ${detaljeFragment(J.trin)}
  ${J.glsl}
  ${J.art === 'gale' ? LAGENE_GLSL : PLADER_GLSL}` : ''}
  void main() {
    vec2 en = vEN;
    float fod = max(length(fwidth(en)), 0.02); // m pr. skærmpixel
    vec2 u0 = lagUV(bH0, en), u1 = lagUV(bH1, en), u2 = lagUV(bH2, en), u3 = lagUV(bH3, en);
    float w0 = kantV(u0), w1 = kantV(u1), w2 = kantV(u2);
    vec3 n = normalize(vN);
    // Fotoet (det skarpeste lag, der dækker stedet, og højst to lag, hvor de glider over i hinanden)
    float f;
    if (w0 >= 0.999) f = texture2D(tF0, u0).r;
    else {
      if (w1 >= 0.999) f = texture2D(tF1, u1).r;
      else {
        f = w2 >= 0.999 ? texture2D(tF2, u2).r : texture2D(tF3, lagUV(bF3, en)).r;
        if (w2 > 0.0 && w2 < 0.999) f = mix(f, texture2D(tF2, u2).r, w2);
        if (w1 > 0.0) f = mix(f, texture2D(tF1, u1).r, w1);
      }
      if (w0 > 0.0) f = mix(f, texture2D(tF0, u0).r, w0);
    }
    float rel = 2.0 * f;
    // Mellemlaget (se ramLag): to lag af celler. A: 3 m, sten 0,15-0,7 m i radius. B: 9 m, 0,6-1,6 m, færre.
    // Et lag tegnes ud til 70 m (A) og 250 m (B), og så længe en sten på ca. 0,5 m (A) eller 1,2 m (B) er mindst ca. 3 pixel
    // høj på skærmen (længere væk er de næsten usynlige og koster mest, for strålen skal gennem flest celler).
    vec3 stenNrm = vec3(0.0, 1.0, 0.0);
    vec4 stenB = vec4(0.5);
    float stenU = -1.0;
#ifdef STEN_FULD
    vec2 tilOje = uSted + vec2(uKam.x, -uKam.z) - en;
    float dH = length(tilOje);
    float pa = length(fwidth(normalize(vRel - uKam))); // radianer pr. pixel
    float kOje = uKamOp / max(dH, 0.01);
    bool mellem = uMellem > 0.5 && dH > ${J?.sten3d ? (MELLEM_FRA - 2).toFixed(1) : '1.0'} && dH < 250.0 && uKamOp < 50.0;
    if (mellem && dH < 70.0 && 0.5 > 3.0 * dH * pa) {
      vec2 w = tilOje / dH;
      vec3 nr; vec4 bb;
      float u = ramLag(en, w, kOje, min(0.9 / kOje + 0.8, dH - 0.5), 3.0, 0.75, 0.15, 0.7, ${LAV_KVALITET ? 5 : 8}, nr, bb);
      if (u >= 0.0) { stenU = u; stenNrm = nr; stenB = bb; }
      if (dH < 250.0 && 1.2 > 3.0 * dH * pa) {
        float uB = ramLag(en, w, kOje, min(2.2 / kOje + 1.8, dH - 0.5), 9.0, 0.18, 0.6, 1.6, ${LAV_KVALITET ? 4 : 6}, nr, bb);
        if (uB > stenU) { stenU = uB; stenNrm = nr; stenB = bb; }
      }
    }
#endif
    // Detaljer helt tæt på (under fotoets skarphed, M8c del 3 trin 1): sten og grus, tegnet af programmet efter rovernes
    // fotos (fotoet fra kredsløb har 25 cm pr. pixel). Tre lag af celler med højst én sten hver: store (0,9 m) og små
    // (0,28 m) sten og ved Jezero flade, lyse klippeflader i niveau med jorden (1,8 m). Størrelsen følger en potenslov
    // (mange små, få store), og stenene ligger i klynger efter en grov støj og fotoets lysstyrke (klippe er lysere end
    // mørkt sand). Hvert lag tegnes, så længe dets celler er store nok på skærmen, så de store sten ses længst væk.
    // Hver sten ligger helt inde i sin celle, så kun cellen selv kan have en sten i punktet, og skyggen kan kun komme
    // fra cellen og de tre naboer mod Solen (4 celler pr. lag i stedet for 9: det første forsøg var ca. 5 gange dyrere).
    float stenAlb = 1.0, stenGraa = 0.0, stenSk = 1.0, stenH0 = 0.0;
    vec2 stenN = vec2(0.0);
    float naer = 1.0 - smoothstep(0.012, 0.09, fod); // (til gruset)
    float jez = step(0.5, uStenArt);${J?.sten3d ? `
#if 0 // (stenene er i 3D og gruset i flisen)` : ''}
    if (uNaer > 0.5 && stenU < 0.0 && fod < ${J ? '0.144' : '0.16 + 0.3 * jez'}) {
      float klynge = smoothstep(0.3, 0.8, vKlynge + (f - 0.5) * 1.2);
      vec2 solV = vec2(uSol.x, -uSol.z);
      float cotSol = length(solV) / max(uSol.y, 0.06);
      vec2 vaek = -solV / max(length(solV), 1e-4); // skyggens retning (øst, nord)
      vec2 mot = vec2(solV.x >= 0.0 ? 1.0 : -1.0, solV.y >= 0.0 ? 1.0 : -1.0); // nabocellerne mod Solen
      float stenH = 0.0, skygge = 0.0, fodM = 0.0;
#ifdef STEN_FULD
      for (int lag = 0; lag < 3; lag++) {
#else
      for (int li = 0; li < 2; li++) { // (tablet: uden de små sten)
        int lag = li * 2;
#endif
        if (lag == 2 && jez < 0.5) break;${J ? `
        if (lag > 0) break; // (Jezero: kun de store malede sten, gruset er i flisen og klippen i plader())` : ''}
        float str = lag == 0 ? 0.9 : lag == 1 ? 0.28 : 1.8;     // cellernes størrelse (m)
        float vis = 1.0 - smoothstep(0.06, 0.16, fod / str);    // til ca. 6-16 pixel pr. celle
        if (vis <= 0.0) continue;
        vec2 q = en / str + float(lag) * 17.3;
        vec2 ci = floor(q);
        for (int k = 0; k < 4; k++) {
          if (lag == 2 && k > 0) break; // (klippefladerne er flade og kaster ingen skygge)
          vec2 c = ci + (k == 1 ? vec2(mot.x, 0.0) : k == 2 ? vec2(0.0, mot.y) : k == 3 ? mot : vec2(0.0));
          vec4 a = ${J ? 'pHash4(c + 91.7)' : 'hash4(c)'};
          float taet = lag == 2 ? 0.35 + 0.3 * klynge : mix(0.04, lag == 0 ? 0.55 : 0.75, klynge);
          if (a.z > taet) continue;
          vec4 b = fract(a.wxyz * 7.31 + a.yzwx * 3.17);
          vec2 p = c + 0.3 + 0.4 * a.xy;
          // potenslov: de fleste er små, enkelte fylder næsten cellen (radius højst 0,3 celle)
          float r = lag == 2 ? 0.17 + 0.13 * b.x : 0.07 + 0.23 * b.x * b.x * b.x;
          vec2 d = q - p;
          // Gale: flade plader af sandsten (lave, flad top, skarp kant, lidt skrå). Jezero: højere, kantede sten.
          float hM = lag == 2 ? 0.0 : r * str * (jez > 0.5 ? 0.55 + 0.4 * a.w : 0.2 + 0.3 * a.w); // højden (m)
          if (k == 0) {
            vec2 rv = normalize(b.zw - 0.5 + 1e-3);
            mat2 R = mat2(rv.x, -rv.y, rv.y, rv.x);
            vec3 m = kant(R * d, b);
            float t = 1.0 - m.x / r; // 1 i midten, 0 ved kanten
            if (t > 0.0) {
              if (lag == 2) {
                if (stenH <= 0.0) {
                  stenAlb = mix(stenAlb, 1.35 + 0.35 * a.w, vis * smoothstep(0.0, 0.08, t));
                  stenGraa = mix(stenGraa, 0.25, vis);
                }
              } else if (t * hM > stenH) {
                float k2 = jez > 0.5 ? sqrt(t) : smoothstep(0.0, 0.18, t);
                stenH = max(k2 * hM, 1e-4);
                // hældningen: fladen, der danner kanten (så stenene får facetter), og en skrå top på pladerne
                float dk = jez > 0.5 ? 0.5 / sqrt(max(t, 0.04)) : (1.0 - k2) * ${J?.art === 'gale' ? '2.5' : '6.0'};
                vec2 g = (m.yz * R) * dk * hM / (r * str);
                if (jez < 0.5) g += (b.zw - 0.5) * 0.5 * smoothstep(0.1, 0.3, t);
                stenN = clamp(g, -3.0, 3.0) * vis;
                // farven: mørkere og mere grå end sandet (som på fotoerne), nogle lysere
                stenAlb = mix(1.0, jez > 0.5 ? ${J ? '0.85 + 0.45' : '0.5 + 0.35'} * a.w : ${J?.art === 'gale' ? '0.9 + 0.35' : '0.72 + 0.4'} * a.w, vis);
                stenGraa = vis * (jez > 0.5 ? ${J ? '0.4' : '0.7'} : ${J?.art === 'gale' ? '0.12' : '0.45'});
              }
            } else if (hM > 0.0) fodM = max(fodM, vis * (1.0 - smoothstep(0.0, 0.3, -t))); // lidt mørkere ved foden
          }
          if (hM > 0.0) {
            // skyggen på jorden væk fra Solen: stenen trukket ud som en kapsel (højst én celle lang)
            float L = min(hM * cotSol / str, 1.0);
            float sa = clamp(dot(d, vaek) / max(L, 1e-4), 0.0, 1.0);
            float ds = length(d - vaek * L * sa) / (r * (0.95 - 0.35 * sa));
            skygge = max(skygge, vis * (1.0 - smoothstep(0.85, 1.05, ds)));
          }
        }
      }
      if (stenH <= 0.0) {
        stenSk = 1.0 - 0.92 * skygge * smoothstep(0.0, 0.08, uSol.y);
        stenAlb *= 1.0 - 0.14 * fodM;
      }
      n = normalize(n + vec3(stenN.x, 0.0, -stenN.y));
      stenH0 = stenH;
    }${J?.sten3d ? `
#endif` : ''}
    if (stenU >= 0.0) { naer = 0.0; n = stenNrm; }
${J ? `    // Jorden tæt på: flisen (sand og grus) og klippepladerne. Solens retning regnes i forhold til jordens hældning, så de små
    // skygger også passer på skråningen ved randen.
    float solN = dot(n, uSol);
    vec3 solT = uSol - n * solN;
    float wJord = uNaer * (stenU < 0.0 && stenH0 <= 0.0 ? 1.0 : 0.0);
    detaljer(en, fod, length(uKam - vRel), vec3(solT.x, max(solN, 0.0), solT.z), wJord);
${J.art === 'gale' ? `    lagene(en, f, fod, vRel.y, vec2(-n.x, n.z) / max(n.y, 0.2), solT, solN, wJord);
    float flise = mix(0.8, 0.22, pSand); // (kun lidt af klippens revner i sandet)
    rel *= stenAlb * pAlb * (1.0 + 0.22 * dB * flise);
    stenGraa = max(stenGraa, max(0.22 * pSand, 0.35 * pKant));
    dSk = mix(dSk, 1.0, 0.7 * pSand);
    dAO = mix(dAO, 1.0, 0.7 * pSand);
` : `    plader(en, f, fod, solT, solN, wJord);
    float flise = mix(0.85, 0.55, pDel); // (mindre grus på klippen)
    rel *= stenAlb * pAlb * (1.0 + 0.3 * dB * flise);
    stenGraa = max(stenGraa, max(0.3 * pDel, 0.45 * smoothstep(0.2, 0.6, dB)));
`}    n = normalize(n + vec3(-dG.x * flise - pG.x, 0.0, dG.y * flise + pG.y));
` : `    float korn = stoej(en * 40.0) * 0.6 + stoej(en * 113.0) * 0.4;
    rel *= mix(1.0, 0.8 + 0.4 * korn, naer) * stenAlb;
    n = normalize(n + naer * 0.12 * vec3(korn - 0.5, 0.0, stoej(en * 40.0 + 5.0) - 0.5));
`}    // Farven: mørkt sand er gråbrunt, lys sten og støv rødbrune (lysstyrken fra fotoet), og Viking-kortet giver en
    // svag tone fra egn til egn (ca. 10 km)
    vec3 viking = textureLod(tFarve, lagUV(bFarve, en), 4.0).rgb;
    vec3 tone = viking / max(dot(viking, vec3(0.3, 0.59, 0.11)), 1e-3) / vec3(1.42, 0.88, 0.62);
    vec3 c = mix(vec3(0.07, 0.06, 0.055), vec3(0.18, 0.118, 0.078), smoothstep(0.35, 1.0, rel));
    c = mix(c, vec3(0.30, 0.20, 0.13), smoothstep(1.0, 1.7, rel));
    c *= mix(vec3(1.0), clamp(tone, 0.6, 1.6), 0.5);${J ? `
    c *= ${J.art === 'gale' ? 'vec3(1.5, 1.72, 1.8); // (målt mod Curiositys foto fra Naukluft)\n    c *= mix(vec3(1.0), vec3(1.12, 0.97, 0.84), pSand); // (sandet er gråbrunt)' : 'vec3(0.76, 0.66, 0.6); // (mørkere og rødere, målt mod Perseverances foto fra landingsstedet)'}` : ''}
    c = mix(c, vec3(dot(c, vec3(0.3, 0.59, 0.11))) * vec3(1.08, 1.0, 0.94), stenGraa); // stenene er mere grå end sandet
    if (stenU >= 0.0) c = mix(c, vec3(dot(c, vec3(0.3, 0.59, 0.11))) * vec3(1.08, 1.0, 0.94), 0.5) * (jez > 0.5 ? 0.55 + 0.35 * stenB.w : 0.7 + 0.4 * stenB.w);
    // Skygger fra bjerge og bakker
    float sk;
    if (w0 >= 0.999) sk = texture2D(tS0, u0).r;
    else {
      if (w1 >= 0.999) sk = texture2D(tS1, u1).r;
      else {
        sk = w2 >= 0.999 ? texture2D(tS2, u2).r : texture2D(tS3, u3).r;
        if (w2 > 0.0 && w2 < 0.999) sk = mix(sk, texture2D(tS2, u2).r, w2);
        if (w1 > 0.0) sk = mix(sk, texture2D(tS1, u1).r, w1);
      }
      if (w0 > 0.0) sk = mix(sk, texture2D(tS0, u0).r, w0);
    }
    // Himlen, der ses fra punktet (mørkere i sprækker og lavninger): samme lag som skyggerne
    float ao = 1.0;
    if (uAO <= 0.0) {}
    else if (w0 >= 0.999) ao = texture2D(tA0, u0).r;
    else {
      if (w1 >= 0.999) ao = texture2D(tA1, u1).r;
      else {
        ao = w2 >= 0.999 ? texture2D(tA2, u2).r : texture2D(tA3, u3).r;
        if (w2 > 0.0 && w2 < 0.999) ao = mix(ao, texture2D(tA2, u2).r, w2);
        if (w1 > 0.0) ao = mix(ao, texture2D(tA1, u1).r, w1);
      }
      if (w0 > 0.0) ao = mix(ao, texture2D(tA0, u0).r, w0);
    }
    ao = mix(1.0, ao * ao, uAO);
    sk = mix(1.0, sk, uSkygger) * stenSk;
${J ? `    sk *= mix(0.28, 1.0, dSk) * mix(0.25, 1.0, pSk)${J.sten3d ? ' * blokSkygge(vRel, 0.01)' : ''};
    ao *= mix(1.0, dAO, 0.7) * pAO;
${J.art === 'gale' ? '' : `#if 0 // (roveren står kun i Gale: ét billede mindre i shaderen)
`}` : ''}    // Roverens skygge (4 opslag i dens skyggekort fra Solen) og mindre lys fra himlen lige under den
    if (uRover.w > 0.0) {
      vec4 lp = uRoverM * vec4(vRel, 1.0);
      vec3 l = lp.xyz * 0.5 + 0.5;
      if (all(greaterThan(l.xy, vec2(0.0))) && all(lessThan(l.xy, vec2(1.0))) && l.z < 1.0) {
        float o = 0.5 * uRoverPx, lys = 0.0;
        lys += step(l.z - 0.0004, texture2D(tRover, l.xy + vec2(-o, -o)).r);
        lys += step(l.z - 0.0004, texture2D(tRover, l.xy + vec2(o, -o)).r);
        lys += step(l.z - 0.0004, texture2D(tRover, l.xy + vec2(-o, o)).r);
        lys += step(l.z - 0.0004, texture2D(tRover, l.xy + vec2(o, o)).r);
        sk *= lys * 0.25;
      }
      ao *= mix(0.45, 1.0, smoothstep(0.9, 2.3, length(en - uRover.xy)));
    }
${J?.art === 'jezero' ? `#endif
` : ''}#ifdef STEN_FULD
    if (mellem && stenU < 0.0 && sk > 0.02 && uSol.y > 0.03 && dH < 150.0) {
      vec2 solV2 = vec2(uSol.x, -uSol.z);
      float lv = max(length(solV2), 1e-4);
      vec2 sw = solV2 / lv;
      float ks = uSol.y / lv;
      vec3 nr; vec4 bb;
      float ssk = 1.0;
      if (dH < 50.0 && ramLag(en, sw, ks, min(0.9 / ks + 0.8, 24.0), 3.0, 0.75, 0.15, 0.7, ${LAV_KVALITET ? 3 : 5}, nr, bb) >= 0.0) ssk = 0.08;
      else if (ramLag(en, sw, ks, min(2.2 / ks + 1.8, 45.0), 9.0, 0.18, 0.6, 1.6, ${LAV_KVALITET ? 3 : 4}, nr, bb) >= 0.0) ssk = 0.08;
      sk *= mix(1.0, ssk, smoothstep(0.03, 0.08, uSol.y));
    }
#endif
    float i = max(dot(n, uSol), 0.0);
    vec3 V = normalize(-vRel);
    float ev = max(dot(n, V), 0.0);
    float lys = mix(i, 2.0 * i / (i + ev + 0.05), 0.3); // mat støv og sten (Lambert og lidt Lommel-Seeliger)
    vec3 ud = c * (sollys() * lys * sk + himmellys() * (0.55 + 0.45 * n.y) * ao);
    // Sten: lyset, som den solbeskinnede jord kaster op på siderne (ellers er skyggesiden næsten sort)
    if (stenU >= 0.0 || stenH0 > 0.0) ud += c * sollys() * max(uSol.y, 0.0) * ${J ? STEN_FRA_JORD.toFixed(2) : '0.22'} * (1.0 - n.y);
    // Dis: luften mellem kameraet og stedet (optisk dybde efter skalahøjden)
    float L = length(vRel);
    float hm = uKamH + 0.5 * vRel.y;
    float tauVej = uTau / ${SKALAHØJDE.toFixed(1)} * L * exp(-(hm - ${TAU_HØJDE.toFixed(1)}) / ${SKALAHØJDE.toFixed(1)});
    float T = exp(-tauVej);
    vec3 vv = normalize(vRel);
    ud = ud * T + himmel(vec3(vv.x, max(vv.y, 0.0), vv.z)) * (1.0 - T);
    gl_FragColor = vec4(ud, 1.0);
  }`;

// Himlen: en kuppel om kameraet med Solen og månerne. Om natten ses stjernerne igennem.
const HIMMEL_VERTEX = /* glsl */ `
  varying vec3 vRet;
  void main() {
    vRet = position;
    vec4 p = modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewMatrix * p;
  }`;
const HIMMEL_FRAGMENT = /* glsl */ `
  uniform vec4 uMaane[2];      // retning (xyz) og vinkelradius (w)
  uniform vec4 uMaaneLys[2];   // retningen fra månen mod Solen (xyz) og om den er i Mars' skygge (w = 0)
  varying vec3 vRet;
  ${HIMMEL_GLSL}
  void main() {
    vec3 v = normalize(vRet);
    vec3 c = himmel(v);
    float alfa = clamp(dot(c, vec3(0.3, 0.59, 0.11)) * 30.0, 0.0, 1.0);
    // Solen: en skive på 0,35° (lys nok til at gløde) og en lille strålekrans
    float mu = dot(v, uSol);
    float vinkel = acos(clamp(mu, -1.0, 1.0));
    float bred = max(fwidth(vinkel), 1e-5);
    float skive = 1.0 - smoothstep(${SOL_RADIUS.toFixed(6)} - bred, ${SOL_RADIUS.toFixed(6)} + bred, vinkel);
    vec3 solFarve = sollys();
    // Skiven, en lille strålekrans og et bredere skær af støvet omkring Solen. Skæret står her, fordi gløden (bloom) er
    // slået fra, mens man står (L1)
    c += solFarve * skive * 14.0 + solFarve * (0.5 * exp(-vinkel * 50.0) + 0.06 * exp(-vinkel * 9.0)) * smoothstep(-0.02, 0.02, uSol.y);
    alfa = max(alfa, skive);
    // Månerne: kugler belyst af Solen (mørke som asfalt), svækket af luften foran
    for (int k = 0; k < 2; k++) {
      vec3 m = uMaane[k].xyz;
      float r = uMaane[k].w;
      float a = acos(clamp(dot(v, m), -1.0, 1.0));
      float b = max(fwidth(a), 1e-5);
      float d = 1.0 - smoothstep(max(r - b, 0.0), r + b, a);
      if (d <= 0.0) continue;
      // Normalen på kuglen i det punkt, man ser
      vec3 vinkelret = v - m * dot(v, m);
      float x = clamp(length(vinkelret) / max(r, 1e-6), 0.0, 1.0);
      vec3 nn = normalize(-m * sqrt(1.0 - x * x) + normalize(vinkelret + 1e-9) * x);
      float lysM = max(dot(nn, uMaaneLys[k].xyz), 0.0) * uMaaneLys[k].w;
      float tM = exp(-uTau / (max(m.y, 0.0) + 0.05));
      vec3 mc = vec3(0.16, 0.135, 0.11) * 2.6 * lysM * tM;
      c = mix(c, c * (1.0 - tM * 0.6) + mc, d);
      alfa = max(alfa, d * clamp(0.5 + dot(mc, vec3(4.0)), 0.0, 1.0));
    }
    gl_FragColor = vec4(c / max(alfa, 1e-3), alfa);
  }`;

// data: kraterets JSON fra lav_landskab.py. hent(navn, færdig, valg) fra js/solsystem/hent.js (Mars giver en, der
// henter med Stå på Mars som ejer, så billederne kan slettes fra grafikkortet, når man letter, se frigiv()).
// bredde: stedets bredde (grader) til Solens bane. deklination: Solens deklination (grader).
// Nettet, lagene, skyggerne og AO er den fælles motor (js/solsystem/landskab-kerne.js, spor Måner L1).
// fri: { sted: [bredde, længde, m] }, ingen sten i 3D så tæt på punktet (roveren).
export function lavLandskab({ renderer, data, hent, krater, deklination = 0, fri: friSteder = {} }) {
  const gruppe = new THREE.Group();
  const [b0, l0] = data.ref;
  const fri = Object.fromEntries(Object.entries(friSteder).map(([id, [b, l, m]]) => [id, [data.R * Math.cos(THREE.MathUtils.degToRad(b0)) * THREE.MathUtils.degToRad(l - l0), data.R * THREE.MathUtils.degToRad(b - b0), m]]));
  const maks = renderer.capabilities.maxTextureSize;
  const anisotropi = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const kerne = lavKerne({ renderer, R, bred: '0.0062', maks: MAKS, hMaks: () => data.hMaks, regneSenere: true });
  const { tom, hvid } = kerne;
  const u = {
    ...kerne.u,
    uTau: { value: TAU },
    uStenArt: { value: krater === 'jezero' ? 1 : 0 },
    uNaer: { value: 1 }, uMellem: { value: 1 },
    tFarve: { value: tom }, bFarve: { value: new THREE.Vector4(0, 0, 1, 1) }, bF3: { value: new THREE.Vector4(0, 0, 1, 1) },
    uRover: { value: new THREE.Vector4() }, tRover: { value: hvid }, uRoverM: { value: new THREE.Matrix4() }, uRoverPx: { value: 1 / 1024 },
  };
  // Flisen og stenene i 3D (Normal og Høj, ikke Tablet). Grafiktrinnet læses her, når landskabet bygges.
  let J = null, blokke = null;
  if (krater === 'jezero' || krater === 'gale') {
    Object.assign(u, { tDetalje: { value: tom }, uDetalje: { value: 0 } });
    blokke = lavBlokke({ renderer, m: krater, u, R, hoved: BLOK_HOVED_MARS, lys: BLOK_LYS_MARS(krater === 'gale'), regneSenere: true });
    Object.assign(u, blokke.uniforms);
    const trin = DETALJE_TRIN();
    J = { art: krater, trin: { ...trin, lod: trin.aniso < 4 }, sten3d: BLOKKE_TRIN().til, glsl: blokke.glsl };
    gruppe.add(blokke.gruppe);
  }
  const mat = new THREE.ShaderMaterial({ uniforms: u, vertexShader: lavVertex(J), fragmentShader: lavFragment(J), defines: STEN_FULD ? { STEN_FULD: '' } : {} });
  mat.extensions = { derivatives: true };
  // Nettet laves først, når kameraet står stille over stedet (lavNet, mars.js), ikke midt i flyvningen ned
  let harNet = false;
  const lavNet = () => { if (!harNet) { harNet = true; kerne.lavNet(mat, gruppe); } };

  // Himlen
  const hu = {
    uSol: u.uSol, uTau: u.uTau,
    uMaane: { value: [new THREE.Vector4(), new THREE.Vector4()] },
    uMaaneLys: { value: [new THREE.Vector4(), new THREE.Vector4()] },
  };
  const himmelMat = new THREE.ShaderMaterial({
    uniforms: hu, vertexShader: HIMMEL_VERTEX, fragmentShader: HIMMEL_FRAGMENT,
    side: THREE.BackSide, transparent: true, depthWrite: false,
  });
  const himmel = new THREE.Mesh(new THREE.SphereGeometry(500, 96, 48), himmelMat);
  himmel.renderOrder = 10; // efter stjernerne, så de kun ses om natten
  himmel.frustumCulled = false;
  gruppe.add(himmel);

  // ---------- Lagene ----------
  const { sætLag, bounds, højdeVed, højdeVedSted } = kerne;
  // Billednavnene: pc og tablet får den store udgave, tests den lille
  const fotoNavn = (navn, k) => {
    if (TEST_HURTIG) return navn.replace('.jpg', '-lille.jpg');
    if (k === 0 && maks >= 8192 && !LAV_KVALITET) return navn.replace('.jpg', '-8k.jpg');
    return navn;
  };
  const højdeNavn = (navn, global) => (global ? navn.replace('{}', TEST_HURTIG ? '1k' : '2k') : TEST_HURTIG ? navn.replace('.png', '-lille.png') : navn);

  // Formerne på stenene fra Blender (billeder/solsystem/lav_sten.py), hentet én gang
  let stenSvar = null, stenNu = [];
  const hentForm = () => (stenSvar ??= fetch(new URL('landskab/jezero-sten.json', MAPPE)).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).catch((e) => { stenSvar = null; throw e; }));

  let stedId = null;
  let hentId = 0;
  // Gå til et sted: hent lagene (lag 2 og 3 deles af stederne ved samme krater) og kald klar, når alle er hentet.
  // læg(teksturer, videre): lægger de nye kort i grafikkortet lidt ad gangen (mars.js, G1 trin 3, del 3), før de
  // bruges. Ellers skete det hele i det første billede af landskabet (ca. 1,2 s på tabletten ved Jezero).
  function gåTil(id, klar, læg = (teksturer, videre) => videre()) {
    const st = data.steder[id];
    const mit = ++hentId;
    const lag = [data.lag[`${id}0`], data.lag[`${id}1`], data.lag['2'], data.lag['3']];
    const px = TEST_HURTIG ? [512, 512, 512, 1024] : [2048, 2048, 4096, 2048];
    const ny = {}; // teksturerne skiftes først, når alle er hentet (ellers hopper jorden et øjeblik)
    let mangler = 1;
    const ét = () => {
      if (--mangler > 0 || mit !== hentId) return;
      læg(Object.values(ny).filter((t) => t?.isTexture), () => { if (mit === hentId) skift(); });
    };
    const skift = () => {
      stedId = id;
      bredde = THREE.MathUtils.degToRad(st.bredde);
      u.uSted.value.set(st.øst, st.nord);
      lag.forEach((L, k) => sætLag(k, { ...L, px: px[k] }));
      for (const [n, t] of Object.entries(ny)) if (t && u[n]) u[n].value = t;
      kerne.hentet.h0 = ny.h0Billede;
      const L3 = data.lag['3'];
      bounds(u.bF3.value, L3.foto_øst, L3.foto_nord);
      bounds(u.bFarve.value, L3.øst, L3.nord);
      u.uH0.value = højdeVedSted();
      if (J) {
        u.uDetalje.value = ny.tDetalje ? 1 : 0;
        blokke.lavKort();
        stenNu = ny.stenForm && ny.tSten ? [ny.stenForm, ny.tSten] : [];
        blokke.brugSten(...stenNu);
        blokke.læg(kerne.hentet.h0, kerne.lagData[0], [[st.øst, st.nord]], u.uH0.value, fri[id] ?? null);
      }
      opdaterHimmel();
      kerne.nytSted();
      klar?.();
    };
    lag.forEach((L, k) => {
      mangler += 2;
      hent(`${L.global ? '' : 'landskab/'}${højdeNavn(L.højde, L.global)}`, (t) => {
        ny[`tH${k}`] = t;
        if (k === 0) ny.h0Billede = t.image;
        ét();
      }, { farve: false, kanaler: 2, rundt: false, fejl: ét, vendt: true });
      hent(`landskab/${fotoNavn(L.foto, k)}`, (t) => { ny[`tF${k}`] = t; ét(); }, { farve: false, kanaler: 1, anisotropi, rundt: false, fejl: ét, vendt: true });
    });
    if (J) {
      mangler++;
      hent(detaljeFil(krater, J.trin), (t) => { ny.tDetalje = t; ét(); }, { farve: false, anisotropi: Math.min(J.trin.aniso, anisotropi), rundt: 'begge', fejl: ét, vendt: true });
    }
    // Stenene fra Blender (Jezero, kun med sten i 3D): Kan de ikke hentes, bruges formlens (lavForm i blokke.js)
    if (J?.sten3d && BLOKKE[krater].blender) {
      mangler += 2;
      hentForm().then((d) => { ny.stenForm = d; ét(); }, ét);
      hent('landskab/jezero-sten.webp', (t) => { ny.tSten = t; ét(); }, { farve: false, rundt: false, fejl: ét, vendt: true });
    }
    mangler++;
    hent(`mars-${krater}-farve.jpg`, (t) => { ny.tFarve = t; ét(); }, { rundt: false, fejl: ét, vendt: true });
    ét(); // (den første tæller: så kan ét() først nå nul, når alle hentninger er sat i gang)
  }

  // ---------- Tiden, Solen og månerne ----------
  let timer = 9; // lokal soltid
  let dag = 0; // hele døgn siden start (månerne bevæger sig videre fra døgn til døgn)
  const lokal = (øst, nord, op, v) => v.set(øst, op, -nord); // fra (øst, nord, op) til verden
  let bredde = THREE.MathUtils.degToRad(data.steder[Object.keys(data.steder)[0]].bredde);
  const δ = THREE.MathUtils.degToRad(deklination);
  // Retningen mod et punkt på himlen ved timevinkel H og deklination d (fra Mars' midte, som for Solen)
  function himmelRetning(H, d, v) {
    return lokal(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(bredde) - Math.cos(d) * Math.cos(H) * Math.sin(bredde),
      Math.sin(d) * Math.sin(bredde) + Math.cos(d) * Math.cos(H) * Math.cos(bredde), v);
  }
  const hjælp = new THREE.Vector3();
  const tilSol = new THREE.Vector3();
  function opdaterHimmel() {
    const H = ((timer - 12) / 24) * Math.PI * 2;
    himmelRetning(H, δ, u.uSol.value);
    tilSol.copy(u.uSol.value);
    // Månerne: set fra stedet (ikke fra Mars' midte, de er tæt på)
    const op = lokal(0, 0, 1, new THREE.Vector3());
    MÅNER.forEach((m, k) => {
      const Hm = m.fase + ((dag * 24 + timer) / m.periode) * Math.PI * 2;
      const fraMidt = himmelRetning(Hm, 0, hjælp).clone().multiplyScalar(m.afstand);
      const rel = fraMidt.clone().addScaledVector(op, -R / 1000);
      const d = rel.length();
      hu.uMaane.value[k].set(rel.x / d, rel.y / d, rel.z / d, Math.atan(m.radius / d));
      // Mars' skygge: bag Mars set fra Solen og inden for Mars' radius fra skyggens akse
      const bag = fraMidt.dot(tilSol) < 0 && fraMidt.clone().addScaledVector(tilSol, -fraMidt.dot(tilSol)).length() < R / 1000;
      hu.uMaaneLys.value[k].set(tilSol.x, tilSol.y, tilSol.z, bag ? 0 : 1);
    });
    kerne.følgSol(Boolean(stedId));
  }
  opdaterHimmel();

  return {
    gruppe,
    gåTil,
    get sted() { return stedId; },
    get tid() { return timer; },
    // Over 24 (fx når dagen går) tæller et nyt døgn. Under 24 er det klokken i samme døgn (skyderen).
    set tid(t) { dag += Math.floor(t / 24); timer = ((t % 24) + 24) % 24; opdaterHimmel(); },
    sol: u.uSol.value,
    // Hvert billede: himlen følger kameraet, ét skyggekort ad gangen, og kameraets højde (til disen)
    opdater(kamera) {
      himmel.position.copy(kamera.position);
      kerne.opdater(kamera);
      // Stenene (Jezero): kun tæt på jorden
      if (J && stedId) {
        blokke.gruppe.visible = kamera.position.y < 0.4;
        if (blokke.gruppe.visible) blokke.opdater(u.uSol.value, kamera.position, kamera);
      }
    },
    // Før landskabet vises (G1 trin 3, del 3): regn ét helt skyggelag. Giver true, når alle lag er regnet.
    forbered: kerne.forbered,
    lavNet,
    // Shaderne, der regner skyggerne, AO og blokkenes skyggekort (mars.js laver dem, når kameraet står stille)
    regneShadere: [kerne.lavRegneShadere, ...(blokke ? [blokke.lavRegneShadere] : [])],
    // Højden under stedet (m over nulpunktet)
    get højde() { return u.uH0.value; },
    højdeVed,
    get stedEN() { return u.uSted.value; },
    // Til roveren (js/solsystem/rover.js): de uniforms, den deler med jorden (Solen, skyggerne i lag 0) og dens egne
    fælles: { uSol: u.uSol, uTau: u.uTau, tS0: u.tS0, bH0: u.bH0, uSkygger: u.uSkygger, uSted: u.uSted },
    roverU: { uRover: u.uRover, tRover: u.tRover, uRoverM: u.uRoverM, uRoverPx: u.uRoverPx },
    tom: hvid,
    // Kun til tests
    // (til målinger: hver del af stenene og ambient occlusion til og fra)
    // (sten: stenene fra Blender til og fra, stene(fra, til): dem mellem fra og til m fra kameraet)
    stene: (fra, til) => blokke?.stene(fra, til) ?? [],
    stenTest({ naer = true, mellem = true, ao = true, sten = null } = {}) { if (sten !== null) blokke?.brugSten(...(sten ? stenNu : [])); u.uNaer.value = naer ? 1 : 0; u.uMellem.value = mellem ? 1 : 0; u.uAO.value = ao && !kerne.venterAO() ? 1 : 0; },
    test: () => {
      const k = kerne.test();
      return { sted: stedId, tid: timer, højde: u.uH0.value, net: k.net, stykker: k.stykker, skygger: k.skygger, ao: k.ao, stenArt: u.uStenArt.value, groveSkygger: k.groveSkygger, strimler: k.strimler, regner: k.regner, solHøjde: THREE.MathUtils.radToDeg(Math.asin(u.uSol.value.y)), ...(J && { detalje: u.uDetalje.value, blokke: blokke.test() }), måner: hu.uMaane.value.map((m) => ({ højde: THREE.MathUtils.radToDeg(Math.asin(m.y)), kompas: (THREE.MathUtils.radToDeg(Math.atan2(m.x, -m.z)) + 360) % 360, bredde: THREE.MathUtils.radToDeg(2 * m.w) })) };
    },
    // Billederne bruges ikke mere (man er lettet, G1 trin 3): slip dem, så de kan slettes fra grafikkortet. Nettet og
    // shaderne bliver, og gåTil henter billederne igen næste gang.
    frigiv() {
      hentId++;
      stedId = null;
      u.uRover.value.w = 0;
      u.tRover.value = hvid;
      kerne.frigiv();
      u.tFarve.value = tom;
      if (J) { u.tDetalje.value = tom; u.uDetalje.value = 0; blokke.brugSten?.(); stenNu = []; blokke.frigiv(); blokke.frigivKort(); }
    },
    stop() {
      mat.dispose();
      blokke?.stop();
      himmel.geometry.dispose();
      himmelMat.dispose();
      kerne.stop();
    },
  };
}
