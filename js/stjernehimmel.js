// Stjernehimlen i den fælles 3D-verden (flyttet ud af scene3d.js 22. december 2026, review af 3D, forslag 1b):
// stjernerne og Mælkevejen, som er ét svagt billede på indersiden af en kugle, lavet af NASA's stjernekort
// (billeder/himmel/KILDER.md). Kortet står rigtigt i ekliptikkens retninger (js/data/himmelkugle.js), så himlen passer
// i de dele af Solsystemet, der bruger de samme retninger.
// Kuglen har ingen plads, kun en retning: Kameraet er altid i midten, så himlen er uendelig langt væk.

import * as THREE from 'three';
import { verden, LAV_KVALITET, ROLIG, TEST_HURTIG, lavPrikTekstur } from './scene3d.js';
import { grafiktrin } from './grafiktrin.js';
import { himmelRetning, kortTilHimmel, himmelVed } from './data/himmelkugle.js';
import { MÆLKEVEJ } from './data/tonekurve.js';

const RADIUS = 1400; // bag stjernerne (700-1.300) og foran kameraets fjerneste grænse (3.000)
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
    const [{ hentBillede }, { iGrafikkort }] = await Promise.all([import('./hentning.js'), import('./solsystem/kortkoe.js')]);
    const navn = LAV_KVALITET || grafiktrin() === 'tablet' ? 'maelkevejen-2k.webp' : 'maelkevejen-4k.webp';
    const billede = await hentBillede(new URL(`../billeder/himmel/${navn}`, import.meta.url).href, { vendt: true });
    const t = new THREE.Texture(billede);
    t.flipY = !billede.vendt;
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = THREE.RepeatWrapping;
    t.needsUpdate = true;
    await new Promise((klar) => iGrafikkort(t, klar, { rolig: true }));
    kort.value = t;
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

// Stjerner i tre størrelser. Som på en rigtig nattehimmel er der mange svage og få klare, og de klare har deres egen farve
// (22. december 2026, da de blå pletter gik ud). lys = [mindst, mest] for hver størrelse. Over 1 giver gløden en lille
// glorie, så en håndfuld klare stjerner i billedet skiller sig ud. Pladserne er tilfældige.
const STJERNE_LYS = [[0.6, 1.4], [0.9, 2.4], [1.6, 4.5]];
const STJERNE_FARVER = [[0xa9c4ff, 0.35], [0xf4f6ff, 0.35], [0xffe9c4, 0.2], [0xffc48a, 0.1]]; // [farve, andel]
function stjerneFarve(farve) {
  let x = Math.random();
  const [hex] = STJERNE_FARVER.find(([, andel]) => (x -= andel) < 0) ?? STJERNE_FARVER[0];
  return farve.set(hex);
}
function lavStjerner() {
  const antal = LAV_KVALITET ? [900, 300, 60] : [1800, 600, 120];
  const størrelser = [1.6, 2.8, 5.2];
  const prik = lavPrikTekstur();
  antal.forEach((n, lag) => {
    const pos = new Float32Array(n * 3);
    const farver = new Float32Array(n * 3);
    const farve = new THREE.Color();
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(700 + Math.random() * 600);
      pos.set([v.x, v.y, v.z], i * 3);
      const [mindst, mest] = STJERNE_LYS[lag];
      stjerneFarve(farve).multiplyScalar(mindst + (mest - mindst) * Math.random() ** 2);
      farver.set([farve.r, farve.g, farve.b], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(farver, 3));
    const mat = new THREE.PointsMaterial({
      size: størrelser[lag], map: prik, vertexColors: true, transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: false,
    });
    himmel.add(new THREE.Points(geo, mat));
  });
}

// Himlen i vores eget solsystem (tåger: false i fænomenet) er svagere, driver ikke og står i ekliptikkens retninger
export function solsystemHimmel(til) {
  if (til !== solsystem) himmel.rotation.y = til ? 0 : START;
  solsystem = til;
}
export const erSolsystemHimmel = () => solsystem;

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
