// Den fælles 3D-verden: renderer, kamera, lys, stjernehimmel og glød (bloom).
// Alle dele af AtomLab tegner i den samme verden.

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FXAAPass } from 'three/addons/postprocessing/FXAAPass.js';
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EKSPONERING, BUND, TÅGER, tågeLys } from './data/tonekurve.js';
import { grafiktrin, vedTrinskift, vogtGrafik, vilHaveGpu, højSkarphed } from './grafiktrin.js';

// Tablets og telefoner (fingre i stedet for mus) får lidt færre effekter, så det kører glat
export const LAV_KVALITET = matchMedia('(pointer: coarse)').matches;
// Har man slået "reducer bevægelse" til i sit styresystem, drejer kameraet ikke af sig selv, og lysglimt dæmpes
export const ROLIG = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Kun i automatiske tests: tegn hurtigt (uden glød og i lav opløsning), så animationerne ikke kører i slowmotion i
// testbrowseren. Sættes af tests/hjaelp.mjs, før siden starter. Spillet selv bruger det aldrig.
export const TEST_HURTIG = Boolean(globalThis.atomlabTestHurtig);

const SYNSVINKEL = 40; // kameraets synsvinkel i grader (lodret)

export const verden = {
  renderer: null,
  scene: null,
  kamera: null,
  styring: null,
  komponist: null,
  glød: null,
  kanter: null, // kantudglatningen efter gløden (SMAA på pc, FXAA på touch)
  vindue: null, // det HTML-element, som 3D-billedet skal centreres i
  hul: { left: 0, top: 0, width: 1, height: 1 },
  målAfstand: null,
  opdateringer: new Set(), // funktioner, der kaldes hvert billede: f(dt, tid)
};

export function lavVerden(lærred) {
  let renderer;
  try {
    // Ingen kantudglatning på selve lærredet: Gløden (komponisten) tegner uden om den, så den kostede kun hukommelse.
    renderer = new THREE.WebGLRenderer({
      canvas: lærred,
      antialias: false,
      powerPreference: 'high-performance',
    });
  } catch (fejl) {
    return false;
  }
  renderer.setPixelRatio(skarphed());
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = EKSPONERING;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BUND);

  // Bløde refleksioner på kuglerne
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.4;

  const kamera = new THREE.PerspectiveCamera(SYNSVINKEL, innerWidth / innerHeight, 0.1, 3000);
  kamera.position.set(0, 6, 34);

  // Lys: et hovedlys, et blåligt kantlys bagfra og lidt lys alle steder
  const hovedlys = new THREE.DirectionalLight(0xffffff, 1.9);
  hovedlys.position.set(6, 10, 12);
  const kantlys = new THREE.DirectionalLight(0x6f8cff, 1.4);
  kantlys.position.set(-10, -4, -12);
  scene.add(hovedlys, kantlys, new THREE.AmbientLight(0x404a70, 0.6));

  lavStjernehimmel(scene);
  lavPiletaster();
  lavRumstøv(scene);

  const styring = new OrbitControls(kamera, renderer.domElement);
  styring.enableDamping = true;
  styring.dampingFactor = 0.08;
  styring.enablePan = false;
  styring.minDistance = 4;
  styring.maxDistance = 250;
  styring.autoRotate = true;
  styring.autoRotateSpeed = 0.5;
  // Når man selv zoomer, stopper den automatiske zoom
  styring.addEventListener('start', () => { verden.målAfstand = null; });

  // Glød: alt, der er lysere end en grænse, får en glorie
  // MSAA (samples: 4 i komponistens lag) kostede ca. 40 % af billederne i testbrowseren, så kun Gåderne bruger den
  // (js/gaader/kanter.js). Alle andre steder udglattes kanterne bagefter (G2, se nedenfor).
  const komponist = new EffectComposer(renderer);
  komponist.addPass(new RenderPass(scene, kamera));
  const glød = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.9, 0.55, 0.82);
  blødGlød(glød);
  komponist.addPass(glød);
  komponist.addPass(new OutputPass());
  // Kantudglatning (G2, 20. november 2026): efter tonemappingen, for begge virker på det færdige billede. Pc'en får SMAA
  // (tre trin, finder kanterne og blander langs dem, pænest), touch FXAA (ét trin, billigst, lidt blødere billede).
  // Grafiktrinnet Tablet (og touch i undertrinnet Basis) får FXAA, Normal og Høj SMAA (js/grafiktrin.js).
  const kanter = basis() ? (gemteKanter.FXAA = new FXAAPass()) : (gemteKanter.SMAA = lavSMAA());
  komponist.addPass(kanter);

  Object.assign(verden, { renderer, scene, kamera, styring, komponist, glød, kanter });
  brugPrøver(); // (MSAA i Høj)

  if (LAV_KVALITET && !TEST_HURTIG) setTimeout(forvarmSMAA, 2500); // (når den første skærm er i gang)
  // Grafiktrinnet skifter (kontakten i hjælpen eller automatikken): skarphed, kanter og glød med det samme. Resten
  // (skygger, net og partikler) følger, næste gang en del bygges.
  vedTrinskift(() => {
    grafikRo = performance.now() + TRIN_GRÆNSER.ro * 1000; // (lærredet får en ny størrelse: de første billeder tæller ikke)
    brugSkarphed();
    skiftKanter(basis() ? 'FXAA' : 'SMAA');
    brugPrøver();
  });

  addEventListener('resize', tilpasStørrelse);
  // Mobiler ændrer størrelse lidt efter, at skærmen drejes
  addEventListener('orientationchange', () => setTimeout(tilpasStørrelse, 300));
  tilpasStørrelse();

  let sidst = performance.now();
  let forrigeNu = sidst;
  renderer.setAnimationLoop((nu) => {
    noterBillede(nu - sidst);
    const dt = Math.min(0.05, (nu - sidst) / 1000);
    sidst = nu;
    const tid = nu / 1000;
    for (const f of verden.opdateringer) f(dt, tid);
    zoomMod(dt);
    fokusKamera(dt);
    svingKamera(dt);
    if (ROLIG) styring.autoRotate = false;
    styring.update(dt);
    if (TEST_HURTIG) renderer.render(scene, kamera);
    else {
      const måler = gpuStart();
      komponist.render(dt);
      if (måler) gpuSlut();
      vogtKanter(nu); vogtTrin(nu);
      vogtGrafik({ ms: nu - forrigeNu, gpuMs: gpuSidst(), loft: skærmLoft(), ro: nyeShadere(nu) || nu < grafikRo });
    }
    forrigeNu = nu;
    noterShadere(nu);
  });
  return true;
}

