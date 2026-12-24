// Asteroidebæltet (docs/drejebog-asteroidebaeltet.md, byggetrin A1: "Bæltet med rigtige baner"). Solen, Mars og
// Jupiter med deres baner og asteroiderne med deres rigtige baner fra JPL (js/data/asteroider/baner.js), regnet med
// Keplers ligning i shaderen (js/asteroider/baelte.js). Står i Solsystemet mellem Mars og Jupiter.
//
// - 1 enhed = 1 AU. Programmets retninger er (x, y, z) = (Y, Z, X) i ekliptikkens, så Jordens baneplan er y = 0.
// - Tiden: ▶ en måned i sekundet, ⏩ et år (jeres fund 7. december 2026: før et år og ti år, "hvorfor flyver de så hurtigt?"). Den løber 100 år frem fra startdatoen og starter så forfra (en kort toning).
// - Indstillinger: "Navne", skyderen "Sortér efter banens størrelse" (Kirkwood-hullerne kommer frem) og kontakten
//   "Drej med Jupiter" (kameraet drejer med Jupiter, så trojanerne og Hilda-trekanten står stille: det, man selv finder).
// - Handlingerne: "Saml dem alle" (alle klipperne i bæltet flyver ind til én kugle i en ramme med Månen i samme skala)
//   og "Jupiters takt" (en klippe i 3:1-hullet, de samme to mødesteder med Jupiter og banen, der strækkes ud).
// - Stederne i træet: Hullerne (oppefra, sorteret), Inde i bæltet (A2: dykket ned til én klippe, js/asteroider/dyk.js)
//   og Jupiters følge (trojanerne), og kloderne Vesta (tre steder, A3b) og Ceres (to steder, A3c) i js/asteroider/klode.js.
// - Alt i AU (bæltet, banerne, ringen og takten) står i gruppen system. Ude ved bæltet er den uden flytning og skala, så
//   scenens enhed er 1 AU med Solen i midten. Under dykket og ved klippen flytter og skalerer dyk.js den (den flydende
//   midte), og Solen, Mars og Jupiter stilles med dyk.tilVerden (stil).
// - Teksterne står i js/data/sider/asteroider.js. Detaljerne står i docs/kode/asteroider.md.

import * as THREE from 'three';
import { LAV_KVALITET, TEST_HURTIG, ROLIG } from '../scene3d.js';
import { glød, stjerne, blødTekstur } from './faelles.js';
import { glatVej } from '../solsystem/rejse.js';
import { hent } from '../solsystem/hent.js';
import { navneKnap, navneTil as navneTilFra } from '../solsystem/navne.js';
import { startDato } from '../solsystem/dato.js';
import { lavIsmåne } from '../solsystem/maane.js';
import { plads, tilProgram, planet } from '../data/planeter.js';
import {
  hentBaner, ALLE, H14, DELE, dagFraEpoke, pladsAf, KENDTE, KUGLE, MÅNEN_KM, TAKT_A, N_JUPITER, banePlads, takt as taktTal,
} from '../data/asteroider/baner.js';
import { lavBælte, SAML_DELE, KEPLER_GLSL, SORTER_GLSL } from '../asteroider/baelte.js';
import { lavDyk, MAKS_PX } from '../asteroider/dyk.js';
import { lavKloder, klodeFor } from '../asteroider/klode.js';
import { lavSlag } from '../asteroider/slag.js';
import { lavOccatorLupe } from '../asteroider/lupe.js';
import { lavAsteroideTur } from '../asteroider/tur.js';
import { lyd } from '../lyd.js';
import { AU_KM } from '../data/asteroider/klipper.js';
const ÅR_DØGN = 365.25;
import { SIDE, SIDER, TAL, TEKST } from '../data/sider/asteroider.js';

const GRAD = Math.PI / 180;
const ÅR_MS = 365.25 * 864e5;
const PERIODE_ÅR = 100; // tiden løber så langt frem og starter forfra
const FART = 1 / 12, FART_HURTIG = 1; // år i sekundet med ▶ og ⏩
const JUPITER_R = 0.2; // AU: Jupiters radius i tegningen (ca. 430 gange for stor)
const MARS_R = JUPITER_R * (3389.5 / 69911); // samme forstørrelse (så Mars er mindst MIN_PX)
const JORD_R = JUPITER_R * (6371 / 69911);
const MIN_PX = 4; // mindste radius i pixel for Mars og Jupiter
const SOL_R = 0.09; // AU (ca. 19 gange for stor)
const SOL_SAND = 695700 / AU_KM; // AU: Solens rigtige radius (inde i bæltet, A2)
const HØJDE = 35; // grader: hjemblikket står så højt over Jordens baneplan
const SAML_S = ROLIG ? 9 : 4.6; // "Saml dem alle"
const TILBAGE_S = 2;
const SORTER_S = 2; // sorteringen glider fra 0 til 1
// "Jupiters takt" i fem dele, der hver står stille til "Næste ›" (jeres fund 7. december 2026: før var det 4 år i sekundet
// uden stop, og det var kaotisk). Del 0 og 1 går et halvt år i sekundet med ▶ og et år med ⏩ (jeres fund 8. december
// 2026: 1½ år i sekundet var stadig for hurtigt, og barnet må selv vælge farten), og ved hvert møde holder tiden en pause
// på TAKT_FRYS. Del 2 og 3: e vokser til TAKT_E på TAKT_S sekunder.
const TAKT_DELE = 5;
const TAKT_FART = [0.5, 1]; // år i sekundet med ▶ og ⏩
const TAKT_FART_TUR = 2 / 3; // i turen (A4) kører takten selv, mens man læser Så: lidt hurtigere end ▶, langsommere end ⏩
const TAKT_FRYS = 1.2;
const TAKT_S = [4, 2.4];
const TAKT_E = [0.05, 0.45, 0.93];
const GUL = 0xffd54a;
const OP = new THREE.Vector3(0, 1, 0);
const MÅNE_DREJ = new THREE.Quaternion().setFromAxisAngle(OP, -Math.PI / 2); // Månens forside (kortets midte, +x) mod kameraet
const ANTAL = TEST_HURTIG ? DELE[0].antal : LAV_KVALITET ? H14 : ALLE;

