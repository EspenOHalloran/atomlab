// Lysbøjningen om det sorte hul: en shader, der for hver pixel følger lysets bane baglæns fra kameraet rundt om et
// sort hul, der ikke drejer (Schwarzschild). Banen ligger i et plan, så den regnes som u = 1/r ud fra vinklen φ i planet
// (d²u/dφ² = 3Mu² − u, med RK4). Undervejs krydser den skivens plan, og til sidst falder den ind eller slipper væk og
// viser stjernehimlen i den retning, den ender i. Fysikken og tallene står i js/data/sorthul.js og testes i Node.
//
// Billedet tegnes i et lag for sig (evt. i lavere opløsning på tabletten) og lægges ind i scenen som en flade, der
// dækker hele skærmen. Fladen skriver også dybden (afstanden til skiven eller hullet), så astronauten og stjernen
// forsvinder bag skiven og i skyggen, men tegnes oven på resten. De bliver selv ikke bøjet.
// Navne i shaderkoden har kun ASCII-tegn.

import * as THREE from 'three';
import { LAV_KVALITET, ROLIG, nyeShadere, verden } from '../scene3d.js';
import { lavShadereFørst } from '../solsystem/shadere.js';
import { grafiktrin } from '../grafiktrin.js';
import { BUND } from '../data/tonekurve.js';
import { KORT_GLSL } from '../data/himmelkugle.js';
import { mælkevej } from '../stjernehimmel.js';
import { lavLinsefart } from '../data/linsefart.js';
import { M, ISCO, SKIVE_YDERST, FARVER, LOG_T, farvetabel } from '../data/sorthul.js';

// Kvaliteten: pc og tablet. skala = opløsningen af billedet i forhold til skærmen.
// mindst = den laveste opløsning, den dynamiske opløsning må gå ned til.
export const LINSE_TOUCH = { skala: 0.5, mindst: 0.3, maks: 110, kort: 0.085, langt: 0.3, oktaver: 2, stjernelag: 2 };
export const LINSE_PC = { skala: 1, mindst: 0.4, maks: 170, kort: 0.06, langt: 0.24, oktaver: 4, stjernelag: 3 };
// Høj (24. december 2026, lavet til et 4K-fjernsyn): fine tråde ned til én pixel, lys og skygge på gassens bølger, en ring uden prikker og
// en himmel med mange flere stjerner. Vælges kun på pc, når grafiktrinnet er Høj (js/grafiktrin.js), mens linsen bygges.
export const LINSE_HOEJ = { skala: 1, mindst: 0.5, maks: 160, kort: 0.09, langt: 0.36, oktaver: 7, stjernelag: 3, varme: 4600, hoej: true };
export const LINSE_KVALITET = LAV_KVALITET ? LINSE_TOUCH : LINSE_PC;
// Kvaliteten lige nu (LINSE_KVALITET er den faste til de små lamper og forsiden)
export const linseKvalitet = () => (!LAV_KVALITET && grafiktrin() === 'hoej' ? LINSE_HOEJ : LINSE_KVALITET);
// Dynamisk opløsning (reglerne står i js/data/linsefart.js). Ikke i testene (?test), hvor testbrowseren altid er langsom, medmindre en test
// slår den til.
const DYNAMISK = !new URLSearchParams(location.search).has('test');

const TIDSSKALA = ROLIG ? 3.5 : 14; // tidsenheder (M = 1 → lyset går 0,75 enhed) pr. sekund: inderkanten går rundt på ca. 5 s
const T_INDERST = 6000; // farvetemperaturen (kelvin), hvor skiven er varmest, før rødforskydningen (se "Ærligt talt")
const INGEN_DYBDE = 400; // dybden, hvor der kun er stjernehimmel: bag alt i fænomenet og foran stjernerne i scene3d.js

const VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const FRAGMENT = /* glsl */ `
precision highp float;
#define PI 3.141592653589793
uniform mat4 uKameraVerden;
uniform mat4 uProjInv;
uniform vec3 uKamPos;
uniform float uM;
uniform float uRind;
uniform float uRud;
uniform float uTid;
uniform float uLys;
uniform float uPix;
uniform float uKamG;
uniform vec3 uFarver[FARVER];
uniform sampler2D uMaelkevej;
uniform float uMaelkStyrke;
uniform mat3 uHimmelRet;
uniform vec3 uBund;
uniform vec2 uTexel;
#ifdef HOEJ
uniform float uPunkt; // vinklen, én pixel i laget dækker
#endif
varying vec2 vUv;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float stoej(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}

// Skridtet i vinklen: kort tæt på hullet, langt langt væk (samme regel som skridt() i js/data/sorthul.js)
float skridt(float u) {
  return mix(LANGT, KORT, smoothstep(0.03, 0.2, u * uM));
}

#ifdef HOEJ
// Høj: Et skridt for u'' = 3Mu^2 - u (u = 1/r, v = du/dphi), hvor den lige linje (u'' = -u) regnes helt præcist med en drejning, og kun
// tyngdekraftens bidrag (3Mu^2) regnes i fire trin, som RK4. Langt fra hullet er bidraget lille, så skridtet kan være dobbelt så langt og alligevel
// mere præcist (målt 25. december 2026 mod meget korte skridt: afvigelsen faldt til en tiendedel, og tiden pr. billede faldt 40 %).
// du og dv er, hvor meget u og v ændrer sig, når strålens vinkel fra kameraet ændres lidt (samme metode, ét trin).
void langtSkridt(inout float u, inout float v, inout float du, inout float dv, float h) {
  float x = 0.5 * h;
  float x2 = x * x;
  float s = x * (1.0 - x2 * (1.0 / 6.0 - x2 / 120.0)); // sin og cos af det halve skridt
  float c = 1.0 - x2 * (0.5 - x2 * (1.0 / 24.0 - x2 / 720.0));
  float s2 = 2.0 * s * c;
  float c2 = 1.0 - 2.0 * s * s;
  float m3 = 3.0 * uM;
  float midt = u * c + v * s;
  float k1 = m3 * u * u;
  float a = midt + x * k1 * s;
  float k23 = m3 * (a * a + midt * midt);
  float b = u * c2 + v * s2 + h * s * m3 * midt * midt;
  float k4 = m3 * b * b;
  float du1 = du * c + dv * s;
  float dv1 = dv * c - du * s + h * 2.0 * m3 * midt * du1;
  du = du1 * c + dv1 * s;
  dv = dv1 * c - du1 * s;
  float w = v + h / 6.0 * k1;
  v = w * c2 - u * s2 + h / 3.0 * k23 * c + h / 6.0 * k4;
  u = u * c2 + w * s2 + h / 3.0 * k23 * s;
}
#else
// Et RK4-skridt for u'' = 3Mu^2 - u (u = 1/r, v = du/dphi)
void rk4(inout float u, inout float v, float h) {
  float k1u = v;
  float k1v = 3.0 * uM * u * u - u;
  float a = u + 0.5 * h * k1u;
  float k2u = v + 0.5 * h * k1v;
  float k2v = 3.0 * uM * a * a - a;
  a = u + 0.5 * h * k2u;
  float k3u = v + 0.5 * h * k2v;
  float k3v = 3.0 * uM * a * a - a;
  a = u + h * k3u;
  float k4u = v + h * k3v;
  float k4v = 3.0 * uM * a * a - a;
  u += h / 6.0 * (k1u + 2.0 * k2u + 2.0 * k3u + k4u);
  v += h / 6.0 * (k1v + 2.0 * k2v + 2.0 * k3v + k4v);
}
#endif

// Farven på et sortlegeme ved temperaturen T (kelvin), lineær sRGB med lysstyrken 1 (tabellen fra js/data/sorthul.js)
vec3 sortlegeme(float T) {
  float x = (log(max(T, 1.0)) / log(10.0) - LOG_T0) / (LOG_T1 - LOG_T0) * float(FARVER - 1);
  x = clamp(x, 0.0, float(FARVER - 1) - 0.001);
  int i = int(floor(x));
  return mix(uFarver[i], uFarver[i + 1], fract(x));
}

// Skivens mønster: striber, der følger gassen rundt (vinklen ac er i gassens ramme)
float moenster(float lr, float ac, float froe) {
  vec3 p = vec3(cos(ac) * 3.2, sin(ac) * 3.2, lr * 14.0 + froe);
  float n = 0.0;
  float amp = 0.55;
  for (int o = 0; o < OKTAVER; o++) {
    n += amp * stoej(p);
    p = p * vec3(2.1, 2.1, 1.9) + 3.7;
    amp *= 0.5;
  }
  return n;
}

#ifdef HOEJ
// Høj: gassens tråde. Lange om hullet (A celler pr. radian) og tynde udad (R celler pr. enhed i log r), og hvert lag er finere end det
// forrige. fod = hvor meget én pixel dækker (log r, vinkel). Et lag, der er finere end pixlen, tones ud til sit gennemsnit, så det ikke flimrer.
// vrid = hvor meget mønsteret er trukket skævt af, at gassen kører hurtigst inderst. Giver trådene (x) og de store bølger (y), 0-1.
vec2 traade(float lr, float ac, float froe, vec2 fod, float vrid) {
  vec2 ret = vec2(cos(ac), sin(ac));
  lr += 0.05 * (stoej(vec3(ret * 1.7, lr * 3.0 + froe)) - 0.5);
  float A = 2.4;
  float R = 8.0;
  float amp = 0.5;
  float n = 0.0;
  float sum = 0.0;
  float stor = 0.0;
  for (int o = 0; o < OKTAVER; o++) {
    float synlig = 1.0 - smoothstep(0.35, 0.95, (R + A * vrid) * fod.x + A * fod.y);
    float s = synlig > 0.0 ? mix(0.5, stoej(vec3(ret * A, lr * R + froe)), synlig) : 0.5;
    n += amp * s;
    sum += amp;
    if (o == 2) stor = n / sum;
    A *= 1.6;
    R *= 2.1;
    amp *= 0.68;
    froe += 17.3;
  }
  return vec2(n / sum, stor);
}

// De store boelger i gassen (0-1), til lyset paa dem
float boelger(float lr, float ac, float froe) {
  vec3 p = vec3(cos(ac) * 2.4, sin(ac) * 2.4, lr * 8.0 + froe);
  return 0.6 * stoej(p) + 0.4 * stoej(vec3(p.xy * 1.6, lr * 16.8 + froe + 17.3));
}

vec4 skiveHoej(vec3 x, float r, float lambda, vec2 fod) {
  float xr = r / uRind;
  float T = pow(xr, -0.75) * pow(max(0.0, 1.0 - sqrt(1.0 / xr)), 0.25) / 0.48804;
  float om = sqrt(uM / (r * r * r));
  float g = sqrt(1.0 - 3.0 * uM / r) / (1.0 - om * lambda) * uKamG;
  float a = atan(-x.z, x.x);
  float lr = log(r);
  // To lag, der skiftes ud på skift, som i skive()
  float P = 9.0 * 14.0;
  float t1 = mod(uTid, P);
  float t2 = mod(uTid + 0.5 * P, P);
  float f1 = floor(uTid / P) * 13.1;
  float f2 = floor((uTid + 0.5 * P) / P) * 13.1 + 6.3;
  float w = sin(PI * t1 / P);
  w *= w;
  vec2 n = mix(traade(lr, a - om * t2, f2, fod, 1.5 * om * t2), traade(lr, a - om * t1, f1, fod, 1.5 * om * t1), w);
  // (to lag blandet sammen er fladere end ét, så forskellen fra midten strækkes ud igen)
  float bred = 1.0 / sqrt(w * w + (1.0 - w) * (1.0 - w));
  float d = (n.x - 0.5) * bred;
  float taet = smoothstep(-0.16, 0.2, d);
  // Lyset inde fra midten rammer den side af gassens boelger, der vender indad, og resten ligger i skygge. Det giver skiven dybde.
  float ind = mix(boelger(lr + 0.035, a - om * t2, f2) - boelger(lr - 0.035, a - om * t2, f2),
                  boelger(lr + 0.035, a - om * t1, f1) - boelger(lr - 0.035, a - om * t1, f1), w) * bred;
  float relief = clamp(1.0 + RELIEF * ind, 0.25, 2.2);
  float kant = smoothstep(uRind, uRind * 1.1, r) * (1.0 - smoothstep(uRud * 0.45, uRud, r + uRud * 0.35 * d));
  float alfa = (1.0 - exp(-(0.35 + 4.5 * taet * taet))) * kant;
  // Trådene er varmere end mellemrummene, og lyset går som T^4, så en lille forskel i temperatur ses tydeligt
  float gT = g * T * (1.0 + 0.95 * d);
  float I = 1.05 * LYSSTYRKE * gT * gT * gT * gT * (1.0 + uLys) * relief;
  return vec4(sortlegeme(T_INDERST * gT) * I * alfa, alfa);
}
#endif

// Lyset fra skiven, hvor strålen krydser den i punktet x (afstand r fra midten).
// lambda = fotonens drejeimpuls om skivens akse delt med energien. Giver farven (allerede ganget med opaciteten) og opaciteten.
vec4 skive(vec3 x, float r, float lambda, float glat) {
  float xr = r / uRind;
  // Temperaturen (Shakura og Sunyaev): 0 ved inderkanten, varmest ved 49/36 af den. 0.48804 er formlens største værdi.
  float T = pow(xr, -0.75) * pow(max(0.0, 1.0 - sqrt(1.0 / xr)), 0.25) / 0.48804;
  // Rødforskydningen: tyngdekraften og farten (sqrt(1 - 3M/r)) og dopplereffekten (1 / (1 - Omega lambda))
  float om = sqrt(uM / (r * r * r));
  float g = sqrt(1.0 - 3.0 * uM / r) / (1.0 - om * lambda) * uKamG;
  // Gassen kredser mod uret set ovenfra, så vinklen er atan(-z, x). Mønsteret drejer med Omega(r) (hurtigst inderst).
  // To lag, der skiftes ud på skift, så striberne ikke bliver viklet uendeligt tæt (og flimrer) med tiden.
  float a = atan(-x.z, x.x);
  float lr = log(r);
  float P = 9.0 * 14.0; // et lags levetid i tidsenheder (ca. 9 s)
  float t1 = mod(uTid, P);
  float t2 = mod(uTid + 0.5 * P, P);
  float n1 = moenster(lr, a - om * t1, floor(uTid / P) * 13.1);
  float n2 = moenster(lr, a - om * t2, floor((uTid + 0.5 * P) / P) * 13.1 + 6.3);
  float w = sin(PI * t1 / P);
  w *= w;
  float n = mix(mix(n2, n1, w), 0.55, glat);
  float taet = smoothstep(0.25, 0.85, n);
  // Gassen tynder ud yderst og ved inderkanten
  float kant = smoothstep(uRind, uRind * 1.12, r) * (1.0 - smoothstep(uRud * 0.5, uRud, r));
  float alfa = (1.0 - exp(-(0.8 + 3.0 * taet) * 1.2)) * kant;
  // Lysstyrken: alle farver samlet går som T^4 (Stefan-Boltzmann). Rødforskydningen ganger T med g, så lyset ganges
  // med g^4 (I_nu / nu^3 er den samme for alle, og summen over alle frekvenser giver en faktor g mere). Farven er et
  // sortlegeme ved den temperatur, kameraet ser: g * T.
  float gT = g * T;
  float I = LYSSTYRKE * gT * gT * gT * gT * (1.0 + uLys) * (0.45 + 0.75 * taet);
  return vec4(sortlegeme(T_INDERST * gT) * I * alfa, alfa);
}

// Himlens terning: hvilken side retningen d rammer, og hvor på den (regnes én gang for alle lagene)
vec2 uv;
float side;
void terningside(vec3 d) {
  vec3 a = abs(d);
  if (a.x >= a.y && a.x >= a.z) { uv = d.yz / a.x; side = d.x > 0.0 ? 0.0 : 1.0; }
  else if (a.y >= a.z) { uv = d.xz / a.y; side = d.y > 0.0 ? 2.0 : 3.0; }
  else { uv = d.xy / a.z; side = d.z > 0.0 ? 4.0 : 5.0; }
}

// Et lag stjerner: en stjerne i nogle af cellerne i et gitter på terningen om himlen
vec3 stjernelag(vec3 d, float N, float p, float str, float lys, float fod, float froe) {
  vec2 c = floor((uv * 0.5 + 0.5) * N);
  float h = hash(vec3(c, side + froe));
  if (h > p) return vec3(0.0);
  vec2 s = (c + 0.2 + 0.6 * vec2(hash(vec3(c, side + froe + 11.0)), hash(vec3(c, side + froe + 23.0)))) / N * 2.0 - 1.0;
  vec3 sd;
  if (side < 1.5) sd = vec3(side < 0.5 ? 1.0 : -1.0, s.x, s.y);
  else if (side < 3.5) sd = vec3(s.x, side < 2.5 ? 1.0 : -1.0, s.y);
  else sd = vec3(s.x, s.y, side < 4.5 ? 1.0 : -1.0);
  float th = length(d - normalize(sd));
  // Stjernens størrelse er nogle få pixel. Bliver én pixel større end stjernen (der hvor lyset presses sammen
  // tæt på skyggen), bredes stjernen ud over pixlen med samme samlede lys, så den ikke flimrer.
  float sigma = str * uPix;
  float se = max(sigma, fod);
  if (th > 4.0 * se) return vec3(0.0); // (stjernens lys er under en milliontedel her, og det er de fleste pixel)
  float i = exp(-th * th / (se * se)) * (sigma * sigma) / (se * se);
  float f = hash(vec3(c, side + froe + 37.0));
  vec3 farve = f < 0.5 ? vec3(0.75, 0.85, 1.0) : vec3(1.0, 0.9, 0.7);
  return farve * i * lys * (0.6 + 0.8 * hash(vec3(c, side + froe + 51.0)));
}

${KORT_GLSL}
// Stjernehimlen og Mælkevejen i retningen d. fod = hvor stor en vinkel én pixel dækker på himlen.
vec3 himmel(vec3 d, float fod) {
  vec3 s = uBund;
  terningside(d);
  s += stjernelag(d, 30.0, 0.32, 0.45, 0.9, fod, 0.0);
  s += stjernelag(d, 15.0, 0.42, 0.75, 1.2, fod, 100.0);
#if STJERNELAG > 2
  s += stjernelag(d, 7.0, 0.4, 1.1, 1.6, fod, 200.0);
#endif
#ifdef HOEJ
  s += stjernelag(d, 64.0, 0.4, 0.42, 0.5, fod, 300.0);
#endif
  // Mælkevejen fra det samme kort som på himlen (js/stjernehimmel.js). Skarpheden vælges efter pixlens vinkel, så kortet
  // hverken får en søm eller flimrer, hvor lyset presses sammen ved skyggen.
  if (uMaelkStyrke > 0.0) {
    float niveau = log2(max(1.0, fod * float(textureSize(uMaelkevej, 0).x) / 6.2831853));
    vec3 maelk = textureLod(uMaelkevej, himmelKort(uHimmelRet * d), niveau).rgb;
#ifdef HOEJ
    // Kortets punkter er større end skærmens i 4K, så det ser sløret ud. Derfor vises det svagere, og Mælkevejens lyse steder får i
    // stedet tusindvis af svage, skarpe stjerner, som Mælkevejen også er lavet af (hver enkelt er tilfældig)
    s += maelk * uMaelkStyrke * 0.5;
    float lyst = min(0.9, dot(maelk, vec3(0.6, 1.2, 0.6)) * 2.5);
    float styrke = min(1.0, uMaelkStyrke * 12.0);
    s += stjernelag(d, 110.0, lyst * 0.5, 0.42, 0.7 * styrke, fod, 400.0);
    s += stjernelag(d, 190.0, lyst * 0.8, 0.38, 0.42 * styrke, fod, 500.0);
    s += stjernelag(d, 330.0, lyst, 0.36, 0.26 * styrke, fod, 600.0);
#else
    s += maelk * uMaelkStyrke;
#endif
  }
  return s;
}

// Strålen gennem punktet q på skærmen (-1..1)
vec3 straale(vec2 q) {
  vec4 p = uProjInv * vec4(q, 1.0, 1.0);
  return normalize((uKameraVerden * vec4(normalize(p.xyz / p.w), 0.0)).xyz);
}

// Stoedparameteren b for strålen rd (hvor tæt den ville komme forbi uden tyngdekraft)
float stoed(vec3 rd) {
  float r0 = length(uKamPos);
  return r0 * length(cross(uKamPos / r0, rd)) / sqrt(1.0 - 2.0 * uM / r0);
}

// Følger strålen rd baglæns fra kameraet. Giver lyset fra skiven, hvor meget skiven dækker, dybden (afstanden til
// det første, der dækker), retningen ud mod himlen og fri = 1, hvis strålen slap væk.
#ifdef HOEJ
float gFod; // hvor stor en vinkel én pixel dækker på himlen, hvor strålen slap væk
#endif
void spor(vec3 rd, out vec3 farve, out float daekket, out float dybde, out vec3 ud, out float fri) {
  float r0 = length(uKamPos);
  vec3 e1 = uKamPos / r0;
  vec3 n = cross(e1, rd);
  float sinpsi = length(n);
  float cospsi = dot(e1, rd);
  vec3 e3 = sinpsi > 1e-7 ? n / sinpsi : normalize(cross(e1, abs(e1.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 e2 = cross(e3, e1);
  // Planet, strålen bevæger sig i: punktet ved vinklen phi er r * (cos(phi) e1 + sin(phi) e2)
  float f0 = 1.0 - 2.0 * uM / r0;
  float u = 1.0 / r0;
  float v = -u * sqrt(f0) * cospsi / max(sinpsi, 1e-7);
  float b = r0 * sinpsi / sqrt(f0); // stoedparameteren
  float lambda = -b * e3.y; // fotonen kører den modsatte vej af strålen, vi følger
  // Skivens plan (y = 0) krydses ved phi = phic + k * pi
  float naeste = 1e9;
  if (abs(e1.y) + abs(e2.y) > 1e-6) {
    naeste = atan(-e1.y, e2.y);
    if (naeste < 0.0) naeste += PI;
    if (naeste < 1e-5) naeste += PI;
  }
  farve = vec3(0.0);
  daekket = 0.0;
  dybde = INGEN_DYBDE;
  fri = 0.0;
#ifdef HOEJ
  gFod = uPunkt;
#endif
  float phi = 0.0;
  float k = 0.0; // antal krydsninger med skiven indtil nu
#ifdef HOEJ
  // Hvor meget u og v ændrer sig, når strålens vinkel fra kameraet ændres lidt (bruges til at regne ud, hvor meget én pixel dækker på skiven)
  float du = 0.0;
  float dv = u * sqrt(f0) / max(sinpsi * sinpsi, 1e-9);
#endif
  float slut = 0.0;
  for (int i = 0; i < MAKS_SKRIDT; i++) {
    float h = skridt(u);
    bool plan = phi + h >= naeste;
    if (plan) h = naeste - phi;
    float u2 = u;
    float v2 = v;
#ifdef HOEJ
    float du2 = du;
    float dv2 = dv;
    langtSkridt(u2, v2, du2, dv2, h);
#else
    rk4(u2, v2, h);
#endif
    if (u2 >= 0.5 / uM) {
      dybde = min(dybde, max(0.0, -cospsi * r0)); // faldt ind: dybden er hullets
      break;
    }
    if (u2 <= 0.0) {
#ifdef HOEJ
      // Sluppet vaek: Det sidste skridt tages om, så det ender lige ved u = 0 (langt vaek er banen u = A sin(slut - phi))
      h = atan(u, -v);
      u2 = u;
      v2 = v;
      langtSkridt(u2, v2, du, dv, h);
      slut = phi + h + atan(u2, -v2);
      gFod = uPunkt * max(abs(du / v2), abs(sin(slut)) / max(sinpsi, 1e-4)); // en pixel udad og en pixel rundt
#else
      slut = phi + h * u / (u - u2); // sluppet vaek: vinklen, hvor u = 0
#endif
      fri = 1.0;
      break;
    }
    u = u2;
    v = v2;
#ifdef HOEJ
    du = du2;
    dv = dv2;
#endif
    phi += h;
    if (plan) {
      float r = 1.0 / u;
      if (r > uRind && r < uRud) {
        vec3 x = r * (cos(phi) * e1 + sin(phi) * e2);
        // Billeder af skiven, der er gået halvt eller helt rundt om hullet, er presset sammen til tynde ringe.
        // Der bliver mønsteret glattet ud, så det ikke flimrer (det er mindre end en pixel alligevel).
        float glat = k > 0.5 ? 1.0 - smoothstep(0.0, 0.12, abs(b / BC - 1.0)) : 0.0;
#ifdef HOEJ
        // En pixel udad (samme plan, lidt anden vinkel) og en pixel rundt (planet drejer om retningen til hullet)
        float da = uPunkt / max(sinpsi, 1e-4);
        float dphi = e1.y * e3.y * da / max(e1.y * e1.y + e2.y * e2.y, 1e-6);
        vec3 rundt = sin(phi) * e3 * da + (cos(phi) * e2 - sin(phi) * e1) * dphi;
        vec4 s = skiveHoej(x, r, lambda, vec2(max(abs(r * du) * uPunkt, abs(r * v * dphi)), length(rundt)));
#else
        vec4 s = skive(x, r, lambda, glat);
#endif
        k += 1.0;
        farve += (1.0 - daekket) * s.rgb;
        if (s.a > 0.4 && dybde == INGEN_DYBDE) dybde = distance(x, uKamPos);
        daekket += (1.0 - daekket) * s.a;
        if (daekket > 0.995) break;
      }
      naeste += PI;
    }
  }
  ud = cos(slut) * e1 + sin(slut) * e2;
}

#ifdef HOEJ
// Høj: én stråle pr. pixel, og 12 på tværs af de tynde ringe ved skyggens kant (langs b's retning på skærmen), så også den tyndeste
// ring er hel. Strålen følges kun ét sted i koden, så shaderen ikke bliver dobbelt så lang at oversætte.
void main() {
  vec2 q = vUv * 2.0 - 1.0;
  float b = stoed(straale(q));
  vec2 db = vec2(dFdx(b), dFdy(b));
  vec2 tvaers = normalize(db + 1e-9);
  int antal = abs(b - BC) < 7.0 * max(abs(db.x), abs(db.y)) ? 12 : 1;
  vec3 sum = vec3(0.0);
  float dyb = INGEN_DYBDE;
  for (int j = 0; j < 12; j++) {
    if (j >= antal) break;
    vec2 flyt = antal == 1 ? vec2(0.0) : tvaers * ((float(j) + 0.5) / 12.0 - 0.5) * 1.3 + vec2(-tvaers.y, tvaers.x) * (fract(float(j) * 0.618) - 0.5) * 0.8;
    vec3 farve, ud;
    float daekket, dybde, fri;
    spor(straale(q + flyt * uTexel * 2.0), farve, daekket, dybde, ud, fri);
    if (fri > 0.0 && daekket < 0.995) farve += (1.0 - daekket) * himmel(ud, gFod);
    sum += min(farve, vec3(20.0));
    dyb = min(dyb, dybde);
  }
  gl_FragColor = vec4(sum / float(antal), dyb);
}
#else
void main() {
  vec2 q = vUv * 2.0 - 1.0;
  vec3 rd = straale(q);
  vec3 farve;
  float daekket, dybde, fri;
  vec3 ud;
  spor(rd, farve, daekket, dybde, ud, fri);
  // Stjernehimlen i den retning, strålen slap væk i (fod måles mellem nabopixel, så det sker for alle pixel)
  float fod = max(length(dFdx(ud)), length(dFdy(ud)));
  float b = stoed(rd);
  float db = max(abs(dFdx(b)), abs(dFdy(b)));
  farve += (1.0 - daekket) * fri * himmel(ud, fod);
  // Lige ved skyggens kant er fotonringen og de tynde billeder af skiven smallere end en pixel. Der følges tre
  // stråler mere gennem pixlen, og lyset lægges sammen, så ringen ikke bliver stiplet.
  if (abs(b - BC) < 2.5 * db + 0.002) {
    vec3 sum = farve;
    for (int j = 0; j < 3; j++) {
      vec2 forskyd = (j == 0 ? vec2(0.33, 0.17) : j == 1 ? vec2(-0.17, 0.33) : vec2(-0.25, -0.3)) * uTexel * 2.0;
      vec3 f2, ud2;
      float d2, dy2, fri2;
      spor(straale(q + forskyd), f2, d2, dy2, ud2, fri2);
      sum += f2 + (1.0 - d2) * fri2 * himmel(ud2, fod);
    }
    farve = sum * 0.25;
  }
  gl_FragColor = vec4(farve, dybde);
}
#endif`;