// Skærmens loft og nye shadere (rettelser efter målingen på Tab A11, 22. november 2026, docs/maalinger/): Værnene måler
// billeder i sekundet. Men (1) skærmen sætter et loft (Tab A11: ca. 90 med fingre på skærmen og 60 uden), så en fast
// grænse som 100 billeder/s kan aldrig nås dér, og (2) mens nye shadere laves, hakker det kort, også på et hurtigt
// grafikkort. Derfor husker billedløkken tiden mellem de seneste billeder (til loftet) og tidspunktet for den seneste nye
// shader, og værnene ser bort fra billederne lige efter (SHADER_RO).
const SENESTE = new Float32Array(120); // tiden mellem de seneste billeder (ms), ca. 1-2 s
let senesteI = 0, senesteN = 0;
function noterBillede(ms) {
  if (!(ms > 0 && ms < 500)) return; // (et ryk eller en skjult fane siger intet om loftet)
  SENESTE[senesteI] = ms;
  senesteI = (senesteI + 1) % SENESTE.length;
  senesteN = Math.min(senesteN + 1, SENESTE.length);
}
// De almindelige lofter for skærme (billeder/s). Under 60 findes de ikke, så et langsommere billede er grafikkortet.
export const LOFTER = [60, 72, 75, 90, 100, 120, 144, 165, 240];
// Skærmens loft ud fra tiden mellem billederne (ms): Billederne kommer altid ved et skift af skærmen, så de korteste
// (den nederste fjerdedel) er skærmens takt, også når grafikkortet ikke når hvert skift (fx 40 billeder/s på en skærm
// med 60: skiftevis 16,7 og 33,3 ms). Afrundet til det nærmeste almindelige loft.
export function loftAf(tider) {
  if (!tider.length) return 60;
  const s = Array.from(tider).sort((a, b) => a - b);
  const takt = 1000 / s[Math.floor(s.length / 4)];
  return LOFTER.reduce((b, l) => (Math.abs(l - takt) < Math.abs(b - takt) ? l : b));
}
export const skærmLoft = () => loftAf(SENESTE.subarray(0, senesteN));
// Shadere: Billedløkken ser efter hvert billede (og nyeShadere hver gang), om antallet af shaderprogrammer har ændret
// sig. nyeShadere(nu) er sand i SHADER_RO sekunder efter (målt på Tab A11: ca. 3 s med ryk på 50-164 ms, efter at
// Sort hul havde lavet tre shadere).
export const SHADER_RO = 3;
let shaderTid = -Infinity, programAntal = -1;
function noterShadere(nu) {
  const n = verden.renderer.info.programs?.length ?? 0;
  if (n !== programAntal) { if (programAntal >= 0) shaderTid = nu; programAntal = n; }
}
export function nyeShadere(nu = performance.now()) {
  noterShadere(nu); // (også shadere, der er lavet efter sidste billede, fx med renderer.compile)
  return nu - shaderTid < SHADER_RO * 1000;
}

// En blødere glød (G2): Three.js' glød lægger fem slørede udgaver af det lyse oven i billedet, fra den skarpeste (tæt om
// det lysende) til den bredeste (langt ud). Før vejede de næsten lige meget (0,56-0,64 med radius 0,55), og grænsen var
// hård (lysstyrke 0,82 til 0,83), så gløden sprang til og fra, når noget blev lidt lysere. Nu vejer den skarpeste mere
// (en lysere kerne), de mellemste lidt mindre og de brede lidt mere (længere, blødere haler), og grænsen går blødt fra
// 0,74 til 0,90 (halv glød ved 0,82 som før). Summen er næsten den samme (3,0 → 3,05), så de skærme, der er stillet
// efter gløden, ser ud som før, bare blødere.
export const GLØD_VÆGTE = [0.8, 0.55, 0.5, 0.55, 0.65];
const GLØD_GRÆNSE = 0.74;
const GLØD_BLØD = 0.16;
function blødGlød(glød) {
  glød.radius = 0; // vægtene herover bruges, som de står (radius blander dem ellers med deres spejlbillede)
  glød.threshold = GLØD_GRÆNSE;
  glød.compositeMaterial.uniforms.bloomFactors.value = GLØD_VÆGTE;
  glød.highPassUniforms.smoothWidth.value = GLØD_BLØD;
}

// SMAA's to mellemlag (kanterne og vægtene) er tal mellem 0 og 1, så 8 bit er nok (som i den oprindelige SMAA).
// Three.js laver dem i 16 bit, så de fyldte det dobbelte (16 MB mere ved 1280 × 800, 64 MB ved 2560 × 1600).
function lavSMAA() {
  const smaa = new SMAAPass();
  for (const lag of [smaa._edgesRT, smaa._weightsRT]) lag.texture.type = THREE.UnsignedByteType; // før første tegning
  return smaa;
}

