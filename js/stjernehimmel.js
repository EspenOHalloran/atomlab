// Stjernehimlen i den fælles 3D-verden (flyttet ud af scene3d.js 22. december 2026, review af 3D, forslag 1b):
// de rigtige stjerner og Mælkevejen, som er ét svagt billede på indersiden af en kugle, lavet af NASA's stjernekort
// (billeder/himmel/KILDER.md). Begge står rigtigt i ekliptikkens retninger (js/data/himmelkugle.js), så himlen passer
// i de dele af Solsystemet, der bruger de samme retninger.
// Himlen har ingen plads, kun en retning: Kameraet er altid i midten, så himlen er uendelig langt væk.

import * as THREE from 'three';
import { verden, LAV_KVALITET, ROLIG, TEST_HURTIG, lavPrikTekstur } from './scene3d.js';
import { grafiktrin } from './grafiktrin.js';
import { himmelRetning, kortTilHimmel, himmelVed } from './data/himmelkugle.js';
import { STJERNER } from './data/stjerner.js';
import { MÆLKEVEJ } from './data/tonekurve.js';

const RADIUS = 1400; // bag stjernerne og foran kameraets fjerneste grænse (3.000)
const VENT = 1200; // ms efter start, før kortet hentes (når menuen er vist)
const TON_IND = 2.5; // sekunder
const DRIV = 0.004; // radianer pr. sekund: himlen driver langsomt i menuen, laboratorierne og Kosmos

const START = -1.15; // uden for Solsystemet begynder himlen her, så Mælkevejens midte er i billedet i menuen og Det periodiske system

const himmelDrejet = new THREE.Group(); // drejes med et planetsystem (drejHimmel)
const himmel = new THREE.Group(); // driver langsomt
const kort = { value: null };
const styrke = { value: 0 };
let vist = 0; // toningen, 0-1
let solsystem = false;

// Til den bøjede himmel om det sorte hul (js/kosmos/linse.js): kortet, styrken og himlens drejning lige nu
export const mælkevej = { kort, styrke, drejning: (ud) => ud.setFromMatrix4(himmel.matrixWorld).transpose() };

export function lavStjernehimmel(scene) {
  lavStjerner();
  lavMælkevej();
  himmel.rotation.y = START;
  himmelDrejet.add(himmel);
  scene.add(himmelDrejet);
  verden.opdateringer.add((dt) => {
    if (!solsystem && !ROLIG) himmel.rotation.y += dt * DRIV;
    if (kort.value && vist < 1) vist = ROLIG ? 1 : Math.min(1, vist + dt / TON_IND);
    styrke.value = vist * vist * (3 - 2 * vist) * (solsystem ? MÆLKEVEJ.solsystem : MÆLKEVEJ.styrke);
  });
  // Ikke i de hurtige tests (uden glød), medmindre en test beder om det (hentMælkevej)
  if (!TEST_HURTIG) setTimeout(hentMælkevej, VENT);
}

// Henter kortet og lægger det i grafikkortet i strimler (js/solsystem/kortkoe.js), så det ikke rykker. Kan det ikke
// hentes, er himlen bare uden Mælkevej.
let henter = null;
export function hentMælkevej() {
  henter ??= (async () => {
    const [{ hentBillede }, { iGrafikkort }, { lavShadereFørst }] = await Promise.all([import('./hentning.js'), import('./solsystem/kortkoe.js'), import('./solsystem/shadere.js')]);
    const navn = LAV_KVALITET || grafiktrin() === 'tablet' ? 'maelkevejen-2k.webp' : 'maelkevejen-4k.webp';
    const billede = await hentBillede(new URL(`../billeder/himmel/${navn}`, import.meta.url).href, { vendt: true });
    const t = new THREE.Texture(billede);
    t.flipY = !billede.vendt;
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.needsUpdate = true;
    await new Promise((klar) => iGrafikkort(t, klar, { rolig: true }));
    kort.value = t;
    // (shaderen først: Himlen kommer 1-3 s efter start, også midt i en flyvning, 28. december 2026)
    await new Promise((færdig) => lavShadereFørst(kugle, () => true, { færdig }));
    kugle.visible = true;
  })().catch(() => {});
  return henter;
}

