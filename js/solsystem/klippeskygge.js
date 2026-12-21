// Slagskygger på en klode uden luft (Vesta og Ceres, js/asteroider/klode.js). Et valgfrit tillæg til klippeplanet.js.
//
// Skyggerne regnes i kort, der ligger på kloden som højdekortet: Fra hvert punkt går en stråle mod Solen hen over
// højdekortet, og den mindste afstand til jorden undervejs siger, om punktet er i sol (1) eller i skygge (0). Kortets
// pixel står fast på jorden, så kanterne ikke blinker, når Solen flytter sig. Klodens egen krumning er med, så grænsen
// mellem dag og nat (og toppe, der fanger det sidste lys) også kommer herfra.
//
// - Et kort til hele kloden (som højdekortet) og et for hvert lokalt net (grænserne eller nettet over en pol).
// - Kortene regnes kun igen, når Solen har flyttet sig i kuglens egne retninger (regn): grove, mens den gør, så skarpe.
// - Kanten er blød over ca. en pixel i kortet, og lidt mere langt fra det, der kaster skyggen (Solen har en bredde).

import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { lavShadereFørst } from './shadere.js';

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const FRAGMENT = /* glsl */ `
  uniform sampler2D hoejde;
  uniform float hMin;
  uniform float hSpan;
  uniform float overdriv;
  uniform vec3 sol;        // mod Solen (kuglens egne retninger)
  uniform float px;        // en pixel i skyggekortet (radier)
  uniform vec4 boks;       // vest, syd, øst, nord (radianer)
  uniform float polR;      // nettet over en pol: kanten i planet (0 = grænserne i boks), negativ = sydpolen
  varying vec2 vUv;
  const float PI_ = 3.14159265;
  float jord(vec3 n) {
    vec2 uv = vec2(atan(-n.z, n.x) / (2.0 * PI_) + 0.5, asin(clamp(n.y, -1.0, 1.0)) / PI_ + 0.5);
    vec2 v = textureLod(hoejde, uv, 0.0).rg;
    return (hMin + hSpan * (v.x * (65280.0 / 65535.0) + v.y * (255.0 / 65535.0))) * overdriv;
  }
  float iSol(vec3 n) {
    float h = jord(n), d = dot(n, sol), top = 1.0 + (hMin + hSpan) * overdriv;
    // Natten: Strålen kommer ned under den laveste jord
    if (d < 0.0 && (1.0 + h) * sqrt(1.0 - d * d) < 1.0 + hMin * overdriv) return 0.0;
    vec3 p0 = n * (1.0 + h);
    float t = 1.3 * px, s = 1.0;
    for (int i = 0; i < SKRIDT; i++) {
      vec3 p = p0 + sol * t;
      float r = length(p);
      if (r > top) break;
      float c = r - 1.0 - jord(p / r);
      float w = min(0.08 * t, 0.7 * px) + 0.0025 * t; // den bløde kant
      s = min(s, (c + w) / (2.0 * w));
      if (s <= 0.0) return 0.0;
      // Så langt, som strålen kan gå, uden at en side på 45° når op til den, og længere skridt længere væk
      t += max(px * 0.8 + t * 0.018, 0.8 * c);
    }
    return s * s * (3.0 - 2.0 * s);
  }
  void main() {
    vec3 n;
    if (polR != 0.0) {
      vec2 P = (vUv - 0.5) * 2.0 * abs(polR);
      float r2 = dot(P, P), y = (1.0 - r2) / (1.0 + r2);
      n = vec3(P.x * (1.0 + y), y * sign(polR), -P.y * (1.0 + y));
    } else {
      vec2 b = mix(boks.xy, boks.zw, vUv);
      n = vec3(cos(b.y) * cos(b.x), sin(b.y), -cos(b.y) * sin(b.x));
    }
    gl_FragColor = vec4(iSol(normalize(n)), 0.0, 0.0, 1.0);
  }`;