// Værn på pc (som i js/gaader/kanter.js): Er der under 40 billeder i sekundet i 4 sekunder med SMAA, skiftes der til
// den billigere FXAA resten af besøget. Ikke med ?test, hvor testbrowseren altid er langsom.
const KANT_VÆRN = !LAV_KVALITET && !new URLSearchParams(location.search).has('test');
const kantMåling = { tid: 0, billeder: 0, sidst: 0 };
function vogtKanter(nu) {
  if (!KANT_VÆRN || !(verden.kanter instanceof SMAAPass) || !verden.kanter.enabled) return;
  const dt = (nu - kantMåling.sidst) / 1000;
  kantMåling.sidst = nu;
  if (dt > 0.5) { kantMåling.tid = kantMåling.billeder = 0; return; } // et ryk eller en skjult fane tæller ikke
  kantMåling.tid += dt;
  kantMåling.billeder++;
  if (kantMåling.tid < 4) return;
  const fps = kantMåling.billeder / kantMåling.tid;
  kantMåling.tid = kantMåling.billeder = 0;
  if (fps < 40) {
    skiftKanter('FXAA');
    globalThis.atomlabMåler?.(`Kantudglatning: SMAA → FXAA (${fps.toFixed(0)} billeder/s)`);
  }
}

// Skifter kantudglatningen ('SMAA', 'FXAA' eller null = ingen). Bruges af værnet, kvalitetstrinnet og testene.
// På touch skifter kvalitetstrinnet frem og tilbage mellem de to, så begge gemmes og genbruges (gemteKanter): Deres
// shadere laves kun én gang (SMAA på forhånd, forvarmSMAA), og et skift laver ingen nye. På pc frigives den gamle.
const gemteKanter = {};
export function skiftKanter(slags) {
  const { komponist, kanter } = verden;
  if (!komponist || kanterSlags() === slags) return;
  const lav = () => (slags === 'SMAA' ? lavSMAA() : slags === 'FXAA' ? new FXAAPass() : null);
  // (Begge gemmes også på pc, for grafiktrinnet kan skifte frem og tilbage. Kun en ukendt frigives.)
  const ny = slags ? (gemteKanter[slags] ??= lav()) : lav();
  const i = komponist.passes.indexOf(kanter);
  if (kanter) { komponist.removePass(kanter); if (!Object.values(gemteKanter).includes(kanter)) kanter.dispose(); }
  if (ny) {
    ny.enabled = kanter?.enabled ?? true; // holder Gåderne pause (MSAA), gør den nye det også
    komponist.insertPass(ny, i < 0 ? komponist.passes.length : i);
  }
  verden.kanter = ny;
}

// SMAA's tre shadere laves på forhånd på touch, så skiftet til Høj ikke venter på dem (telefonen A56 havde et ryk på
// 114 ms ved skiftet, 21. november 2026, og testbrowseren lavede 2-3 nye shadere). Når dens to opslagsbilleder er
// pakket ud, tegnes den én gang i et lille billede (4 × 4) lige før komponisten tegner, med det sidste trin på skærmen
// som i brug (ellers bliver det en anden udgave af shaderen). Komponisten tegner hele skærmen igen bagefter.
function forvarmSMAA() {
  const smaa = (gemteKanter.SMAA ??= lavSMAA());
  if (verden.kanter === smaa) return;
  const varm = () => {
    if (!smaa._areaTexture.version || !smaa._searchTexture.version) return; // (billederne er ikke klar endnu)
    verden.opdateringer.delete(varm);
    if (verden.kanter === smaa) return;
    const { renderer } = verden;
    const før = renderer.getRenderTarget();
    const læs = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    smaa.setSize(4, 4);
    smaa.renderToScreen = true;
    try { smaa.render(renderer, null, læs); } finally {
      renderer.setRenderTarget(før);
      læs.dispose();
    }
  };
  verden.opdateringer.add(varm);
}
// Kvalitetstrin på touch (G1 del 2, 20. november 2026, docs/plan-kvalitetstrin.md): Telefoner og tablets har to trin.
// Basis er som før (skarphed højst 1,5, FXAA og gløden i en fjerdedel af opløsningen). Høj er som på pc (skarphed højst 2,
// SMAA og gløden i halv opløsning). Hver skærm vælger selv, om den må få Høj (høj: true i SKÆRME i js/skaerme.js, og
// menuen). Er der mindst 92 % af skærmens loft (dog højst 58 billeder/s krævet) i 3 sekunder, skiftes der til Høj. Falder det
// under 45 i 2 sekunder, skiftes der tilbage, og så bliver skærmen i Basis resten af besøget (ingen vippen frem og tilbage,
// og det dækker også en tablet, der bliver varm). Partikler, kuglernes felter og teksturer følger stadig LAV_KVALITET,
// for de bygges ved start.
// ryk: billeder over så mange sekunder (en skjult fane, et ryk) tæller ikke. Testene sætter den højere (testbrowseren er langsom).
export const TRIN_GRÆNSER = { opAndel: 0.92, opFps: 58, opTid: 3, nedFps: 45, nedTid: 2, ro: 1.5, ryk: 0.5 };
// De tunge skærme (høj: 'tung' i SKÆRME: Solsystemet, Kosmos og Begyndelsen, 21. november 2026) går kun op, når billedet
// følger skærmens loft (mindst 92 % i 4 s), og falder tilbage under 75 % af loftet (dog mindst 45) i 2 s. Før var det
// faste tal (op ved 100, ned under 70), men Tab A11's skærm går højst til 90 (med fingre) og 60 (uden), så Kosmos stod i
// Basis med tydelig luft (88 billeder/s, målingen 22. november 2026). Med loftet 90: op ved 83, ned under 68. Med 60: op
// ved 55, ned under 45. Med 120 (telefonen A56): op ved 110, ned under 90. Valgt af sessionen, kan ændres af jer.
export const TRIN_GRÆNSER_TUNG = { opAndel: 0.92, opTid: 4, nedAndel: 0.75, nedFps: 45, nedTid: 2 };
// Grænserne for et trinskift ved et givet loft: { op, ned } i billeder/s
export function trinGrænser(tung, loft) {
  if (tung) {
    const g = TRIN_GRÆNSER_TUNG;
    return { op: g.opAndel * loft, ned: Math.max(g.nedFps, g.nedAndel * loft) };
  }
  const g = TRIN_GRÆNSER;
  return { op: Math.min(g.opFps, g.opAndel * loft), ned: g.nedFps };
}
let trinAuto = LAV_KVALITET && !new URLSearchParams(location.search).has('test'); // ikke i testene, medmindre de slår det til
// tung: skærmen er tung (strengere grænser). tungHøj: Høj er nået på en tung skærm (så må den beholdes på en anden tung).
const trin = { navn: 'basis', tilladt: false, tung: false, tungHøj: false, id: null, låst: false, holdt: false, tid: 0, billeder: 0, sidst: 0, fra: 0 };
// Skærme, hvor Høj er faldet tilbage i dette besøg af AtomLab (til siden lukkes): De prøver ikke igen, når man kommer
// tilbage (ingen vippen frem og tilbage, heller ikke mellem skærmene, og en varm tablet får ro).
const faldet = new Set();
export const kvalitetstrin = () => trin.navn;
export const trinTilstand = () => ({ navn: trin.navn, tung: trin.tung, låst: trin.låst, holdt: trin.holdt }); // (til testene)
const grænse = (navn) => (trin.tung ? TRIN_GRÆNSER_TUNG : TRIN_GRÆNSER)[navn];

