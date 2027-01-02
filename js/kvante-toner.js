// Kvantefysik, scenen "Strengen og trappen" (forløb 2 "Atomets toner", PR T1 i docs/plan-kvante-forloeb-2-3.md):
// laboratoriet med den drevne streng bagerst (js/kvante/streng.js) og forrest en lampe, der sender lys gennem et
// hydrogenatom mod en skærm, og trappen med elektronens trin (js/kvante/trappe.js, som Lys og farver kan genbruge).
// Modellen og teksterne står i js/data/kvante-toner.js. js/kvante.js skifter mellem scenerne og giver skiltet øverst i
// midten (js/kvante/skilt.js). Turen (T3) kommer senere.
// Lyset: Passer farven præcis til et spring fra elektronens trin, stopper strålen i atomet, og elektronen løftes. Ellers går
// lyset lige igennem og rammer skærmen. Elektronen falder af sig selv igen (via trin 2, en forenkling) og sender lys ud i
// springets farve. Knapperne "Løft elektronen til trin" giver den energi uden lys (som et stød i en varm gas).
// Dalen (PR T2): Skyderen "Skyens størrelse" klemmer skyen på det nederste trin eller breder den ud, og måleren
// "Elektronens energi" viser kurven E(a) med bunden ved det nederste trin og de to søjler (bevægelse og kernens træk).
// Mens man arbejder med skyen, er strengen, lyset og lampen væk, og kameraet ser tæt på atomet og trappen ved siden af
// måleren (mindre på skærmen ad gangen). Rører man ved noget andet, glider skyen tilbage til bunden.
// Turen "Atomets toner" (teksterne i js/data/forloeb/kvante-toner.js, lavet om 6. december 2026 efter prøven) står her med
// sin egen DEL, som bakkens: Venstre panel er skjult i turen, og hvert trin viser kun sin ting (strengen alene, strengen
// med motoren og skinnen, atomet og trappen med strengen øverst, atomet og trappen med farvelinjen, og skyen alene).
// Lampen, strålen, skærmen og dalens måler er kun i laboratoriet. Hvert træk har en gul ring (hvor man tager fat), et mål
// og en prikket pil imellem: knoppen langs skinnen, elektronen op ad trappen og skyen ind mod kernen.

