// Den røde kæmpestjerne i Supernova (25. december 2026, brugerens ønske: lige så flot som Solen). Vurderet til Blender: nej,
// overfladen koger hele tiden og styres af koden. Støjen og boblerne er de samme som Solens (stjernestoej.js).
//
// Sådan ser en rød kæmpestjerne ud (kilderne står i docs/kode/supernova.md):
// - Få, meget store bobler, ca. 60 % af stjernens radius brede (STORE), med mindre korn ovenpå (SMAA) og mørke render imellem.
// - Randen er mørk (tallene i rand() er fra simuleringerne af røde superkæmper).
// - Den er ikke helt rund: Kanten går ca. 6 % ud og ind, og udenom er der en tynd, klumpet gas (disen).
// - Ingen solpletter og ingen buer, for det er ikke set på dem.
// Alt regnes i verdens retninger, så mønstret bliver stående, når snittet drejer, og når man skifter mellem hel og skåret op.

import * as THREE from 'three';
import { ROLIG } from '../scene3d.js';
import { efterTrin } from '../grafiktrin.js';
import { STJERNE_STØJ } from './stjernestoej.js';

const FART = ROLIG ? 0.3 : 1; // "reducer bevægelse"

// Fælles for overfladen og disen: formen og de store bobler. Navnene er ASCII (shaderregel).
const FORM = `
  #define STORE 1.75   // store bobler pr. radius (hver ca. 0,6 radius bred)
  #define SMAA 8.5     // smaa korn pr. radius
  uniform float uTid;
  uniform float uUjaevn; // hvor meget kanten gaar ud og ind
  ${STJERNE_STØJ}
  // De store bobler: boejet lidt, saa renderne slynger sig. x: afstanden til midten, y: til naboen, z: boblens eget tal. b: boejningen
  vec3 storeBobler(vec3 n, out vec3 b) {
    b = vec3(stoej(n * 2.6 + 11.0), stoej(n.yzx * 2.6 + 27.0), stoej(n.zxy * 2.6 + 43.0)) - 0.5;
    return celle(n * STORE + 0.75 * b + vec3(0.0, uTid * 0.012, 0.0), uTid * 0.22);
  }
  // Formen: hele stjernen er lidt skaev, og store omraader buler ud og ind (kun bloed stoej, ellers bliver kanten kantet)
  float form(vec3 n) {
    float a = stoej(n * 1.25 + vec3(uTid * 0.02, 5.0, 0.0)) - 0.5;
    float b = stoej(n * 3.0 + vec3(9.0, uTid * 0.045, 0.0)) - 0.5;
    return 1.0 + uUjaevn * (a + 0.5 * b);
  }`;

const VERTEX = `
  ${FORM}
  varying vec3 vRetning;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    // Retningen i verden, ikke i nettet: Snittet drejer med kameraet, men stjernen staar stille
    vec3 n = normalize(mat3(modelMatrix) * position);
    float skala = length(modelMatrix[0].xyz) * length(position);
    vec3 t1 = normalize(abs(n.y) < 0.9 ? cross(n, vec3(0, 1, 0)) : cross(n, vec3(1, 0, 0)));
    vec3 t2 = cross(n, t1);
    float e = 0.07;
    float r = form(n);
    vec3 a = normalize(n + e * t1);
    vec3 b = normalize(n + e * t2);
    vec3 nn = normalize(cross(a * form(a) - n * r, b * form(b) - n * r));
    if (dot(nn, n) < 0.0) nn = -nn;
    vRetning = n;
    vNormal = mat3(viewMatrix) * nn;
    vec4 mv = viewMatrix * vec4(modelMatrix[3].xyz + n * r * skala, 1.0);
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }`;