// Fladen i scenen: lægger billedet ind og skriver dybden
const FLADE_FRAGMENT = /* glsl */ `
uniform sampler2D tLinse;
uniform mat4 uProjInv;
uniform mat4 uProj;
uniform float uEnhed;
varying vec2 vUv;
void main() {
  vec4 l = texture2D(tLinse, vUv);
  vec4 p = uProjInv * vec4(vUv * 2.0 - 1.0, 1.0, 1.0);
  vec4 c = uProj * vec4(normalize(p.xyz / p.w) * max(l.a * uEnhed, 0.2), 1.0);
  gl_FragDepth = clamp(c.z / c.w * 0.5 + 0.5, 0.0, 1.0);
  gl_FragColor = vec4(l.rgb, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// Den store shader tegnes i et lag for sig og ikke i scenen, så renderer.compile(gruppe) finder den ikke, og ellers fryser billedet, første gang linsen
// tegnes (24. december 2026: Høj er lang, og på Windows oversættes den gennem Direct3D). Udgaven på forhånd skal være præcis den, der tegnes med:
// - Fladen har normaler, som de flader, der bruges til at lave den på forhånd. Three.js laver en anden udgave uden (HAS_NORMAL), og så frøs siden,
//   mens den blev lavet igen (1,7 s på brugerens pc 25. december 2026, set med tests/vaerktoejer/introtur-shadere.mjs).
// - En tom scene: Antallet af lamper er med i Three.js' nøgle, så den samme udgave findes igen, også når den er lavet i en anden del (forudLinse).
const HELE_LAGET = new THREE.BufferGeometry(); // en trekant, der dækker hele laget (ingen søm midt i, som to trekanter ville have)
HELE_LAGET.setAttribute('position', new THREE.Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3));
HELE_LAGET.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
HELE_LAGET.setAttribute('uv', new THREE.Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2));
const lagKamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const TOM_SCENE = new THREE.Scene();
let prøveLag = null;
export function lavLinseshader(linse, aktiv, færdig = () => {}) {
  prøveLag ??= new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  lavShadereFørst(new THREE.Mesh(HELE_LAGET, linse.materialer[0]), aktiv, { mål: prøveLag, scene: TOM_SCENE, færdig });
}
const iBaggrunden = () => verden.renderer.extensions.has('KHR_parallel_shader_compile');

// Introturen (js/introtur.js): Shaderen oversættes i baggrunden under en tidligere scene, så der ikke ventes på den i sin egen. valg er som til
// lavLinse. Giver en funktion, der slipper den igen. Kan browseren ikke oversætte i baggrunden, gøres intet (det ville give et hak nu i stedet).
export function forudLinse(valg) {
  if (!iBaggrunden()) return () => {};
  const linse = lavLinse(valg);
  let væk = false;
  lavLinseshader(linse, () => !væk);
  return () => { væk = true; linse.fjern(); };
}

// Skjuler linsens flade, til dens shadere er oversat, og kalder så færdig(). Er de ikke klar efter maks sekunder, vises linsen alligevel.
// aktiv(): er fænomenet stadig åbent? Giver sand, hvis browseren oversætter i baggrunden (så kan der gå tid, og ellers er det klaret på nogle få billeder).
export function visNårKlar(linse, { aktiv = () => true, maks = 20, færdig = () => {} } = {}) {
  let vist = false;
  const vis = () => {
    if (vist) return;
    vist = true;
    clearTimeout(nød);
    if (!aktiv()) return;
    linse.flade.visible = true;
    færdig();
  };
  const nød = setTimeout(vis, maks * 1000);
  const venter = () => !vist && aktiv();
  lavShadereFørst(linse.flade, venter, { færdig: () => { if (venter()) lavLinseshader(linse, venter, vis); } });
  linse.flade.visible = false; // (efter renderer.compile, som kun tager det synlige med)
  return iBaggrunden();
}

// Laver lysbøjningen. Giver { flade (læg den i scenen), opdater(tid, lysere), skala(), dynamisk(til), fjern() }.
// kvalitet: linseKvalitet() (standard: Høj, pc eller touch), LINSE_KVALITET (aldrig Høj) eller LINSE_PC (Gådernes skarpe hul på en stærk telefon, js/gaader/lys.js).
// iGruppensRum: Linsen regner i rummet for den gruppe, fladen ligger i (flytning, drejning og størrelse). Så kan hullet
// gøres mindre eller større, flyttes og vippes (Gådernes scene Sort hul, js/gaader/sorthul.js). Gruppens størrelse er
// enheder i scenen pr. enhed i linsen (M = 0,75), og den skal være ens i alle retninger. Uden (Kosmos) regnes linsen i
// scenens rum med hullet i gruppens midte, som før.
export function lavLinse({ lysstyrke = 0.2, kvalitet = linseKvalitet(), iGruppensRum = false } = {}) {
  const q = kvalitet;
  const lag = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false });
  lag.texture.minFilter = lag.texture.magFilter = THREE.LinearFilter;
  const tabel = farvetabel().map((c) => new THREE.Vector3(...c));
  const linseMat = new THREE.ShaderMaterial({
    defines: {
      FARVER, LOG_T0: LOG_T[0].toFixed(3), LOG_T1: LOG_T[1].toFixed(3), MAKS_SKRIDT: q.maks, KORT: q.kort.toFixed(4), LANGT: q.langt.toFixed(4),
      OKTAVER: q.oktaver, STJERNELAG: q.stjernelag, LYSSTYRKE: lysstyrke.toFixed(4), T_INDERST: (q.varme ?? T_INDERST).toFixed(1), RELIEF: '1.7', INGEN_DYBDE: INGEN_DYBDE.toFixed(1), BC: (Math.sqrt(27) * M).toFixed(5),
      ...(q.hoej ? { HOEJ: 1 } : {}),
    },
    uniforms: {
      uKameraVerden: { value: new THREE.Matrix4() }, uProjInv: { value: new THREE.Matrix4() }, uKamPos: { value: new THREE.Vector3() },
      uM: { value: M }, uRind: { value: ISCO }, uRud: { value: SKIVE_YDERST }, uTid: { value: 0 }, uLys: { value: 0 }, uPix: { value: 0.001 }, uKamG: { value: 1 },
      uFarver: { value: tabel },
      uMaelkevej: mælkevej.kort, uMaelkStyrke: mælkevej.styrke, uHimmelRet: { value: new THREE.Matrix3() },
      uTexel: { value: new THREE.Vector2(1, 1) }, uPunkt: { value: 0.001 },
      uBund: { value: (() => { const f = new THREE.Color(BUND); return new THREE.Vector3(f.r, f.g, f.b); })() },
    },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    depthTest: false,
    depthWrite: false,
  });
  const linse = new THREE.Mesh(HELE_LAGET, linseMat);
  linse.frustumCulled = false;

  const fladeMat = new THREE.ShaderMaterial({
    uniforms: { tLinse: { value: lag.texture }, uProjInv: linseMat.uniforms.uProjInv, uProj: { value: new THREE.Matrix4() }, uEnhed: { value: 1 } },
    vertexShader: VERTEX,
    fragmentShader: FLADE_FRAGMENT,
    depthTest: true,
    depthFunc: THREE.AlwaysDepth, // dybden skrives altid (uden dybdetest bliver den ikke skrevet)
    depthWrite: true,
  });
  const flade = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), fladeMat);
  flade.frustumCulled = false;
  flade.renderOrder = -1000; // først, så stjernehimlen og fænomenets ting bliver tegnet bagefter og dybdetestet mod den
  const størrelse = new THREE.Vector2();
  const midt = new THREE.Vector3();
  const gruppeInv = new THREE.Matrix4();
  const gruppeSkala = new THREE.Vector3();
  const gruppeRet = new THREE.Matrix3();
  let dynamisk = DYNAMISK;
  const fart = lavLinsefart({
    start: q.skala, mindst: q.mindst, touch: LAV_KVALITET,
    meld: (fra, til, hvorfor) => globalThis.atomlabMåler?.(`Sort hul: opløsning ${fra.toFixed(2)} → ${til.toFixed(2)} (${hvorfor})`),
  });
  // Grafikkortets tid for linsen alene (EXT_disjoint_timer_query_webgl2, fx Chrome og Edge på pc). Kun mens billederne er langsomme, og kun
  // når måleren (?maal) eller grafiktrinnenes automatik ikke selv måler, for der kan kun være én måling ad gangen.
  const gpu = { ext: undefined, q: null, ms: null };
  function gpuStart(gl) {
    if (!dynamisk || !fart.vilHaveGpu()) { gpu.ms = null; return false; }
    if (gpu.ext === undefined) gpu.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
    if (!gpu.ext) return false;
    if (gpu.q) {
      if (!gl.getQueryParameter(gpu.q, gl.QUERY_RESULT_AVAILABLE)) return false;
      if (!gl.getParameter(gpu.ext.GPU_DISJOINT_EXT)) gpu.ms = gl.getQueryParameter(gpu.q, gl.QUERY_RESULT) / 1e6;
      gl.deleteQuery(gpu.q);
      gpu.q = null;
    }
    if (gl.getQuery(gpu.ext.TIME_ELAPSED_EXT, gl.CURRENT_QUERY)) return false;
    gpu.q = gl.createQuery();
    gl.beginQuery(gpu.ext.TIME_ELAPSED_EXT, gpu.q);
    return true;
  }

  flade.onBeforeRender = (renderer, scene, kamera) => {
    // Den rigtige tid mellem billederne (ikke fænomenets ur, for det handler om, hvor hurtigt grafikkortet er)
    const nu = performance.now();
    if (dynamisk) fart.billede(nu, { ro: nyeShadere(nu), gpuMs: gpu.ms });
    const skala = fart.skala();
    // Billedet tegnes i et lag for sig, i den opløsning, der passer til skærmen og kvaliteten
    const mål = renderer.getRenderTarget();
    if (mål) størrelse.set(mål.width, mål.height);
    else renderer.getDrawingBufferSize(størrelse);
    const b = Math.max(1, Math.round(størrelse.x * skala));
    const h = Math.max(1, Math.round(størrelse.y * skala));
    if (lag.width !== b || lag.height !== h) {
      lag.setSize(b, h);
      linseMat.uniforms.uTexel.value.set(1 / b, 1 / h);
    }
    const u = linseMat.uniforms;
    u.uProjInv.value.copy(kamera.projectionMatrixInverse);
    fladeMat.uniforms.uProj.value.copy(kamera.projectionMatrix);
    if (iGruppensRum) {
      // Kameraet set fra gruppens rum (retningerne normaliseres i shaderen, så størrelsen i matricen gør ikke noget)
      gruppeInv.copy(flade.parent.matrixWorld).invert();
      u.uKameraVerden.value.multiplyMatrices(gruppeInv, kamera.matrixWorld);
      u.uKamPos.value.setFromMatrixPosition(kamera.matrixWorld).applyMatrix4(gruppeInv);
      fladeMat.uniforms.uEnhed.value = flade.parent.getWorldScale(gruppeSkala).x; // dybden i scenens enheder
    } else {
      u.uKameraVerden.value.copy(kamera.matrixWorld);
      flade.parent.getWorldPosition(midt);
      u.uKamPos.value.copy(kamera.position).sub(midt);
    }
    // Retningen i linsens rum → verden → himlens egne retninger (kortets)
    mælkevej.drejning(u.uHimmelRet.value);
    if (iGruppensRum) u.uHimmelRet.value.multiply(gruppeRet.setFromMatrix4(flade.parent.matrixWorld).multiplyScalar(1 / gruppeSkala.x));
    const r0 = u.uKamPos.value.length();
    u.uKamG.value = 1 / Math.sqrt(Math.max(0.05, 1 - (2 * M) / r0));
    // Vinklen pr. punkt (CSS-pixel) midt i billedet: stjernernes størrelse
    u.uPix.value = 2 / (kamera.projectionMatrix.elements[5] * (størrelse.y / renderer.getPixelRatio()));
    if (q.hoej) {
      u.uPunkt.value = 2 / (kamera.projectionMatrix.elements[5] * h);
      // Et 4K-fjernsyn på 100 % har lige så små CSS-pixel som punkter. Stjernerne er mindst lidt over ét punkt brede, så de er runde
      u.uPix.value = Math.max(u.uPix.value, u.uPunkt.value * 1.7);
    }
    renderer.setRenderTarget(lag);
    const gl = renderer.getContext();
    const måler = gpuStart(gl);
    renderer.render(linse, lagKamera);
    if (måler) gl.endQuery(gpu.ext.TIME_ELAPSED_EXT);
    renderer.setRenderTarget(mål);
  };

  return {
    flade,
    tekstur: lag.texture, // billedet (rgb) og dybden (a), til Gådernes lampe (js/gaader/lys.js)
    kvalitet: q,
    materialer: [linseMat, fladeMat], // så shaderne kan laves på forhånd (linseMat tegnes ikke i scenen, men i laget)
    // tid: fænomenets ur (står stille under pause). lysere: skiven lyser op, når den får mad.
    opdater(tid, lysere) {
      linseMat.uniforms.uTid.value = tid * TIDSSKALA;
      linseMat.uniforms.uLys.value = lysere;
    },
    skala: fart.skala,
    dynamisk: (til) => { dynamisk = til; }, // til tests
    fjern() {
      lag.dispose();
      linseMat.dispose();
      fladeMat.dispose();
      flade.geometry.dispose();
    },
  };
}
