// Batteriet: et lithium-ion-batteri (her et LiPo-batteri) skåret igennem.
// Til venstre grafit (minus), til højre metaloxid (plus), og imellem en elektrolyt med en skillevæg.
// Lithium-ioner (Li⁺) svømmer gennem elektrolytten, og elektronerne må tage omvejen gennem ledningen.
// Ledningen er fuld af elektroner hele tiden. Når der løber strøm, skubbes hele rækken frem på én gang.

import * as THREE from 'three';
import { verden, sætVindue, centrerVindue, passerTilBoks, begrænsDrejning, lavPrikTekstur, fokusPå, LAV_KVALITET, ROLIG } from './scene3d.js';
import { Effekter, FARVER } from './effekter.js';
import * as fremgang from './fremgang.js';
import { lyd } from './lyd.js';
import { visBesked } from './beskeder.js';
import { forfraKnap } from './forfra.js';
import { lavNæsteSkridt, lukHvorfor } from './lag.js';
import { øvelse } from './paneler.js';
import { startForløb, stopForløb, starterSelv, forløbFase, forløbRørt, forløbTest, lavTurKnap, tegnForløb, forløbFokus } from './forloeb.js';
import { tagVentForløb } from './gaa.js';
import { hentSkærm } from './skaerme.js';
import { BATTERI_1 } from './data/forloeb/batteri.js';
import { lavKontakt } from './kontakt.js';
import { OPGAVER_BATTERI } from './data/opgaver.js';
import { lavHentBord } from './batteri/hent-bord.js';

const ANTAL_LI = 24; // så mange lithium-ioner viser vi (24 = 100 %)
const REJSETID = 1.8; // sekunder for en ion gennem elektrolytten
const KÆDE_AFSTAND = 0.5; // cirka så langt er der mellem elektronerne i ledningen
const HOP_TID = 0.45; // sekunder for en elektron mellem metalfolien og en plads i elektroden
const MAX_SPÆNDING = 4.2; // her skifter laderen fra konstant strøm til konstant spænding
// Batteriets indre modstand (forenklet): 0,2 V pr. ampere i alt efter nogle sekunder (docs/fakta-batteri-spaendingsfald.md, afsnit 4).
// Halvdelen falder med det samme (ioner og elektroner skal skubbes igennem), og halvdelen kommer langsomt,
// fordi ionerne står i kø ved kornene (KØ_TID). Når strømmen stopper, går køen væk med samme tidskonstant.
const MODSTAND_STRAKS = 0.1; // volt pr. ampere med det samme
const MODSTAND_LANGSOM = 0.1; // volt pr. ampere, når køen er bygget op
const KØ_TID = 4; // sekunder i spillets tid (i virkeligheden fortsætter det langsomme fald i minutter)
const GRAF_SKRIDT = 0.2; // sekunder mellem grafens punkter
const GRAF_PUNKTER = 100; // 100 · 0,2 s = de sidste 20 sekunder
const KØ_FULD = MODSTAND_LANGSOM * 2; // køen ved 2 A (Hurtig) giver den fulde kø i 3D (s = 1)
const SØJLER = 4; // pladserne i hver elektrode: 6 rækker (mellem lagene) og 4 søjler. Søjle 0 er kanten ved elektrolytten
const RÆKKER = 6;
const GLID_TID = 0.8; // sekunder for en ion, der glider langs sin række (diffusionen i kornet)
const GLID_GLIMT = new THREE.Color(0.7, 0.6, 1.5); // et svagt glimt, når den er fremme
const IONER_PR_AMPERE = 0.8; // så mange ioner flytter sig pr. sekund ved 1 A (i animationen). 0,8 og ikke 1,2, så køen når at bygges op
// Vi forestiller os en lille celle på 1.000 mAh. Ladestrømmen er "hastighed" ampere: 0,5 A, 1 A eller 2 A.

// Spænding (V) som funktion af opladning, cirka som en rigtig LiPo-celle
const SPÆNDING = [[0, 3.0], [0.05, 3.3], [0.1, 3.45], [0.2, 3.6], [0.4, 3.7], [0.6, 3.8], [0.8, 3.95], [0.9, 4.05], [1, 4.2]];
function spændingVed(andel) {
  for (let i = 1; i < SPÆNDING.length; i++) {
    const [a1, v1] = SPÆNDING[i];
    const [a0, v0] = SPÆNDING[i - 1];
    if (andel <= a1) return v0 + ((andel - a0) / (a1 - a0)) * (v1 - v0);
  }
  return 4.2;
}


// ---------- Tilstand ----------
let rod = null;
let bord = null; // hentningen af bordet fra Blender (js/batteri/hent-bord.js), null med ?batteri=gammel
let pynt = null; // … og bordet, når det er på (js/batteri/bord-blender.js)
let effekter = null;
let aktiv = false;
let tilstand = 'pause'; // 'oplad', 'aflad' eller 'pause'
let hastighed = 1; // 0.5 = langsom, 1 = normal, 2 = hurtig
let snyd = false;
let snydKontakt = null; // kontakten "Snyd laderen (farligt!)"
let ioner = []; // { sted: 'anode' | 'katode' | 'rejser', plads, fra, til, t, glid: { fraPlads, t } mens den glider langs rækken }
let anodePladser = [];
let katodePladser = [];
let timer = 0;
let kø = 0; // volt: det langsomme fald (plus ved afladning, minus ved opladning)
let grafTid = 0;
let graf = []; // [hvilespænding, klemspænding] hvert GRAF_SKRIDT
let grafVist = false;
let køSkilt = null; // "Kø ved kanten" over kanten af den elektrode, ionerne skal ind i
let pladsSkilte = null; // { katode, anode }: "Plads længere inde" over de bageste pladser
let pladsSmå = null; // de samme i to linjer, til telefonen (telefonSkilte)
let kantMærke = null; // stregen og fladen ved elektrodens kant mod elektrolytten (der, hvor ionerne går ind)
const søjleTal = new Array(SØJLER).fill(0);
let sagTid = 0; // sekunder med afladning på mindst 1 A i træk (opgaven b-sag)
let sagTop = 0; // køen efter mindst 5 s afladning på mindst 1 A (0 = opgaven er ikke i gang)
let strøm = 0; // udglattet: hvor mange overførsler pr. sekund (strømmen i ampere er strøm / IONER_PR_AMPERE)
let varme = 0; // 0..1
let nåle = []; // lithium-nåle (dendritter): { x, y, længde }
let død = false;
let afladet = 0; // overførsler i afladning (til lampe-opgaven)
let sætningVist = null; // den sætning, der står under titlen i højre panel
let liMesh = null;
let elektronPunkter = null; // elektron-kæden i ledningen
let kædeAntal = 0;
let kædeAfstand = KÆDE_AFSTAND;
let kædeLængde = 0;
let kædeVej = 0; // hvor langt kæden har flyttet sig i alt (minus = mod kobberet)
let kædeRetning = -1; // -1 = mod kobberet (opladning), 1 = mod aluminiummet (afladning)
let lampe = null;
let lampeLys = null;
let lader = null;
let afbryder = null;
let ledningMidte = null;
let skilte = {}; // skiltet over laderen, lampen og afbryderen
const alleSkilte = []; // alle skilte i scenen, som vokser, når batteriet er lille på skærmen (skilteStørrelse)
let skiltFaktor = 1; // (faktoren for de almindelige skilte, 1,2 høje)
let skiltPr = 0; // px pr. enhed, sidst skiltene blev sat
let nålMesh = null;
let ledning = null;
let røg = null;
let tid = 0;
let mission = null; // "Næste skridt"-kortet
let demo = null; // "Vis mig": { landet } (ioner, der er nået frem, mens det kørte)
let tidsFaktor = 1; // "Vis mig" kører i slowmotion
// Turen "Hvor kommer strømmen fra?" (js/data/forloeb/batteri.js, docs/plan-batteri-tur.md afsnit 3)
let turTrin = null; // trinets id, mens turen kører
let frys = false; // trin 4: tiden står stille med køen fremme, til man gætter eller trykker "Sluk" (stilguiden B13)
let følgIon = null; // trin 2: ionen med den gule ring
let følgNæste = false; // den næste ion, der går fra grafitten, får ringen
let skiltIon = null; // trin 1: ionen med skiltet "Li⁺: lithium-ion"
let landetITrin = 0; // ioner, der er landet i metaloxidet, siden trinet startede
let hvilTop = 0; // køen, da lampen blev slukket i trin 4
let ring = null; // den gule ring (om afbryderen i trin 1, om ionen, man følger, i trin 2)
const følgPos = new THREE.Vector3();
const tP = new THREE.Vector3();
const stråle = new THREE.Raycaster();
const STIL_TID = 0.5; // sekunder: ionerne glider på plads, når et trin stiller batteriet (ikke et hop)
const hjælpM = new THREE.Matrix4();
const hjælpV = new THREE.Vector3();
const hjælpF = new THREE.Color();
const antalHer = [0, 0, 0, 0]; // ioner i hver søjle (genbruges hvert billede)
const ønsket = [0, 0, 0, 0]; // så mange skal der stå i hver søjle
const optaget = new Array(ANTAL_LI).fill(false); // pladserne i én elektrode, der er taget (også af en ion på vej)

function $(id) {
  return document.getElementById(id);
}

function andel() {
  return ioner.filter((i) => i.sted === 'anode').length / ANTAL_LI;
}