const FRAGMENT = `
  ${FORM}
  uniform float uChok; // chokboelgen naar overfladen (0 til 1): stjernen lyser op indefra
  uniform vec3 uInde; // farven paa indersiden (brintlagets farve i listen)
  varying vec3 vRetning;
  varying vec3 vNormal;
  varying vec3 vView;

  #ifdef LAV
    #define TRAAD 0.05
  #else
    #define TRAAD 0.06
  #endif
  // Gloedende gas fra kold (0) til varm (1): moerkeroed, roedorange og gylden (lineaert lys)
  vec3 gloed(float h) {
    vec3 c = mix(vec3(0.075, 0.004, 0.001), vec3(0.50, 0.050, 0.006), smoothstep(0.0, 0.36, h));
    c = mix(c, vec3(1.05, 0.25, 0.030), smoothstep(0.28, 0.66, h));
    return mix(c, vec3(1.75, 0.92, 0.27), smoothstep(0.54, 1.06, h));
  }
  // Randen bliver moerk: I(mu) fra simuleringer af roede superkaemper (Chiavassa m.fl. 2009, tabel 2, 1,64 mikrometer)
  #define KANT vec3(0.36, 0.036, 0.005)
  float rand(float mu) {
    float x = 1.0 - mu;
    return max(1.0 + x * (-0.93 + x * (2.03 - 1.98 * x)), 0.0);
  }

  void main() {
    vec3 n = normalize(vRetning);
    float mu = clamp(dot(normalize(vNormal), normalize(vView)), 0.0, 1.0);
    vec3 b;
    vec3 F = storeBobler(n, b);
    float rende = smoothstep(0.0, 0.42, F.y - F.x);
    float midte = 1.0 - 0.55 * F.x * F.x;
    // Hver boble har sin egen varme, som langsomt stiger og falder
    float varme = 0.5 + 0.5 * sin(uTid * (0.10 + 0.10 * F.z) + 6.2831 * F.z);

    // De smaa korn oven paa boblerne: gas, der hvirvler, med tynde, lyse traade (boejet to gange, saa det ikke ligner fliser)
  #ifdef LAV
    vec3 w = b.zxy; // (samme boejning som boblerne, det sparer tre opslag)
  #else
    vec3 w = vec3(stoej(n * 4.2 + 3.0), stoej(n * 4.2 + 17.0), stoej(n * 4.2 + 31.0)) - 0.5;
  #endif
    vec3 q = n * SMAA + 2.3 * w + vec3(0.0, uTid * 0.05, 0.0);
    float a1 = stoej(q);
    float a2 = stoej(q * 2.1 + 0.9 * a1 + vec3(uTid * 0.07));
    float korn = 0.60 * a1 + 0.40 * a2;
  #ifndef LAV
    float a3 = stoej(q * 4.6 + 0.7 * a2 - vec3(uTid * 0.11));
    korn = 0.46 * a1 + 0.32 * a2 + 0.22 * a3;
    float traad = 1.0 - abs(2.0 * stoej(q * 1.5 + 0.9 * a2 + 41.0) - 1.0);
  #else
    float traad = 1.0 - abs(2.0 * a2 - 1.0);
  #endif
    traad *= traad;
    traad *= traad * traad;
    // Store, varme omraader (paa Betelgeuse er der set en varm plet, der er lige saa bred som radius)
    float omraade = stoej(n * 1.15 + vec3(3.0, 0.0, uTid * 0.015));

    float h = 0.23 + 0.46 * rende * midte * (0.70 + 0.45 * varme);
    h += 0.50 * (korn - 0.5) + TRAAD * traad * (0.35 + 0.65 * rende) + 0.44 * (omraade - 0.5);
    float lys = rand(mu);
    vec3 c = gloed(clamp(h * mix(0.80, 1.0, lys), 0.0, 1.1)) * mix(0.45, 1.0, lys);
    // Helt ude ved kanten ser man kun de yderste, koelige lag: over i disens farve, saa kanten er bloed
    c = mix(KANT, c, smoothstep(0.0, 0.34, mu));
    // Chokboelgen bryder ud: foerst gennem de varme bobler, saa over det hele
    c += vec3(0.95, 0.50, 0.20) * uChok * smoothstep(0.75 - uChok, 1.35 - uChok, h) * (0.35 + 0.65 * mu);

    if (!gl_FrontFacing) {
      // Skaaret op: indersiden af det yderste lag, i den samme farve som i listen
      c = uInde * (0.20 + 0.16 * rende + 0.34 * korn);
    }
    gl_FragColor = vec4(c, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

// Disen: en flade gennem stjernens midte, der altid vender mod kameraet (som Solens korona). Den begynder ved den ujaevne kant.
const DIS_VERTEX = `
  uniform float uR;
  varying vec3 vP;
  varying vec3 vKam;
  void main() {
    float skala = length(modelMatrix[0].xyz) * uR;
    vec3 midt = (viewMatrix * vec4(modelMatrix[3].xyz, 1.0)).xyz;
    vec3 ud = vec3(position.xy, 0.0) * skala;
    mat3 m = mat3(viewMatrix);
    vP = ud * m / skala;     // i verdens retninger, maalt i radier
    vKam = -midt * m / skala;
    gl_Position = projectionMatrix * vec4(midt + ud, 1.0);
  }`;
const DIS_FRAGMENT = `
  ${FORM}
  uniform float uStyrke;
  varying vec3 vP;
  varying vec3 vKam;
  void main() {
    vec3 rd = normalize(vP - vKam);
    vec3 P = vKam - rd * dot(vKam, rd); // det punkt paa synslinjen, der er taettest paa midten
    float b = length(P);
    if (b < 0.86 || b > UDE) { gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0); return; }
    vec3 n = P / b;
    float x = max(b / form(n) - 1.0, 0.0);
    // Klumper af gas, der langsomt driver ud
    vec3 k = P * 2.1 - n * uTid * 0.035;
    float klump = stoej(k + 7.0);
  #ifndef LAV
    klump = 0.62 * klump + 0.38 * stoej(k * 2.7 + 19.0);
  #endif
    klump = smoothstep(0.22, 0.86, klump);
    float taet = exp(-x / 0.035);
    float vid = exp(-x / 0.30) * (0.35 + 1.15 * klump);
    float ud = 1.0 - smoothstep(0.68 * UDE, UDE, b);
    vec3 c = vec3(0.26, 0.022, 0.002) * taet + vec3(0.17, 0.024, 0.005) * vid;
    c *= ud * smoothstep(0.86, 0.95, b) * uStyrke;
    float korn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453); // (mod striber i de svage overgange)
    gl_FragColor = vec4(c * (0.95 + 0.10 * korn), 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

/**
 * Overfladen og disen til en rød kæmpestjerne med denne radius. Den hele stjerne og snittet deler begge dele:
 * kugle(fra, bue) er et net (hele vejen rundt, eller med et stykke skåret væk), og dis() er gassen udenom. sætTid(t) flytter boblerne.
 */
export function lavKæmpestjerne(radius, { inde = '#ff9a4a' } = {}) {
  const uniforms = { uTid: { value: 0 }, uUjaevn: { value: 0.10 }, uInde: { value: new THREE.Color(inde) }, uR: { value: radius }, uChok: { value: 0 } };
  const defines = efterTrin({ LAV: '' }, {});
  const ud = efterTrin(1.8, 2.05); // disen tegnes ud til så mange radier
  const materiale = new THREE.ShaderMaterial({ name: 'kaempestjerne', defines, uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, side: THREE.DoubleSide });
  const disen = new THREE.ShaderMaterial({
    name: 'kaempestjernens dis', defines: { ...defines, UDE: ud.toFixed(2) }, uniforms, vertexShader: DIS_VERTEX, fragmentShader: DIS_FRAGMENT,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const flade = new THREE.PlaneGeometry(2 * ud, 2 * ud);
  const [b, h] = efterTrin([80, 56], [144, 100]);
  return {
    kugle(bue = Math.PI * 2) {
      const net = new THREE.Mesh(new THREE.SphereGeometry(radius, Math.round((b * bue) / (Math.PI * 2)), h, 0, bue), materiale);
      net.frustumCulled = false; // (formen regnes i shaderen)
      return net;
    },
    // styrke: svagere om snittet, så den ikke lægger sig over lagene
    dis(styrke = 1) {
      const m = disen.clone();
      m.uniforms = { ...uniforms, uStyrke: { value: styrke } }; // (resten er fælles)
      const net = new THREE.Mesh(flade, m);
      net.frustumCulled = false; // (fladen drejes i shaderen)
      return net;
    },
    sætTid(t) { uniforms.uTid.value = t * FART; },
    // Chokbølgen når overfladen (0 til 1, dæmpet med "reducer bevægelse")
    chok(f) { uniforms.uChok.value = ROLIG ? f * 0.4 : f; },
    tilstand: () => ({ tid: uniforms.uTid.value, chok: uniforms.uChok.value, trin: 'LAV' in defines ? 'lav' : 'fuld' }),
  };
}