// Kuglerne (Mars og Jupiter): kort og lys fra Solen, regnet i kameraets retninger (som overblikket)
const KUGLE_V = /* glsl */ `
varying vec3 vN; varying vec3 vP; varying vec2 vUv;
void main() {
  vUv = uv;
  vN = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vP = mv.xyz;
  gl_Position = projectionMatrix * mv;
}`;
const KUGLE_F = /* glsl */ `
uniform sampler2D uKort; uniform float uHarKort; uniform vec3 uFarve; uniform vec3 uSol;
varying vec3 vN; varying vec3 vP; varying vec2 vUv;
void main() {
  vec3 c = uHarKort > 0.5 ? texture2D(uKort, vUv).rgb : uFarve;
  float lys = max(dot(normalize(vN), normalize(uSol - vP)), 0.0);
  gl_FragColor = vec4(c * (0.04 + 1.05 * lys), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const MÅNEDER = ['januar', 'februar', 'marts', 'april', 'maj', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'december'];
const månedTekst = (ms) => { const d = new Date(ms); const m = MÅNEDER[d.getUTCMonth()]; return `${m[0].toUpperCase()}${m.slice(1)} ${d.getUTCFullYear()}`; };
const glat = (t) => t * t * (3 - 2 * t);

export const TRÆ = {
  rod: 'asteroider',
  grupper: [
    { navn: 'Steder', punkter: [
      { id: 'hullerne', navn: 'Hullerne', undertitel: 'Klipperne sorteret efter banens størrelse' },
      { id: 'inde', navn: 'Inde i bæltet', undertitel: 'Ved én klippe' },
      { id: 'trojanerne', navn: 'Jupiters følge', undertitel: 'To sværme i Jupiters bane' },
    ] },
    { navn: 'Kloder', punkter: [
      { id: 'vesta', navn: 'Vesta', undertitel: 'Den skæve klode, Dawn besøgte først', under: [
        { id: 'rheasilvia', navn: 'Rheasilvia', undertitel: 'Krateret, der er næsten så bredt som Vesta' },
        { id: 'toppen', navn: 'Toppen', undertitel: 'Bjerget midt i krateret' },
        { id: 'snemanden', navn: 'Snemanden', undertitel: 'Tre kratere i række' },
      ] },
      { id: 'ceres', navn: 'Ceres', undertitel: 'Dværgplaneten, Dawn besøgte bagefter', under: [
        { id: 'occator', navn: 'Occator', undertitel: 'Krateret med de lyse pletter' },
        { id: 'ahuna', navn: 'Ahuna Mons', undertitel: 'Det ensomme bjerg' },
      ] },
    ] },
  ],
};

export default {
  id: 'asteroider',
  navn: 'Asteroidebæltet',
  ikon: '🪨',
  tåger: false, // vores eget solsystem: sort himmel med stjerner
  undertitel: 'Klipperne mellem Mars og Jupiter',
  træ: TRÆ,
  kamera: { retning: [0, Math.sin(HØJDE * GRAD), Math.cos(HØJDE * GRAD)], radius: 6, drej: false },
  tal: TAL,
  side: SIDE,
  sider: SIDER,

  lav(gruppe, { opdaterKnapper, verden, overlag, fase, forklaring, sætKontakt, tiden, vælgFænomen, fraLink }) {
    const { kamera } = verden;
    const orbit = verden.styring;
    const gammelt = { min: orbit.minDistance, max: orbit.maxDistance, nær: kamera.near, fjern: kamera.far, zoom: orbit.zoomSpeed };
    orbit.minDistance = 0.4;
    orbit.maxDistance = 70;
    kamera.near = 0.01;
    kamera.far = 4000;
    kamera.updateProjectionMatrix();
    const vindue = document.getElementById('solsystemVindue');
    let aktiv = true;
    const start = startDato(); // overblikkets dato (js/solsystem/dato.js)
    let dato = start;
    let hurtig = false;
    let stedNu = 'asteroider';
    let navneTil = navneTilFra();

    // ---------- Solen, Mars og Jupiter med deres baner ----------
    const sol = stjerne(SOL_R, 0xfff1c4, 0xff8a1c, 0xffb347, 2.4, { styrke: 1.3 });
    const solLys = glød(0xffd27a, SOL_R * 9, 0.55);
    gruppe.add(sol, solLys);
    // Alt i AU (se øverst)
    const system = new THREE.Group();
    gruppe.add(system);
    // Solens farver ude ved bæltet og inde ved klippen (en lille hvid sol)
    const SOL_FARVER = [[sol.userData.materiale.uniforms.farveLys.value, 0xfff1c4, 0xffffff], [sol.userData.materiale.uniforms.farveMork.value, 0xff8a1c, 0xfff2e0],
      [sol.userData.glorie.material.color, 0xffb347, 0xfff4e6], [solLys.material.color, 0xffd27a, 0xfff6ec]].map(([c, a, b]) => [c, new THREE.Color(a), new THREE.Color(b)]);
    const kugleGeo = new THREE.SphereGeometry(1, TEST_HURTIG ? 24 : 48, TEST_HURTIG ? 12 : 24);
    const lavPlanet = (id, r) => {
      const p = planet(id);
      const mat = new THREE.ShaderMaterial({
        uniforms: { uKort: { value: null }, uHarKort: { value: 0 }, uFarve: { value: new THREE.Color(p.farve) }, uSol: { value: new THREE.Vector3() } },
        vertexShader: KUGLE_V, fragmentShader: KUGLE_F,
      });
      const kugle = new THREE.Mesh(kugleGeo, mat);
      const pos = new THREE.Vector3(); // AU
      const tilSol = new THREE.Vector3();
      // Lyset kommer fra Solens retning (AU), regnet i kameraets retninger (planeten kan være lagt ind på himlen, se stil)
      kugle.onBeforeRender = (r2, s, kam) => {
        tilSol.copy(pos).negate().normalize().applyQuaternion(dyk.Q).transformDirection(kam.matrixWorldInverse);
        mat.uniforms.uSol.value.setFromMatrixPosition(kugle.matrixWorld).applyMatrix4(kam.matrixWorldInverse).addScaledVector(tilSol, 1e6);
      };
      gruppe.add(kugle);
      // En lille lysende prik, når planeten er langt væk inde i bæltet (som en klar stjerne)
      const prik = glød(id === 'mars' ? 0xffb497 : 0xfff0d6, 1, 0);
      gruppe.add(prik);
      hent(p.kort, (t) => { mat.uniforms.uKort.value = t; mat.uniforms.uHarKort.value = 1; });
      // Banen: én omgang omkring startdatoen
      const N = 256, punkter = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) {
        const x = tilProgram(plads(p, new Date(start + (i / N - 0.5) * p.omløb * 864e5)));
        punkter.set(x, i * 3);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(punkter, 3));
      const linje = new THREE.LineLoop(geo, new THREE.LineBasicMaterial({ color: 0x7d8fb8, transparent: true, opacity: 0.5, depthWrite: false }));
      system.add(linje);
      return { p, kugle, linje, prik, r, sand: p.radius / AU_KM, pos, skærm: { x: 0, y: 0, synlig: false } };
    };
    const mars = lavPlanet('mars', MARS_R);
    const jupiter = lavPlanet('jupiter', JUPITER_R);
    const planeter = [mars, jupiter];
    let jorden = null; // kun på Dawns vej (laves første gang)

    // ---------- Bæltet (hentes: pc alle ca. 75.600, tablet ca. 24.500, tests 5.000) ----------
    let bælte = null; // { punkter, u, antal }
    let baner = null; // listerne (til JS-regningen af fx Ceres' plads)
    hentBaner(ANTAL).then((b) => {
      if (!aktiv) return;
      baner = b;
      bælte = lavBælte(b, { antal: b.antal, maksPx: LAV_KVALITET ? 2.5 : 3 });
      Object.assign(bælte.u, dyk.u); // (dykkets uniforms deles med de nære klipper)
      bælte.punkter.renderOrder = 1;
      system.add(bælte.punkter);
      sætUniforms();
    }).catch(() => { /* uden net: Solen og planeterne står der stadig */ });

    // Ringen ved 3:1-hullet (lyser op, når klipperne er sorteret)
    const ringGeo = new THREE.BufferGeometry();
    {
      const N = 180, p = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { const v = (i / N) * Math.PI * 2; p.set([TAKT_A * Math.sin(v), 0, TAKT_A * Math.cos(v)], i * 3); }
      ringGeo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    }
    const ring31 = new THREE.LineLoop(ringGeo, new THREE.LineBasicMaterial({ color: GUL, transparent: true, opacity: 0, depthWrite: false }));
    system.add(ring31);

    // ---------- Navnene (HTML oven på 3D-billedet, som overblikket) ----------
    const navneLag = document.createElement('div');
    navneLag.className = 'ob-navne ab-navne';
    vindue.append(navneLag);
    const mærke = (tekst, klasse = '') => {
      const e = document.createElement('div');
      e.className = `ob-navn ${klasse}`;
      e.innerHTML = '<span class="ob-ring"></span><span class="ob-tekst"></span>';
      e.lastChild.textContent = tekst;
      e.hidden = true;
      navneLag.append(e);
      return e;
    };
    const navne = {
      solen: mærke(TEKST.navne.solen), mars: mærke(TEKST.navne.mars, 'med-ring'), jupiter: mærke(TEKST.navne.jupiter), bæltet: mærke(TEKST.navne.bæltet, 'ab-baeltet'),
      jorden: mærke(TEKST.navne.jorden, 'med-ring'), vesta: mærke(TEKST.navne.vesta, 'med-ring'), ceres: mærke(TEKST.navne.ceres, 'med-ring'),
    };
    // Skiltene ved stederne på kloden (saltet har ingen ring: den ville ligge oven i det, og saltet kan ses uden)
    const stedSkilte = Object.entries(TEKST.stedSkilte).map(([id, tekst]) => ({ id, e: mærke(tekst, id === 'cerealia' ? 'ab-sted' : 'med-ring ab-sted'), au: new THREE.Vector3(), skærm: { x: 0, y: 0, synlig: false } }));
    const hulMærke = mærke(TEKST.hul31, 'ab-hul');
    const mødeMærker = [0, 1].map(() => mærke(TEKST.trækker, 'ab-sted over')); // (turens trin 3)
    const flyveNavne = ['ceres', 'vesta', 'pallas', 'hygiea'].map((id) => ({ id, e: mærke(KENDTE[id].navn, 'ab-flyver') }));

    // ---------- Datoen nederst ----------
    const tidLag = document.createElement('div');
    tidLag.className = 'ab-tid';
    tidLag.innerHTML = '<div class="ab-dato"><span class="ab-maaned"></span><span></span></div><div class="ab-note"></div>';
    tidLag.lastChild.textContent = TEKST.note;
    overlag().append(tidLag);
    const [datoMåned, datoRest] = tidLag.firstChild.children;
    let datoVist = '';
    const noteLinje = tidLag.lastChild;
    let noteVist = TEKST.note;
    const visDato = () => {
      const inde = dyk.aktiv();
      // Måneden står i sit eget felt med fast bredde, så resten ikke flytter sig, når måneden skifter (jeres fund 7. dec.)
      const [måned, rest] = takt.kører && takt.del > 1 ? ['', TEKST.senere]
        : kloder.påVej ? ['', TEKST.dawnsVej] : kloder.id ? [månedTekst(dato), dyk.tilstand === 'op' ? TEKST.tilIDag : kloder.sted ? TEKST.tidenStår : TEKST.klodeDrejer[kloder.id]]
        : [månedTekst(dato), inde || (takt.kører && (!takt.løber || takt.frys > 0)) ? TEKST.tidenStår : takt.kører ? (takt.tur ? TEKST.taktFartTur : TEKST.taktFart[hurtig ? 1 : 0]) : TEKST.tidFrem[hurtig ? 1 : 0]];
      const tekst = `${måned}|${rest}`;
      if (tekst !== datoVist) {
        datoVist = tekst;
        datoMåned.textContent = måned;
        datoMåned.hidden = !måned;
        datoRest.textContent = måned ? ` · ${rest}` : rest;
      }
      const note = !inde || kloder.påVej ? TEKST.note : kloder.id ? (kloder.sted ? TEKST.noteSted : TEKST.noteKlode[kloder.id]) : dyk.øje > 0.5 ? TEKST.noteØje : TEKST.noteInde;
      // Ved en klode står datoen stille, så boksen kan være smallere (og ved et sted er den væk på telefonen)
      const fremme = Boolean(kloder.id) && !kloder.påVej && dyk.tilstand !== 'op';
      tidLag.classList.toggle('ved-klode', fremme);
      tidLag.classList.toggle('ved-sted', fremme && Boolean(kloder.sted));
      if (note !== noteVist) { noteVist = note; noteLinje.textContent = note; }
    };

    // ---------- Tællerne øverst (Jupiters takt) og rammen (Saml dem alle) ----------
    const tæller = document.createElement('div');
    tæller.className = 'ab-taeller';
    tæller.hidden = true;
    tæller.innerHTML = '<span></span><span></span>';
    vindue.append(tæller);
    const ramme = document.createElement('div');
    ramme.className = 'ab-ramme';
    ramme.hidden = true;
    ramme.innerHTML = '<div class="ab-ramme-titel"></div><div class="ab-ramme-navne"><span></span><span></span></div><div class="ab-ramme-del"></div>';
    ramme.firstChild.textContent = TEKST.ramme;
    const [månenNavn, kuglenNavn] = ramme.querySelectorAll('.ab-ramme-navne span');
    månenNavn.textContent = TEKST.månen;
    kuglenNavn.textContent = TEKST.kuglen;
    const rammeDel = ramme.querySelector('.ab-ramme-del');
    vindue.append(ramme);

    // Månen og kuglen i rammen: tegnet i 3D oven på alt andet (ingen dybde), på rammens plads på skærmen
    const hud = new THREE.Group();
    hud.visible = false;
    gruppe.add(hud);
    const bund = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x03050c, transparent: true, opacity: 0.86, depthTest: false, depthWrite: false }));
    bund.renderOrder = 20;
    hud.add(bund);
    const månen = lavIsmåne(1, { farve: [1, 0.98, 0.95], lys: 1.15, segmenter: TEST_HURTIG ? 24 : 64 });
    const kuglen = lavIsmåne(1, { farve: [0.78, 0.72, 0.66], segmenter: TEST_HURTIG ? 24 : 48, klump: { frø: 7, styrke: 0.035 } });
    for (const m of [månen, kuglen]) {
      m.gruppe.traverse((o) => { if (o.material) { o.material.depthTest = false; o.material.depthWrite = false; o.renderOrder = 21; } });
      hud.add(m.gruppe);
    }
    hent('maanen-2k.jpg', (t) => månen.sætKort(t), { farve: false, kanaler: 1 });

    // ---------- Kameraets flyvning (van Wijk og Nuijs vej, som overblikket) ----------
    let flyvning = null;
    const tilMål = new THREE.Vector3();
    const hjælp = new THREE.Vector3(), hjælp2 = new THREE.Vector3();
    function flyvTil({ mål, afstand, retning = null, varighed = null, færdig = null }) {
      const fra = orbit.target.clone();
      const w0 = kamera.position.distanceTo(fra);
      const r0 = kamera.position.clone().sub(fra).normalize();
      tilMål.copy(mål);
      const vej = glatVej(fra.distanceTo(tilMål), w0, afstand);
      flyvning = {
        mål: mål.clone(), fra, r0, r1: retning ? retning.clone().normalize() : r0.clone(), vej, tid: 0,
        T: ROLIG ? 0 : varighed ?? THREE.MathUtils.clamp(vej.S * 0.6, 1.4, 3), færdig, d: Math.max(fra.distanceTo(tilMål), 1e-9),
      };
      orbit.enabled = false;
      verden.målAfstand = null;
    }
    function flyv(dt) {
      const f = flyvning;
      if (!f) return;
      f.tid += dt;
      const e = f.T ? glat(Math.min(1, f.tid / f.T)) : 1;
      const s = e * f.vej.S;
      orbit.target.lerpVectors(f.fra, f.mål, Math.min(1, f.vej.u(s) / f.d));
      const retning = hjælp.copy(f.r0).lerp(f.r1, e).normalize();
      kamera.position.copy(orbit.target).addScaledVector(retning, f.vej.w(s));
      if (e >= 1) {
        flyvning = null;
        orbit.enabled = true;
        f.færdig?.();
      }
    }
    // Afstanden, hvor en kasse (halv bredde og halv højde i AU) passer i hullet mellem panelerne
    const t20 = Math.tan(20 * GRAD);
    const afstandForBoks = (hb, hh, bund = 0) => { // (bund: så mange pixel nederst i hullet er dækket)
      const { hul } = verden;
      return Math.max(hb / (t20 * hul.width / innerHeight), hh / (t20 * (hul.height - bund) / innerHeight)) * 1.06;
    };
    const pxPr = (afstand) => (2 * afstand * t20) / innerHeight; // AU pr. skærmpixel

    // Stederne: hvorfra kameraet ser, og hvad der skal være i billedet
    const jupiterRetning = () => hjælp2.set(...tilProgram(plads('jupiter', new Date(dato)))).setY(0).normalize();
    function blik(id) {
      const j = jupiterRetning().clone();
      if (id === 'takt' || id === 'hullerne') {
        // I turen står alt over skinnen og datoboksen (set oppefra er nedad på skærmen +z, så målet flyttes den vej)
        const bund = tur?.kører() ? overlag().offsetHeight : 0, h = id === 'takt' ? 5.75 : 3.75;
        const afstand = afstandForBoks(h, h, bund);
        return { mål: new THREE.Vector3(0, 0, (bund / 2) * pxPr(afstand)), retning: new THREE.Vector3(0, 1, 0.04), afstand };
      }
      if (id === 'trojanerne') {
        // Hele Jupiters bane næsten oppefra med Solen i midten: Jupiter flytter sig hele tiden (30° om året), så et blik, der
        // følger Jupiter, ville være forkert efter et par sekunder (og det at følge Jupiter er kontakten "Drej med Jupiter")
        return { mål: new THREE.Vector3(), retning: new THREE.Vector3(0, 1, 0).addScaledVector(j, -0.22), afstand: afstandForBoks(6.1, 5.9) };
      }
      // Hjemblikket: skråt oppefra, Jupiter på den fjerne side lidt til højre
      const az = Math.atan2(j.x, j.z) + Math.PI + 40 * GRAD;
      const r = new THREE.Vector3(Math.sin(az) * Math.cos(HØJDE * GRAD), Math.sin(HØJDE * GRAD), Math.cos(az) * Math.cos(HØJDE * GRAD));
      return { mål: new THREE.Vector3(), retning: r, afstand: afstandForBoks(5.75, 3.7) };
    }

    // ---------- Dykket (A2, js/asteroider/dyk.js) ----------
    // Den gule ring står forrest i bæltet set fra hjemblikket (2,8 AU fra Solen i Jordens baneplan)
    const ringAU = blik('asteroider').retning.setY(0).normalize().multiplyScalar(2.8);
    const dyk = lavDyk({
      verden, system, gruppe, vindue, tekst: TEKST, ringAU,
      // (ringen bliver stående under den korte tilpasning på 0,5 s, når linjen vokser efter gættet)
      kanDykke: () => (!tur?.kører() || tur.trin() === 'dyk') && Boolean(bælte) && stedNu === 'asteroider' && !(flyvning && flyvning.T > 0.5) && !takt.kører && samle === 0 && samleMål === 0 && sorter < 0.02 && sorterMål === 0,
      vedTryk: () => { tur?.vedDyk(); gåTil('inde'); },
    });
    // Vesta (A3b, js/asteroider/klode.js): flyvningen langs Dawns vej, kloden og stederne
    const kloder = lavKloder({ verden, system, gruppe, vindue, tekst: TEKST, dyk, passer: (au) => afstandForBoks(au, au * 0.95) });
    const slag = lavSlag(verden); // slaget på Vesta og lupen under Occator (A4, i turen og ved stederne bagefter)
    const lupe = lavOccatorLupe(vindue, TEKST.lupe);
    let tur = null; // turen (js/asteroider/tur.js), laves til sidst
    const bagKloden = (p) => Boolean(kloder.id) && kloder.skjuler(p); // (navnene på det, der er bag kloden, skjules)
    let datoFør = start; // programmets dato, før man fløj til kloden (den kommer tilbage på vejen ud)
    // Solen, Mars og Jupiter i scenen: pladsen (AU) med dyk.tilVerden (er den for langt væk, lægges den ind på himlen i
    // samme retning) og radius rAU, mindst minPx pixel. r0: kuglens egen radius.
    function stil(obj, au, rAU, minPx, r0 = 1) {
      const d = dyk.tilVerden(au, obj.position);
      obj.scale.setScalar(Math.max(rAU * dyk.k * dyk.faktor, minPx * pxPr(d)) / r0);
      return d;
    }

    // ---------- Sortér, saml og fremhæv ----------
    let sorter = 0, sorterMål = 0;
    let samle = 0, samleMål = 0; // 0-1
    let bælteLys = 1, bælteLysMål = 1, trojanLys = 0.8, trojanLysMål = 0.8;
    let drej = false; // "Drej med Jupiter"
    let jupiterVinkel = null;
    function sætUniforms() {
      if (!bælte) return;
      const u = bælte.u;
      u.uDag.value = dagFraEpoke(dato);
      u.uSorter.value = glat(sorter);
      u.uSamle.value = samle;
      u.uSving.value = ROLIG ? 0 : 2.4 * Math.PI;
      u.uPx.value = verden.renderer.getPixelRatio();
      u.uAfstand0.value = afstandForBoks(5.75, 3.7);
      // Lysstyrken følger, hvor stort bæltet er på skærmen (ellers bliver midten hvid på små skærme, hvor prikkerne ligger
      // oven i hinanden), og en tablet har en tredjedel så mange prikker
      const bæltePx = 2.8 / pxPr(kamera.position.distanceTo(orbit.target));
      u.uMaksPx.value = dyk.aktiv() ? MAKS_PX : LAV_KVALITET ? 2.5 : 3;
      u.uLys.value = (dyk.aktiv() ? 0.55 : 0.4 * THREE.MathUtils.clamp((bæltePx / 200) ** 0.8, 0.3, 1.3)) * (ANTAL < 30000 ? 1.4 : 1);
      u.uBaelteLys.value = bælteLys;
      u.uTrojanLys.value = trojanLys;
      u.uKugle.value.copy(kuglePos);
      u.uAkse.value.copy(kameraAkse);
    }

    // Skyderen "Sortér efter banens størrelse" (0-100). Slipper man efter 85 %, glider den selv i mål.
    const skyder = {
      skyder: true, navn: 'Sortér efter banens størrelse', min: 0, max: 100, trin: 1, værdi: 0,
      vis: (x) => (x <= 2 ? 'Som de er nu' : x >= 98 ? 'Efter banens størrelse' : `${x} %`),
      ændring: (x) => { stopTakt(); sorter = sorterMål = x / 100; },
      slip: (x) => { if (x >= 85) sorterMål = 1; },
    };
    function sætSorter(mål, glid = true) {
      sorterMål = mål;
      if (!glid || ROLIG) sorter = mål;
    }

    // "Saml dem alle" og tilbage igen
    const samlKnap = {
      get tekst() { return samleMål > 0 ? TEKST.tilbage : TEKST.saml; },
      handling: () => {
        stopTakt();
        if (samleMål > 0) { samleMål = 0; return; }
        samleMål = 1;
        samle = Math.min(samle, 0.0001);
      },
      deaktiv: () => !bælte,
      skjul: () => takt.kører,
    };
    // "Jupiters takt" (drejebogens trin 3)
    const takt = {
      kører: false, tur: false, del: 0, t: 0, løber: false, pauset: false, frys: 0, efter: 0, dato0: 0, klippeM0: 0, møder: [], e: 0.05, e0: 0.05,
      omgangeK: 0, omgangeJ: 0, vejK: 0, vejJ: 0, forrigeK: 0, forrigeJ: 0,
    };
    // Mens takten kører, står den i bjælken som trin (‹, "Næste ›" og ✕), så knapperne er væk imens
    const taktKnap = { tekst: TEKST.takt, handling: () => startTakt(), skjul: () => takt.kører };

    // Kontakten "Drej med Jupiter" (det, man selv finder: trojanerne og Hilda-trekanten står stille)
    const drejKnap = { tekst: 'Drej med Jupiter', til: false, skift: (til) => { drej = til; jupiterVinkel = null; } };
    const navneK = navneKnap((til) => { navneTil = til; });
    // Inde i bæltet: "Som øjet ser" og vejen ud
    const øjeKnap = { tekst: TEKST.somØjet, til: false, skift: (til) => dyk.somØjet(til) };
    const udKnap = { tekst: TEKST.udAf, handling: () => gåTil('asteroider') };
    const slagKnap = { tekst: TEKST.slaget, handling: () => visSlaget(), skjul: () => kloder.sted !== 'rheasilvia', deaktiv: () => dyk.flyver() || slag.kører() };
    const lupeKnap = { tekst: TEKST.underOccator, til: false, skift: (til) => lupe.vis(til), skjul: () => kloder.sted !== 'occator' };
    const visLupe = (til) => { lupe.vis(til); if (lupeKnap.til !== til) sætKontakt(TEKST.underOccator, til); };
    function visSlaget() {
      if (kloder.sted !== 'rheasilvia' || dyk.flyver()) return;
      slag.start(kloder.rod, kloder.stedKm('rheasilvia', new THREE.Vector3()));
      slagLyd = false;
    }
    let slagLyd = true, spilDt = 0; // (spilDt: spiltiden siden sidste billede, så slaget og lupen står stille under pause)
    const STYR = {
      ude: [navneK, skyder, drejKnap, samlKnap, taktKnap], inde: [navneK, øjeKnap, udKnap],
      klode: [navneK, { tekst: TEKST.dawnIgen, handling: () => gåTil(kloder.id, false, true), deaktiv: () => dyk.flyver() }, slagKnap, lupeKnap, udKnap],
    };
    const styring = [...STYR.ude];
    let styringNu = 'ude';
    function sætStyring(til) {
      if (til === styringNu) return;
      styringNu = til;
      if (til !== 'inde') { øjeKnap.til = false; dyk.somØjet(false); }
      styring.splice(0, styring.length, ...STYR[til]);
      opdaterKnapper();
    }

    // ---------- Stederne ----------
    // Bæltet står stille på datoen, usorteret og ikke samlet (inde i bæltet og ved kloderne)
    function stilBælte() {
      flyvning = null;
      samle = 0;
      sætSorter(0, false);
      skyder.sæt?.(0);
      bælteLysMål = bælteLys = 1;
      trojanLysMål = trojanLys = 0.8;
    }
    function gåTil(id, hop = false, forfra = false) {
      if (!['asteroider', 'hullerne', 'inde', 'trojanerne'].includes(id) && !klodeFor(id)) return;
      stopTakt();
      samleMål = 0;
      if (klodeFor(id)) {
        if (!baner || !bælte) return;
        if (!kloder.id) datoFør = dato;
        stedNu = id;
        stilBælte();
        if (!jorden) { jorden = lavPlanet('jorden', JORD_R); planeter.push(jorden); }
        kloder.gåTil(id, dato, forfra);
        if (hop) for (let i = 0; i < 2; i++) { dyk.test.hop(); kloder.opdater(månedTekst); }
        sætStyring('klode');
        return;
      }
      if (id === 'inde' && kloder.id) {
        // Fra en klode: ud til bæltet først, og så ned til klippen
        stedNu = 'inde';
        sætStyring('ude');
        dyk.ud(blik('asteroider'), () => { dato = datoFør; kloder.ryd(); gåTil('inde'); });
        if (hop) dyk.test.hop();
        return;
      }
      if (id === 'inde') {
        // Dykket: bæltet står stille på datoen, usorteret og ikke samlet
        if (!baner || !bælte || dyk.tilstand === 'ned' || dyk.tilstand === 'inde') return;
        stedNu = 'inde';
        stilBælte();
        dyk.start(baner, dato);
        if (hop) dyk.test.hop();
        sætStyring('inde');
        return;
      }
      stedNu = id;
      const b = blik(id);
      const indstil = () => {
        sætSorter(id === 'hullerne' && !tur?.kører() ? 1 : 0); // (i turen sorterer man selv)
        bælteLysMål = id === 'trojanerne' ? 0.3 : 1;
        trojanLysMål = id === 'trojanerne' ? 1.5 : 0.8;
      };
      if (dyk.aktiv()) {
        // Ud af bæltet først (ned i skala), så til stedet
        sætStyring('ude');
        dyk.ud(b, () => { if (kloder.id) dato = datoFør; kloder.ryd(); jupiterVinkel = null; indstil(); });
        if (hop) dyk.test.hop();
        return;
      }
      flyvTil({ ...b, varighed: hop ? 0.0001 : null });
      indstil();
    }

    // ---------- Jupiters takt ----------
    // Klippen i 3:1-hullet går præcis 3 gange så hurtigt som Jupiter (n = 3 · Jupiters). Den starter 60° foran Jupiter,
    // så det første møde kommer efter ca. 1,2 s. Møderne sker de samme to steder (180° fra hinanden).
    const taktGruppe = new THREE.Group();
    taktGruppe.visible = false;
    system.add(taktGruppe);
    // Klippen og Jupiter skal kunne ses på en tablet uden at kigge efter (orkestratorens ønske 7. december 2026): et skær
    // om begge, en lys kerne i klippen og et kort spor bag dem (klippen ca. et år, Jupiter ca. to år)
    const klippe = glød(0xfff0b0, 1, 1);
    const klippeKerne = glød(0xffffff, 1, 1);
    const jupiterSkær = glød(0xffc870, 1, 0.55);
    taktGruppe.add(klippe, klippeKerne, jupiterSkær);
    // Sporet er bløde prikker (en streg på 1 pixel kunne ikke ses), der bliver svagere bagud
    const lavSpor = (farve, n = 40, px = 7) => {
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
      const c = new Float32Array(n * 3), f = new THREE.Color(farve);
      for (let i = 0; i < n; i++) { const t = (1 - i / (n - 1)) ** 1.3; c.set([f.r * t, f.g * t, f.b * t], i * 3); }
      geo.setAttribute('color', new THREE.BufferAttribute(c, 3));
      const prikker = new THREE.Points(geo, new THREE.PointsMaterial({
        size: px * verden.renderer.getPixelRatio(), sizeAttenuation: false, map: blødTekstur(), vertexColors: true,
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      prikker.frustumCulled = false;
      taktGruppe.add(prikker);
      return prikker;
    };
    const klippeSpor = lavSpor(0xffe27a), jupiterSpor = lavSpor(0xffb050, 40, 9);
    const sporP = [0, 0, 0];
    // Sporet: pladserne fra nu og bagud (spænd i døgn), regnet med plads(dag) → [X, Y, Z] i ekliptikken
    function tegnSpor(spor, spænd, plads) {
      const a = spor.geometry.attributes.position.array, n = a.length / 3;
      for (let i = 0; i < n; i++) a.set(tilProgram(plads(-spænd * (i / (n - 1)))), i * 3);
      spor.geometry.attributes.position.needsUpdate = true;
    }
    const taktBaneGeo = new THREE.BufferGeometry();
    taktBaneGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(160 * 3), 3));
    const taktBane = new THREE.LineLoop(taktBaneGeo, new THREE.LineBasicMaterial({ color: GUL, transparent: true, opacity: 0.85, depthWrite: false }));
    taktGruppe.add(taktBane);
    const trækGeo = new THREE.BufferGeometry();
    trækGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
    const træk = new THREE.Line(trækGeo, new THREE.LineBasicMaterial({ color: GUL, transparent: true, opacity: 0, depthWrite: false }));
    taktGruppe.add(træk);
    const mødeGeo = new THREE.RingGeometry(0.85, 1, 48);
    mødeGeo.rotateX(-Math.PI / 2);
    const mødeSteder = [0, 1].map(() => {
      const m = new THREE.Mesh(mødeGeo, new THREE.MeshBasicMaterial({ color: GUL, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
      m.userData = { lys: 0, sat: false };
      taktGruppe.add(m);
      return m;
    });
    const N_KLIPPE = 3 * N_JUPITER;
    const klippeA = (0.01720209895 / N_KLIPPE) ** (2 / 3); // 2,50 AU
    const jupiterLængde = (ms) => { const x = plads('jupiter', new Date(ms)); return Math.atan2(x[1], x[0]); };
    const klippePlads = (dag, ud) => banePlads(klippeA, takt.e, 0, 0, 0, takt.klippeM0, dag, ud, N_KLIPPE);
    const kx = [0, 0, 0];
    function tegnTaktBane() {
      const a = taktBaneGeo.attributes.position.array;
      for (let i = 0; i < 160; i++) {
        const E = (i / 160) * Math.PI * 2;
        const x = klippeA * (Math.cos(E) - takt.e), y = klippeA * Math.sqrt(1 - takt.e * takt.e) * Math.sin(E);
        a.set(tilProgram([x, y, 0]), i * 3);
      }
      taktBaneGeo.attributes.position.needsUpdate = true;
    }
    // Delene (stilguidens regel B10, jeres fund 7. december 2026): hver del kører og står så stille med sin tekst, til
    // man trykker "Næste ›" eller ▶. 0: klippen 3 omgange, Jupiter 1. 1: de mødes de samme to steder (tre møder, tiden
    // holder en pause ved hvert). 2: Jupiter trækker (banen strækkes, nogle millioner år). 3: slynget ud. 4: hullet.
    const P_J = (2 * Math.PI) / N_JUPITER; // døgn: én omgang for Jupiter
    function startTakt() {
      samleMål = 0;
      // Til Hullerne, men så langt ude, at Jupiters bane er med
      if (stedNu !== 'hullerne') gåTil('hullerne');
      flyvTil({ ...blik('takt') });
      sætSorter(1);
      takt.dato0 = dato;
      takt.kører = true;
      takt.løber = false;
      taktDel(0);
    }
    // I turen (A4) kører takten selv i ét stræk, mens man læser: Jupiter en omgang fra start med de tre møder, så banen,
    // klippen, der slynges væk, og hullet. Ingen undertekster og ingen pause: Turens linje fortæller, og skiltene står ved møderne
    function startTaktTur() {
      flyvTil({ ...blik('takt') });
      sætSorter(1);
      Object.assign(takt, { dato0: dato, kører: true, tur: true, løber: false, del: -1 });
      taktDel(1);
    }
    // Start del n. Del 0 og 1 starter på faste datoer (én omgang for Jupiter fra hinanden), så klippen og Jupiter står
    // det samme sted i forhold til hinanden i starten af begge (klippen 45° bag Jupiter: det første møde efter ca. et år).
    function taktDel(n) {
      if (!takt.kører) return;
      // "Næste ›" sætter tiden i gang (og ▶ går videre): kommer begge på én gang, startes delen kun én gang
      if (n === takt.del && takt.løber && takt.t === 0) return;
      n = THREE.MathUtils.clamp(n, 0, TAKT_DELE - 1);
      takt.del = n;
      takt.t = 0;
      takt.frys = 0;
      takt.løber = n < TAKT_DELE - 1;
      takt.pauset = false;
      takt.efter = 0;
      if (n <= 1) {
        const o = takt.tur ? 0 : n; // hele omgange for Jupiter, før delen starter
        dato = takt.dato0 + o * P_J * 864e5;
        const lJ = jupiterLængde(dato);
        takt.klippeM0 = lJ - 45 * GRAD - N_KLIPPE * dagFraEpoke(dato);
        Object.assign(takt, { e: 0.05, møder: [], omgangeK: 3 * o, omgangeJ: o, vejK: 6 * Math.PI * o, vejJ: 2 * Math.PI * o, forrigeK: lJ - 45 * GRAD, forrigeJ: lJ });
        for (const m of mødeSteder) { m.userData.sat = false; m.userData.lys = 0; }
      } else takt.e = TAKT_E[n - 2];
      takt.e0 = takt.e;
      træk.material.opacity = 0;
      tegnTaktBane();
      taktGruppe.visible = n < TAKT_DELE - 1;
      tæller.hidden = n > 1;
      bælteLysMål = n === TAKT_DELE - 1 ? 1 : 0.35;
      mars.linje.material.opacity = n === 2 || n === 3 ? 0.9 : 0.5;
      if (!takt.tur) fase(...TEKST.taktDele[n], [n + 1, TAKT_DELE]);
      tegnTakt(0);
    }
    function taktFærdig() {
      if (takt.tur) { taktDel(takt.del + 1); return; }
      takt.løber = false;
      takt.pauset = true;
      tiden('pause'); // ▶ går videre til næste del (tempo nedenfor)
    }
    function stopTakt() {
      if (!takt.kører) return;
      takt.kører = takt.tur = false;
      takt.løber = false;
      taktGruppe.visible = false;
      tæller.hidden = true;
      bælteLysMål = stedNu === 'trojanerne' ? 0.3 : 1;
      mars.linje.material.opacity = 0.5;
      fase(null);
      if (takt.pauset) tiden('spil');
      takt.pauset = false;
    }
    const vinkelForskel = (a, b) => { let d = (a - b) % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; return d; };
    function kørTakt(dt) {
      if (!takt.løber) return;
      const n = takt.del;
      // Ved et møde holder tiden en pause (del 1), så man kan se, hvor det sker
      if (takt.frys > 0) {
        takt.frys = Math.max(0, takt.frys - dt);
        tegnTakt(dt);
        return;
      }
      takt.t += dt;
      if (n <= 1) {
        dato += dt * (takt.tur ? TAKT_FART_TUR : TAKT_FART[hurtig ? 1 : 0]) * ÅR_MS;
        // Del 0 slutter præcis efter én omgang for Jupiter
        const slut = takt.dato0 + P_J * 864e5;
        if (n === 0 && dato >= slut) dato = slut;
        const dag = dagFraEpoke(dato);
        klippePlads(dag, kx);
        const lK = Math.atan2(kx[1], kx[0]);
        const lJ = jupiterLængde(dato);
        // Omgangene: hele omgange, siden takten startede (vejen lagt sammen, mod uret)
        takt.vejK += vinkelForskel(lK, takt.forrigeK);
        takt.vejJ += vinkelForskel(lJ, takt.forrigeJ);
        // (0,01 omgang i overskud: efter del 0 står de præcis, hvor de startede, og afrundingen må ikke give 2,9999)
        takt.omgangeK = Math.floor(takt.vejK / (2 * Math.PI) + 0.01);
        takt.omgangeJ = Math.floor(takt.vejJ / (2 * Math.PI) + 0.01);
        // Et møde: klippen kommer forbi Jupiter (forskellen i længde skifter fortegn fra minus til plus)
        const d = vinkelForskel(lK, lJ), dFør = vinkelForskel(takt.forrigeK, takt.forrigeJ);
        if (n === 1 && dFør < 0 && d >= 0 && Math.abs(d) < 0.5) {
          const p = new THREE.Vector3(...tilProgram(kx));
          // Samme sted som et tidligere møde (inden for 25°)? Så lyser det samme sted op igen
          let m = mødeSteder.find((x) => x.userData.sat && x.position.angleTo(p) < 25 * GRAD);
          if (!m) { m = mødeSteder.find((x) => !x.userData.sat); if (m) { m.userData.sat = true; m.position.copy(p); } }
          if (m) m.userData.lys = 1;
          takt.møder.push(lK);
          const a = trækGeo.attributes.position.array;
          a.set(p.toArray(), 0);
          a.set(tilProgram(plads('jupiter', new Date(dato))), 3);
          trækGeo.attributes.position.needsUpdate = true;
          træk.material.opacity = 1;
          takt.frys = TAKT_FRYS;
        }
        takt.forrigeK = lK;
        takt.forrigeJ = lJ;
        if (n === 0 && dato >= slut) taktFærdig();
        else if (n === 1 && takt.møder.length >= 3) { takt.efter += dt; if (takt.efter > 0.6) taktFærdig(); }
      } else if (n === 2 || n === 3) {
        // Banen strækkes (del 2, nogle millioner år på 4 s), og klippen slynges ud (del 3). Klippen går rundt imens.
        dato += dt * TAKT_FART[hurtig ? 1 : 0] * ÅR_MS;
        const T = TAKT_S[n - 2];
        takt.e = takt.e0 + (TAKT_E[n - 1] - takt.e0) * glat(Math.min(1, takt.t / T));
        tegnTaktBane();
        if (takt.t >= T + (n === 3 ? 0.6 : 0)) taktFærdig();
      }
      tegnTakt(dt);
    }
    // Klippen, sporene, mødestederne og den gule streg til Jupiter
    function tegnTakt(dt) {
      const n = takt.del;
      const dag = dagFraEpoke(dato);
      klippePlads(dag, kx);
      træk.material.opacity = takt.frys > 0 ? 1 : Math.max(0, træk.material.opacity - dt * 1.6);
      for (const m of mødeSteder) {
        if (takt.frys === 0) m.userData.lys = Math.max(0, m.userData.lys - dt * 1.2);
        m.material.opacity = m.userData.sat ? (n >= 2 ? 0.3 : 0.35 + 0.65 * m.userData.lys) : 0;
      }
      tæller.firstChild.textContent = TEKST.klippen(takt.omgangeK);
      tæller.lastChild.textContent = TEKST.jupiter(takt.omgangeJ);
      const fald = n === 3 ? Math.max(0, 1 - takt.t / TAKT_S[1]) : 1;
      klippe.position.set(...tilProgram(kx));
      klippeKerne.position.copy(klippe.position);
      klippe.material.opacity = fald;
      klippeKerne.material.opacity = fald;
      // Sporene bag klippen (ca. et år) og Jupiter (ca. to år)
      tegnSpor(klippeSpor, ÅR_DØGN, (d) => klippePlads(dag + d, sporP));
      tegnSpor(jupiterSpor, 2 * ÅR_DØGN, (d) => plads('jupiter', new Date(dato + d * 864e5)));
      klippeSpor.material.opacity = fald;
      taktBane.material.opacity = 0.85 * fald;
    }

    // ---------- Hvert billede (også i pause): kameraet, sorteringen, samlingen, navnene og rammen ----------
    const kuglePos = new THREE.Vector3();
    const kameraAkse = new THREE.Vector3();
    const v = new THREE.Vector3();
    // p i AU (scenens plads regnes af dyk.tilVerden, også når det er lagt ind på himlen)
    const skærmPunkt = (p, ud) => {
      dyk.tilVerden(p, v);
      v.project(kamera);
      ud.x = ((v.x + 1) / 2) * innerWidth;
      ud.y = ((1 - v.y) / 2) * innerHeight;
      ud.synlig = v.z < 1 && v.z > -1;
      return ud;
    };
    const vestaSkærm = { x: 0, y: 0, synlig: false }, ceresSkærm = { x: 0, y: 0, synlig: false };
    const solSkærm = { x: 0, y: 0, synlig: false };
    const bælteSkærm = { x: 0, y: 0, synlig: false };
    const ringPunkt = { x: 0, y: 0, synlig: false }, hulSkærm = { x: 0, y: 0, synlig: false };
    let vr = vindue.getBoundingClientRect(); // vinduets plads (måles én gang pr. billede)
    const sæt = (e, p, vis) => {
      e.hidden = !vis;
      if (!vis) return;
      e.style.transform = `translate(${(p.x - vr.left).toFixed(1)}px, ${(p.y - vr.top).toFixed(1)}px)`;
    };
    // Et punkt på skærmen (side-pixel) i verden i samme dybde som kameraets mål
    const iDybde = (x, y, ud) => {
      const z = v.copy(orbit.target).project(kamera).z;
      return ud.set((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2, z).unproject(kamera);
    };
    // Rammen: øverst til venstre i hullet mellem panelerne (Styr-boksen står til højre)
    const rammeMål = () => {
      const { hul } = verden;
      // (i turen er kuglen ved siden af Månen det, trinet handler om, så rammen er større, når der er plads)
      const lille = tur?.kører() && hul.width > 700 && hul.height > 330 ? 310 : Math.min(hul.width, hul.height) < 500 ? 168 : 228;
      if (rammeStor <= 0) return { x: hul.left + 12, y: hul.top + 12, b: lille, h: Math.round(lille * 0.7) };
      // Bæltet er tomt, så rammen glider ind midt i scenen og bliver stor (kun i turen, tur.stortKort)
      const fri = hul.height - overlag().offsetHeight - 24, g = glat(rammeStor);
      const stor = Math.max(lille, Math.min(620, hul.width - 24, fri / 0.7));
      const b = lille + (stor - lille) * g, x = (hul.width - stor) / 2, y = 12 + (fri - stor * 0.7) / 2;
      return { x: hul.left + 12 + (x - 12) * g, y: hul.top + 12 + (y - 12) * g, b, h: Math.round(b * 0.7) };
    };
    let rammeStor = 0; // 0-1
    const samletPlads = (k, ud) => {
      // Det samme som shaderen: Kepler, sortering, programmets retninger og spiralen ind til kuglen
      const X = pladsAf(baner, k, dagFraEpoke(dato));
      const s = glat(sorter);
      const l = Math.atan2(X[1], X[0]);
      X[0] += (baner.a[k] * Math.cos(l) - X[0]) * s; X[1] += (baner.a[k] * Math.sin(l) - X[1]) * s; X[2] *= 1 - s;
      ud.set(...tilProgram(X));
      const start = bælte.punkter.geometry.attributes.samle.array;
      const u = THREE.MathUtils.clamp((samle - start[k * 2]) / start[k * 2 + 1], 0, 1);
      if (u > 0) ud.sub(kuglePos).applyAxisAngle(kameraAkse, (ROLIG ? 0 : 2.4 * Math.PI) * u).multiplyScalar(1 - u * u).add(kuglePos);
      return { u };
    };
    const flyverP = new THREE.Vector3();
    const flyverSkærm = { x: 0, y: 0, synlig: false };
    function kugleBredde() {
      // Kuglens bredde (km) efter hvor langt samlingen er nået (drejebogens trin 2: 1. Ceres, 2. de tre næste, 3. resten)
      const slut = (d) => d[0] + d[1];
      if (samle < slut(SAML_DELE.ceres)) return 0;
      if (samle < slut(SAML_DELE.tre) - 0.04) return KUGLE.ceres;
      if (samle < SAML_DELE.andre[0] + 0.1) return KUGLE.fire;
      const f = glat(THREE.MathUtils.clamp((samle - SAML_DELE.andre[0] - 0.1) / (SAML_DELE.andre[1] - 0.1), 0, 1));
      return Math.cbrt(KUGLE.fire ** 3 + f * (KUGLE.alle ** 3 - KUGLE.fire ** 3));
    }
    let rammeDelVist = '';

    function hvertBillede(dt) {
      if (!aktiv) return;
      vr = vindue.getBoundingClientRect();
      flyv(dt);
      dyk.opdater(dt); // dykket: kameraet, den flydende midte, tælleren og mærket
      // Ved en klode: datoen følger Dawn på vej derhen og glider tilbage til i dag på vejen ud
      const klodeId = kloder.id;
      let spol = 0; // hvor hurtigt datoen spoles (0-1): Bæltet tones ned, så prikkerne ikke flimrer
      if (klodeId) {
        if (dyk.tilstand === 'op') { const e = dyk.fremdrift(); dato = kloder.dato + (datoFør - kloder.dato) * glat(e); spol = Math.sin(Math.PI * e); }
        else { const før = dato; dato = kloder.dato; spol = kloder.påVej ? Math.min(1, Math.abs(dato - før) / (ÅR_MS * 0.12)) : 0; }
      }
      kloder.opdater(månedTekst);
      const inde = dyk.aktiv();
      // Drej med Jupiter: kameraet (og målet) drejer om Solen lige så meget, som Jupiter har flyttet sig
      const lJ = jupiterLængde(dato);
      if (drej && jupiterVinkel != null && !flyvning && !inde) {
        const dv = vinkelForskel(lJ, jupiterVinkel);
        if (dv) {
          kamera.position.applyAxisAngle(OP, dv);
          orbit.target.applyAxisAngle(OP, dv);
        }
      }
      jupiterVinkel = lJ;
      // Sorteringen, samlingen og lyset glider mod deres mål
      if (sorter !== sorterMål) {
        sorter += Math.sign(sorterMål - sorter) * Math.min(Math.abs(sorterMål - sorter), dt / SORTER_S);
        skyder.sæt?.(Math.round(sorter * 100));
      }
      if (samle !== samleMål) samle += Math.sign(samleMål - samle) * Math.min(Math.abs(samleMål - samle), dt / (samleMål > samle ? SAML_S : TILBAGE_S));
      bælteLys += (bælteLysMål - bælteLys) * Math.min(1, dt * 3);
      trojanLys += (trojanLysMål - trojanLys) * Math.min(1, dt * 3);
      kamera.near = THREE.MathUtils.clamp(kamera.position.distanceTo(orbit.target) * 0.002, 1e-4, 0.05);
      kamera.updateProjectionMatrix();
      kamera.lookAt(orbit.target); // (styringen gør det samme bagefter, men rammen skal bruge retningen nu)
      kamera.updateMatrixWorld();
      kameraAkse.set(0, 0, 1).applyQuaternion(kamera.quaternion);

      // Planeterne: pladsen på datoen, mindst MIN_PX i radius. Under dykket bliver de (og Solen) tegnet mindre og mindre,
      // til de inde ved klippen har deres rigtige størrelse (g: 1 ude, 0 inde), og banerne toner væk.
      const g = dyk.overdriv();
      const vejVist = kloder.påVej || (Boolean(kloder.id) && dyk.tilstand === 'op');
      for (const p of planeter) {
        if (p === jorden) p.kugle.visible = p.linje.visible = p.prik.visible = vejVist;
        if (p === jorden && !vejVist) continue;
        p.pos.set(...tilProgram(plads(p.p, new Date(dato))));
        // Under "Jupiters takt" er Jupiter mindst 9 pixel i radius, så den kan ses på en tablet
        const minPx = takt.kører && p === jupiter ? 9 : 1.2 + (MIN_PX - 1.2) * g;
        const d = stil(p.kugle, p.pos, p.sand * (p.r / p.sand) ** g, minPx);
        skærmPunkt(p.pos, p.skærm);
        p.prik.visible = g < 0.999;
        if (p.prik.visible) {
          p.prik.position.copy(p.kugle.position);
          p.prik.scale.setScalar((p === jupiter ? 13 : 9) * pxPr(d));
          p.prik.material.opacity = (1 - g) * (p === jupiter ? 0.8 : 0.45);
        }
        if (inde) {
          p.linje.material.opacity = 0.5 * g;
          p.linje.visible = g > 0.02;
        } else p.linje.visible = true;
      }
      const dSol = stil(sol, hjælp.set(0, 0, 0), SOL_R * (SOL_SAND / SOL_R) ** (1 - g), 2.5, SOL_R);
      solLys.position.copy(sol.position);
      solLys.scale.setScalar(Math.max(sol.scale.x * SOL_R * 9 * (0.45 + 0.55 * g), 34 * pxPr(dSol)));
      for (const [c, a, b] of SOL_FARVER) c.lerpColors(a, b, 1 - g);

      // Rammen med Månen og kuglen
      const visRamme = !inde && (tur?.kører() ? tur.visMånen() : samle > 0 || samleMål > 0); // (i turen kun i trin 2)
      ramme.hidden = !visRamme;
      hud.visible = visRamme;
      const stor = visRamme && samle >= 0.999 && Boolean(tur?.stortKort()) ? 1 : 0;
      rammeStor = ROLIG || !visRamme ? stor : THREE.MathUtils.clamp(rammeStor + (stor ? dt / 1.6 : -dt / 0.5), 0, 1);
      const rm = rammeMål();
      if (visRamme) {
        ramme.style.transform = `translate(${rm.x - vr.left}px, ${rm.y - vr.top}px)`;
        ramme.style.width = `${rm.b}px`;
        ramme.style.height = `${rm.h}px`;
        ramme.style.fontSize = `${Math.min(17, Math.max(12, rm.b / 26)).toFixed(1)}px`;
        const pp = pxPr(kamera.position.distanceTo(orbit.target));
        iDybde(rm.x + rm.b / 2, rm.y + rm.h / 2, bund.position);
        bund.quaternion.copy(kamera.quaternion);
        bund.scale.set(rm.b * pp, rm.h * pp, 1);
        bund.material.opacity = 0.86 + 0.14 * rammeStor; // (den store dækker Solen og Jupiter helt)
        // Månen fylder ca. 50 % af rammens bredde, kuglen i samme skala til højre
        const mPx = rm.b * 0.5;
        iDybde(rm.x + rm.b * 0.33, rm.y + rm.h * 0.52, månen.gruppe.position);
        månen.gruppe.scale.setScalar((mPx / 2) * pp);
        const bredde = kugleBredde();
        iDybde(rm.x + rm.b * 0.8, rm.y + rm.h * 0.52, kuglen.gruppe.position);
        kuglen.gruppe.scale.setScalar(Math.max(1e-6, (mPx / 2) * (bredde / MÅNEN_KM) * pp));
        kuglen.gruppe.visible = bredde > 0;
        kuglenNavn.style.visibility = bredde > 0 ? 'visible' : 'hidden';
        kuglePos.copy(kuglen.gruppe.position);
        // Lyset fra venstre og lidt forfra, som Solen står i billedet
        const lys = hjælp.set(-0.75, 0.3, 0.6).applyQuaternion(kamera.quaternion).normalize();
        månen.sæt(lys);
        kuglen.sæt(lys);
        månen.gruppe.quaternion.copy(kamera.quaternion).multiply(MÅNE_DREJ);
        kuglen.gruppe.quaternion.copy(kamera.quaternion);
        const del = samle === 0 ? '' : samle >= 0.999 && samleMål === 1 ? (rm.b < 200 ? TEKST.samletKort : TEKST.samletSlut)
          : samle < SAML_DELE.tre[0] ? TEKST.samleDele[0] : samle < SAML_DELE.andre[0] ? TEKST.samleDele[1] : TEKST.samleDele[2];
        if (del !== rammeDelVist) {
          rammeDelVist = del;
          rammeDel.textContent = del;
          // "Lige nu" i panelet først, når kuglen er samlet (ellers står svaret der, før man har set det)
          forklaring(del === TEKST.samletSlut || del === TEKST.samletKort ? `<p>${TEKST.samletSlut}. Alt i bæltet vejer kun ca. 3 % af Månen, og Ceres alene er over en tredjedel af det.</p>` : '');
        }
      } else if (rammeDelVist) { rammeDelVist = ''; forklaring(''); }
      sætUniforms();
      if (bælte) {
        bælte.u.uTid.value = tidNu;
        if (kloder.id) bælte.u.uLys.value *= 1 - 0.85 * spol;
        // Klodens egen prik (nr. 0 er Vesta, nr. 1 Ceres) er væk, når den tegnes som klode
        bælte.punkter.geometry.setDrawRange(kloder.id ? KENDTE[kloder.id].indeks + 1 : 0, Infinity);
      }

      // Ringen ved 3:1 lyser op, når klipperne er sorteret
      const hulLys = THREE.MathUtils.smoothstep(sorter, 0.85, 1) * (samle > 0 ? 0 : 1);
      ring31.material.opacity = 0.75 * hulLys;
      const hulVist = !takt.kører || takt.del === TAKT_DELE - 1; // takten slutter med hullet
      ring31.visible = hulLys > 0 && hulVist;

      // Navnene
      skærmPunkt(hjælp.set(0, 0, 0), solSkærm);
      const vis = navneTil && !flyvning && !dyk.flyver() && rammeStor === 0; // (den store ramme står foran bæltet)
      sæt(navne.solen, solSkærm, vis && solSkærm.synlig && !bagKloden(hjælp.set(0, 0, 0)));
      sæt(navne.mars, mars.skærm, vis && mars.skærm.synlig && !bagKloden(mars.pos));
      sæt(navne.jupiter, jupiter.skærm, vis && jupiter.skærm.synlig && jupiter.skærm.y > verden.hul.top && !bagKloden(jupiter.pos)); // (ikke under toplinjen)
      // På Dawns vej: Jorden, Mars og kloden. Ved kloden: skiltene på stedet
      const vejNavne = kloder.påVej && dyk.fremdrift() > 0.08 && dyk.w > 0.05;
      sæt(navne.jorden, jorden?.skærm, vejNavne && jorden.skærm.synlig);
      if (vejNavne) sæt(navne.mars, mars.skærm, mars.skærm.synlig);
      sæt(navne.vesta, skærmPunkt(kloder.id === 'ceres' ? kloder.fraAU : kloder.prikAU, vestaSkærm), vejNavne && vestaSkærm.synlig);
      sæt(navne.ceres, skærmPunkt(kloder.prikAU, ceresSkærm), vejNavne && kloder.id === 'ceres' && ceresSkærm.synlig);
      for (const x of stedSkilte) {
        const vis2 = navneTil && kloder.sted && !dyk.flyver() && !(slag.kører() && slag.tid() < 4) && // (først slaget, så navnene)
          TEKST.skilteVed[kloder.sted]?.includes(x.id) && kloder.stedAU(x.id, x.au);
        sæt(x.e, vis2 ? skærmPunkt(x.au, x.skærm) : x.skærm, Boolean(vis2) && x.skærm.synlig);
        // Skiltene ved krateret og bjerget står over ringen, og bjergets under den ved Rheasilvia, så de ikke rammer hinanden
        if (vis2 && kloder.sted !== 'snemanden') { const under = x.id === 'toppen' && kloder.sted === 'rheasilvia'; x.e.classList.toggle('under', under); x.e.classList.toggle('over', !under); }
      }
      // Bæltets navn: på den side af bæltet, der vender mod kameraet, lidt til siden
      const az = Math.atan2(kamera.position.x - orbit.target.x, kamera.position.z - orbit.target.z) + 0.55;
      skærmPunkt(hjælp.set(Math.sin(az) * 2.75, 0, Math.cos(az) * 2.75), bælteSkærm);
      sæt(navne.bæltet, bælteSkærm, vis && !inde && bælteSkærm.synlig && samle === 0 && sorter < 0.5 && stedNu !== 'trojanerne' && tur?.trin() !== 'huller');
      // Skiltet ved 3:1-hullet: det punkt på ringen, der står lavest på skærmen
      if (hulLys > 0.6 && hulVist) {
        let fundet = false;
        for (let i = 0; i < 48; i++) {
          const w = (i / 48) * Math.PI * 2;
          const q = skærmPunkt(hjælp.set(TAKT_A * Math.sin(w), 0, TAKT_A * Math.cos(w)), ringPunkt);
          if (q.synlig && (!fundet || q.y > hulSkærm.y)) { fundet = true; Object.assign(hulSkærm, q); }
        }
        sæt(hulMærke, hulSkærm, fundet);
      } else hulMærke.hidden = true;
      // Navnene på de fire største, mens de flyver ind til kuglen
      for (const f of flyveNavne) {
        let synlig = false;
        if (baner && bælte && samle > 0 && samle < 0.6 && samleMål === 1) {
          const { u } = samletPlads(KENDTE[f.id].indeks, flyverP);
          synlig = u > 0 && u < 1;
          if (synlig) skærmPunkt(flyverP, flyverSkærm);
        }
        sæt(f.e, flyverSkærm, synlig && flyverSkærm.synlig);
      }
      // Jupiters takt: klippen er mindst 5 pixel, og tællerne står øverst til venstre i hullet (Styr-boksen er til højre)
      if (takt.kører) {
        const pp = pxPr(kamera.position.distanceTo(klippe.position));
        klippe.scale.setScalar(34 * pp);
        klippeKerne.scale.setScalar(11 * pp);
        // Mødestederne er ringe på mindst 24 pixel i radius, så de kan ses uden om klippens skær
        for (const m of mødeSteder) m.scale.setScalar(Math.max(0.11, 24 * pp) * (1 + 0.6 * m.userData.lys));        jupiterSkær.position.copy(jupiter.pos);
        jupiterSkær.scale.setScalar(Math.max(jupiter.kugle.scale.x * 6, 52 * pp));
        const rm2 = rammeMål();
        tæller.style.transform = `translate(${rm2.x - vr.left}px, ${rm2.y - vr.top}px)`;
      }
      // Turens trin 3: "Jupiter trækker her" ved de to mødesteder, og "Samme sted igen!" ved det tredje møde
      mødeMærker.forEach((e, i) => {
        const til = takt.tur && takt.del === 1 && mødeSteder[i].userData.sat;
        const s = i === 0 && takt.møder.length > 2 ? TEKST.sammeSted : TEKST.trækker;
        if (til && e.lastChild.textContent !== s) e.lastChild.textContent = s;
        sæt(e, til ? skærmPunkt(mødeSteder[i].position, ringPunkt) : ringPunkt, til);
      });
      // Slaget og lupen (væk, når man forlader stedet)
      if (slag.kører() && kloder.sted !== 'rheasilvia') slag.slut();
      if (slag.opdater(spilDt, dyk.k / AU_KM) && !slagLyd && slag.tid() > slag.T_SLAG) { slagLyd = true; lyd.eksplosion(); }
      slagNote.hidden = !slag.kører();
      if (slag.kører()) dyk.øverst(slagNote);
      if (lupe.vist() && kloder.sted !== 'occator') visLupe(false);
      if (lupe.vist()) {
        // Datoboksen må ikke røre lupen (tablet på højkant), og en tynd streg peger op på saltet
        const salt = kloder.sted === 'occator' && !dyk.flyver() && kloder.stedAU('cerealia', lupeAU) ? skærmPunkt(lupeAU, lupeSkærm) : null;
        lupe.opdater(spilDt, verden.hul, vr, tidLag.getBoundingClientRect(), salt?.synlig ? salt : null);
      }
      spilDt = 0;
      tur?.hvertBillede(dt);
      visDato();
    }
    let tidNu = 0;
    let første = true;

    // Toningen, når tiden starter forfra efter 100 år: 0,25 s mod sort, datoen sættes tilbage, og 0,25 s frem igen
    let forfra = 0; // tiden tilbage af toningen (s)
    let nulstillet = false;
    const mørke = document.createElement('div');
    mørke.className = 'ob-mørke';
    vindue.append(mørke);
    const slagNote = document.createElement('div');
    slagNote.className = 'ab-afstand ab-slag';
    slagNote.textContent = TEKST.slagetTegnet;
    slagNote.hidden = true;
    vindue.append(slagNote);

    // ---------- Turen (A4, js/asteroider/tur.js) ----------
    const lupeAU = new THREE.Vector3(), lupeSkærm = { x: 0, y: 0, synlig: false };
    const pletAU = new THREE.Vector3(), pletSkærm = { x: 0, y: 0, synlig: false };
    tur = lavAsteroideTur({
      gåTil, sted: () => stedNu, dyk, kloder, vindue, overlag, tiden, vælgFænomen, fraLink, tekst: TEKST, mærke,
      sorter: () => sorter,
      sorterTil: (x, glid = false) => { stopTakt(); if (glid) sætSorter(x); else sorter = sorterMål = x; },
      saml: () => { if (samleMål === 0 && bælte) samlKnap.handling(); },
      samler: () => samleMål > 0,
      samlet: () => samleMål === 1 && samle >= 0.999,
      taktTur: startTaktTur,
      taktKører: () => takt.kører,
      slag: visSlaget,
      lupe: () => visLupe(true),
      rydEffekter: () => { slag.slut(); visLupe(false); },
      begræns: (g) => kloder.begræns(g),
      // Et element ved et sted på kloden (kun når stedet vender mod kameraet) og ved sydpolen
      stilVed: (e, s, vis) => { const til = vis && kloder.stedAU(s, pletAU); sæt(e, til ? skærmPunkt(pletAU, pletSkærm) : pletSkærm, til && pletSkærm.synlig); },
      stilSyd: (e, vis) => { if (vis) { kloder.sydpol(pletAU); skærmPunkt(pletAU, pletSkærm); } sæt(e, pletSkærm, vis && pletSkærm.synlig); },
      // Scenen har fået en ny størrelse: billedet af bæltet passes ind igen (inde og ved kloderne styrer dyk.js)
      stilKamera: () => { if (aktiv && !første && !dyk.aktiv() && !(flyvning && !takt.kører)) flyvTil({ ...blik(takt.kører ? 'takt' : stedNu), varighed: 0.5 }); },
    });

    return {
      styring,
      gåTil,
      sted: () => stedNu,
      hurtig: TEKST.tidFrem[1],
      tempo: (t) => {
        hurtig = t === 'hurtig';
        if (takt.kører && takt.pauset && t !== 'pause') taktDel(takt.del + 1); // ▶ går videre til næste del af takten
      },
      // Jupiters takt står som trin i bjælken: ‹, "Næste ›" (eller ↺ Forfra til sidst) og ✕
      trin: () => (takt.kører && !takt.tur ? { nr: takt.del, ialt: TAKT_DELE, næste: '', gå: taktDel, forfra: () => taktDel(0), stop: stopTakt } : null),
      altid(dt) {
        if (første) {
          // Kameraet glider ind skråt oppefra (skallen har stillet det langt væk)
          første = false;
          verden.målAfstand = null;
          orbit.autoRotate = false;
          const b = blik('asteroider');
          orbit.target.copy(b.mål);
          kamera.position.copy(b.mål).addScaledVector(b.retning, b.afstand * (ROLIG ? 1 : 1.5));
          if (!ROLIG) flyvTil({ ...b, varighed: 2.2 });
        }
        if (forfra > 0) {
          forfra = Math.max(0, forfra - dt);
          if (forfra <= 0.25 && !nulstillet) { dato = start; nulstillet = true; }
          mørke.style.opacity = String(forfra > 0.25 ? (0.5 - forfra) / 0.25 : forfra / 0.25);
        }
        hvertBillede(dt);
      },
      opdater(dt, tid) {
        tidNu = tid;
        spilDt += dt;
        dyk.drej(tid); // klippen drejer langsomt
        kloder.drej(dt); // kloden drejer om sig selv
        if (dyk.aktiv()) return; // inde i bæltet står tiden stille
        if (takt.kører) {
          kørTakt(dt);
          return;
        }
        if (forfra) return;
        dato += dt * (hurtig ? FART_HURTIG : FART) * ÅR_MS;
        if (dato > start + PERIODE_ÅR * ÅR_MS) { forfra = 0.5; nulstillet = false; }
      },
      stop() {
        aktiv = false;
        tur.stop();
        slag.slut();
        lupe.stop();
        slagNote.remove();
        kloder.stop();
        dyk.stop();
        navneLag.remove();
        tæller.remove();
        ramme.remove();
        mørke.remove();
        orbit.enabled = true;
        orbit.minDistance = gammelt.min;
        orbit.maxDistance = gammelt.max;
        orbit.zoomSpeed = gammelt.zoom;
        kamera.near = gammelt.nær;
        kamera.far = gammelt.fjern;
        kamera.updateProjectionMatrix();
        fase(null);
        // Geometrierne og materialerne frigives af skallen (ryd), også bæltets og rammens
      },
      test: {
        antal: () => bælte?.antal ?? 0,
        hentet: () => Boolean(bælte),
        dato: () => dato,
        sætDato: (ms) => { dato = ms; hvertBillede(0); },
        dag: () => dagFraEpoke(dato),
        sorter: (x) => { if (x != null) { sorter = sorterMål = x; skyder.sæt?.(Math.round(x * 100)); hvertBillede(0); } return sorter; },
        samle: (x) => { if (x != null) { samle = x; samleMål = x > 0 ? 1 : 0; hvertBillede(0); } return { samle, mål: samleMål, kugle: kugleBredde(), ramme: !ramme.hidden, del: rammeDel.textContent }; },
        // Pixel på skærmen: Månens og kuglens bredde i rammen (samme skala)
        rammeMål: () => {
          const pp = pxPr(kamera.position.distanceTo(orbit.target));
          return { måne: (månen.gruppe.scale.x * 2) / pp, kugle: kuglen.gruppe.visible ? (kuglen.gruppe.scale.x * 2) / pp : 0, ...rammeMål() };
        },
        drej: () => drej,
        jupiterSkærm: () => ({ x: jupiter.skærm.x, y: jupiter.skærm.y }),
        flyver: () => Boolean(flyvning),
        hop: () => { if (flyvning) { flyvning.tid = flyvning.T; flyv(0); } },
        kameraMål: () => ({ mål: orbit.target.toArray(), afstand: kamera.position.distanceTo(orbit.target), retning: kamera.position.clone().sub(orbit.target).normalize().toArray() }),
        navne: () => Object.entries(navne).filter(([, e]) => !e.hidden).map(([id]) => id),
        hulMærke: () => !hulMærke.hidden,
        bælteLys: () => bælteLys,
        // Jupiters takt: tilstand og spol (game-tid i små skridt)
        takt: () => ({ kører: takt.kører, del: takt.del, løber: takt.løber, møder: takt.møder.slice(), omgangeK: takt.omgangeK, omgangeJ: takt.omgangeJ, e: takt.e, tæller: tæller.textContent, tal: taktTal() }),
        startTakt,
        // Turen (A4), slaget og lupen
        tur: tur.test,
        slag: { kører: slag.kører, tid: slag.tid, sætTid: slag.sætTid, start: visSlaget },
        lupe: { vist: lupe.vist, vis: visLupe, sætTid: lupe.sætTid },
        taktTur: () => takt.tur,
        hurtigFrem: (s) => { for (let i = 0; i < s * 20; i++) if (takt.kører) kørTakt(0.05); },
        // Shaderens plads for asteroiderne ider på dagen dag (AU, ekliptikkens retninger): Bæltets egen vertex-kode
        // køres for hvert punkt og skriver pladsen i et billede med flydende tal (tests/asteroider.mjs sammenligner med Node)
        shaderPladser: (ider, dag) => shaderPladser(verden.renderer, bælte, ider, dag),
        baneTal: (k) => (baner ? { a: baner.a[k], e: baner.e[k], i: baner.i[k], Ω: baner.Ω[k], ω: baner.ω[k], M: baner.M[k], trojaner: baner.trojaner[k] } : null),
        // Dykket (js/asteroider/dyk.js): tilstand, hop, mål, tæller, mærke, kamera, klippe, bane, fri, ring og uniforms
        dyk: dyk.test,
        // Kloden (js/asteroider/klode.js): tilstand, sol(sted), højde() og hop() helt frem til stedet
        klode: kloder.test,
        gå: (id) => gåTil(id),
        sted: () => stedNu,
        solSkala: () => ({ sol: sol.scale.x * SOL_R, k: dyk.k }),
      },
    };
  },
};

// Kører bæltets shader-kode (Kepler og sortering) for nogle få asteroider og læser pladserne tilbage (kun tests)
function shaderPladser(renderer, bælte, ider, dag) {
  if (!bælte) return null;
  const n = ider.length;
  const src = bælte.punkter.geometry.attributes;
  const el1 = new Float32Array(n * 4), el2 = new Float32Array(n * 4), nr = new Float32Array(n);
  ider.forEach((k, i) => { el1.set(src.el1.array.subarray(k * 4, k * 4 + 4), i * 4); el2.set(src.el2.array.subarray(k * 4, k * 4 + 4), i * 4); nr[i] = i; });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  geo.setAttribute('el1', new THREE.BufferAttribute(el1, 4));
  geo.setAttribute('el2', new THREE.BufferAttribute(el2, 4));
  geo.setAttribute('nr', new THREE.BufferAttribute(nr, 1));
  const mat = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: { uDag: { value: dag }, uN: { value: n } },
    vertexShader: `precision highp float;