// ---------- Opbygning ----------
export function lavBatteri() {
  rod = new THREE.Group();
  rod.visible = false;
  verden.scene.add(rod);
  effekter = new Effekter(rod);

  // Strømsamlere: kobber på minussiden, aluminium på plussiden
  const kobber = new THREE.Mesh(new THREE.BoxGeometry(0.4, 10, 5), new THREE.MeshStandardMaterial({ color: 0xc8743a, metalness: 0.8, roughness: 0.35 }));
  kobber.position.x = -11;
  const aluminium = new THREE.Mesh(new THREE.BoxGeometry(0.4, 10, 5), new THREE.MeshStandardMaterial({ color: 0xb8c0cc, metalness: 0.8, roughness: 0.3 }));
  aluminium.position.x = 11;
  kobber.name = 'kobber';
  rod.add(kobber, aluminium);

  // Grafit (minus): lag af carbonatomer bundet i sekskanter, ligesom i rigtig grafit.
  // Hvert andet lag er forskudt en halv sekskant (sådan ligger lagene i grafit).
  rod.add(lavGrafit());
  // Pladser til lithium mellem grafitlagene (lidt forskudt frem og tilbage, så de fylder rummet)
  for (let i = 0; i < 6; i++) {
    for (let k = 0; k < 4; k++) anodePladser.push(new THREE.Vector3(-9.6 + k * 1.45, -3.33 + i * 1.33, (i + k) % 2 ? 0.9 : -0.9));
  }

  // Metaloxid (plus): lithium-kobolt-oxid er en krystal med lag. Hvert lag er kobolt (blå) mellem to lag
  // oxygen (røde), og lithium sidder mellem lagene.
  rod.add(...lavMetaloxid());
  for (let i = 0; i < 6; i++) {
    for (let k = 0; k < 4; k++) katodePladser.push(new THREE.Vector3(5.6 + k * 1.3, -3.33 + i * 1.33, (i + k) % 2 ? -0.9 : 0.9));
  }

  // Elektrolyt og skillevæg
  const elektrolyt = new THREE.Mesh(new THREE.BoxGeometry(22, 10, 5), new THREE.MeshStandardMaterial({
    color: 0x5fb4ff, transparent: true, opacity: 0.08, depthWrite: false, roughness: 0.1,
  }));
  // Skillevæggen: en tynd, porøs plade med huller, som kun ionerne kan komme igennem
  const skillevæg = new THREE.Mesh(new THREE.BoxGeometry(0.35, 10, 5), new THREE.MeshBasicMaterial({
    map: lavSkillevægTekstur(), transparent: true, opacity: 0.55, depthWrite: false,
  }));
  const kant = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(22.6, 10.4, 5.2)), new THREE.LineBasicMaterial({ color: 0x5fe3ff, transparent: true, opacity: 0.35 }));
  rod.add(elektrolyt, skillevæg, kant);

  // Ledningen: fra kobberet op over og ned til aluminiummet.
  // Røret er delt i tre, så midterstykket kan fjernes, når afbryderen er slukket.
  const punkter = [new THREE.Vector3(-11, 5, 0), new THREE.Vector3(-11, 9, 0), new THREE.Vector3(-1.4, 9, 0), new THREE.Vector3(1.4, 9, 0), new THREE.Vector3(11, 9, 0), new THREE.Vector3(11, 5, 0)];
  ledning = new THREE.CurvePath();
  for (let i = 1; i < punkter.length; i++) ledning.add(new THREE.LineCurve3(punkter[i - 1], punkter[i]));
  // Ledningen er halvgennemsigtig (ligesom batteriet er skåret igennem), så man kan se elektronerne inde i den
  const ledningMat = new THREE.MeshStandardMaterial({ color: 0xc8743a, metalness: 0.4, roughness: 0.4, transparent: true, opacity: 0.4, depthWrite: false });
  const kobberMat = new THREE.MeshStandardMaterial({ color: 0xc8743a, metalness: 0.6, roughness: 0.4 });
  const rør = (fra, til, stykker) => {
    const vej = new THREE.CurvePath();
    for (let i = fra + 1; i <= til; i++) vej.add(new THREE.LineCurve3(punkter[i - 1], punkter[i]));
    return new THREE.Mesh(new THREE.TubeGeometry(vej, stykker, 0.2, 12, false), ledningMat);
  };
  ledningMidte = rør(2, 3, 8);
  const rørV = rør(0, 2, 60), rørH = rør(3, 5, 60);
  rod.add(rørV, ledningMidte, rørH);

  // Lader (en mørk kasse med en gul kant), lampe (en glødende kugle) og afbryder (en arm, der kan vippes op)
  lader = new THREE.Group();
  const kasseGeo = new THREE.BoxGeometry(2.6, 1.6, 1.4);
  const kasse = new THREE.Mesh(kasseGeo, new THREE.MeshStandardMaterial({ color: 0x1d2333, roughness: 0.5 }));
  const kasseKant = new THREE.LineSegments(new THREE.EdgesGeometry(kasseGeo), new THREE.LineBasicMaterial({ color: 0xffd43b }));
  lader.add(kasse, kasseKant);
  lader.position.set(0, 9, 0);
  lampe = new THREE.Mesh(new THREE.SphereGeometry(0.9, 24, 16), new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffd27a, emissiveIntensity: 0 }));
  lampe.position.set(0, 9.6, 0);
  lampeLys = new THREE.Sprite(new THREE.SpriteMaterial({ map: lavPrikTekstur(true), color: new THREE.Color(3, 2.4, 1.2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  lampeLys.position.copy(lampe.position);
  lampeLys.scale.setScalar(3.4);
  afbryder = new THREE.Group();
  const kontaktGeo = new THREE.SphereGeometry(0.24, 16, 12);
  const kontaktMat = new THREE.MeshStandardMaterial({ color: 0xd8dde8, metalness: 0.8, roughness: 0.3 });
  for (const x of [-1.4, 1.4]) {
    const kontakt = new THREE.Mesh(kontaktGeo, kontaktMat);
    kontakt.position.set(x, 9, 0);
    afbryder.add(kontakt);
  }
  const arm = new THREE.Group(); // drejer om den venstre kontakt
  arm.position.set(-1.4, 9, 0);
  arm.rotation.z = 0.6; // vippet op: afbryderen er slukket
  arm.add(new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 0.16).translate(1.4, 0, 0), kobberMat));
  afbryder.add(arm);
  rod.add(lader, lampe, lampeLys, afbryder);
  skilte = {
    lader: lavSkilt('Lader', '#ffd43b'),
    lampe: lavSkilt('Lampe', '#ffe3a3'),
    afbryder: lavSkilt('Afbryder: slukket', '#c9d3f5'),
  };
  for (const s of Object.values(skilte)) {
    s.position.set(0, 10.9, 0);
    rod.add(s);
  }
  // Skiltet står til højre for laderen, lampen og afbryderen (venstre kant ved x = 3,2), så "Næste skridt" oppe til
  // venstre i scenen ikke dækker det, heller ikke når skiltene er store på telefonen
  for (const s of Object.values(skilte)) husk(s, 'op', 3.2);

  // Skilte. De nederste står foran og under kassens forkant, så kantlinjen ikke går gennem teksten.
  // "Skillevæg" er lysegrå og ikke hvid, for hvid er over grænsen for gløden og fik et skær som lampen (ønsket 26. december 2026)
  for (const [tekst, x, y, z, farve] of [['− Grafit', -7.4, -6.3, 2.7, '#c5cad6'], ['Elektrolyt', 0, -6.3, 2.7, '#8fd3ff'], ['Metaloxid +', 7.4, -6.3, 2.7, '#ff9f8f'], ['Skillevæg', 0, 5.8, 0, '#ccd4ea']]) {
    const s = lavSkilt(tekst, farve);
    s.position.set(x, y, z);
    s.material.depthTest = false; // skiltene tegnes altid oven på kassen
    s.renderOrder = 3;
    rod.add(s);
    husk(s, y < 0 ? 'ned' : 'op'); // forneden vokser de nedad (væk fra kassens forkant), "Skillevæg" opad
  }

  // Skiltet over køen (det står over kanten af den elektrode, ionerne skal ind i). "Forsiden" forstod ingen af jer (jeres
  // pc-prøve 4. december 2026), så kanten mod elektrolytten er tegnet: en lys streg og en svag flade (kantMærke), og
  // "Plads længere inde" står over de bageste pladser, så længe der er plads dér (valgt af orkestratoren, kan ændres af jer)
  køSkilt = lavSkilt('Kø ved kanten', '#ece4ff', 1.35);
  const køKort = [køSkilt.material.map, lavSkilt('Kø ved kanten', '#ece4ff', 1.35, true).material.map]; // uden og med plade (telefon)
  const vælgKøKort = () => {
    køSkilt.material.map = køKort[TELEFON.matches ? 1 : 0];
    skiltPr = 0; // (skilteStørrelse sætter skiltene igen)
  };
  vælgKøKort();
  TELEFON.addEventListener('change', vælgKøKort); // (drejet eller større)
  pladsSkilte = { katode: lavSkilt('Plads længere inde →', '#c9d3f5', 0.9), anode: lavSkilt('← Plads længere inde', '#c9d3f5', 0.9) };
  pladsSmå = { katode: lavSkilt('Plads længere\ninde →', '#c9d3f5', 0.9, true), anode: lavSkilt('Plads længere\n← inde', '#c9d3f5', 0.9, true) };
  for (const s of [køSkilt, pladsSkilte.katode, pladsSkilte.anode, pladsSmå.katode, pladsSmå.anode]) {
    s.material.depthTest = false;
    s.material.opacity = 0;
    s.renderOrder = 3;
    s.visible = false;
    rod.add(s);
  }
  pladsSkilte.katode.position.set(10, 4.4, 0.4);
  pladsSkilte.anode.position.set(-10.3, 4.4, 0.4);
  husk(køSkilt, 'midt');
  husk(pladsSkilte.katode, 'midt');
  husk(pladsSkilte.anode, 'midt');
  for (const s of Object.values(pladsSmå)) s.userData.grund = [s.scale.x, s.scale.y]; // (størrelsen sættes i telefonSkilte)
  const kantMat = new THREE.MeshBasicMaterial({ color: 0xd9ccff, transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending });
  const streg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 8.2, 0.12), kantMat);
  streg.position.z = 2.5; // forkanten, så den ses foran atomerne
  const flade = new THREE.Mesh(new THREE.PlaneGeometry(5, 8.2), kantMat.clone());
  flade.rotation.y = Math.PI / 2;
  kantMærke = new THREE.Group();
  kantMærke.add(streg, flade);
  for (const m of kantMærke.children) m.renderOrder = 3;
  kantMærke.visible = false;
  rod.add(kantMærke);

  // Den gule ring i turen (stilguiden B9): om afbryderen i trin 1 og om ionen, man følger, i trin 2. Den vender mod kameraet
  ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40), new THREE.MeshBasicMaterial({
    color: 0xffd43b, transparent: true, opacity: 0.9, depthTest: false, depthWrite: false, side: THREE.DoubleSide,
  }));
  ring.renderOrder = 4;
  ring.visible = false;
  rod.add(ring);

  // Lithium-ioner
  const liGeo = new THREE.SphereGeometry(0.34, 14, 10);
  liMesh = new THREE.InstancedMesh(liGeo, new THREE.MeshStandardMaterial({ color: 0xa98bff, emissive: 0x5a2dd8, emissiveIntensity: 0.45, roughness: 0.35 }), ANTAL_LI);
  liMesh.frustumCulled = false;
  for (let i = 0; i < ANTAL_LI; i++) liMesh.setColorAt(i, hjælpF.setScalar(1)); // ionerne i køen lyser lidt mere (tegn)
  rod.add(liMesh);

  // Elektron-kæden: ledningen er fuld af elektroner med samme afstand hele vejen rundt
  kædeLængde = ledning.getLength();
  kædeAntal = Math.round(kædeLængde / KÆDE_AFSTAND);
  kædeAfstand = kædeLængde / kædeAntal;
  const eGeo = new THREE.BufferGeometry();
  eGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(kædeAntal * 3), 3));
  elektronPunkter = new THREE.Points(eGeo, new THREE.PointsMaterial({
    size: 0.7, map: lavPrikTekstur(), color: FARVER.elektron.clone(), transparent: true, depthWrite: false,
  }));
  elektronPunkter.frustumCulled = false;
  elektronPunkter.renderOrder = 2; // tegnes efter den halvgennemsigtige ledning
  rod.add(elektronPunkter);

  // Lithium-nåle (dendritter) og røg ved kortslutning
  nålMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshStandardMaterial({ color: 0xeef2ff, metalness: 0.9, roughness: 0.2 }), 200);
  nålMesh.count = 0;
  nålMesh.frustumCulled = false;
  const røgGeo = new THREE.BufferGeometry();
  røgGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(120 * 3), 3));
  røg = new THREE.Points(røgGeo, new THREE.PointsMaterial({ size: 2.2, map: lavPrikTekstur(true), color: 0x6c6c78, transparent: true, opacity: 0, depthWrite: false }));
  røg.frustumCulled = false;
  røg.userData.partikler = Array.from({ length: 120 }, () => ({ p: new THREE.Vector3(), v: new THREE.Vector3() }));
  rod.add(nålMesh, røg);

  // Bordet, pladerne, afbryderen og lampen fra Blender tager de simple formers plads, når de er hentet. Kan de ikke hentes, bliver de simple stående
  bord = lavHentBord({
    gruppe: rod, aktiv: () => aktiv,
    klæd: (p) => { p.klæd({ rod, kobber, aluminium, kant, lader, lampe, lampeLys, afbryder, arm, rør: [rørV, ledningMidte, rørH] }); pynt = p; tegn(0); },
    vis: () => visBord(true),
  });

  nulstil();
  lavPanel();
  // Turen tages igen med "▶ Tur" i toplinjen og "Tag turen igen" i hjælpen
  lavTurKnap($('batteri'), [BATTERI_1], () => startTur());
  lavTryk();
}

// Grafitten: 7 lag grafen (sekskanter af carbon) mellem x = -10,4 og -4,4 og z = -2,2 og 2,2
function lavGrafit() {
  const gruppe = new THREE.Group();
  const a = LAV_KVALITET ? 0.5 : 0.42; // afstanden mellem to carbonatomer i tegningen
  const atomer = [];
  const bindinger = [];
  for (let lag = 0; lag < 7; lag++) {
    const y = -4 + lag * 1.33;
    const forskud = lag % 2 ? a * 0.87 : 0;
    const iLaget = [];
    // Sekskanterne: rækker langs x med en zigzag-kant. Hvert atom har tre naboer.
    for (let r = -3; r * 1.5 * a <= 4.4 + 3 * a; r++) {
      for (let c = -2; c * a * 1.732 <= 6 + 3 * a; c++) {
        for (const [dx, dz] of [[0, 0], [a * 0.866, a * 0.5]]) {
          const x = -10.4 + c * a * 1.732 + (r % 2 ? a * 0.866 : 0) + dx + forskud;
          const z = -2.2 + r * 1.5 * a + dz;
          if (x < -10.35 || x > -4.45 || z < -2.15 || z > 2.15) continue;
          iLaget.push(new THREE.Vector3(x, y, z));
        }
      }
    }
    for (let i = 0; i < iLaget.length; i++) {
      for (let j = i + 1; j < iLaget.length; j++) {
        if (Math.abs(iLaget[i].distanceTo(iLaget[j]) - a) < a * 0.05) bindinger.push(iLaget[i], iLaget[j]);
      }
    }
    atomer.push(...iLaget);
  }
  const kugler = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshStandardMaterial({ color: 0x5a6070, roughness: 0.5, metalness: 0.2 }), atomer.length);
  atomer.forEach((p, i) => kugler.setMatrixAt(i, hjælpM.makeTranslation(p.x, p.y, p.z)));
  const streger = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(bindinger), new THREE.LineBasicMaterial({ color: 0x7c8496, transparent: true, opacity: 0.75 }));
  gruppe.add(kugler, streger);
  gruppe.userData.antal = atomer.length;
  return gruppe;
}

// Metaloxidet: 7 lag mellem x = 4,6 og 10,4. Atomerne sidder i trekanter (sådan ligger de i krystallen).
function lavMetaloxid() {
  const co = [];
  const o = [];
  const d = 1.2; // afstanden mellem to koboltatomer i tegningen (større end i virkeligheden, så man kan se lagene)
  for (let lag = 0; lag < 7; lag++) {
    const y = -4 + lag * 1.33;
    for (let r = 0; r * d * 0.866 <= 4.1; r++) {
      for (let c = 0; c * d <= 5.6; c++) {
        const x = 4.7 + c * d + (r % 2 ? d / 2 : 0);
        const z = -2.05 + r * d * 0.866;
        if (x > 10.3) continue;
        co.push(new THREE.Vector3(x, y, z));
        // Oxygen over og under koboltet, forskudt hver sin vej
        o.push(new THREE.Vector3(x + d / 2, y + 0.3, z + d * 0.29), new THREE.Vector3(x, y - 0.3, z + d * 0.58));
      }
    }
  }
  const oInde = o.filter((p) => p.x < 10.35 && p.z < 2.1);
  const coMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.22, 12, 10), new THREE.MeshStandardMaterial({ color: 0x3a6fd8, roughness: 0.35 }), co.length);
  const oMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshStandardMaterial({ color: 0xd84a3a, roughness: 0.4 }), oInde.length);
  co.forEach((p, i) => coMesh.setMatrixAt(i, hjælpM.makeTranslation(p.x, p.y, p.z)));
  oInde.forEach((p, i) => oMesh.setMatrixAt(i, hjælpM.makeTranslation(p.x, p.y, p.z)));
  return [coMesh, oMesh];
}