// Kuglen bygges af kortets egne punkter (u, v) → himlens retning, så den hverken kan blive spejlvendt eller få en søm
let kugle = null;
function lavMælkevej() {
  const B = 96, H = 48;
  const pos = new Float32Array((B + 1) * (H + 1) * 3), uv = new Float32Array((B + 1) * (H + 1) * 2), nr = [];
  for (let j = 0, i = 0; j <= H; j++) {
    for (let k = 0; k <= B; k++, i++) {
      const u = k / B, v = j / H;
      // (u går helt ud til 0 og 1, som er det samme sted på himlen)
      pos.set(himmelRetning(...kortTilHimmel(u, v)).map((x) => x * RADIUS), i * 3);
      uv.set([u, v], i * 2);
      if (j < H && k < B) nr.push(i, i + 1, i + B + 1, i + 1, i + B + 2, i + B + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setIndex(nr);
  kugle = new THREE.Mesh(geo, new THREE.ShaderMaterial({
    uniforms: { uKort: kort, uStyrke: styrke },
    vertexShader: `varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.0); }`,
    fragmentShader: `uniform sampler2D uKort; uniform float uStyrke; varying vec2 vUv;
      void main() {
        gl_FragColor = vec4(texture2D(uKort, vUv).rgb * uStyrke, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  kugle.name = 'mælkevej';
  kugle.frustumCulled = false;
  kugle.renderOrder = -900; // før stjernerne, efter linsen (-1000), der dækker den med sin egen himmel
  kugle.visible = false;
  himmel.add(kugle);
}

// De rigtige stjerner (js/data/stjerner.js, Hipparcos), de klareste først: på touch ca. halvt så mange. Forskellen på klare
// og svage er trykket sammen (Sirius er i virkeligheden ca. 545 gange klarere end de svageste her), men de klare er stadig
// større og tydeligst, så stjernebillederne kan kendes. Over 1 giver gløden en lille glorie. Farverne er forstærket lidt.
const STJERNE_RADIUS = 1000;
const FARVER = [[-0.3, 0.7, 0.81, 1], [0, 0.86, 0.92, 1], [0.4, 1, 0.97, 0.92], [0.8, 1, 0.87, 0.68], [1.4, 1, 0.72, 0.44], [2, 1, 0.58, 0.32]]; // [B−V, r, g, b]
function stjerneFarve(bv) {
  const i = Math.max(1, FARVER.findIndex(([x]) => x >= bv)), [a, b] = bv >= 2 ? [FARVER[5], FARVER[5]] : [FARVER[i - 1], FARVER[i]];
  const s = b[0] > a[0] ? THREE.MathUtils.clamp((bv - a[0]) / (b[0] - a[0]), 0, 1) : 0;
  return [1, 2, 3].map((k) => a[k] + (b[k] - a[k]) * s);
}
function lavStjerner() {
  const n = Math.min(STJERNER.length / 4, LAV_KVALITET ? 1260 : 2700);
  const pos = new Float32Array(n * 3), farver = new Float32Array(n * 3), bredde = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const [ra, dec, m, bv] = STJERNER.slice(i * 4, i * 4 + 4).map((x) => x / 100);
    pos.set(himmelRetning(ra, dec).map((x) => x * STJERNE_RADIUS), i * 3);
    const lys = Math.min(6, 0.5 * 10 ** (0.17 * (5.4 - m)));
    farver.set(stjerneFarve(bv).map((x) => x * lys), i * 3);
    bredde[i] = 1.6 + 4.6 * THREE.MathUtils.clamp((5.4 - m) / 6, 0, 1); // (CSS-pixel)
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('farve', new THREE.BufferAttribute(farver, 3));
  geo.setAttribute('bredde', new THREE.BufferAttribute(bredde, 1));
  const punkter = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: { uPrik: { value: lavPrikTekstur() }, uPunkt: { value: 1 } },
    vertexShader: `attribute vec3 farve; attribute float bredde; uniform float uPunkt; varying vec3 vFarve;
      void main() {
        vFarve = farve;
        gl_PointSize = bredde * uPunkt;
        gl_Position = projectionMatrix * vec4(mat3(modelViewMatrix) * position, 1.0);
      }`,
    fragmentShader: `uniform sampler2D uPrik; varying vec3 vFarve;
      void main() {
        gl_FragColor = vec4(vFarve, texture2D(uPrik, gl_PointCoord).a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  punkter.onBeforeRender = (renderer) => { punkter.material.uniforms.uPunkt.value = renderer.getPixelRatio(); };
  punkter.name = 'stjerner';
  punkter.frustumCulled = false;
  himmel.add(punkter);
}

// Himlen i vores eget solsystem (tåger: false i fænomenet) er svagere, driver ikke og står i ekliptikkens retninger
export function solsystemHimmel(til) {
  if (til !== solsystem) himmel.rotation.y = til ? 0 : START;
  solsystem = til;
}
export const erSolsystemHimmel = () => solsystem;
// Slukker hele himlen, når noget andet dækker den helt (cellen i Liv står i væske). Mælkevejen er det dyreste i et billede uden grafikkort
// (21 af 76 ms), også når den ikke ses. Den, der slukker, tænder igen
export function visHimmel(til) { himmel.visible = til; }

// Stjernehimlen kan drejes med et planetsystem (js/solsystem/rejse.js drejer systemet, når kameraet er ved et sted
// på en planet), så stjernerne står fast i forhold til planeten. null = ingen drejning.
export function drejHimmel(q) {
  if (q) himmelDrejet.quaternion.copy(q);
  else himmelDrejet.quaternion.identity();
}
// Himlen set fra et sted på en planet eller måne (Stå på Mars og månerne): ganges på delens egen drejning, hvor y er
// himlens pol og Solen står i syd kl. 12. Så står de rigtige stjerner over horisonten på den årstid (himmelVed).
export function stedHimmel(id, deklination) {
  const [x, y, z] = himmelVed(id, deklination).map((v) => new THREE.Vector3(...v));
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z).transpose());
}
export const himmelDrejning = () => himmelDrejet.quaternion.toArray(); // kun til tests
// Kun til tests: hvor et sted på himlen (rektascension og deklination) er lige nu, som en retning i verden
export const himmelSted = (ra, dec) => new THREE.Vector3(...himmelRetning(ra, dec)).transformDirection(himmel.matrixWorld);
export const mælkevejTilstand = () => ({ kort: kort.value?.image?.width ?? 0, vist, styrke: styrke.value });