in vec3 position; in vec4 el1; in vec4 el2; in float nr; uniform float uDag; uniform float uN; out vec3 vX;
${KEPLER_GLSL}
${SORTER_GLSL}
void main() { vX = sorteret(keplerPlads(el1, el2, uDag), el1.x, 0.0); gl_Position = vec4((nr + 0.5) / uN * 2.0 - 1.0, 0.0, 0.0, 1.0); gl_PointSize = 1.0; }`,
    fragmentShader: `precision highp float; in vec3 vX; out vec4 farve; void main() { farve = vec4(vX, 1.0); }`,
  });
  const punkter = new THREE.Points(geo, mat);
  punkter.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(punkter);
  const mål = new THREE.WebGLRenderTarget(n, 1, { type: THREE.FloatType, format: THREE.RGBAFormat, depthBuffer: false });
  const før = renderer.getRenderTarget();
  const farve = renderer.getClearColor(new THREE.Color()), alfa = renderer.getClearAlpha();
  renderer.setRenderTarget(mål);
  renderer.setClearColor(0x000000, 0);
  renderer.clear();
  renderer.render(scene, new THREE.Camera());
  const ud = new Float32Array(n * 4);
  renderer.readRenderTargetPixels(mål, 0, 0, n, 1, ud);
  renderer.setRenderTarget(før);
  renderer.setClearColor(farve, alfa);
  geo.dispose(); mat.dispose(); mål.dispose();
  return ider.map((k, i) => [ud[i * 4], ud[i * 4 + 1], ud[i * 4 + 2]]);
}