function lavSkillevægTekstur() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(230,236,255,0.55)';
  g.fillRect(0, 0, 128, 128);
  g.globalCompositeOperation = 'destination-out';
  for (let y = 8; y < 128; y += 16) {
    for (let x = (y / 16) % 2 ? 8 : 16; x < 128; x += 16) {
      g.beginPath();
      g.arc(x, y, 4.5, 0, Math.PI * 2);
      g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(3, 2);
  return t;
}

// Skiltene kan læses på tablet og telefon (6. december 2026, fund 5 i docs/plan-batteri-tur.md afsnit 1b): Er batteriet
// lille på skærmen, vokser alle skilte, så skriften er mindst SKILT_PX høj (font-size), men højst SKILT_MAKS gange. På pc
// står de som før (faktoren er 1). anker: 'op' vokser opad (over kassen), 'ned' nedad (under forkanten), 'midt' om midten
// (køSkilt flyttes selv). Regnes hvert billede ud fra kameraet (det kan zoome), men det er kun et par projektioner.
const SKILT_PX = 13;
const SKILT_MAKS = 2.2;
const SKRIFT_ANDEL = 30 / 64; // fontens højde i lærredet (lavSkilt)
const skiltA = new THREE.Vector3();
const skiltB = new THREE.Vector3();
function husk(s, anker, venstreX = null) {
  s.userData.grund = [s.scale.x, s.scale.y];
  s.userData.y0 = s.position.y;
  s.userData.anker = anker;
  s.userData.venstreX = venstreX;
  alleSkilte.push(s);
  skiltSted(s, 1, s.position);
}
// Hvor skiltet står ved faktoren f (skrives i v)
function skiltSted(s, f, v) {
  const { grund, y0, anker, venstreX, tekstBredde } = s.userData;
  const ekstra = ((f - 1) * grund[1]) / 2;
  v.set(venstreX === null ? s.position.x : venstreX + (tekstBredde * f) / 2, anker === 'op' ? y0 + ekstra : anker === 'ned' ? y0 - ekstra : s.position.y, s.position.z);
  return v;
}
function pxPrEnhed() {
  const k = verden.kamera;
  const h = verden.renderer?.domElement.clientHeight;
  if (!k || !h) return 0;
  skiltA.copy(verden.styring.target).project(k);
  skiltB.set(0, 1, 0).applyQuaternion(k.quaternion).add(verden.styring.target).project(k);
  return (Math.abs(skiltA.y - skiltB.y) / 2) * h;
}
const faktor = (højde, pr) => Math.min(SKILT_MAKS, Math.max(1, SKILT_PX / (højde * pr * SKRIFT_ANDEL)));
function skilteStørrelse() {
  const pr = pxPrEnhed();
  if (!pr || Math.abs(pr - skiltPr) < 0.01 * pr) return;
  skiltPr = pr;
  skiltFaktor = faktor(1.2, pr);
  for (const s of alleSkilte) {
    const [sx, sy] = s.userData.grund;
    const f = faktor(sy, pr); // (hvert skilt efter sin egen højde, så de små "Plads længere inde" også kan læses)
    s.scale.set(sx * f, sy * f, 1);
    skiltSted(s, f, s.position);
  }
}

// Skiltene om køen på telefonen: Der er ikke bredde til "Kø ved kanten" og "Plads længere inde →" ved siden af hinanden,
// når skriften skal kunne læses (de dækkede hinanden, og det sidste gik ud over scenen, set 29. december 2026). Her står det
// sidste i to linjer, begge har en mørk plade og skriften KØ_PX, og de regnes i px hvert billede (kameraet kan drejes): "Plads længere inde"
// over de bageste pladser og inden for scenen, og "Kø ved kanten" over stregen, men fri af det. Dækker turens graf
// stregens top (telefon på langs), står det under grafen på elektrolyttens side af stregen.
const TELEFON = matchMedia('(max-width: 560px), (max-height: 500px)');
const KØ_PX = 14; // (de står tættere på kameraet end midten, så det svarer til ca. 12,9 i testens mål, plads().skrift)
const KØ_LUFT = 7; // px mellem skiltene og til kanten
const telefonA = new THREE.Vector3();
const telefonB = new THREE.Vector3();
const telefonH = new THREE.Vector3();
const telefonO = new THREE.Vector3();
function telefonSkilte() {
  const k = verden.kamera;
  const lær = verden.renderer.domElement.getBoundingClientRect();
  const hul = verden.hul;
  telefonH.set(1, 0, 0).applyQuaternion(k.quaternion);
  telefonO.set(0, 1, 0).applyQuaternion(k.quaternion);
  const skærm = (v) => {
    v.project(k);
    return [lær.left + ((v.x + 1) / 2) * lær.width, lær.top + ((1 - v.y) / 2) * lær.height];
  };
  // Et sted i batteriet: px på skærmen, px pr. enhed dér og skiltets størrelse i px
  const mål = (s, x, y, linjer) => {
    const [px, py] = skærm(telefonA.set(x, y, 0.4));
    const [, op] = skærm(telefonB.set(x, y, 0.4).add(telefonO));
    const pr = Math.abs(py - op);
    const [gx, gy] = s.userData.grund;
    const f = KØ_PX / ((gy / (1 + ((linjer - 1) * LINJE) / 64)) * pr * SKRIFT_ANDEL);
    s.scale.set(gx * f, gy * f, 1);
    return { s, x, y, px, py, pr, halvB: (s.userData.tekstBredde * f * pr) / 2, halvH: (KØ_PX * (1.3 + (linjer - 1) * (LINJE / 30))) / 2 };
  };
  const flyt = (m, px, py) => m.s.position.set(m.x, m.y, 0.4).addScaledVector(telefonH, (px - m.px) / m.pr).addScaledVector(telefonO, (m.py - py) / m.pr);
  const plus = kantMærke.position.x > 0; // metaloxidet til højre eller grafitten til venstre
  const vej = plus ? 1 : -1;
  const graf = turTrin && grafVist ? $('batteriGraf').getBoundingClientRect() : null;
  const grafHøjre = graf && graf.bottom < hul.top + hul.height / 2 ? graf.right + KØ_LUFT : -Infinity; // (på højkant står den under scenen)

  const p = mål(pladsSmå[plus ? 'katode' : 'anode'], plus ? 10 : -10.3, 4.4, 2);
  const pBund = p.py + 2;
  const pTop = pBund - 2 * p.halvH;
  let pX = p.px;
  if (graf && pTop < graf.bottom + KØ_LUFT) pX = Math.max(pX, grafHøjre + p.halvB);
  pX = Math.min(hul.left + hul.width - KØ_LUFT - p.halvB, Math.max(hul.left + KØ_LUFT + p.halvB, pX));
  flyt(p, pX, pBund - p.halvH);

  const q = mål(køSkilt, plus ? 4.7 : -4.6, 4.6, 1);
  let qX = q.px;
  let qY = q.py;
  if (q.px - q.halvB < grafHøjre && q.py - q.halvH < graf.bottom + KØ_LUFT) {
    qY = graf.bottom + KØ_LUFT + q.halvH;
    qX = q.px - vej * (q.halvB + KØ_LUFT);
  } else {
    const fri = pX - vej * (p.halvB + KØ_LUFT + q.halvB); // så langt inde mod stregen kan det stå
    qX = plus ? Math.min(qX, fri) : Math.max(qX, fri);
  }
  flyt(q, qX, qY);
}

// Et skilt med tekst. Lærredet bliver så bredt, som teksten kræver (mindst 256 enheder), og er 64 enheder højt. Hver enhed
// er SKILT_SKARP punkter, så bogstaverne er lidt skarpere, når skiltet er stort på skærmen. willReadFrequently: Lærredet tegnes
// på processoren. Brugeren så stykker af bogstaverne mangle på pc'en (25. december 2026), og det kunne ikke genskabes i
// testbrowseren. Det er et forsøg, ikke bekræftet på brugerens pc (docs/lige-nu/aabne-punkter.md)
const SKILT_SKARP = 3;
const LINJE = 36; // afstanden mellem to linjer på et skilt
function lavSkilt(tekst, farve, højde = 1.2, plade = false) {
  const c = document.createElement('canvas');
  const font = '700 30px system-ui, sans-serif';
  const g = c.getContext('2d', { willReadFrequently: true });
  g.font = font;
  const linjer = tekst.split('\n'); // (højde er én linjes højde, hver linje mere fylder LINJE)
  const tekstB = Math.max(...linjer.map((l) => g.measureText(l).width));
  const bredde = Math.max(256, Math.ceil(tekstB + 24));
  const høj = 64 + (linjer.length - 1) * LINJE;
  c.width = bredde * SKILT_SKARP;
  c.height = høj * SKILT_SKARP;
  g.scale(SKILT_SKARP, SKILT_SKARP); // (et nyt mål nulstiller lærredet, også skriften)
  g.font = font;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  if (plade) { // en mørk plade bag teksten, som turens skilte har
    g.fillStyle = 'rgba(8, 13, 32, 0.78)';
    g.beginPath();
    g.roundRect((bredde - tekstB) / 2 - 9, 10, tekstB + 18, høj - 20, 12);
    g.fill();
  }
  g.fillStyle = farve;
  linjer.forEach((l, i) => g.fillText(l, bredde / 2, 34 + i * LINJE));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  s.scale.set((bredde / 64) * højde, (høj / 64) * højde, 1);
  s.userData.tekstBredde = ((tekstB + 8) / 64) * højde; // (pasBatteri regner med teksten, ikke lærredet)
  return s;
}

function nulstil() {
  demo = null;
  tidsFaktor = 1;
  ioner = [];
  // Et nyt batteri er næsten tomt: det meste lithium sidder i metaloxidet
  for (let i = 0; i < ANTAL_LI; i++) {
    const iAnode = i < 3;
    ioner.push({ sted: iAnode ? 'anode' : 'katode', plads: i, t: 0 });
  }
  nåle = [];
  død = false;
  varme = 0;
  strøm = 0;
  kø = 0;
  graf = [];
  grafTid = 0;
  sagTid = 0;
  sagTop = 0;
  timer = 0;
  tilstand = 'pause';
  rod.getObjectByName('kobber').material.color.setHex(0xc8743a);
  røg.material.opacity = 0;
}

// ---------- Skærmen ----------
// Mens bordet fra Blender hentes, er scenen tom, turens skilte er skjult, og tiden står stille (se opdater)
function visBord(klar) {
  rod.visible = klar;
  $('batteri').classList.toggle('henter-bord', !klar);
}

export function startBatteri() {
  aktiv = true;
  rod.visible = true;
  if (bord) visBord(bord.åbn());
  // Opgaverne kan være startet forfra i værkstedet
  if (!fremgang.erLøst('b-lampe')) afladet = 0;
  lavOpgaveliste();
  verden.opdateringer.add(opdater);
  sætVindue($('batteriHul'));
  verden.styring.target.set(0, 2.5, 0);
  verden.styring.autoRotate = false;
  begrænsDrejning({ vandret: 1.0, lodret: 0.7 });
  // Lidt fra siden og oppefra, så man kan se, at lagene går ind i dybden
  const k = verden.kamera;
  k.position.set(0, 2.5, 0).add(new THREE.Vector3(0.38, 0.32, 1).normalize().multiplyScalar(Math.max(k.position.length(), 45)));
  const p = pasBatteri(); // hele batteriet med ledningen og skiltene i hullet (ResizeObserver passer det igen bagefter)
  verden.styring.target.fromArray(p.mål);
  passerTilBoks(...p.kasse);
  hulStørrelse.observe($('batteriHul'));
  opdaterPanel();
  // Turen starter af sig selv første gang, og når man kommer fra dens link eller "Din fremgang" (?forloeb=batteri).
  // Den afløser guiden (docs/plan-batteri-tur.md afsnit 7)
  if (tagVentForløb([BATTERI_1.id]) || starterSelv(BATTERI_1)) startTur();
}

export function stopBatteri() {
  stopForløb(); // kalder DEL.slut
  aktiv = false;
  øvelse('batteri', false);
  if (demo) {
    demo = null;
    tidsFaktor = 1;
    tilstand = 'pause';
  }
  bord?.luk();
  rod.visible = false;
  hulStørrelse.disconnect();
  verden.opdateringer.delete(opdater);
  begrænsDrejning(null);
  verden.styring.target.set(0, 0, 0);
  verden.styring.autoRotate = true;
}

// ---------- Panel ----------
function lavPanel() {
  for (const b of document.querySelectorAll('[data-batteri-tilstand]')) {
    b.addEventListener('click', () => {
      if (død) {
        visBesked({ titel: 'Batteriet er ødelagt', tekst: 'Tryk "Nyt batteri" for at starte forfra.', type: 'advarsel' });
        return;
      }
      tilstand = b.dataset.batteriTilstand;
      lyd.klik();
      if (tilstand === 'aflad' && andel() === 0) visBesked({ titel: 'Batteriet er tomt', tekst: 'Lad det op først.', type: 'advarsel' });
      opdaterPanel();
    });
  }
  for (const b of document.querySelectorAll('[data-batteri-fart]')) {
    b.addEventListener('click', () => {
      hastighed = Number(b.dataset.batteriFart);
      lyd.klik();
      opdaterPanel();
    });
  }
  snydKontakt = lavKontakt($('batteriSnyd'), 'Snyd laderen (farligt!)');
  $('batteriSnyd').addEventListener('click', () => {
    snyd = !snyd;
    lyd.klik();
    if (snyd) visBesked({ titel: 'Laderen er snydt', tekst: 'Nu stopper laderen ikke ved 4,2 V. Det må man ALDRIG gøre med et rigtigt batteri.', type: 'advarsel', varighed: 7000 });
    opdaterPanel();
  });
  $('batteriNyt').addEventListener('click', () => {
    lyd.klik();
    nulstil();
    opdaterPanel();
  });
  $('batteriHjælp').addEventListener('click', () => { lyd.klik(); $('hjælpBatteri').classList.remove('skjult'); });
  $('batteriHjælpTur').addEventListener('click', () => { lyd.klik(); startTur(); });
  mission = lavNæsteSkridt($('batteriMission'), { visMig });
  lavOpgaveliste();
}

// ---------- Næste skridt, "Vis mig" og guiden ----------
function næsteSkridt() {
  const mangler = (id) => !fremgang.erLøst(id);
  if (mangler('b-fuld')) return { tekst: 'Tryk "Oplad", og lad batteriet helt op', vis: true };
  // "Vis mig" lader op i slowmotion, så den står kun ved opgaven, der handler om at lade op (A8: den gør handlingen for én)
  if (mangler('b-lampe')) return { tekst: 'Tryk "Tænd lampen", og få lampen til at lyse', vis: false };
  if (mangler('b-sag')) return { tekst: 'Tænd lampen på "Hurtig", og tryk så "Sluk". Se spændingen komme igen', vis: false };
  if (mangler('b-tom')) return { tekst: 'Aflad batteriet, til beskyttelsen slår fra ved 3,0 V', vis: false };
  if (mangler('b-hurtig')) return { tekst: 'Vælg "Hurtig", lad op, og hold øje med varmen', vis: false };
  if (mangler('b-overlad')) return { tekst: 'Slå "Snyd laderen" til, og lad videre efter 100 %', vis: false };
  return { tekst: 'Alle opgaver er klaret ★ Prøv Reaktoren eller Kosmos', vis: false };
}

function opdaterMission() {
  if (!mission) return;
  const { tekst, vis } = næsteSkridt();
  // Mens grafen står, er "Vis mig" væk (den lader op, og kortet ville blive så højt, at det dækker grafitten på en tablet)
  mission.sæt({ tekst: demo ? 'Se godt efter (slowmotion) …' : tekst, kanVise: vis && !død && !grafVist, travl: Boolean(demo) });
}

// "Vis mig": batteriet lader i slowmotion, til to ioner er nået over i grafitten. Det tæller ikke som en opgave.
function visMig() {
  if (demo || død) return;
  if (andel() >= 1) {
    visBesked({ titel: 'Batteriet er fuldt', tekst: 'Tryk "Tænd lampen" for at se det modsatte, eller "Nyt batteri".' });
    return;
  }
  demo = { landet: 0, hastighed };
  tilstand = 'oplad';
  hastighed = 1;
  tidsFaktor = 0.3;
  timer = 1; // den første ion går med det samme
  visBesked({
    titel: 'Se godt efter', type: 'info', varighed: 9000, log: false,
    tekst: 'Laderen skubber en elektron gennem ledningen, og en lithium-ion svømmer gennem elektrolytten. De mødes i grafitten.',
  });
  opdaterPanel();
}

function slutDemo() {
  if (!demo) return;
  hastighed = demo.hastighed;
  demo = null;
  tidsFaktor = 1;
  tilstand = 'pause';
  visBesked({ titel: 'Sådan lader batteriet op', tekst: 'Én elektron for hver ion. Prøv selv med "Oplad".', varighed: 6000 });
  opdaterPanel();
}

function lavOpgaveliste() {
  const liste = $('batteriOpgaver');
  liste.innerHTML = '';
  $('batteriOpgaveTal').textContent = `${OPGAVER_BATTERI.filter((o) => fremgang.erLøst(o.id)).length} af ${OPGAVER_BATTERI.length} ★`;
  for (const o of OPGAVER_BATTERI) {
    const li = document.createElement('li');
    const løst = fremgang.erLøst(o.id);
    li.className = løst ? 'løst' : '';
    li.innerHTML = `<span class="flueben">${løst ? '★' : '☆'}</span><span class="opgave-titel"></span>`;
    li.querySelector('.opgave-titel').textContent = o.titel;
    li.title = løst ? o.fakta : o.tip;
    li.addEventListener('click', () => visBesked({ titel: o.titel, tekst: løst ? o.fakta : `Tip: ${o.tip}`, varighed: 8000 }));
    liste.append(li);
  }
  forfraKnap(liste, { ider: OPGAVER_BATTERI.map((o) => o.id), del: 'Batteriet', efter: () => { nulstil(); lavOpgaveliste(); opdaterMission(); } });
}

function løs(id) {
  if (demo) return; // "Vis mig" klarer ikke opgaverne for en
  if (turTrin && id !== 'b-lampe' && id !== 'b-sag') return; // turen tæller kun for de to (valg 2 i planen), b-tom finder man selv
  const o = OPGAVER_BATTERI.find((x) => x.id === id);
  if (!o || !fremgang.løs(id)) return;
  setTimeout(() => {
    if (!aktiv) return;
    lyd.klaret();
    visBesked({ titel: `Opgave klaret: ${o.titel} ★`, tekst: o.fakta, type: 'klaret', varighed: 8000 });
  }, 400);
  lavOpgaveliste();
  opdaterMission();
}

// Højre panel: én kort sætning under titlen (Mindre på skærmen, docs/plan-batteri-tur.md afsnit 5). De lange forklaringer
// står i "Vil du vide mere?" i index.html, og de folder sig ikke ud af sig selv
const SÆTNING = {
  oplad: 'Laderen pumper lithium over i grafitten.',
  aflad: 'Lithium løber tilbage, og lampen lyser.',
  pause: 'Intet kan komme rundt, så energien bliver.',
  død: 'En lithium-nål stak hul i skillevæggen.',
};

// Hvor stor strøm (i ampere) skal der løbe nu, og er laderen nået til konstant spænding (cv)?
// Laderen lader med konstant strøm, til spændingen når 4,2 V. Så holder den spændingen,
// og strømmen falder af sig selv, mens batteriet bliver fyldt.
function beregnStrøm(a) {
  if (død) return { ampere: 0, cv: false };
  if (tilstand === 'oplad') {
    if (snyd) return { ampere: hastighed, cv: false }; // en snydt lader stopper ikke ved 4,2 V
    if (a >= 1) return { ampere: 0, cv: true };
    // Ved opladning er kø negativ, så − kø lægger køens fald oven i
    const hvile = spændingVed(a);
    if (hvile + MODSTAND_STRAKS * hastighed - kø >= MAX_SPÆNDING) return { ampere: Math.max(0, (MAX_SPÆNDING - hvile + kø) / MODSTAND_STRAKS), cv: true };
    return { ampere: hastighed, cv: false };
  }
  if (tilstand === 'aflad' && a > 0) return { ampere: hastighed, cv: false };
  return { ampere: 0, cv: false };
}

// Strømmen i ampere med fortegn: plus ud af batteriet (afladning), minus ind i det (opladning).
// Det er strømmen i kredsen lige nu, ikke den udglattede `strøm`, så det øjeblikkelige fald kommer straks.
function strømMedFortegn() {
  const { ampere } = beregnStrøm(andel());
  return tilstand === 'oplad' ? -ampere : tilstand === 'aflad' ? ampere : 0;
}

// Spændingen mellem polerne: hvilespændingen minus faldet med det samme og køens langsomme fald
// (ved opladning er begge negative, så spændingen bliver højere end hvilespændingen)
function spændingUdenGrænse() {
  return spændingVed(andel()) - MODSTAND_STRAKS * strømMedFortegn() - kø;
}

function klemSpænding() {
  return Math.max(3.0, Math.min(snyd ? 4.6 : MAX_SPÆNDING, spændingUdenGrænse()));
}

const tal = (x, decimaler) => x.toLocaleString('da-DK', { minimumFractionDigits: decimaler, maximumFractionDigits: decimaler });

function opdaterPanel() {
  const a = andel();
  const { cv } = beregnStrøm(a);
  const ampere = strøm / IONER_PR_AMPERE;
  $('batteriSpænding').textContent = `${tal(klemSpænding(), 2)} V`;
  $('batteriStrøm').textContent = `${tal(ampere < 0.05 ? 0 : ampere, 1)} A`;
  $('batteriProcent').textContent = `${Math.round(a * 100)} % opladet`;
  $('batteriLadning').style.setProperty('--niveau', `${a * 100}%`);
  $('batteriVarme').style.setProperty('--niveau', `${varme * 100}%`);
  $('batteriVarmeTekst').textContent = varme > 0.8 ? 'Meget varm!' : varme > 0.5 ? 'Varm' : varme > 0.2 ? 'Lun' : 'Kølig';
  let fase = 'Hviler: afbryderen er slukket';
  if (død) fase = 'Ødelagt (kortslutning)';
  else if (tilstand === 'oplad') {
    if (snyd) fase = a >= 1 ? 'Overladning: over 4,2 V!' : `Konstant strøm (${tal(hastighed, 1)} A) uden grænse ved 4,2 V`;
    else if (a >= 1) fase = 'Fuldt opladet';
    else if (cv) fase = 'Konstant spænding (4,20 V): strømmen falder';
    else fase = `Konstant strøm (${tal(hastighed, 1)} A)`;
  } else if (tilstand === 'aflad') fase = a <= 0 ? 'Beskyttelsen har slukket (3,0 V)' : 'Aflader gennem lampen';
  $('batteriFase').textContent = fase;
  // Kun når sætningen skifter (ellers bliver ordforklaringerne i den lavet om fire gange i sekundet)
  const sætning = SÆTNING[død ? 'død' : tilstand];
  if (sætningVist !== sætning) {
    sætningVist = sætning;
    $('batteriTekst').textContent = sætning;
  }
  opdaterMission();
  opdaterGraf();
  for (const b of document.querySelectorAll('[data-batteri-tilstand]')) b.classList.toggle('valgt', b.dataset.batteriTilstand === tilstand);
  for (const b of document.querySelectorAll('[data-batteri-fart]')) b.classList.toggle('valgt', Number(b.dataset.batteriFart) === hastighed);
  snydKontakt.sæt(snyd);
  // Midt på ledningen sidder laderen, lampen eller en slukket afbryder
  lader.visible = tilstand === 'oplad' && !død;
  lampe.visible = lampeSes(); // også her, så den er rigtig fra start, før første billede er tegnet
  afbryder.visible = tilstand === 'pause' || død;
  ledningMidte.visible = !afbryder.visible;
  skilte.lader.visible = lader.visible;
  skilte.lampe.visible = tilstand === 'aflad' && !død;
  skilte.afbryder.visible = afbryder.visible;
}

// På bordet fra Blender sidder lampen i kredsen hele tiden, også når den er slukket (laderen tager dens plads)
const lampeSes = () => (pynt ? !lader.visible : tilstand === 'aflad');

// ---------- Grafen over spændingen ----------
// Den står i "Næste skridt" i scenen, kun mens der aflades, og mens spændingen kryber op bagefter.
// Så trækker den sig væk igen (Mindre på skærmen, docs/plan-mindre-paa-skaermen.md).
// Mens kortet fra pillen under grafen er åbent, bliver grafen stående, så kortet ikke mister sin plads.
function grafSkalVises() {
  if (turTrin) return turTrin === 'haardt' || turTrin === 'hvil'; // trinets vis i trin 3 og 4
  if (død) return false;
  if ($('batteriSagHvorfor').getAttribute('aria-expanded') === 'true') return true;
  return (tilstand === 'aflad' && strømMedFortegn() > 0) || kø > 0.01;
}

function opdaterGraf() {
  const vis = grafSkalVises();
  if (vis !== grafVist) {
    grafVist = vis;
    $('batteriGraf').classList.toggle('væk', !vis);
    $('batteriGraf').setAttribute('aria-hidden', String(!vis));
    $('batteriGraf').inert = !vis; // pillen kan ikke nås med tasterne, mens grafen er væk
    opdaterMission(); // "Vis mig" står ikke, mens grafen står (kortet bliver lavere)
  }
  if (!vis) return;
  const fald = graf.length ? graf[graf.length - 1][0] - graf[graf.length - 1][1] : 0;
  // I turen er tallet spændingen ("Tallet ved grafen er spændingen"). "Faldet" ville sige svaret for tidligt (trin 3)
  const tekst = turTrin ? `${tal(klemSpænding(), 2)} V` : `Faldet: ${tal(Math.max(0, fald), 2)} V`;
  if ($('batteriGrafFald').textContent !== tekst) $('batteriGrafFald').textContent = tekst;
  tegnGraf();
}

// Hvilespændingen stiplet og grå, spændingen nu fuldt optrukket og blå, og faldet imellem svagt udfyldt
function tegnGraf() {
  const c = $('batteriGrafLærred');
  const g = c.getContext('2d');
  const B = c.width, H = c.height, k = B / 240; // lærredet er tegnet i dobbelt opløsning
  g.clearRect(0, 0, B, H);
  if (graf.length < 2) return;
  // Den lodrette akse følger tallene, men viser mindst 0,4 V, så et lille fald ikke ser stort ud
  let lav = Infinity, høj = -Infinity;
  for (const [h, u] of graf) { lav = Math.min(lav, h, u); høj = Math.max(høj, h, u); }
  const midt = (lav + høj) / 2, spænd = Math.max(0.4, høj - lav) * 1.15;
  const y = (v) => H - ((v - (midt - spænd / 2)) / spænd) * H;
  const x = (i) => B - (graf.length - 1 - i) * (B / (GRAF_PUNKTER - 1));
  g.beginPath();
  graf.forEach(([h], i) => (i ? g.lineTo(x(i), y(h)) : g.moveTo(x(i), y(h))));
  for (let i = graf.length - 1; i >= 0; i--) g.lineTo(x(i), y(graf[i][1]));
  g.closePath();
  g.fillStyle = 'rgba(77, 171, 247, 0.16)';
  g.fill();
  g.lineWidth = 2 * k;
  g.lineJoin = 'round';
  g.setLineDash([5 * k, 4 * k]);
  g.strokeStyle = '#6b7390';
  g.beginPath();
  graf.forEach(([h], i) => (i ? g.lineTo(x(i), y(h)) : g.moveTo(x(i), y(h))));
  g.stroke();
  g.setLineDash([]);
  g.strokeStyle = '#4dabf7';
  g.beginPath();
  graf.forEach(([, u], i) => (i ? g.lineTo(x(i), y(u)) : g.moveTo(x(i), y(u))));
  g.stroke();
}

// ---------- Køen i 3D ----------
// Under strøm hober ionerne sig op ved kanten af den elektrode, de skal ind i, og kanten af den anden bliver tømt.
// Når strømmen stopper, glider de langs lagene ind (eller frem), til de er jævnt fordelt igen. Det eneste mål er `kø`,
// så det, man ser, og spændingen følges ad (docs/plan-batteri-tur.md, afsnit 4).
// Pladserne er nummereret række · 4 + k, og k går fra venstre mod højre. Søjle 0 er kanten ved elektrolytten:
// grafittens kant er k = 3 (x = −5,25), metaloxidets er k = 0 (x = 5,6). Søjle 3 ligger ved metalfolien.
function søjle(sted, plads) {
  const k = plads % SØJLER;
  return sted === 'anode' ? SØJLER - 1 - k : k;
}

// Hvor stor er køen? 0 i ro og 1 ved Hurtig
function køStyrke() {
  return Math.min(1, Math.abs(kø) / KØ_FULD);
}

// Den elektrode, ionerne skal ind i (metaloxidet ved afladning, grafitten ved opladning), eller null i ro
function modtager() {
  if (køStyrke() < 0.05) return null;
  return kø > 0 ? 'katode' : 'anode';
}

// Tæller ionerne i hver søjle (en ion, der glider, tæller i den søjle, den er på vej til)
function tælSøjler(sted, ud) {
  ud.fill(0);
  let n = 0;
  for (const ion of ioner) {
    if (ion.sted !== sted) continue;
    ud[søjle(sted, ion.plads)]++;
    n++;
  }
  return n;
}

// Hvor mange ioner der skal stå i hver søjle (kommatal). I ro jævnt. Under en kø er kanten fuld i den elektrode,
// ionerne skal ind i, og tom i den anden. Resten fordeler sig jævnt på de bageste søjler (højst 6 i hver).
function ønskeligt(sted, n, ud) {
  const s = køStyrke();
  const jævn = n / SØJLER;
  const m = modtager();
  let kanten = jævn;
  if (m === sted) kanten = jævn + s * (Math.min(RÆKKER, n) - jævn);
  else if (m) kanten = jævn * (1 - s);
  const resten = Math.min(RÆKKER, (n - kanten) / (SØJLER - 1));
  ud[0] = n - resten * (SØJLER - 1);
  ud[1] = ud[2] = ud[3] = resten;
  return ud;
}

// Hvilke pladser i elektroden er taget (også af en ion, der er på vej derhen gennem elektrolytten)?
function markérOptaget(sted) {
  optaget.fill(false);
  for (const ion of ioner) {
    if (ion.sted === sted) optaget[ion.plads] = true;
    else if (ion.sted === 'rejser' && ion.mål === sted) optaget[ion.tilPlads] = true;
  }
}

// Diffusionen: Står der flere i en søjle end ønsket og færre i en anden, glider én ion langs sin række derhen.
// Én ad gangen pr. elektrode, så man kan følge dem.
function diffunder(sted) {
  for (const ion of ioner) if (ion.sted === sted && (ion.glid || ion.stil)) return;
  const n = tælSøjler(sted, antalHer);
  if (n === 0) return;
  ønskeligt(sted, n, ønsket);
  let fra = -1, til = -1, over = 0, under = 0;
  for (let d = 0; d < SØJLER; d++) {
    const e = antalHer[d] - ønsket[d];
    if (e > over) { over = e; fra = d; }
    if (e < under) { under = e; til = d; }
  }
  if (fra < 0 || til < 0) return;
  // Flytter det fordelingen nærmere det ønskede? (summen af afvigelserne bliver mindre)
  const gevinst = (over >= 1 ? 1 : 2 * over - 1) + (-under >= 1 ? 1 : -2 * under - 1);
  if (gevinst < 0.25) return;
  markérOptaget(sted);
  const start = Math.floor(Math.random() * RÆKKER);
  // Helst langs sin egen række (mellem de samme to lag), ellers til en ledig plads i en anden række
  for (const sammeRække of [true, false]) {
    for (let j = 0; j < RÆKKER; j++) {
      const række = (start + j) % RÆKKER;
      const ion = ioner.find((x) => x.sted === sted && !x.glid && søjle(sted, x.plads) === fra && Math.floor(x.plads / SØJLER) === række);
      if (!ion) continue;
      for (let r2 = 0; r2 < RÆKKER; r2++) {
        const rTil = sammeRække ? række : (række + r2) % RÆKKER;
        const k = sted === 'anode' ? SØJLER - 1 - til : til;
        const nyPlads = rTil * SØJLER + k;
        if (optaget[nyPlads]) {
          if (sammeRække) break;
          continue;
        }
        ion.glid = { fraPlads: ion.plads, t: 0 };
        ion.plads = nyPlads;
        return;
      }
    }
  }
}

// En ion, der lander, tager den forreste ledige plads (den kommer ind fra kornets overflade)
function forresteLedige(sted) {
  markérOptaget(sted);
  let bedst = Infinity;
  const ledige = [];
  for (let i = 0; i < ANTAL_LI; i++) {
    if (optaget[i]) continue;
    const d = søjle(sted, i);
    if (d < bedst) { bedst = d; ledige.length = 0; }
    if (d === bedst) ledige.push(i);
  }
  return ledige.length ? ledige[Math.floor(Math.random() * ledige.length)] : -1;
}

// En ion, der går, tages fra kanten (en ion, der glider, kun hvis der ikke er andre)
function forresteIon(sted) {
  let bedst = null, bedstD = Infinity;
  for (const ion of ioner) {
    if (ion.sted !== sted) continue;
    const d = søjle(sted, ion.plads) + (ion.glid ? SØJLER : 0);
    if (d < bedstD || (d === bedstD && Math.random() < 0.5)) { bedst = ion; bedstD = d; }
  }
  return bedst;
}

// Hvor står ionen lige nu? (en ion, der glider, er et sted mellem de to pladser)
function ionPos(ion, ud) {
  const pladser = ion.sted === 'anode' ? anodePladser : katodePladser;
  if (ion.stil) {
    // Et trin i turen har stillet batteriet: ionen glider fra der, hvor den var, til sin nye plads
    const t = Math.min(1, ion.stil.t);
    return ud.lerpVectors(ion.stil.fra, pladser[ion.plads], t * t * (3 - 2 * t));
  }
  if (!ion.glid) return ud.copy(pladser[ion.plads]);
  const t = ion.glid.t;
  const blød = t * t * (3 - 2 * t);
  ud.lerpVectors(pladser[ion.glid.fraPlads], pladser[ion.plads], blød);
  if (!ROLIG) ud.y += Math.sin(t * Math.PI) * 0.3; // en lille bue
  return ud;
}

// En ion på vej gennem elektrolytten: først hen til hullet i skillevæggen, så videre til den nye plads
function rejsePos(ion, ud) {
  const t = ion.t;
  if (t < 0.5) ud.lerpVectors(ion.fra, ion.hul, t * 2);
  else ud.lerpVectors(ion.hul, ion.til, (t - 0.5) * 2);
  ud.y += Math.sin(t * Math.PI * 6) * 0.15;
  return ud;
}
const nuPos = (ion, ud) => (ion.sted === 'rejser' ? rejsePos(ion, ud) : ionPos(ion, ud));

// Skiltet "Kø ved kanten" og stregen ved kanten står, mens køen er stor (s over 0,4), og toner væk bagefter.
// "Plads længere inde" står kun, mens der er mindst to ledige pladser i de bageste søjler.
const tonTil = (m, mål, dt) => m.opacity + (mål - m.opacity) * Math.min(1, dt * 3);
function opdaterKøSkilt(dt) {
  const s = køStyrke();
  // På telefonen står de ikke i turens trin 1 og 2: Ionens eget skilt skal bruge pladsen, og teksten nævner først køen i
  // trin 3 (valgt af orkestratoren 2027-01-02, kan ændres af jer)
  const lille = TELEFON.matches;
  const ikkeNu = lille && (turTrin === 'lampe' || turTrin === 'omvej');
  const vis = s > 0.4 && !død && !ikkeNu;
  const sted = kø > 0 ? 'katode' : 'anode';
  if (vis) {
    køSkilt.position.set(kø > 0 ? 4.7 : -4.6, 4.6, 0.4);
    kantMærke.position.x = kø > 0 ? 4.85 : -4.5; // mellem elektrolytten og den forreste søjle (5,6 og −5,25)
  }
  const o = ikkeNu ? 0 : tonTil(køSkilt.material, vis ? 1 : 0, dt);
  køSkilt.material.opacity = o;
  køSkilt.visible = o > 0.02;
  kantMærke.children[0].material.opacity = o * 0.9;
  kantMærke.children[1].material.opacity = o * 0.12;
  kantMærke.visible = køSkilt.visible;
  let ledige = 0;
  if (vis) ledige = (SØJLER - 1) * RÆKKER - tælSøjler(sted, søjleTal) + søjleTal[0];
  for (const [navn, skilt] of [...Object.entries(pladsSkilte), ...Object.entries(pladsSmå)]) {
    if (ikkeNu || (skilt === pladsSmå[navn]) !== lille) { skilt.visible = false; skilt.material.opacity = 0; continue; }
    const p = tonTil(skilt.material, vis && navn === sted && ledige >= 2 ? 1 : 0, dt);
    skilt.material.opacity = p;
    skilt.visible = p > 0.02;
  }
  if (lille && køSkilt.visible) telefonSkilte();
}

// ---------- Overførsler ----------
// Flytter én lithium-ion fra den ene side til den anden.
// Opladning: elektronerne går fra plus (aluminium) til minus (kobber). Afladning: den anden vej.
function overfør(fraSted, tilSted) {
  const ion = forresteIon(fraSted);
  if (!ion) return false;
  const pladser = tilSted === 'anode' ? anodePladser : katodePladser;
  const tilPlads = forresteLedige(tilSted);
  if (tilPlads < 0) return false;
  const fraPos = ionPos(ion, new THREE.Vector3());
  ion.glid = null;
  ion.stil = null;
  if (følgNæste && fraSted === 'anode') {
    følgIon = ion;
    følgNæste = false;
  }
  ion.sted = 'rejser';
  ion.mål = tilSted;
  ion.tilPlads = tilPlads;
  ion.fra = fraPos;
  ion.til = pladser[tilPlads].clone();
  ion.hul = new THREE.Vector3(0, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 3);
  ion.t = 0;
  ion.hoppet = false;
  // Når ionen går, bliver dens elektron tilbage og hopper ud i metalfolien (og videre ind i ledningen)
  elektronHop(fraPos, fraSted, 'ud');
  return true;
}

// En elektron hopper mellem metalfolien og en plads i elektroden.
// 'ud': fra pladsen ud i folien. 'ind': fra folien ind til pladsen, hvor den møder en Li⁺.
function elektronHop(plads, sted, retning) {
  const folie = new THREE.Vector3(sted === 'anode' ? -10.75 : 10.75, plads.y, plads.z);
  const fra = retning === 'ud' ? plads : folie;
  const til = retning === 'ud' ? folie : plads;
  const vej = til.clone().sub(fra);
  effekter.skyd(fra, vej, 'elektronSvag', vej.length() / HOP_TID, HOP_TID);
}

function vokseNål() {
  // Overskydende lithium sætter sig som metal-nåle på grafitten og vokser mod skillevæggen
  if (!nåle.length) {
    for (let i = 0; i < 3; i++) nåle.push({ y: -3 + i * 2.6 + Math.random(), z: (Math.random() - 0.5) * 2, længde: 0 });
  }
  const nål = nåle[Math.floor(Math.random() * nåle.length)];
  nål.længde += 0.5;
  if (nål.længde >= 5.6 && !død) kortslutning(nål);
}

function kortslutning(nål) {
  død = true;
  tilstand = 'pause';
  const sted = new THREE.Vector3(-0.2, nål.y, nål.z);
  effekter.glimt(sted, 14, new THREE.Color(3.5, 2.4, 1.2), 1.2);
  effekter.bølge(sted, 20, new THREE.Color(3, 1.6, 0.8), 1.4);
  lyd.spaltning();
  lyd.alarm();
  varme = 1;
  for (const r of røg.userData.partikler) {
    r.p.set((Math.random() - 0.5) * 8, nål.y + Math.random() * 2, (Math.random() - 0.5) * 3);
    r.v.set((Math.random() - 0.5) * 0.8, 1.2 + Math.random() * 1.5, (Math.random() - 0.5) * 0.6);
  }
  røg.material.opacity = 0.6;
  visBesked({
    titel: 'Kortslutning!', type: 'advarsel', fast: true, forsinkelse: 1200,
    tekst: 'En lithium-nål stak hul i skillevæggen, så plus og minus rørte hinanden. I et rigtigt batteri giver det så meget varme, at cellen kan svulme op, gå i brand eller eksplodere. Derfor er overladede eller beskadigede LiPo-batterier farlige.',
  });
  løs('b-overlad');
  opdaterPanel();
}

// ---------- Hvert billede ----------
function opdater(dt) {
  if (bord && !bord.klar()) return; // (bordet hentes, så intet sker uset)
  dt *= tidsFaktor;
  skilteStørrelse();
  for (const ion of ioner) if (ion.stil && (ion.stil.t += dt / STIL_TID) >= 1) ion.stil = null;
  // Trin 4: Tiden står stille, så længe man gætter (klodsen sætter fasen lige efter trinets start, så det første billede
  // ser allerede 'gæt'). Et gæt eller et tryk på "Sluk" sætter den i gang
  if (frys && forløbFase() !== 'gæt') frys = false;
  // Mens ionerne flytter sig (der løber strøm), står højre panel tonet ned, og belønningerne venter (stilguiden B19).
  // Ikke i turen (panelerne er væk). Kun et skift gør noget i paneler.js
  øvelse('batteri', !turTrin && strøm > 0.04);
  // Trin 3 under Så: Tiden står også stille, så køen står fremme, mens man læser (på Hurtig ville beskyttelsen ellers
  // slukke lampen efter ca. 6 s, midt i forklaringen)
  if (frys || (turTrin === 'haardt' && forløbFase() === 'så')) {
    opdaterKøSkilt(dt);
    tegn(0);
    return;
  }
  tid += dt;
  const a = andel();
  // Hvor ofte flyttes en ion? Det følger strømmen: én ion pr. elektron, der løber gennem ledningen.
  const pr = beregnStrøm(a).ampere * IONER_PR_AMPERE;
  timer += dt * pr;
  let flyttet = 0;
  while (timer >= 1) {
    timer -= 1;
    if (tilstand === 'oplad') {
      if (!overfør('katode', 'anode') && snyd && a >= 1) vokseNål();
    } else if (tilstand === 'aflad') {
      if (overfør('anode', 'katode')) afladet++;
    }
    flyttet++;
  }
  strøm += (pr - strøm) * Math.min(1, dt * 2);
  // Køen ved kornene bygges op og går væk langsomt (følger dt, så den står stille, når skærmen er stoppet)
  kø += (MODSTAND_LANGSOM * strømMedFortegn() - kø) * Math.min(1, dt / KØ_TID);
  grafTid += dt;
  while (grafTid >= GRAF_SKRIDT) {
    grafTid -= GRAF_SKRIDT;
    graf.push([spændingVed(andel()), klemSpænding()]);
    if (graf.length > GRAF_PUNKTER) graf.shift();
  }
  diffunder('anode');
  diffunder('katode');
  opdaterKøSkilt(dt);
  // Opgaven "Se spændingen komme igen": først mindst 5 s afladning på mindst 1 A, så Sluk, til køen er under det halve.
  // Ikke når beskyttelsen har slukket ved 0 % (så kan spændingen ikke komme igen), og opladning starter forfra.
  if (tilstand === 'aflad' && strømMedFortegn() >= 1) {
    sagTid += dt;
    if (sagTid >= 5) sagTop = Math.max(sagTop, kø);
  } else {
    sagTid = 0;
    if (tilstand === 'oplad') sagTop = 0;
  }
  if (tilstand === 'pause' && sagTop > 0 && andel() > 0 && kø < sagTop / 2) {
    sagTop = 0;
    løs('b-sag');
  }

  // Varme: hurtig strøm giver varme, og batteriet køler langsomt af
  // (regnet i ampere, så varmen er den samme som før IONER_PR_AMPERE blev 0,8: 0,0115 · I² svarer til 0,008 · (1,2 · I)²)
  const ampere = strøm / IONER_PR_AMPERE;
  if (!død) varme = Math.max(0, Math.min(1, varme + (ampere * ampere * 0.0115 - 0.03 * varme) * dt * 4));
  if (tilstand === 'oplad' && hastighed >= 2 && varme > 0.45) løs('b-hurtig');

  // Opgaver og automatiske stop
  if (tilstand === 'oplad' && !snyd && a >= 1 && !ioner.some((i) => i.sted === 'rejser')) {
    løs('b-fuld');
  }
  if (tilstand === 'aflad' && afladet >= 6) løs('b-lampe');
  // SF3: Beskyttelsen ser på spændingen, mens batteriet arbejder (ikke på hvor meget der er tilbage). Med stor strøm
  // når den 3,0 V, lidt før batteriet er tomt, og efter en hvil kan det give lidt mere med lille strøm.
  if (tilstand === 'aflad' && spændingUdenGrænse() <= 3.0) {
    løs('b-tom');
    if (turTrin === 'hvil') hvilTop = kø; // (så trinet også bliver færdigt, hvis beskyttelsen slukker lampen)
    tilstand = 'pause';
    visBesked({ titel: 'Beskyttelsen slår fra ved 3,0 V', tekst: 'Spændingen nåede 3,0 V, så beskyttelsen afbryder, før cellen tager skade.', varighed: 7000 });
  }

  // Ioner på vej gennem elektrolytten (via et hul i skillevæggen)
  for (const ion of ioner) {
    if (ion.sted !== 'rejser') continue;
    ion.t += dt / REJSETID;
    // Lige før ionen lander, hopper en elektron ind fra metalfolien, så de mødes på pladsen
    if (!ion.hoppet && ion.t >= 1 - HOP_TID / REJSETID) {
      ion.hoppet = true;
      elektronHop(ion.til, ion.mål, 'ind');
    }
    if (ion.t >= 1) {
      ion.sted = ion.mål;
      ion.plads = ion.tilPlads;
      if (ion.sted === 'katode') landetITrin++;
      effekter.glimt(ion.til, 1.5, new THREE.Color(1.5, 1.6, 3.2), 0.5);
      if (demo && ++demo.landet >= 2) slutDemo();
    }
  }

  // Ioner, der glider langs deres række inde i elektroden
  for (const ion of ioner) {
    if (!ion.glid || ion.sted === 'rejser') continue;
    ion.glid.t += dt / GLID_TID;
    if (ion.glid.t >= 1) {
      ion.glid = null;
      effekter.glimt((ion.sted === 'anode' ? anodePladser : katodePladser)[ion.plads], 0.9, GLID_GLIMT, 0.4);
    }
  }

  // Elektron-kæden: hele rækken flytter sig sammen. Der kommer lige så mange elektroner
  // ud af ledningen i den ene ende, som der går ind i den anden, og én pr. ion, der flytter sig.
  if (tilstand === 'oplad') kædeRetning = -1;
  else if (tilstand === 'aflad') kædeRetning = 1;
  kædeVej += kædeRetning * strøm * kædeAfstand * dt;

  tegn(dt);
  effekter.opdater(dt);
  if (flyttet || Math.floor(tid * 4) !== Math.floor((tid - dt) * 4)) opdaterPanel();
}

function tegn(dt) {
  // Lithium-ioner
  const køSide = modtager();
  const køS = køStyrke();
  ioner.forEach((ion, i) => {
    let lys = 1;
    if (ion.sted === 'rejser') {
      rejsePos(ion, hjælpV);
    } else {
      ionPos(ion, hjælpV);
      // Ionerne i køen (kanten af den elektrode, de skal ind i) ryster lidt mere: der er trængsel
      const iKø = ion.sted === køSide && søjle(ion.sted, ion.plads) === 0;
      hjælpV.y += Math.sin(tid * (iKø ? 5 : 2) + i) * (iKø ? 0.05 + 0.07 * køS : 0.05);
      lys = iKø ? 1 + 1.2 * køS : 1;
    }
    if (ion === følgIon) følgPos.copy(hjælpV);
    liMesh.setColorAt(i, hjælpF.setScalar(lys));
    liMesh.setMatrixAt(i, hjælpM.makeTranslation(hjælpV.x, hjælpV.y, hjælpV.z));
  });
  liMesh.instanceMatrix.needsUpdate = true;
  liMesh.instanceColor.needsUpdate = true;

  // Den gule ring i turen: om afbryderen, til lampen er tændt (trin 1), og om ionen, man følger (trin 2)
  let ringPå = null, ringR = 1;
  if (turTrin === 'lampe' && tilstand !== 'aflad') { const [x, y, r] = sted().ring; ringPå = tP.set(x, y, 0); ringR = r; }
  else if (turTrin === 'omvej' && følgIon) { ringPå = følgPos; ringR = 0.62; }
  ring.visible = Boolean(ringPå);
  if (ringPå) {
    ring.position.copy(ringPå);
    ring.quaternion.copy(verden.kamera.quaternion);
    ring.scale.setScalar(ringR * (ROLIG ? 1 : 1 + 0.07 * Math.sin(tid * 4)));
  }

  // Elektron-kæden i ledningen (de, der står i hullet ved en slukket afbryder, skjules)
  const pos = elektronPunkter.geometry.attributes.position.array;
  const forskud = ((kædeVej % kædeAfstand) + kædeAfstand) % kædeAfstand;
  for (let i = 0; i < kædeAntal; i++) {
    ledning.getPointAt(Math.min(1, (i * kædeAfstand + forskud) / kædeLængde), hjælpV);
    if (pynt) pynt.elektron(hjælpV, afbryder.visible);
    else if (afbryder.visible && Math.abs(hjælpV.x) < 1.4 && hjælpV.y > 8.5) hjælpV.set(0, -9999, 0);
    pos[i * 3] = hjælpV.x; pos[i * 3 + 1] = hjælpV.y; pos[i * 3 + 2] = hjælpV.z;
  }
  elektronPunkter.geometry.attributes.position.needsUpdate = true;
  // Svagere, når de står stille, og klarere, når der løber strøm
  const aktivitet = Math.min(1, strøm / IONER_PR_AMPERE);
  elektronPunkter.material.color.copy(FARVER.elektron).multiplyScalar(0.3 + 0.18 * aktivitet);

  // Lampen lyser, når elektronerne løber gennem den
  const lys = tilstand === 'aflad' ? Math.min(1, strøm / IONER_PR_AMPERE / 1.25) : 0; // fuldt lys fra 1,25 A
  lampe.visible = lampeSes();
  lampe.material.emissiveIntensity = 0.2 + 2.5 * lys;
  lampeLys.material.opacity = lys * 0.6;
  pynt?.opdater(dt, { lukket: !afbryder.visible, lader: lader.visible, lys, død });

  // Lithium-nåle
  let n = 0;
  for (const nål of nåle) {
    const skridt = Math.floor(nål.længde / 0.3);
    for (let k = 0; k < skridt && n < 200; k++) {
      nålMesh.setMatrixAt(n++, hjælpM.makeTranslation(-4.3 + k * 0.3, nål.y + Math.sin(k * 1.7) * 0.12, nål.z + Math.cos(k * 1.3) * 0.1));
    }
  }
  nålMesh.count = n;
  nålMesh.instanceMatrix.needsUpdate = true;

  // Røg efter kortslutning
  if (røg.material.opacity > 0) {
    const rp = røg.geometry.attributes.position.array;
    røg.userData.partikler.forEach((r, i) => {
      r.p.addScaledVector(r.v, dt);
      rp[i * 3] = r.p.x; rp[i * 3 + 1] = r.p.y; rp[i * 3 + 2] = r.p.z;
    });
    røg.geometry.attributes.position.needsUpdate = true;
    røg.material.opacity = Math.max(0, røg.material.opacity - dt * 0.05);
  }
  if (død) rod.getObjectByName('kobber').material.color.setHex(0x5a3a2a);
}

// ---------- Turen "Hvor kommer strømmen fra?" ----------
// Teksterne står i js/data/forloeb/batteri.js og planen i docs/plan-batteri-tur.md (afsnit 3). Hvert trin stiller batteriet
// (lampen tømmer det), og ionerne glider på plads på ca. 0,5 s. Trin 1 og 2 ser hele batteriet, trin 3 og 4 køen.
function startTur() {
  if (!aktiv) return;
  lukHvorfor();
  $('hjælpBatteri').classList.add('skjult');
  startForløb(BATTERI_1, DEL);
  flytGraf(true); // (efter startForløb, for en tur, der allerede kørte, flytter grafen tilbage i sin slut)
}

// Grafen er trinets vis i trin 3 og 4 (B12). Den skal være et barn af skærmen, så den kan stå i kolonnen over linjen på
// telefon på langs (.fl-vis) og øverst i scenen på tablet og pc (style.css). Efter turen står den i "Næste skridt" igen.
function flytGraf(iTur) {
  const g = $('batteriGraf');
  if (iTur) $('batteriVindue').after(g);
  else $('batteriVisMig').before(g);
  grafVist = null; // (klassen væk sættes igen)
  opdaterGraf();
}

function tændLampe(fart) {
  if (død) return;
  frys = false;
  tilstand = 'aflad';
  hastighed = fart;
  lyd.klik();
  opdaterPanel();
}

function slukLampe() {
  frys = false;
  if (tilstand === 'aflad') hvilTop = kø;
  tilstand = 'pause';
  lyd.klik();
  opdaterPanel();
}

// Trin 2: Lampen tænder i slowmotion, og den første ion, der går, får den gule ring (den går med det samme, så ringen og
// skiltene er der, når linjen tegnes)
function følgEnIon() {
  if (død) return;
  frys = false;
  tilstand = 'aflad';
  hastighed = 1;
  tidsFaktor = 0.3;
  timer = 0;
  følgNæste = true;
  følgIon = null;
  if (overfør('anode', 'katode')) afladet++;
  følgNæste = false;
  lyd.klik();
  opdaterPanel();
}

// Pladserne til n ioner i en elektrode: så mange i hver søjle, som køen siger (ønskeligt), og tilfældige rækker
function pladsOrden(sted, n) {
  ønskeligt(sted, n, ønsket);
  const antal = ønsket.map(Math.floor);
  let rest = n - antal.reduce((a, b) => a + b, 0);
  const brøk = [0, 1, 2, 3].sort((a, b) => (ønsket[b] - antal[b]) - (ønsket[a] - antal[a]));
  for (const d of brøk) if (rest > 0 && antal[d] < RÆKKER) { antal[d]++; rest--; }
  const ud = [];
  for (let d = 0; d < SØJLER; d++) {
    const her = [];
    for (let p = 0; p < ANTAL_LI; p++) if (søjle(sted, p) === d) her.push(p);
    her.sort(() => Math.random() - 0.5);
    ud.push(...her.slice(0, antal[d]));
  }
  return ud;
}

// Stiller batteriet til et trin: andelen i grafitten, lampen (til og fart), køen og grafens historie. Ionerne glider på
// plads fra der, hvor de er (helst de samme i grafitten, så færrest flytter sig). Intet tæller som en opgave her.
function stilBatteri(mål, { til = 'pause', fart = 1, køNu = 0, historie = null } = {}) {
  demo = null;
  tidsFaktor = 1;
  følgIon = null;
  følgNæste = false;
  skiltIon = null;
  landetITrin = 0;
  hvilTop = 0;
  frys = false;
  if (død || nåle.length) {
    død = false;
    nåle = [];
    rod.getObjectByName('kobber').material.color.setHex(0xc8743a);
    røg.material.opacity = 0;
  }
  varme = 0;
  sagTid = 0;
  sagTop = 0;
  timer = 0;
  tilstand = til;
  hastighed = fart;
  kø = køNu;
  strøm = til === 'aflad' ? fart * IONER_PR_AMPERE : 0;
  const n = Math.round(mål * ANTAL_LI);
  const rang = (ion) => (ion.sted === 'anode' ? 0 : ion.sted === 'rejser' ? (ion.mål === 'anode' ? 1 : 2) : 3);
  const orden = [...ioner].sort((a, b) => rang(a) - rang(b));
  const fra = new Map(orden.map((ion) => [ion, nuPos(ion, new THREE.Vector3())]));
  for (const [sted, hvem] of [['anode', orden.slice(0, n)], ['katode', orden.slice(n)]]) {
    const pladser = pladsOrden(sted, hvem.length);
    hvem.forEach((ion, i) => {
      ion.sted = sted;
      ion.plads = pladser[i];
      ion.glid = null;
      const p = fra.get(ion);
      const til = (sted === 'anode' ? anodePladser : katodePladser)[ion.plads];
      ion.stil = !ROLIG && p.distanceToSquared(til) > 1e-4 ? { fra: p, t: 0 } : null;
    });
  }
  graf = historie ?? Array.from({ length: GRAF_PUNKTER }, () => { const v = spændingVed(n / ANTAL_LI); return [v, v]; });
  grafTid = 0;
  opdaterPanel();
}

// Trin 4 er ens for alle (planen afsnit 3): Lampen har lyst på Hurtig i 6 s fra 90 % og står nu ved 50 % med køen fremme.
// Grafen får de sidste 20 s regnet med de samme tal som spillet (køen bygges op med KØ_TID). Fra 50 % er der ca. 6 s til
// beskyttelsen, efter man har gættet.
function stilEfterHårdt() {
  const fart = 2, sek = 6, mål = 0.5;
  const pr = (fart * IONER_PR_AMPERE) / ANTAL_LI; // andel pr. sekund
  const før = mål + pr * sek;
  const n = sek / GRAF_SKRIDT;
  const køVed = (t) => MODSTAND_LANGSOM * fart * (1 - Math.exp(-t / KØ_TID));
  const historie = [];
  for (let i = 0; i < GRAF_PUNKTER; i++) {
    const t = (i - (GRAF_PUNKTER - n) + 1) * GRAF_SKRIDT;
    if (t <= 0) { const v = spændingVed(før); historie.push([v, v]); continue; }
    const v = spændingVed(før - pr * t);
    historie.push([v, Math.max(3.0, v - MODSTAND_STRAKS * fart - køVed(t))]);
  }
  stilBatteri(mål, { til: 'aflad', fart, køNu: køVed(sek), historie });
  sagTop = kø; // turen tæller for opgaven "Se spændingen komme igen" (valg 2), når køen er under det halve
}

// Et kort tryk i scenen i turen: på afbryderen tænder lampen (trin 1), og på lampen slukker den (trin 4). Målene er
// runde og store (stilguiden B5)
const STED = { ring: [0, 9.25, 2.1], tænd: [0, 9.25, 2.4], sluk: [0, 9.6, 2] }; // x, y og radius: ringen i trin 1 og trykkene
const sted = () => pynt?.sted ?? STED; // (på bordet fra Blender sidder de et andet sted)
function rammer(x, y, [px, py, radius]) {
  const r = verden.renderer.domElement.getBoundingClientRect();
  stråle.setFromCamera({ x: ((x - r.left) / r.width) * 2 - 1, y: -((y - r.top) / r.height) * 2 + 1 }, verden.kamera);
  return stråle.ray.distanceToPoint(tP.set(px, py, 0)) < radius;
}
function lavTryk() {
  const lærred = verden.renderer.domElement;
  let ned = null;
  lærred.addEventListener('pointerdown', (h) => { ned = aktiv && turTrin ? { id: h.pointerId, x: h.clientX, y: h.clientY, t: performance.now() } : null; });
  lærred.addEventListener('pointerup', (h) => {
    if (!ned || h.pointerId !== ned.id) return;
    const kort = performance.now() - ned.t < 600 && Math.hypot(h.clientX - ned.x, h.clientY - ned.y) < 12;
    ned = null;
    if (!kort || !aktiv) return;
    if (turTrin === 'lampe' && tilstand !== 'aflad' && rammer(h.clientX, h.clientY, sted().tænd)) {
      forløbRørt();
      tændLampe(1);
      tegnForløb();
    } else if (turTrin === 'hvil' && tilstand === 'aflad' && rammer(h.clientX, h.clientY, sted().sluk)) {
      forløbRørt();
      slukLampe();
      tegnForløb();
    }
  });
}

// Kameraet (F3, stilguiden B15): hele batteriet i trin 1 og 2 og "Det så du", og køen i trin 3 og 4: metaloxidet og
// elektrolytten foran det, fra skiltet "Metaloxid +" forneden til "Kø ved kanten" foroven, men kun så tæt, at en ion
// bliver ca. ION_PX (et loft som ORD_PX i js/liv-ordene.js), så tablet og pc ikke zoomer unødigt. Ionens diameter er 0,68.
// Midten ligger lidt under 0, fordi kameraet ser lidt oppefra (forkanten forneden kommer længere ned i billedet).
const FOKUS_HELE = { mål: [0, 2.5, 0], kasse: [13.2, 10.8] };
const ION_PX = 20;

// Hele batteriet så stort som muligt (6. december 2026, fund 5 i docs/plan-batteri-tur.md afsnit 1b: på tablet på langs
// var det kun ca. 400 × 220 px). Før passede en fast kasse (13,2 × 10,8) i hullet med god margen. Nu regnes det ud med
// kameraets egen projektion: kassen, ledningen og skiltene (i den størrelse, de får ved den afstand) skal stå inden for
// hullet med HUL_MARGEN px til kanten, og målet flyttes, så det hele står midt i pladsen. Hullet er #batteriHul (et tomt
// felt over hele scenen), og CSS-variablerne --kort-b og --kort-h på det siger, hvor stort "Næste skridt" med grafen er.
// Retningen er kameraets, som den er nu. Giver { mål, kasse } til fokusPå og passerTilBoks (kassen er regnet, så
// passerTilBoks giver lige præcis den afstand).
const HUL_MARGEN = 10;
const HUL_SIDE = 28; // (i siderne står fanerne ‹ og ›, 22 px brede)
const pasPunkt = new THREE.Vector3();
const pasRetning = new THREE.Vector3();
const pasHøjre = new THREE.Vector3();
const pasOp = new THREE.Vector3();
let pasKamera = null;
const PAS_HJØRNER = [];
for (const x of [-11.3, 11.3]) for (const y of [-5.2, 5.2]) for (const z of [-2.6, 2.6]) PAS_HJØRNER.push([x, y, z]);
PAS_HJØRNER.push([-11.2, 9.2, 0], [11.2, 9.2, 0]); // ledningens hjørner (røret er 0,2 tykt)
function pasBatteri() {
  const k = verden.kamera;
  const hul = verden.hul;
  if (!k || !hul?.width) return FOKUS_HELE;
  pasKamera ??= k.clone();
  pasKamera.copy(k);
  const lær = verden.renderer.domElement.getBoundingClientRect();
  pasRetning.subVectors(k.position, verden.styring.target);
  if (pasRetning.lengthSq() < 1e-6) pasRetning.set(0.38, 0.32, 1);
  pasRetning.normalize();
  const skærm = (v) => {
    pasPunkt.copy(v).project(pasKamera);
    return [lær.left + ((pasPunkt.x + 1) / 2) * lær.width, lær.top + ((1 - pasPunkt.y) / 2) * lær.height];
  };
  // Kassen om alt på skærmen, når kameraet står i afstanden d fra målet
  const kasse = (d, mål) => {
    pasKamera.position.copy(mål).addScaledVector(pasRetning, d);
    pasKamera.lookAt(mål);
    pasKamera.updateMatrixWorld();
    pasHøjre.set(1, 0, 0).applyQuaternion(pasKamera.quaternion);
    pasOp.set(0, 1, 0).applyQuaternion(pasKamera.quaternion);
    const [, a] = skærm(mål);
    const [, b] = skærm(pasPunkt.copy(mål).add(pasOp));
    const pr = Math.abs(a - b);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, top = Infinity;
    const med = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
    PAS_HJØRNER.forEach((h, i) => {
      const [x, y] = skærm(pasPunkt.fromArray(h));
      med(x, y);
      if (i < 8) top = Math.min(top, y); // kassens øverste hjørne (de 8 første er kassen)
    });
    for (const s of alleSkilte) {
      if (s === køSkilt || s === pladsSkilte.katode || s === pladsSkilte.anode) continue; // (de står inden for kassen)
      const [sx0, sy0] = s.userData.grund;
      const f = faktor(sy0, pr);
      const [cx, cy] = skærm(skiltSted(s, f, pasPunkt));
      const hb = (s.userData.tekstBredde ?? sx0) * f * pr / 2;
      const hh = (sy0 * f * pr) / 2 * 0.7; // (teksten fylder ca. 70 % af lærredets højde)
      med(cx - hb, cy - hh);
      med(cx + hb, cy + hh);
    }
    return { x0, x1, y0, y1, pr, a: top - y0 };
  };
  // "Næste skridt" (med grafen) er --kort-b bredt og --kort-h højt (med margen). Batteriet står enten under kortet (kun
  // kassen skal være under det, ledningen og skiltet over den må stå ved siden af) eller til højre for det. Det, der
  // giver det største batteri, vælges. Er kortet lige så bredt som scenen (telefon på højkant, --kort-bredt), skal det
  // hele være under det, så pæren ikke ligger bag kortet
  const stil = getComputedStyle($('batteriHul'));
  const kortB = parseFloat(stil.getPropertyValue('--kort-b')) || 0;
  const kortH = parseFloat(stil.getPropertyValue('--kort-h')) || 0;
  const bredt = stil.getPropertyValue('--kort-bredt').trim() === '1';
  const bund = hul.top + hul.height - HUL_MARGEN;
  const højre = hul.left + hul.width - HUL_SIDE;
  const pas = (venstre, forbehold) => {
    const mål = new THREE.Vector3(...FOKUS_HELE.mål);
    // Det øverste, det hele må starte: margenen, eller så højt, at kassens top lige kommer under forbeholdet
    const øverst = (r) => Math.max(hul.top + HUL_MARGEN, hul.top + forbehold - (bredt ? 0 : r.a));
    let d = 40;
    for (let gang = 0; gang < 3; gang++) {
      // Den mindste afstand, hvor det hele kan være der (halvering mellem 8 og 300)
      let lav = 8, høj = 300;
      for (let i = 0; i < 24; i++) {
        const m = (lav + høj) / 2;
        const r = kasse(m, mål);
        if (r.x1 - r.x0 <= højre - venstre && r.y1 - r.y0 <= bund - øverst(r)) høj = m; else lav = m;
      }
      d = høj;
      // Flyt målet, så det hele står midt i den plads, det har
      const r = kasse(d, mål);
      const dx = (r.x0 + r.x1) / 2 - (venstre + højre) / 2;
      const dy = (r.y0 + r.y1) / 2 - (øverst(r) + bund) / 2;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) break;
      mål.addScaledVector(pasHøjre, dx / r.pr).addScaledVector(pasOp, -dy / r.pr);
    }
    return { d, mål };
  };
  const under = pas(hul.left + HUL_SIDE, kortH);
  const ved = kortB ? pas(hul.left + kortB, 0) : under;
  const { d, mål } = ved.d < under.d ? ved : under;
  // passerTilBoks regner med synsvinklen før centrerVindue (tan(fov/2) · H / den fulde højde)
  const t = Math.tan(THREE.MathUtils.degToRad(k.fov / 2)) * (k.view?.enabled ? innerHeight / k.view.fullHeight : 1);
  return { mål: mål.toArray(), kasse: [(d / 1.06) * t * (hul.width / innerHeight), 0.01] };
}
// Hullet skifter størrelse (en drejet tablet, et panel foldet væk): Batteriet passes igen, blødt. I turen ser kameraet på
// trinets fokus igen: Linjen vokser op over scenen, når Så kommer, og dækkede "Metaloxid +" (trin 1 og 2 på pc)
const hulStørrelse = new ResizeObserver(() => requestAnimationFrame(() => {
  if (!aktiv) return;
  centrerVindue();
  if ($('batteri').classList.contains('i-forløb')) { forløbFokus(true); return; }
  fokusPå({ ...pasBatteri(), blødt: true });
}));