// Et loft for skarpheden, som en skærm kan sætte for en tid (null = intet). Bruges af Stå på Mars på touch, når
// grafikkortet ikke kan følge med (js/solsystem/skarphed.js).
let skarpLoft = null;
// Grafiktrinnene (js/grafiktrin.js): Tablet som touch før (1,5 i Basis, 2 i Skarp, og 1 på pc), Normal som pc før (op
// til 2), Høj højst ca. 8 mio. pixel og højst 1,5 gange skærmens egne (højSkarphed, 14. december 2026: 1920 × 1080
// tegnes stadig 1,5 gange større og skaleres ned, 3440 × 1440 1,25 gange, begge med MSAA, se brugPrøver).
function skarphed() {
  if (TEST_HURTIG) return 0.5;
  const g = grafiktrin();
  const pr = g === 'hoej' ? (højPrøve.skarp ?? højSkarphed(devicePixelRatio, innerWidth, innerHeight)) : devicePixelRatio;
  const loft = g !== 'tablet' ? 2 : !LAV_KVALITET ? 1 : trin.navn === 'høj' ? 2 : 1.5;
  return Math.min(pr, loft, skarpLoft ?? Infinity);
}
// Billedet tegnes som i trinnet Tablet i undertrinnet Basis: FXAA og gløden i en fjerdedel af opløsningen
const basis = () => grafiktrin() === 'tablet' && !(LAV_KVALITET && trin.navn === 'høj');
// Skarpheden ændres: lærredet og komponistens mål får den nye størrelse (koster et kort ryk, så det sker sjældent)
function brugSkarphed() {
  const { renderer, komponist } = verden;
  if (!renderer) return;
  const pr = skarphed();
  renderer.setPixelRatio(pr);
  komponist.setPixelRatio(pr);
  tilpasStørrelse();
}
export function sætSkarpLoft(x = null) {
  if (skarpLoft === x) return;
  const før = skarphed();
  skarpLoft = x;
  if (skarphed() !== før) brugSkarphed();
}
export const skarphedNu = () => skarphed(); // den skarphed, der bruges nu (devicePixelRatio med lofterne)

// MSAA i Høj (14. december 2026, docs/plan-hoej-2.md punkt 2): Komponistens lag får fire prøver pr. pixel, så kanterne på
// blokke, sten og bakker ikke flimrer, når man drejer. SMAA bliver bagefter (den tager kanterne inde i shaderne, fx
// skyggerne). Det gør Høj i skærmens egen opløsning pænere end 2,25 gange så mange pixel og billigere (skønnet: −4 til −5
// ms for opløsningen, +1-2 ms for MSAA på RTX 4060 i 3440 × 1440, ikke målt). Gåderne har deres egen MSAA
// (js/gaader/kanter.js) og holder lagene, mens de er åbne (holdPrøver). Normal og Tablet: ingen prøver, som før.
export const HØJ_PRØVER = 4;
// Kun til målingen (kontakterne i måleren, ?maal): skarp = en fast skarphed i Høj (null = højSkarphed), msaa = til/fra
const højPrøve = { skarp: null, msaa: true };
let gåderPrøver = null; // Gådernes prøver, mens de er åbne (null = Høj bestemmer)
const ønskedePrøver = () => gåderPrøver ?? (grafiktrin() === 'hoej' && højPrøve.msaa ? HØJ_PRØVER : 0);
function nytLag(samples) {
  const { renderer } = verden;
  const s = renderer.getSize(new THREE.Vector2());
  const pr = renderer.getPixelRatio();
  const lag = new THREE.WebGLRenderTarget(s.x * pr, s.y * pr, { type: THREE.HalfFloatType, samples });
  lag.texture.name = 'EffectComposer.rt1';
  return lag;
}
// Komponistens lag får det antal prøver, der ønskes nu (reset frigiver de gamle lag og laver to nye som det givne)
function brugPrøver() {
  const { komponist } = verden;
  if (!komponist) return;
  const n = ønskedePrøver();
  if (komponist.renderTarget1.samples === n) return;
  komponist.reset(nytLag(n));
  grafikRo = performance.now() + TRIN_GRÆNSER.ro * 1000; // (nye lag: de første billeder tæller ikke)
}
export function holdPrøver(n = null) {
  gåderPrøver = n;
  brugPrøver();
}
export const komponistPrøver = () => verden.komponist?.renderTarget1.samples ?? 0;
// Kontakterne i måleren (Stå på månerne, kun med ?maal): fast skarphed i Høj og MSAA til/fra
export function sætHøjPrøve({ skarp = højPrøve.skarp, msaa = højPrøve.msaa } = {}) {
  Object.assign(højPrøve, { skarp, msaa });
  brugSkarphed();
  brugPrøver();
}
export const højPrøveNu = () => ({ ...højPrøve });

