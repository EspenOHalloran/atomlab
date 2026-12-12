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
export function netVertex({ R, hoved = '', ekstra = '' }) {
  return /* glsl */ `
  attribute vec2 polar;    // vinkel (radianer fra nord mod øst) og afstand (m)
  uniform vec2 uSted;      // stedet i lagenes retninger (m)
  uniform float uH0;       // højden lige under kameraet (m)
  uniform float uSkridt;   // vinklen mellem to retninger i nettet
  varying vec2 vEN;
  varying vec3 vRel;       // fra stedet (m): øst, op, syd
  varying vec3 vN;         // normalen (øst, op, syd)
  ${hoved}
  ${LAG_GLSL}
  void main() {
    vec2 d = vec2(sin(polar.x), cos(polar.x)) * polar.y;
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
      if (h0 + t * tanSol > uHMaks || t > 120000.0) break;
    }
    float bred = ${bred}; // Solens bredde i tangens
    ${kant ? `gl_FragColor = vec4(clamp(0.5 + (tanSol - maks) * ${KANT_SKALA.toFixed(1)}, 0.0, 1.0));` : 'gl_FragColor = vec4(smoothstep(-bred, bred, tanSol - maks));'}
  }`;
}
// Til overfladens fragment-shader (kant: true): lys (1) eller skygge (0) fra kortets værdi. Kanten er Solens bredde, men
// mindst ca. én skærmpixel bred (fwidth), så den ikke flimrer langt væk.
export function skyggeKantGlsl(bred) {
  return /* glsl */ `
  float skyggeAf(float v) {
    float b = max(${(bred * KANT_SKALA).toFixed(5)}, 0.7 * fwidth(v)) + 0.002;
    return smoothstep(0.5 - b, 0.5 + b, v);
  }`;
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
// billede, når skyggerne regnes i strimler (standard som Mars). Mars bruger ingen af dem.
// Giver uniforms (u) til overfladens materiale og det, der skal til for at lægge lag, regne skygger og tegne nettet.
export function lavKerne({ renderer, R, bred, maks = 150000, hMaks, net = null, skyggeStr = null, kant = false, skygger = true, rød = false, strimmel = null }) {
  const [retninger, ringe] = net ?? (TEST_HURTIG ? [256, 300] : LAV_KVALITET ? [640, 640] : [1024, 900]);
  const stykker = lavStykker(retninger, ringe, maks);
  const tom = new THREE.DataTexture(new Uint8Array([128, 0, 0, 255]), 1, 1);
  tom.needsUpdate = true;
  const hvid = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  hvid.needsUpdate = true;
  const u = {
    uSted: { value: new THREE.Vector2() }, uH0: { value: 0 }, uSkridt: { value: (Math.PI * 2) / retninger },
    pxH: { value: new THREE.Vector4(1, 4, 16, 174) }, uKamH: { value: 0 },
    uSol: { value: new THREE.Vector3(0, 1, 0) }, uSkygger: { value: 0 },
    uAO: { value: 0 }, uKam: { value: new THREE.Vector3() }, uKamOp: { value: ØJE },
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
  const lavPar = (n) => [lavMål(n, rød), lavMål(n, rød)];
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
  const su = { bLag: { value: new THREE.Vector4() }, uPx: { value: 1 }, uSolL: { value: new THREE.Vector3() }, uHMaks: { value: 2000 } };
  for (let k = 0; k < 4; k++) Object.assign(su, { [`tH${k}`]: u[`tH${k}`], [`bH${k}`]: u[`bH${k}`], [`rH${k}`]: u[`rH${k}`] });
  su.pxH = u.pxH;
  const skyggeMat = new THREE.ShaderMaterial({ uniforms: su, vertexShader: SKYGGE_VERTEX, fragmentShader: skyggeFragment({ R, bred, kant }), depthTest: false, depthWrite: false });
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
  lavRegneShadere();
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
  function nyeSkygger(g = false, hele = false) {
    if (!skygger) return;
    skyggeKø = [3, 2, 1, 0];
    heleLag = hele;
    igang = null; // (en halvt regnet runde smides væk: dens kort vises ikke)
    regnetSol.copy(u.uSol.value);
    grov = g;
    billederSiden = 0;
    globalThis.atomlabMåler?.(g ? 'skyggerne regnes (grove, Solen flytter sig)' : 'skyggerne regnes');
  }
  // Regn én strimmel af det næste lag (hele: hele laget på én gang, fx før landskabet vises). Hele runden bruger Solen,
  // som den stod, da runden startede (regnetSol), så strimlerne passer sammen.
  function regnTrin(hele = false) {
    if (!igang) {
      const k = skyggeKø.pop();
      const L = lagData[k];
      if (!L) return;
      const par = (grov ? grovMål : mål)[k];
      const m = par[0].texture === u[`tS${k}`].value ? par[1] : par[0]; // det, der ikke vises
      igang = { k, m, i: 0, n: hele ? 1 : Math.max(1, Math.round((m.width * m.height) / STRIMMEL)) };
      sidstStrimler = igang.n;
    }
    const { k, m, n } = igang;
    const L = lagData[k];
    bounds(su.bLag.value, L.øst, L.nord);
    su.uPx.value = (L.øst[1] - L.øst[0]) / m.width;
    su.uSolL.value.set(regnetSol.x, -regnetSol.z, regnetSol.y);
    su.uHMaks.value = hMaks();
    const y0 = Math.floor((igang.i * m.height) / n), y1 = Math.floor(((igang.i + 1) * m.height) / n);
    m.scissor.set(0, y0, m.width, y1 - y0);
    m.scissorTest = n > 1;
    const før = renderer.getRenderTarget();
    renderer.setRenderTarget(m);
    renderer.render(skyggeScene, skyggeKamera);
    renderer.setRenderTarget(før);
    if (++igang.i < n) return;
    igang = null;
    u[`tS${k}`].value = m.texture;
    if (k === 0) u.uSkygger.value = 1;
    if (!skyggeKø.length) billederSiden = 0; // (runden er færdig)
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
    },
    // Solen har flyttet sig (aktiv: der står et sted). Flytter Solen sig midt i en skarp runde på tablet, startes
    // forfra med grove skygger: En skarp runde i strimler tager ca. 80 billeder, og ellers ville skyggerne følge Solen
    // meget langsomt.
    følgSol(aktiv) {
      const flyttet = aktiv && regnetSol.angleTo(u.uSol.value) > 0.004;
      if (flyttet && (!regner() || (grovMål && !grov && !heleLag))) nyeSkygger(Boolean(grovMål) && billederSiden < GROV_INDEN);
    },
    // Hvert billede: kameraets højde (til disen), ét skyggekort eller AO-kort ad gangen
    opdater(kamera) {
      tegnet = 0;
      u.uKamH.value = u.uH0.value + kamera.position.y * 1000;
      u.uKam.value.copy(kamera.position).multiplyScalar(1000);
      u.uKamOp.value = kamera.position.y * 1000;
      billederSiden++;
      if (grov && !regner() && billederSiden > SKARP_EFTER) nyeSkygger(false); // Solen står stille igen
      if (aoKø.length) regnAO();
      else if (regner()) regnTrin(heleLag);
    },
    // Før landskabet vises (G1 trin 3, del 3): regn ét helt skyggelag. Giver true, når alle lag er regnet.
    forbered() {
      if (aoKø.length) { regnAO(); return false; }
      if (regner()) regnTrin(true);
      return !regner();
    },
    // Til tests
    test: () => ({ net: [retninger, ringe], stykker: [tegnet, STYKKER], skygger: u.uSkygger.value, ao: u.uAO.value, groveSkygger: grov, strimler: sidstStrimler, strimmel: STRIMMEL, regner: regner() }),
    venterAO: () => aoKø.length > 0,
    // Billederne bruges ikke mere: slip dem, så de kan slettes fra grafikkortet. Nettet og shaderne bliver.
    frigiv() {
      skyggeKø = [];
      aoKø = [];
      igang = null;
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