function fokusKø() {
  const pr = ION_PX / 0.68; // px pr. enhed ved loftet
  const b = Math.min(FOKUS_HELE.kasse[0], Math.max(6.5, verden.hul.width / (2 * pr)));
  const h = Math.min(FOKUS_HELE.kasse[1], Math.max(6, verden.hul.height / (2 * pr)));
  return { mål: [Math.min(5.5, FOKUS_HELE.kasse[0] - b), -0.6, 0], kasse: [b, h] };
}

// Skiltene (B9, B14, B18): trin 1 en ion på vej og ledningen, trin 2 ionen med ringen og ledningen med retningen (det er
// ikke den samme elektron hele vejen, så skiltet står fast), trin 4 midt i metaloxidet. "Kø ved kanten" står i scenen
// (køSkilt fra PR 1).
function vedIonPåVej(v) {
  if (!skiltIon) skiltIon = ioner.find((x) => x.sted === 'rejser' && x.mål === 'katode') ?? null;
  if (!skiltIon) return v.set(2, 2, 0);
  nuPos(skiltIon, v);
  v.y += 0.45;
  return v;
}
const vedLedningen = (v) => v.set(-6.5, 9.2, 0);

const DEL = {
  trin: {
    lampe: {
      start: () => { turTrin = 'lampe'; stilBatteri(22 / ANTAL_LI); },
      knapper: [{ id: 'tænd', tekst: 'Tænd lampen', gør: () => tændLampe(1), aktiv: () => tilstand !== 'aflad' }],
      færdig: () => landetITrin >= 2,
      visMig: () => tændLampe(1),
      skilte: [{ tekst: 'Li⁺: lithium-ion', punkt: vedIonPåVej }, { tekst: 'e⁻: elektroner', punkt: vedLedningen }],
    },
    omvej: {
      start: () => { turTrin = 'omvej'; stilBatteri(22 / ANTAL_LI); },
      knapper: [{ id: 'følg', tekst: 'Følg én ion', gør: følgEnIon, aktiv: () => !følgIon || følgIon.sted !== 'rejser' }],
      færdig: () => Boolean(følgIon && følgIon.sted === 'katode'),
      visMig: følgEnIon,
      // Først når man følger en ion (ellers ville skiltene sige svaret, mens man gætter)
      skilte: () => (følgIon ? [
        { tekst: 'Li⁺: den korte vej', punkt: (v) => v.copy(følgPos).setY(følgPos.y + 0.55), når: 'altid' },
        { tekst: 'e⁻: den lange vej →', punkt: vedLedningen, når: 'altid' },
      ] : []),
    },
    haardt: {
      start: () => { turTrin = 'haardt'; stilBatteri(18 / ANTAL_LI); },
      knapper: [{ id: 'hurtig', tekst: 'Tænd på Hurtig', gør: () => tændLampe(2), aktiv: () => !(tilstand === 'aflad' && hastighed === 2) }],
      // Efter ca. 4 s på Hurtig er køen over 60 % af den fulde (KØ_TID 4 s: 1 − e^(−3,7/4) ≈ 0,6)
      færdig: () => tilstand === 'aflad' && hastighed === 2 && køStyrke() > 0.6,
      visMig: () => tændLampe(2),
      vis: ['#batteriGraf'],
    },
    hvil: {
      start: () => { turTrin = 'hvil'; stilEfterHårdt(); frys = true; },
      knapper: [{ id: 'sluk', tekst: 'Sluk', gør: slukLampe, aktiv: () => tilstand === 'aflad' }],
      // Når køen er under 30 % af det, den var (ca. 5 s med KØ_TID 4 s)
      færdig: () => tilstand === 'pause' && hvilTop > 0 && kø < hvilTop * 0.3,
      visMig: slukLampe,
      vis: ['#batteriGraf'],
      skilte: [{ tekst: 'Ionerne breder sig ind', punkt: (v) => v.set(8, 0.6, 0) }],
    },
  },
  fokus: (navn) => (navn === 'kø' ? fokusKø() : navn === 'hele' ? pasBatteri() : null),
  layout: () => fokusPå({ ...pasBatteri(), blødt: true }),
  veje: [
    { tekst: 'Leg frit', primær: true, her: true },
    { tekst: 'Hvorfor falder spændingen?', hvorfor: 'batterisag' },
    // Som linket "Byg natrium i værkstedet" i js/data/kategorier.js (Værkstedet hentes først, 10a)
    { tekst: 'Byg lithium i Værkstedet', gør: () => hentSkærm('vaerksted').then((v) => { v.åbnGrundstof(3); location.hash = '#vaerksted'; }) },
  ],
  slut: () => {
    turTrin = null;
    frys = false;
    følgIon = null;
    følgNæste = false;
    skiltIon = null;
    if (!demo) tidsFaktor = 1;
    ring.visible = false;
    flytGraf(false);
    opdaterPanel();
  },
};

