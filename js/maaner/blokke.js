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

// Pr. måne: antal (Normal, Høj), hvor langt ud (m), diametre (m, mindst og størst), hvor stejl fordelingen er (flere små
// end store: antal større end d ∝ d^-hæld), hvor flade (højde/bredde), kantede (flad skygning) og farven (lineær)
export const BLOKKE = {
  europa: { antal: [900, 1800], r: 55, d: [0.15, 2.4], hæld: 1.5, flad: [0.3, 0.7], kantet: true, farve: [0.86, 0.91, 1.0], lys: 0.9 },
  enceladus: { antal: [500, 1000], r: 55, d: [0.2, 1.8], hæld: 1.5, flad: [0.28, 0.5], kantet: false, farve: [0.95, 0.97, 1.0], lys: 0.95 },
  titan: { antal: [1200, 2400], r: 14, d: [0.04, 0.15], hæld: 2.0, flad: [0.5, 0.75], kantet: false, farve: [1, 1, 1], lys: 1.0 },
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

// Én form: en kugle (icosaeder), skåret til af nogle planer (kantede flader) eller bulet (runde), og vendt med flad
// eller glat skygning. fin: icosaederets underdeling for de runde (Titans små sten: 1 = 80 trekanter, ellers 2 = 320). Højden er 1 (fra -0,5 til 0,5 før blokken gøres flad).
function lavForm(r, kantet, fin = 2) {
  const g = new THREE.IcosahedronGeometry(1, kantet ? 1 : fin);
  const p = g.attributes.position;
  const planer = [];
  if (kantet) for (let k = 0; k < 6; k++) {
    const n = new THREE.Vector3(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize();
    planer.push([n, 0.55 + 0.35 * r()]);
  }
  const bule = [r() * 9, r() * 9, r() * 9];
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    if (kantet) {
      for (const [n, d] of planer) { const s = v.dot(n); if (s > d) v.addScaledVector(n, d - s); }
    } else {
      const b = 0.85 + 0.15 * Math.sin(v.x * 2.1 + bule[0]) * Math.sin(v.y * 1.7 + bule[1]) * Math.sin(v.z * 2.3 + bule[2]);
      v.multiplyScalar(b);
    }
    p.setXYZ(i, v.x, v.y, v.z);
  }
  // (den nederste del flades lidt, så den ligger på jorden)
  for (let i = 0; i < p.count; i++) p.setY(i, Math.max(p.getY(i), -0.75));
  if (kantet) g.computeVertexNormals(); // (ikke delte punkter: flad skygning, kanterne ses)
  else {
    // Glat: normalen i hvert punkt er middel af fladerne om det (punkterne er ikke delte i icosaederet)
    g.computeVertexNormals();
    const n = g.attributes.normal, sum = new Map();
    const nøgle = (i) => `${p.getX(i).toFixed(4)},${p.getY(i).toFixed(4)},${p.getZ(i).toFixed(4)}`;
    for (let i = 0; i < p.count; i++) {
      const k = nøgle(i), s = sum.get(k) ?? [0, 0, 0];
      s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i);
      sum.set(k, s);
    }
    for (let i = 0; i < p.count; i++) {
      const s = sum.get(nøgle(i)), l = Math.hypot(...s) || 1;
      n.setXYZ(i, s[0] / l, s[1] / l, s[2] / l);
    }
  }
  g.computeBoundingBox();
  const bb = g.boundingBox;
  g.translate(0, -bb.min.y, 0); // (bunden i 0)
  g.scale(1, 1 / (bb.max.y - bb.min.y), 1);
  g.computeBoundingSphere();
  return g;
}

const SKYGGE_VERTEX = /* glsl */ `
  uniform mat4 uLysMat;
  void main() { gl_Position = uLysMat * instanceMatrix * vec4(position, 1.0); }`;
const SKYGGE_FRAGMENT = /* glsl */ `void main() { gl_FragColor = vec4(1.0); }`;