// kugle: kuglens uniforms (højdekortet, højderne og overdriv deles). grov og skarp: { hele: [bredde, højde], lokal } i pixel.
// De grove kort regnes i hvert billede, mens kloden drejer. Står Solen stille (ved et sted eller i pause), regnes de skarpe
// i strimler over nogle billeder og blandes ind (glid, 0-1), så kanterne bliver skarpe uden et hop.
const STRIMLER = 8;
const plan = new THREE.PlaneGeometry(2, 2), planKamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); // (kun til shadereFørst)
export function lavKlippeskygge(kugle, { grov, skarp, skridt = 48 }) {
  const u = { hoejde: kugle.hoejde, hMin: kugle.hMin, hSpan: kugle.hSpan, overdriv: kugle.overdriv, sol: { value: new THREE.Vector3() }, px: { value: 0 }, boks: { value: new THREE.Vector4() }, polR: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, defines: { SKRIDT: skridt }, vertexShader: VERTEX, fragmentShader: FRAGMENT, depthTest: false, depthWrite: false });
  const flade = new FullScreenQuad(mat);
  const kort = [];
  const mål = (b, h, mip) => {
    const m = new THREE.WebGLRenderTarget(b, h, { format: THREE.RedFormat, depthBuffer: false, generateMipmaps: mip, minFilter: mip ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, magFilter: THREE.LinearFilter, anisotropy: mip ? 4 : 1 });
    return m;
  };
  // boks i radianer (vest, syd, øst, nord) eller polR. px(h): en pixel i radier i et kort med h rækker
  function nyt(g, s, boks, polR, px) {
    const k = { grov: mål(...g, true), skarp: mål(...s, false), boks, polR, px, aktiv: true };
    kort.push(k);
    return k;
  }
  const hele = nyt(grov.hele, skarp.hele, new THREE.Vector4(-Math.PI, -Math.PI / 2, Math.PI, Math.PI / 2), 0, (h) => Math.PI / h);
  hele.grov.texture.wrapS = hele.skarp.texture.wrapS = THREE.RepeatWrapping;
  const regnetSol = new THREE.Vector3();
  let højde = null, tegn = '', strimmel = 0, regnet = 0;
  const glid = { value: 0 }; // (en uniform, som kuglen og nettene deler)
  function tegnKort(renderer, k, m) {
    u.boks.value.copy(k.boks);
    u.polR.value = k.polR;
    u.px.value = k.px(m.height);
    renderer.setRenderTarget(m);
    flade.render(renderer);
    regnet++;
  }
  return {
    hele, glid,
    lokalt: (boks, polR) => nyt([grov.lokal, grov.lokal], [skarp.lokal, skarp.lokal], boks, polR, polR ? (h) => (4 * Math.abs(polR)) / h : (h) => (boks.w - boks.y) / h),
    // Kaldes hvert billede: sol er retningen mod Solen i kuglens egne retninger
    regn(renderer, sol) {
      if (!u.hoejde.value) return;
      const nu = kort.map((k) => (k.aktiv ? 1 : 0)).join('');
      const før = renderer.getRenderTarget();
      if (højde !== u.hoejde.value || tegn !== nu || regnetSol.angleTo(sol) > 0.0004) {
        højde = u.hoejde.value;
        tegn = nu;
        regnetSol.copy(sol);
        u.sol.value.copy(sol);
        for (const k of kort) if (k.aktiv) tegnKort(renderer, k, k.grov);
        strimmel = glid.value = 0;
      } else if (glid.value < 1) {
        const aktive = kort.filter((k) => k.aktiv);
        const k = aktive[Math.floor(strimmel / STRIMLER)];
        if (k) {
          const m = k.skarp, h = m.height / STRIMLER;
          m.scissorTest = true;
          m.scissor.set(0, (strimmel % STRIMLER) * h, m.width, h);
          tegnKort(renderer, k, m);
          strimmel++;
        } else glid.value = Math.min(1, glid.value + 0.05);
      }
      renderer.setRenderTarget(før);
    },
    // Shaderen laves på forhånd (js/solsystem/shadere.js), så det ikke hakker, når kloden først ses
    shadereFørst(aktiv) { const scene = new THREE.Scene(); scene.add(new THREE.Mesh(plan, mat)); lavShadereFørst(scene, aktiv, { hovedtråd: false, mål: hele.grov, scene, kamera: planKamera }); },
    get regnet() { return regnet; },
    stop() { for (const k of kort) { k.grov.dispose(); k.skarp.dispose(); } mat.dispose(); flade.dispose(); },
  };
}