// Kun til automatiske tests
export function testAdgang() {
  return {
    kør: (sek) => { for (let t = 0; t < sek; t += 0.05) opdater(0.05); return { andel: andel(), varme, død }; },
    info: () => ({
      andel: andel(), ampere: strøm / IONER_PR_AMPERE, cv: beregnStrøm(andel()).cv, spænding: klemSpænding(), kædeVej,
      hvile: spændingVed(andel()), kø, tæthed: køStyrke(), sag: sagTop, tilstand, uden: spændingUdenGrænse(),
      søjler: { anode: [...(tælSøjler('anode', antalHer), antalHer)], katode: [...(tælSøjler('katode', antalHer), antalHer)] },
      skilt: køSkilt.visible, kantStreg: kantMærke.visible, plads: [pladsSkilte, pladsSmå].some((p) => p.katode.visible || p.anode.visible), glider: ioner.filter((x) => x.glid).length,
      graf: graf.length, grafVist,
      lader: lader.visible, lampe: lampe.visible, afbryder: afbryder.visible,
    }),
    tilstand: (t) => { tilstand = t; },
    blender: () => (bord ? { klar: bord.klar(), på: Boolean(pynt), synlig: rod.visible, ...pynt?.tilstand() } : null), // null med ?batteri=gammel
    // Højre panel (Mindre på skærmen, PR 3): titlen, sætningen, og om panelet er tonet ned under en øvelse
    panel: () => ({ titel: $('batteriFase').textContent, tekst: $('batteriTekst').textContent, tonet: $('batteri').classList.contains('højre-tonet') }),
    mission: () => $('batteriMissionTekst').textContent,
    gitter: () => rod.children.filter((o) => o.isInstancedMesh || o.isGroup).map((o) => (o.isGroup ? o.userData.antal ?? 0 : o.count)).filter((n) => n > 50),
    demo: () => Boolean(demo),
    hastighed: (h) => { hastighed = h; },
    farveflader: () => rod.children.filter((o) => o.material?.vertexColors && !o.name).length, // tonen fra SF2 er væk (0). Modellens dele fra Blender har navne
    snyd: (s) => { snyd = s; },
    // Turen "Hvor kommer strømmen fra?"
    forløb: forløbTest(),
    startTur: () => startTur(),
    tur: () => ({
      trin: turTrin, frys, følg: følgIon ? følgIon.sted : null, landet: landetITrin, hvilTop, ring: ring.visible,
      grafHer: $('batteriGraf').parentElement.id, grafTekst: $('batteriGrafFald').textContent, lampeLys: lampeLys.material.opacity,
      stiller: ioner.filter((x) => x.stil).length,
    }),
    // Batteriets plads på skærmen (6. december 2026): kassen (22,6 × 10,4 × 5,2) og ledningen (op til y = 9) i px,
    // skiltenes skrifthøjde i px, og hvor meget af kassen og ledningen "Næste skridt" dækker (andel af firkantens areal)
    plads: () => {
      const k = verden.kamera;
      const lær = verden.renderer.domElement.getBoundingClientRect();
      const p = new THREE.Vector3();
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity, yLedning = Infinity;
      for (const x of [-11.3, 11.3]) for (const y of [-5.2, 5.2, 9.2]) for (const z of [-2.6, 2.6]) {
        p.set(x, y, z).project(k);
        const sx = lær.left + ((p.x + 1) / 2) * lær.width;
        const sy = lær.top + ((1 - p.y) / 2) * lær.height;
        if (y === 9.2) { yLedning = Math.min(yLedning, sy); continue; }
        x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy);
      }
      const hul = verden.hul;
      const m = $('batteriMission');
      const mr = m && m.offsetParent ? m.getBoundingClientRect() : null;
      const dækker = (r, a) => {
        if (!r) return 0;
        const b = Math.max(0, Math.min(r.right, a[2]) - Math.max(r.left, a[0]));
        const h = Math.max(0, Math.min(r.bottom, a[3]) - Math.max(r.top, a[1]));
        return (b * h) / ((a[2] - a[0]) * (a[3] - a[1]));
      };
      const kasse = [x0, y0, x1, y1];
      const skrift = alleSkilte.filter((s) => s.visible && s.material.opacity > 0.5).map((s) => (s.scale.y / 1.2) * 1.2 * pxPrEnhed() * SKRIFT_ANDEL);
      return {
        kasse: kasse.map(Math.round), bredde: Math.round(x1 - x0), højde: Math.round(y1 - y0), ledningTop: Math.round(yLedning),
        hul: [hul.left, hul.top, hul.left + hul.width, hul.top + hul.height].map(Math.round),
        skrift: Math.round(Math.min(...skrift) * 10) / 10, faktor: Math.round(skiltFaktor * 100) / 100,
        missionDækker: Math.round(dækker(mr, kasse) * 100) / 100,
        missionDækkerAlt: Math.round(dækker(mr, [x0, Math.min(y0, yLedning), x1, y1]) * 100) / 100,
        mission: mr ? [mr.left, mr.top, mr.right, mr.bottom].map(Math.round) : null,
      };
    },
    // Skiltene om køen, der kan ses nu: { tekst, kasse: [x0, y0, x1, y1] i px (teksten, ikke lærredet), skrift i px }
    køSkilte: () => {
      const k = verden.kamera;
      const lær = verden.renderer.domElement.getBoundingClientRect();
      const px = (v) => { v.project(k); return [lær.left + ((v.x + 1) / 2) * lær.width, lær.top + ((1 - v.y) / 2) * lær.height]; };
      const op = new THREE.Vector3(0, 1, 0).applyQuaternion(k.quaternion);
      return [['kø', køSkilt, 1], ...Object.values(pladsSkilte).map((s) => ['plads', s, 1]), ...Object.values(pladsSmå).map((s) => ['plads', s, 2])].filter(([, s]) => s.visible && s.material.opacity > 0.3).map(([tekst, s, linjer]) => {
        const [x, y] = px(s.position.clone());
        const pr = Math.abs(y - px(s.position.clone().add(op))[1]);
        const b = (s.userData.tekstBredde * (s.scale.x / s.userData.grund[0]) * pr) / 2;
        const skrift = (s.scale.y * pr * 30) / (64 + (linjer - 1) * LINJE);
        const h = (skrift * (1.3 + ((linjer - 1) * LINJE) / 30)) / 2;
        return { tekst, kasse: [x - b, y - h, x + b, y + h].map(Math.round), skrift: Math.round(skrift * 10) / 10 };
      });
    },
    // Hvor mange px er en ion i metaloxidets kant på skærmen nu (diameteren 0,68)?
    ionPx: () => {
      const k = verden.kamera;
      const op = new THREE.Vector3(0, 1, 0).applyQuaternion(k.quaternion).multiplyScalar(0.68);
      const a = katodePladser[0].clone().project(k);
      const b = katodePladser[0].clone().add(op).project(k);
      return (Math.abs(a.y - b.y) / 2) * verden.renderer.domElement.clientHeight;
    },
  };
}

// De fælles navne, som skærmlisten (js/skaerme.js) bruger
export { lavBatteri as lav, startBatteri as start, stopBatteri as stop };
