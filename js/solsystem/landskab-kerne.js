// Den fælles motor til at stå på en klode (spor Måner L1, docs/drejebog-maaner-landing.md afsnit 10): Stå på Mars
// (js/solsystem/landskab.js) og Stå på månerne (js/maaner/isverden.js) bruger den samme. Trukket ud af landskab.js
// 6. december 2026 med Mars uændret (de samme billeder byte for byte med tests/vaerktoejer/landskab-lille.mjs).
//
// Det fælles: nettet i ringe om stedet (delt i 16 lagkagestykker, så de stykker, der ligger uden for billedet, ikke
// tegnes), højderne fra fire lag i vertex-shaderen (hvert lag glider over i det næste ved kanten), normalen i nettets
// punkter, klodens krumning, skyggekortene (regnet i strimler, grove på tablet, mens Solen flytter sig), ambient
// occlusion og højden under kameraet. Det, der er nyt pr. klode, er overfladens shader, himlen og det, der står på
// den (landskab.js for Mars, isverden.js for månerne).
//
// Landskabet regnes i meter omkring stedet (1 enhed = 1 km i verden). Nulpunktet ligger lige under kameraet, så jorden
// ikke ryster helt tæt på (tal med 32 bit er for unøjagtige ved en klodes radius).

import * as THREE from 'three';
import { LAV_KVALITET, TEST_HURTIG } from '../scene3d.js';
import { lavShadereFørst } from './shadere.js';

export const ØJE = 1.7; // m over jorden (en voksen; rovernes kameraer sidder ca. 2 m oppe)

// ---------- GLSL: lagene ----------
export const LAG_GLSL = /* glsl */ `
  uniform sampler2D tH0, tH1, tH2, tH3;   // højder (16 bit i rød og grøn)
  uniform vec4 bH0, bH1, bH2, bH3;         // øst og nord for hjørnet mod sydvest (m) og 1 / bredde og 1 / højde
  uniform vec2 rH0, rH1, rH2, rH3;         // laveste og højeste højde (m)
  uniform vec4 pxH;                        // m pr. pixel i hvert lag
  vec2 lagUV(vec4 b, vec2 en) { return (en - b.xy) * b.zw; }
  float kantV(vec2 uv) {                   // 1 inde i laget, glider til 0 ved kanten
    vec2 k = min(uv, 1.0 - uv);
    return smoothstep(0.0, 0.05, min(k.x, k.y));
  }
  float lagH(sampler2D t, vec2 uv, vec2 r, float lod) {
    vec2 v = textureLod(t, uv, lod).rg;
    return r.x + (v.x * 65280.0 + v.y * 255.0) / 65535.0 * (r.y - r.x);
  }
  // Højden (m) i punktet en (øst, nord i m). s: hvor langt der er mellem de punkter, der skal bruge højden (m), så
  // der læses et passende groft niveau (ellers tilfældige toppe). Kun de lag, der skal bruges, læses.
  float hoejde(vec2 en, float s) {
    vec2 u0 = lagUV(bH0, en), u1 = lagUV(bH1, en), u2 = lagUV(bH2, en), u3 = lagUV(bH3, en);
    float w0 = kantV(u0), w1 = kantV(u1), w2 = kantV(u2);
    if (w0 >= 0.999) return lagH(tH0, u0, rH0, max(0.0, log2(s / pxH.x)));
    float h;
    if (w1 >= 0.999) h = lagH(tH1, u1, rH1, max(0.0, log2(s / pxH.y)));
    else {
      if (w2 >= 0.999) h = lagH(tH2, u2, rH2, max(0.0, log2(s / pxH.z)));
      else {
        h = lagH(tH3, u3, rH3, max(0.0, log2(s / pxH.w)));
        if (w2 > 0.0) h = mix(h, lagH(tH2, u2, rH2, max(0.0, log2(s / pxH.z))), w2);
      }
      if (w1 > 0.0) h = mix(h, lagH(tH1, u1, rH1, max(0.0, log2(s / pxH.y))), w1);
    }
    if (w0 > 0.0) h = mix(h, lagH(tH0, u0, rH0, max(0.0, log2(s / pxH.x))), w0);
    return h;
  }`;

// Til overfladens fragment-shader (månerne): læs fire kort med lagenes grænser, det skarpeste lag, der dækker punktet,
// og højst to lag, hvor de glider over i hinanden (som fotoet, skyggerne og AO i Mars' shader). w: kantV for lag 0-2.
export const LAG_LÆS_GLSL = /* glsl */ `
  float lagLaes(sampler2D t0, sampler2D t1, sampler2D t2, sampler2D t3, vec2 u0, vec2 u1, vec2 u2, vec2 u3, vec3 w) {
    if (w.x >= 0.999) return texture2D(t0, u0).r;
    float f;
    if (w.y >= 0.999) f = texture2D(t1, u1).r;
    else {
      f = w.z >= 0.999 ? texture2D(t2, u2).r : texture2D(t3, u3).r;
      if (w.z > 0.0 && w.z < 0.999) f = mix(f, texture2D(t2, u2).r, w.z);
      if (w.y > 0.0) f = mix(f, texture2D(t1, u1).r, w.y);
    }
    if (w.x > 0.0) f = mix(f, texture2D(t0, u0).r, w.x);
    return f;
  }`;