import * as THREE from 'three';
import { verden, passerTilBoks, fokusPå, stopKamera, begrænsDrejning, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { HVORFOR } from './data/hvorfor.js';
import { øvelse } from './paneler.js';
import { blødTekstur } from './kosmos/faelles.js';
import { gemVisning } from './atom.js';
import { startForløb, forløbVenter, forløbRørt, forløbVink, kørerForløb } from './forloeb.js';
import { TONER } from './data/forloeb/kvante-toner.js';
import { lavStreng, LÆNGDE, HØJDE, SKINNE_Y } from './kvante/streng.js';
import { lavTrappe, ATOM_Y, SKY } from './kvante/trappe.js';
import { lavLampe } from './kvante/lampe.js';
import { lavHentModel } from './blender/hent.js';
import { klargør } from './kvante/klargoer.js';
import {
  TONE, tone, toneSkyder, buer, svingninger, LYS, lysNm, lysSkyder, farve, løfterTil, springNm, faldTil, VENT, VENT_PÅ_2, PAUSE,
  lysFarve, synlig, erLinje, skiltTekst, panelTekst, panelTal, MÆRKER, lampeTekst, faldTekst, nmTekst, TONER_KORT, TRIN_HØJST,
  skyStørrelse, skySkyder, dalSted, dalEnergi, dalX, dalY, dalKurve, søjler, DAL_TEKST,
} from './data/kvante-toner.js';

const $ = (id) => document.getElementById(id);
// Scenens plan (i gruppens enheder, bordet er y = 0): strengen bagerst og højt, atomet med trappen forrest, og lampen
// skråt foran til venstre, så strålen går gennem atomet mod skærmen bag det.
const ATOM = new THREE.Vector3(-1.0, 0, 0.45); // trappens gruppe (atomet står i ATOM_Y over den)
const STRENG_START = new THREE.Vector3(-2.6, HØJDE, -1.45);
const LAMPE = new THREE.Vector3(-3.1, ATOM_Y, 1.4);
const SKÆRM_AFSTAND = 2.0; // fra atomets midte langs strålen
const ABSORBER = 0.35; // s, strålen er inde i atomet, før elektronen løftes
const FALD_MÆRKE = 1.8; // s, mærket "3 → 2: rødt lys" står ved atomet
// Alle får apparaterne fra Blender (js/kvante/toner-blender.js). Formerne herunder er nødløsningen, hvis de ikke kan hentes, og ?toner=gammel
// viser dem altid og henter intet (til at sammenligne, tests/vaerktoejer/toner-billeder.mjs)
const VIL_HAVE = new URLSearchParams(location.search).get('toner') !== 'gammel';
// Lampen over bordet (kun sammen med apparaterne fra Blender), og hvor meget den er dæmpet (0-1), så strengen, skyen og trappen er det lyseste
const BORDLAMPE = { pos: [-4.8, 7.4, 3.6], mål: [-0.4, 0.6, -0.4], styrke: 7, vinkel: 0.62 };
const DÆMPET = { lab: 0.25, dal: 0.7, knips: 0.3, toner: 0.3, trin: 0.6, farver: 0.6, bund: 0.8 };
const TRYK_PX = 60; // et tryk så tæt på atomet får elektronen til at falde
const SKY_TID = 0.35; // s, skyen glider til den nye størrelse (eller tilbage til bunden)
const DAL_TONING = 0.4; // s, strengen og lyset toner ud og ind, når dalen kommer frem og går væk
// Turen: så tæt på (px) kan man tage fat i ringen, og så tæt på strengen giver et tryk et knips
const GREB_PX = 46;
const KNIPS_PX = 40;
const FUNDET_UDSVING = 3.5; // strengen svinger så kraftigt (gange motoren) ved en resonans, før tonen tæller som fundet
const VIS_MIG_TONE = 1.2; // s mellem tonerne, når "Næste ›" viser trinet med skinnen
const VIS_MIG_SPRING = 0.9; // s mellem trinene, når "Næste ›" løfter elektronen op til trin 3
const VIS_MIG_FARVE = 2.8; // s mellem faldene, når "Næste ›" finder farverne
const KNIPS_SE = 1.4; // s: så længe svinger strengen efter knipset, før Så kommer
const FARVE_VENT = 0.45; // s: elektronen falder så længe efter, man har sluppet den i turen (i laboratoriet VENT)
const FARVE_SE = 1.0; // s efter den tredje farve, før Så kommer
const KLEM_MIN = 0.3; // så lille kan skyen klemmes (i forhold til trin 1)
const KLEM_NÅET = 0.65; // klemt så meget tæller (stilguiden B5: tæt på tæller)
const BREDER_TID = 0.9; // s, skyen breder sig ud igen, når man slipper
const PIL_PRIKKER = 7; // prikkerne i pilen fra ringen til målet
// Mærket ved ringen (samme ord som turens tekst)
const GREB_MÆRKE = { streng: 'Strengen', knop: 'Knoppen', markør: 'Elektronen', sky: 'Skyen' };
// Hvad hvert trin i turen viser: strengen, atomet (skyen og kernen) og trappen. Lampen og lyset er væk i hele turen.
// atomSkala: Atomet tegnes så mange gange større, så skyens lag kan ses (kameraet kommer ikke tættere end afstand 6).
const TUR_DELE = {
  knips: { streng: 1, atom: 0, trappe: 0 },
  toner: { streng: 1, atom: 0, trappe: 0 },
  trin: { streng: 1, atom: 1, trappe: 1, atomSkala: 1.5, snit: true },
  farver: { streng: 0, atom: 1, trappe: 1, atomSkala: 1.5 },
  bund: { streng: 0, atom: 1, trappe: 0, atomSkala: 2.4 },
};
const TUR_SKILT = {
  knips: 'En streng, spændt fast i begge ender',
  toner: 'Motoren ryster strengen',
  trin: 'Hydrogenatomet og elektronens trin',
  farver: 'Lyset fra hydrogen',
  bund: 'Kernen trækker i elektronen',
};
const LILLE_STRENG = 0.42; // strengens størrelse over skyen i trinet "Elektronens trin"
const STOR = '50-100 mio. gange større'; // atomet i trinet "Elektronens trin" (målt på telefon, tablet og pc, se faktatjekket)

// efterTur: kaldes, når turen slutter (listen får ✓). startBakken: starter bakkens tur ("Næste tur").
export function lavTonerDel({ vindue, skilt, efterTur = () => {}, startBakken }) {
  const gruppe = new THREE.Group();
  gruppe.visible = false;
  verden.scene.add(gruppe);
  const streng = lavStreng();
  streng.gruppe.position.copy(STRENG_START);
  const trappe = lavTrappe();
  trappe.gruppe.position.copy(ATOM);
  gruppe.add(streng.gruppe, trappe.gruppe);

  const START = { t: TONE.start, s: lysSkyder(LYS.start) };
  const v = { t: START.t, s: START.s, nm: farve(START.s), k: 1 }; // k: skyens størrelse i forhold til bunden (a/a₀)
  let aktiv = false;
  let sidst = 'tone'; // det, man sidst rørte ved: 'tone', 'lys' eller 'trin'
  let titel = '';
  let fald = null; // [fra, til, nm]: det seneste fald, efter man løftede elektronen med en knap
  let løftetAfLys = 0; // trinet, lyset sidst løftede elektronen til (til skiltet og panelet)
  let løftetFra = 1;
  let vent = 0; // s, før elektronen falder
  let pause = 0; // s, før lyset kan løfte den igen
  let absorber = 0; // s, strålen er på vej ind i atomet (0: nej)
  let faldTid = 0;
  let faldFarve = '';
  let faldNu = ''; // "4 → 2: blågrønt lys" (mærket under atomet, mens faldet står der)
  let panelTegnet = '';
  let panelTid = 0;
  let resonansFør = 0;
  let dal = false; // man arbejder med skyens størrelse (måleren er fremme, strengen og lyset er væk)
  let dalStyrke = 0; // 0-1: hvor meget dalen er fremme (strengen og lyset toner modsat)
  let kVis = 1; // skyens størrelse, som den er tegnet (glider mod v.k)
  // Turen
  let turTrin = null; // trinet i turen, der kører (eller null)
  let lysTil = true; // lampen er tændt (slukket i hele turen)
  const fundet = new Set(); // 'toner': tonerne (1, 2 og 3 buer), hvor strengen har svunget kraftigt
  const farverFundet = new Set(); // 'farver': de trin, elektronen er faldet fra ned til trin 2 (3 rød, 4 blågrøn …)
  let uvSet = false; // 'farver': et fald ned til trin 1 (ultraviolet) er sket
  let knipsTid = -1; // 'knips': s siden knipset (-1: intet knips endnu)
  let nåetTrin = false; // 'trin': elektronen er sluppet på trin 3 eller højere
  let klemtMin = 1; // 'bund': den mindste størrelse, skyen er klemt til
  let slippet = false; // 'bund': skyen er sluppet efter at være klemt nok
  let farveTid = 0; // 'farver': s siden den tredje farve
  let venter = false; // elektronen bliver, hvor den er, til man slipper den (eller trykker)
  let visMigToner = null; // 'toner': { kø: [1, 2, 3], tid } mens "Næste ›" viser tonerne
  let visMigKø = null; // 'trin' og 'farver': { kø, tid } mens "Næste ›" viser trinet
  let visMigKlem = -1; // 'bund': s, mens "Næste ›" klemmer skyen (-1: nej)
  let glide = SKY_TID; // s, skyen glider så hurtigt mod sin størrelse (langsommere, når den breder sig ud igen)
  let træk = null; // { id, hvad, x0, y0, d0, flyttet } mens man trækker
  let markør = false;

  // ---------- Bordet, lampen, strålen og skærmen ----------
  const bord = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.16, 3.7), new THREE.MeshStandardMaterial({ color: 0x1b2440, roughness: 0.85, metalness: 0.1 }));
  bord.position.set(-0.25, -0.08, -0.15);
  const bordKant = new THREE.LineSegments(new THREE.EdgesGeometry(bord.geometry), new THREE.LineBasicMaterial({ color: 0x4f6aa8, transparent: true, opacity: 0.5 }));
  bordKant.position.copy(bord.position);
  gruppe.add(bord, bordKant);

  const atomMidt = ATOM.clone().setY(ATOM_Y);
  const retning = atomMidt.clone().sub(LAMPE).normalize();
  const skærmPunkt = atomMidt.clone().addScaledVector(retning, SKÆRM_AFSTAND);
  const metal = new THREE.MeshStandardMaterial({ color: 0x5a6789, roughness: 0.55, metalness: 0.3 });
  const lampe = new THREE.Group();
  const hus = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.5, 20), metal);
  hus.rotation.z = -Math.PI / 2; // langs x, så drejes gruppen mod atomet
  const fod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.12, ATOM_Y, 12), metal);
  fod.position.set(0, -ATOM_Y / 2, 0);
  const linse = new THREE.Sprite(new THREE.SpriteMaterial({ map: blødTekstur(), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  linse.scale.setScalar(0.5);
  linse.position.set(0.27, 0, 0);
  lampe.add(hus, fod, linse);
  lampe.position.copy(LAMPE);
  lampe.rotation.y = Math.atan2(-retning.z, retning.x);
  gruppe.add(lampe);
  // Strålen: en tynd, lysende kerne og en blød glød. Ultraviolet tegnes lilla med streger, der løber (den kan ikke ses).
  const stribe = lavStriber();
  const strålMat = {
    kerne: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, depthWrite: false }),
    glød: new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.28, depthWrite: false, blending: THREE.AdditiveBlending }),
    uvKerne: new THREE.MeshBasicMaterial({ color: 0xffffff, map: stribe, transparent: true, opacity: 0.95, depthWrite: false }),
    uvGlød: new THREE.MeshBasicMaterial({ color: 0xffffff, map: stribe, transparent: true, opacity: 0.3, depthWrite: false, blending: THREE.AdditiveBlending }),
  };
  const strålGeo = new THREE.CylinderGeometry(1, 1, 1, 12, 1, true);
  strålGeo.translate(0, 0.5, 0);
  strålGeo.rotateZ(-Math.PI / 2); // fra x = 0 til x = 1
  const kerne = new THREE.Mesh(strålGeo, strålMat.kerne);
  const glød = new THREE.Mesh(strålGeo, strålMat.glød);
  const stråle = new THREE.Group();
  stråle.add(glød, kerne);
  stråle.position.copy(LAMPE).addScaledVector(retning, 0.3);
  stråle.rotation.y = lampe.rotation.y;
  kerne.renderOrder = 4;
  glød.renderOrder = 4;
  gruppe.add(stråle);
  // Skærmen bag atomet (vendt lidt mod kameraet, så pletten kan ses) og pletten, hvor lyset rammer
  const skærm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.35, 0.06), new THREE.MeshStandardMaterial({ color: 0x0c1226, roughness: 0.9 }));
  skærm.position.copy(skærmPunkt);
  skærm.rotation.y = -0.6;
  const skærmFod = new THREE.Mesh(new THREE.BoxGeometry(0.5, ATOM_Y - 0.67, 0.18), metal);
  skærmFod.position.set(skærmPunkt.x, (ATOM_Y - 0.67) / 2, skærmPunkt.z);
  skærmFod.rotation.y = -0.6;
  const plet = new THREE.Sprite(new THREE.SpriteMaterial({ map: blødTekstur(), color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  plet.scale.setScalar(0.55);
  plet.position.copy(skærmPunkt).addScaledVector(new THREE.Vector3(Math.sin(-0.6), 0, Math.cos(-0.6)), 0.05); // skærmens forside
  plet.renderOrder = 5;
  gruppe.add(skærm, skærmFod, plet);
  // Delene toner hver for sig: strengen og lyset ud i dalen, og i turen det, trinet ikke handler om. Atomet (skyen, hvis
  // gennemsigtighed trappen selv styrer) skjules bare.
  const toning = {
    streng: lavToning([streng.gruppe]),
    lys: lavToning([lampe, skærm, skærmFod], [strålMat.kerne, strålMat.glød, strålMat.uvKerne, strålMat.uvGlød, plet.material]),
    trappe: lavToning([trappe.trappeDel]),
  };
  const styrke = { streng: 1, lys: 1, atom: 1, trappe: 1 };
  // ---------- Apparaterne fra Blender (ikke med ?toner=gammel) ----------
  // De hentes, når scenen åbnes første gang. Imens er scenen skjult, og kommer de ikke i tide, vises de gamle former uden den nye lampe
  let ny = null; // modellen, når den er på
  let kopier = null; // til shaderne på forhånd (klargoer.js)
  let skyggeNøgle = '';
  const bordlampe = VIL_HAVE ? lavLampe(gruppe, BORDLAMPE) : null;
  let henter = null;
  const hentModel = () => lavHentModel({
    navn: 'Bordet', tekst: 'Henter bordet …', hent: () => import('./kvante/toner-blender.js').then((m) => m.hentPynt()),
    gruppe, aktiv: () => aktiv, vis: () => frem(),
    klæd(p) {
      ny = p;
      const { M } = p;
      toning.streng(1); // (delene står fuldt fremme, når deres nye materialer læses af toningen)
      toning.lys(1);
      streng.klædOm(p.form, M.streng);
      const nyt = (net, navn, mat, kaster = true) => Object.assign(net, { geometry: p.form(navn), material: mat, name: navn, castShadow: kaster, receiveShadow: true });
      for (const m of [bord, bordKant, hus, fod, skærm, skærmFod]) m.geometry.dispose();
      for (const m of [bordKant, hus, fod, skærmFod]) m.removeFromParent();
      nyt(bord, 'toner_bord', M.bord, false).position.set(0, 0, 0);
      lampe.add(nyt(new THREE.Mesh(), 'lampe_lak', M.lys.lak), nyt(new THREE.Mesh(), 'lampe_metal', M.lys.metal));
      nyt(skærm, 'skaerm_lak', M.lys.lak).add(nyt(new THREE.Mesh(), 'skaerm_metal', M.lys.metal));
      trappe.dæmp();
      toning.streng = lavToning([streng.gruppe]);
      toning.lys = lavToning([lampe, skærm], [strålMat.kerne, strålMat.glød, strålMat.uvKerne, strålMat.uvGlød, plet.material]);
      toning.trappe = lavToning([trappe.trappeDel]);
      kopier = klargør(gruppe, { toner: [streng.gruppe, lampe, skærm, trappe.trappeDel], teksturer: p.teksturer() });
      tegnDele(0, true);
    },
  });
  const klar = () => gruppe.visible; // falsk, mens modellen hentes
  function frem() {
    gruppe.visible = true;
    kopier?.removeFromParent();
    if (bordlampe && !ny) { bordlampe.sluk(); bordlampe.lys.visible = false; } // (de gamle former har ingen lampe)
    skyggeNøgle = '';
    tegnLampe(0, true);
    if (aktiv) kamera({ straks: !turTrin, blødt: Boolean(turTrin) });
  }
  // Lampen dæmpes efter det, man ser på, og skyggerne regnes kun igen, når noget på bordet er kommet, gået eller flyttet
  function tegnLampe(dt, straks = false) {
    if (!ny) return;
    bordlampe.opdater(straks ? 100 : dt, DÆMPET[turTrin ?? (dal ? 'dal' : 'lab')]);
    ny.lys(bordlampe.lys.intensity / BORDLAMPE.styrke);
    ny.står(styrke.lys, streng.stolper() ? styrke.streng : 0);
    const n = `${styrke.lys > 0.5}|${styrke.streng > 0.5 && streng.stolper()}|${streng.motor()}|${streng.gruppe.position.y}|${streng.gruppe.scale.x}`;
    if (n !== skyggeNøgle) { skyggeNøgle = n; bordlampe.nytSkygge(); }
  }
  let atomSkala = 1;
  // Turens gule ring ved det, man skal trække i eller trykke på (stilguiden B9). Den vender mod kameraet og pulserer tre
  // gange, når den kommer frem (som bakkens ring i js/kvante/bakke.js).
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.183, 0.215, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.05, 0.35), transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
  ring.renderOrder = 7;
  ring.visible = false;
  gruppe.add(ring);
  let ringHvor = null; // 'streng', 'knop', 'markør', 'sky' eller null
  let ringPuls = 0;
  // Målet (hvorhen) er en svagere ring, og prikkerne i pilen løber fra ringen hen til målet
  const målRing = new THREE.Mesh(ring.geometry, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.05, 0.35), transparent: true, opacity: 0.55, depthWrite: false, depthTest: false, side: THREE.DoubleSide }));
  målRing.renderOrder = 7;
  målRing.visible = false;
  gruppe.add(målRing);
  let målHvor = null; // 'mål3', 'mål5', 'kerne' eller null
  const pil = new THREE.Group();
  const pilPrikker = [];
  for (let i = 0; i < PIL_PRIKKER; i++) {
    const p = new THREE.Sprite(new THREE.SpriteMaterial({ map: blødTekstur(), color: 0xffd166, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }));
    p.renderOrder = 7;
    pil.add(p);
    pilPrikker.push(p);
  }
  pil.visible = false;
  gruppe.add(pil);
  let pilTil = null; // pilen går fra ringen til 'skinneSlut', 'mål3', 'mål5' eller 'kerne'
  let pilTid = 0;

  // ---------- Mærkerne i scenen ----------
  const mærker = {};
  for (const hvad of ['motor', 'lampe', 'atom', 'trappe', 'fri', 'greb', 'langsomt', 'hurtigt', 'bue1', 'bue2', 'bue3', 'form', 'lag', 'kerne', 'trin1', 'trin2', 'trin3', 'trin4', 'trin5', 'trin6']) {
    const el = document.createElement('p');
    el.className = `kvt-mærke ${hvad.startsWith('trin') ? 'trin' : hvad}`;
    el.dataset.mærke = hvad;
    el.hidden = true;
    if (hvad === 'lampe') el.innerHTML = '<b></b><small></small>';
    else el.textContent = MÆRKER[hvad] ?? (hvad.startsWith('trin') ? hvad.slice(4) : hvad.startsWith('bue') ? (hvad === 'bue1' ? '1 bue' : `${hvad.slice(3)} buer`) : '');
    vindue.append(el);
    mærker[hvad] = el;
  }

  // ---------- Venstre panel ----------
  const toneSkyderEl = $('kvtTone');
  const farveSkyderEl = $('kvtFarve');
  toneSkyderEl.addEventListener('input', () => sætTone(tone(toneSkyderEl.value)));
  farveSkyderEl.addEventListener('input', () => sætLys(Number(farveSkyderEl.value)));
  for (const b of document.querySelectorAll('[data-kvt-trin]')) b.addEventListener('click', () => { lyd.klik(); løft(Number(b.dataset.kvtTrin)); });
  $('kvtForfra').addEventListener('click', () => { lyd.klik(); forfra(); });
  const skySkyderEl = $('kvtSky');
  skySkyderEl.addEventListener('input', () => sætSky(skyStørrelse(skySkyderEl.value)));
  const måler = lavMåler();
  const farveLinje = lavFarver();
  // Regnbuen under farveskyderen (fra rødt over violet til ultraviolet, tegnet lilla)
  const regnbue = [];
  for (let i = 0; i <= 20; i++) {
    const nm = lysNm(i * 50);
    const [r, g, b] = lysFarve(nm).map((c) => Math.round(Math.min(1, c) * 255));
    regnbue.push(`rgb(${r} ${g} ${b}) ${i * 5}%`);
  }
  $('kvtRegnbue').style.background = `linear-gradient(to right, ${regnbue.join(', ')})`;
  lavTryk();
  lavTræk();

  function start() {
    aktiv = true;
    if (VIL_HAVE) {
      // Lampen tændes, før modellen hentes (som bænken og låsen): Skyggerne er med i shaderne, så ellers laves de forkerte på forhånd, og de rigtige,
      // netop når bordet kommer frem (293 og 442 ms på tabletten, 26. december 2026)
      bordlampe.lys.visible = true;
      bordlampe.tænd();
      henter ??= hentModel();
    }
    gruppe.visible = !henter || henter.åbn();
    verden.styring.autoRotate = false;
    begrænsDrejning({ vandret: 0.6, lodret: 0.7 });
    verden.styring.maxPolarAngle = Math.PI / 2 - 0.04;
    $('kvHvorfor').innerHTML = TONER_KORT.map((id) => `<button class="hvorfor" data-hvorfor="${id}">${HVORFOR[id].spørgsmål}</button>`).join('');
    visStyring();
    tegnDele(0, true);
    tegnSkilt(true);
    panel(true);
    tegnStråle();
    kamera({ straks: true });
    if (henter && gruppe.visible) frem();
  }

  function stop() {
    aktiv = false;
    henter?.luk();
    bordlampe?.sluk();
    absorber = 0;
    slipTræk();
    turTrin = null;
    visRing(null);
    visMål(null);
    visPil(null);
    gruppe.visible = false;
    for (const el of Object.values(mærker)) el.hidden = true;
    måler.el.hidden = true;
    farveLinje.el.hidden = true;
    øvelse('kvante', false);
  }

  // Til start: tonen mellem 1 og 2 buer, grønt lys, elektronen på trin 1 og strengen i ro
  function nulstil() {
    Object.assign(v, { t: START.t, s: START.s, nm: farve(START.s) });
    sidst = 'tone';
    titel = '';
    fald = null;
    løftetAfLys = 0;
    vent = pause = absorber = faldTid = 0;
    resonansFør = 0;
    lysTil = true;
    venter = false;
    visMigToner = null;
    dal = false;
    dalStyrke = 0;
    v.k = kVis = 1;
    glide = SKY_TID;
    trappe.sætSkala(1);
    trappe.sætUro(0);
    tegnDalStyrke();
    tegnDele(0, true); // ("Forfra" sætter strengen, lyset og trappen på plads med det samme)
    måler.el.hidden = true;
    farveLinje.el.hidden = true;
    streng.sætTone(v.t);
    streng.visMotor(true);
    streng.visSkinne(false);
    streng.nulstil();
    trappe.nulstil();
  }

  function forfra() {
    const varDal = dal;
    nulstil();
    if (!aktiv) return;
    visStyring();
    tegnSkilt(true);
    panel(true);
    tegnStråle();
    if (varDal) kamera({ blødt: true });
  }

  // ---------- Valgene ----------
  function sætTone(t) {
    if (t === v.t) return;
    forladDal();
    v.t = t;
    sidst = 'tone';
    streng.sætTone(t);
    const n = buer(t);
    if (n && n !== resonansFør) lyd.streng(n);
    resonansFør = n;
    if (String(toneSkyder(t)) !== toneSkyderEl.value && n) toneSkyderEl.value = String(toneSkyder(t));
    tegnSkilt(true);
    panel(true);
  }

  function sætLys(s) {
    forladDal();
    const nm = farve(s);
    v.s = s;
    if (nm !== v.nm) {
      v.nm = nm;
      absorber = 0;
      løftetAfLys = 0;
    }
    sidst = 'lys';
    // Tæt på et spring falder skyderen på plads
    farveSkyderEl.value = String(erLinje(nm) ? lysSkyder(nm) : s);
    tegnStråle();
    tegnSkilt(true);
    panel(true);
  }

  // Knapperne: løft elektronen til trin m (uden lys). Står den højere, falder den derned.
  function løft(m) {
    if (!aktiv || m < 1 || m > TRIN_HØJST) return;
    forladDal();
    const n = trappe.trin();
    sidst = 'trin';
    fald = null;
    absorber = 0;
    if (m > n) {
      trappe.løft(m, null);
      lyd.spring(true);
      vent = VENT;
      pause = 0;
      titel = skiltTekst({ sidst: 'trin', løftTil: m }).titel;
    } else if (m < n) {
      falder(m);
      titel = skiltTekst({ sidst: 'trin', fald }).titel;
    }
    tegnSkilt();
    panel(true);
  }

  // Dalen: skyens størrelse (k = a/a₀). Elektronen står altid på det nederste trin, mens man klemmer skyen.
  function sætSky(k) {
    if (!aktiv) return;
    if (trappe.trin() > 1 || trappe.springer()) {
      trappe.nulstil();
      trappe.sætSkala(kVis);
    }
    fald = null;
    løftetAfLys = 0;
    absorber = vent = 0;
    const bundFør = v.k === 1; // (uden for dalen står skyen altid ved bunden)
    v.k = k;
    // Kun første gang kommer skiltet frem midt i scenen, ellers hopper det, hver gang skyen trækkes forbi bunden
    if (dal && sidst === 'sky') stilleTitel = true;
    sidst = 'sky';
    if (!dal) gåIDal();
    // Tæt på bunden falder skyderen på plads (og der lyder atomets dybeste tone)
    if (k === 1) {
      skySkyderEl.value = String(skySkyder(1));
      if (!bundFør) lyd.streng(1);
    }
    tegnSkilt(true);
    panel(true);
    tegnMåler();
  }

  function gåIDal() {
    dal = true;
    måler.el.hidden = false;
    tegnMåler();
    kamera({ blødt: true });
  }

  // Rører man ved noget andet end skyen, glider den tilbage til bunden, og strengen og lyset kommer igen
  function forladDal() {
    if (!dal) return;
    dal = false;
    v.k = 1;
    skySkyderEl.value = String(skySkyder(1));
    kamera({ blødt: true });
  }

  // Elektronen falder til trin m og sender lys ud
  function falder(m) {
    const n = trappe.trin();
    const nm = springNm(n, m);
    if (!trappe.fald(m, nm)) return;
    lyd.spring(false);
    if (turTrin === 'farver') fundetFarve(n, m);
    if (sidst === 'trin') {
      fald = [n, m, nm];
      titel = skiltTekst({ sidst: 'trin', fald }).titel;
      stilleTitel = true;
    }
    pause = PAUSE;
    vent = m > 1 ? VENT_PÅ_2 : 0;
    faldNu = faldTekst(n, m);
    // (ultraviolet er ikke en farve: mærket er gråt)
    const [r, g, b] = synlig(nm) ? lysFarve(nm).map((x) => Math.round(Math.min(1, 0.35 + 0.75 * x) * 255)) : [176, 182, 196];
    faldFarve = `rgb(${r} ${g} ${b})`;
    faldTid = FALD_MÆRKE;
    panel(true);
  }

  // ---------- Hvert billede (kaldes af js/kvante.js, når scenen er fremme) ----------
  function opdater(dt, tid) {
    if (!aktiv || !klar()) return;
    streng.opdater(dt);
    const n = trappe.trin();
    pause = Math.max(0, pause - dt);
    // Skyen glider mod den størrelse, skyderen siger, og strengen og lyset toner ud, mens dalen er fremme
    if (kVis !== v.k) {
      const e = Math.min(1, dt / glide * 3);
      kVis = Math.abs(v.k - kVis) < 0.002 || ROLIG ? v.k : kVis + (v.k - kVis) * e;
      trappe.sætSkala(kVis);
    }
    // En klemt sky ryster: mere bevægelse, jo mindre den er (bevægelsen går som 1/k²)
    trappe.sætUro(kVis < 1 ? Math.min(1, (1 / (kVis * kVis) - 1) / 8) : 0);
    const mål = dal ? 1 : 0;
    if (dalStyrke !== mål) {
      dalStyrke = ROLIG ? mål : mål > dalStyrke ? Math.min(1, dalStyrke + dt / DAL_TONING) : Math.max(0, dalStyrke - dt / DAL_TONING);
      tegnDalStyrke();
      if (!dal && dalStyrke === 0) måler.el.hidden = true;
    }
    tegnDele(dt);
    if (dal) absorber = 0;
    else if (!trappe.springer()) {
      const op = løfterTil(n, v.nm);
      if (absorber > 0) {
        absorber -= dt;
        if (absorber <= 0) {
          absorber = 0;
          if (op && trappe.løft(op, v.nm)) {
            lyd.spring(true);
            vent = VENT;
            if (sidst === 'lys') {
              løftetAfLys = op;
              løftetFra = n;
              titel = skiltTekst({ sidst: 'lys', løft: op, nm: v.nm }).titel;
            }
            panel(true);
          }
        }
      } else if (op && pause <= 0 && lysTil) {
        absorber = ABSORBER;
        trappe.absorber(v.nm);
      } else if (n > 1 && !venter && træk?.hvad !== 'markør') {
        vent -= dt;
        if (vent <= 0) falder(faldTil(n));
      }
    }
    if (turTrin) opdaterTur(dt);
    trappe.opdater(dt);
    tegnLampe(dt);
    // Stribernes løb i ultraviolet
    stribe.offset.y = -(tid * 1.4) % 1;
    faldTid = Math.max(0, faldTid - dt);
    tegnStråle();
    tegnSkilt();
    tegnMærker();
    tegnMåler();
    panelTid += dt;
    if (panelTid > 0.25) { panelTid = 0; panel(); }
  }

  // Strålen går fra lampen til atomet (når farven passer til et spring fra elektronens trin) eller til skærmen
  function strålIAtom() {
    return lysTil && !dal && !trappe.springer() && løfterTil(trappe.trin(), v.nm) > 0 && pause <= 0;
  }
  const strålTegnet = { nøgle: '' };
  function tegnStråle() {
    const iAtom = strålIAtom();
    const uv = !synlig(v.nm);
    const væk = styrke.lys <= 0.001 || !lysTil;
    const nøgle = `${v.nm}|${iAtom}|${væk}|${lysTil}`;
    if (strålTegnet.nøgle !== nøgle) {
      strålTegnet.nøgle = nøgle;
      const c = new THREE.Color(...lysFarve(v.nm));
      kerne.material = uv ? strålMat.uvKerne : strålMat.kerne;
      glød.material = uv ? strålMat.uvGlød : strålMat.glød;
      kerne.material.color.copy(c);
      glød.material.color.copy(c);
      linse.material.color.copy(c);
      plet.material.color.copy(c);
      const længde = (iAtom ? LAMPE.distanceTo(atomMidt) : LAMPE.distanceTo(skærmPunkt) - 0.06) - 0.3;
      kerne.scale.set(længde, 0.022, 0.022);
      glød.scale.set(længde, 0.075, 0.075);
      stribe.repeat.set(1, længde / 0.22);
      plet.visible = !iAtom && !væk;
      stråle.visible = !væk;
      linse.visible = lysTil;
    }
  }

  // stille: Titlen skifter uden at komme frem midt i scenen (elektronens fald, der følger af sig selv)
  let stilleTitel = false;
  function tegnSkilt(nyt = false) {
    if (!aktiv) return;
    if (nyt || !titel) {
      const løftNu = sidst === 'lys' ? løfterTil(trappe.trin(), v.nm) : 0;
      if (sidst === 'tone' || sidst === 'lys' || sidst === 'sky' || !titel) titel = skiltTekst({ sidst, t: v.t, nm: v.nm, løft: løftNu, k: v.k }).titel;
    }
    if (turTrin) titel = turTitel();
    // Turen tæller tonerne og farverne, man har fundet
    const tal = turTrin === 'toner' ? { tal: `${fundet.size} af 3`, enhed: 'toner fundet' }
      : turTrin === 'farver' ? { tal: `${Math.min(3, farverFundet.size)} af 3`, enhed: 'farver fundet' } : null;
    // I turen kommer kun et nyt trins titel frem midt i scenen, ikke de titler, der skifter undervejs
    const stille = stilleTitel || Boolean(turTrin && !turSkiltNy);
    turSkiltNy = false;
    skilt.sæt({ titel, tal, stille });
    stilleTitel = false;
  }

  // Mærkerne følger scenen og holdes inden for den (stilguiden B18). Trinenes numre står til venstre for hvert trin.
  const tV = new THREE.Vector3();
  const lampeTegnet = { tekst: '' };
  function tegnMærker() {
    if (!aktiv) return;
    // I turen står kun mærkerne til det, trinet viser
    const del = turTrin ? TUR_DELE[turTrin] : null;
    const atomet = !del || del.atom > 0;
    const trinene = !del || del.trappe > 0;
    const n = trappe.trin();
    const vis = {
      motor: !dal && (!turTrin || turTrin === 'toner'), lampe: !dal && lysTil && !turTrin, atom: atomet && turTrin !== 'bund', trappe: trinene, fri: trinene,
      greb: Boolean(GREB_MÆRKE[ringHvor]), langsomt: turTrin === 'toner', hurtigt: turTrin === 'toner',
      bue1: turTrin === 'toner' && fundet.has(1), bue2: turTrin === 'toner' && fundet.has(2), bue3: turTrin === 'toner' && fundet.has(3),
      form: turTrin === 'trin', lag: turTrin === 'trin', kerne: turTrin === 'bund',
    };
    if (vis.greb && mærker.greb.textContent !== GREB_MÆRKE[ringHvor]) mærker.greb.textContent = GREB_MÆRKE[ringHvor];
    // Under et fald siger mærket under atomet springet og farven ("4 → 2: blågrønt lys"), og i trinet med trappen hvor
    // meget atomet er forstørret
    const atomTekst = faldTid > 0 ? faldNu : turTrin === 'trin' ? `${MÆRKER.atom}, ${STOR}` : MÆRKER.atom;
    sætTekst(mærker.atom, atomTekst);
    mærker.atom.style.color = faldTid > 0 ? faldFarve : '';
    sætTekst(mærker.form, `Strengen: ${n === 1 ? '1 bue' : `${n} buer`}`);
    sætTekst(mærker.lag, `Skyen: ${n} lag`);
    const lt = lampeTekst(v.nm);
    if (lampeTegnet.tekst !== lt) {
      lampeTegnet.tekst = lt;
      const [øverst, under] = synlig(v.nm) ? [lt, ''] : [`Ultraviolet: ${nmTekst(v.nm)}`, 'kan ikke ses (tegnet lilla)'];
      mærker.lampe.querySelector('b').textContent = øverst;
      mærker.lampe.querySelector('small').textContent = under;
      mærker.lampe.classList.toggle('uv', !synlig(v.nm));
    }
    const r = vindue.getBoundingClientRect();
    const c = verden.renderer.domElement.getBoundingClientRect();
    // Et punkt i gruppens koordinater til en plads i scenen (px fra scenens hjørne)
    const påSkærm = (punkt) => {
      gruppe.localToWorld(punkt).project(verden.kamera);
      return { x: c.left - r.left + ((punkt.x + 1) / 2) * c.width, y: c.top - r.top + ((1 - punkt.y) / 2) * c.height };
    };
    const sat = [];
    // Pladsen: 'ved' til højre for punktet, 'venstre' til venstre, 'over' over det, ellers under det
    const PLADS = { greb: 'ved', fri: 'ved', hurtigt: 'ved', lag: 'venstre', form: 'over', langsomt: 'venstre' };
    for (const hvad of ['greb', 'atom', 'kerne', 'trappe', 'lampe', 'motor', 'fri', 'langsomt', 'hurtigt', 'bue1', 'bue2', 'bue3', 'form', 'lag']) {
      const el = mærker[hvad];
      if (el.hidden === vis[hvad]) el.hidden = !vis[hvad];
      if (!vis[hvad]) continue;
      let p;
      if (hvad === 'greb') p = påSkærm(ringPunkt(ringHvor, tV));
      else if (hvad === 'motor' || hvad === 'langsomt' || hvad === 'hurtigt' || hvad.startsWith('bue') || hvad === 'form') {
        const navn = { langsomt: 'skinneStart', hurtigt: 'skinneSlut', form: 'top' }[hvad] ?? hvad;
        p = påSkærm(iStreng(streng.punkt(navn, tV)));
      } else if (hvad === 'lampe') p = påSkærm(tV.copy(LAMPE).setY(0.02));
      else if (hvad === 'lag') p = påSkærm(tV.copy(atomMidt).addScaledVector(kameraHøjre(tB), -(trappe.skyRadius() * 1.4 + 0.12)));
      else if (hvad === 'kerne') p = påSkærm(trappe.punkt('atom', tV).add(ATOM));
      else p = påSkærm(trappe.punkt(hvad, tV).add(ATOM));
      const b = el.offsetWidth;
      const h = el.offsetHeight;
      const plads = PLADS[hvad];
      if (hvad === 'greb') p.x += grebSkærm(ringHvor).r + 6;
      let x = plads === 'ved' ? p.x : plads === 'venstre' ? p.x - b - 6 : p.x - b / 2;
      let y = plads === 'ved' || plads === 'venstre' ? p.y - h / 2 : plads === 'over' ? p.y - h - 6 : p.y + 6;
      x = Math.min(r.width - b - 6, Math.max(6, x));
      y = Math.min(r.height - h - 14, Math.max(4, y));
      for (const [x2, y2, b2, h2] of sat) {
        if (x < x2 + b2 + 4 && x + b + 4 > x2 && Math.abs(y - y2) < Math.max(h, h2) + 4) y = y2 + h2 + 4;
      }
      sat.push([x, y, b, h]);
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
    }
    // Trinenes numre: til venstre for trinets forkant (de øverste ligger tæt, men står forskudt som trappen)
    for (let m = 1; m <= TRIN_HØJST; m++) {
      const el = mærker[`trin${m}`];
      if (el.hidden === trinene) el.hidden = !trinene;
      if (!trinene) continue;
      const p = påSkærm(trappe.punkt(`kant${m}`, tV).add(ATOM));
      el.style.left = `${p.x - el.offsetWidth - 3}px`;
      el.style.top = `${p.y - el.offsetHeight + 3}px`;
      el.classList.toggle('her', m === n);
      // 5 og 6 ligger så tæt på 4, at deres numre kun står der, når elektronen er på dem (eller målet er der)
      if (m >= 5) el.style.visibility = m === n || målHvor === `mål${m}` ? '' : 'hidden';
    }
  }
  function sætTekst(el, tekst) { if (el.textContent !== tekst) el.textContent = tekst; }
  // Kameraets højre-retning (i gruppens koordinater, gruppen er ikke drejet)
  const kameraHøjre = (ud) => ud.setFromMatrixColumn(verden.kamera.matrixWorld, 0);

  // ---------- Dalen: toningen og måleren "Elektronens energi" ----------
  function tegnDalStyrke() {
    const a = 1 - dalStyrke * dalStyrke * (3 - 2 * dalStyrke);
    måler.el.style.opacity = String(1 - a);
  }
  // Delene toner mod det, laboratoriet eller turens trin viser (strengen og lyset er væk i dalen)
  function delMål() {
    if (turTrin) return { ...TUR_DELE[turTrin], lys: 0 };
    return { streng: dal ? 0 : 1, lys: dal ? 0 : 1, atom: 1, trappe: 1 };
  }
  function tegnDele(dt, straks = false) {
    const mål = delMål();
    let ændret = false;
    for (const k of ['streng', 'lys', 'trappe']) {
      const før = styrke[k];
      styrke[k] = straks || ROLIG ? mål[k] : mål[k] > før ? Math.min(mål[k], før + dt / DAL_TONING) : Math.max(mål[k], før - dt / DAL_TONING);
      if (styrke[k] !== før || straks) {
        toning[k](styrke[k] * styrke[k] * (3 - 2 * styrke[k]));
        ændret = true;
      }
    }
    styrke.atom = mål.atom;
    trappe.atomDel.visible = mål.atom > 0;
    // (atomets størrelse glider på 0,4 s, som kameraet)
    const sk = mål.atomSkala ?? 1;
    atomSkala = straks || ROLIG ? sk : atomSkala + (sk - atomSkala) * Math.min(1, (dt / DAL_TONING) * 3);
    if (Math.abs(atomSkala - sk) < 0.003) atomSkala = sk;
    trappe.sætAtomSkala(atomSkala);
    // I trinet med trappen er skyen et snit gennem kernen, så lagene står som ringe (ellers en sky i 3D)
    trappe.sætSnit(Boolean(mål.snit));
    trappe.vend(verden.kamera.quaternion);
    if (ændret) tegnStråle();
  }

  // Måleren: kurven E(a) i sin egen skala med bunden ved trin 1, en prik for skyen lige nu, og to søjler fra en nullinje
  // (bevægelse op og kernens træk ned, i deres egen skala). Linjerne er en SVG, der strækkes, teksterne er HTML.
  function lavMåler() {
    const el = document.createElement('div');
    el.className = 'kvt-dal';
    el.hidden = true;
    const sti = dalKurve().map(([x, y], i) => `${i ? 'L' : 'M'}${(x * 100).toFixed(2)} ${(y * 100).toFixed(2)}`).join(' ');
    const yFri = (dalY(0) * 100).toFixed(2);
    const yBund = (dalY(dalEnergi(1)) * 100).toFixed(2);
    el.innerHTML = `<p class="kvt-dal-titel">${DAL_TEKST.titel}</p>
      <div class="kvt-dal-graf">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <line class="fri" x1="0" x2="100" y1="${yFri}" y2="${yFri}"/>
          <line class="bund" x1="0" x2="100" y1="${yBund}" y2="${yBund}"/>
          <path class="kurve" d="${sti}"/>
        </svg>
        <span class="kvt-dal-linje fri" style="top: ${yFri}%">${DAL_TEKST.fri}</span>
        <span class="kvt-dal-linje bund" style="top: ${yBund}%">${DAL_TEKST.bund}</span>
        <span class="kvt-dal-prik"></span>
      </div>
      <div class="kvt-dal-søjler" aria-hidden="true">
        <span class="kvt-søjle bevægelse"><i></i></span><span class="kvt-søjle træk"><i></i></span>
      </div>
      <p class="kvt-dal-akse"><span>${DAL_TEKST.lille}</span><span>${DAL_TEKST.stor}</span></p>
      <p class="kvt-dal-navne"><span class="bevægelse">${DAL_TEKST.bevægelse}</span><span class="træk">${DAL_TEKST.træk}</span></p>`;
    // Under skiltet, så skiltet står øverst, når det kommer frem midt i scenen
    vindue.insertBefore(el, $('kvSkilt'));
    return { el, prik: el.querySelector('.kvt-dal-prik'), bevægelse: el.querySelector('.bevægelse i'), træk: el.querySelector('.træk i'), tegnet: null };
  }
  function tegnMåler() {
    if (måler.el.hidden || måler.tegnet === kVis) return;
    måler.tegnet = kVis;
    const y = dalY(dalEnergi(kVis));
    måler.prik.style.left = `${(dalX(kVis) * 100).toFixed(2)}%`;
    måler.prik.style.top = `${(Math.max(0, y) * 100).toFixed(2)}%`;
    måler.prik.classList.toggle('over', y < 0);
    måler.prik.classList.toggle('bund', kVis === 1);
    const h = søjler(kVis);
    måler.bevægelse.style.height = `${(h.bevægelse * 50).toFixed(2)}%`;
    måler.træk.style.height = `${(h.træk * 50).toFixed(2)}%`;
    måler.bevægelse.classList.toggle('over', h.bevægelseOver);
    måler.træk.classList.toggle('over', h.trækOver);
  }
  // Målerens plads: til venstre i scenen på et bredt billede, øverst på et smalt (under skiltet). Svarer med den del af
  // scenen, måleren dækker, så kameraet kan stille atomet og trappen ved siden af.
  function placérMåler() {
    const r = vindue.getBoundingClientRect();
    const bred = r.width / Math.max(1, r.height) >= 1.15;
    const top = 18 + Math.max(30, $('kvSkilt')?.offsetHeight || 0);
    const b = bred ? THREE.MathUtils.clamp(r.width * 0.38, 220, 300) : Math.min(r.width - 20, 360);
    const venstre = bred ? 32 : (r.width - b) / 2; // (fri af knappen, der folder panelet)
    måler.el.classList.toggle('smal', !bred);
    måler.el.style.left = `${venstre}px`;
    måler.el.style.top = `${top}px`;
    måler.el.style.width = `${b}px`;
    const h = måler.el.offsetHeight;
    return bred ? { side: 'venstre', del: (venstre + b + 10) / r.width } : { side: 'top', del: (top + h + 6) / r.height };
  }

  // ---------- Kameraet: hele bordet set forfra, lidt oppefra (mere oppefra på et smalt billede) ----------
  const ret = new THREE.Vector3();
  const op = new THREE.Vector3();
  function udsnit() {
    const r = vindue.getBoundingClientRect();
    const forhold = r.height > 10 ? r.width / r.height : 1.5;
    const t = THREE.MathUtils.clamp((forhold - 0.7) / 0.9, 0, 1);
    const e = THREE.MathUtils.degToRad(30 - 12 * t);
    if (dal) return dalUdsnit(e);
    // På et smalt billede står strengen højere, så scenen fylder mere af højden (fra 3 op til 4,6 over bordet). I turens
    // trin "Elektronens trin" hænger den lille lige over skyen uden stolper, så de kan sammenlignes tæt på.
    const h = HØJDE + 1.6 * (1 - t);
    const lille = turTrin === 'trin';
    streng.sætHøjde(h);
    streng.visStolper(!lille);
    streng.gruppe.scale.setScalar(lille ? LILLE_STRENG : 1);
    if (lille) streng.gruppe.position.set(ATOM.x - (LÆNGDE * LILLE_STRENG) / 2, ATOM_Y + 1.5, ATOM.z);
    else streng.gruppe.position.copy(STRENG_START).setY(h);
    ret.set(0, Math.sin(e), Math.cos(e));
    op.set(0, Math.cos(e), -Math.sin(e));
    // I turen ser kameraet på det, trinet handler om (stilguiden B15): strengen, strengen med skinnen, atomet og trappen
    // med strengen øverst, atomet og trappen under farvelinjen eller skyen alene
    if (turTrin === 'farver') return udsnitMed(e, trappe.kasse().translate(ATOM), placérFarver());
    if (turTrin === 'bund') {
      const r = (TUR_DELE.bund.atomSkala * 0.27 * 1.25 + 0.15) * 1.15;
      const b = new THREE.Box3(new THREE.Vector3(-r, -r, -r), new THREE.Vector3(r, r, r)).translate(atomMidt);
      return udsnitMed(e, b, null);
    }
    const S = streng.gruppe.position;
    const kasse = turTrin === 'knips' ? new THREE.Box3(new THREE.Vector3(-0.5, -0.8, -0.3), new THREE.Vector3(LÆNGDE + 0.5, 0.75, 0.3)).translate(S)
      : turTrin === 'toner' ? new THREE.Box3(new THREE.Vector3(-1.0, SKINNE_Y - 0.5, -0.3), new THREE.Vector3(LÆNGDE + 0.6, 0.7, 0.4)).translate(S)
        : turTrin === 'trin' ? trappe.kasse().translate(ATOM).expandByPoint(tV.set(ATOM.x, ATOM_Y + 1.85, ATOM.z))
          : new THREE.Box3(new THREE.Vector3(-3.9, 0, -1.8), new THREE.Vector3(3.8, h + 0.5, 1.7));
    const midt = kasse.getCenter(new THREE.Vector3());
    const str = kasse.getSize(new THREE.Vector3());
    const hb = (str.x / 2) * 1.06;
    const hh = (str.y / 2) * Math.cos(e) + (str.z / 2) * Math.sin(e);
    gruppe.localToWorld(midt);
    midt.addScaledVector(op, hh * 0.1); // plads øverst til skiltet
    return { mål: midt, kasse: [hb * 1.02, hh * 1.22] };
  }
  // I dalen: atomet (med plads til den største sky) og trappen tæt på, ved siden af eller under måleren
  function dalUdsnit(e) {
    return udsnitMed(e, trappe.kasse().translate(ATOM), placérMåler());
  }
  // En kasse (i gruppens koordinater) tæt på, og plads: den del af scenen, en boks dækker ({ side, del }), eller null
  function udsnitMed(e, kasse, plads) {
    ret.set(0, Math.sin(e), Math.cos(e));
    op.set(0, Math.cos(e), -Math.sin(e));
    const midt = kasse.getCenter(new THREE.Vector3());
    const str = kasse.getSize(new THREE.Vector3());
    let hb = (str.x / 2) * 1.04;
    let hh = (str.y / 2) * Math.cos(e) + (str.z / 2) * Math.sin(e);
    gruppe.localToWorld(midt);
    hh *= 1.1;
    midt.addScaledVector(op, hh * 0.08); // plads øverst til skiltet
    if (!plads) {
      // (ingen boks)
    } else if (plads.side === 'venstre') {
      const ny = hb / (1 - plads.del);
      midt.x -= ny - hb;
      hb = ny;
    } else {
      const ny = hh / (1 - plads.del);
      midt.addScaledVector(op, ny - hh);
      hh = ny;
    }
    return { mål: midt, kasse: [hb, hh] };
  }
  function kamera({ straks = false, blødt = false } = {}) {
    if (!aktiv) return;
    const { kamera: k, styring } = verden;
    const { mål, kasse } = udsnit();
    if (blødt && !straks) {
      k.position.copy(styring.target).addScaledVector(ret, Math.max(k.position.distanceTo(styring.target), 6));
      styring.update();
      return fokusPå({ mål, kasse });
    }
    stopKamera();
    styring.target.copy(mål);
    const afstand = straks ? 16 : Math.max(k.position.distanceTo(mål), 6);
    k.position.copy(mål).addScaledVector(ret, afstand);
    styring.update();
    passerTilBoks(kasse[0], kasse[1]);
    if (straks || ROLIG) {
      k.position.copy(mål).addScaledVector(ret, verden.målAfstand ?? afstand);
      verden.målAfstand = null;
      styring.update();
    }
  }

  // ---------- Et tryk på atomet: Står elektronen højere end trin 1, falder den med det samme ----------
  function atomPåSkærm() {
    tV.copy(atomMidt);
    gruppe.localToWorld(tV).project(verden.kamera);
    const c = verden.renderer.domElement.getBoundingClientRect();
    return { x: c.left + ((tV.x + 1) / 2) * c.width, y: c.top + ((1 - tV.y) / 2) * c.height };
  }
  function lavTryk() {
    const lærred = verden.renderer.domElement;
    let ned = null;
    lærred.addEventListener('pointerdown', (h) => { if (aktiv && klar() && h.button <= 0) ned = { x: h.clientX, y: h.clientY, t: performance.now() }; });
    lærred.addEventListener('pointerup', (h) => {
      if (!aktiv || !ned) return;
      const kort = Math.hypot(h.clientX - ned.x, h.clientY - ned.y) < 8 && performance.now() - ned.t < 500;
      ned = null;
      if (!kort) return;
      const a = atomPåSkærm();
      if (Math.hypot(h.clientX - a.x, h.clientY - a.y) < TRYK_PX) return trykAtom();
      // Et tryk tæt på strengen giver et knips (turens første trin og laboratoriet)
      const u = kanKnipse() ? strengVed(h.clientX, h.clientY) : null;
      if (u != null) knips(u);
    });
  }
  const kanKnipse = () => !dal && (!turTrin || turTrin === 'knips');
  // Hvor langs strengen (0-1) et tryk rammer, eller null, hvis det er længere end KNIPS_PX fra strengen
  function strengVed(x, y) {
    const a = påSiden(iStreng(tA.set(0, 0, 0)));
    const b = påSiden(iStreng(tA.set(LÆNGDE, 0, 0)));
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const u = THREE.MathUtils.clamp(((x - a.x) * dx + (y - a.y) * dy) / Math.max(1, dx * dx + dy * dy), 0, 1);
    return Math.hypot(x - (a.x + u * dx), y - (a.y + u * dy)) <= KNIPS_PX ? THREE.MathUtils.clamp(u, 0.15, 0.85) : null;
  }
  // Et punkt i gruppens koordinater på skærmen (px fra sidens hjørne)
  function påSiden(punkt) {
    const c = verden.renderer.domElement.getBoundingClientRect();
    gruppe.localToWorld(tP.copy(punkt)).project(verden.kamera);
    return { x: c.left + ((tP.x + 1) / 2) * c.width, y: c.top + ((1 - tP.y) / 2) * c.height };
  }
  const tP = new THREE.Vector3();
  function knips(u = 0.5) {
    if (!aktiv) return;
    streng.knips(u);
    streng.blink?.();
    lyd.streng(1);
    if (turTrin === 'knips' && knipsTid < 0) {
      knipsTid = 0;
      visRing(null);
      forløbVink('');
      if (forløbVenter()) forløbRørt();
      tegnSkilt(true);
    }
  }
  function trykAtom() {
    const n = trappe.trin();
    // (i turen kun i trinet med farverne: Før det handler turen ikke om lyset, og bagefter er trappen væk)
    if (n <= 1 || trappe.springer() || dal || (turTrin && turTrin !== 'farver')) return;
    if (turTrin) {
      forløbVink('');
      if (forløbVenter()) forløbRørt();
    }
    venter = false;
    sidst = 'trin';
    falder(faldTil(n));
    tegnSkilt();
  }

  // ---------- Turen "Atomets toner" (Forløb-klodsen, teksterne i js/data/forloeb/kvante-toner.js) ----------
  // Pladserne for ringen (hvor man tager fat), målet og pilen i gruppens koordinater: midt på strengen, skinnens knop og
  // ende, elektronen på trappen, trin 3 og 5 på trappen ('mål3', 'mål5'), kernen og skyen
  // Et punkt i strengens gruppe til gruppens koordinater (strengen er mindre i trinet "Elektronens trin")
  const iStreng = (p) => p.multiplyScalar(streng.gruppe.scale.x).add(streng.gruppe.position);
  function ringPunkt(hvor, ud) {
    if (hvor === 'streng') return iStreng(streng.punkt('midt', ud));
    if (hvor === 'knop' || hvor === 'skinneSlut') return iStreng(streng.punkt(hvor, ud));
    if (hvor === 'markør' || hvor?.startsWith('mål')) return trappe.punkt(hvor, ud).add(ATOM);
    return ud.copy(atomMidt); // 'sky' og 'kerne'
  }
  const ringRadius = (hvor) => (hvor === 'streng' ? 0.42 : hvor === 'knop' ? 0.24 : hvor === 'markør' || hvor?.startsWith('mål') ? 0.2
    : hvor === 'kerne' ? 0.13 : trappe.skyRadius() * 1.25 + 0.15);
  function visRing(hvor) {
    if (hvor && hvor !== ringHvor) ringPuls = 1;
    ringHvor = hvor ?? null;
    ring.visible = Boolean(ringHvor);
    if (!ringHvor) {
      visMål(null);
      visPil(null);
    }
    if (!ringHvor && markør) {
      verden.renderer.domElement.style.cursor = '';
      markør = false;
    }
    if (aktiv) tegnRing(0);
  }
  function visMål(hvor) {
    målHvor = hvor ?? null;
    målRing.visible = Boolean(målHvor);
  }
  function visPil(til) {
    pilTil = til ?? null;
    pil.visible = Boolean(pilTil);
    pilTid = 0;
  }
  const tC = new THREE.Vector3();
  const tD = new THREE.Vector3();
  function tegnRing(dt) {
    if (ring.visible) {
      ringPunkt(ringHvor, ring.position);
      ring.quaternion.copy(verden.kamera.quaternion);
      ringPuls = Math.max(0, ringPuls - dt / 2.4);
      const puls = ROLIG || !ringPuls ? 0 : Math.max(0, Math.sin(ringPuls * Math.PI * 6)) * ringPuls;
      ring.scale.setScalar((ringRadius(ringHvor) / 0.215) * (1 + 0.45 * puls));
    }
    if (målRing.visible) {
      ringPunkt(målHvor, målRing.position);
      målRing.quaternion.copy(verden.kamera.quaternion);
      målRing.scale.setScalar(ringRadius(målHvor) / 0.215);
    }
    if (pil.visible && ring.visible) {
      // Prikkerne løber fra ringen hen mod målet (med "reducer bevægelse" står de stille)
      pilTid += dt;
      ringPunkt(ringHvor, tC);
      if (ringHvor === 'sky') tC.addScaledVector(kameraHøjre(tD), ringRadius('sky'));
      ringPunkt(pilTil, tD);
      if (ringHvor === 'knop') { tC.y += 0.22; tD.y += 0.22; }
      for (let i = 0; i < PIL_PRIKKER; i++) {
        const f = 0.14 + (0.72 * i) / (PIL_PRIKKER - 1);
        const p = pilPrikker[i];
        p.position.lerpVectors(tC, tD, f);
        const bølge = ROLIG ? 0.5 : Math.max(0, Math.cos(2 * Math.PI * (pilTid * 0.7 - f))) ** 6;
        p.material.opacity = 0.35 + 0.65 * bølge;
        p.scale.setScalar(0.1 + 0.07 * bølge);
      }
    }
  }
  // Ringens midte og radius på skærmen (px fra sidens hjørne)
  const tA = new THREE.Vector3();
  const tB = new THREE.Vector3();
  function grebSkærm(hvor) {
    const c = verden.renderer.domElement.getBoundingClientRect();
    gruppe.localToWorld(ringPunkt(hvor, tA));
    tB.setFromMatrixColumn(verden.kamera.matrixWorld, 0).multiplyScalar(ringRadius(hvor)).add(tA);
    tA.project(verden.kamera);
    tB.project(verden.kamera);
    const x = c.left + ((tA.x + 1) / 2) * c.width;
    const y = c.top + ((1 - tA.y) / 2) * c.height;
    return { x, y, r: Math.abs(tB.x - tA.x) * c.width / 2 };
  }
  const nærGreb = (hvor, x, y) => { const g = grebSkærm(hvor); return Math.hypot(x - g.x, y - g.y) <= Math.max(GREB_PX, g.r + 14); };
  // Det, man kan tage fat i lige nu: knoppen (turens trin med skinnen), skyen (turens sidste trin) eller elektronen på
  // trappen (laboratoriet og turens trin med trappen, også når trinet er gjort, stilguiden B1)
  function grebVed(x, y) {
    if (!aktiv || !klar() || dal) return null;
    if (turTrin === 'toner') return nærGreb('knop', x, y) ? 'knop' : null;
    if (turTrin === 'bund') return nærGreb('sky', x, y) ? 'sky' : null;
    if ((!turTrin || turTrin === 'trin' || turTrin === 'farver') && styrke.trappe > 0.5) return nærGreb('markør', x, y) ? 'markør' : null;
    return null;
  }

  // Trækket: knoppen langs skinnen, elektronen fra trin til trin (aldrig midt imellem) eller skyen ind mod kernen
  function lavTræk() {
    const lærred = verden.renderer.domElement;
    lærred.addEventListener('pointerdown', (h) => {
      if (træk || h.button > 0) return;
      const hvad = grebVed(h.clientX, h.clientY);
      if (!hvad) return;
      const a = atomPåSkærm();
      træk = { id: h.pointerId, hvad, x0: h.clientX, y0: h.clientY, flyttet: false, d0: Math.max(24, Math.hypot(h.clientX - a.x, h.clientY - a.y)) };
      verden.styring.enabled = false;
      lærred.setPointerCapture?.(h.pointerId);
      h.stopImmediatePropagation();
      h.preventDefault();
      if (turTrin) {
        turRørt = true;
        forløbVink('');
        if (forløbVenter()) forløbRørt();
      }
      visMigKø = null;
      if (hvad === 'sky') { glide = SKY_TID; visMigKlem = -1; }
    }, { capture: true });
    lærred.addEventListener('pointermove', (h) => {
      if (træk && h.pointerId === træk.id) return flytTræk(h.clientX, h.clientY);
      // Musen over det, man kan tage fat i: markøren viser, hvordan det trækkes (kun på pc)
      if (!aktiv || træk || h.pointerType !== 'mouse') return;
      const hvad = grebVed(h.clientX, h.clientY);
      if (hvad || markør) lærred.style.cursor = hvad ? ({ knop: 'ew-resize', markør: 'ns-resize' }[hvad] ?? 'grab') : '';
      markør = Boolean(hvad);
    });
    const slip = (h) => { if (træk && h.pointerId === træk.id) slipTræk(true); };
    lærred.addEventListener('pointerup', slip);
    lærred.addEventListener('pointercancel', slip);
  }
  function flytTræk(x, y) {
    if (Math.hypot(x - træk.x0, y - træk.y0) > 6) træk.flyttet = true;
    if (træk.hvad === 'knop') {
      // Fingeren projiceret på skinnen (på skærmen): 0 ved "Langsomt", 1 ved "Hurtigt"
      const a = påSiden(iStreng(streng.skinnePunkt(0, tA)));
      const b = påSiden(iStreng(streng.skinnePunkt(1, tA)));
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const u = THREE.MathUtils.clamp(((x - a.x) * dx + (y - a.y) * dy) / Math.max(1, dx * dx + dy * dy), 0, 1);
      toneSkyderEl.value = String(u * 100);
      sætTone(tone(u * 100));
    } else if (træk.hvad === 'markør') {
      // Det trin, hvis plads på skærmen er nærmest fingeren (trinene foroven ligger tæt i højden, men forskudt til siden)
      let m = trappe.trin();
      let bedst = Infinity;
      let her = Infinity;
      for (let n = 1; n <= TRIN_HØJST; n++) {
        const p = påSiden(trappe.punkt(`mål${n}`, tA).add(ATOM));
        const d = Math.hypot(x - p.x, y - p.y);
        if (n === trappe.trin()) her = d;
        if (d < bedst) { bedst = d; m = n; }
      }
      if (m !== trappe.trin() && bedst < her - 4) flytElektron(m);
    } else {
      const a = atomPåSkærm();
      klem(THREE.MathUtils.clamp(Math.hypot(x - a.x, y - a.y) / træk.d0, KLEM_MIN, 1));
    }
  }
  // Fingeren holder elektronen: op giver den energi (en hvid streg på trappen), ned tager den igen. Intet lys, før man slipper.
  function flytElektron(m) {
    const n = trappe.trin();
    if (m === n) return;
    if (m > n) {
      trappe.løft(m, null);
      lyd.spring(true);
    } else trappe.sæt(m);
    fald = null;
    absorber = 0;
    faldTid = 0;
    venter = true;
    sidst = 'trin';
    titel = skiltTekst({ sidst: 'trin', løftTil: m }).titel;
    if (turTrin === 'trin') streng.stående(m);
    tegnSkilt();
    panel(true);
  }
  function klem(k) {
    v.k = k;
    klemtMin = Math.min(klemtMin, k);
    tegnSkilt();
  }
  // Fingeren slipper. fang: Er man ikke nået målet, kommer et vink med det samme (stilguiden B5)
  function slipTræk(fang = false) {
    if (!træk) return;
    const t = træk;
    træk = null;
    verden.styring.enabled = true;
    if (!fang || !aktiv) return;
    if (t.hvad === 'knop') {
      if (turTrin === 'toner' && fundet.size < 3 && !buer(v.t)) forløbVink('Træk videre, til strengen svinger kraftigt.');
    } else if (t.hvad === 'markør') {
      const n = trappe.trin();
      if (turTrin === 'trin') {
        // Elektronen bliver på trinet (turen handler om trinene, ikke om lyset endnu)
        venter = true;
        if (n >= 3) nåetTrin = true;
        else forløbVink('Helt op til den gule ring på trin 3.');
      } else if (!t.flyttet) {
        // Et tryk på elektronen: Den falder med det samme
        venter = false;
        trykAtom();
      } else {
        venter = false;
        vent = turTrin ? FARVE_VENT : VENT;
      }
    } else if (t.hvad === 'sky') {
      v.k = 1;
      glide = BREDER_TID;
      if (klemtMin <= KLEM_NÅET) slippet = true;
      else forløbVink('Klem mere: helt ind mod kernen.');
      tegnSkilt();
    }
  }

  // Skiltet øverst i midten under turen: hvad scenen viser, og hvad der lige er sket
  let turRørt = false;
  let turSkiltNy = false;
  function turTitel() {
    if (turTrin === 'knips') return knipsTid >= 0 ? 'Strengen svinger i én bue' : TUR_SKILT.knips;
    if (turTrin === 'toner') return turRørt || fundet.size ? skiltTekst({ sidst: 'tone', t: v.t }).titel : TUR_SKILT.toner;
    if (turTrin === 'trin') return turRørt ? `Elektronen står på trin ${trappe.trin()}` : TUR_SKILT.trin;
    if (turTrin === 'bund') return slippet ? 'Skyen breder sig ud igen' : klemtMin < 0.97 ? 'Skyen er klemt' : TUR_SKILT.bund;
    return TUR_SKILT[turTrin] ?? titel;
  }

  // Hvert billede, mens turen kører: ringen, det, man finder, og "Næste ›"
  function opdaterTur(dt) {
    if (ring.visible && DEL.trin[turTrin]?.færdig()) visRing(null); // (som bakkens ring: væk, når trinet er gjort)
    tegnRing(dt);
    if (knipsTid >= 0) knipsTid += dt;
    if (farverFundet.size >= 3) farveTid += dt;
    if (turTrin === 'toner') {
      streng.sætKnop(toneSkyder(v.t));
      if (visMigToner) {
        visMigToner.tid -= dt;
        if (visMigToner.tid <= 0) {
          const n = visMigToner.kø.shift();
          if (n == null) visMigToner = null;
          else {
            sætTone(n);
            fundetTone(n);
            visMigToner.tid = VIS_MIG_TONE;
          }
        }
      }
      const n = buer(v.t);
      if (n && !fundet.has(n) && streng.udsving() >= FUNDET_UDSVING) fundetTone(n);
    } else if (visMigKø) {
      visMigKø.tid -= dt;
      if (visMigKø.tid <= 0) {
        const m = visMigKø.kø.shift();
        if (m == null) visMigKø = null;
        else if (turTrin === 'trin') {
          visMigKø.tid = VIS_MIG_SPRING;
          flytElektron(m);
          if (m >= 3) nåetTrin = true;
        } else {
          visMigKø.tid = VIS_MIG_FARVE;
          if (trappe.trin() === m && !trappe.springer()) trykAtom();
          else {
            flytElektron(m);
            venter = false;
            vent = FARVE_VENT;
          }
        }
      }
    } else if (visMigKlem >= 0) {
      // "Næste ›" klemmer skyen til 0,45 på 0,8 s og slipper den
      visMigKlem += dt;
      if (visMigKlem < 0.8) klem(1 - 0.55 * (visMigKlem / 0.8));
      else if (visMigKlem >= 1.1) {
        visMigKlem = -1;
        v.k = 1;
        glide = BREDER_TID;
        slippet = true;
        tegnSkilt();
      }
    }
  }
  function fundetTone(n) {
    if (fundet.has(n)) return;
    fundet.add(n);
    streng.markér(n, toneSkyder(n));
    streng.blink?.();
    if (fundet.size >= 3) visRing(null);
    tegnSkilt();
  }
  // Et fald i trinet med farverne: ned til trin 2 tænder en streg i farvelinjen, ned til trin 1 er ultraviolet
  function fundetFarve(n, m) {
    if (n === 2 && m === 1) {
      const første = !uvSet;
      uvSet = true;
      tegnFarver(første ? 'uv' : null);
      return;
    }
    if (m !== 2 || n < 3 || farverFundet.has(n)) return;
    farverFundet.add(n);
    tegnFarver(n);
    tegnSkilt();
    // Efter den første farve viser målet og pilen vejen højere op
    if (farverFundet.size === 1 && ring.visible) {
      visMål('mål5');
      visPil('mål5');
    }
  }

  // ---------- Farvelinjen "Lyset fra hydrogen" (turens trin med farverne) ----------
  // En mørk linje med en svag farveskala forneden (rødt til venstre, violet til højre) og en streg for hver farve, man har
  // fundet. Ultraviolet står uden for linjen, gråt og stiplet, for det er ikke en farve (orkestratoren 6. december 2026).
  function lavFarver() {
    const el = document.createElement('div');
    el.className = 'kvt-farver';
    el.hidden = true;
    const rgb = (nm) => lysFarve(nm).map((c) => Math.round(Math.min(1, c) * 255)).join(' ');
    const akse = [];
    for (let i = 0; i <= 16; i++) akse.push(`rgb(${rgb(700 - i * 20)}) ${(i * 100) / 16}%`);
    const linjer = [3, 4, 5, 6].map((n) => {
      const nm = springNm(n, 2);
      return `<i data-fra="${n}" style="left: ${((700 - nm) / 3.2).toFixed(1)}%; --farve: rgb(${rgb(nm)})" hidden></i>`;
    }).join('');
    el.innerHTML = `<span class="kvt-farver-linje"><b style="background: linear-gradient(to right, ${akse.join(', ')})"></b>${linjer}</span>`
      + '<span class="kvt-farver-uv" hidden>ultraviolet: kan ikke ses</span>';
    vindue.insertBefore(el, $('kvSkilt'));
    return { el, linjer: Object.fromEntries([...el.querySelectorAll('i')].map((i) => [i.dataset.fra, i])), uv: el.querySelector('.kvt-farver-uv') };
  }
  function tegnFarver(ny = null) {
    for (const [fra, i] of Object.entries(farveLinje.linjer)) i.hidden = !farverFundet.has(Number(fra));
    farveLinje.uv.hidden = !uvSet;
    const el = ny === 'uv' ? farveLinje.uv : ny ? farveLinje.linjer[ny] : null;
    // Et glimt, når en ny streg (eller ultraviolet) kommer frem (wow-runden, ikke med "reducer bevægelse")
    if (el && !ROLIG) el.animate?.([{ transform: 'scaleY(1.5)', filter: 'brightness(2.2)' }, { transform: 'none', filter: 'none' }], { duration: 1000, easing: 'ease-out' });
  }
  // Øverst i midten under skiltet. Svarer med den del af scenens højde, linjen dækker (til kameraet).
  function placérFarver() {
    const r = vindue.getBoundingClientRect();
    const top = 18 + Math.max(30, $('kvSkilt')?.offsetHeight || 0);
    const b = Math.min(r.width - 24, 400);
    farveLinje.el.style.left = `${(r.width - b) / 2}px`;
    farveLinje.el.style.top = `${top}px`;
    farveLinje.el.style.width = `${b}px`;
    const h = farveLinje.el.offsetHeight || 34;
    return { side: 'top', del: (top + h + 8) / Math.max(1, r.height) };
  }

  function startTur() {
    if (!aktiv) return;
    startForløb(TONER, DEL);
  }
  // Et trin starter: Ringen er væk, intet trækkes, lampen er slukket, elektronen er på trin 1, og skyen har sin størrelse
  function trinStart(id) {
    turTrin = id;
    slipTræk();
    visRing(null);
    fundet.clear();
    farverFundet.clear();
    uvSet = false;
    knipsTid = -1;
    nåetTrin = slippet = turRørt = false;
    klemtMin = 1;
    farveTid = 0;
    venter = false;
    visMigToner = visMigKø = null;
    visMigKlem = -1;
    forladDal();
    v.k = kVis = 1;
    glide = SKY_TID;
    trappe.sætSkala(1);
    lysTil = false;
    // Strengen: motoren og skinnen kun i trinet med skinnen, og knoppen starter ved "Langsomt"
    streng.visMotor(id === 'toner');
    streng.visSkinne(id === 'toner');
    streng.nulstilSkinne();
    const t0 = id === 'toner' ? tone(0) : START.t;
    if (v.t !== t0) sætTone(t0);
    streng.nulstil();
    trappe.nulstil();
    fald = null;
    løftetAfLys = 0;
    vent = pause = absorber = faldTid = 0; // (også mærket fra det forrige trins fald)
    farveLinje.el.hidden = id !== 'farver';
    tegnFarver();
    turSkiltNy = true;
  }
  function visAlt() {
    visStyring();
    tegnStråle();
    tegnSkilt(true);
    panel(true);
  }

  const DEL = {
    trin: {
      knips: {
        // Kun strengen mellem to stolper. Ringen står midt på strengen.
        start: () => {
          trinStart('knips');
          visRing('streng');
          visAlt();
          kamera({ blødt: true });
        },
        færdig: () => knipsTid >= KNIPS_SE,
        mærke: 'Én bue',
        visMig: () => knips(0.5),
      },
      toner: {
        // Motoren og skinnen: knoppen i ringen ved "Langsomt" og pilen mod "Hurtigt"
        start: () => {
          trinStart('toner');
          streng.sætKnop(toneSkyder(v.t));
          visRing('knop');
          visPil('skinneSlut');
          visAlt();
          kamera({ blødt: true });
        },
        færdig: () => fundet.size >= 3,
        mærke: '3 toner',
        visMig: () => { visMigToner = { kø: [1, 2, 3].filter((n) => !fundet.has(n)), tid: 0 }; },
      },
      trin: {
        // Atomet og trappen, og strengen øverst med lige så mange buer, som elektronen har trin. Ringen om elektronen,
        // målet på trin 3 og pilen imellem.
        start: () => {
          trinStart('trin');
          streng.stående(1);
          venter = true;
          visRing('markør');
          visMål('mål3');
          visPil('mål3');
          visAlt();
          kamera({ blødt: true });
        },
        færdig: () => nåetTrin,
        mærke: 'Energitrin',
        visMig: () => { visMigKø = { kø: [2, 3].filter((n) => n > trappe.trin()), tid: 0 }; },
      },
      farver: {
        // Elektronen venter på trin 3, og farvelinjen er tom
        start: () => {
          trinStart('farver');
          trappe.sæt(3);
          venter = true;
          visRing('markør');
          visAlt();
          kamera({ blødt: true });
        },
        færdig: () => farverFundet.size >= 3 && farveTid >= FARVE_SE,
        mærke: '3 farver',
        visMig: () => {
          const mangler = [3, 4, 5, 6].filter((n) => !farverFundet.has(n)).slice(0, Math.max(0, 3 - farverFundet.size));
          visMigKø = { kø: mangler, tid: 0 };
        },
      },
      bund: {
        // Kun skyen og kernen. Ringen om skyen, målet om kernen og pilen imellem.
        start: () => {
          trinStart('bund');
          visRing('sky');
          visMål('kerne');
          visPil('kerne');
          visAlt();
          kamera({ blødt: true });
        },
        færdig: () => klemtMin <= KLEM_NÅET && slippet && kVis >= 0.97,
        mærke: 'Det nederste trin',
        visMig: () => { visMigKlem = 0; },
      },
    },
    layout: () => kamera({ blødt: true }),
    // Faktagrundlaget afsnit 2 (Wikipedia "Bohr model"): Bohr satte trinene som en regel i 1913. Schrödingers bølgeligning (1926)
    // viste hvorfor (Heisenbergs matrixmekanik fra 1925 bruger ingen bølger, så han er ikke nævnt her)
    slutTekst: () => 'I 1913 bestemte Niels Bohr, at elektronen kun kan have bestemte energier, uden at kunne sige hvorfor. Forklaringen kom i 1926, da Erwin Schrödinger viste, at elektronens bølge kun kan have bestemte former.',
    veje: [
      { tekst: 'Leg frit med strengen og trappen', primær: true, her: true, gør: () => requestAnimationFrame(() => kamera({ blødt: true })) },
      { tur: 'bakken', gør: startBakken },
      // Værkstedet med "Elektronsky" slået til (den gemte visning, js/atom.js)
      { tekst: 'Se skyerne i 3D', gør: () => { gemVisning('sky'); location.hash = '#vaerksted'; } },
      { tekst: HVORFOR.tonerTid.spørgsmål, hvorfor: 'tonerTid' },
    ],
    // Laboratoriet bagefter: som efter "Forfra" (lampen tændt, motoren, elektronen på trin 1, skyen ved bunden)
    slut: () => {
      turTrin = null;
      slipTræk();
      visRing(null);
      farveLinje.el.hidden = true;
      if (aktiv) {
        forfra();
        kamera({ blødt: true });
      } else nulstil();
      efterTur();
    },
  };

  // ---------- Panelerne ----------
  function visStyring() {
    toneSkyderEl.value = String(toneSkyder(v.t));
    farveSkyderEl.value = String(v.s);
    skySkyderEl.value = String(skySkyder(v.k));
  }

  // Højre panel: titel, tekst og ét tal (strengens svingninger, lysets bølgelængde eller lyset fra faldet)
  function panel(straks = false) {
    if (!aktiv) return;
    const n = trappe.trin();
    let nøgle = 'streng';
    let tal = { navn: 'Svingninger i sekundet', værdi: svingninger(v.t).toFixed(1).replace('.', ',') };
    if (sidst === 'tone' && buer(v.t)) nøgle = 'resonans';
    else if (sidst === 'lys') {
      nøgle = løftetAfLys ? (løftetFra === 1 ? 'løfterUv' : 'løfter') : 'igennem';
      tal = panelTal({ nm: v.nm });
    } else if (sidst === 'sky') {
      nøgle = dalSted(v.k);
      tal = panelTal({ k: v.k });
    } else if (sidst === 'trin') {
      nøgle = fald ? 'fald' : 'løftet';
      tal = fald ? panelTal({ fald }) : { navn: 'Elektronens trin', værdi: String(n) };
    }
    const p = nøgle === 'løftet'
      ? { titel: 'Elektronen er løftet', tekst: 'Den har fået energi og står på et højere trin. Om lidt falder den af sig selv ned igen og sender lys ud.' }
      : panelTekst(nøgle, { t: v.t, løft: løftetAfLys, fra: løftetFra, fald });
    const tegn = `${nøgle}|${p.titel}|${p.tekst}|${tal.navn}|${tal.værdi}`;
    if (tegn === panelTegnet && !straks) return;
    panelTegnet = tegn;
    $('kvTitel').textContent = p.titel;
    $('kvTekst').textContent = p.tekst;
    const dl = $('kvTal');
    dl.hidden = false;
    dl.innerHTML = '<div><dt></dt><dd></dd></div>';
    dl.querySelector('dt').textContent = tal.navn;
    dl.querySelector('dd').textContent = tal.værdi;
  }

  return {
    gruppe,
    start,
    stop,
    nulstil,
    opdater,
    kamera,
    aktiv: () => aktiv,
    startTur,
    turKører: () => kørerForløb() === TONER.id,
    // Til tests (?test): atomlabTest.kvante.toner
    testAdgang: () => ({
      synlig: () => gruppe.visible,
      // Apparaterne fra Blender (null med ?toner=gammel): er de på, lampens lys lige nu (0-1), og modellens billeder
      blender: () => (VIL_HAVE ? { på: Boolean(ny), lys: ny?.lysNu(), teksturer: ny?.teksturer() ?? [], lampe: bordlampe.tilstand() } : null),
      valg: () => ({ ...v, trin: trappe.trin(), sidst }),
      // Som skyderne (tonen fra 0-100 og farven fra 0-1000), og direkte med en tone eller en bølgelængde
      toneSkyder: (x) => { toneSkyderEl.value = String(x); toneSkyderEl.dispatchEvent(new Event('input')); },
      farveSkyder: (x) => { farveSkyderEl.value = String(x); farveSkyderEl.dispatchEvent(new Event('input')); },
      sætTone: (t) => sætTone(t),
      sætNm: (nm) => sætLys(lysSkyder(nm)),
      løft: (m) => løft(m),
      trykAtom: () => trykAtom(),
      atomPunkt: () => atomPåSkærm(),
      // Skyens radius på skærmen (px) for en afstand i Bohr-radier (til målet "ca. 100 mio. gange større" i faktatjekket)
      skyPx: (rBohr) => {
        const a = påSiden(atomMidt);
        const b = påSiden(tA.copy(atomMidt).addScaledVector(kameraHøjre(tB), SKY * Math.cbrt(rBohr) * atomSkala));
        return Math.hypot(b.x - a.x, b.y - a.y);
      },
      forfra: () => forfra(),
      streng: () => ({ udsving: streng.udsving(), knuder: streng.knuder(), buer: buer(v.t), tone: streng.tone() }),
      trappe: () => ({ trin: trappe.trin(), springer: trappe.springer(), ringe: trappe.ringe(), sky: trappe.skyRadius(), vent, pause, absorber }),
      stråle: () => ({ iAtom: strålIAtom(), uv: !synlig(v.nm), nm: v.nm, plet: plet.visible, farve: kerne.material.color.toArray() }),
      fald: () => fald && [...fald],
      snit: () => trappe.snit(),
      // Dalen: skyderen for skyens størrelse (0-100) og direkte med k = a/a₀
      skySkyder: (x) => { skySkyderEl.value = String(x); skySkyderEl.dispatchEvent(new Event('input')); },
      sætSky: (k) => sætSky(k),
      dal: () => {
        const b = måler.el.getBoundingClientRect();
        const p = måler.prik.getBoundingClientRect();
        return {
          dal, k: v.k, kVis, styrke: dalStyrke, sky: trappe.skyRadius(), skyder: Number(skySkyderEl.value), streng: streng.gruppe.visible, stråle: stråle.visible,
          måler: måler.el.hidden ? null : { left: b.left, right: b.right, top: b.top, bottom: b.bottom, opacity: Number(måler.el.style.opacity) },
          prik: { x: (p.left + p.right) / 2 - b.left, y: (p.top + p.bottom) / 2 - b.top, over: måler.prik.classList.contains('over') },
          søjler: { bevægelse: parseFloat(måler.bevægelse.style.height), træk: parseFloat(måler.træk.style.height) },
        };
      },
      // Turen: trinet, ringen og grebets plads på skærmen (til et rigtigt træk med musen), og det, trinet tæller
      tur: () => ({
        trin: turTrin, ring: ringHvor, mål: målHvor, pil: pilTil, lys: lysTil, fundet: [...fundet].sort(), farver: [...farverFundet].sort(), uv: uvSet,
        knips: knipsTid, nåetTrin, klemtMin, slippet, venter, træk: Boolean(træk), styring: verden.styring.enabled,
        dele: { ...styrke }, motor: streng.motor(), skinne: streng.skinne(), buer: streng.buer(), uro: trappe.uro(), kVis,
      }),
      greb: () => (ringHvor ? grebSkærm(ringHvor) : null),
      // Pladser på skærmen (til rigtige træk og tryk med musen): et trin på trappen, et sted langs strengen eller skinnen
      trinPunkt: (n) => påSiden(trappe.punkt(`mål${n}`, tA).add(ATOM)),
      strengPunkt: (u) => påSiden(iStreng(tA.set(u * LÆNGDE, 0, 0))),
      skinnePunkt: (u) => påSiden(iStreng(streng.skinnePunkt(u, tA))),
      farvelinje: () => {
        const b = farveLinje.el.getBoundingClientRect();
        return { synlig: !farveLinje.el.hidden, linjer: Object.entries(farveLinje.linjer).filter(([, i]) => !i.hidden).map(([fra]) => Number(fra)), uv: !farveLinje.uv.hidden, left: b.left, right: b.right, top: b.top, bottom: b.bottom };
      },
      mærker: () => Object.fromEntries(Object.entries(mærker).map(([k, el]) => [k, el.hidden ? '' : el.textContent])),
      mærkeKasser: () => Object.values(mærker).filter((el) => !el.hidden).map((el) => { const b = el.getBoundingClientRect(); return { hvad: el.dataset.mærke, left: b.left, right: b.right, top: b.top, bottom: b.bottom }; }),
      spol(sek) {
        for (let t = 0; t < sek; t += 0.05) opdater(0.05, t);
      },
    }),
  };
}

// Striber på tværs af strålen (til ultraviolet: lilla streger, der løber, fordi lyset ikke kan ses)
function lavStriber() {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 32;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(255,255,255,1)';
  g.fillRect(0, 0, 4, 18);
  g.fillStyle = 'rgba(255,255,255,0.08)';
  g.fillRect(0, 18, 4, 14);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Toner nogle ting ud og ind (a: 0 væk, 1 som før): materialernes gennemsigtighed ganges med a, og under 0,001 er de væk
function lavToning(objekter, ekstra = []) {
  const mats = new Map();
  const tag = (m) => { if (m && !mats.has(m)) mats.set(m, { opacity: m.opacity, transparent: m.transparent }); };
  for (const o of objekter) o.traverse((x) => { for (const m of [].concat(x.material ?? [])) tag(m); });
  for (const m of ekstra) tag(m);
  let før = 1;
  return (a) => {
    if (a === før) return;
    før = a;
    for (const [m, f] of mats) {
      const gennemsigtig = f.transparent || a < 1;
      if (m.transparent !== gennemsigtig) { m.transparent = gennemsigtig; m.needsUpdate = true; }
      m.opacity = f.opacity * a;
    }
    for (const o of objekter) o.visible = a > 0.001;
  };
}
