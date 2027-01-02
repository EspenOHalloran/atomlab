// Kvantefysik, scenen "Bakken" (forløb 3 "Gennem bakken", PR B1 i docs/plan-kvante-forloeb-2-3.md): laboratoriet, hvor
// man skyder kugler, protoner og elektroner mod en bakke, de ikke har energi nok til at komme over. Kuglen vender altid,
// protonen slipper en sjælden gang igennem (tunneleffekten), og elektronen næsten altid. Tegningen står i
// js/kvante/bakke.js, modellen og teksterne i js/data/kvante-bakke.js. js/kvante.js skifter mellem bænken og bakken og
// giver skiltet øverst i midten (js/kvante/skilt.js).
// "Skyd" virker som på bænken: mens knappen holdes nede, og hurtigere og hurtigere. "Vis bølgen" tegner bølgen for én ad
// gangen (de andre lander, når deres egen, usynlige bølge når frem).
// Turen "Gennem bakken" (B2, teksterne i js/data/forloeb/kvante-bakken.js) står her med sin egen DEL, som knaldgassen i
// Ild: trin 3 trækker i bakkens kant ved den gule ring, og trin 4 er Solens bakke, hvor linjen er temperaturen.
// Kanten kan også trækkes i laboratoriet (det samme som skyderen "Bakkens tykkelse").

import * as THREE from 'three';
import { verden, passerTilBoks, fokusPå, stopKamera, begrænsDrejning, ROLIG } from './scene3d.js';
import { lyd } from './lyd.js';
import { lavKontakt } from './kontakt.js';
import { HVORFOR } from './data/hvorfor.js';
import { øvelse } from './paneler.js';
import { lavBakke, DYBDE } from './kvante/bakke.js';
import { lavLampe } from './kvante/lampe.js';
import { lavHentModel } from './blender/hent.js';
import { klargør } from './kvante/klargoer.js';
import { startForløb, forløbVenter, forløbRørt, forløbVink, kørerForløb } from './forloeb.js';
import { BAKKEN } from './data/forloeb/kvante-bakken.js';
import {
  STANDARD, GRÆNSER, SLAGS, PANEL, panelNøgle, CHANCE_NAVN, MÅLT_FØR_CHANCE, chance, chanceTekst, skiltTekst, tælTekst, MÆRKER,
  vejTekst, BAKKE_KORT, pakkeTider, FLYVETID, overToppen, tilfældig, ENERGI, BREDDE, SOL, solValg, solEnergi, solTemp, KANT_MÅL,
  TEMP_MÅL, linjeTekst,
} from './data/kvante-bakke.js';

const $ = (id) => document.getElementById(id);
const FARVE = { kugle: [1.1, 1.1, 1.15], proton: [1.5, 0.55, 0.4], elektron: [0.45, 0.9, 1.4] }; // prikkerne
const BØLGE = { proton: [1.05, 0.6, 0.42], elektron: [0.35, 0.82, 1.2] }; // bølgebåndet
const HØJST_PR_SEK = 40;
const KUGLER_PR_SEK = 4;
// Turen: så mange skal være landet i trin 1, 2, 3 og 4 (i trin 4 også mindst én, der smeltede sammen)
const TUR_MÅL = { kugle: 10, proton: 100, tyk: 100, solen: 40 };
const GREB_PX = 46; // så tæt på ringen (i px på skærmen) kan man tage fat
// Alle får apparaterne fra Blender og bakken af lys (js/kvante/bakke-blender.js). De gamle former (js/kvante/bakke.js) er nødløsningen, hvis de
// ikke kan hentes, og ?bakke=gammel viser dem altid og henter intet (til at sammenligne, tests/vaerktoejer/bakke-billeder.mjs)
const VIL_HAVE = new URLSearchParams(location.search).get('bakke') !== 'gammel';
// Lampen over bordet (kun sammen med apparaterne fra Blender), og hvor meget den er dæmpet (0-1), så bølgen, linjen og bakken er det lyseste. Kuglerne får mere lys: De er ting
const BORDLAMPE = { pos: [-5, 7.6, 4.4], mål: [-0.2, 0, 0], styrke: 7, vinkel: 0.62 };
const DÆMPET = { kugle: 0.2, bølge: 0.5, sol: 0.65 };

