// Titans verden (spor Måner L4, docs/drejebog-maaner-landing.md afsnit 6 trin 5-6, 10 og 11): at stå på kanten af
// kløften Vid Flumina ved havet Ligeia Mare og nede ved bugtens bred. Landskabet er den fælles motor
// (js/solsystem/landskab-kerne.js), men uden skyggekort (lyset er diffust, kun AO). Det nye er:
// - Disen indefra (LUFT_GLSL, fælles for himlen, landskabet og kloden i js/maaner/maaneklode.js): Disen bliver tyndere
//   opad (skalahøjden DIS.H) og er DIS.tau tyk lodret (js/data/maaner/titan.js). Tågen regnes langs synslinjen fra
//   kameraet til punktet (ingen fast længde fra kameraet, tjekliste E), så jorden ses svagt fra ca. 30 km, og
//   himlens farver er Huygens' (som i js/maaner/nedtur.js). Udefra (højt oppe) er disen en orange kugle med en lys kant.
// - Jorden (mørk og brun som ved Huygens, lysere lag på kløftens vægge, våd ved bredden og runde sten tæt på) og søen
//   af metan i landskabets shader (ingen ekstra net): Under havets højde lægges nettet fladt, og shaderen tegner en sø:
//   himlen spejlet med Fresnel (metan: brydningsindeks ca. 1,29), mørk nedad, bunden svagt i lavt vand, ringe fra plask
//   og regn og på pc også kysten spejlet (strålen følges hen over landskabet, #define SPEJL).
// - Lagene af dis, man falder igennem (dislag, kun under faldet), og regnen (kontakten "Regn (sjælden)" i
//   laboratoriet).
// Alle navne i shaderne er ASCII. Farverne er lineære, og shaderne slutter med tonemapping og colorspace (som
// nedtur.js), så testene (uden komponisten) og brugerens skærm viser det samme.

import * as THREE from 'three';
import { LAV_KVALITET, TEST_HURTIG } from '../scene3d.js';
import { efterTrin } from '../grafiktrin.js';
import { ØJE, LAG_GLSL, LAG_LÆS_GLSL, netVertex, lavKerne } from '../solsystem/landskab-kerne.js';
import { detaljeHoved, detaljeFragment, detaljeTrin, detaljeFil, DETALJE_TRIN, DETALJE_VERTEX, DETALJE_VERTEX_HOVED } from './detalje.js';
import { lavBlokke } from './blokke.js';
import { døgnPå, solRetning, solBredde, månenAf } from '../data/maaner/staamaaner.js';
import { DIS, REGN } from '../data/maaner/titan.js';
import { TITAN_UDE_GLSL } from '../solsystem/atmosfaere.js';

export { ØJE };
// Efter grafiktrinnet, når Titan bygges (10. december 2026): kysten spejlet i søen (Normal og Høj) og regndråberne
// (Høj: tre gange så mange som Normal, Højs løft 11. december 2026)
const SPEJL = () => !TEST_HURTIG && efterTrin(false, true);
const REGN_ANTAL = () => (TEST_HURTIG ? 300 : efterTrin(1000, 3200, 9600));

// ---------- Disen (fælles GLSL) ----------
// Afstande og højder i km. op: lodret op ved kameraet (verden). Farverne fra Huygens (lineære, som kuplen i nedtur.js):
// ved jorden horisonten (0,27; 0,109; 0,031), lodret op (0,088; 0,038; 0,014) og nedad (0,183; 0,079; 0,024), og lysere
// højere oppe. uLys: lysets styrke efter Solens højde over stedet.
export const LUFT_GLSL = /* glsl */ `
  const float RT = ${(månenAf({ måne: 'titan' }).r).toFixed(2)};
  const float DIS_H = ${DIS.H.toFixed(1)};
  const float DIS_TAU = ${DIS.tau.toFixed(2)};
  uniform vec3 uSol;
  uniform float uLys;
  // Optisk dybde langs en ret linje fra højden h0 til h1 over afstanden L (tætheden aftager med e^(-h/DIS_H), og
  // middeltætheden langs linjen er regnet ud)
  float disVej(float h0, float h1, float L) {
    float a = exp(-max(h0, -1.0) / DIS_H), b = exp(-max(h1, -1.0) / DIS_H);
    float dh = h1 - h0;
    float m = abs(dh) > 0.02 ? (a - b) * DIS_H / dh : 0.5 * (a + b);
    return DIS_TAU / DIS_H * max(m, 0.0) * L;
  }
  // Optisk dybde fra højden h og ud i rummet, mu: sinus til vinklen over den lokale horisont (Chapman, ca. 8,2 vandret)
  float disOp(float h, float mu) {
    return DIS_TAU * exp(-max(h, 0.0) / DIS_H) / sqrt(mu * mu + 0.0149);
  }
  float dagslys(vec3 op) {
    float s = dot(uSol, op);
    return smoothstep(-0.18, 0.25, s) * (0.6 + 0.4 * clamp(s * 2.0, 0.0, 1.0));
  }
  // Disens eget lys i retningen d set fra højden h (inde i disen)
  vec3 disLys(vec3 d, vec3 op, float h) {
    float mu = dot(d, op);
    float t = clamp(h / 160.0, 0.0, 1.0);
    vec3 hz = mix(vec3(0.27, 0.109, 0.031), vec3(0.467, 0.164, 0.044), t);
    vec3 zn = mix(vec3(0.088, 0.038, 0.014), vec3(0.14, 0.06, 0.019), t);
    vec3 dn = mix(vec3(0.183, 0.079, 0.024), vec3(0.40, 0.155, 0.043), t);
    vec3 c = mu >= 0.0 ? mix(hz, zn, pow(mu, 0.55)) : mix(hz, dn, clamp(-mu * 1.4, 0.0, 1.0));
    float s = max(dot(d, uSol), 0.0);
    float oppe = smoothstep(-0.1, 0.12, dot(uSol, op));
    c += vec3(0.20, 0.07, 0.012) * pow(s, 8.0) * oppe;
    c += vec3(0.26, 0.12, 0.035) * pow(s, 80.0) * oppe; // (et lysere skær tæt om Solen)
    return c * dagslys(op) * uLys;
  }
  // Toppen af disen set udefra: n er lodret op ved punktet. Lys på dagsiden, blød grænse til natten, lysere mod kanten
  // og i modlys
  vec3 disUde(vec3 n, vec3 d) {
    float i = dot(n, uSol);
    float e = max(dot(n, -d), 0.0);
    float lys = smoothstep(-0.25, 0.6, i) * (0.75 + 0.35 * (1.0 - e));
    float fremad = 1.0 + 1.6 * pow(max(dot(d, uSol), 0.0), 6.0) * smoothstep(-0.3, 0.1, i);
    return vec3(0.62, 0.30, 0.085) * lys * fremad * uLys;
  }
  // Disens farve i fuldt lys set udefra (til titanUde)
  const vec3 DU_FARVE = vec3(0.65, 0.315, 0.09);
  // Disens farve set fra højden h: inde i disen eller (højt oppe) toppen af disen udefra
  vec3 disFarve(vec3 d, vec3 op, float h, vec3 n) {
    return mix(disLys(d, op, h), disUde(n, d), smoothstep(120.0, 350.0, h));
  }`;