// ---------- Nettets vertex-shader ----------
// R: klodens radius (m), så krumningen kan trækkes fra (1,7 m ved 3,4 km på Mars, 1,7 m ved 2,3 km på Europa).
// hoved: ekstra uniforms, varyings og funktioner. ekstra: ekstra linjer sidst i main (fx stenenes klynger på Mars).
// midte: nettets midte kan flyttes væk fra stedet (uNetMidt), så det også er fint dér, hvor man går hen (Titans strand).
export function netVertex({ R, hoved = '', ekstra = '', midte = false }) {
  return /* glsl */ `
  attribute vec2 polar;    // vinkel (radianer fra nord mod øst) og afstand (m)
  uniform vec2 uSted;      // stedet i lagenes retninger (m)
  uniform float uH0;       // højden lige under kameraet (m)
  uniform float uSkridt;   // vinklen mellem to retninger i nettet${midte ? `
  uniform vec2 uNetMidt;   // nettets midte (øst, nord i m fra stedet)` : ''}
  varying vec2 vEN;
  varying vec3 vRel;       // fra stedet (m): øst, op, syd
  varying vec3 vN;         // normalen (øst, op, syd)
  ${hoved}
  ${LAG_GLSL}
  void main() {
    vec2 d = vec2(sin(polar.x), cos(polar.x)) * polar.y${midte ? ' + uNetMidt' : ''};
    vec2 en = uSted + d;
    float s = max(polar.y * uSkridt, 0.05);
    float h = hoejde(en, s);
    // Hældningen regnes i nettets punkter (de ligger tættere end højdekortets pixel tæt på, og ca. 7 skærmpixel
    // fra hinanden langt væk). Det sparer mange opslag pr. pixel.
    float e = max(s, pxH.x);
    float hx = hoejde(en + vec2(e, 0.0), e) - hoejde(en - vec2(e, 0.0), e);
    float hy = hoejde(en + vec2(0.0, e), e) - hoejde(en - vec2(0.0, e), e);
    vN = vec3(-hx, 2.0 * e, hy);
    float krum = dot(d, d) / ${(2 * R).toFixed(1)};
    vec3 p = vec3(d.x, h - uH0 - krum, -d.y);
    vEN = en;
    vRel = p;
    ${ekstra}
    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(p * 0.001, 1.0);
  }`;
}

// Skyggekortet for et lag: Fra hver pixel kigges mod Solen hen over landskabet. Står bjergene højere end Solen, er
// der skygge. Kanten er blød (Solens bredde, og lidt lys kommer fra himlen omkring den).
export const SKYGGE_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
// R: klodens radius (m). bred: Solens bredde i tangens (Mars 0,35°: 0,0062).
// kant: kortet gemmer ikke lys eller skygge (0-1), men hvor langt pixlen er fra skyggens kant (tangens til Solen minus
// tangens til den højeste top, gange KANT_SKALA, om 0,5). Mellem to pixel glider kanten så jævnt (som tekst tegnet med
// et afstandskort), og overfladen gør den skarp med skyggeAf (SKYGGE_KANT_GLSL). Med kort, der kun er 0 eller 1, blev
// kanten en trappe af 2 m store klatter tæt på (Enceladus, jeres fund 7. december 2026). Mars bruger det ikke.
export const KANT_SKALA = 4.0;
export function skyggeFragment({ R, bred, kant = false }) {
  return /* glsl */ `
  uniform vec4 bLag;        // lagets grænser (som bH)
  uniform float uPx;        // lagets m pr. pixel
  uniform vec3 uSolL;       // retningen mod Solen (øst, nord, op)
  uniform float uHMaks;     // den højeste højde i landskabet (m)
  uniform float uMargen;    // (glidningen) strålen følges, til den er over alt, også hvis Solen står så meget lavere
  varying vec2 vUv;
  ${LAG_GLSL}
  void main() {
    vec2 en = bLag.xy + vUv / bLag.zw;
    float h0 = hoejde(en, uPx);
    float vandret = length(uSolL.xy);
    if (uSolL.z <= -0.01) { gl_FragColor = vec4(0.0); return; }
    vec2 ret = uSolL.xy / max(vandret, 1e-5);
    float tanSol = uSolL.z / max(vandret, 1e-5);
    float maks = -1e9;
    float t = uPx * 1.5;
    for (int i = 0; i < 110; i++) {
      vec2 p = en + ret * t;
      float h = hoejde(p, t * 0.08) - t * t / ${(2 * R).toFixed(1)};
      maks = max(maks, (h - h0) / t);
      t *= 1.11;
      if (h0 + t * (tanSol - uMargen) > uHMaks || t > 120000.0) break;
    }
    float bred = ${bred}; // Solens bredde i tangens
    ${kant ? `gl_FragColor = vec4(clamp(0.5 + (tanSol - maks) * ${KANT_SKALA.toFixed(1)}, 0.0, 1.0));` : 'gl_FragColor = vec4(smoothstep(-bred, bred, tanSol - maks));'}
  }`;
}
// Til overfladens fragment-shader (kant: true): lys (1) eller skygge (0) fra kortets værdi. Kanten er Solens bredde, men
// mindst ca. én skærmpixel bred (fwidth), så den ikke flimrer langt væk. blød: en bredere kant i tangens (0: kun Solens
// bredde). Europa bruger den, for højdekortet har kun 2 m pr. punkt, og en kant så skarp som Solen viste trappen.
export function skyggeKantGlsl(bred, blød = 0) {
  return /* glsl */ `
  float skyggeAf(float v) {
    float b = max(${(Math.max(bred, blød) * KANT_SKALA).toFixed(5)}, 0.7 * fwidth(v)) + 0.002;
    return smoothstep(0.5 - b, 0.5 + b, v);
  }`;
}

// Skyggerne glider (Måner · Skyggerne glider, 13. december 2026, lavKerne({ glid: true })): Hvert lag har ét kort med
// fire kanaler. Det nyeste skyggekort og det forrige ligger i hver sin kanal, og et nyt regnes i en tredje. Overfladen
// blander de to (uSkV: vægten af hver kanal, en søjle pr. lag), mens det nye regnes, så kanten glider fra det forrige
// til det nye i stedet for at springe. uSkS lægger Solens højde nu til (kortet gemmer afstanden til kanten i forhold til
// Solens højde, da det blev regnet), så skyggerne bliver længere og kortere, som Solen står nu. Det koster ikke flere
// opslag: én tekstur pr. lag som før, med fire kanaler i stedet for én. Kræver tS0-tS3 og skyggeAf (kant: true).
export const SKYGGE_GLID_GLSL = /* glsl */ `
  uniform mat4 uSkV;   // vægten af hver kanal (rgba) for lag 0-3 (en søjle pr. lag)
  uniform vec4 uSkS;   // Solens højde nu i forhold til kortenes (i kortets enheder), pr. lag
  float skLag0(vec2 u) { return dot(texture2D(tS0, u), uSkV[0]) + uSkS.x; }
  float skLag1(vec2 u) { return dot(texture2D(tS1, u), uSkV[1]) + uSkS.y; }
  float skLag2(vec2 u) { return dot(texture2D(tS2, u), uSkV[2]) + uSkS.z; }
  float skLag3(vec2 u) { return dot(texture2D(tS3, u), uSkV[3]) + uSkS.w; }
  // Som lagLaes, men for skyggerne: det skarpeste lag, der dækker punktet, og højst to lag, hvor de glider over i hinanden
  float skyggeLaes(vec2 u0, vec2 u1, vec2 u2, vec2 u3, vec3 w) {
    if (w.x >= 0.999) return skLag0(u0);
    float f;
    if (w.y >= 0.999) f = skLag1(u1);
    else {
      f = w.z >= 0.999 ? skLag2(u2) : skLag3(u3);
      if (w.z > 0.0 && w.z < 0.999) f = mix(f, skLag2(u2), w.z);
      if (w.y > 0.0) f = mix(f, skLag1(u1), w.y);
    }
    if (w.x > 0.0) f = mix(f, skLag0(u0), w.x);
    return f;
  }`;
// Kun lag 0 (til blokkene): tS0 skal være erklæret
export const SKYGGE_GLID_HOVED = /* glsl */ `
  uniform mat4 uSkV;
  uniform vec4 uSkS;`;

// Kun med ?maal: kontakter og målinger, så en måling på tabletten kan se, hvad skyggerne koster (Måner · Skyggerne
// glider). følg: skyggerne følger Solen (fra: de står stille, mens dagen går). vent: vent på grafikkortet før og efter
// hver strimmel og skriv tiden ned (gør billederne langsommere, kun til målingen). strimler: de målte strimler.
export const skyggeMåling = { følg: true, vent: false, strimler: [] };
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const msT = (x) => (x < 10 ? x.toFixed(1) : Math.round(x).toString()).replace('.', ',');
// Linjerne til målerens "Kopiér": pr. lag og slags (grov/skarp) antal strimler, tiden på grafikkortet (median og højst),
// tiden pr. 1.000 pixel, ventetiden før strimlen (det, grafikkortet var bagud) og de strimler, der var første brug af et kort
export function skyggeMålingLinjer() {
  const l = skyggeMåling.strimler;
  if (!l.length) return ['Ingen strimler målt (slå "Skygger: vent på grafikkortet" til, og lad dagen gå)'];
  const grupper = new Map();
  for (const s of l) {
    const n = `lag ${s.k} ${s.grov ? 'grov' : 'skarp'} (${s.px.toLocaleString('da-DK')} px)`;
    if (!grupper.has(n)) grupper.set(n, []);
    grupper.get(n).push(s);
  }
  const ud = [`${l.length} strimler målt (tiden på grafikkortet: median og højst; vent: grafikkortet var bagud før strimlen)`];
  for (const [n, g] of grupper) {
    const t = g.map((s) => s.ms), v = g.map((s) => s.vent);
    const første = g.filter((s) => s.første).map((s) => msT(s.ms));
    ud.push(`  ${n}: ${g.length} stk., ${msT(median(t))} ms (højst ${msT(Math.max(...t))}), ${msT((median(t) * 1000) / g[0].px)} ms pr. 1.000 px, vent ${msT(median(v))} ms (højst ${msT(Math.max(...v))})${første.length ? `, første brug af kortet ${første.join(', ')} ms` : ''}`);
  }
  // De første 12 i rækkefølge (om de første er langsommere end resten, fx fordi grafikkortet sætter farten op)
  ud.push(`  De første: ${l.slice(0, 12).map((s) => `${s.k}${s.grov ? 'g' : 's'} ${msT(s.ms)}`).join(', ')}`);
  return ud;
}

// Ambient occlusion (M8c del 3 trin 2): hvor meget af himlen der ses fra hver pixel i et lag. Horisonten i 8 retninger
// (6 skridt hver, fra 1 til 32 pixel ud), regnet én gang pr. sted (Solen er ligegyldig). Lavninger og sprækker ser
// mindre af himlen og får derfor mindre af himlens lys.
export const AO_FRAGMENT = /* glsl */ `
  uniform vec4 bLag;
  uniform float uPx;
  varying vec2 vUv;
  ${LAG_GLSL}
  void main() {
    vec2 en = bLag.xy + vUv / bLag.zw;
    float h0 = hoejde(en, uPx);
    float sum = 0.0;
    for (int i = 0; i < 8; i++) {
      float a = float(i) * 0.7854 + 0.39;
      vec2 ret = vec2(cos(a), sin(a));
      float maks = 0.0;
      float t = uPx;
      for (int j = 0; j < 6; j++) {
        maks = max(maks, (hoejde(en + ret * t, t * 0.3) - h0) / t);
        t *= 2.0;
      }
      sum += maks / sqrt(1.0 + maks * maks); // sinus til horisontens højde
    }
    gl_FragColor = vec4(1.0 - sum / 8.0);
  }`;

// Nettet i ringe: punkt 0 er midten, så kommer ringene fra 0,3 m til maks (m). Det er delt i STYKKER lagkagestykker
// (G1 trin 3, forslag H), så de stykker, der ligger uden for billedet, ikke tegnes: Vertex-shaderen slår højden op fem
// gange i hvert punkt, og med tablet-udgaven i testbrowseren var nettet ca. halvdelen af tiden pr. billede. Kigger man
// vandret, tegnes kun ca. en fjerdedel. Hvert stykke har sin egen midte og deler kanten med naboen (ingen huller).
export const STYKKER = 16;
export function lavStykker(retninger, ringe, maks) {
  const q = Math.pow(maks / 0.3, 1 / (ringe - 1));
  const n = retninger / STYKKER; // retninger pr. stykke (plus kanten mod naboen)
  const stykker = [];
  for (let s = 0; s < STYKKER; s++) {
    const polar = new Float32Array((1 + (n + 1) * ringe) * 2);
    for (let j = 0; j < ringe; j++) {
      const r = 0.3 * Math.pow(q, j);
      for (let i = 0; i <= n; i++) {
        const k = 1 + j * (n + 1) + i;
        polar[k * 2] = ((s * n + i) / retninger) * Math.PI * 2;
        polar[k * 2 + 1] = r;
      }
    }
    const indeks = [];
    for (let i = 0; i < n; i++) indeks.push(0, 1 + i + 1, 1 + i);
    for (let j = 0; j < ringe - 1; j++) {
      for (let i = 0; i < n; i++) {
        const a = 1 + j * (n + 1) + i, b = a + 1;
        const c = a + n + 1, d = b + n + 1;
        indeks.push(a, b, c, b, d, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('polar', new THREE.BufferAttribute(polar, 2));
    // position er nødvendig for Three.js, men bruges ikke (vertex-shaderen regner punkterne ud)
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(polar.length / 2 * 3), 3));
    geo.setIndex(new THREE.BufferAttribute(new Uint32Array(indeks), 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), maks / 1000);
    stykker.push({ geo, midt: ((s + 0.5) / STYKKER) * Math.PI * 2 }); // midt: stykkets retning (fra nord mod øst)
  }
  return stykker;
}

// Motoren til ét landskab. R: klodens radius (m). bred: Solens bredde i tangens (til skyggernes kant). maks: så langt
// ud går nettet (m). hMaks(): den højeste højde i landskabet (m), så strålen mod Solen kan stoppe. net: [retninger,
// ringe] (standard som Mars). skyggeStr: skyggekortenes størrelse pr. lag. kant: skyggekortene som afstand til kanten
// (se skyggeFragment, månerne). skygger: false regner ingen skyggekort, kun AO (Titan, L4: lyset er diffust).
// rød: skyggekortene har kun én kanal (R8, en fjerdedel af hukommelsen, overfladen læser kun .r). strimmel: pixel pr.
// billede, når skyggerne regnes i strimler (standard som Mars). glid: skyggerne glider, mens Solen flytter sig (kræver
// kant, se SKYGGE_GLID_GLSL; rød bruges så ikke). Mars bruger ingen af dem.
// Giver uniforms (u) til overfladens materiale og det, der skal til for at lægge lag, regne skygger og tegne nettet.
export function lavKerne({ renderer, R, bred, maks = 150000, hMaks, net = null, skyggeStr = null, kant = false, skygger = true, rød = false, strimmel = null, glid = false, regneSenere = false }) {
  glid = glid && kant && skygger;
  const [retninger, ringe] = net ?? (TEST_HURTIG ? [256, 300] : LAV_KVALITET ? [640, 640] : [1024, 900]);
  let stykker = []; // (nettet laves i lavNet: 26-44 ms i testbrowseren, så Stå på Mars venter med det, til kameraet står stille)
  const tom = new THREE.DataTexture(new Uint8Array([128, 0, 0, 255]), 1, 1);
  tom.needsUpdate = true;
  const hvid = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  hvid.needsUpdate = true;
  const u = {
    uSted: { value: new THREE.Vector2() }, uH0: { value: 0 }, uSkridt: { value: (Math.PI * 2) / retninger },
    uNetMidt: { value: new THREE.Vector2() }, // (0, 0: over stedet. Kun med netVertex({ midte: true }))
    pxH: { value: new THREE.Vector4(1, 4, 16, 174) }, uKamH: { value: 0 },
    uSol: { value: new THREE.Vector3(0, 1, 0) }, uSkygger: { value: 0 },
    uAO: { value: 0 }, uKam: { value: new THREE.Vector3() }, uKamOp: { value: ØJE },
    // (glidningen, SKYGGE_GLID_GLSL: kanal r i alle fire lag, indtil der er regnet skygger)
    uSkV: { value: new THREE.Matrix4().set(1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0) }, uSkS: { value: new THREE.Vector4() },
  };
  for (let k = 0; k < 4; k++) {
    u[`tH${k}`] = { value: tom };
    u[`tF${k}`] = { value: tom };
    u[`tS${k}`] = { value: hvid };
    u[`tA${k}`] = { value: hvid };
    u[`bH${k}`] = { value: new THREE.Vector4(-1e9, -1e9, 1e-12, 1e-12) };
    u[`rH${k}`] = { value: new THREE.Vector2(0, 0) };
  }

  // ---------- Nettet ----------
  // Jorden: ét net pr. stykke med samme materiale. Lige før et stykke tegnes, tjekkes det, om stykkets retninger (set
  // ovenfra) ligger uden for de retninger, billedet dækker. Så tegnes det ikke (drawRange). Står man på stedet, er
  // kameraet lige over midten (højst ca. 10 cm ved siden af, for man drejer om et punkt foran det), så det er nok at se
  // på retningerne til billedets fire hjørner. Ellers kommer kameraets retning fra midten med (se regnSynlige). Kigger
  // man næsten lodret ned eller op, tegnes alle. Det sker i onBeforeRender, for her er kameraet flyttet færdigt.
  const mat4 = new THREE.Matrix4();
  const kamLok = new THREE.Vector3();
  const hj = new THREE.Vector3();
  const HJØRNER = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const vinkler = [0, 0, 0, 0];
  const stigende = (a, b) => a - b;
  const HALV = Math.PI / STYKKER + THREE.MathUtils.degToRad(8); // et halvt stykke plus en margen
  const NED = Math.sin(THREE.MathUtils.degToRad(55)); // et hjørne mere end 55° under vandret: tegn alle
  const synlige = { midt: 0, halv: Math.PI, billede: -1 }; // retningerne, billedet dækker (midten og den halve bredde)
  let tegnet = 0; // antal stykker tegnet i dette billede (til tests, nulstilles i opdater)
  const vinkelForskel = (a, b) => Math.abs(((a - b + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
  function regnSynlige(kamera, m) {
    // Kameraets plads i nettet (km), og fra billedets koordinater (-1..1) til nettets
    kamLok.setFromMatrixPosition(kamera.matrixWorld).applyMatrix4(mat4.copy(m.matrixWorld).invert());
    mat4.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse).multiply(m.matrixWorld).invert();
    let alle = false;
    for (let i = 0; i < 4; i++) {
      hj.set(HJØRNER[i][0], HJØRNER[i][1], 0.5).applyMatrix4(mat4).sub(kamLok).normalize();
      if (hj.y < -NED) alle = true;
      vinkler[i] = Math.atan2(hj.x, -hj.z); // fra nord mod øst
    }
    // Står kameraet ikke over midten (under flyvningen ned, på stranden ved Titan, puslespillet), ligger et punkt, man
    // ser, i en retning fra midten mellem kameraets egen retning fra midten og blikkets retning. Så kommer kameraets
    // retning med blandt vinklerne (Måner, 10. december 2026: ellers manglede stykker højt oppe over Enceladus, og man
    // så gennem hullet i kloden). Under 0,5 m ved siden af er margenen HALV nok.
    kamLok.x -= u.uNetMidt.value.x / 1000;
    kamLok.z += u.uNetMidt.value.y / 1000;
    const n = Math.hypot(kamLok.x, kamLok.z) > 0.0005 ? 5 : 4;
    vinkler.length = n;
    if (n === 5) vinkler[4] = Math.atan2(kamLok.x, -kamLok.z);
    // Det mindste udsnit af cirklen, der rummer vinklerne: det modsatte af det største hul mellem dem. Er hullet under
    // en halv omgang, står lodret op eller ned inde i billedet (eller kameraet ser ind over midten), og så ses alle.
    const v = vinkler.sort(stigende);
    let hul = 0, efter = 0;
    for (let i = 0; i < n; i++) {
      const g = i < n - 1 ? v[i + 1] - v[i] : v[0] + 2 * Math.PI - v[n - 1];
      if (g > hul) { hul = g; efter = i; }
    }
    if (alle || hul < Math.PI) {
      synlige.halv = Math.PI;
      return;
    }
    const start = v[(efter + 1) % n];
    const bredde = 2 * Math.PI - hul;
    synlige.midt = start + bredde / 2;
    synlige.halv = bredde / 2;
  }
  // Nettets stykker med overfladens materiale (lagt i gruppe)
  function lavNet(mat, gruppe) {
    if (!stykker.length) stykker = lavStykker(retninger, ringe, maks);
    stykker.forEach(({ geo, midt }) => {
      const m = new THREE.Mesh(geo, mat);
      m.frustumCulled = false;
      m.onBeforeRender = (r, sc, kamera) => {
        const nr = r.info.render.frame;
        if (synlige.billede !== nr) { regnSynlige(kamera, m); synlige.billede = nr; }
        const ses = synlige.halv >= Math.PI || vinkelForskel(midt, synlige.midt) <= synlige.halv + HALV;
        geo.drawRange.count = ses ? Infinity : 0;
        if (ses) tegnet++;
      };
      gruppe.add(m);
    });
  }

  // ---------- Lagene ----------
  const lagData = {};
  const bounds = (v, øst, nord) => v.set(øst[0], nord[0], 1 / (øst[1] - øst[0]), 1 / (nord[1] - nord[0]));
  // L: { øst: [vest, øst], nord: [syd, nord] (m), h: [laveste, højeste] (m), px: højdekortets bredde (pixel) }
  function sætLag(k, L) {
    bounds(u[`bH${k}`].value, L.øst, L.nord);
    u[`rH${k}`].value.set(L.h[0], L.h[1]);
    lagData[k] = L;
    u.pxH.value.setComponent(k, (L.øst[1] - L.øst[0]) / L.px);
  }

  // Højden (m) i punktet (øst, nord i lagenes retninger, m), lineært mellem pixel som i shaderen (også til roveren),
  // læst i lag 0's billede (h0). Billedet er et vendt ImageBitmap (hent(…, { vendt })), hvor syd står øverst, eller et
  // <img> med nord øverst, hvis browseren ikke kan vende.
  const lærred = document.createElement('canvas');
  const hentet = { h0: null };
  function højdeVed(øst, nordM) {
    const img = hentet.h0;
    if (!img) return 0;
    const L = lagData[0];
    const fx = (øst - L.øst[0]) / (L.øst[1] - L.øst[0]);
    const nord = (nordM - L.nord[0]) / (L.nord[1] - L.nord[0]);
    const fy = img.vendt ? nord : 1 - nord;
    lærred.width = 2;
    lærred.height = 2;
    const c = lærred.getContext('2d', { willReadFrequently: true });
    const x = fx * img.width - 0.5, y = fy * img.height - 0.5;
    c.drawImage(img, Math.floor(x), Math.floor(y), 2, 2, 0, 0, 2, 2);
    const p = c.getImageData(0, 0, 2, 2).data;
    const tx = x - Math.floor(x), ty = y - Math.floor(y);
    const v = (i) => (p[i * 4] * 256 + p[i * 4 + 1]) / 65535;
    const a = v(0) * (1 - tx) + v(1) * tx, b = v(2) * (1 - tx) + v(3) * tx;
    return L.h[0] + (a * (1 - ty) + b * ty) * (L.h[1] - L.h[0]);
  }
  const højdeVedSted = () => højdeVed(u.uSted.value.x, u.uSted.value.y);

  // ---------- Skyggekortene ----------
  const str = !skygger ? [1, 1, 1, 1] : skyggeStr ?? (TEST_HURTIG ? [256, 256, 256, 256] : LAV_KVALITET ? [1024, 512, 1024, 512] : [1024, 1024, 1024, 1024]);
  const lavMål = (n, r1 = false) => new THREE.WebGLRenderTarget(n, n, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, generateMipmaps: false, ...(r1 ? { format: THREE.RedFormat } : {}) });
  // To kort pr. lag (G1 trin 3, del 3): Skyggerne regnes i det ene, mens det andet vises, og de byttes, når laget er
  // regnet færdigt (i strimler, se regnTrin).
  // Glidningen: ét kort med fire kanaler pr. lag i stedet for to (de skiftes ikke, kanalerne gør)
  const lavPar = glid ? (n) => [lavMål(n)] : (n) => [lavMål(n, rød), lavMål(n, rød)];
  const mål = str.map(lavPar);
  // Grove skygger på tablet (G1 trin 3, forslag H): Mens Solen flytter sig (dagen går, skyderen eller "Solnedgang"),
  // regnes skyggerne igen hele tiden. Det kostede ca. en tredjedel ekstra pr. billede, når Solen står lavt. På tablet
  // regnes de da i halv opløsning (en fjerdedel af prisen, lidt blødere kanter), og når Solen har stået stille i
  // SKARP_EFTER billeder, regnes de skarpt igen.
  const grovMål = LAV_KVALITET && skygger ? str.map((n) => lavPar(n / 2)) : null;
  const GROV_INDEN = 60; // billeder: flytter Solen sig igen inden da, efter skyggerne sidst blev regnet færdig, bliver de grove
  const SKARP_EFTER = 20; // billeder uden at Solen flytter sig, før de grove skygger regnes skarpt igen
  // Skyggerne i strimler (G1 trin 3, del 3, jeres valg 14. november 2026): Et helt lag i ét billede kostede 50-90 ms
  // på tabletten, mens Solen flyttede sig (strålen mod Solen følges op til 110 trin for hver pixel). Nu regnes højst
  // STRIMMEL pixel pr. billede, og laget skiftes ind, når alle strimlerne er regnet. Skyggerne er de samme, men følger
  // Solen i små trin (en runde med alle fire lag tager ca. 20 billeder med de grove skygger på tablet, 80 med de
  // skarpe og 16 på pc).
  const STRIMMEL = strimmel ?? (TEST_HURTIG ? 128 * 128 : LAV_KVALITET ? 128 * 256 : 512 * 512);
  const su = { bLag: { value: new THREE.Vector4() }, uPx: { value: 1 }, uSolL: { value: new THREE.Vector3() }, uHMaks: { value: 2000 }, uMargen: { value: 0 } };
  for (let k = 0; k < 4; k++) Object.assign(su, { [`tH${k}`]: u[`tH${k}`], [`bH${k}`]: u[`bH${k}`], [`rH${k}`]: u[`rH${k}`] });
  su.pxH = u.pxH;
  const skyggeMat = new THREE.ShaderMaterial({ uniforms: su, vertexShader: SKYGGE_VERTEX, fragmentShader: skyggeFragment({ R, bred, kant }), depthTest: false, depthWrite: false });
  // Glidningen: en strimmel skrives kun i én kanal (blandingen med en fast farve beholder de andre tre: kilde gange
  // farven plus det, der stod, gange 1 minus farven). Kanalen vælges i regnTrin (blendColor og blendAlpha).
  if (glid) {
    Object.assign(skyggeMat, {
      blending: THREE.CustomBlending, blendSrc: THREE.ConstantColorFactor, blendDst: THREE.OneMinusConstantColorFactor,
      blendSrcAlpha: THREE.ConstantAlphaFactor, blendDstAlpha: THREE.OneMinusConstantAlphaFactor,
    });
  }
  const skyggeScene = new THREE.Scene();
  skyggeScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), skyggeMat));
  const skyggeKamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  // Ambient occlusion: ét kort pr. lag (halv opløsning er nok, det er bløde overgange), regnet ét lag ad gangen, når
  // et nyt sted er lagt ind (aoKø), før skyggerne. uAO er 0, indtil alle fire er regnet.
  const aoStr = TEST_HURTIG ? 128 : 512;
  const aoMål = [0, 1, 2, 3].map(() => lavMål(aoStr));
  const aoU = { bLag: { value: new THREE.Vector4() }, uPx: { value: 1 } };
  for (let k = 0; k < 4; k++) Object.assign(aoU, { [`tH${k}`]: u[`tH${k}`], [`bH${k}`]: u[`bH${k}`], [`rH${k}`]: u[`rH${k}`] });
  aoU.pxH = u.pxH;
  const aoMat = new THREE.ShaderMaterial({ uniforms: aoU, vertexShader: SKYGGE_VERTEX, fragmentShader: AO_FRAGMENT, depthTest: false, depthWrite: false });
  const aoScene = new THREE.Scene();
  aoScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), aoMat));
  // Shaderne, der regner skyggerne og AO, laves i baggrunden med det samme, mens kortene hentes (jeres målinger
  // 11. december 2026: "bLag, uPx, uSolL" og "bLag, uPx, tH0" kostede 50-240 ms, første gang skyggerne blev regnet i
  // kredsløb). Kun hvor browseren kan oversætte i baggrunden. Samme mål og scene som tegningen (et skyggekort).
  // lavRegneShadere: de samme to shadere på bestilling, også på hovedtråden, og færdig(), når de er klar (Stå på månerne
  // laver dem, mens tæppet er sort: på Tab A11 kostede hver shader 133-269 ms i ét stræk, Småting · Ryk på tabletten).
  function lavRegneShadere({ hovedtråd = false, aktiv = () => true, færdig = () => {} } = {}) {
    let mangler = skygger ? 2 : 1;
    const én = () => { if (--mangler === 0) færdig(); };
    if (skygger) lavShadereFørst(skyggeScene, aktiv, { hovedtråd, færdig: én, mål: mål[0][0], scene: skyggeScene, kamera: skyggeKamera });
    lavShadereFørst(aoScene, aktiv, { hovedtråd, færdig: én, mål: aoMål[0], scene: aoScene, kamera: skyggeKamera });
  }
  // regneSenere: ikke med det samme (Stå på Mars bygges, mens kameraet flyver ned, og på Mali er baggrunden ikke gratis:
  // mars.js laver dem, når kameraet står stille, Småting · Hakkene på månerne og Mars, 28. december 2026)
  if (!regneSenere) lavRegneShadere();
  let aoKø = [];
  function regnAO() {
    const k = aoKø.pop();
    const L = lagData[k];
    if (L) {
      bounds(aoU.bLag.value, L.øst, L.nord);
      aoU.uPx.value = (L.øst[1] - L.øst[0]) / aoStr;
      const før = renderer.getRenderTarget();
      renderer.setRenderTarget(aoMål[k]);
      renderer.render(aoScene, skyggeKamera);
      renderer.setRenderTarget(før);
      u[`tA${k}`].value = aoMål[k].texture;
    }
    if (!aoKø.length) u.uAO.value = 1;
  }
  const regnetSol = new THREE.Vector3(0, -1, 0);
  let skyggeKø = [];
  let igang = null; // { k, m, i, n }: laget k regnes i kortet m, strimmel i af n
  const regner = () => skyggeKø.length > 0 || igang !== null;
  let sidstStrimler = 0; // (til tests)
  let grov = false; // skyggerne regnes (eller er regnet) i halv opløsning
  let billederSiden = Infinity; // billeder, siden en runde med skygger startede eller blev færdig
  let heleLag = false; // et nyt sted: hele lag ad gangen (det sker under tonen, og skyggerne skal passe med det samme)
  // Glidningen (glid): det, hvert lag viser. mål: kortet, ny og gl: kanalen med det nyeste og det forrige skyggekort
  // (-1: intet), f: hvor langt overgangen fra gl til ny er (0-1), tanNy og tanGl: Solens højde (tangens), da de blev regnet.
  // f vokser med 1 / periode pr. billede, hvor periode er antallet af billeder i en runde. Starter runderne lige efter
  // hinanden (det gør de, mens Solen flytter sig), er f præcis 1, når det næste kort er færdigt, så der er intet spring.
  const tomVis = () => ({ mål: null, ny: -1, gl: -1, f: 1, tanNy: 0, tanGl: 0 });
  let vis = [0, 1, 2, 3].map(tomVis);
  let periode = 16;
  const tanAf = (s) => s.y / Math.max(Math.hypot(s.x, s.z), 1e-5);
  let tanFør = null, tanFart = 0; // (Solens højde i sidste billede og hvor hurtigt den ændrer sig: til uMargen)
  function nyeSkygger(g = false, hele = false) {
    if (!skygger) return;
    skyggeKø = [3, 2, 1, 0];
    heleLag = hele;
    igang = null; // (en halvt regnet runde smides væk: dens kort vises ikke)
    regnetSol.copy(u.uSol.value);
    grov = g;
    billederSiden = 0;
    // (antallet af billeder i runden, når den kører uden afbrud)
    periode = skyggeKø.reduce((s, k) => s + (hele ? 1 : antalStrimler((grov ? grovMål : mål)[k][0])), 0);
    globalThis.atomlabMåler?.(g ? 'skyggerne regnes (grove, Solen flytter sig)' : 'skyggerne regnes');
  }
  const antalStrimler = (m) => Math.max(1, Math.round((m.width * m.height) / STRIMMEL));
  // Til målingen (skyggeMåling.vent): én pixel læses, så der ventes, til grafikkortet har tegnet strimlen
  const pxBuf = new Uint8Array(4);
  // Regn én strimmel af det næste lag (hele: hele laget på én gang, fx før landskabet vises). Hele runden bruger Solen,
  // som den stod, da runden startede (regnetSol), så strimlerne passer sammen.
  function regnTrin(hele = false) {
    if (!igang) {
      const k = skyggeKø.pop();
      const L = lagData[k];
      if (!L) return;
      const par = (grov ? grovMål : mål)[k];
      let m, c = 0;
      if (glid) {
        // Én kanal, der ikke vises: hverken det nyeste eller det forrige kort (er kortet ikke det, laget viser, kanal r)
        m = par[0];
        const v = vis[k];
        if (m === v.mål) c = [0, 1, 2, 3].find((i) => i !== v.ny && i !== v.gl);
      } else m = par[0].texture === u[`tS${k}`].value ? par[1] : par[0]; // det, der ikke vises
      const første = !renderer.properties.get(m).__webglFramebuffer; // (kortet er ikke brugt før: laves nu i grafikkortet)
      igang = { k, m, c, i: 0, n: hele ? 1 : antalStrimler(m), tan: tanAf(regnetSol), første };
      sidstStrimler = igang.n;
    }
    const { k, m, n, c } = igang;
    const L = lagData[k];
    bounds(su.bLag.value, L.øst, L.nord);
    su.uPx.value = (L.øst[1] - L.øst[0]) / m.width;
    su.uSolL.value.set(regnetSol.x, -regnetSol.z, regnetSol.y);
    su.uHMaks.value = hMaks();
    // (glidningen: så meget lavere kan Solen stå, mens kortet vises, se uSkS. Kun mens den flytter sig.)
    su.uMargen.value = glid && !hele ? Math.min(SKIFT_MAKS / KANT_SKALA, Math.abs(tanFart) * periode * 2.5) : 0;
    const y0 = Math.floor((igang.i * m.height) / n), y1 = Math.floor(((igang.i + 1) * m.height) / n);
    m.scissor.set(0, y0, m.width, y1 - y0);
    m.scissorTest = n > 1;
    const før = renderer.getRenderTarget();
    const autoClear = renderer.autoClear;
    if (glid) {
      skyggeMat.blendColor.setRGB(+(c === 0), +(c === 1), +(c === 2));
      skyggeMat.blendAlpha = +(c === 3);
      renderer.autoClear = false; // (de andre kanaler skal blive)
    }
    const måles = skyggeMåling.vent && glid && globalThis.atomlabMåler;
    const gl = måles ? renderer.getContext() : null;
    const t0 = måles ? performance.now() : 0;
    if (måles) gl.finish();
    const t1 = måles ? performance.now() : 0;
    renderer.setRenderTarget(m);
    renderer.render(skyggeScene, skyggeKamera);
    if (måles) {
      renderer.readRenderTargetPixels(m, 0, y0, 1, 1, pxBuf);
      const t2 = performance.now();
      const l = skyggeMåling.strimler;
      l.push({ k, grov, i: igang.i, n, px: m.width * (y1 - y0), ms: t2 - t1, vent: t1 - t0, første: igang.første && igang.i === 0 });
      if (l.length > 3000) l.splice(500, 1); // (de første 500 bliver: dem, der viser starten)
    }
    renderer.autoClear = autoClear;
    renderer.setRenderTarget(før);
    if (globalThis.atomlabMålerBillede) globalThis.atomlabMålerBillede(`skygge: lag ${k} ${grov ? 'grov' : 'skarp'} ${igang.i + 1}/${n}${igang.første && igang.i === 0 ? ', nyt kort' : ''}`);
    if (++igang.i < n) return;
    if (glid) {
      // Det nye kort vises: Det forrige glider ud (samme kort: f fra 0), eller det nye vises med det samme (et nyt sted,
      // eller et andet kort, fx de grove skygger på tablet, hvor de to kort ikke kan blandes)
      const v = vis[k];
      if (!hele && m === v.mål && v.ny >= 0) { v.gl = v.ny; v.tanGl = v.tanNy; v.f = 0; }
      else { v.gl = -1; v.f = 1; }
      Object.assign(v, { mål: m, ny: c, tanNy: igang.tan });
    }
    igang = null;
    u[`tS${k}`].value = m.texture;
    if (k === 0) u.uSkygger.value = 1;
    if (!skyggeKø.length) billederSiden = 0; // (runden er færdig)
  }
  // Glidningen, hvert billede: f vokser, og vægtene og Solens højde nu (uSkV, uSkS) sættes. Forskellen i Solens højde
  // højst SKIFT_MAKS (i kortets enheder): Kortet kender kun afstanden til kanten op til ±0,125 i tangens (KANT_SKALA 4),
  // og med højst 0,48 bliver et punkt dybt i skygge eller helt i sol ved med at være det (se SKYGGE_GLID_GLSL).
  const SKIFT_MAKS = 0.48;
  function glidVægte() {
    const tanNu = tanAf(u.uSol.value);
    if (tanFør !== null) tanFart = tanFart * 0.8 + (tanNu - tanFør) * 0.2;
    tanFør = tanNu;
    const e = u.uSkV.value.elements;
    e.fill(0);
    const skift = (tan) => THREE.MathUtils.clamp((tanNu - tan) * KANT_SKALA, -SKIFT_MAKS, SKIFT_MAKS);
    for (let k = 0; k < 4; k++) {
      const v = vis[k];
      v.f = Math.min(1, v.f + 1 / Math.max(periode, 1));
      if (v.ny < 0) { e[k * 4] = 1; u.uSkS.value.setComponent(k, 0); continue; }
      const w = v.gl < 0 ? 1 : v.f;
      e[k * 4 + v.ny] += w;
      if (v.gl >= 0) e[k * 4 + v.gl] += 1 - w;
      u.uSkS.value.setComponent(k, w * skift(v.tanNy) + (1 - w) * (v.gl < 0 ? 0 : skift(v.tanGl)));
    }
  }

  return {
    u,
    tom,
    hvid,
    net: [retninger, ringe],
    lavNet,
    sætLag,
    lagData,
    bounds,
    hentet, // hentet.h0: lag 0's højdekort som billede (til højdeVed)
    højdeVed,
    højdeVedSted,
    nyeSkygger,
    lavRegneShadere,
    // Et nyt sted er lagt ind: hele skyggelag ad gangen og ambient occlusion forfra
    nytSted() {
      nyeSkygger(false, true);
      aoKø = [3, 2, 1, 0];
      u.uAO.value = 0;
      vis = [0, 1, 2, 3].map(tomVis);
    },
    // Solen har flyttet sig (aktiv: der står et sted). Flytter Solen sig midt i en skarp runde på tablet, startes
    // forfra med grove skygger: En skarp runde i strimler tager ca. 80 billeder, og ellers ville skyggerne følge Solen
    // meget langsomt. Med glidningen starter den næste runde, så snart Solen har flyttet sig bare lidt (runderne kommer
    // lige efter hinanden, så overgangen er færdig, præcis når det næste kort er).
    følgSol(aktiv) {
      const flyttet = aktiv && skyggeMåling.følg && regnetSol.angleTo(u.uSol.value) > (glid ? 0.00005 : 0.004);
      if (flyttet && (!regner() || (grovMål && !grov && !heleLag))) nyeSkygger(Boolean(grovMål) && billederSiden < GROV_INDEN);
    },
    // Hvert billede: kameraets højde (til disen), ét skyggekort eller AO-kort ad gangen
    opdater(kamera) {
      tegnet = 0;
      u.uKamH.value = u.uH0.value + kamera.position.y * 1000;
      u.uKam.value.copy(kamera.position).multiplyScalar(1000);
      u.uKamOp.value = kamera.position.y * 1000;
      billederSiden++;
      if (grov && !regner() && billederSiden > SKARP_EFTER && skyggeMåling.følg) nyeSkygger(false); // Solen står stille igen
      if (aoKø.length) regnAO();
      else if (regner()) regnTrin(heleLag);
      if (glid) glidVægte();
    },
    // Før landskabet vises (G1 trin 3, del 3): regn ét helt skyggelag. Giver true, når alle lag er regnet.
    forbered() {
      if (aoKø.length) { regnAO(); return false; }
      if (regner()) regnTrin(true);
      return !regner();
    },
    // Til tests
    test: () => ({
      net: [retninger, ringe], stykker: [tegnet, STYKKER], skygger: u.uSkygger.value, ao: u.uAO.value, groveSkygger: grov, strimler: sidstStrimler, strimmel: STRIMMEL, regner: regner(),
      // glidningen: vægten af hver kanal pr. lag (rgba), Solens højde nu i forhold til kortene, og hvert lags tilstand
      glid: glid ? { vægte: [0, 1, 2, 3].map((k) => u.uSkV.value.elements.slice(k * 4, k * 4 + 4)), skift: u.uSkS.value.toArray(), periode, lag: vis.map((v) => ({ kort: v.mål ? (grovMål?.some((p) => p[0] === v.mål) ? 'grov' : 'skarp') : null, ny: v.ny, gl: v.gl, f: v.f })) } : null,
    }),
    venterAO: () => aoKø.length > 0,
    // Billederne bruges ikke mere: slip dem, så de kan slettes fra grafikkortet. Nettet og shaderne bliver.
    frigiv() {
      skyggeKø = [];
      aoKø = [];
      igang = null;
      vis = [0, 1, 2, 3].map(tomVis);
      hentet.h0 = null;
      for (const n of Object.keys(u)) if (u[n].value?.isTexture && /^t(H|F)\d$/.test(n)) u[n].value = tom;
    },
    stop() {
      for (const { geo } of stykker) geo.dispose();
      skyggeMat.dispose();
      for (const m of [...mål, ...(grovMål ?? [])].flat()) m.dispose();
      for (const m of aoMål) m.dispose();
      aoMat.dispose();
      tom.dispose();
      hvid.dispose();
    },
  };
}