// vindue: #kvanteVindue. skilt: skiltet øverst i midten. ikoner: bølge, prik og kugle (som bænkens mærker).
// efterTur: kaldes, når turen slutter (listen får ✓). startStriber: starter bænkens tur ("Næste tur").
export function lavBakkeDel({ vindue, skilt, ikoner, efterTur = () => {}, startStriber }) {
  const bakke = lavBakke();
  bakke.gruppe.visible = false;
  verden.scene.add(bakke.gruppe);
  const LAB = { slags: 'proton', ...STANDARD, bølgen: true, energi: ENERGI, sol: false };
  const v = { ...LAB };
  let aktiv = false;
  let rng = tilfældig(1);
  let holder = false;
  let holdTid = 0;
  let rest = 0;
  let kø = 0;
  let køFart = 20;
  let selvMål = 0; // programmet holder selv "Skyd" nede, til så mange er landet (turen i B2 og testene)
  let påVej = []; // { tid, side, r, glimt }: protoner og elektroner, der lander om lidt
  let tilbage = 0;
  let igennem = 0;
  let panelTegnet = '';
  let panelTid = 0;
  let turTrin = null; // trinet i turen, der kører (eller null)
  let træk = null; // { id, hvor: 'kant' | 'linje' } mens man trækker
  let fingerHolder = false; // "Skyd" i turens linje holdes nede

  // ---------- Apparaterne fra Blender (ikke med ?bakke=gammel) ----------
  // De hentes, når scenen åbnes første gang. Imens er scenen skjult, opdater venter, og kommer de ikke i tide, vises de gamle former uden lampen
  let ny = null; // modellen, når den er på
  let kopier = null; // til shaderne på forhånd (klargoer.js)
  let henter = null;
  let rullede = false; // var der kugler på banen i sidste billede? (så regnes skyggen igen)
  const bordlampe = VIL_HAVE ? lavLampe(bakke.gruppe, BORDLAMPE) : null;
  const hentModel = () => lavHentModel({
    navn: 'Bordet', tekst: 'Henter bordet …', hent: () => import('./kvante/bakke-blender.js').then((m) => m.hentPynt()),
    gruppe: bakke.gruppe, aktiv: () => aktiv, vis: () => frem(),
    klæd(p) { ny = p; bakke.klædOm(p); kopier = klargør(bakke.gruppe, { teksturer: p.teksturer() }); },
  });
  const klar = () => bakke.gruppe.visible; // falsk, mens modellen hentes
  function frem() {
    bakke.gruppe.visible = true;
    kopier?.removeFromParent();
    if (bordlampe && !ny) { bordlampe.sluk(); bordlampe.lys.visible = false; } // (de gamle former har ingen lampe)
    tegnLampe(0, true);
    if (!aktiv) return;
    kamera({ straks: !turTrin, blødt: Boolean(turTrin) });
    tegnMærker();
  }
  function tegnLampe(dt, straks = false) {
    if (!ny) return;
    bordlampe.opdater(straks ? 100 : dt, DÆMPET[v.sol ? 'sol' : v.slags === 'kugle' ? 'kugle' : 'bølge']);
    ny.lys(bordlampe.lys.intensity / BORDLAMPE.styrke);
    const ruller = bakke.iLuften() > 0;
    if (straks || ruller || rullede) bordlampe.nytSkygge();
    rullede = ruller;
  }

  // ---------- Mærkerne i scenen: fangernes navne, linjen, bakken og det, der er på vej ----------
  const mærker = {};
  for (const hvad of ['tilbage', 'igennem', 'linje', 'bakke', 'vej', 'kant']) {
    const el = document.createElement('p');
    el.className = `kvb-mærke ${hvad}`;
    el.dataset.mærke = hvad;
    el.hidden = true;
    if (hvad === 'vej') el.innerHTML = '<i aria-hidden="true"></i><span></span>';
    else el.textContent = MÆRKER[hvad] ?? '';
    vindue.append(el);
    mærker[hvad] = el;
  }

  // ---------- Venstre panel ----------
  for (const b of document.querySelectorAll('[data-kvb-slags]')) b.addEventListener('click', () => { lyd.klik(); vælgSlags(b.dataset.kvbSlags); });
  $('kvbTykkelse').addEventListener('input', (h) => sæt({ tykkelse: skala(h.target.value, GRÆNSER.tykkelse) }));
  $('kvbHøjde').addEventListener('input', (h) => sæt({ højde: skala(h.target.value, GRÆNSER.højde) }));
  const bølgeKontakt = lavKontakt($('kvbBølgen'));
  bølgeKontakt.knap.addEventListener('click', () => {
    lyd.klik();
    sæt({ bølgen: !v.bølgen });
    if (v.bølgen) skud(); // man ser bølgen med det samme
  });
  $('kvbForfra').addEventListener('click', () => { lyd.klik(); forfra(); });
  lavSkydKnap($('kvbSkyd'));
  lavTræk();
  lavTurSkyd();

  const skala = (x, [lav, høj]) => lav + ((høj - lav) * Number(x)) / 100;
  const tilSkyder = (x, [lav, høj]) => Math.round(((x - lav) / (høj - lav)) * 100);
  const bølgeNu = () => v.bølgen && v.slags !== 'kugle';

  function start() {
    aktiv = true;
    if (VIL_HAVE) {
      // Lampen tændes, før modellen hentes (som bænken og låsen): Skyggerne er med i shaderne, så ellers laves de forkerte på forhånd, og de rigtige,
      // netop når bordet kommer frem (293 og 442 ms på tabletten, 26. december 2026)
      bordlampe.lys.visible = true;
      bordlampe.tænd();
      henter ??= hentModel();
    }
    bakke.gruppe.visible = !henter || henter.åbn();
    verden.styring.autoRotate = false;
    begrænsDrejning({ vandret: 0.55, lodret: 0.7 });
    verden.styring.maxPolarAngle = Math.PI / 2 - 0.04; // ikke under bordet
    $('kvHvorfor').innerHTML = BAKKE_KORT.map((id) => `<button class="hvorfor" data-hvorfor="${id}">${HVORFOR[id].spørgsmål}</button>`).join('');
    ændret();
    kamera({ straks: true });
    if (henter && klar()) frem();
  }

  function stop() {
    aktiv = false;
    henter?.luk();
    bordlampe?.sluk();
    holder = false;
    fingerHolder = false;
    selvMål = 0;
    kø = 0;
    påVej = [];
    slipTræk();
    turTrin = null;
    bakke.ring(null);
    bakke.ryd();
    bakke.gruppe.visible = false;
    for (const el of Object.values(mærker)) el.hidden = true;
    øvelse('kvante', false);
  }

  // Til start: kugle, proton eller elektron, standardbakken og "Vis bølgen" slået til (og ikke Solens bakke fra turen)
  function nulstil() {
    Object.assign(v, LAB);
  }

  function vælgSlags(slags) {
    if (!SLAGS.includes(slags) || slags === v.slags) return;
    v.slags = slags;
    forfra();
  }

  function sæt(nyt) {
    Object.assign(v, nyt);
    ændret();
  }

  // Noget er ændret: Fangerne tømmes, og tilfældet starter forfra med frø 1 (som på bænken)
  function ændret() {
    påVej = [];
    tilbage = igennem = 0;
    rng = tilfældig(1);
    bakke.ryd();
    bakke.sæt(v);
    visStyring();
    panel(true);
    tegnSkilt();
    tegnMærker();
  }

  function forfra() {
    holder = false;
    selvMål = 0;
    kø = 0;
    ændret();
  }

  // ---------- Skuddene ----------
  function lavSkydKnap(knap) {
    let fraFinger = false;
    knap.addEventListener('pointerdown', (h) => {
      if (h.button > 0) return;
      fraFinger = true;
      try { knap.setPointerCapture(h.pointerId); } catch { /* fx et kunstigt tryk */ }
      trykSkyd();
    });
    const slip = () => { holder = false; };
    for (const navn of ['pointerup', 'pointercancel', 'lostpointercapture']) knap.addEventListener(navn, slip);
    // Tastaturet (Enter og mellemrum) giver et klik uden finger: et lille salvo (kugler: én)
    knap.addEventListener('click', () => {
      if (fraFinger) { fraFinger = false; return; }
      trykSkyd();
      holder = false;
      if (v.slags !== 'kugle') kø += 4;
    });
  }

  function trykSkyd() {
    if (!aktiv) return;
    holder = true;
    holdTid = 0;
    rest = 0;
    skud();
  }

  // Ét skud. instant: prikken tændes straks (testene). Hvor den lander, trækkes med chancen (et fast frø fra sidste ændring).
  function skud(instant = false) {
    if (!aktiv) return;
    const r = [rng(), rng()];
    if (v.slags === 'kugle') {
      const side = overToppen(v) ? 1 : -1;
      if (instant) return land({ side, r });
      const z = (rng() - 0.5) * 0.8;
      if (bakke.kugle(z, (s) => { if (aktiv) land({ side: s, r }); })) lyd.klik();
      return;
    }
    const side = rng() < chance(v.slags, v) ? 1 : -1;
    if (instant) return land({ side, r });
    bakke.blink();
    if (bølgeNu()) {
      const tegnet = !bakke.pakkeKører(); // denne får den tegnede bølge (og et glimt, når den lander)
      if (tegnet) bakke.pakke(BØLGE[v.slags], v.slags);
      påVej.push({ tid: pakkeTider(v).prik, side, r, glimt: tegnet });
      return;
    }
    påVej.push({ tid: FLYVETID, side, r });
  }

  function land({ side, r, glimt = false }) {
    if (side > 0) igennem++;
    else tilbage++;
    // Solens bakke: Den, der slap igennem, smelter sammen med protonen bag bakken (et glimt, ingen prik)
    if (side > 0 && v.sol) {
      bakke.smelt();
      lyd.fusion(0);
      return;
    }
    bakke.prik(side, FARVE[v.slags], r);
    if (glimt) bakke.glimt();
  }

  // Programmet holder selv "Skyd" nede (det går hurtigere og hurtigere), til mål er landet
  function holdSelv(mål) {
    if (!aktiv) return;
    selvMål = mål;
    if (holder) return;
    trykSkyd();
  }

  const iGang = () => holder || kø > 0 || påVej.length > 0 || bakke.iLuften() > 0 || bakke.pakkeKører();

  // ---------- Hvert billede (kaldes af js/kvante.js, når Bakken er fremme) ----------
  function opdater(dt, tid) {
    if (!aktiv || !klar()) return;
    const kugle = v.slags === 'kugle';
    if (holder) {
      holdTid += dt;
      rest += (kugle ? Math.min(KUGLER_PR_SEK, 1.2 + 1.2 * holdTid) : Math.min(HØJST_PR_SEK, 2 * 2 ** (holdTid / 0.8))) * dt;
    }
    if (selvMål && tilbage + igennem + påVej.length + bakke.iLuften() >= selvMål) {
      selvMål = 0;
      holder = false;
    }
    if (kø > 0) {
      const n = Math.min(kø, køFart * dt + 0.5);
      rest += n;
      kø = Math.max(0, kø - n);
    }
    let n = Math.floor(rest);
    rest -= n;
    if (kugle) n = Math.min(n, 1);
    while (n-- > 0) skud();
    let landet = false;
    for (const p of påVej) {
      p.tid -= dt;
      if (p.tid <= 0) landet = true;
    }
    if (landet) {
      const nu = påVej.filter((p) => p.tid <= 0);
      påVej = påVej.filter((p) => p.tid > 0);
      for (const p of nu) land(p);
    }
    bakke.opdater(dt, tid);
    tegnLampe(dt);
    // Mens der skydes, og noget er på vej, står højre panel tonet ned, til man rører det (F4, js/paneler.js)
    øvelse('kvante', iGang());
    tegnSkilt();
    tegnMærker();
    panelTid += dt;
    if (panelTid > 0.25) { panelTid = 0; panel(); }
  }

  function tegnSkilt() {
    if (!aktiv) return;
    skilt.sæt({ ...skiltTekst(v), tal: tælTekst(tilbage, igennem, v.sol) });
  }

  // Mærkerne følger scenen. De holdes inden for scenen og rykker op over hinanden, hvis de dækker hinanden (stilguiden B18).
  // Fangernes navne og bakkens står over det, de hører til, linjens og vejens under.
  const tV = new THREE.Vector3();
  const vejTegnet = { nøgle: '' };
  function tegnMærker() {
    if (!aktiv) return;
    if (!klar()) { for (const el of Object.values(mærker)) el.hidden = true; return; }
    const vis = {
      tilbage: true, igennem: true, linje: true, vej: true,
      bakke: v.sol || (bølgeNu() && bakke.pakkeIBakken()),
      kant: bakke.ringHvor() === 'kant',
    };
    // Solens bakke (turens trin 4): bakken er frastødningen, "Smelter sammen her" over protonen bag bakken, og linjen
    // siger temperaturen
    const tekster = { igennem: v.sol ? MÆRKER.smelter : MÆRKER.igennem, bakke: v.sol ? MÆRKER.solBakke : MÆRKER.bakke, linje: linjeTekst(v) };
    for (const [hvad, tekst] of Object.entries(tekster)) if (mærker[hvad].textContent !== tekst) mærker[hvad].textContent = tekst;
    const vej = vejTekst(v);
    const nøgle = `${vej.ikon}|${vej.tekst}`;
    if (vejTegnet.nøgle !== nøgle) {
      vejTegnet.nøgle = nøgle;
      mærker.vej.className = `kvb-mærke vej ${vej.ikon === 'bølge' ? 'bølge' : 'prik'}`;
      mærker.vej.querySelector('i').innerHTML = ikoner[vej.ikon];
      mærker.vej.querySelector('span').textContent = vej.tekst;
    }
    const r = vindue.getBoundingClientRect();
    const c = verden.renderer.domElement.getBoundingClientRect();
    const sat = [];
    for (const hvad of ['tilbage', 'igennem', 'vej', 'linje', 'kant', 'bakke']) {
      const el = mærker[hvad];
      if (el.hidden === vis[hvad]) el.hidden = !vis[hvad];
      if (!vis[hvad]) continue;
      bakke.gruppe.localToWorld(bakke.punkt(hvad, tV)).project(verden.kamera);
      const b = el.offsetWidth;
      const h = el.offsetHeight;
      const under = hvad === 'vej' || hvad === 'linje';
      // "Bakkens kant" står til højre for ringen, de andre midt over eller under det, de hører til
      const ved = hvad === 'kant';
      let x = c.left - r.left + ((tV.x + 1) / 2) * c.width - (ved ? 0 : b / 2);
      let y = c.top - r.top + ((1 - tV.y) / 2) * c.height + (ved ? -h / 2 : under ? 8 : -h - 6);
      x = Math.min(r.width - b - 6, Math.max(6, x));
      y = Math.min(r.height - h - 14, Math.max(4, y));
      for (const [x2, y2, b2, h2] of sat) {
        if (x < x2 + b2 + 4 && x + b + 4 > x2 && Math.abs(y - y2) < Math.max(h, h2) + 4) y = y2 - h - 4;
      }
      sat.push([x, y, b, h]);
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
    }
  }

  // ---------- Kameraet: scenen set fra siden, lidt oppefra (mere oppefra på et smalt billede) ----------
  const ret = new THREE.Vector3();
  const op = new THREE.Vector3();
  function udsnit() {
    const r = vindue.getBoundingClientRect();
    const forhold = r.height > 10 ? r.width / r.height : 1.5;
    const t = THREE.MathUtils.clamp((forhold - 0.7) / 0.9, 0, 1);
    const e = THREE.MathUtils.degToRad(26 - 10 * t);
    ret.set(0, Math.sin(e), Math.cos(e));
    op.set(0, Math.cos(e), -Math.sin(e));
    // Kassen står fast (bakken højst), så kameraet ikke hopper, mens man trækker i højden
    const kasse = bakke.kasse();
    kasse.max.y = Math.max(kasse.max.y, GRÆNSER.højde[1] + 0.1);
    const midt = kasse.getCenter(new THREE.Vector3());
    const str = kasse.getSize(new THREE.Vector3());
    const hb = (str.x / 2) * 1.06; // de nære hjørner er lidt større i billedet (perspektivet)
    const hh = (str.y / 2) * Math.cos(e) + (str.z / 2) * Math.sin(e);
    bakke.gruppe.localToWorld(midt);
    midt.addScaledVector(op, hh * 0.12); // plads øverst til skiltet
    return { mål: midt, kasse: [hb * 1.04, hh * 1.3] };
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

  // ---------- Træk i 3D: bakkens kant (tykkelsen) og, i Solens bakke, linjen (temperaturen) ----------
  // Man tager fat inden for GREB_PX af grebet (ringen i turen). Kanten kan trækkes både i turen og i laboratoriet, linjen
  // kun i turens trin 4. Fanges i pointerdown med capture, så kameraet ikke drejer imens (tjekliste D).
  const stråle = new THREE.Raycaster();
  const tG = new THREE.Vector3();
  const tS = new THREE.Vector3();
  const plan = new THREE.Plane();
  const ind = new THREE.Matrix4();
  const ray = new THREE.Ray();
  let markør = false; // har bakken sat lærredets markør (musen over et greb)?
  const grebNu = () => (v.sol ? (turTrin === 'solen' ? 'linje' : null) : 'kant');
  // Grebets plads på skærmen (px), til at tage fat og til testen
  function grebPå(hvor) {
    bakke.gruppe.localToWorld(bakke.greb(hvor, tG)).project(verden.kamera);
    const c = verden.renderer.domElement.getBoundingClientRect();
    return { x: c.left + ((tG.x + 1) / 2) * c.width, y: c.top + ((1 - tG.y) / 2) * c.height };
  }
  // Punktet under fingeren i bakkens plan (gruppens koordinater): forsiden for kanten, midten for linjen
  function iPlan(x, y, hvor, ud) {
    const c = verden.renderer.domElement.getBoundingClientRect();
    stråle.setFromCamera({ x: ((x - c.left) / c.width) * 2 - 1, y: -((y - c.top) / c.height) * 2 + 1 }, verden.kamera);
    ray.copy(stråle.ray).applyMatrix4(ind.copy(bakke.gruppe.matrixWorld).invert());
    plan.set(tG.set(0, 0, 1), hvor === 'kant' ? -(DYBDE / 2 + 0.02) : -0.05);
    return ray.intersectPlane(plan, ud);
  }
  const nærGreb = (x, y, hvor) => { const g = grebPå(hvor); return Math.hypot(x - g.x, y - g.y) <= GREB_PX; };

  function lavTræk() {
    const lærred = verden.renderer.domElement;
    lærred.addEventListener('pointerdown', (h) => {
      if (!aktiv || !klar() || træk || h.button > 0) return;
      const hvor = grebNu();
      if (!hvor || !nærGreb(h.clientX, h.clientY, hvor) || !iPlan(h.clientX, h.clientY, hvor, tS)) return;
      // Hvor langt fra grebet man tog fat (så bakken ikke hopper under fingeren)
      træk = { id: h.pointerId, hvor, d: hvor === 'kant' ? tS.x - (BREDDE * v.tykkelse) / 2 : tS.y - v.energi };
      verden.styring.enabled = false;
      lærred.setPointerCapture?.(h.pointerId);
      h.stopImmediatePropagation();
      h.preventDefault();
      if (turTrin) {
        forløbVink('');
        if (forløbVenter()) forløbRørt();
      }
    }, { capture: true });
    lærred.addEventListener('pointermove', (h) => {
      if (træk && h.pointerId === træk.id) return flytTræk(h.clientX, h.clientY);
      // Musen over et greb: markøren viser, at man kan trække (kun på pc)
      if (!aktiv || !klar() || træk || h.pointerType !== 'mouse') return;
      const hvor = grebNu();
      const nær = Boolean(hvor) && nærGreb(h.clientX, h.clientY, hvor);
      if (nær || markør) lærred.style.cursor = nær ? (hvor === 'kant' ? 'ew-resize' : 'ns-resize') : '';
      markør = nær;
    });
    const slip = (h) => { if (træk && h.pointerId === træk.id) slipTræk(true); };
    lærred.addEventListener('pointerup', slip);
    lærred.addEventListener('pointercancel', slip);
  }

  function flytTræk(x, y) {
    if (!iPlan(x, y, træk.hvor, tS)) return;
    if (træk.hvor === 'kant') {
      // I turens trin 3 fra standardbakken op til dobbelt så tyk, ellers hele skyderens område
      const [lav, høj] = turTrin === 'tyk' ? [STANDARD.tykkelse, KANT_MÅL.mål] : GRÆNSER.tykkelse;
      const t = Math.round(THREE.MathUtils.clamp((2 * (tS.x - træk.d)) / BREDDE, lav, høj) * 100) / 100;
      if (t !== v.tykkelse) sæt({ tykkelse: t });
    } else {
      const T = THREE.MathUtils.clamp(solTemp(tS.y - træk.d), SOL.temp[0], SOL.temp[1]);
      if (T !== solTemp(v.energi)) sæt({ energi: solEnergi(T) });
    }
  }

  // Fingeren slipper. fang: Er målet tæt nok på, falder det selv på plads (stilguiden B5), ellers kommer et vink.
  function slipTræk(fang = false) {
    if (!træk) return;
    const { hvor } = træk;
    træk = null;
    verden.styring.enabled = true;
    if (markør) {
      verden.renderer.domElement.style.cursor = '';
      markør = false;
    }
    if (!fang || !aktiv) return;
    if (hvor === 'kant' && turTrin === 'tyk') {
      if (v.tykkelse < KANT_MÅL.fang) return forløbVink('Lidt længere: til bakken er dobbelt så tyk.');
      if (v.tykkelse !== KANT_MÅL.mål) sæt({ tykkelse: KANT_MÅL.mål });
      tykNået();
    } else if (hvor === 'linje' && turTrin === 'solen') {
      if (solTemp(v.energi) < TEMP_MÅL.fang) return forløbVink('Højere op: til 15 mio. °C.');
      if (solTemp(v.energi) !== TEMP_MÅL.mål) sæt({ energi: solEnergi(TEMP_MÅL.mål) });
      lyd.klik();
    }
  }

  // ---------- Turen "Gennem bakken" (Forløb-klodsen, teksterne i js/data/forloeb/kvante-bakken.js) ----------
  function startTur() {
    if (!aktiv) return;
    startForløb(BAKKEN, DEL);
  }

  // Et trin starter: Intet skydes, før trinet selv siger det, og ringen er væk
  function trinStart(id) {
    turTrin = id;
    holder = fingerHolder = false;
    selvMål = 0;
    kø = 0;
    slipTræk();
    bakke.ring(null);
  }
  // Scenen til et trin: laboratoriets standard med det, trinet ændrer. Fangerne tømmes.
  function opstil(nyt) {
    Object.assign(v, LAB, nyt);
    ændret();
  }
  // Trin 3: Bakken er dobbelt så tyk. Ringen går væk, og programmet skyder 100 protoner (frø 1 fra ændringen).
  function tykNået() {
    lyd.klik();
    forløbVink('');
    bakke.ring(null);
    tegnMærker();
    holdSelv(TUR_MÅL.tyk);
  }

  // "Skyd" i turens linje holdes nede som knappen i panelet (som på bænken i js/kvante.js). Et klik fra musen eller en finger
  // gør ingenting (trykket startede skuddene), men Enter og mellemrum (et klik uden finger) holder den nede til trinets mål.
  let klikFraTastatur = false;
  function lavTurSkyd() {
    const skærm = document.getElementById('kvante');
    skærm.addEventListener('pointerdown', (h) => {
      const b = h.target.closest?.('.forløb-linje [data-knap="skyd"]');
      if (!aktiv || !b || b.disabled || h.button > 0) return;
      fingerHolder = true;
      trykSkyd();
    });
    skærm.addEventListener('click', (h) => {
      if (aktiv && h.target.closest?.('.forløb-linje [data-knap="skyd"]')) klikFraTastatur = h.detail === 0;
    }, { capture: true });
    const slip = () => {
      if (!fingerHolder) return;
      fingerHolder = false;
      if (!selvMål) holder = false;
    };
    for (const navn of ['pointerup', 'pointercancel']) window.addEventListener(navn, slip);
  }
  const skydKnap = (mål) => ({
    id: 'skyd',
    tekst: 'Skyd',
    gør: () => {
      if (!klikFraTastatur) return;
      klikFraTastatur = false;
      holdSelv(mål);
    },
  });
  const landet = () => tilbage + igennem;

  const DEL = {
    trin: {
      kugle: {
        start: () => { trinStart('kugle'); opstil({ slags: 'kugle' }); },
        knapper: [skydKnap(TUR_MÅL.kugle)],
        færdig: () => v.slags === 'kugle' && landet() >= TUR_MÅL.kugle,
        visMig: () => holdSelv(TUR_MÅL.kugle),
      },
      proton: {
        start: () => { trinStart('proton'); opstil({ slags: 'proton' }); },
        knapper: [skydKnap(TUR_MÅL.proton)],
        færdig: () => v.slags === 'proton' && !v.sol && v.tykkelse === STANDARD.tykkelse && landet() >= TUR_MÅL.proton,
        visMig: () => holdSelv(TUR_MÅL.proton),
      },
      tyk: {
        // Protonerne fra trin 2 bliver stående, til man trækker i kanten (kommer man direkte hertil, er bakken tom)
        start: () => {
          trinStart('tyk');
          if (v.slags !== 'proton' || v.sol || v.tykkelse !== STANDARD.tykkelse || v.højde !== STANDARD.højde) opstil({ slags: 'proton' });
          bakke.ring('kant');
          tegnMærker();
        },
        færdig: () => !v.sol && v.tykkelse === KANT_MÅL.mål && landet() >= TUR_MÅL.tyk,
        visMig: () => {
          if (v.tykkelse !== KANT_MÅL.mål) sæt({ tykkelse: KANT_MÅL.mål });
          tykNået();
        },
      },
      solen: {
        // Solens bakke ved 2 mio. °C, og ringen på linjen. Skyd virker ved alle temperaturer, men trinet er klaret ved 15.
        start: () => {
          trinStart('solen');
          opstil({ slags: 'proton', ...solValg(SOL.start) });
          bakke.ring('linje');
        },
        knapper: [skydKnap(TUR_MÅL.solen)],
        færdig: () => v.sol && solTemp(v.energi) === TEMP_MÅL.mål && igennem >= 1 && landet() >= TUR_MÅL.solen,
        visMig: () => {
          if (solTemp(v.energi) !== TEMP_MÅL.mål) sæt({ energi: solEnergi(TEMP_MÅL.mål) });
          holdSelv(TUR_MÅL.solen);
        },
      },
    },
    layout: () => kamera({ blødt: true }),
    // Wikipedia "Proton–proton chain" (historien): Eddington i 1920'erne, Solen blev regnet for for kold, tunneleffekten
    // forklarede det (docs/fakta-kvantefysik/faktatjek-bakken.md)
    slutTekst: () => 'I 1920\'erne foreslog Arthur Eddington, at Solen laver helium af hydrogen, men man mente, at Solen var for kold til det. Først kvantefysikken og tunneleffekten viste, at det kan lade sig gøre.',
    veje: [
      { tekst: 'Leg frit med bakken', primær: true, her: true, gør: () => requestAnimationFrame(() => kamera({ blødt: true })) },
      { tur: 'striber', gør: startStriber },
      { tekst: 'Se Solen lave helium', gør: () => { location.hash = '#fusion'; } },
      { tekst: HVORFOR.bakkeVaeg.spørgsmål, hvorfor: 'bakkeVaeg' },
    ],
    // Laboratoriet bagefter: standardbakken med protoner (ikke Solens bakke fra trin 4)
    slut: () => {
      turTrin = null;
      holder = fingerHolder = false;
      selvMål = 0;
      kø = 0;
      slipTræk();
      bakke.ring(null);
      Object.assign(v, LAB);
      if (aktiv) ændret();
      efterTur();
    },
  };

  // ---------- Panelerne ----------
  function visStyring() {
    for (const b of document.querySelectorAll('[data-kvb-slags]')) {
      b.classList.toggle('valgt', b.dataset.kvbSlags === v.slags);
      b.setAttribute('aria-pressed', String(b.dataset.kvbSlags === v.slags));
    }
    $('kvbTykkelse').value = String(tilSkyder(v.tykkelse, GRÆNSER.tykkelse));
    $('kvbHøjde').value = String(tilSkyder(v.højde, GRÆNSER.højde));
    bølgeKontakt.sæt(v.bølgen);
    bølgeKontakt.knap.disabled = v.slags === 'kugle';
  }

  // Højre panel: titel, tekst og chancen (som "?", til nogle er landet, så tallet ikke er svaret, før man har prøvet)
  function panel(straks = false) {
    if (!aktiv) return;
    const nøgle = panelNøgle(v);
    const p = PANEL[nøgle];
    const værdi = tilbage + igennem >= MÅLT_FØR_CHANCE ? chanceTekst(chance(v.slags, v)) : '?';
    const tegn = `${nøgle}|${værdi}`;
    if (tegn === panelTegnet && !straks) return;
    panelTegnet = tegn;
    $('kvTitel').textContent = p.titel;
    $('kvTekst').textContent = p.tekst;
    const dl = $('kvTal');
    dl.hidden = false;
    dl.innerHTML = '<div><dt></dt><dd></dd></div>';
    dl.querySelector('dt').textContent = CHANCE_NAVN;
    dl.querySelector('dd').textContent = værdi;
  }

  return {
    gruppe: bakke.gruppe,
    start,
    stop,
    nulstil,
    opdater,
    kamera,
    aktiv: () => aktiv,
    startTur,
    turKører: () => kørerForløb() === BAKKEN.id,
    // Til tests (?test): atomlabTest.kvante.bakke
    testAdgang: () => ({
      valg: () => ({ ...v }),
      slags: (s) => vælgSlags(s),
      sæt: (nyt) => sæt(nyt),
      forfra: () => forfra(),
      // Skyder n med det samme (fast frø fra sidste ændring), så tallene kan regnes på
      skyd(n) {
        for (let i = 0; i < n; i++) skud(true);
        tegnSkilt();
        panel();
        return { tilbage, igennem };
      },
      skydÉn: () => skud(),
      holdSelv: (mål) => holdSelv(mål),
      tal: () => ({ tilbage, igennem, påVej: påVej.length, iLuften: bakke.iLuften(), prikker: bakke.antal() }),
      chance: () => chance(v.slags, v),
      holder: () => holder,
      synlig: () => bakke.gruppe.visible,
      // Apparaterne fra Blender (null med ?bakke=gammel): er de på, lampens lys lige nu (0-1), og modellens billeder
      blender: () => (VIL_HAVE ? { på: Boolean(ny), lys: ny?.lysNu(), teksturer: ny?.teksturer() ?? [], lampe: bordlampe.tilstand() } : null),
      // Bølgen lige nu: kører den, hvor langt er den, hvor stor er den ved x, og hvor meget lyser fangernes skærme
      pakke: (x = null) => ({ kører: bakke.pakkeKører(), t: bakke.pakkeTid(), ved: x == null ? null : bakke.bølgeVed(x), skærme: bakke.skærmLys() }),
      kugleX: () => bakke.kugleX(),
      // Turen: trinet, ringen, temperaturen i Solens bakke og grebets plads på skærmen (til et rigtigt træk med musen)
      tur: () => ({ trin: turTrin, ring: bakke.ringHvor(), temp: v.sol ? solTemp(v.energi) : null, sol: v.sol, tykkelse: v.tykkelse, selvMål, træk: Boolean(træk), styring: verden.styring.enabled }),
      greb: (hvor = grebNu()) => (hvor ? grebPå(hvor) : null),
      målLys: () => bakke.målLys(),
      mærker: () => Object.fromEntries(Object.entries(mærker).map(([k, el]) => [k, el.hidden ? '' : el.textContent])),
      // Mærkernes kasser på skærmen (til at se, at de står inden for scenen og ikke oven i hinanden)
      mærkeKasser: () => Object.values(mærker).filter((el) => !el.hidden).map((el) => { const b = el.getBoundingClientRect(); return { hvad: el.dataset.mærke, left: b.left, right: b.right, top: b.top, bottom: b.bottom }; }),
      skydeKnap: () => ({ bølgen: bølgeKontakt.til, bølgeSlået: bølgeKontakt.knap.disabled }),
      spol(sek) {
        for (let t = 0; t < sek; t += 0.05) opdater(0.05, t);
      },
    }),
  };
}