// ---------- Himlen (en kuppel om kameraet) ----------
const HIMMEL_VERTEX = /* glsl */ `
  varying vec3 vRet;
  void main() {
    vRet = position;
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  }`;
const himmelFragment = (solRadius) => /* glsl */ `
  ${LUFT_GLSL}
  ${TITAN_UDE_GLSL}
  uniform float uKamH;   // kameraets højde over havet (km)
  uniform vec3 uOpKam;   // lodret op ved kameraet
  varying vec3 vRet;
  void main() {
    vec3 d = normalize(vRet);
    float mu = dot(d, uOpKam);
    float h = max(uKamH, 0.0);
    float r0 = RT + h;
    float ude = smoothstep(120.0, 350.0, h);
    float tang = r0 * r0 * (1.0 - mu * mu) - RT * RT; // > 0: strålen går forbi Titan
    vec3 c;
    float a;
    if (mu >= 0.0 || tang > 0.0) {
      float tau, hs = h;
      vec3 nT = uOpKam;
      if (mu >= 0.0) tau = disOp(h, mu);
      else {
        // Forbi kanten: strålen er lavest ved tangentpunktet (højden ht) og går gennem disen på begge sider af det
        float ht = sqrt(max(r0 * r0 * (1.0 - mu * mu), 0.0)) - RT;
        tau = max(2.0 * disOp(ht, 0.0) - disOp(h, -mu), 0.0);
        hs = ht;
        nT = normalize(uOpKam * r0 - d * r0 * mu);
      }
      float T = exp(-tau);
      c = mix(disLys(d, uOpKam, hs), disUde(nT, d), ude) * (1.0 - T);
      a = 1.0 - T;
    } else {
      c = disFarve(d, uOpKam, h, uOpKam);
      a = 1.0;
    }
    // Højt oppe: disen set udefra, den samme som kloden og flybyen (titanUde fra js/solsystem/atmosfaere.js), med det
    // løse, blålige lag ca. 500 km oppe
    if (ude > 0.0) {
      vec4 t = titanUde(vec3(0.0), d, -uOpKam * r0, RT, 1.0, uSol, DU_FARVE * uLys, 0.0);
      c = mix(c, t.rgb, ude);
      a = mix(a, t.a, ude);
    }
    // Solen: en lille, hvid skive og et skær, set gennem disen (ses kun højt oppe: ved jorden er disen for tyk)
    float vinkel = acos(clamp(dot(d, uSol), -1.0, 1.0));
    float bred = max(fwidth(vinkel), 1e-6);
    float r = max(${solRadius.toFixed(6)}, bred * 1.2);
    float skive = 1.0 - smoothstep(r - bred, r + bred, vinkel);
    float Ts = exp(-disOp(h, max(dot(uSol, uOpKam), 0.0)));
    c += vec3(1.0, 0.97, 0.92) * (skive * 30.0 + 0.9 * exp(-vinkel * 160.0) + 0.05 * exp(-vinkel * 20.0)) * Ts;
    a = max(a, skive * Ts);
    gl_FragColor = vec4(c, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

// ---------- Lagene af dis, man falder igennem (kun under faldet) ----------
// Vandrette lag i faste højder (3 km · 1,35^k), med pletvis dis i en størrelse, der følger højden. Når kameraet falder,
// glider lagene op forbi det, så man kan se, at man falder (tegnet: Disen er jævnere, men Cassini så lag i den).
const DISLAG_FRAGMENT = /* glsl */ `
  ${LUFT_GLSL}
  uniform float uKamH;
  uniform vec3 uOpKam;
  uniform vec3 uKamKm;    // kameraet i stedets retninger (km: øst, op, syd)
  uniform float uStyrke;
  varying vec3 vRet;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float stoej(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  void main() {
    vec3 d = normalize(vRet);
    float mu = dot(d, uOpKam);
    float h = uKamH;
    vec3 c = vec3(0.0);
    float a = 0.0;
    for (int k = 0; k < 17; k++) {
      float A = 3.0 * pow(1.35, float(k));
      float s = (A - h) / (abs(mu) > 1e-3 ? mu : (mu < 0.0 ? -1e-3 : 1e-3));
      if (s <= 0.0 || s > 2.5 * A) continue;
      vec3 p = uKamKm + d * s;
      vec2 q = vec2(p.x, p.z) / (0.08 * A) + float(k) * 7.31;
      float n = 0.62 * stoej(q) + 0.28 * stoej(q * 2.7 + 3.1) + 0.1 * stoej(q * 7.3 + 9.0);
      float taet = smoothstep(0.46, 0.8, n) * (1.0 - smoothstep(0.6 * A, 2.5 * A, s)) * smoothstep(0.02 * A, 0.15 * A, s);
      taet *= smoothstep(400.0, 250.0, A) * 0.55;
      vec3 f = disLys(d, uOpKam, A) * 1.55;
      c += (1.0 - a) * f * taet;
      a += (1.0 - a) * taet;
    }
    gl_FragColor = vec4(c * uStyrke, a * uStyrke);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

// ---------- Jorden og søen ----------
// Vertex: under havet lægges nettet fladt i havets højde (vDyb: dybden i m, negativ på land)
const NET_HOVED = /* glsl */ `
  uniform float uHav;
  varying float vDyb;
  varying float vHoej;`;
const NET_EKSTRA = /* glsl */ `
    vDyb = uHav - h;
    vHoej = h;
    if (h < uHav) { p.y = uHav - uH0 - krum; vRel = p; vN = vec3(0.0, 1.0, 0.0); }`;

// Jordens farve og lyset fra disen (også stenene i js/maaner/blokke.js)
const JORD_GLSL = /* glsl */ `
  // Jordens farve ved lysstyrken rel (1 = middel): mørk, brun og orange som på Huygens' billede (lineært)
  vec3 jordFarve(float rel) {
    return mix(vec3(0.105, 0.056, 0.026), vec3(0.15, 0.092, 0.05), smoothstep(0.8, 1.5, rel)) * rel;
  }
  // Lyset fra disen på en flade med normalen n (en skyet himmel: mest oppefra og lidt mere fra Solens side)
  float himmelLys(vec3 n, float ao) {
    vec3 solSide = normalize(uSol + vec3(0.0, 1.3, 0.0));
    return dagslys(vec3(0.0, 1.0, 0.0)) * uLys * ao * (0.62 * (0.55 + 0.45 * n.y) + 0.42 * max(dot(n, solSide), 0.0));
  }`;
// Småstenene (js/maaner/blokke.js): lysere end sandet som på Huygens' billede, mørkere forneden (lyset kommer fra
// himlen), lyset og tågen som på jorden
const BLOK_HOVED_TITAN = /* glsl */ `
  ${LUFT_GLSL}
  ${LAG_GLSL}
  uniform sampler2D tA0;
  uniform float uAO, uKamH, uH0;
  uniform vec2 uSted;
  uniform vec3 uOpKam;
  ${JORD_GLSL}`;
const BLOK_LYS_TITAN = /* glsl */ `
  vec3 blokLys(vec3 n, vec3 p, vec3 V, float sk, vec3 farve) {
    vec2 u0 = lagUV(bH0, uSted + vec2(p.x, -p.z));
    float ao = uAO > 0.0 ? texture2D(tA0, u0).r : 1.0;
    ao = mix(1.0, ao * ao, uAO) * (0.45 + 0.55 * smoothstep(-0.4, 0.7, n.y));
    vec3 ud = jordFarve(1.5 * farve.x) * himmelLys(n, ao);
    float T = exp(-disVej(uKamH, (p.y + uH0) / 1000.0, length(uKam - p) / 1000.0));
    return ud * T + disLys(-V, uOpKam, uKamH) * (1.0 - T);
  }`;

function fragment(blokGlsl = '') {
  const dTrin = detaljeTrin('titan');
  return /* glsl */ `
  ${SPEJL() ? '#define SPEJL' : ''}
  ${detaljeHoved('titan', dTrin)}
  ${LUFT_GLSL}
  uniform sampler2D tF0, tF1, tF2, tF3;   // jordens lysstyrke (grå, 0,5 = middel)
  uniform sampler2D tA0, tA1, tA2, tA3;   // hvor meget af himlen der ses (AO)
  uniform float uAO, uNaer;
  uniform float uSpejl;                   // 1: kysten spejles (kun med SPEJL, 0 kun til målinger)
  uniform float uHav;                     // havets højde (m)
  uniform vec2 uSted;
  uniform vec3 uKam;                      // kameraet (m fra stedet: øst, op, syd)
  uniform float uH0;
  uniform float uKamH;                    // kameraets højde over havet (km)
  uniform vec3 uOpKam;
  uniform float uTid;
  uniform vec4 uPlask;                    // plasket: x og z (m fra stedet), sekunder siden, styrke
  uniform float uRegn;                    // regnens styrke (0-1)
  varying vec2 vEN;
  varying vec3 vRel;
  varying vec3 vN;
  varying float vDyb;
  varying float vHoej;
  ${LAG_GLSL}
  ${LAG_LÆS_GLSL}
  ${detaljeFragment(dTrin)}
  ${blokGlsl}
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  vec4 hash4(vec2 p) {
    return fract(sin(vec4(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)), dot(p, vec2(97.3, 53.1)))) * 43758.5453);
  }
  float stoej(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  ${JORD_GLSL}
  // Ringe på søen fra plask og regn: hældningen af overfladen (x og z)
  vec2 ringe(vec2 xz) {
    vec2 g = vec2(0.0);
    // Plasket: ringe, der breder sig langsomt (ca. 0,25 m/s) og dør ud
    if (uPlask.w > 0.0) {
      vec2 dd = xz - uPlask.xy;
      float r = length(dd);
      float t = uPlask.z;
      float front = t * 0.26;
      float x = r - front;
      // (flere ringe efter hinanden: bølgerne bag fronten)
      float bolge = sin(x * 34.0) * exp(-x * x * 6.0) * step(x, 0.05) * exp(-t * 0.16) * uPlask.w / (1.0 + r * 1.2);
      g += (r > 1e-3 ? dd / r : vec2(0.0)) * bolge * 1.6;
    }
    // Regnen: ringe i et gitter af celler, hver med sin egen tid
    if (uRegn > 0.0) {
      for (int k = 0; k < 2; k++) {
        vec2 q = xz / 0.9 + float(k) * 0.5;
        vec2 ci = floor(q);
        vec4 hh = hash4(ci + float(k) * 13.0);
        vec2 c0 = ci + 0.2 + 0.6 * hh.xy;
        float t = fract(uTid * 0.55 + hh.z);
        vec2 dd = (q - c0) * 0.9;
        float r = length(dd);
        float x = r - t * 0.3;
        float bolge = sin(x * 60.0) * exp(-x * x * 300.0) * (1.0 - t) * step(hh.w, uRegn);
        g += (r > 1e-3 ? dd / r : vec2(0.0)) * bolge * 0.5;
      }
    }
    return g;
  }
  void main() {
    vec2 en = vEN;
    float fod = max(length(fwidth(en)), 0.002); // m pr. skærmpixel
    vec2 u0 = lagUV(bH0, en), u1 = lagUV(bH1, en), u2 = lagUV(bH2, en), u3 = lagUV(bH3, en);
    vec3 w = vec3(kantV(u0), kantV(u1), kantV(u2));
    float ao = uAO > 0.0 ? lagLaes(tA0, tA1, tA2, tA3, u0, u1, u2, u3, w) : 1.0;
    ao = mix(1.0, ao * ao, uAO);
    vec3 V = normalize(uKam - vRel);   // mod kameraet
    vec3 dir = -V;                     // fra kameraet mod punktet
    float L = length(uKam - vRel) / 1000.0;
    #ifdef DETALJE
    // Detaljerne tæt på (js/maaner/detalje.js, Jorden tæt på, 11. december 2026): sand og småsten fra flisen i to
    // størrelser (ikke i søen)
    detaljer(en, fod, L * 1000.0, uSol, uNaer * step(vDyb, 0.0));
    #endif
    vec3 ud;
    if (vDyb > 0.0) {
      // ---------- Søen ----------
      vec2 hl = ringe(vec2(vRel.x, vRel.z));
      // (meget små krusninger langt væk, så søen ikke er et perfekt spejl: millimeter, radaren så ingen bølger)
      hl += (vec2(stoej(en * 1.7 + uTid * 0.05), stoej(en * 1.7 + 5.0 - uTid * 0.04)) - 0.5) * 0.012 * smoothstep(0.05, 2.0, fod);
      vec3 n = normalize(vec3(-hl.x, 1.0, -hl.y));
      float cosV = max(dot(n, V), 0.0);
      float F = 0.0162 + 0.9838 * pow(1.0 - cosV, 5.0);
      vec3 r = reflect(dir, n);
      r.y = max(r.y, 0.002);
      vec3 spejl = disLys(r, vec3(0.0, 1.0, 0.0), 0.0);
      #ifdef SPEJL
      // Kysten spejlet: følg den spejlede stråle hen over landskabet (2 m til ca. 6,6 km), og tegn jorden, hvor den rammer
      if (uSpejl > 0.5) {
        float t = 2.0, ram = -1.0;
        vec2 rv = vec2(r.x, -r.z);
        for (int i = 0; i < 20; i++) {
          float hG = hoejde(en + rv * t, max(t * 0.02, 1.0));
          if (hG > uHav + r.y * t) { ram = t; break; }
          t *= 1.5;
        }
        if (ram > 0.0) {
          float t0 = ram / 1.5, t1 = ram;
          for (int i = 0; i < 4; i++) {
            float tm = 0.5 * (t0 + t1);
            if (hoejde(en + rv * tm, max(tm * 0.02, 1.0)) > uHav + r.y * tm) t1 = tm; else t0 = tm;
          }
          vec2 pr = en + rv * t1;
          vec2 v0 = lagUV(bH0, pr), v1 = lagUV(bH1, pr), v2 = lagUV(bH2, pr), v3 = lagUV(bH3, pr);
          vec3 wr = vec3(kantV(v0), kantV(v1), kantV(v2));
          float relR = 2.0 * lagLaes(tF0, tF1, tF2, tF3, v0, v1, v2, v3, wr);
          float e = max(t1 * 0.01, 2.0);
          float hx = hoejde(pr + vec2(e, 0.0), e) - hoejde(pr - vec2(e, 0.0), e);
          float hy = hoejde(pr + vec2(0.0, e), e) - hoejde(pr - vec2(0.0, e), e);
          vec3 nr = normalize(vec3(-hx, 2.0 * e, hy));
          vec3 jord = jordFarve(relR) * himmelLys(nr, 1.0);
          float Tr = exp(-disVej(0.0, r.y * t1 / 1000.0, t1 / 1000.0));
          spejl = jord * Tr + spejl * (1.0 - Tr);
        }
      }
      #endif
      // Ned i søen: lyset fra bunden (svagt i lavt vand) og den mørke væske (metan er klar, men der er lidt brunt i)
      float cosT = sqrt(1.0 - (1.0 - cosV * cosV) / (1.29 * 1.29));
      float dyb = max(vDyb, 0.0);
      vec2 forskud = vec2(dir.x, -dir.z) * dyb * sqrt(max(1.0 - cosT * cosT, 0.0)) / max(cosT, 0.2);
      vec2 eb = en + forskud;
      vec2 b0 = lagUV(bH0, eb), b1 = lagUV(bH1, eb), b2 = lagUV(bH2, eb), b3 = lagUV(bH3, eb);
      float relB = 2.0 * lagLaes(tF0, tF1, tF2, tF3, b0, b1, b2, b3, vec3(kantV(b0), kantV(b1), kantV(b2)));
      float vejB = dyb * (1.0 + 1.0 / max(cosT, 0.2));
      float Tv = exp(-vejB * 0.42);
      vec3 bund = jordFarve(relB) * 0.8 * himmelLys(vec3(0.0, 1.0, 0.0), 1.0);
      vec3 krop = vec3(0.012, 0.0075, 0.0035) * uLys * dagslys(vec3(0.0, 1.0, 0.0));
      vec3 ned = bund * Tv + krop * (1.0 - Tv);
      ud = mix(ned, spejl, F);
    } else {
      // ---------- Jorden ----------
      vec3 n = normalize(vN);
      float rel = 2.0 * lagLaes(tF0, tF1, tF2, tF3, u0, u1, u2, u3, w);
      float naer = 1.0 - smoothstep(0.02, 0.12, fod);
      // Mellemskalaen: svag uro i jorden (ca. 30 og 9 m), hver kun så længe den er over ca. 4 skærmpixel
      float m1 = 1.0 - smoothstep(4.0, 8.0, fod), m2 = 1.0 - smoothstep(1.2, 2.4, fod);
      if (m1 > 0.0) {
        vec2 q1 = mat2(0.8, -0.6, 0.6, 0.8) * en / 30.0, q2 = mat2(0.36, 0.93, -0.93, 0.36) * en / 9.0;
        float dd = (stoej(q1) - 0.5) * m1 + (stoej(q2 + 7.0) - 0.5) * 0.6 * m2;
        rel *= 1.0 + 0.25 * dd;
        vec2 hd = vec2(stoej(q1 + 1.7) - 0.5, stoej(q1 + 9.3) - 0.5) * m1;
        n = normalize(n + 0.2 * vec3(hd.x, 0.0, hd.y));
      }
      // Sten tæt på (som på Huygens' billede: runde, 4-15 cm, lysere end sandet), og sandets korn
      float stenSk = 1.0;
      #ifdef DETALJE
      // Flisens småsten (de høje dele) er lysere end sandet, som på Huygens' billede, og jorden er mørkere i krogene
      // mellem dem (lyset kommer fra hele himlen). De største sten (5-15 cm) står i 3D (js/maaner/blokke.js).
      n = normalize(n + vec3(-dG.x, 0.0, dG.y));
      rel *= 1.0 + 0.22 * smoothstep(0.2, 0.6, dB) * dW;
      stenSk = mix(1.0, dAO, 0.85);
      #ifdef BLOKKE
      stenSk *= blokSkygge(vRel, 0.0); // (en blød skygge under og om stenene i 3D)
      #endif
      #else
      if (uNaer > 0.5 && fod < 0.05) {
        // (flest i pletter, så jorden ikke er et jævnt mønster)
        float plet = smoothstep(0.35, 0.75, stoej(en * 0.21) * 0.7 + stoej(en * 0.9 + 3.0) * 0.3);
        for (int lag = 0; lag < 2; lag++) {
          float str = lag == 0 ? 0.42 : 0.16;
          float vis = 1.0 - smoothstep(0.012, 0.035, fod / str * 0.16);
          if (vis <= 0.0) continue;
          vec2 q = en / str + float(lag) * 17.3;
          vec2 ci = floor(q);
          vec4 a = hash4(ci);
          if (a.z > mix(0.05, 0.3, plet)) continue;
          vec2 c0 = ci + 0.3 + 0.4 * a.xy;
          float rr = 0.1 + 0.16 * a.w;
          vec2 dd = (q - c0) * vec2(1.0, 1.0 + 0.5 * a.x);
          float dl = length(dd) / rr;
          if (dl < 1.0) {
            float t = sqrt(1.0 - dl * dl);
            n = normalize(mix(n, normalize(vec3(dd.x, t * 0.9, -dd.y)), vis));
            // (runde sten: lysest på toppen, lidt mørkere ud mod kanten. En mørk ring om dem lignede kratere)
            rel = mix(rel, (1.12 + 0.35 * a.w) * (0.72 + 0.28 * t), vis * smoothstep(1.0, 0.85, dl));
          } else stenSk = min(stenSk, mix(1.0, 0.9 + 0.1 * smoothstep(1.0, 1.06, dl), vis));
        }
        float korn = stoej(en * 41.0) * 0.6 + stoej(en * 130.0) * 0.4;
        rel *= mix(1.0, 0.86 + 0.28 * korn, naer);
      }
      #endif
      // Våd jord lige over væsken: mørkere og lidt blank
      // (svagere langt væk, hvor en pixel er over ca. 0,3 m, og nettets trekanter gjorde kanten takket)
      float vaad = (1.0 - smoothstep(0.15, 1.1, vHoej - uHav)) * mix(1.0, 0.5, smoothstep(0.3, 2.0, fod));
      rel *= 1.0 - 0.32 * vaad;
      ud = jordFarve(rel) * himmelLys(n, ao * stenSk);
      float Fj = 0.04 + 0.4 * pow(1.0 - max(dot(n, V), 0.0), 5.0);
      ud += disLys(reflect(dir, n), vec3(0.0, 1.0, 0.0), 0.0) * Fj * vaad * 0.6;
    }
    // Tågen langs synslinjen fra kameraet (højden uKamH) til punktet
    float T = exp(-disVej(uKamH, vHoej / 1000.0, L));
    ud = ud * T + disLys(dir, uOpKam, uKamH) * (1.0 - T);
    gl_FragColor = vec4(ud, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
}

// ---------- Regnen ----------
// Dråber i en kasse om kameraet (KASSE m), der falder REGN.fart m/s og glider med vinden. Fart og plads regnes i
// vertex-shaderen ud fra tiden, så JS ikke rører dem.
const KASSE = 36;
const REGN_VERTEX = /* glsl */ `
  attribute vec4 froe;     // startplads (0-1) og størrelse
  uniform float uTid;
  uniform vec3 uKam;       // kameraet (verden, km)
  uniform float uPx;       // pixel pr. radian
  varying float vA;
  void main() {
    float K = ${(KASSE / 1000).toFixed(4)};
    vec3 p = froe.xyz * K + vec3(0.00025 * uTid, -${(REGN.fart / 1000).toFixed(5)} * uTid * (0.8 + 0.4 * froe.w), 0.0);
    p = mod(p - uKam + 0.5 * K, K) + uKam - 0.5 * K;
    vec4 mv = viewMatrix * vec4(p, 1.0);
    float d = max(-mv.z, 1e-4);
    gl_PointSize = clamp((0.004 + 0.006 * froe.w) / d * uPx, 1.0, 9.0);
    vA = smoothstep(K * 0.5, K * 0.25, d) * smoothstep(0.0008, 0.002, d);
    gl_Position = projectionMatrix * mv;
  }`;
const REGN_FRAGMENT = /* glsl */ `
  ${LUFT_GLSL}
  varying float vA;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    c.y *= 0.55; // (lidt aflange)
    float r = length(c) * 2.0;
    float a = (1.0 - smoothstep(0.55, 1.0, r)) * vA * 0.55;
    vec3 f = vec3(0.32, 0.17, 0.07) * uLys * dagslys(vec3(0.0, 1.0, 0.0)) * (1.0 + 0.6 * (1.0 - r));
    gl_FragColor = vec4(f * a, a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

// data: stedets JSON fra lav_titan.py. hent(navn, færdig, valg) fra js/solsystem/hent.js. st: stedet (STEDER.titan).
export function lavTitanverden({ renderer, data, hent, st }) {
  const MÅ = månenAf(st);
  const R = MÅ.r * 1000; // m
  const SOL_RADIUS = THREE.MathUtils.degToRad(solBredde(MÅ) / 2);
  const DØGN_M = døgnPå(MÅ);
  const gruppe = new THREE.Group();
  const himmelGruppe = new THREE.Group();
  // Kernen uden skyggekort (diffust lys), et lavere net på tablet (drejebogens afsnit 11: 512 × 512)
  const kerne = lavKerne({
    renderer, R, bred: '0.0', maks: 130000, hMaks: () => data.hMaks, skygger: false,
    // Høj: et finere net, så kanten ved Vid Flumina får mere dybde og detalje tæt på
    net: TEST_HURTIG ? null : efterTrin([512, 512], [1024, 900], [1536, 1200]),
  });
  const lu = { uSol: kerne.u.uSol, uLys: { value: 1 } }; // (de fælles uniforms for disen)
  const kamH = { value: 0 };
  const opKam = { value: new THREE.Vector3(0, 1, 0) };
  const u = {
    ...kerne.u, ...lu,
    uNaer: { value: 1 }, uSpejl: { value: 1 }, uHav: { value: data.hav ?? 0 }, uKamH: kamH, uOpKam: opKam, uTid: { value: 0 },
    uPlask: { value: new THREE.Vector4(0, 0, 0, 0) }, uRegn: { value: 0 },
    tDetalje: { value: null }, uDetalje: { value: 0 },
  };
  // Småstenene i 3D (js/maaner/blokke.js, Normal og Høj), ved kanten og ved stranden
  const blokke = lavBlokke({ renderer, m: 'titan', u, R, hoved: BLOK_HOVED_TITAN, lys: BLOK_LYS_TITAN, slut: '#include <tonemapping_fragment>\n#include <colorspace_fragment>' });
  Object.assign(u, blokke.uniforms);
  const mat = new THREE.ShaderMaterial({
    uniforms: u,
    // (forskydningen tæt på før søen lægges fladt)
    vertexShader: netVertex({ R, hoved: NET_HOVED + detaljeHoved('titan') + DETALJE_VERTEX_HOVED, ekstra: DETALJE_VERTEX + NET_EKSTRA, midte: true }),
    fragmentShader: fragment(blokke.glsl),
  });
  mat.extensions = { derivatives: true };
  kerne.lavNet(mat, gruppe);
  gruppe.add(blokke.gruppe);

  // Himlen
  const hu = { ...lu, uKamH: kamH, uOpKam: opKam };
  const himmelMat = new THREE.ShaderMaterial({
    uniforms: hu, vertexShader: HIMMEL_VERTEX, fragmentShader: himmelFragment(SOL_RADIUS),
    side: THREE.BackSide, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  himmelMat.extensions = { derivatives: true };
  const himmel = new THREE.Mesh(new THREE.SphereGeometry(500, 96, 48), himmelMat);
  himmel.renderOrder = 10;
  himmel.frustumCulled = false;
  himmelGruppe.add(himmel);

  // Lagene af dis under faldet: en kugle om kameraet (inden for himlen, men uden for kameraets near, som er op til 40
  // enheder højt oppe), tegnet sidst og oven i alt
  const kamKm = { value: new THREE.Vector3() };
  const du = { ...lu, uKamH: kamH, uOpKam: opKam, uKamKm: kamKm, uStyrke: { value: 0 } };
  const dislagMat = new THREE.ShaderMaterial({
    uniforms: du, vertexShader: HIMMEL_VERTEX, fragmentShader: DISLAG_FRAGMENT,
    side: THREE.BackSide, transparent: true, depthWrite: false, depthTest: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const dislag = new THREE.Mesh(new THREE.SphereGeometry(450, 48, 24), dislagMat);
  dislag.renderOrder = 30;
  dislag.frustumCulled = false;
  dislag.visible = false;
  himmelGruppe.add(dislag);

  // Regnen (i laboratoriet): punkter i verden om kameraet (kun når man står, k = 1)
  const regnGeo = new THREE.BufferGeometry();
  const regnN = REGN_ANTAL();
  const frø = new Float32Array(regnN * 4);
  for (let i = 0; i < regnN * 4; i++) frø[i] = Math.random();
  regnGeo.setAttribute('froe', new THREE.BufferAttribute(frø, 4));
  regnGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(regnN * 3), 3));
  const ru = { ...lu, uTid: u.uTid, uKam: { value: new THREE.Vector3() }, uPx: { value: 800 } };
  const regnMat = new THREE.ShaderMaterial({
    uniforms: ru, vertexShader: REGN_VERTEX, fragmentShader: REGN_FRAGMENT, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const regn = new THREE.Points(regnGeo, regnMat);
  regn.frustumCulled = false;
  regn.visible = false;
  regn.renderOrder = 12;

  // ---------- Lagene ----------
  const { sætLag, højdeVedSted } = kerne;
  const fotoNavn = (navn) => (TEST_HURTIG ? navn.replace('.jpg', '-lille.jpg') : navn);
  const højdeNavn = (navn) => (TEST_HURTIG ? navn.replace('.png', '-lille.png') : navn);
  const anisotropi = Math.min(efterTrin(8, 8, 16), renderer.capabilities.getMaxAnisotropy()); // (Høj 16, som isen)
  let hentId = 0;
  let klar = false;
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
      u.uSted.value.set(st.øst ?? 0, st.nord ?? 0);
      lag.forEach((L, k) => sætLag(k, { ...L, px: TEST_HURTIG ? 256 : L.px }));
      for (const [n, t] of Object.entries(ny)) if (t && u[n]) u[n].value = t;
      u.uDetalje.value = u.tDetalje.value ? 1 : 0;
      kerne.hentet.h0 = ny.h0Billede;
      u.uH0.value = højdeVedSted();
      blokke.læg(kerne.hentet.h0, kerne.lagData[0], [[st.øst ?? 0, st.nord ?? 0], [data.strand?.øst ?? 0, data.strand?.nord ?? 0]], u.uH0.value);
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
    // Detaljerne tæt på (js/maaner/detalje.js): en flise, der gentages i begge retninger (vendt: uden at gange alfa ind)
    mangler++;
    hent(detaljeFil('titan'), (t) => { ny.tDetalje = t; ét(); }, { farve: false, anisotropi: Math.min(DETALJE_TRIN().aniso, renderer.capabilities.getMaxAnisotropy()), rundt: 'begge', fejl: ét, vendt: true });
    ét();
  }

  // ---------- Tiden og Solen ----------
  let klokke = st.klokke;
  let dag = 0;
  function opdaterHimmel() {
    const [ø, n, o] = solRetning(st, klokke);
    u.uSol.value.set(ø, o, -n).normalize();
  }
  opdaterHimmel();
  // Lysets styrke ved jorden efter Solens højde (som i shaderen), til eksponeringen
  const dagslys = (y) => THREE.MathUtils.smoothstep(y, -0.18, 0.25) * (0.6 + 0.4 * THREE.MathUtils.clamp(y * 2, 0, 1));

  // Nettets midte flytter med ned til stranden (Småting · Titans sten, 23. december 2026). Nettet er finest i midten, og
  // stranden ligger 1.345 m fra kanten, hvor felterne er ca. 8 × 19 m: Den jord, man så, lå op til 35 cm fra højdekortet,
  // så 432 af 600 sten svævede, og 78 var begravet. Midten skifter på én gang midt på vejen, hvor kameraet er ca. 40 m over
  // jorden og 670 m fra begge steder (1 % af billedet ændrer sig, kameraets egen fart giver 12 %; gled den i stedet, flimrede
  // bredden i ca. et sekund). Den afhænger kun af kameraets plads, så den passer også efter en toning eller et hop.
  const strandRel = new THREE.Vector2((data.strand?.øst ?? 0) - (st.øst ?? 0), (data.strand?.nord ?? 0) - (st.nord ?? 0));
  function flytNet(p) {
    const vej = (p.x * strandRel.x - p.z * strandRel.y) * 1000 / Math.max(strandRel.lengthSq(), 1); // (0: kanten, 1: stranden)
    if (data.strand && vej > 0.5 && p.y < 0.5) u.uNetMidt.value.copy(strandRel);
    else u.uNetMidt.value.set(0, 0);
  }
  const hjælp = new THREE.Vector3();
  let højdeKm = 0;
  const målDele = { blokke: true, spejl: true }; // (kun til målinger, se målDel)
  let blokkeGemt = 0;
  return {
    gruppe,
    // Skyggekortenes og AO's regneshadere på bestilling (staamaaner.js laver dem, mens tæppet er sort)
    regneShadere: [kerne.lavRegneShadere, blokke.lavRegneShadere],
    himmelGruppe,
    regn,
    gåTil,
    titan: true,
    get klar() { return klar; },
    get tid() { return klokke; },
    set tid(t) { dag += Math.floor(t / 24); klokke = ((t % 24) + 24) % 24; opdaterHimmel(); },
    get dage() { return dag + klokke / 24; },
    sol: u.uSol.value,
    solSynlig: 1,
    fase: 0,
    // (til kloden: Solens lys, og ingen planet på himlen)
    get solLys() { return 3.2; },
    jupLys: new THREE.Vector4(),
    jupFarve: null,
    luft: lu,
    // Eksponeringen: Øjet vænner sig til tusmørket ved jorden (ca. 1.000 gange svagere end sollys hos os) og til den
    // lyse dis højt oppe. Den glider med kameraets højde (km).
    eksponering: () => {
      const op = THREE.MathUtils.clamp(Math.log(Math.max(højdeKm, 0.002) / 2) / Math.log(400 / 2), 0, 1);
      return (1.85 / Math.sqrt(Math.max(dagslys(u.uSol.value.y), 0.3))) * (1 - op) + 0.95 * op;
    },
    // Hvert billede: kamM (kameraet i stedets retninger, km) og midtM (Titans midte set fra kameraet, km)
    opdater(kamera, eks = 1, kamM = kamera, midtM = null, tid = 0) {
      himmel.position.copy(kamera.position);
      dislag.position.copy(kamera.position);
      if (midtM) {
        højdeKm = midtM.length() - MÅ.r;
        opKam.value.copy(midtM).multiplyScalar(-1).normalize();
      } else {
        højdeKm = kamM.position.y + u.uH0.value / 1000;
        opKam.value.set(0, 1, 0);
      }
      kamH.value = højdeKm;
      kamKm.value.copy(kamM.position);
      u.uTid.value = tid;
      ru.uKam.value.copy(kamera.position);
      ru.uPx.value = renderer.domElement.height / 2 / Math.tan(THREE.MathUtils.degToRad(kamera.fov / 2)) * kamera.zoom;
      kerne.opdater(kamM);
      flytNet(kamM.position);
      // Stenene kun tæt på jorden (under ca. 400 m over kanten), og den bløde skygge under dem følger kameraet
      blokke.gruppe.visible = målDele.blokke && kamM.position.y < 0.4;
      if (klar && gruppe.visible && blokke.gruppe.visible) blokke.opdater(u.uSol.value, kamM.position, kamera);
    },
    // Lagene af dis under faldet (0-1)
    set dislag(s) { du.uStyrke.value = s; dislag.visible = s > 0.002; },
    // Regnen (0 til 1) og plasket (x og z i m fra stedet, sekunder siden og styrke)
    set regnStyrke(s) { u.uRegn.value = s; regn.visible = s > 0; },
    plask(x, z, t, styrke = 1) { u.uPlask.value.set(x, z, t, styrke); },
    forbered: kerne.forbered,
    get højde() { return u.uH0.value; },
    højdeVed: kerne.højdeVed,
    get højdeKm() { return højdeKm; },
    nærTest(til) { u.uNaer.value = til ? 1 : 0; },
    // Kun til målinger (?maal og maane-tid.mjs, Måner L5): 'blokke' (stenene i 3D og deres skygge) og 'spejl' (kysten
    // spejlet i søen, kun med SPEJL) til og fra
    målDel(navn, til) {
      if (!(navn in målDele) || målDele[navn] === til) return;
      målDele[navn] = til;
      if (navn === 'spejl') u.uSpejl.value = til ? 1 : 0;
      if (navn === 'blokke' && u.uBlokke) { if (til) u.uBlokke.value = blokkeGemt; else { blokkeGemt = u.uBlokke.value; u.uBlokke.value = 0; } }
    },
    målDele: () => ({ ...målDele }),
    skyggeFelter: () => blokke.skyggeFelter?.() ?? null, // (kun til tests, blokke.js)
    test: () => {
      const k = kerne.test();
      const sol = hjælp.copy(u.uSol.value);
      return {
        måne: MÅ.id, planet: 'saturn', ringe: false,
        klokke, højde: u.uH0.value, net: k.net, stykker: k.stykker, skygger: k.ao, ao: k.ao, regner: kerne.venterAO(),
        solHøjde: THREE.MathUtils.radToDeg(Math.asin(sol.y)), solKompas: (THREE.MathUtils.radToDeg(Math.atan2(sol.x, -sol.z)) + 360) % 360,
        solSynlig: 1, fase: 0, kamH: højdeKm, regn: u.uRegn.value, dislag: du.uStyrke.value, spejl: SPEJL(), blokke: blokke.test(), detalje: u.uDetalje.value,
      };
    },
    frigiv() {
      hentId++;
      klar = false;
      kerne.frigiv();
      u.tDetalje.value = null;
      u.uDetalje.value = 0;
      blokke.frigiv();
    },
    stop() {
      mat.dispose();
      himmel.geometry.dispose();
      himmelMat.dispose();
      dislag.geometry.dispose();
      dislagMat.dispose();
      regnGeo.dispose();
      regnMat.dispose();
      blokke.stop();
      kerne.stop();
    },
  };
}