// Til landskabets fragment-shader og blokkenes: blokSkygge(rel, bias) er 1 i sol og 0 i skyggen af en blok (rel: m fra
// stedet, øst, op, syd, bias: i kortets dybde, 1 = 120 m). Kortets kant (kortet dækker ca. 116 m) og punkter uden for det
// giver 1. PCF med 5 opslag (kortet er lineært filtreret, så hvert opslag er 2 × 2).
export function blokSkyggeGlsl(str, tap = 5) {
  return /* glsl */ `
  #define BLOKKE
  #define BLOK_TAP ${tap}
  uniform sampler2DShadow tBlokke;
  uniform mat4 uBlokMat;
  uniform float uBlokke;      // 0, til kortet er regnet, og styrken
  uniform float uBlokBlod;    // hvor bred kanten er (i kortets enheder, 1 = hele kortet)
  float blokSkygge(vec3 rel, float bias) {
    if (uBlokke <= 0.0) return 1.0;
    vec4 l = uBlokMat * vec4(rel, 1.0);
    vec3 q = l.xyz * 0.5 + 0.5;
    if (q.x <= 0.01 || q.x >= 0.99 || q.y <= 0.01 || q.y >= 0.99 || q.z >= 1.0) return 1.0;
    float d = q.z - bias;
    vec2 o = vec2(uBlokBlod);
    #if BLOK_TAP == 1
    float s = texture(tBlokke, vec3(q.xy, d)); // (Normal: ét opslag, kortet er lineært filtreret, så det er 2 × 2)
    #else
    float s = texture(tBlokke, vec3(q.xy, d)) * 0.36
      + texture(tBlokke, vec3(q.xy + vec2(o.x, o.y * 0.3), d)) * 0.16
      + texture(tBlokke, vec3(q.xy - vec2(o.x, o.y * 0.3), d)) * 0.16
      + texture(tBlokke, vec3(q.xy + vec2(-o.x * 0.3, o.y), d)) * 0.16
      + texture(tBlokke, vec3(q.xy - vec2(-o.x * 0.3, o.y), d)) * 0.16;
    #endif
    return mix(1.0, s, uBlokke);
  }`;
}

// Blokkenes vertex-shader: rel (m fra stedet) og normalen
const BLOK_VERTEX = /* glsl */ `
  varying vec3 vRel;
  varying vec3 vNb;
  varying float vLys;
  attribute float aLys;
  void main() {
    vec4 m = instanceMatrix * vec4(position, 1.0);
    vRel = m.xyz;
    vNb = normalize(mat3(instanceMatrix) * normal);
    vLys = aLys;
    gl_Position = projectionMatrix * modelViewMatrix * m;
  }`;