// Skifter trinnet ('basis' eller 'høj'). Kun på touch: Pc'en har altid det, der svarer til Høj.
export function sætTrin(navn) {
  if (!LAV_KVALITET || trin.navn === navn) return;
  trin.navn = navn;
  trin.tungHøj = navn === 'høj' && trin.tung;
  nulstilTrinMåling();
  if (!verden.renderer || grafiktrin() !== 'tablet') return; // (undertrinnene gælder kun i grafiktrinnet Tablet)
  brugSkarphed();
  skiftKanter(navn === 'høj' ? 'SMAA' : 'FXAA');
}

// En del holder undertrinnet i Basis, mens den er åben (til: true), og slipper det igen (false). Stå på månerne gør det
// (Småting · Ryk på tabletten, 12. december 2026): På Tab A11 gik den Basis → Høj → Basis på 3 s med en klynge af ryk på
// 51-67 ms imens, og dens egen vagt sænker alligevel skarpheden til 1, når det hakker (js/solsystem/skarphed.js).
export function holdBasis(til) {
  trin.holdt = !!til;
  if (til) sætTrin('basis');
  nulstilTrinMåling();
}

// Kaldes ved hvert skærmskift (main.js), før skærmen starter. tilladt: false, true eller 'tung' (høj i SKÆRME), id: skærmen.
// Måtte den forrige skærm få Høj, og må den nye også, beholdes trinnet (så billedet ikke springer). En tung skærm beholder
// det kun, hvis det er nået på en tung skærm (ellers kunne Tab A11 tage Høj med fra Værkstedet til Solsystemet). Er Høj
// faldet tilbage på den nye skærm før, bliver den i Basis.
export function vælgKvalitet(tilladt, id = null) {
  trin.tilladt = !!tilladt;
  trin.tung = tilladt === 'tung';
  trin.id = id;
  trin.låst = faldet.has(id);
  trin.holdt = false; // (en del, der holder Basis, sætter det igen i sin start)
  if (!tilladt || trin.låst || (trin.tung && !trin.tungHøj)) sætTrin('basis');
  nulstilTrinMåling();
  grafikRo = performance.now() + TRIN_GRÆNSER.ro * 1000; // (grafiktrinnenes værn måler heller ikke lige efter et skift)
}
let grafikRo = 0;

// Grafikkortets tid pr. billede (til grafiktrinnenes automatik på pc, js/grafiktrin.js, og måleren ?maal):
// EXT_disjoint_timer_query_webgl2 (fx Chrome og Edge på pc) om komponist.render, så kun tegningen tælles. Måles kun, mens
// automatikken eller måleren bruger det. Før (til 11. december 2026) målte måleren selv fra ét billede til det næste, så
// ventetiden på skærmen kom med (RTX 4060 med loftet 100: altid ca. 10 ms), og automatikken brugte dens tal med ?maal.
const gpu = { ext: undefined, venter: [], sidst: null, sidste: [], måler: false };
export function gpuTilMåleren(til) { gpu.måler = til; } // (måleren beder om tiden)
// Gennemsnittet af de sidste (op til 60) målinger, eller null (til måleren)
export const gpuMsGennemsnit = () => (gpu.sidste.length ? gpu.sidste.reduce((s, x) => s + x, 0) / gpu.sidste.length : null);
function gpuStart() {
  if (!vilHaveGpu() && !gpu.måler) { gpu.sidst = null; gpu.sidste.length = 0; return false; }
  const gl = verden.renderer.getContext();
  if (gpu.ext === undefined) gpu.ext = gl.getExtension('EXT_disjoint_timer_query_webgl2');
  if (!gpu.ext) return false;
  while (gpu.venter.length && gl.getQueryParameter(gpu.venter[0], gl.QUERY_RESULT_AVAILABLE)) {
    const q = gpu.venter.shift();
    const ns = gl.getQueryParameter(q, gl.QUERY_RESULT);
    gl.deleteQuery(q);
    gpu.sidst = gl.getParameter(gpu.ext.GPU_DISJOINT_EXT) ? null : ns / 1e6;
    if (gpu.sidst !== null) { gpu.sidste.push(gpu.sidst); if (gpu.sidste.length > 60) gpu.sidste.shift(); }
  }
  if (gpu.venter.length > 6) return false;
  const q = gl.createQuery();
  gl.beginQuery(gpu.ext.TIME_ELAPSED_EXT, q);
  gpu.venter.push(q);
  return true;
}
function gpuSlut() {
  verden.renderer.getContext().endQuery(gpu.ext.TIME_ELAPSED_EXT);
}
const gpuSidst = () => gpu.sidst;

// Kun til testene: slår den automatiske måling til eller fra
export function autoTrin(til) { trinAuto = LAV_KVALITET && til; faldet.clear(); trin.låst = false; nulstilTrinMåling(); }

function nulstilTrinMåling() {
  trin.tid = trin.billeder = 0;
  trin.sidst = 0;
  trin.fra = performance.now() + TRIN_GRÆNSER.ro * 1000; // de første billeder efter et skift (nye lag, en skærm, der bygges) tæller ikke
}

