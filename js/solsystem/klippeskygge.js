// Slagskygger på en klode uden luft (Vesta og Ceres, js/asteroider/klode.js). Et valgfrit tillæg til klippeplanet.js.
//
// Skyggerne regnes i kort, der ligger på kloden som højdekortet: Fra hvert punkt går en stråle mod Solen hen over
// højdekortet, og den mindste afstand til jorden undervejs siger, om punktet er i sol (1) eller i skygge (0). Kortets
// pixel står fast på jorden, så kanterne ikke blinker, når Solen flytter sig. Klodens egen krumning er med, så grænsen
// mellem dag og nat (og toppe, der fanger det sidste lys) også kommer herfra.
//
// - Et kort til hele kloden (som højdekortet) og et for hvert lokalt net (grænserne eller nettet over en pol).
// - Kortene regnes kun igen, når Solen har flyttet sig i kuglens egne retninger (regn).
// - Kanten er blød over ca. en pixel i kortet, og lidt mere langt fra det, der kaster skyggen (Solen har en bredde).

import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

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

// kugle: kuglens uniforms (højdekortet, højderne og overdriv deles). størrelse: [bredde, højde] på kortet over hele kloden
export function lavKlippeskygge(kugle, størrelse, skridt = 48) {
  const u = { hoejde: kugle.hoejde, hMin: kugle.hMin, hSpan: kugle.hSpan, overdriv: kugle.overdriv, sol: { value: new THREE.Vector3() }, px: { value: 0 }, boks: { value: new THREE.Vector4() }, polR: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ uniforms: u, defines: { SKRIDT: skridt }, vertexShader: VERTEX, fragmentShader: FRAGMENT, depthTest: false, depthWrite: false });
  const flade = new FullScreenQuad(mat);
  const kort = [];
  // pxR: en pixel i radier. boks i radianer (vest, syd, øst, nord), eller polR
  function nyt(b, h, boks, polR, pxR) {
    const mål = new THREE.WebGLRenderTarget(b, h, { format: THREE.RedFormat, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, anisotropy: 4 });
    const k = { mål, boks, polR, pxR, sol: new THREE.Vector3(), højde: null, aktiv: true };
    kort.push(k);
    return k;
  }
  const hele = nyt(størrelse[0], størrelse[1], new THREE.Vector4(-Math.PI, -Math.PI / 2, Math.PI, Math.PI / 2), 0, Math.PI / størrelse[1]);
  hele.mål.texture.wrapS = THREE.RepeatWrapping;
  let regnet = 0;
  return {
    hele,
    lokalt: (str, boks, polR) => nyt(str, str, boks, polR, polR ? (4 * Math.abs(polR)) / str : (boks.w - boks.y) / str),
    // Regn de kort, der er aktive, hvis Solen (kuglens egne retninger) har flyttet sig, eller højdekortet er nyt
    regn(renderer, sol) {
      if (!u.hoejde.value) return;
      for (const k of kort) {
        if (!k.aktiv || (k.højde === u.hoejde.value && k.sol.angleTo(sol) < 0.0004)) continue;
        k.sol.copy(sol);
        k.højde = u.hoejde.value;
        u.sol.value.copy(sol);
        u.boks.value.copy(k.boks);
        u.polR.value = k.polR;
        u.px.value = k.pxR;
        const før = renderer.getRenderTarget();
        renderer.setRenderTarget(k.mål);
        flade.render(renderer);
        renderer.setRenderTarget(før);
        regnet++;
      }
    },
    get regnet() { return regnet; },
    scene: flade,
    stop() { for (const k of kort) k.mål.dispose(); mat.dispose(); flade.dispose(); },
  };
}