// m: månens id. u: landskabets uniforms (kerne.u og isverdenens/Titans egne: lyset), som blokkene deler. lys: GLSL, der
// regner lyset på blokken (funktionen blokLys(n, rel, V, sk, a) giver farven før eksponeringen). hoved: det, lys skal bruge.
// Giver gruppe (blokkene, læg den i landskabets gruppe), læg(højdeVed, steder) (læg blokkene om stederne: [øst, nord] m
// fra lagenes midte, og højdeVed(øst, nord) fra kernen), uniforms (til landskabets shader: tBlokke, uBlokMat, uBlokke,
// uBlokBlod), opdater(sol, kamM) og frigiv/stop.
export function lavBlokke({ renderer, m, u, R, hoved, lys, slut = '' }) {
  const B = BLOKKE[m];
  const T = BLOKKE_TRIN();
  const gruppe = new THREE.Group();
  gruppe.scale.setScalar(0.001); // (blokkene i m, landskabet i km)
  if (!T.til) return { gruppe, uniforms: {}, glsl: '', læg() {}, opdater() {}, lavRegneShadere: ({ færdig } = {}) => færdig?.(), test: () => ({ antal: 0 }), frigiv() {}, stop() {} };
  const titan = m === 'titan';
  const r = frø(m === 'europa' ? 101 : m === 'enceladus' ? 202 : 303);
  const VARIANTER = 4;
  const former = Array.from({ length: VARIANTER }, () => lavForm(r, B.kantet, titan ? 1 : 2));
  const maks = TEST_HURTIG ? 120 : B.antal[T.n];
  // Skyggekortet fra Solen (dybden af blokkene), lineært filtreret med sammenligning (PCF)
  const STR = T.kort;
  const mål = new THREE.WebGLRenderTarget(STR, STR, { depthBuffer: true, format: THREE.RedFormat, generateMipmaps: false });
  mål.depthTexture = new THREE.DepthTexture(STR, STR, THREE.UnsignedIntType);
  mål.depthTexture.compareFunction = THREE.LessEqualCompare;
  mål.depthTexture.minFilter = mål.depthTexture.magFilter = THREE.LinearFilter;
  // (kortet laves i grafikkortet med det samme og tømmes: En sampler2DShadow uden en dybdetekstur bag sig får WebGL til at
  // afvise hele tegningen, så landskabet manglede under landingen, til kortet var regnet første gang)
  {
    const før = renderer.getRenderTarget();
    renderer.setRenderTarget(mål);
    renderer.clear(false, true, false);
    renderer.setRenderTarget(før);
  }
  const su = { uLysMat: { value: new THREE.Matrix4() } };
  // (kun dybden bruges: ingen farve skrives, for kortet regnes ofte, mens dagen går)
  const skyggeMat = new THREE.ShaderMaterial({ uniforms: su, vertexShader: SKYGGE_VERTEX, fragmentShader: SKYGGE_FRAGMENT, side: THREE.DoubleSide, colorWrite: false });
  const skyggeScene = new THREE.Scene();
  const skyggeKamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const uniforms = {
    tBlokke: { value: mål.depthTexture }, uBlokMat: { value: new THREE.Matrix4() }, uBlokke: { value: 0 },
    // (kantens bredde i kortet: Titan ca. 3,5 cm, den bløde skygge under stenene; ellers ca. 1,5 cm, mindst én pixel)
    uBlokBlod: { value: Math.max(titan ? 0.035 : 0.015, (1.2 * 2 * (titan ? 22 : 58)) / STR) / (2 * (titan ? 22 : 58)) },
  };
  const glsl = blokSkyggeGlsl(STR, T.n ? 5 : 1); // (Høj: fem opslag, blødere kant)
  const bu = { ...u, ...uniforms, uBlokFarve: { value: new THREE.Vector3(...B.farve) } };
  // Isens (eller stenens) overflade på blokkene: flisen fra detaljerne (js/maaner/detalje.js) lagt på fra tre sider
  // (x, y og z), halvt så stor som på jorden, så blokkene ikke er glatte
  const mat = new THREE.ShaderMaterial({
    uniforms: bu,
    vertexShader: BLOK_VERTEX,
    fragmentShader: /* glsl */ `
      ${detaljeHoved(m)}
      ${hoved}
      ${glsl}
      uniform vec3 uBlokFarve;
      uniform vec3 uKam;
      varying vec3 vRel;
      varying vec3 vNb;
      varying float vLys;
      ${lys}
      void main() {
        vec3 n = normalize(vNb);
        vec3 V = normalize(uKam - vRel);
        if (dot(n, V) < 0.0) n = -n; // (begge sider: de flade blokke kan ses fra kanten)
        float aoB = 1.0;
        #ifdef DETALJE
        if (uDetalje > 0.0) {
          vec3 bw = pow(abs(n), vec3(4.0));
          bw /= bw.x + bw.y + bw.z;
          vec3 q = vRel / (D_S.x * 0.5);
          vec4 tx = texture2D(tDetalje, q.zy), ty = texture2D(tDetalje, q.xz), tz = texture2D(tDetalje, q.xy);
          vec2 gx = (tx.rg - 0.5) * 2.0 * D_HAELD, gy = (ty.rg - 0.5) * 2.0 * D_HAELD, gz = (tz.rg - 0.5) * 2.0 * D_HAELD;
          n = normalize(n + 0.35 * (bw.x * vec3(0.0, -gx.y, -gx.x) + bw.y * vec3(-gy.x, 0.0, -gy.y) + bw.z * vec3(-gz.x, -gz.y, 0.0)));
          aoB = mix(1.0, dot(bw, vec3(tx.a, ty.a, tz.a)), 0.6);
        }
        #endif
        // (blokkens egen skygge kun på de sider, der vender mod Solen, og med god afstand, ellers en takket kant)
        float sk = ${titan ? '1.0' : 'mix(1.0, blokSkygge(vRel + n * 0.05, 0.0008), smoothstep(0.02, 0.25, dot(n, uSol)))'};
        gl_FragColor = vec4(blokLys(n, vRel, V, sk, uBlokFarve * vLys * mix(1.0, aoB, 0.6)), 1.0);
        ${slut}
      }`,
  });
  mat.extensions = { derivatives: true };
  const net = former.map((g) => {
    const mesh = new THREE.InstancedMesh(g, mat, maks);
    mesh.count = 0;
    mesh.frustumCulled = false;
    mesh.geometry.setAttribute('aLys', new THREE.InstancedBufferAttribute(new Float32Array(maks), 1));
    gruppe.add(mesh);
    const skygge = new THREE.InstancedMesh(g, skyggeMat, maks);
    skygge.count = 0;
    skygge.frustumCulled = false;
    skygge.instanceMatrix = mesh.instanceMatrix; // (de samme pladser)
    skyggeScene.add(skygge);
    return { mesh, skygge };
  });
  // Skyggekortets shader laves i baggrunden med det samme (ellers blev den lavet første gang under ca. 400 m, midt i
  // landingen). Blokkenes egen shader laves med månens gruppe (staamaaner.js). lavRegneShadere: den samme på bestilling,
  // også på hovedtråden (staamaaner.js laver den, mens tæppet er sort, Småting · Ryk på tabletten).
  function lavRegneShadere({ hovedtråd = false, aktiv = () => true, færdig = () => {} } = {}) {
    lavShadereFørst(skyggeScene, aktiv, { hovedtråd, færdig, mål, scene: skyggeScene, kamera: skyggeKamera });
  }
  lavRegneShadere();

  // Læg blokkene om stederne ([øst, nord] m fra lagenes midte, det første er midten af nettet, uSted). img og L: lag 0's
  // højdekort og data (kernens hentet.h0 og lagData[0]), h0: højden under kameraet (uH0).
  const midt = new THREE.Vector2();
  let lagt = 0;
  function læg(img, Ldata, steder, h0) {
    if (!img || !Ldata) return;
    const højdeVed = højdeTabel(img, Ldata);
    const [s0] = steder;
    midt.set(s0[0], s0[1]);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), pos = new THREE.Vector3();
    const op = new THREE.Vector3(0, 1, 0), nn = new THREE.Vector3(), drej = new THREE.Quaternion();
    const tæller = new Array(VARIANTER).fill(0);
    const rr = frø(m === 'europa' ? 7 : m === 'enceladus' ? 8 : 9);
    const pr = Math.floor(maks / steder.length);
    for (const [sø, sn] of steder) {
      let lagtHer = 0;
      for (let forsøg = 0; forsøg < pr * 6 && lagtHer < pr; forsøg++) {
        // Pladsen (flere tæt på end langt væk, ikke helt hvor man står) og størrelsen (mange små, få store; de små kun
        // tæt på)
        const a = rr() * Math.PI * 2, rad = Math.pow(rr(), 0.85) * B.r;
        const d = B.d[0] * Math.pow(1 - rr() * (1 - Math.pow(B.d[0] / B.d[1], B.hæld)), -1 / B.hæld);
        if (rad < 1.2 + d || d < rad * (titan ? 0.004 : 0.0022)) continue;
        const ø = sø + Math.sin(a) * rad, no = sn + Math.cos(a) * rad;
        // Flest i pletter (Europa: det rodede felt, Enceladus: få og spredte, Titan: pletter som på Huygens' billede)
        const plet = støj2(ø / 9.3, no / 9.3) * 0.65 + støj2(ø / 3.1 + 7, no / 3.1) * 0.35;
        if (rr() > (titan ? 0.15 + 0.85 * plet * plet * 1.6 : 0.25 + plet)) continue;
        const h = højdeVed(ø, no);
        const e = 0.6;
        const hx = (højdeVed(ø + e, no) - højdeVed(ø - e, no)) / (2 * e), hy = (højdeVed(ø, no + e) - højdeVed(ø, no - e)) / (2 * e);
        if (Math.hypot(hx, hy) > (titan ? 0.5 : m === 'enceladus' ? 0.95 : 0.7)) continue; // (ikke på de stejleste vægge; Enceladus står på en skrå vold)
        if (titan && h < 0.08) continue; // (ikke i søen)
        const de = ø - midt.x, dn = no - midt.y;
        const flad = B.flad[0] + (B.flad[1] - B.flad[0]) * rr();
        const bred = d, dyb = d * (0.6 + 0.5 * rr());
        // Lagt på jorden: lidt sunket ned (den nederste fjerdedel), hældet som jorden og drejet
        nn.set(-hx, 1, hy).normalize();
        drej.setFromUnitVectors(op, op.clone().lerp(nn, 0.7).normalize());
        q.setFromAxisAngle(op, rr() * Math.PI * 2).premultiply(drej);
        const højde = d * flad;
        const krum = (de * de + dn * dn) / (2 * R);
        pos.set(de, h - h0 - krum - højde * (0.22 + 0.1 * rr()) - (T.n ? 0.03 : 0), -dn);
        s.set(bred, højde, dyb);
        M.compose(pos, q, s);
        const k = Math.floor(rr() * VARIANTER);
        if (tæller[k] >= maks) continue;
        net[k].mesh.setMatrixAt(tæller[k], M);
        net[k].mesh.geometry.attributes.aLys.array[tæller[k]] = B.lys * (0.9 + 0.2 * rr());
        tæller[k]++;
        lagtHer++;
      }
    }
    lagt = 0;
    for (const [k, { mesh, skygge }] of net.entries()) {
      mesh.count = skygge.count = tæller[k];
      mesh.instanceMatrix.needsUpdate = true;
      mesh.geometry.attributes.aLys.needsUpdate = true;
      lagt += tæller[k];
    }
    regnetSol.set(0, 0, 0); // (skyggekortet regnes forfra)
  }

  // Skyggekortet: et ortografisk kamera langs Solen (Titan: lige oppefra) om kameraet, regnet igen, når Solen eller
  // kameraet har flyttet sig.
  // Solen: højst SOL_SKRIDT rad ad gangen (Måner · Skyggerne hopper, 14. december 2026). Før 0,002 rad: Med ▶ på Europa
  // blev kortet regnet ca. 5 gange i sekundet, og hver gang lå kortets pixel (2,8-5,7 cm) i en ny vinkel, så alle
  // blokkenes skyggekanter sprang op til en pixel i tilfældige retninger (jeres fund på RTX 4060: "bevæger sig lidt frem
  // og tilbage ... 3-4 gange i sekundet"). Med 0,0002 rad flytter kortets pixel sig højst ca. 1 cm (58 m ude) pr. gang,
  // og kanterne glider. Det koster at tegne blokkenes dybde, mens dagen går: ca. 50 gange i sekundet på Europa med ▶,
  // i hvert billede på Enceladus (Tablet har ingen blokke).
  const SOL_SKRIDT = 0.0002;
  let gange = 0; // (til tests: hvor mange gange kortet er regnet)
  const regnetSol = new THREE.Vector3();
  const regnetMidt = new THREE.Vector3(1e9, 0, 0);
  const L = new THREE.Vector3(), x = new THREE.Vector3(), y = new THREE.Vector3(), V = new THREE.Matrix4(), P = new THREE.Matrix4(), flyt = new THREE.Matrix4();
  const OP = new THREE.Vector3(0, 1, 0), midtNu = new THREE.Vector3();
  const BOKS = titan ? 22 : 58; // m: halv bredde
  function opdater(sol, kamM) {
    if (!lagt) return;
    L.copy(titan ? OP : sol);
    if (L.y < 0.005) { uniforms.uBlokke.value = 0; return; }
    midtNu.set(kamM.x * 1000, 0, kamM.z * 1000);
    if (regnetSol.angleTo(L) < SOL_SKRIDT && regnetMidt.distanceTo(midtNu) < 8 && regnetSol.lengthSq() > 0) return;
    regnetSol.copy(L);
    regnetMidt.copy(midtNu);
    x.set(0, 1, 0).cross(L);
    if (x.lengthSq() < 1e-6) x.set(1, 0, 0);
    x.normalize();
    y.crossVectors(L, x);
    // Fra m (stedets retninger) til lysets: x, y på tværs af strålen, z langs den (mod Solen)
    V.makeBasis(x, y, L).transpose();
    V.multiply(flyt.makeTranslation(-midtNu.x, -midtNu.y, -midtNu.z));
    // (z i lysets retninger peger mod Solen, og et ortografisk kamera ser mod -z: det nærmeste Solen får den mindste dybde)
    P.makeOrthographic(-BOKS, BOKS, BOKS, -BOKS, -60, 60);
    su.uLysMat.value.multiplyMatrices(P, V);
    uniforms.uBlokMat.value.copy(su.uLysMat.value);
    const før = renderer.getRenderTarget();
    renderer.setRenderTarget(mål);
    renderer.clear(false, true, false);
    renderer.render(skyggeScene, skyggeKamera);
    renderer.setRenderTarget(før);
    uniforms.uBlokke.value = titan ? 0.75 : 1;
    gange++;
  }

  return {
    gruppe, uniforms, glsl, læg, opdater, skyggeScene, skyggeKamera, mål, lavRegneShadere,
    test: () => ({ antal: lagt, kort: STR, regnet: uniforms.uBlokke.value > 0, gange }),
    frigiv() { lagt = 0; uniforms.uBlokke.value = 0; for (const { mesh, skygge } of net) mesh.count = skygge.count = 0; },
    stop() {
      for (const g of former) g.dispose();
      mat.dispose();
      skyggeMat.dispose();
      mål.dispose();
      mål.depthTexture.dispose();
    },
  };
}