function vogtTrin(nu) {
  if (!trinAuto || !trin.tilladt || trin.låst || trin.holdt || grafiktrin() !== 'tablet') return;
  const dt = (nu - trin.sidst) / 1000;
  trin.sidst = nu;
  // Et ryk, en skjult fane og billederne lige efter nye shadere tæller ikke (de siger intet om, hvad grafikkortet kan)
  if (nu < trin.fra || dt > TRIN_GRÆNSER.ryk || nyeShadere(nu)) { trin.tid = trin.billeder = 0; return; }
  trin.tid += dt;
  trin.billeder++;
  const høj = trin.navn === 'høj';
  if (trin.tid < grænse(høj ? 'nedTid' : 'opTid')) return;
  const fps = trin.billeder / trin.tid;
  trin.tid = trin.billeder = 0;
  const loft = skærmLoft();
  const { op, ned } = trinGrænser(trin.tung, loft);
  if (!høj && fps >= op) {
    sætTrin('høj');
    globalThis.atomlabMåler?.(`Kvalitet: Basis → Høj (${fps.toFixed(0)} billeder/s, loft ${loft}${trin.tung ? ', tung skærm' : ''})`);
  } else if (høj && fps < ned) {
    sætTrin('basis');
    trin.låst = true;
    if (trin.id) faldet.add(trin.id);
    globalThis.atomlabMåler?.(`Kvalitet: Høj → Basis på denne skærm, til siden lukkes (${fps.toFixed(0)} billeder/s, loft ${loft})`);
  }
}

export const kanterSlags = () => verden.kanter instanceof SMAAPass ? 'SMAA' : verden.kanter instanceof FXAAPass ? 'FXAA' : null;

// Tågeskyerne er pynt. I vores eget solsystem (fx ved Saturn) er himlen sort med stjerner, så der slås de fra.
const tågeSkyer = [];
export function visTåger(til) {
  for (const t of tågeSkyer) t.visible = til;
}
export const tågerVist = () => tågeSkyer.some((t) => t.visible);

// Himlen: en gruppe langt væk, der drejer langsomt. Mælkevejen fra et kort (forslag 1b) lægges ind her som en kugle i
// samme gruppe, tegnet før stjernerne.
function lavStjernehimmel(scene) {
  const himmel = new THREE.Group();
  lavStjerner(himmel);
  lavTåger(himmel);
  himmelDrejet.add(himmel);
  scene.add(himmelDrejet);
  verden.opdateringer.add((dt) => { himmel.rotation.y += dt * 0.004; });
}

