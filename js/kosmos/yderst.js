// "Yderst ude" (docs/drejebog-ud-af-solsystemet.md, byggetrin U1): Neptun tæt på, Kuiperbæltet med de rigtige iskloder
// fra JPL og de tre sonder, der er på vej ud, på de rigtige steder i dag. Står i Solsystemet efter Pluto.
//
// - Alle afstande er rigtige og i samme, lige skala. Kun kameraet ændrer sig. Regnet i AU i programmets retninger
//   (x, y, z) = (Y, Z, X) i ekliptikkens, så Jordens baneplan er y = 0.
// - Den flydende midte: Kameraets mål F (AU, 64 bit) står altid i scenens midte, og 1 AU er k enheder. Længere væk end
//   W_NÆR AU er k = K0. Tættere på vokser k, så kameraet altid er mindst D_NÆR enheder fra målet (ved Neptun er 1 enhed
//   ca. 60.000 km). Det, der er længere væk end HIMMEL enheder, lægges ind på en kugle i samme retning.
// - Stederne: kant (ved Neptun, hvor man starter), yderst (hele bæltet), sonderne og de tre dværgplaneter (kameraet
//   ser på hele bæltet, og en ring viser dem). Første wow: ringen ved Neptun, og bæltet tændes som en bølge.
// - Tiden står på dags dato (enhedens ur). ⏩ spoler 2 år i sekundet til 2100, og skyderen "År" går fra 1977 til 2100.
// - Prikkerne: js/yderst/isbaelte.js. Banerne: js/data/yderst/baner.js. Sonderne: js/data/yderst/sonder-plads.js.
//   Teksterne: js/data/yderst/tekster.js. Detaljer i docs/kode/yderst.md.

import * as THREE from 'three';
import { LAV_KVALITET, TEST_HURTIG, ROLIG } from '../scene3d.js';
import { glød, blødTekstur } from './faelles.js';
import { glatVej } from '../solsystem/rejse.js';
import { hent } from '../solsystem/hent.js';
import { navneKnap, navneTil as navneTilFra } from '../solsystem/navne.js';
import { planet, plads, tilProgram, kugleRetning, AU } from '../data/planeter.js';
import { hentIskloder, ukendte, kendtPlads, dagFraEpoke, KENDTE, ANTAL } from '../data/yderst/baner.js';
import { SONDER, sondePlads, sondeTal, sondeSpor } from '../data/yderst/sonder-plads.js';
import { lineal, miaKm, iDag, datoTekst, årAf, msAfÅr, NORMAL_DAG } from '../data/yderst/maal.js';
import { SIDE, TAL, TEKST, lavSider } from '../data/yderst/tekster.js';
import { lavIsbælte } from '../yderst/isbaelte.js';
import { tagStart } from '../yderst/start.js';

const GRAD = Math.PI / 180;
const ÅR_MS = 365.25 * 864e5;
const K0 = 0.2, D_NÆR = 4, W_NÆR = D_NÆR / K0; // enheder pr. AU, enheder og AU (se øverst)
const HIMMEL = 1500;
const NEPTUN_R = planet('neptun').radius / AU; // AU
const FØRSTE = Date.UTC(1977, 8, 9), SIDSTE = Date.UTC(2099, 11, 31);
const SPOL = 2; // år i sekundet med ⏩
const UD_S = 6, FLYV_S = 3; // turen ud fra Neptun og mellem stederne
const ANTAL_KLODER = TEST_HURTIG ? 1000 : ANTAL;
const ANTAL_UKENDTE = TEST_HURTIG ? 500 : LAV_KVALITET ? 6000 : 20000;
const LAVT = 480; // px: er vinduet lavere, holdes datoen og knapperne fri af billedet
const DVÆRGE = ['pluto', 'eris', 'haumea', 'makemake'];
const SONDEFARVE = { voyager1: 0xffd98a, voyager2: 0x8fe0ff, newhorizons: 0xc9b8ff };
const glat = (t) => t * t * (3 - 2 * t);