// Stjerner i tre størrelser. Som på en rigtig nattehimmel er der mange svage og få klare, og de klare har deres egen farve
// (22. december 2026, da de blå pletter gik ud). lys = [mindst, mest] for hver størrelse. Over 1 giver gløden en lille
// glorie, så en håndfuld klare stjerner i billedet skiller sig ud. Samme antal prikker som før, så prisen er den samme.
const STJERNE_LYS = [[0.6, 1.4], [0.9, 2.4], [1.6, 4.5]];
const STJERNE_FARVER = [[0xa9c4ff, 0.35], [0xf4f6ff, 0.35], [0xffe9c4, 0.2], [0xffc48a, 0.1]]; // [farve, andel]
function stjerneFarve(farve) {
  let x = Math.random();
  const [hex] = STJERNE_FARVER.find(([, andel]) => (x -= andel) < 0) ?? STJERNE_FARVER[0];
  return farve.set(hex);
}
function lavStjerner(himmel) {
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

// Fire store, meget svage tågeskyer (farverne og pladserne står i js/data/tonekurve.js)
function lavTåger(himmel) {
  const tekstur = lavPrikTekstur(true);
  for (const [farve, sted, bredde] of TÅGER) {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tekstur, color: new THREE.Color().setRGB(...tågeLys(farve)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    sprite.position.set(...sted);
    sprite.scale.setScalar(bredde);
    himmel.add(sprite);
    tågeSkyer.push(sprite);
  }
}

// Stjernehimlen kan drejes med et planetsystem (js/solsystem/rejse.js drejer systemet, når kameraet er ved et sted
// på en planet), så stjernerne står fast i forhold til planeten. null = ingen drejning.
const himmelDrejet = new THREE.Group();
export function drejHimmel(q) {
  if (q) himmelDrejet.quaternion.copy(q);
  else himmelDrejet.quaternion.identity();
}
export const himmelDrejning = () => himmelDrejet.quaternion.toArray(); // kun til tests

// Rumstøv: svage prikker, der driver langsomt forbi tæt på atomet og giver dybde. Skjules i fænomenerne fra vores
// eget solsystem (tåger: false, hele Solsystemet-skærmen), hvor de lignede prikker på himlen.
let støv = null;
export function visRumstøv(til) {
  if (støv) støv.visible = til;
}
export const rumstøvVist = () => støv?.visible ?? false; // kun til tests
function lavRumstøv(scene) {
  const antal = LAV_KVALITET ? 160 : 360;
  const pos = new Float32Array(antal * 3);
  const farter = new Float32Array(antal * 3);
  for (let i = 0; i < antal; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(22 + Math.random() * 70);
    pos.set([v.x, v.y, v.z], i * 3);
    const f = new THREE.Vector3().randomDirection().multiplyScalar(0.3 + Math.random() * 0.6);
    farter.set([f.x, f.y, f.z], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  støv = new THREE.Points(geo, new THREE.PointsMaterial({
    size: 0.35, map: lavPrikTekstur(), color: 0x8fb4ff, transparent: true, opacity: 0.45,
    depthWrite: false, blending: THREE.AdditiveBlending,
  }));
  støv.frustumCulled = false;
  scene.add(støv);
  verden.opdateringer.add((dt) => {
    for (let i = 0; i < antal * 3; i++) pos[i] += farter[i] * dt;
    // Støv, der driver for langt væk, kommer ind fra den anden side
    for (let i = 0; i < antal; i++) {
      const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2];
      if (x * x + y * y + z * z > 95 * 95) { pos[i * 3] = -x * 0.9; pos[i * 3 + 1] = -y * 0.9; pos[i * 3 + 2] = -z * 0.9; }
    }
    geo.attributes.position.needsUpdate = true;
  });
}

// En rund, blød prik (eller en stor blød sky) tegnet på et lille lærred
export function lavPrikTekstur(blød = false) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  if (blød) {
    grad.addColorStop(0, 'rgba(255,255,255,0.9)');
    grad.addColorStop(0.4, 'rgba(255,255,255,0.35)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
  } else {
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.25, 'rgba(255,255,255,0.9)');
    grad.addColorStop(0.6, 'rgba(255,255,255,0.15)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Fortæller, hvilket HTML-element 3D-billedet skal centreres i
export function sætVindue(element) {
  verden.vindue = element;
  tilpasStørrelse();
}

export function tilpasStørrelse() {
  const { renderer, komponist } = verden;
  if (!renderer) return;
  // Skarpheden i Høj afhænger af vinduets størrelse (højSkarphed), og devicePixelRatio skifter med skærmen
  const pr = skarphed();
  if (renderer.getPixelRatio() !== pr) { renderer.setPixelRatio(pr); komponist.setPixelRatio(pr); }
  renderer.setSize(innerWidth, innerHeight);
  komponist.setSize(innerWidth, innerHeight);
  // Gløden regner selv i halv opløsning. På telefoner og tablets halverer vi den en gang til (den er sløret alligevel),
  // undtagen i kvalitetstrinnet Høj.
  if (basis()) {
    const pr = renderer.getPixelRatio();
    verden.glød.setSize(innerWidth * pr * 0.5, innerHeight * pr * 0.5);
  }
  centrerVindue();
}

// Flytter 3D-billedet, så det står midt i "hullet" (kaldes også, når en skærm bliver rullet)
export function centrerVindue() {
  const { kamera } = verden;
  if (!kamera) return;
  const B = innerWidth, H = innerHeight;

  // Midten af "hullet" mellem panelerne skal være midten af billedet.
  // Vi tegner et større billede og viser kun et udsnit af det (setViewOffset).
  let r = { left: 0, top: 0, width: B, height: H };
  if (verden.vindue) {
    const b = verden.vindue.getBoundingClientRect();
    if (b.width > 10 && b.height > 10) r = b;
  }
  verden.hul = r;
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const FB = B + 2 * Math.abs(B / 2 - cx);
  const FH = H + 2 * Math.abs(H / 2 - cy);
  kamera.aspect = FB / FH;
  kamera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(SYNSVINKEL / 2)) * FH / H));
  kamera.setViewOffset(FB, FH, FB / 2 - cx, FH / 2 - cy, B, H);
  kamera.updateProjectionMatrix();
}

// Zoomer kameraet, så en kugle med denne radius passer i hullet
export function passerTil(radius) {
  const { hul } = verden;
  const halv = Math.tan(THREE.MathUtils.degToRad(SYNSVINKEL / 2));
  const mindste = Math.min(hul.width, hul.height) / innerHeight;
  verden.målAfstand = THREE.MathUtils.clamp((radius * 1.18) / (halv * mindste), 6, 240);
}

// Kameraet svinger blødt et stykke rundt om atomet (fx når man skifter grundstof)
let sving = null;
export function kameraSving(vinkel = 0.6, varighed = 1.4) {
  if (ROLIG) return;
  sving = { vinkel, varighed, tid: 0, sidst: 0 };
}

// Stopper sving og automatisk zoom (fx når man skifter skærm)
export function stopKamera() {
  sving = null;
  fokus = null;
  verden.målAfstand = null;
}

// Kameraet starter langt væk og flyver ind (fx når man åbner en del)
export function flyInd(radius, faktor = 3) {
  const { kamera, styring } = verden;
  const retning = kamera.position.clone().sub(styring.target);
  if (ROLIG) {
    // "Reducer bevægelse": ingen flyvetur, kameraet står bare det rigtige sted (zoomMod hopper derhen)
    passerTil(radius);
    return;
  }
  kamera.position.copy(styring.target).add(retning.setLength(Math.max(retning.length(), radius * 4) * faktor));
  passerTil(radius);
  kameraSving(0.9, 2);
}

function svingKamera(dt) {
  if (!sving) return;
  sving.tid = Math.min(sving.varighed, sving.tid + dt);
  const t = sving.tid / sving.varighed;
  const blød = t * t * (3 - 2 * t); // langsom start og slutning
  const skridt = (blød - sving.sidst) * sving.vinkel;
  sving.sidst = blød;
  const { kamera, styring } = verden;
  kamera.position.sub(styring.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), skridt).add(styring.target);
  if (t >= 1) sving = null;
}

// Zoomer, så en kasse med denne halve bredde og højde passer i hullet (fx det periodiske system)
export function passerTilBoks(halvBredde, halvHøjde) {
  const { hul } = verden;
  const t = Math.tan(THREE.MathUtils.degToRad(SYNSVINKEL / 2));
  const H = innerHeight;
  const d = Math.max(halvBredde / (t * hul.width / H), halvHøjde / (t * hul.height / H)) * 1.06;
  verden.målAfstand = THREE.MathUtils.clamp(d, 6, 240);
}

// Kameraet ser på det, et trin handler om (forløbets fokus pr. trin, F3 i docs/plan-mindre-paa-skaermen.md, fx skeen i
// Ilds tur): Målet flyttes til mål ([x, y, z] eller en Vector3), og kameraet zoomer, så en kasse med den halve bredde og
// højde kasse ([b, h]) passer i hullet (som passerTilBoks). Retningen bliver den samme, så man kan stadig selv dreje og
// zoome. blødt: på 0,4 s (stilguiden A10), ellers med det samme. Med "reducer bevægelse" altid med det samme.
let fokus = null; // { fra, til, fraAfstand, tilAfstand, tid, varighed }
const FOKUS_TID = 0.4;
const fokusRetning = new THREE.Vector3();
export function fokusPå({ mål, kasse, blødt = true }) {
  const { kamera, styring } = verden;
  if (!kamera || !mål || !kasse) return;
  sving = null;
  passerTilBoks(kasse[0], kasse[1]);
  const tilAfstand = verden.målAfstand;
  verden.målAfstand = null; // (zoomMod må ikke trække i den anden retning imens)
  fokus = {
    fra: styring.target.clone(),
    til: Array.isArray(mål) ? new THREE.Vector3().fromArray(mål) : mål.clone(),
    fraAfstand: kamera.position.distanceTo(styring.target),
    tilAfstand,
    tid: 0,
    varighed: blødt && !ROLIG ? FOKUS_TID : 0,
  };
  fokusKamera(0);
}
export const fokusKører = () => Boolean(fokus); // (til testene)
function fokusKamera(dt) {
  if (!fokus) return;
  const { kamera, styring } = verden;
  fokus.tid += dt;
  const t = fokus.varighed ? Math.min(1, fokus.tid / fokus.varighed) : 1;
  const blød = t * t * (3 - 2 * t);
  fokusRetning.subVectors(kamera.position, styring.target);
  if (fokusRetning.lengthSq() < 1e-8) fokusRetning.set(0, 0, 1);
  styring.target.lerpVectors(fokus.fra, fokus.til, blød);
  kamera.position.copy(styring.target).add(fokusRetning.setLength(fokus.fraAfstand + (fokus.tilAfstand - fokus.fraAfstand) * blød));
  if (t >= 1) fokus = null;
}

// Fælles nulstilling, når man skifter skærm: Hver skærm starter fra de samme indstillinger,
// også hvis den forrige har flyttet kameraets mål eller slået flytning (pan) til (fx væggen i Det periodiske system)
export function nulstilStyring() {
  const s = verden.styring;
  fokus = null;
  s.target.set(0, 0, 0);
  s.enablePan = false;
  s.touches.ONE = THREE.TOUCH.ROTATE;
  s.minDistance = 4;
  s.maxDistance = 250;
  s.autoRotate = true;
  s.autoRotateSpeed = 0.5;
  begrænsDrejning(null);
  drejHimmel(null);
  visRumstøv(true);
}

// Piletasterne drejer kameraet rundt om målet: venstre og højre rundt, op og ned over og under.
// Den skærm, der vil bruge dem, slår dem til (Kosmos). Ikke i Det periodiske system, hvor pilene skifter grundstof.
const pile = { til: false, nede: new Set() };
export function piletaster(til) {
  pile.til = til;
  if (!til) pile.nede.clear();
}
function lavPiletaster() {
  addEventListener('keydown', (h) => {
    if (!pile.til || !h.key.startsWith('Arrow')) return;
    if (h.target.closest?.('input, textarea, select, [contenteditable]')) return; // fx en skyder, der har fokus
    pile.nede.add(h.key);
    h.preventDefault();
  });
  addEventListener('keyup', (h) => pile.nede.delete(h.key));
  addEventListener('blur', () => pile.nede.clear());
  const v = new THREE.Vector3();
  const kugle = new THREE.Spherical();
  verden.opdateringer.add((dt) => {
    if (!pile.til || !pile.nede.size) return;
    const s = verden.styring;
    v.subVectors(verden.kamera.position, s.target);
    kugle.setFromVector3(v);
    const fart = 1.2 * dt;
    if (pile.nede.has('ArrowLeft')) kugle.theta -= fart;
    if (pile.nede.has('ArrowRight')) kugle.theta += fart;
    if (pile.nede.has('ArrowUp')) kugle.phi -= fart * 0.8;
    if (pile.nede.has('ArrowDown')) kugle.phi += fart * 0.8;
    kugle.phi = THREE.MathUtils.clamp(kugle.phi, Math.max(0.05, s.minPolarAngle), Math.min(Math.PI - 0.05, s.maxPolarAngle));
    if (Number.isFinite(s.minAzimuthAngle) && Number.isFinite(s.maxAzimuthAngle)) kugle.theta = THREE.MathUtils.clamp(kugle.theta, s.minAzimuthAngle, s.maxAzimuthAngle);
    v.setFromSpherical(kugle);
    verden.kamera.position.copy(s.target).add(v);
    s.update();
  });
}

// Begrænser, hvor meget man kan dreje (null = frit)
export function begrænsDrejning(grænser) {
  const s = verden.styring;
  if (grænser) {
    s.minAzimuthAngle = -grænser.vandret;
    s.maxAzimuthAngle = grænser.vandret;
    s.minPolarAngle = Math.PI / 2 - grænser.lodret;
    s.maxPolarAngle = Math.PI / 2 + grænser.lodret;
  } else {
    s.minAzimuthAngle = -Infinity;
    s.maxAzimuthAngle = Infinity;
    s.minPolarAngle = 0;
    s.maxPolarAngle = Math.PI;
  }
}

function zoomMod(dt) {
  if (verden.målAfstand == null) return;
  const { kamera, styring } = verden;
  const retning = kamera.position.clone().sub(styring.target);
  const nu = retning.length();
  // Med "reducer bevægelse" hopper kameraet straks på plads i stedet for at glide
  const ny = ROLIG ? verden.målAfstand : nu + (verden.målAfstand - nu) * (1 - Math.exp(-dt * 3));
  kamera.position.copy(styring.target).add(retning.setLength(ny));
  if (Math.abs(ny - verden.målAfstand) < 0.02) verden.målAfstand = null;
}