// Neptun tæt på: kortet, lyset fra Solen, et svagt blåt skær på natsiden og den lyse, disede kant
const KLODE_V = /* glsl */ `
varying vec3 vN; varying vec3 vP; varying vec2 vUv;
void main() {
  vUv = uv; vN = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vP = mv.xyz; gl_Position = projectionMatrix * mv;
}`;
const KLODE_F = /* glsl */ `
uniform sampler2D uKort; uniform float uHarKort; uniform vec3 uFarve, uSol;
varying vec3 vN; varying vec3 vP; varying vec2 vUv;
void main() {
  vec3 N = normalize(vN), V = normalize(-vP);
  vec3 c = mix(uFarve, texture2D(uKort, vUv).rgb, uHarKort);
  float nl = dot(N, uSol), nv = max(dot(N, V), 0.0);
  float dag = pow(smoothstep(-0.75, 1.0, nl), 1.6); // (soft and wide: the light is made stronger on purpose)
  float kant = pow(1.0 - nv, 3.0);
  // sunlight through the haze at the limb, strongest when the Sun is behind the planet
  float modlys = pow(max(dot(-V, uSol), 0.0), 3.0);
  vec3 f = c * (0.26 + 2.5 * dag) + vec3(0.35, 0.62, 1.0) * kant * (0.10 + smoothstep(-0.55, 0.5, nl) * (0.6 + 1.5 * modlys));
  gl_FragColor = vec4(f, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const sider = lavSider();
export const TRÆ = {
  rod: 'yderst',
  grupper: [
    { navn: 'Steder', punkter: [
      { id: 'kant', navn: 'Ved Neptun', undertitel: 'Hvor planeterne slutter' },
      { id: 'sonderne', navn: 'Voyager 1 og 2', undertitel: 'Hvor sonderne er i dag' },
    ] },
    { navn: 'Dværgplaneter', punkter: [
      { id: 'eris', navn: 'Eris', undertitel: 'Dværgplanet langt ude' },
      { id: 'haumea', navn: 'Haumea', undertitel: 'Den hurtige dværgplanet' },
      { id: 'makemake', navn: 'Makemake', undertitel: 'Den lyse dværgplanet' },
    ] },
  ],
};

export default {
  id: 'yderst',
  navn: 'Yderst ude',
  ikon: '❄️',
  tåger: false,
  undertitel: 'Iskloderne og sonderne uden for Neptun',
  træ: TRÆ,
  kamera: { retning: [0, 0.6, 0.8], radius: 5, drej: false },
  tal: TAL,
  side: SIDE,
  sider,

  lav(gruppe, { opdaterKnapper, verden, overlag, tiden, vælgFænomen, forrige, fraLink, hul: sætHul }) {
    const { kamera } = verden;
    const orbit = verden.styring;
    const lærred = verden.renderer.domElement;
    const gammelt = { min: orbit.minDistance, max: orbit.maxDistance, nær: kamera.near, fjern: kamera.far };
    kamera.near = 0.01;
    kamera.far = 4000;
    kamera.updateProjectionMatrix();
    const vindue = document.getElementById('solsystemVindue');
    let aktiv = true;
    const nu = iDag();
    let dato = nu, spoler = false, tidNu = 0;
    let navneTil = navneTilFra(), ukendtTil = false;
    let stedNu = 'kant';

    // ---------- Den flydende midte ----------
    const F = new THREE.Vector3(); // kameraets mål (AU)
    let k = K0; // enheder pr. AU
    const system = new THREE.Group(); // alt, der står i AU
    gruppe.add(system);
    const stilSystem = () => { system.scale.setScalar(k); system.position.copy(F).multiplyScalar(-k); };
    const kFor = (w) => (w < W_NÆR ? D_NÆR / w : K0);
    const wNu = () => kamera.position.length() / k; // kameraets afstand fra målet (AU)
    const retningNu = (ud) => ud.copy(kamera.position).normalize();
    function stilKamera(mål, retning, w) {
      F.copy(mål);
      k = kFor(w);
      orbit.target.set(0, 0, 0);
      kamera.position.copy(retning).multiplyScalar(w * k);
      kamera.lookAt(0, 0, 0); // (nu og ikke først i næste billede, så navnene sidder rigtigt under flyvningen)
      stilSystem();
    }
    // Et punkt (AU) i scenen. Længere væk end HIMMEL lægges det ind på himlen i samme retning. Giver afstanden til kameraet.
    const tilVerden = (au, ud) => {
      ud.copy(au).sub(F).multiplyScalar(k).sub(kamera.position);
      const d = ud.length();
      if (d > HIMMEL) ud.multiplyScalar(HIMMEL / d);
      ud.add(kamera.position);
      return Math.min(d, HIMMEL);
    };
    const t20 = Math.tan(20 * GRAD);
    const pxPr = (d) => (2 * d * t20) / innerHeight; // enheder (eller AU) pr. pixel i afstanden d
    // Afstanden (AU), hvor halv bredde hb og halv højde hh passer i hullet mellem panelerne
    const afstandForBoks = (hb, hh) => Math.max(hb / (t20 * verden.hul.width / innerHeight), hh / (t20 * verden.hul.height / innerHeight)) * 1.08;

    // ---------- Solen, planeterne og banerne ----------
    const solPos = new THREE.Vector3();
    const sol = glød(0xffe9c4, 1, 1), solKerne = glød(0xffffff, 1, 1);
    const solStribe = glød(0xcfe2ff, 1, 0); // (et tyndt lysglimt ved Neptun, som en klar stjerne i en linse)
    gruppe.add(sol, solKerne, solStribe);
    const planeter = ['jupiter', 'saturn', 'uranus', 'neptun'].map((id) => {
      const p = planet(id);
      const N = 256, punkter = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) punkter.set(tilProgram(plads(p, new Date(nu + (i / N - 0.5) * p.omløb * 864e5))), i * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(punkter, 3));
      const linje = new THREE.LineLoop(geo, new THREE.LineBasicMaterial({ color: id === 'neptun' ? 0x5f8cff : 0x5a6788, transparent: true, depthWrite: false }));
      linje.frustumCulled = false;
      linje.userData.lys = id === 'neptun' ? 0.75 : 0.32;
      system.add(linje);
      const prik = glød(id === 'neptun' ? 0x9dbdff : 0xcfd6e6, 1, 1);
      gruppe.add(prik);
      return { id, p, linje, prik, au: new THREE.Vector3() };
    });
    const neptun = planeter[3];
    const klodeMat = new THREE.ShaderMaterial({
      uniforms: { uKort: { value: null }, uHarKort: { value: 0 }, uFarve: { value: new THREE.Color(neptun.p.farve) }, uSol: { value: new THREE.Vector3() } },
      vertexShader: KLODE_V, fragmentShader: KLODE_F,
    });
    const klode = new THREE.Mesh(new THREE.SphereGeometry(1, TEST_HURTIG ? 32 : 96, TEST_HURTIG ? 16 : 48), klodeMat);
    gruppe.add(klode);
    hent('neptun-2k.jpg', (t) => { klodeMat.uniforms.uKort.value = t; klodeMat.uniforms.uHarKort.value = 1; });
    {
      const { op, nul } = kugleRetning(neptun.p, new Date(nu));
      const y = new THREE.Vector3(...op), x = new THREE.Vector3(...nul);
      klode.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, new THREE.Vector3().crossVectors(x, y)));
    }

    // ---------- Iskloderne (hentes, 50 KB) ----------
    let bælte = null, gemte = null, front = 0; // front: bølgen (AU)
    hentIskloder(ANTAL_KLODER).then((b) => {
      if (!aktiv) return;
      bælte = lavIsbælte(b, { maksPx: LAV_KVALITET ? 4.5 : 5, skjul: DVÆRGE.map((id) => KENDTE[id].indeks) });
      system.add(bælte.punkter);
    }).catch(() => { /* uden net: Neptun, Solen og sonderne står der stadig */ });
    const dværge = DVÆRGE.map((id) => {
      const prik = glød(0xeaf3ff, 1, 1);
      gruppe.add(prik);
      return { id, prik, au: new THREE.Vector3() };
    });

    // ---------- Sonderne: prikken, sporet (en tynd streg og én prik for hvert år) og hjælpelinjen til baneplanet ----------
    const sonder = Object.keys(SONDER).map((id) => {
      const farve = SONDEFARVE[id];
      const prik = glød(farve, 1, 1), kerne = glød(0xffffff, 1, 1);
      gruppe.add(prik, kerne);
      const spor = sondeSpor(id);
      const n = spor.tider.length;
      const grund = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) grund.set([spor.xyz[i * 3 + 1], spor.xyz[i * 3 + 2], spor.xyz[i * 3]], i * 3);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 1) * 3), 3));
      const linje = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: farve, transparent: true, opacity: 0.55, depthWrite: false }));
      const opsendt = SONDER[id].opsendt, år = [];
      for (let y = 1; opsendt + y * ÅR_MS < SIDSTE; y++) { const s = sondePlads(id, opsendt + y * ÅR_MS).plads; år.push(s[1], s[2], s[0]); }
      const årGeo = new THREE.BufferGeometry();
      årGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(år), 3));
      const årPrik = new THREE.Points(årGeo, new THREE.PointsMaterial({ color: farve, size: 5, map: blødTekstur(), sizeAttenuation: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
      const lodGeo = new THREE.BufferGeometry();
      lodGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
      const lod = new THREE.Line(lodGeo, new THREE.LineDashedMaterial({ color: farve, transparent: true, opacity: 0.35, dashSize: 2.5, gapSize: 2.5, depthWrite: false }));
      for (const o of [linje, årPrik, lod]) { o.frustumCulled = false; system.add(o); }
      return { id, prik, kerne, linje, årPrik, lod, grund, tider: spor.tider, opsendt, au: new THREE.Vector3(), fremme: false };
    });
    // Pladserne på datoen (kun når den skifter)
    let datoSat = null;
    function sætPladser() {
      if (datoSat === dato) return;
      datoSat = dato;
      const d = new Date(dato), dag = dagFraEpoke(dato);
      for (const p of planeter) p.au.set(...tilProgram(plads(p.p, d)));
      for (const x of dværge) x.au.set(...tilProgram(x.id === 'pluto' ? plads('pluto', d) : kendtPlads(x.id, dag)));
      for (const s of sonder) {
        const pl = sondePlads(s.id, dato);
        s.fremme = Boolean(pl);
        for (const o of [s.linje, s.årPrik, s.lod, s.prik, s.kerne]) o.visible = s.fremme;
        if (!pl) continue;
        s.au.set(...tilProgram(pl.plads));
        let n = 0;
        while (n < s.tider.length && s.tider[n] < dato) n++;
        const a = s.linje.geometry.attributes.position;
        a.array.set(s.grund.subarray(0, n * 3));
        s.au.toArray(a.array, n * 3);
        a.needsUpdate = true;
        s.linje.geometry.setDrawRange(0, n + 1);
        s.årPrik.geometry.setDrawRange(0, Math.max(0, Math.floor((dato - s.opsendt) / ÅR_MS)));
        s.lod.geometry.attributes.position.array.set([s.au.x, 0, s.au.z, s.au.x, s.au.y, s.au.z]);
        s.lod.geometry.attributes.position.needsUpdate = true;
        s.lod.computeLineDistances();
      }
    }

    // ---------- Dem, vi ikke kender (laves første gang) ----------
    let ukendt = null, ukendtLys = 0;
    function sætUkendt(til) {
      ukendtTil = til;
      if (til && !ukendt) {
        ukendt = lavIsbælte(ukendte(ANTAL_UKENDTE), { ukendt: true, maksPx: 2 });
        ukendt.u.uLys.value = 0;
        system.add(ukendt.punkter);
      }
    }

    // ---------- Navnene, ringen og linealen (HTML) ----------
    const navneLag = document.createElement('div');
    navneLag.className = 'ob-navne yd-navne';
    vindue.append(navneLag);
    const mørke = document.createElement('div');
    mørke.className = 'ob-mørke';
    vindue.append(mørke);
    const mærke = (id, tekst, tryk = null, klasse = '') => {
      const e = document.createElement(tryk ? 'button' : 'div');
      if (tryk) { e.type = 'button'; e.addEventListener('click', tryk); }
      e.className = `ob-navn ${tryk ? 'yd-tryk ' : ''}${klasse}`;
      e.innerHTML = '<span class="ob-ring"></span><span class="ob-tekst"></span>';
      e.lastChild.textContent = tekst;
      e.hidden = true;
      navneLag.append(e);
      return e;
    };
    const gå = (id) => () => gåTil(id);
    const navne = [
      { e: mærke('neptun', TEKST.navne.neptun, gå('kant')), au: neptun.au, vis: () => stedNu !== 'kant' && stedNu !== 'sonderne' },
      ...dværge.map((x) => ({ id: x.id, e: mærke(x.id, TEKST.navne[x.id], x.id === 'pluto' ? () => tonOver(() => vælgFænomen('pluto')) : gå(x.id)), au: x.au, vis: () => stedNu !== 'kant' && front > 50 && stedNu !== 'sonderne' })),
      ...sonder.map((s) => ({ id: s.id, sonde: s, e: mærke(s.id, '', gå('sonderne'), 'yd-sonde'), au: s.au, vis: () => s.fremme && stedNu !== 'kant' && front > 50 })),
      { e: mærke('solen', TEKST.navne.solen, null, 'yd-sol'), au: solPos, vis: () => true }, // (sidst: de andre navne får pladsen først)
    ];
    const ring = document.createElement('button');
    ring.type = 'button';
    ring.className = 'ab-dyk yd-ud';
    ring.innerHTML = '<span class="ab-dyk-ring" aria-hidden="true"></span><span class="ab-dyk-navn"></span>';
    ring.lastChild.textContent = TEKST.ring;
    ring.hidden = true;
    ring.addEventListener('click', () => gåTil('yderst'));
    vindue.append(ring);
    const maal = document.createElement('div');
    maal.className = 'yd-maal';
    maal.innerHTML = '<div class="yd-streg"></div><div class="yd-laengde"><b></b><span></span></div><div class="yd-note"></div>';
    vindue.append(maal);
    const tidLag = document.createElement('div');
    tidLag.className = 'ab-tid yd-tid';
    tidLag.innerHTML = '<div class="ab-dato"></div>';
    overlag().append(tidLag);

    // 3D-billedet står midt i det frie felt over datoen og knapperne, når vinduet er lavt (telefonen på langs). Kun billedet
    // flytter sig, ikke kameraets mål, så Solen stadig er midten, når man drejer.
    const felt = document.createElement('div');
    felt.className = 'yd-felt';
    vindue.append(felt);
    let bund = -1;
    function målFelt() {
      const v = vindue.getBoundingClientRect(), d = tidLag.getBoundingClientRect();
      const ny = v.height < LAVT && d.width ? Math.max(0, Math.round(v.bottom - d.top)) : 0;
      if (ny === bund) return;
      bund = ny;
      felt.style.bottom = `${bund}px`;
      sætHul(felt);
    }

    const skærm = new THREE.Vector3(), pkt = new THREE.Vector3(), hjælp = new THREE.Vector3();
    const tekstSæt = (e, t) => { if (e.textContent !== t) e.textContent = t; };
    const optaget = [];
    // Det, der står oven på billedet (datoen, knapperne, Indstillinger og fanerne): navnene skjules ikke bag det. Måles 4 gange i sekundet
    let spærret = [], spærretTid = 0;
    function målSpærret() {
      if (performance.now() - spærretTid < 250) return;
      spærretTid = performance.now();
      if (!flyvning) målFelt();
      const boks = (e, nede = false) => { const r = e?.getBoundingClientRect(); return r?.width ? [{ l: r.left - 4, r: r.right + 4, t: r.top - 4, b: r.bottom + 4, nede }] : []; };
      spærret = [...boks(tidLag, true), ...[...document.querySelectorAll('#solsystemBjælke button, #solsystem .tidsknap')].flatMap((e) => boks(e, true)),
        ...[...document.querySelectorAll('#solsystemStyr, #solsystem .panel-fane')].flatMap((e) => boks(e))];
    }
    const fri = (l, r, y) => !optaget.some((o) => l < o.r && r > o.l && Math.abs(y - o.y) < 19) && !spærret.some((o) => l < o.r && r > o.l && y + 9 > o.t && y - 9 < o.b);
    function visNavne() {
      målSpærret();
      const b = navneLag.getBoundingClientRect();
      const { hul } = verden;
      optaget.length = 0;
      for (const x of navne) {
        tilVerden(x.au, pkt);
        skærm.copy(pkt).project(kamera);
        const sx = (skærm.x + 1) / 2 * innerWidth, sy = (1 - skærm.y) / 2 * innerHeight; // (kameraet er stillet for hele vinduet)
        x.x = sx; x.y = sy;
        let vis = navneTil && !flyvning?.skjul && x.vis() && skærm.z < 1 && sx > hul.left + 4 && sx < hul.left + hul.width - 4 && sy > hul.top + 4 && sy < hul.top + hul.height - 4;
        if (vis && x.sonde) tekstSæt(x.e.lastChild, x.id === 'newhorizons' ? SONDER[x.id].navn : `${SONDER[x.id].navn} · ${miaKm(sondeTal(x.id, dato).km)}`);
        if (vis) {
          // To navne oven i hinanden: det første vinder. Er der ikke plads til højre for prikken, står navnet til venstre.
          if (x.e.textContent !== x.bt) { x.e.hidden = false; x.bt = x.e.textContent; x.bredde = x.e.lastChild.offsetWidth + 18; }
          const højre = sx + x.bredde < hul.left + hul.width && fri(sx - 8, sx + x.bredde, sy);
          const venstre = !højre && sx - x.bredde > hul.left && fri(sx - x.bredde, sx + 8, sy);
          x.e.classList.toggle('venstre', venstre);
          if (!højre && !venstre) vis = false;
          else optaget.push({ l: venstre ? sx - x.bredde : sx - 8, r: venstre ? sx + 8 : sx + x.bredde, y: sy });
        }
        x.e.classList.toggle('puls', x.id === stedNu);
        if (x.e.hidden === vis) x.e.hidden = !vis;
        if (vis) x.e.style.transform = `translate(${(sx - b.left).toFixed(1)}px, ${(sy - b.top).toFixed(1)}px)`;
      }
      // Ringen ved Neptun: til venstre for kloden (væk fra Solen), på højkant under den
      const visRing = stedNu === 'kant' && !flyvning && !ton;
      if (ring.hidden === visRing) ring.hidden = !visRing;
      if (visRing) {
        const r = NEPTUN_R * k / pxPr(kamera.position.length());
        const højkant = hul.width < hul.height;
        const mx = hul.left + hul.width / 2, my = hul.top + hul.height / 2;
        const rx = højkant ? mx : mx - r * 1.35 - 24, ry = højkant ? Math.min(my + r * 1.5, hul.top + hul.height - 120) : my + r * 0.3;
        // Teksten står til venstre for ringen. Er der ikke plads, står den over ringen og ud til venstre, på højkant midt over den
        ring.classList.toggle('midt', højkant);
        ring.classList.toggle('over', !højkant && rx - 34 - ring.lastChild.offsetWidth < hul.left);
        ring.style.transform = `translate(${(rx - b.left).toFixed(0)}px, ${(ry - b.top).toFixed(0)}px)`;
      }
      // Linealen nederst til venstre i hullet: så lang en AU (eller km) er midt i billedet
      const maks = hul.width < 480 || hul.height < 400 ? 100 : 160;
      const l = lineal(pxPr(wNu()), maks);
      maal.firstChild.style.width = `${l.px.toFixed(0)}px`;
      const [længde, au] = maal.children[1].children;
      tekstSæt(længde, l.tekst);
      tekstSæt(au, l.tekst.endsWith('AU') ? TEKST.au : '');
      tekstSæt(maal.lastChild, stedNu === 'kant' && !flyvning ? TEKST.note.kant : TEKST.note.ude);
      // Nederst til venstre ved siden af datoen og knapperne, hvis der er plads, ellers over dem
      const o = spærret.filter((x) => x.nede).reduce((m, x) => ({ l: Math.min(m.l, x.l), t: Math.min(m.t, x.t) }), { l: Infinity, t: Infinity });
      const ved = hul.left + 12 + maal.offsetWidth + 10 < o.l;
      maal.style.transform = `translate(${(hul.left + 12 - b.left).toFixed(0)}px, ${((ved ? b.bottom : Math.min(b.bottom, o.t)) - b.top - maal.offsetHeight - 10).toFixed(0)}px)`;
      visNavne.lineal = l;
      tekstSæt(tidLag.firstChild, spoler || dato !== nu ? `${spoler ? `${Math.floor(årAf(dato))} · ${TEKST.fart}` : datoTekst(dato)}` : `${datoTekst(dato)} · ${TEKST.iDag}`);
    }

    // ---------- Stederne og flyvningen ----------
    const op = new THREE.Vector3(0, 1, 0);
    // Voyager-blikket: vinkelret på de to kurser, så den ene går op og den anden ned (r mod kameraet, x og y på skærmen)
    const sonderBlik = (() => {
      const [a, b] = ['voyager1', 'voyager2'].map((id) => new THREE.Vector3(...tilProgram(sondePlads(id, NORMAL_DAG).plads)));
      const r = new THREE.Vector3().crossVectors(b, a).setY(0).normalize();
      r.y = 0.16;
      r.normalize();
      const x = new THREE.Vector3().crossVectors(op, r).normalize();
      return { r, x, y: new THREE.Vector3().crossVectors(r, x), urørt: false, dato: 0 };
    })();
    // Midten (i mål) og afstanden, så bæltet og de sonder, der er sendt op, er i billedet
    function passSonder(mål) {
      const { r, x, y } = sonderBlik, R = 46;
      let x0 = -R, x1 = R, y0 = -R * r.y, y1 = R * r.y;
      for (const s of sonder) {
        if (!s.fremme) continue;
        const a = s.au.dot(x), b = s.au.dot(y);
        x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b);
      }
      mål.copy(x).multiplyScalar((x0 + x1) / 2).addScaledVector(y, (y0 + y1) / 2);
      return afstandForBoks((x1 - x0) / 2 + 22, (y1 - y0) / 2 + 34);
    }
    // Skifter året, følger kameraet med, så længe man ikke selv har drejet eller zoomet
    const følgMål = new THREE.Vector3();
    function følgSonder(dt) {
      const b = sonderBlik;
      if (stedNu !== 'sonderne' || !b.urørt || ton) return;
      if (b.dato === dato && b.ro) return;
      b.dato = dato;
      const w1 = passSonder(følgMål), e = ROLIG || spoler ? 1 : 1 - Math.exp(-dt * 4), w = wNu() * (w1 / wNu()) ** e;
      b.ro = Math.abs(w / w1 - 1) < 1e-3;
      stilKamera(følgMål.lerpVectors(F, følgMål, e), b.r, w);
    }
    const rørt = () => { sonderBlik.urørt = false; };
    orbit.addEventListener('start', rørt);
    lærred.addEventListener('wheel', rørt, { passive: true });
    function blik(id) {
      if (id === 'kant') {
        // Kameraet står uden for Neptun og ser indad: Solen står lige over og til højre for kloden
        const ud = neptun.au.clone().normalize();
        const side = new THREE.Vector3().crossVectors(op, ud).normalize();
        const højkant = verden.hul.width < verden.hul.height, lavt = bund > 0; // (lavt: Solen skal under knappen Indstillinger)
        // Vinklen mellem Neptun og Solen på himlen: så Solen står i hullet (halvdelen af hullet minus lidt)
        const vx = Math.atan(t20 * verden.hul.width / innerHeight) * (højkant ? 0.5 : 0.74), vy = Math.atan(t20 * verden.hul.height / innerHeight) * (højkant ? 0.68 : lavt ? 0.3 : 0.6);
        const r = ud.clone().addScaledVector(side, Math.tan(vx)).addScaledVector(op, Math.tan(vy)).normalize();
        const mindst = Math.min(verden.hul.width, verden.hul.height);
        return { mål: neptun.au.clone(), retning: r, w: NEPTUN_R / (t20 * (lavt ? 0.46 : 0.36) * mindst / innerHeight) };
      }
      if (id === 'sonderne') {
        const mål = new THREE.Vector3(), w = passSonder(mål);
        return { mål, retning: sonderBlik.r.clone(), w };
      }
      // Hele bæltet skråt oppefra. Solen er midten, og Neptun er forrest til højre, så man ser, hvor man kom fra
      const az = Math.atan2(neptun.au.x, neptun.au.z) - 35 * GRAD, h = 40 * GRAD;
      const r = DVÆRGE.includes(id) ? dværge.find((x) => x.id === id).au.length() : 0; // (Eris er så langt ude, at kameraet skal trække sig tilbage)
      return { mål: new THREE.Vector3(), retning: new THREE.Vector3(Math.sin(az) * Math.cos(h), Math.sin(h), Math.cos(az) * Math.cos(h)), w: Math.max(afstandForBoks(52, 37), r > 60 ? afstandForBoks(r, r * 0.8) : 0) };
    }

    let flyvning = null, ton = null;
    function flyvTil(b, { varighed = FLYV_S, bølge = false, skjul = false } = {}) {
      verden.målAfstand = null;
      if (ROLIG) { // en toning i stedet (0,4 s)
        ton = { t: 0, gør: () => { stilKamera(b.mål, b.retning, b.w); if (bølge) front = 1e3; } };
        return;
      }
      const fra = F.clone(), r0 = retningNu(new THREE.Vector3()), d = Math.max(fra.distanceTo(b.mål), 1e-12);
      flyvning = { fra, til: b.mål, r0, r1: b.retning, d, vej: glatVej(d, wNu(), b.w), t: 0, T: varighed, bølge, skjul };
      orbit.enabled = false;
    }
    const drejning = new THREE.Quaternion(), ingen = new THREE.Quaternion();
    function flyv(dt) {
      const f = flyvning;
      f.t += dt;
      const e = Math.min(1, glat(Math.min(1, f.t / f.T))), s = e * f.vej.S;
      // Retningen drejer på den korteste bue (ikke en lige linje, for de to kan være næsten modsat hinanden)
      drejning.setFromUnitVectors(f.r0, f.r1);
      const r = hjælp.copy(f.r0).applyQuaternion(ingen.identity().slerp(drejning, e));
      stilKamera(pkt.lerpVectors(f.fra, f.til, Math.min(1, f.vej.u(s) / f.d)), r, f.vej.w(s));
      if (f.skjul && e > 0.75) f.skjul = false;
      if (e >= 1) { flyvning = null; orbit.enabled = true; }
    }
    // Til et andet fænomen gennem mørke (som overblikket)
    const tonOver = (gør) => { ton = { t: 0, gør, ud: true }; };

    function gåTil(id) {
      const fra = stedNu;
      if (!['kant', 'yderst', 'sonderne', ...DVÆRGE].includes(id)) return;
      stedNu = id;
      sonderBlik.urørt = id === 'sonderne';
      sonderBlik.ro = false;
      sætPladser();
      opdaterKnapper(); // (før kameraet: knapperne bestemmer, hvor højt det frie felt er)
      målFelt();
      const vedBæltet = (x) => x === 'yderst' || DVÆRGE.includes(x);
      if (fra === 'kant' && id !== 'kant') { front = 0; flyvTil(blik(id), { varighed: UD_S, bølge: true, skjul: true }); }
      else flyvTil(blik(id), { varighed: id === 'kant' ? 4.5 : vedBæltet(id) && vedBæltet(fra) ? 1.6 : FLYV_S, skjul: id === 'kant' });
    }

    // ---------- Styringen ----------
    function sætDato(ms, { stop = true } = {}) {
      if (stop && spoler) { spoler = false; tiden('normal'); }
      dato = Math.min(SIDSTE, Math.max(FØRSTE, ms));
    }
    const årSkyder = {
      skyder: true, navn: 'År', min: 1978, max: 2099, trin: 1, værdi: Math.floor(årAf(nu)),
      vis: (x) => String(x),
      ændring: (x) => { sætDato(x === Math.floor(årAf(nu)) ? nu : msAfÅr(x)); },
    };
    const styring = [
      { tekst: TEKST.tilVoyager, vigtig: true, handling: () => gåTil('sonderne'), skjul: () => stedNu === 'kant' || stedNu === 'sonderne' },
      { tekst: TEKST.tilIDag, handling: () => { sætDato(nu); årSkyder.sæt?.(Math.floor(årAf(nu))); }, skjul: () => dato === nu },
      navneKnap((til) => { navneTil = til; }),
      { tekst: TEKST.ukendte, til: false, skift: sætUkendt },
      årSkyder,
    ];

    // ---------- Hvert billede ----------
    const solRetning = new THREE.Vector3(), grund = new THREE.Vector3();
    const størrelse = (obj, au, px) => { const d = tilVerden(au, obj.position); obj.scale.setScalar(px * pxPr(d)); };
    function hvertBillede(dt) {
      if (ton) {
        const før = ton.t;
        ton.t += dt;
        const halv = 0.2;
        if (før < halv && ton.t >= halv) { const { ud } = ton; ton.gør(); if (ud) return; }
        mørke.style.opacity = String(ton.t < halv ? ton.t / halv : Math.max(0, 2 - ton.t / halv));
        if (ton.t >= 2 * halv) { ton = null; mørke.style.opacity = '0'; }
      }
      if (flyvning) flyv(dt);
      else {
        // Brugeren drejer og zoomer: k følger med, så kameraet altid står i den rigtige afstand
        const w = wNu(), ny = kFor(w);
        if (ny !== k) { kamera.position.multiplyScalar(ny / k); k = ny; stilSystem(); }
        orbit.minDistance = (stedNu === 'kant' ? NEPTUN_R * 1.8 : W_NÆR) * k;
        orbit.maxDistance = (stedNu === 'kant' ? NEPTUN_R * 60 : 900) * k;
      }
      sætPladser();
      if (!flyvning) følgSonder(dt);
      kamera.updateMatrixWorld();
      const w = wNu();
      // Bølgen løber ud, når kameraet er kommet så langt væk, at bæltet kan ses
      if (stedNu !== 'kant') {
        const klar = !flyvning?.bølge || w > 25;
        if (klar && front < 1e3) front = front > 110 ? 1e3 : Math.max(front, 26) + dt * (ROLIG ? 1e4 : 15 + Math.max(0, front - 50) * 0.8);
      } else if (!flyvning) front = 0;
      const u = bælte?.u;
      const tæthed = THREE.MathUtils.clamp((45 / pxPr(w) / 300) ** 0.9, 0.12, 1); // (er bæltet lille på skærmen, ligger prikkerne oven i hinanden)
      if (u) {
        u.uDag.value = dagFraEpoke(dato);
        u.uFront.value = front;
        u.uGlimt.value = tæthed ** 1.5;
        u.uD0.value = afstandForBoks(52, 37) * K0;
        u.uPx.value = verden.renderer.getPixelRatio() * THREE.MathUtils.clamp(innerHeight / 720, 1, 1.5); // (lidt større på en stor skærm)
        u.uTid.value = tidNu;
        u.uLys.value = (TEST_HURTIG ? 1.2 : LAV_KVALITET ? 1.1 : 1) * tæthed;
      }
      if (ukendt) {
        ukendtLys += ((ukendtTil ? 1 : 0) - ukendtLys) * Math.min(1, dt * (ROLIG ? 1e3 : 2.5));
        for (const n of ['uDag', 'uFront', 'uD0', 'uPx', 'uTid']) ukendt.u[n].value = u ? u[n].value : ukendt.u[n].value;
        ukendt.u.uLys.value = 0.55 * ukendtLys * (ANTAL_UKENDTE < 1e4 ? 1.5 : 1) * tæthed;
        ukendt.punkter.visible = ukendtLys > 0.01;
      }
      // Solen: en skarp stjerne ved Neptun, en varm glød set udefra
      const nær = THREE.MathUtils.clamp(1 - w / 2, 0, 1);
      størrelse(sol, solPos, 46 + 14 * nær);
      størrelse(solKerne, solPos, 15 - 2 * nær);
      størrelse(solStribe, solPos, 1);
      solStribe.scale.set(solStribe.scale.x * 190, solStribe.scale.y * 2.4, 1);
      solStribe.material.opacity = 0.75 * nær;
      // Neptun i den rigtige størrelse. Bliver kloden mindre end prikken, tager prikken over
      const dN = tilVerden(neptun.au, klode.position);
      const rPx = NEPTUN_R * k / pxPr(dN);
      klode.visible = rPx > 0.4;
      klode.scale.setScalar(NEPTUN_R * k);
      klodeMat.uniforms.uSol.value.copy(solRetning.copy(neptun.au).negate().normalize()).transformDirection(kamera.matrixWorldInverse);
      for (const p of planeter) {
        størrelse(p.prik, p.au, p.id === 'neptun' ? 17 : 9);
        p.prik.material.opacity = (p.id === 'neptun' ? THREE.MathUtils.clamp((5 - rPx) / 4, 0, 1) : 0.8) * (w > 1 ? 1 : 0.5);
        p.linje.material.opacity = p.linje.userData.lys * THREE.MathUtils.clamp((w - 3) / 25, 0, 1);
      }
      // Dværgplaneterne følger bølgen som de andre
      for (const x of dværge) {
        const tændt = THREE.MathUtils.clamp((front - x.au.length()) / 2, 0, 1);
        størrelse(x.prik, x.au, 15);
        x.prik.material.opacity = tændt;
        x.prik.visible = tændt > 0;
      }
      const ude = stedNu === 'kant' ? 0 : THREE.MathUtils.clamp((w - 20) / 40, 0, 1);
      const frem = stedNu === 'sonderne' ? 1 : 0.55;
      for (const s of sonder) {
        størrelse(s.prik, s.au, 24 + (ROLIG ? 0 : 5 * Math.sin(tidNu * 2.4 + s.opsendt)));
        størrelse(s.kerne, s.au, 9);
        s.prik.material.opacity = 0.9 * ude;
        s.kerne.material.opacity = ude;
        s.linje.material.opacity = 0.6 * ude * frem;
        s.årPrik.material.opacity = 0.95 * ude * frem;
        s.lod.material.opacity = stedNu === 'sonderne' ? 0.4 * ude : 0;
      }
      visNavne();
    }

    // Starten: ved Neptun. Kommer man fra overblikket, er det stedet, man trykkede på (js/yderst/start.js)
    const start = tagStart();
    let første = true;

    return {
      styring,
      gåTil,
      sted: () => stedNu,
      hurtig: TEKST.fart,
      tempo: (t) => {
        spoler = t === 'hurtig' && stedNu !== 'kant';
        opdaterKnapper();
      },
      altid(dt) {
        if (første) {
          første = false;
          målFelt();
          verden.målAfstand = null;
          orbit.autoRotate = false;
          sætPladser();
          if (start) {
            stedNu = start;
            sonderBlik.urørt = start === 'sonderne';
            const b = blik(start);
            stilKamera(b.mål, b.retning, b.w * (ROLIG ? 1 : 1.35));
            if (!ROLIG) flyvTil(b, { varighed: 2.6 });
            opdaterKnapper();
          } else {
            const b = blik('kant');
            stilKamera(b.mål, b.retning, b.w * (ROLIG ? 1 : 1.25));
            if (!ROLIG) flyvTil(b, { varighed: 2.4 });
          }
        }
        hvertBillede(dt);
      },
      opdater(dt, tid) {
        tidNu = tid;
        klode.rotateY(dt * 0.02); // (Neptun drejer langsomt: et døgn er 16 timer, her ca. 5 minutter)
        if (!spoler) return;
        const før = dato === nu;
        dato += dt * SPOL * ÅR_MS;
        if (dato >= SIDSTE) { dato = SIDSTE; spoler = false; tiden('normal'); }
        if (før) opdaterKnapper();
        const år = Math.floor(årAf(dato));
        if (år !== årSkyder.værdi) { årSkyder.værdi = år; årSkyder.sæt?.(år); }
      },
      stop() {
        aktiv = false;
        for (const e of [navneLag, mørke, ring, maal, felt]) e.remove();
        orbit.enabled = true;
        orbit.removeEventListener('start', rørt);
        lærred.removeEventListener('wheel', rørt);
        orbit.minDistance = gammelt.min;
        orbit.maxDistance = gammelt.max;
        kamera.near = gammelt.nær;
        kamera.far = gammelt.fjern;
        kamera.updateProjectionMatrix();
      },
      test: {
        antal: () => bælte?.antal ?? 0,
        dato: () => dato, iDag: () => nu, sætDato: (ms) => { sætDato(ms); hvertBillede(0); },
        gå: (id) => gåTil(id), sted: () => stedNu, front: () => front, k: () => k, w: () => wNu(), flyver: () => Boolean(flyvning || ton),
        hop: () => { if (flyvning) { flyvning.t = flyvning.T; } if (ton) ton.t = 0.19; hvertBillede(0.02); front = stedNu === 'kant' ? 0 : 1e3; hvertBillede(0); },
        spol: (sek) => { for (let t = 0; t < sek; t += 0.05) hvertBillede(0.05); },
        navne: () => navne.filter((x) => !x.e.hidden).map((x) => ({ id: x.id ?? x.e.textContent, tekst: x.e.textContent, x: x.x, y: x.y })),
        sonde: (id) => { const s = sonder.find((x) => x.id === id); return { au: s.au.toArray(), fremme: s.fremme, punkter: s.linje.geometry.drawRange.count }; },
        lineal: () => ({ ...visNavne.lineal, bredde: maal.firstChild.getBoundingClientRect().width }),
        // Hvor mange pixel der er mellem to punkter i AU midt i billedet (linealens facit)
        afstandPx: (au) => {
          const side = new THREE.Vector3(1, 0, 0).applyQuaternion(kamera.quaternion).multiplyScalar(au * k / 2);
          const p = [1, -1].map((f) => side.clone().multiplyScalar(f).project(kamera));
          return Math.abs(p[0].x - p[1].x) / 2 * innerWidth;
        },
        neptunPx: () => 2 * NEPTUN_R * k / pxPr(tilVerden(neptun.au, pkt)),
        ring: () => !ring.hidden, ukendte: () => (ukendt ? ukendtLys : 0), forrige, fraLink,
      },
    };
  },
};
